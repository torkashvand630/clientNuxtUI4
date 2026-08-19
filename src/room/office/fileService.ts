import type { OfficeFileDto, OfficeFile } from 'src/model/model_pb';
import { useOfficeFileStore } from 'src/room/office/officeFileStore';
import type {EndMeet, MessageRequest, OfficeFileSelectRequest, OfficeFileSelectResponse} from 'src/model/messaging_pb';
//import hub from 'src/room/plugins/hub';
//import { useLocalStore } from 'src/stores/localStore';
import { useUsersStore } from 'src/room/users/usersStore';
import { useSettingsStore } from 'src/room/settings/settingsStore';
import panelManager from 'src/room/panelManager/panelManager';
import signalHelper from "src/room/plugins/signalHelper.ts";

const officeFileService = {
  list: {},
  setBaseDto(m: OfficeFileDto): any {
    const fileStore = useOfficeFileStore();

    const list = m.officeFileList;
    if (list) {
      this.setFileList(list);
    }
    fileStore.officeFileDto = m;
  },

  setFileList(m: { [p: number]: OfficeFile }): any {
    const fileStore = useOfficeFileStore();

    this.list = m;

    const tmp = [];
    for (const k in m) {
      const f = m[k];
      if (!f) continue;

      tmp.push(f);
      // fileStore.files.push(f)
    }
    fileStore.files = tmp;
  },

  sendSelectFile(fileID: string, fileName: string , officeType : string): any {
    if (!useUsersStore().me.permission?.office) return;
    //useWbStore().tmpDisable=true

    console.log(fileID);
    // const resp = {
    //   message: {
    //     case: 'officeFileSelect',
    //     value: {
    //       id: fileID,
    //       name: fileName,
    //       officeType: officeType,
    //     } as OfficeFileSelectRequest,
    //   },
    // } as MessageRequest;
    // hub.send(resp);

    const cm =  {
          id: fileID,
          name: fileName,
          officeType: officeType,
        } as OfficeFileSelectRequest
    signalHelper.sendMessage("officeFileSelect" , cm)
    useSettingsStore().rDrawer = false;
  },

  getSelectFile(m: OfficeFileSelectResponse) {
    const fileStore = useOfficeFileStore();
    if (!m) return;
    fileStore.officeFileDto.activeFileId = m.id;
    fileStore.officeFileDto.activeFileName = m.name;
    fileStore.officeFileDto.activeFilePath= m.path;
    fileStore.officeFileDto.activeOfficeType = m.officeType;
    panelManager.activeOfficeFromServer();
    console.log(m.id);

    fileStore.files.forEach((file) => {
      if(file.pid === m.pid) {
        file.ext=m.ext;
        file.id=m.id ;
      }
    })
  },
};

export default officeFileService;
