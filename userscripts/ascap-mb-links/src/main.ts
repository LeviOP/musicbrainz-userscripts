import { init } from "userscript-webpack-patcher";
import MbEntityLinks from "./MbEntityLinks.vue";
import MbSettingsModal from "./MbSettingsModal.vue";
import { update } from "./storage-schema";
import { settings, openSettings } from "./settings";

function toggleDebugMode() {
    settings.debugEnabled = !settings.debugEnabled;
}

GM_registerMenuCommand("Toggle debug mode", toggleDebugMode, { autoClose: false });
GM_registerMenuCommand("Open settings", openSettings);

update();

init({
    patches: [
        {
            find: `name:"workCreditorsTable"`,
            replacement: [
                // Parties (authors, publishers)
                {
                    match: /creditorEntry:Object\(.\..\)\(.,function\(\){var (.)=this,(.)=\1\._self\._c;return \2\("tr",\[\2\("td",\[/,
                    replace: `$&$2($[MbEntityLinks],{props:{type:$1.roleCode==="P"?"label":"artist",identifier:$1.ipiNaNum}}),`,
                },
                // Works
                {
                    match: /function\(\){var (.)=this,(.)=\1\._self\._c;return \2\("div",{class:{"has-marker":\1\.songview}},\[\2\("h2",{staticClass:"[^"]*",class:{[^}]*}},\[/,
                    replace: `$&$2($[MbEntityLinks],{props:{type:"work",identifier:$1.cardInfo.ISWCCde}}),`,
                },
            ],
            inject: { MbEntityLinks },
        },
        {
            find: `directive("scroll-lock`,
            replacement: [
                // Injected registered global components
                {
                    match: /(\w+\.\w+)\.directive\("scroll-lock"/,
                    replace: `$1.component("MbSettingsModal",$[MbSettingsModal]),$&`,
                },
            ],
            inject: { MbSettingsModal },
        }
    ]
});
