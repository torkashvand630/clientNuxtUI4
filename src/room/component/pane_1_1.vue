<template>
  <div ref="myRef" style="flex: 1;height: 100%;max-width: 100%">
<!--    <webrtc v-if="renderRtc"/>-->
  </div>

</template>

<script setup lang="ts">
import {onMounted, onUnmounted, ref} from "vue";
import {useLayoutStore} from "../layout/layoutStore.ts";
//import rtc from "./rtc.vue";
import Webrtc from "src/room/webrtc/webrtc.vue";

const ls = useLayoutStore();
const myRef = ref<HTMLDivElement>();
const renderRtc = !ls.rtcRef;


onMounted(() => {
  console.log("pane_1_1");
  ls.rtcRef && myRef.value?.appendChild(ls.rtcRef);
  ls.pane_3_1 = false;
  ls.pane_2 = false;
  ls.paneSize.p_1_1 = 34;
  ls.paneSize.p_1_2 = 33;
  ls.paneSize.p_1_3 = 33;
  // setTimeout(()=> {
  //   ls.paneSize.p_3 = ls.paneSize.p_3 == 75 ? 76 : 75;
  //   ls.paneSize.p_2 = 0;
  //   ls.paneSize.p_1 = ls.paneSize.p_1 == 25 ? 24 : 25;
  // });
})
onUnmounted(() => {
  console.log("pane_1-1 unmounted");
});
</script>
