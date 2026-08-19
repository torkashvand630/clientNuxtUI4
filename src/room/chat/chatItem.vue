<template>
  <div v-if="!props.item"/>
  <div v-else :class="className">
    <div :id="'chatItem_bb' + props.item.ID" class="chat">
      <UBadge v-if="chatStore.newChatId===props.item.ID" :label="t('new')" class="!text-xs !font-thin"></UBadge>
      <UBadge v-if="chatStore.pinChatId===props.item.ID" :label="t('pinMessage')" class="!text-xs !font-thin !p-0 !px-0.5"></UBadge>
      <div v-if="props.item.IsReply" class="chatReply">
        {{ props.item.ReplyText }}
      </div>

         <span class="chatItemFirstPart"  >
          <UButton v-if="us.perm.chat" size="sm" variant="ghost" :icon="piIcon('ellipsis-h')" aria-haspopup="true" @click="selectItem( props.item?.ID , $event)" aria-controls="overlay_menu" class="chatItemDropDownIcon" />

            <span @click="userManager.userClick(props.item.UserId || '')"
                  class="chatUserName">{{ props.item.UserName }} ::
            </span>
          </span>
        {{ props.item?.Text }}

        <reaction-panel v-if="chatStore.reactionList.get(props.item.ID)" :item="props.item"/>

    </div>
  </div>

</template>

<script setup lang="ts">
import { piIcon } from "src/ui/icons";
//import {Chat, ChatMessage, ChatMessageType, Participant} from 'src/model/model_pb';
import {type Chat, ChatSchema} from 'src/model/model_pb';
import {useChatStore} from 'src/room/chat/chatStore.ts';
import {useUsersStore} from 'src/room/users/usersStore.ts';
import userManager from 'src/room/users/userManager.ts';
import {useLocalStore} from "src/stores/localStore.ts";
import ReactionPanel from "src/room/chat/reactionPanel.vue";
import { create, fromBinary, toBinary, toJson } from "@bufbuild/protobuf";
const chatStore = useChatStore();
const t=useLocalStore().get;
const us = useUsersStore();
//const props = defineProps({item: create(ChatSchema ,{})});
const props = defineProps({item: {} as Chat,});
let className = 'chatItem'
if (props.item?.ID == chatStore.pinChatId) {
  className = className + ' chatPinItem'
}
if (props.item?.UserId == us.me.id) className = className + ' myChatItem'
//const item = props.item;
//console.log(item);

const selectItem = function (id: string | undefined, event: Event) {
  console.log(id);
  console.log(event);
  if (!id) return;

  let list = chatStore.getActiveChats
  let item = list.get(id)
  if(!item) return;

  let clone = Object.assign({}, item);
  if (!clone) return;
  chatStore.replyText = '';
  chatStore.current = item;
  chatStore.currentClone = clone;
  console.log(clone);
  chatStore.tab = 'reply';
  chatStore.menuRef.toggle(event);
};
</script>


<style >
.chatItem {

}
.chatItemFirstPart{
  display: inline-flex;align-items: center;position: relative;
  
}
.chatItemDropDownIcon {
  max-width: 25px;
  margin-inline-end: 7px;

  /*padding: 0;
  margin: 0;
  padding-top: 10px;*/
}
</style>
