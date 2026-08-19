<script setup lang="ts">
import {ref} from "vue";
import {useLayoutStore} from "src/room/layout/layoutStore.ts";
import 'splitpanes/dist/splitpanes.css'
import Pane_3_1 from "./pane_3_1.vue";
import Pane_1_1 from "./pane_1_1.vue";
import pane_2 from "./pane_2.vue";
import {Splitpanes2, Pane} from '../plugins/splitpanes.es.js'
import {useLocalStore} from "src/stores/localStore.ts";
import Users from "src/room/users/users.vue";
import {useSettingsStore} from "src/room/settings/settingsStore.ts";
import Setting from "src/room/settings/setting.vue";
import chats from "src/room/chat/chats.vue"
import Webrtc from "src/room/webrtc/webrtc.vue";
import BasePanel from "src/room/panelManager/basePanel.vue";
import {usePanelStore} from "src/room/panelManager/panelStore.ts";
import {PanelType} from "src/model/messaging_pb.ts";
import Quiz from "src/room/quiz/quiz.vue";

const ls = useLayoutStore();
const localStore = useLocalStore();
const setStore = useSettingsStore()

</script>

<template>
  <div style="height: 100%;padding-top: 5px;overflow: hidden">

    <setting/>
    <quiz/>
    <div style="display: none">
      <keep-alive>
        <webrtc/>
      </keep-alive>
    </div>
    <splitpanes2 :rtl="localStore.isRtl">
      <pane v-if="ls.getPane_1" :size="ls.paneSize.p_1">
        <splitpanes2 :horizontal="true" :horizontal-reverse="ls.reverseLayout" class="leftPanel">
          <pane v-if="ls.pane_1_1">
            <pane_1_1/>
          </pane>
          <pane v-if="ls.chatShow">
            <chats/>
          </pane>
          <pane v-if="ls.usersShow">
            <users/>
          </pane>
        </splitpanes2>
      </pane>

      <pane :size="ls.paneSize.p_3" class="pane3">
        <splitpanes2 :horizontal="true" :horizontal-reverse="ls.reverseLayout" class="rightPanel">
          <pane v-if="ls.pane_3_1" :size="ls.paneSize.p_3_1" class="pane3-1">
            <pane_3_1/>
          </pane>
          <pane v-if="usePanelStore().activePanel!=PanelType.Conference || true" :size="ls.paneSize.p_3_2" class="pane3-2">
            <base-panel/>
          </pane>
        </splitpanes2>
      </pane>
      <pane v-if="ls.pane_2" :size="ls.paneSize.p_2">
        <pane_2/>
      </pane>
    </splitpanes2>


  </div>

</template>

<style scoped>

</style>
