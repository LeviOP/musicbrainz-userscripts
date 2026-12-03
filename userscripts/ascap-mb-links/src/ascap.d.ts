import type Vue from "vue";
import { ToggleAceModal } from "./ascap-types";

declare module "vue/types/vue" {
  interface Vue {
      toggleAceModal: ToggleAceModal;
  }
}
