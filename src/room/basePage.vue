<script setup>
import AppTopbar from "./component/AppTopbar.vue";
import AppFooter from "./component/AppFooter.vue";

import DPanel from "./component/dPanel.vue";
import initApp from "src/plugins/initApp.js";
import {usePanelStore} from "src/room/panelManager/panelStore.js";
import {useLayoutStore} from "src/room/layout/layoutStore.js";
import Join from "src/room/join/join.vue";
import {useJoinStore} from "src/room/join/joinStore.js";
import {joinRoom} from "src/room/join/joinRoom.js";
import initRoom from "src/room/plugins/initRoom.js";

const panelStore = usePanelStore();
const ls = useLayoutStore()
const joinStore=useJoinStore();
console.log("hh")
//initApp.init()
initRoom.init()
joinRoom.initJoinPanel();
</script>

<template>
  <join v-if="joinStore.showJoinPanel"></join>
  <div v-else id="room"   :class="'layout-container' + ' panel' + panelStore.activePanel +' reverse_'+ls.reverseLayout +' topBarInBottom'+ls.topBarInBottom   ">
    <AppTopbar/>
    <d-panel/>
    <!--        <div class="layout-grid">-->
    <!--            <StatsWidget />-->
    <!--            <div class="layout-grid-row">-->
    <!--                <SalesTrendWidget />-->
    <!--                <RecentActivityWidget />-->
    <!--            </div>-->
    <!--            <ProductOverviewWidget />-->
    <!--        </div>-->
<!--    <AppFooter/>-->
  </div>
</template>

<style scoped>

</style>
