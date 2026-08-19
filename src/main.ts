import "vue-toastification/dist/index.css";
import "./assets/styles/main.css";
import "./assets/styles/css.css";
import "./assets/styles/dash.css";
import "./assets/main.css";
// import "./assets/styles/affinestyle.css";
import { createApp } from "vue";
import { createPinia } from 'pinia'
// @ts-ignore
import App from "./App.vue";
import router from './router/index';
import { registerSW } from 'virtual:pwa-register'
import {registerCustomSW} from "src/plugins/registerCustomSW.ts";
import Toast, {type PluginOptions } from "vue-toastification";
import ui from '@nuxt/ui/vue-plugin';
import { registerHugeIcons } from "src/ui/registerIcons";

console.log('start22')

// Make the legacy `i-lucide-*` icon names in this app resolve to HugeIcons.
registerHugeIcons()

registerCustomSW()
const options: PluginOptions = {
    transition: "Vue-Toastification__fade",
    // @ts-ignore
    position: "bottom-center",
    hideProgressBar: true,
    icon: false,
   // showCloseButtonOnHover: true

    // You can set your default options here
};

const pinia = createPinia()
const app = createApp(App).use(router);
app.use(Toast, options);
app.use(ui)
app.use(pinia)
app.mount("#app");
