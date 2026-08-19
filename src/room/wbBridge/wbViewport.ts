import {usePWbStore} from "src/room/whiteboard/wbStore.ts";
import {useUsersStore} from "src/room/users/usersStore.ts";
import {PwaMessageType, type Viewport, type WbMessage} from "src/model/model_pb.ts";

// import {Bound} from "zzzzz/blocksuite/framework/global/src/gfx";
import wbBridge from "src/room/wbBridge/wbBridge.ts";
import signalHelper from "src/room/plugins/signalHelper.ts";

const wbViewport ={
    sendViewportId: 0,
    disableSendViewport: false,
    lastViewport: {} as any,
    lastBound: {} as any,
    lastSendTime: Date.now(),

    serverViewport: {} as any,

    getBound(x: number, y: number, w: number, h: number) {
        this.lastBound.active = false;
        const e = wbBridge.editor.querySelector('affine-edgeless-root');
        if (!e) {
            console.log("editor not found");
            return;
        }
        let b = e.gfx.getFullElementsBound();
        if (!b  ) {
            if(wbBridge.activeFile.ID == 0 ) return;
            b = {x:0,y:0 , w:0 , h:0} as Bound;

        }
        //console.error(b)
        let png_x , png_y , png_w , png_h ;
        if (wbBridge.activeFile.ID !== 0) {
            //const {zoom, translateX, translateY} = e.gfx.viewport;
            //let scale = 1 / zoom

            //console.warn(zoom, translateX, translateY);

            png_w = wbBridge.activeFile.width //* scale
            png_h = wbBridge.activeFile.height //* scale

            // let w1 = (translateX) - (w / 2)
            // let h1 = (translateY) - (h / 2)
            //console.log(bound)
            png_x = -(png_w / 2) //* zoom //  w1* scale
            png_y = -(png_h / 2) //* zoom//  h1* scale

            //console.error(png_x + '  , ' + png_y + ' , ' + png_w + ' , ' + png_h)
            let x0 = Math.min(b.x , png_x)
            let y0= Math.min(b.y , png_y)
            let png_x2 = png_x+ png_w
            let png_y2 = png_y+ png_h
            let x2 = b.x + b.w

            let y2 = b.y + b.h
            let w2 = Math.max(x2 , png_x2)
            let h2 = Math.max(y2 , png_y2)
            b.x = x0
            b.y = y0
            b.w = w2 - b.x
            b.h = h2 - b.y


            // console.log('b' , b)
            // b.w = Math.max(b.w , png_w)
            // b.h = Math.max(b.h , png_h)
        }
        let x1 = Math.max(x, b.x)
        let y1 = Math.max(y, b.y)
        let x2 = Math.min(x + w, b.x + b.w)
        let y2 = Math.min(y + h, b.y + b.h)
        let w1 = x2 - x1
        let h1 = y2 - y1
        this.lastBound.active = true;
        x1 = Math.floor(x1)
        y1 = Math.floor(y1)
        h1 = Math.floor(h1)
        w1 = Math.floor(w1)
        const m = 600
        //console.error(x1, y1, w1, h1)
        if (w1 < m) {
            let dif = m - w1
            w1 = m
            x1 = x1 - dif / 2
        }
        if (h1 < m) {
            let dif = m - h1
            h1 = m
            y1 = y1 - dif / 2
        }
        //console.error(x1, y1, w1, h1)
        let l = 0
        this.lastBound.x = Math.floor(x1) - l;
        this.lastBound.y = Math.floor(y1) -l  ;
        this.lastBound.w = w1 + l ;
        this.lastBound.h = h1 + l;
    },

    getViewportFromDom(x: number, y: number, w: number, h: number) {
        if (document.visibilityState === "hidden" || document.hidden) return;
        if (h < 120 || w < 120) return;

        this.lastViewport.x = x;
        this.lastViewport.y = y;
        this.lastViewport.w = w;
        this.lastViewport.h = h;
        console.log(this.lastViewport);
        this.lastViewport.fileId = wbBridge.activeFile.ID;
        this.lastViewport.docId = wbBridge.activeDocID;
        if (this.disableSendViewport) return;
        if (!usePWbStore().syncOtherViewportWithMe) return;
        if (!useUsersStore().me.permission?.board) return
        if (wbBridge.editor.doc.readonly) return;

        this.SendViewportByMyUpdate();

        // let id = this.sendViewportId + 1;
        // this.sendViewportId = id;
        // let cTime = Date.now();
        // setTimeout(() => {
        //
        //     if (id == this.sendViewportId)
        //         this.handleViewport();
        // }, 1000)

    },
    SendViewportByMyUpdate() {
        const v = this.lastViewport;
        if (!v) return;

        if (v.fileId != wbBridge.activeFile.ID) return;
        if (v.docId != wbBridge.activeDocID) return;
        let id = this.sendViewportId + 1;
        this.sendViewportId = id;

        setTimeout(() => {
            if (id == this.sendViewportId) {
                this.handleViewport();
                return;
            }
            const t = Date.now() - this.lastSendTime;
            const ms = Math.floor(t / 1000)
            if (ms > 2) {
                this.handleViewport();
            }

        }, 1000)
    },
    forceSendViewport() {
        const v = this.lastViewport;
        if (!v) return;
        if (v.fileId != wbBridge.activeFile.ID) return;
        if (v.docId != wbBridge.activeDocID) return;
        this.handleViewport();
    },

    handleViewport() {
        this.lastSendTime = Date.now();
        let v = this.lastViewport
        this.getBound(v.x, v.y, v.w, v.h)
        if (this.lastBound.active) v = this.lastBound
        if (!this.isChange(v.x, v.y, v.w, v.h)) return;

        const mess = {
            type: PwaMessageType.viewport,
            viewport: {
                active: true,
                fileId: wbBridge.activeFile.ID,
                docId: wbBridge.activeDocID,
                userId: "useUsersStore().me.id",
                x: v.x,
                y: v.y,
                w: v.w,
                h: v.h,
            } as Viewport
        } as WbMessage;
        console.log(mess);
        signalHelper.sendMessage("ProfessionalWhiteboard" , mess)
        //wbBridge.sendToServer(mess);
    },

    isChange(x: number, y: number, w: number, h: number) {
        let v = this.serverViewport;
        if (!v) return true;
        if (v.docId != wbBridge.activeDocID || v.fileId != wbBridge.activeFile.ID) return true;
        if (!v.x) return true;
        let b = false;
        const l = 10;
        if (x > v.x + l || x < v.x - l) b = true;
        if (y > v.y + l || y < v.y - l) b = true;
        if (h > v.h + l || h < v.h - l) b = true;
        if (w > v.w + l || w < v.w - l) b = true;
        // console.log(v)
        // console.log(x, y, w, h)
        // console.error('isChange', b);
        return b

    },


}
export default wbViewport