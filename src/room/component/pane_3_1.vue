<template>
  <div v-if="ls.chatForceMobileShow && ls.id>3 && usePanelStore().activePanel==PanelType.Conference" style="flex: 1;height: 100%;max-width: 100%">
    <splitpanes2 :rtl="localStore.isRtl" :horizontal="ls.screen.h > ls.screen.w ? true : false"  >
      <pane>
        <div   style="height: 100%;width: 100%">
          <rtc-panel/>
        </div>
      </pane>
      <pane>
        <chats/>
      </pane>
    </splitpanes2>
  </div>
  <div v-else   style="flex: 1;height: 100%;max-width: 100%">
    <rtc-panel/>
  </div>



</template>

<script setup lang="ts">
import {onMounted, onUnmounted, ref} from "vue";
import {useLayoutStore} from "../layout/layoutStore.ts";

import Webrtc from "src/room/webrtc/webrtc.vue";
import {Pane, Splitpanes2} from "src/room/plugins/splitpanes.es";
import {useLocalStore} from "src/stores/localStore.ts";
import Chats from "src/room/chat/chats.vue";
import RtcPanel from "src/room/component/rtcPanel.vue";
import {usePanelStore} from "src/room/panelManager/panelStore.ts";
import {PanelType} from "src/model/messaging_pb.ts";

const ls = useLayoutStore();
//const myRef = ref<HTMLDivElement>();
const renderRtc = !ls.rtcRef;
const localStore = useLocalStore();

onMounted(() => {
  console.log("pane_3_1");
 // ls.rtcRef && myRef.value?.appendChild(ls.rtcRef);
  ls.pane_2 = false;
  ls.pane_1_1 = false;

  // setTimeout(()=> {
  //   ls.paneSize.p_3 = ls.paneSize.p_3 == 75 ? 76 : 75;
  //   ls.paneSize.p_2 = ls.paneSize.p_2 == 20 ? 19 : 20;
  //   ls.paneSize.p_1 = ls.paneSize.p_1 == 25 ? 24 : 25;
  // });
});
onUnmounted(() => {
  console.log("pane_3 unmounted");
});
</script>
