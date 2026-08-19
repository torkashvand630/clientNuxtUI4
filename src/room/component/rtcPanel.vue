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
  console.log("pane_2");
  ls.rtcRef && myRef.value?.appendChild(ls.rtcRef);
 // ls.pane_3_1 = false;
 // ls.pane_1_1 = false;



});
onUnmounted(() => {
  console.log("pane_2 unmounted");
});
</script>


<style scoped>

</style>

