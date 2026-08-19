<script setup lang="ts">
import {useAppConfig} from "@nuxt/ui/runtime/vue/composables/useAppConfig.js";
import { ref, computed } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'
import { useColorMode } from '@vueuse/core'

defineProps<{
  collapsed?: boolean
}>()

const colorMode = useColorMode()
const appConfig = useAppConfig()

const colors = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose']
const neutrals = ['slate', 'gray', 'zinc', 'neutral', 'stone', 'taupe', 'mauve', 'mist', 'olive']
const items3 = computed<DropdownMenuItem[][]>(() => ([[{
      label: 'Theme',
      icon: 'i-lucide-palette',
      children: [{
        label: 'Primary',
        slot: 'chip',
        chip: appConfig.ui.colors.primary,
        content: {
          align: 'center',
          collisionPadding: 16
        },
        children: colors.map(color => ({
          label: color,
          chip: color,
          slot: 'chip',
          checked: appConfig.ui.colors.primary === color,
          type: 'checkbox',
          onSelect: (e) => {
            e.preventDefault()

            appConfig.ui.colors.primary = color
          }
        }))
      }, {
        label: 'Neutral',
        slot: 'chip',
        chip: appConfig.ui.colors.neutral === 'neutral' ? 'old-neutral' : appConfig.ui.colors.neutral,
        content: {
          align: 'end',
          collisionPadding: 16
        },
        children: neutrals.map(color => ({
          label: color,
          chip: color === 'neutral' ? 'old-neutral' : color,
          slot: 'chip',
          type: 'checkbox',
          checked: appConfig.ui.colors.neutral === color,
          onSelect: (e) => {
            e.preventDefault()

            appConfig.ui.colors.neutral = color
          }
        }))
      }]
    }, {
      label: 'Appearance',
      icon: 'i-lucide-sun-moon',
      children: [{
        label: 'Light',
        icon: 'i-lucide-sun',
        type: 'checkbox',
        checked: colorMode.value === 'light',
        onSelect(e: Event) {
          e.preventDefault()

          colorMode.value = 'light'
        }
      }, {
        label: 'Dark',
        icon: 'i-lucide-moon',
        type: 'checkbox',
        checked: colorMode.value === 'dark',
        onUpdateChecked(checked: boolean) {
          if (checked) {
            colorMode.value = 'dark'
          }
        },
        onSelect(e: Event) {
          e.preventDefault()
        }
      }]
}]]))

const items = ref<DropdownMenuItem[]>([])
colors.forEach(color => {
  let c = {
    label: color,
    chip: color,
    slot: 'chip',
    checked: appConfig.ui.colors.primary === color,
    type: 'checkbox' as const,
    onSelect: (e: Event) => {
      e.preventDefault()
      appConfig.ui.colors.primary = color
    }
      }
      items.value.push(c)
})
const items2 = ref<DropdownMenuItem[]>([])
neutrals.forEach(color => {
  let c = {
    label: color,
    chip: color === 'neutral' ? 'old-neutral' : color,
    slot: 'chip',
    type: 'checkbox' as const,
    checked: appConfig.ui.colors.neutral === color,
    onSelect: (e: Event) => {
      e.preventDefault()

      appConfig.ui.colors.neutral = color
    }
  }
  items2.value.push(c)
})
</script>

<template>
  <UDropdownMenu :items="items3">
    <UButton icon="i-lucide-menu" color="neutral" variant="outline" />
  </UDropdownMenu>

  <UDropdownMenu :items="items2">
    <UButton icon="i-lucide-menu" color="neutral" variant="outline" />
  </UDropdownMenu>
</template>
<style scoped>

</style>