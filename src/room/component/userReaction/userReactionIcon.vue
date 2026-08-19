<script setup lang="ts">
import type {Chat} from "src/model/model_pb.ts";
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

const props = defineProps({reaction: Number, size: Number , color: String});
</script>

<template>

  <HugeiconsIcon v-if="reaction===1 " :size="size" :color="color" :icon="SmileIcon"   />
  <HugeiconsIcon v-if="reaction===2 " :size="size" :color="color" :icon="FavouriteIcon" />
  <HugeiconsIcon v-if="reaction===3 " :size="size" :color="color" :icon="Touch07Icon"/>
  <HugeiconsIcon v-if="reaction===4 " :size="size" :color="color" :icon="ThumbsUpIcon"/>
  <HugeiconsIcon v-if="reaction===5 " :size="size" :color="color" :icon="TulipIcon"/>
  <HugeiconsIcon v-if="reaction===6 " :size="size" :color="color" :icon="Target02Icon"/>
  <HugeiconsIcon v-if="reaction===7 " :size="size" :color="color" :icon="SurpriseIcon"/>
  <HugeiconsIcon v-if="reaction===8 " :size="size" :color="color" :icon="Sad01Icon"/>
  <HugeiconsIcon v-if="reaction===9 " :size="size" :color="color" :icon="HelpSquareIcon"/>
  <HugeiconsIcon v-if="reaction===10 " :size="size" :color="color" :icon="Coffee02Icon"/>
</template>

<style scoped>

</style>
