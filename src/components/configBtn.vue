<script setup lang="ts">
import {useUiLayout} from "src/stores/useUiLayout";
import {onMounted} from "vue";
import initApp from "src/plugins/initApp.ts";
import SurfaceBtn from "src/components/surfaceBtn.vue";
import {HugeiconsIcon} from "@hugeicons/vue";
import {Moon02Icon, Sun03Icon} from "@hugeicons/core-free-icons";

const { primaryColors, surfaces, primary, surface, isDarkMode, updateColors ,
  setDarkMode, setSurface , setPrimary , toggleDarkMode ,  darkness,
  toggleDarkness , setDarkness} = useUiLayout();

onMounted(() => {

  let storageTheme = localStorage.getItem('theme');
  if (!storageTheme || storageTheme == '') {
    initApp.setDarkMode(true);
    setDarkMode(true);

  }else {
    if ( storageTheme === 'dark_mode' && !isDarkMode) {
      setDarkMode(true);

    }
    if ( storageTheme === 'light_mode' && isDarkMode) {
      setDarkMode(false);

    }
    if(storageTheme === 'dark_mode'){
      initApp.setDarkMode(true);
      //setDarkMode(true);
    }else {
      initApp.setDarkMode(false);
      //setDarkMode(false);
    }
  }


  let primaryColors=localStorage.getItem('primaryColors');
  if (primaryColors != null && primaryColors != '') {
    updateColors('primary', primaryColors);
  }else {
    updateColors('primary' , 'lime')
  }

  let surfaceStorage=localStorage.getItem('surface');
  if (surfaceStorage != null && surfaceStorage != '') {
    updateColors('surface', surfaceStorage);
  }else {
    updateColors('surface' , 'neutral')
  }

  let storageDarkness = localStorage.getItem('darkness');
  if (storageDarkness != null  ) {
    if( storageDarkness=='false'     )   setDarkness(false);
    else setDarkness(true);

  }
  console.log('storageDarkness',storageDarkness);


});
</script>

<template>
  <surface-btn />

  <UButton
      type="button"
      size="sm"
      color="neutral"
      variant="ghost"
      :aria-label="isDarkMode ? 'light mode' : 'dark mode'"
      @click="toggleDarkMode"
  >
    <HugeiconsIcon :icon="isDarkMode ? Moon02Icon : Sun03Icon" :size="18" />
  </UButton>
</template>

<style scoped>

</style>
