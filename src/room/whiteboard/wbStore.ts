import { defineStore } from 'pinia';
import { type WbMessage } from 'src/model/model_pb';
import { useUsersStore } from '../users/usersStore.ts';
export const usePWbStore = defineStore('pwbstore', {
  state: () => {
    return {
      bgImage: '',
      pageList: [1],
      pageSelected: 1,
      activeFile: {
        id: 1,
        ext: 'pdf',
        name: 'default file',
        pageCount: 7,
        width: 1000,
        height: 800,
        d: null,
        meetID: 1,
      },
      MousePointer: false,
      tmpDisable: false,
      boardWidth: '100px',
      boardHeight: '100px',
      manualEdit: true,
      loadError: false,
      doc: {
        docId: '00',
        docCount: 5,
        editMode: 'edgeless',
        fileId: 1,
      } as WbMessage,
      visibleReadOnlyBiSizeMessage: true,
      syncOtherViewportWithMe:true,
      syncMyViewportWithEditor: true,
      tmpDisableExportPng: false,
    };
  },

  getters: {
    getPageList: state => {
      const r = [];
      for (let i = 0; i < state.doc.docCount; i++) {
        r.push(i + 1);
      }
      return r;
    },
    getReadOnly: state => {
      let r = true;
      if (state.tmpDisable || !useUsersStore().me?.permission?.board) {
        r = false;
      }
      return r;
    },
  },

  actions: {
    increment() {},
  },
});
