<template>
    <span>
        <span class="mb-links" ref="links">
            <span v-if="loading" class="mb-spinner"></span>
            <span
                v-if="(validIdentifier && !loading && mbids.length === 0) && (settings.debugEnabled || settings.showNotFound)"
                class="mb-status not-found"
                title="No MusicBrainz entities were found"
            ></span>
            <span v-if="!validIdentifier && (settings.debugEnabled || settings.showNotFound)" class="mb-status error" title="There is no valid identifier to use in a search"></span>

            <a v-for="mbid in mbids" :href="`https://musicbrainz.org/${type}/${mbid}`" target="_blank" rel="noopener noreferrer" title="View on MusicBrainz">
                <img :src="icons[type]">
            </a>
        </span>{{ " " }} <!-- extra whitespace for cases when website doesn't have it initially -->
        <span v-if="settings.debugEnabled && validIdentifier" class="mb-debug">
            <span v-if="validIdentifier && !loading" class="cache">
                <span class="time-ago h-color-m600" :title="timeAgoTitle" >[{{ timeAgo }}]</span>
                <button type="button" @click="search(true)" title="Force lookup (skip cache)">🔄</button>
            </span>
        </span>{{ " " }} <!-- same as above -->
    </span>
</template>

<style scoped>
    img {
        width: 1em;
        height: 1em;
        vertical-align: -0.125em;
    }

    .mb-debug button {
        all: unset;
        cursor: pointer;
    }

    .cache {
        display: inline-flex;
        align-items: center;
        gap: 0.2em;
        vertical-align: top;
        font-size: 0.75em;
        line-height: 1lh;
    }

    .time-ago {
        font-family: Circular Book, sans-serif;
        font-variant-numeric: tabular-nums;
    }

    .mb-status::before {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background-color: #1178ce;
        width: 1em;
        height: 1em;
        color: white;
        vertical-align: 0.125em;
        font-size: 0.75em;
    }

    .mb-status.error::before {
        content: "✕";
    }

    .mb-status.not-found::before {
        content: "?";
    }

    .mb-spinner {
        width: 1em;
        height: 1em;
        vertical-align: -0.125em;
        display: inline-block;
        border: 0.2em solid #ccc;
        border-top-color: #1178ce;
        border-radius: 50%;
        animation: mb-spin 0.8s linear infinite;
    }
    @keyframes mb-spin { to { transform: rotate(360deg); } }
</style>

<script lang="ts">
    import type { PropType } from "vue";
    import { findEntities, cancel, EntityType } from "./lookup.js";
    import "./scroll-reprioritize.js";
    import ISWC from "./ISWC.js";
    import { settings } from "./settings.js";
    import { subscribeToClock, formatTimeAgo, formatTimeAgoLong } from "./timeAgo.js";

    function svgDataUrl(resourceName: string): string {
        const svg = GM_getResourceText(resourceName);
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }

    const icons: Record<EntityType, string> = {
        artist: svgDataUrl("artist-icon"),
        label: svgDataUrl("label-icon"),
        work: svgDataUrl("work-icon"),
    };

    export default {
        props: {
            type: {
                type: String as PropType<EntityType>,
                required: true,
            },
            identifier: {
                type: String,
                required: true,
            },
        },

        data() {
            return {
                icons,
                mbids: [] as string[],
                loading: false,
                settings,
                cachedAt: null as number | null,
                now: Date.now(),
            };
        },

        computed: {
            validIdentifier(): string | null {
                if (this.type === "work") {
                    if (this.identifier === " ") return null;
                    // ISWC.parse throws
                    try {
                        const iswc = ISWC.parse(this.identifier);
                        if (!iswc.isValid()) return null;
                        return iswc.toStringFormmated();
                    } catch (e) {
                        console.error(e);
                        return null;
                    }
                }

                // for artist and label IPI numbers
                if (this.identifier === "0") return null;
                return this.identifier;
            },

            timeAgo(): string {
                return this.cachedAt === null ? "" : formatTimeAgo(this.cachedAt, this.now);
            },

            timeAgoTitle(): string {
                if (this.cachedAt === null) return "";
                const exact = new Date(this.cachedAt).toLocaleString();
                return `Cached ${formatTimeAgoLong(this.cachedAt, this.now)} ago (${exact})`;
            },
        },

        mounted() {
            // subscribeToClock returns function that unsubscribes, which is called before destruction
            this.$once("hook:beforeDestroy", subscribeToClock((now) => { this.now = now; }));

            this.search(false);
        },

        methods: {
            search(skipCache: boolean) {
                if (this.validIdentifier === null) return;

                this.loading = true;
                this.mbids = [];

                findEntities(this.type, this.validIdentifier, skipCache, this).then(([canceled, mbids, cachedAt]: [boolean, string[], number]) => {
                    if (canceled) return;
                    this.loading = false;
                    this.mbids = mbids;
                    this.cachedAt = cachedAt;
                }).catch(() => {
                    this.loading = false;
                });
            },
        },

        beforeDestroy() {
            if (this.validIdentifier !== null) {
                cancel(this.type, this.validIdentifier, this);
            }
        },
    };
</script>
