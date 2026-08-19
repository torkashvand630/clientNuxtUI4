<script setup>
import { useUiLayout } from "stores/useUiLayout.js";
import AppConfig from "src/components/AppConfig.vue";
import {onMounted, ref} from "vue";
import MyMenu from "src/components/myMenu.vue";
import LayoutBtn from "../layout/layoutBtn.vue";
import SelectLang from "src/ui/selectLang.vue";
import signal from "src/room/plugins/signal.ts";
import {useSettingsStore} from "src/room/settings/settingsStore.ts";
import UserAndChatBtn from "src/room/component/userAndChatBtn.vue";
import RtcToolbar from "src/room/webrtc/rtcToolbar.vue";
import ConfigBtn from "src/components/configBtn.vue";
import MainToolbar from "src/room/component/mainToolbar.vue";
import RaiseHand from "src/room/component/raiseHand/raiseHand.vue";
import VolumeBtn from "src/room/component/volumeBtn.vue";
import EndMeetBtn from "src/room/component/endMeetBtn.vue";
import FullScreenBtn from "src/room/component/fullScreen/fullScreenBtn.vue";
import ActionMenu from "src/room/component/actionMenu.vue";
import {useUsersStore} from "src/room/users/usersStore.js";


const setStore = useSettingsStore()


 onMounted(()=>{

    // signal.connect('d3nh1a1n4tjj875dti0g',42)

 })
</script>

<template>
    <div v-if="!useUsersStore().me.IsRecorder" class="topbar !ps-2.5">
        <div class="topbar-container">

          <user-and-chat-btn />
          <main-toolbar />
          <rtc-toolbar />
          <action-menu />


        </div>
    </div>
</template>
<style>
.topbar{
  /*background: #ffffff url("/img/4.jpg") repeat center / cover*/
}
</style>
