<template>
  <div ref="myRef" class="box" >


    <input-form :pod="pod" :zone="zone" />
    <div class="boxBody" style="padding: 5px 0">

      <div ref="scrollRef" class="chatScroll pod-scroll" @scroll="onScroll">
        <div v-if="chatStore.isPrivate">
          <UButton color="neutral" variant="soft" size="sm" type="button" :label="t('returnToPublicChat')" @click="chatService.switchPrivateOrPublic(false )" />

        </div>
        <div class="chatList">
          <template v-for="[a, item] in chatStore.getActiveChats" :key="item.ID">
            <chat-item v-if="chatStore.pinChatId != a" :item="item" />
          </template>
          <chat-item v-if="chatStore.pinChat && !chatStore.isPrivate " :item="chatStore.pinChat" />
        </div>
        <UButton
            v-show="showScrollTop"
            class="chatScrollTop rounded-full"
            color="primary"
            :icon="piIcon('arrow-up')"
            aria-label="scroll to top"
            @click="scrollToTop"
        />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { piIcon } from 'src/ui/icons';
import chatService from 'src/room/chat/chatService';
import { useChatStore } from 'src/room/chat/chatStore';
import { useLocalStore } from 'src/stores/localStore';
import { onMounted, onUnmounted  , ref } from 'vue';
import { useUsersStore } from 'src/room/users/usersStore';
//import { useQuasar, type VueStyleProp } from 'quasar';
//import ChatAction from 'src/room/chat/chatAction.vue';
//import UserMenu from 'src/room/users/userMenu.vue';
//import { symRoundedMoreHoriz, symRoundedSend } from '@quasar/extras/material-symbols-rounded';
//import userManager from 'src/room/users/userManager.ts';
import ChatItem from 'src/room/chat/chatItem.vue';
//import {Participant} from "src/model/model_pb.ts";
import ChatDropDown from "src/room/chat/chatDropDown.vue";
import InputForm from "src/room/chat/inputForm.vue";
import type {PodInstance, PodZone} from "@/room/types/pod.ts";
import {useLayoutMStore} from "@/room/stores/layout.store.ts";
const layout = useLayoutMStore();
const props = defineProps<{
  pod: PodInstance;
  zone: PodZone;
}>();
console.log(props);
const t = useLocalStore().get;
const myRef = ref();
const chatStore = useChatStore();
const us = useUsersStore();
const submitting = ref(false);
const scrollRef = ref<HTMLElement | null>(null);
const showScrollTop = ref(false);

function onScroll() {
  const el = scrollRef.value;
  if (!el) return;
  showScrollTop.value = el.scrollTop > 100;
}

function scrollToTop() {
  scrollRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
}



onMounted(() => {
  //chatStore.setScrollAreaRef(scrollAreaRef.value);

});


onUnmounted(() => {
  console.log("unmounted chat panel");
});


</script>



<style >
.chatList{
  display: flex;
  flex-direction: column-reverse;
}

.chatScroll {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}

.chatScrollTop {
  position: sticky;
  bottom: 10px;
  inset-inline-end: 10px;
  float: inline-end;
  z-index: 5;
}



.chatPinItem .chat {
  /*background-color: var(--ui-color-neutral-400) !important;*/
  width: 100%;
  margin: 0!important;
}

/*.dark .chatPinItem .chat {
  background-color: var(--ui-color-neutral-950) !important;

}

.dark.darkness .chatPinItem .chat {
  background-color: black !important;
}*/

.dark .chat {
  background-color: var(--ui-color-neutral-700) !important;
  color: #ffffff;
}
.dark.darkness .chat {
  background-color: var(--ui-color-neutral-800) !important;
}
/*.dark .chatItem{
  border-bottom: 1px solid var(--ui-color-neutral-900);
}*/
/*.dark.darkness .chatItem{
  border-bottom: 1px solid var(--ui-color-neutral-950);
}*/
.myChatItem {
  direction: rtl !important;
}

html[dir='rtl'] .myChatItem {
  direction: ltr !important;
}
.chatItem {
  padding: 7px 0;
  margin: 0 7px;
/*  border-bottom: 1px solid var(--ui-color-neutral-200);*/
}
.chatPinItem{
  margin: 0;

}
.chat {
  padding: 5px;
  padding-inline-start: 5px;
  padding-inline-end: 12px;
  border-radius: 5px;
  background-color: var(--ui-color-neutral-100);
  width: fit-content;

}

.chatReply {
  padding: 7px;
  border-radius: 4px;
  margin-bottom: 8px;
  border: 1px solid #4d4848;
}

.chatUserName {
  font-weight: normal;
  padding-inline-end: 4px;
  opacity: 0.7;
  cursor: pointer;
  padding-top: 3px;
}
html[dir='rtl'] .chatUserName {
  padding-top: 0px!important;
}


.chat button {
  height: 20px;
}
</style>
