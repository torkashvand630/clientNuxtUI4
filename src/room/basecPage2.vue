<script setup lang="ts">
import {computed, onMounted, ref, watch} from 'vue';
import { Splitpanes2, Pane } from '@/room/utils/splitpanes.es';

import MainToolbar from '@/room/components/MainToolbar.vue';
import StageArea from '@/room/components/StageArea.vue';
import SidePods from '@/room/components/SidePods.vue';

//import StatusBar from '@/components/StatusBar.vue';
//import { ar } from '@nuxt/ui/locale'
import { useLayoutMStore } from '@/room/stores/layout.store';
import { useViewport } from '@/room/composables/useViewport';
import {  useAttendeeStore} from '@/room/stores/attendee.store';
import type { SplitpanesPaneSize } from '@/room/types/pod';
import { useActivitySimulator } from '@/room/composables/useActivitySimulator'
import Join from "@/room/join/join.vue";
const layout = useLayoutMStore();
const { isMobile } = useViewport();
import  {useJoinStore} from 'src/room/join/joinStore.ts'
import initRoom from "@/room/plugins/initRoom.ts";
import {joinRoom} from "@/room/join/joinRoom.ts";
import {useLocalStore} from "@/stores/localStore.ts";
import Webrtc from "@/room/webrtc/webrtc.vue";
import {useLayoutStore} from "@/room/layout/layoutStore.ts";
import RtcHiddenPanel from "@/room/webrtc/rtcHiddenPanel.vue";
import DrawerPod from "@/room/components/drawerPod.vue";
import ChatDropDown from "@/room/chat/chatDropDown.vue";
import Quiz from "@/room/quiz/quiz.vue";
import Setting from "@/room/settings/setting.vue";
import MySide from "@/room/components/mySide.vue";
import QuizDrawer from "@/room/quiz/quizDrawer.vue";


const localStore = useLocalStore();
const joinStore=useJoinStore();
console.log("hh")
//initApp.init()
initRoom.init();
joinRoom.initJoinPanel();
if (!layout.podCount) layout.bootstrapDefaultLayout();
watch(isMobile, (value) => layout.setCompact(value), { immediate: true });

const maximizedPod = computed(() => layout.maximizedPod);
const onRootResized = (panes: SplitpanesPaneSize[]) => layout.applyRootSizes(panes);
const x = useAttendeeStore()
x.join({ name:'aaa llii ',role:'host', micOn :true ,cameraOn:true })

onMounted(() => {
  // console.error('onMounted basicpage2')
  // console.log(layout);
  // if(webrtcHiddenRef.value){
  //   useLayoutStore().webrtcHiddenRef = webrtcHiddenRef.value;
  // }
  // useLayoutStore().rtcRef = webrtcHiddenRef.value;
  // console.log(layout);
});
//useActivitySimulator()
</script>

<template>
  <join v-if="joinStore.showJoinPanel"></join>
  <div v-else  >
    <div class="flex h-screen min-h-0 flex-col layout-container">

      <quiz-drawer/>
      <MainToolbar />
      <drawer-pod/>
      <chat-drop-down />
      <rtc-hidden-panel/>
      <main class="relative min-h-0 flex-1 p-1 !pt-1.5  ">
        <!-- A maximized pod takes over the whole working area -->
        <!-- Splitpanes between the stage and the side pods -->
        <Splitpanes2
            :rtl="localStore.isRtl"
            class="app-splitpanes"
            :horizontal="layout.compact"
            :push-other-panes="false"

        >
          <Pane
              v-if="layout.showSide"
              :size="layout.sideSize"
              :min-size="10"
              :max-size="90"
          >
<!--            <SidePods />-->
            <my-side/>
          </Pane>
          <Pane :size="layout.showSide ? layout.stageSize : 100" :min-size="10">
            <StageArea />
          </Pane>


        </Splitpanes2>
      </main>
      <setting/>
      <!--      <StatusBar />-->
    </div>
  </div>
</template>
