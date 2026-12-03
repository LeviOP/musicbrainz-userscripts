<template>
    <div ref="wrap" class="c-modal__wrap c-modal--width-md" tabindex="-1" role="dialog" aria-labelledby="mbSettingsLabel" @keydown.esc.stop="close">
        <div class="c-modal__inner" role="document">
            <div class="c-modal__body">
                <div class="c-modal__body-group">
                    <div class="c-modal__header">
                        <div id="mbSettingsLabel" class="c-modal__heading">MusicBrainz links for ASCAP settings</div>
                        <button class="c-modal__btn-close" aria-label="close modal" data-modal-close type="button" @click="close">
                            <svg class="c-icon c-icon--size-auto" aria-hidden="true" width="24" height="24" stroke-width="2">
                                <title>Close Modal</title>
                                <use xlink:href="#x" />
                            </svg>
                        </button>
                    </div>

                    <div class="c-modal__content t-body_sm">
                        <!-- A plain input styled like their text input. Their quaverTextInput isn't used because it
                             reads and writes the Vuex store, which we don't want to pollute. -->
                        <!-- <div class="input-container dropdown c-text-input u-spacing-outside-bottom" :class="{ 'has-focus': ttlFocus, 'has-input': cacheTtlHours !== '' }"> -->
                        <!--     <label for="mb-cache-ttl">Cache lifetime (hours)</label> -->
                        <!--     <input id="mb-cache-ttl" type="number" min="0" step="1" v-model.number="" @focus="ttlFocus = true" @blur="ttlFocus = false" /> -->
                        <!-- </div> -->

                        <!-- quaverCheckbox is globally registered by ASCAP's app and is self-contained -->
                        <quaver-checkbox label="Show not-found markers outside debug mode" checkboxType="mb-show-not-found" :defaultValue="settings.showNotFound" @checkboxToggled="setShowNotFound" />

                        <quaver-checkbox class="u-spacing-outside-bottom" label="Enable debug mode" checkboxType="mb-debug-mode" :defaultValue="settings.debugEnabled" @checkboxToggled="setDebug" />
                    </div>
                </div>

                <div class="c-modal__footer">
                    <button class="c-btn c-btn--size-full" type="button" @click="close">Done</button>
                </div>
            </div>
        </div>
        <div class="c-modal__clickable-area" data-modal-close @click="close"></div>
    </div>
</template>

<script lang="ts">
    import { settings } from "./settings.js";

    export default {
        name: "MbSettingsModal",

        data() {
            return {
                // returning the shared object from data() lets the host's Vue track it
                settings,
                // ttlFocus: false,
            };
        },

        // watch: {
        //     cacheTtlHours(value: number | "") {
        //         // // an empty or negative field isn't saved, so the last good value stays in storage
        //         // if (typeof value === "number" && value >= 0) GM_setValue("cacheTtlHours", value);
        //     },
        // },

        mounted() {
            // their modals use tabindex="-1", and focusing the wrapper makes Escape work right away
            (this.$refs.wrap as HTMLElement).focus();
        },

        methods: {
            setShowNotFound(value: boolean) {
                settings.showNotFound = value;
            },

            setDebug(value: boolean) {
                settings.debugEnabled = value;
            },

            close() {
                this.toggleAceModal("closed");
            },
        },
    };
</script>
