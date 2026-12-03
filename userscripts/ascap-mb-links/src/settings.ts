import { mapMangledModuleLazy } from "userscript-webpack-patcher";
import { ToggleAceModal } from "./ascap-types";

function createSettings<T extends Record<string, unknown>>(defaults: T): T {
    const stored = {} as T;

    for (const key of Object.keys(defaults) as (keyof T)[]) {
        stored[key] = GM_getValue(key as string, defaults[key]);

        GM_addValueChangeListener(key as string, (_name, _oldValue, newValue, remote) => {
            if (remote) stored[key] = newValue as T[typeof key];
        });
    }

    return new Proxy(stored, {
        set(target, property, value) {
            if (typeof property === "string") {
                GM_setValue(property, value);
            }

            return Reflect.set(target, property, value);
        },
    });
}

// Everything here is gotten and set from GM_getValue and GM_setValue
export const settings = createSettings({
    debugEnabled: false,
    showNotFound: true,
});

const { toggleAceModal }: { toggleAceModal: ToggleAceModal } = mapMangledModuleLazy(`dispatch\({type:"toggleModal"`, {
    toggleAceModal: (m) => {
        if (typeof m !== "function") return false;
        return m.toString().includes(`dispatch\({type:"toggleModal"`);
    }
});

export function openSettings() {
    // Uses the name of the globally registered "MbSettingsModal" component that we inject
    toggleAceModal("MbSettingsModal");
}
