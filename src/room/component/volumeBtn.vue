<template>

  <UButton variant="ghost" color="neutral"  @click="mutedToggle" aria-haspopup="true"  >
    <icon-volume-off v-if="rtcStore.muted" />
    <icon-volume v-else />

  </UButton>
</template>

<script setup lang="ts">
import { piIcon } from "src/ui/icons";
import { useRtcStore } from 'src/room/webrtc/rtcStore.ts';

import IconVolume from "src/assets/icon/iconVolume.vue";
import IconVolumeOff from "src/assets/icon/iconVolumeOff.vue";

const rtcStore = useRtcStore();

function mutedToggle(){
  rtcStore.muted = !rtcStore.muted
}
</script>

<style scoped>

</style>
