import type { FileModel } from 'src/model/model_pb';
import { useFileStore } from 'src/room/file/fileStore';

const fileService = {
  list: {},

  setFileList(m: { [p: number]: FileModel }): any {
    const fileStore = useFileStore();

    this.list = m;

    const tmp = [];
    for (const k in m) {
      const f = m[k];
      if (!f) continue;
      if (f.pageCount < 1) continue;
      tmp.push(f);
      // fileStore.files.push(f)
    }
    fileStore.files = tmp;
  },
};

export default fileService;
