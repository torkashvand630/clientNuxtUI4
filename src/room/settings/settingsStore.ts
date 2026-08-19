import { defineStore } from 'pinia';
import type {ClientConfig} from 'src/model/model_pb.ts';
import fullscreen from "src/room/component/fullScreen/fullscreen.ts";
//import { symRoundedLightMode } from '@quasar/extras/material-symbols-rounded';
export const useSettingsStore = defineStore('setting', {
  state: () => {
    return {
      title: 'tttt',
      drawer: false,
      rDrawer: false,
      activeTab: 'endMeet',
      show: false,
      tab: 'alarms',
      permission: {
        audio: true,
        video: false,
        screen: true,
        board: true,
        file: true,
        chat: true,
      },
      meetName: '',
      meetID: 0,
      //theme: symRoundedLightMode,
      clientConfig: {} as ClientConfig,
      fullScreen: false,
    };
  },
  actions: {
    increment() {},
  },
});
