<script setup lang="ts">


import chatReactionService from "src/room/chat/chatReaction.ts";

import {HugeiconsIcon} from "@hugeicons/vue";
import {
  Coffee02Icon, FavouriteIcon,
  HandPointingDown01Icon,
  HelpSquareIcon,
  Sad01Icon,
  ShockedIcon,
  SurpriseIcon,
  Target02Icon,
  Tongue01Icon,
  Touch07Icon,
  TulipIcon,
  Video01Icon,
  SmileIcon, ThumbsUpIcon
} from "@hugeicons/core-free-icons";

</script>

<template>
  <div class="chatReactionPanel">
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(1)">
      <HugeiconsIcon :icon="SmileIcon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(2)">
      <HugeiconsIcon :icon="FavouriteIcon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(3)">
      <HugeiconsIcon :icon="Touch07Icon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(4)">
      <HugeiconsIcon :icon="ThumbsUpIcon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(5)">
      <HugeiconsIcon :icon="TulipIcon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(6)">
      <HugeiconsIcon :icon="Target02Icon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(7)">
      <HugeiconsIcon :icon="SurpriseIcon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(8)">
      <HugeiconsIcon :icon="Sad01Icon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(9)">
      <HugeiconsIcon :icon="HelpSquareIcon"/>
    </UButton>
    <UButton variant="ghost" color="neutral" @click="chatReactionService.send(10)">
      <HugeiconsIcon :icon="Coffee02Icon"/>
    </UButton>
  </div>
</template>

<style scoped>
.chatReactionPanel .p-button {
  padding: 4px;
  margin: 0px;
}
</style>
