export function formatTimeAgo(timestamp: number, now: number = Date.now()): string {
    const seconds = Math.max(0, Math.floor((now - timestamp) / 1000));
    if (seconds < 60) return `${seconds}s`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;

    return `${Math.floor(days / 7)}w`;
}

export function formatTimeAgoLong(timestamp: number, now: number = Date.now()): string {
    let remaining = Math.max(0, Math.floor((now - timestamp) / 1000));

    const days = Math.floor(remaining / 86400);
    remaining -= days * 86400;
    const hours = Math.floor(remaining / 3600);
    remaining -= hours * 3600;
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining - minutes * 60;

    const parts: string[] = [];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    if (seconds || parts.length === 0) parts.push(`${seconds}s`);
    return parts.join(" ");
}

type Listener = (now: number) => void;

const listeners = new Set<Listener>();
let timer: ReturnType<typeof setInterval> | null = null;

function tick() {
    // maybe we do want this, maybe not.
    // if (document.hidden) return;
    const now = Date.now();
    // @ts-expect-error the typescript version being used doesn't recognize "ES2025" as a valid
    // "target" option (in tsconfig.json), at least when acting as LSP (compiles fine)
    for (const listener of listeners) listener(now);
}

// returns function that unsubscribes
export function subscribeToClock(listener: Listener): () => void {
    listeners.add(listener);
    if (timer === null) timer = setInterval(tick, 1000);
    listener(Date.now());

    return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && timer !== null) {
            clearInterval(timer);
            timer = null;
        }
    };
}
