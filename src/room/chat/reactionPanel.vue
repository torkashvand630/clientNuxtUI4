<script setup lang="ts">
import {useChatStore} from "src/room/chat/chatStore.ts";
import {useLocalStore} from "src/stores/localStore.ts";
import {useUsersStore} from "src/room/users/usersStore.ts";
import type {Chat} from "src/model/model_pb.ts";
import chatReactionService from "src/room/chat/chatReaction.ts";
import {
  Coffee02Icon,
  FavouriteIcon, HelpSquareIcon, Sad01Icon,
  SmileIcon,
  SurpriseIcon,
  Target02Icon, ThumbsUpIcon,
  Tongue01Icon,
  Touch07Icon,
  TulipIcon
} from "@hugeicons/core-free-icons";
import {HugeiconsIcon} from "@hugeicons/vue";

const chatStore = useChatStore();
const t = useLocalStore().get;
const us = useUsersStore();
const props = defineProps({item: {} as Chat});
</script>

<template>
  <div v-if="!props.item"/>
  <template v-else>
    <div class="reactionPanel">
      <template v-for="[a, b] in chatStore.reactionList.get(props.item.ID)" :key="a">
        <div v-if="b>0" class="reactionPanelItem">
          {{ b }}
          <HugeiconsIcon v-if="a===1 "  :icon="SmileIcon"/>
          <HugeiconsIcon v-if="a===2 " :icon="FavouriteIcon"/>
          <HugeiconsIcon v-if="a===3 "  :icon="Touch07Icon"/>
          <HugeiconsIcon v-if="a===4 " :icon="ThumbsUpIcon"/>
          <HugeiconsIcon v-if="a===5 "  :icon="TulipIcon"/>
          <HugeiconsIcon v-if="a===6 " :icon="Target02Icon"/>
          <HugeiconsIcon v-if="a===7 "  :icon="SurpriseIcon"/>
          <HugeiconsIcon v-if="a===8 " :icon="Sad01Icon"/>
          <HugeiconsIcon v-if="a===9 "  :icon="HelpSquareIcon"/>
          <HugeiconsIcon v-if="a===10 " :icon="Coffee02Icon"/>
        </div>
      </template>

    </div>


  </template>
</template>

<style scoped>
.reactionPanelItem {
  display: flex;
  font-size: 10px;
  align-items: center;
  gap: 3px;
}
.reactionPanelItem svg{
  width: 16px!important;
  padding: 0px!important;
}
.reactionPanel {
  display: flex;
  flex-direction: row;
  gap: 10px;
}
</style>
