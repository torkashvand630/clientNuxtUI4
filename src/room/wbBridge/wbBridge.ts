import {PwaMessageType, type Viewport, type WbMessage} from "src/model/model_pb";


import type {MessageRequest} from "src/model/messaging_pb";
import appData from "src/plugins/appData";
// import {useUsersStore} from "../../../src/room/users/usersStore";
// import {usePWbStore} from "../../../src/room/whiteboard/wbStore";
import type {TestAffineEditorContainer} from "zzzzz/blocksuite/integration-test/src/editors/editor-container.ts";
import signalHelper from "src/room/plugins/signalHelper.ts";


const wbBridge = {
    sub: null,
    activeFile: {
        ID: 0,
        ext: 'pdf',
        name: 'default file',
        pageCount: 7,
        width: 1000,
        height: 800,
        d: null,
        meetId: 1,
        pid: '',
        serverId: '',
        prefix:''
    },
    activeDocID: '00',
    editor: {} as TestAffineEditorContainer,

};
export default wbBridge;
