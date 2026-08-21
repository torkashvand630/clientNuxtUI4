<script setup lang="ts">
import {ref} from "vue";
import {useLocalStore} from "@/stores/localStore.ts";

import IconHand from "@/assets/icon/iconHand.vue";
import userReactionService from "@/room/components/toolbar/userReaction/userReactionService.ts";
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
import {useUsersStore} from "@/room/users/usersStore.ts";



const t= useLocalStore().get
const us = useUsersStore();


const open = ref(false);

const send=(reaction: number)=>{
  userReactionService.send(reaction)
  setTimeout(()=>{
    open.value = false;
  },500)
}
</script>

<template>
  <UPopover v-model:open="open" :content="{ side: 'bottom', align: 'start', sideOffset: 5 }" :ui="{ content: 'w-auto' }">
    <UButton variant="ghost" color="neutral" aria-haspopup="true" class="!p-1">
      <icon-hand :color="us.raiseHandColor=='' ? 'currentColor' : us.raiseHandColor"  />
    </UButton>

    <template #content>
      <div class="userReactionPanel">
        <UButton variant="ghost" color="neutral" @click="send(1)">
          <HugeiconsIcon :icon="SmileIcon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(2)">
          <HugeiconsIcon :icon="FavouriteIcon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(3)">
          <HugeiconsIcon :icon="Touch07Icon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(4)">
          <HugeiconsIcon :icon="ThumbsUpIcon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(5)">
          <HugeiconsIcon :icon="TulipIcon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(6)">
          <HugeiconsIcon :icon="Target02Icon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(7)">
          <HugeiconsIcon :icon="SurpriseIcon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(8)">
          <HugeiconsIcon :icon="Sad01Icon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(9)">
          <HugeiconsIcon :icon="HelpSquareIcon"/>
        </UButton>
        <UButton variant="ghost" color="neutral" @click="send(10)">
          <HugeiconsIcon :icon="Coffee02Icon"/>
        </UButton>
      </div>
    </template>
  </UPopover>
</template>

<style scoped>
.userReactionPanel{
  padding: 6px 4px 0 4px;
}
.userReactionPanel button{
  padding: 6px!important;
}
</style>
