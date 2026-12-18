import{i as D,a as f,x as d,B as H,E as K}from"./lit-element-DR9D0stx.js";import{t as g,n as u}from"./property-BRFVFa-w.js";import{r as a}from"./state-7B7Yt9om.js";import{P as Q,g as R,S as A,d as W,I as M}from"./storage-helpers-h0mJMTqi.js";import{s as G,c as L,r as N,a as B}from"./session-state-Cbzz7Lnd.js";import{S as J,g as U}from"./help-content-BG2GO6cQ.js";import{h as z,g as I,i as F}from"./dom-helpers-DD7-pOn-.js";import{R as Y,g as X}from"./instructor-auth-z7mVUIDs.js";import{c as Z}from"./qd-scores-modal-B3L_YXXc.js";import{e as ee}from"./query-C-S87uso.js";import"./qd-confirm-dialog-CWA4vaaR.js";import{g as te,r as se}from"./migration-D6BjUxmC.js";import{b as oe,C as re}from"./dom-config-reader-DImSGrCl.js";import"./qd-modal-Co8ngVCc.js";import"./qd-help-trigger-DqOyfU8-.js";import"./qd-help-popup-DyrM3QuK.js";const $=D`
  :host {
    display: inline-block;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }

  /* When showing modal, host should not constrain size */
  :host([showmodal]) {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none; /* Let clicks through except on modal */
  }

  :host([showmodal]) .modal-overlay {
    pointer-events: auto; /* Re-enable on overlay */
  }

  .instructor-panel {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
  }

  .instructor-title {
    font-weight: 600;
    font-size: 14px;
    color: var(--qd-text-on-dark, #fff);
    margin-right: 8px;
  }

  .toggle-label {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    font-size: 13px;
    color: var(--qd-text-on-dark, #fff);
    user-select: none;
  }

  .toggle-label input[type='checkbox'] {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }

  button {
    padding: 8px 16px;
    border: 1px solid #ccc;
    border-radius: 4px;
    background: #fff;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s;
  }

  button:hover {
    background: #f5f5f5;
    border-color: #999;
  }

  button:active {
    background: #e5e5e5;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  button.compact {
    padding: 6px 12px;
    font-size: 13px;
  }

  /* #0062cc keeps white text above WCAG AA 4.5:1 (#007bff was 3.98:1; SRD 013 A11Y-04) */
  button.primary {
    background: #0062cc;
    color: white;
    border-color: #0062cc;
  }

  button.primary:hover {
    background: #004c9e;
    border-color: #004c9e;
  }

  button.secondary {
    background: #ff9800;
    color: white;
    border-color: #ff9800;
  }

  button.secondary:hover {
    background: #f57c00;
    border-color: #f57c00;
  }

  button.danger {
    background: #dc3545;
    color: white;
    border-color: #dc3545;
  }

  button.danger:hover {
    background: #c82333;
    border-color: #c82333;
  }

  /*
   * Destructive actions sit apart from routine ones and stay quiet until used
   * (SRD 013 UX-08): an outline on the dark toolbar, filled only on hover.
   */
  .danger-zone {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding-left: 12px;
    margin-left: 4px;
    border-left: 1px solid rgba(255, 255, 255, 0.35);
  }

  button.outline-danger {
    background: transparent;
    color: #ffcdd2;
    border-color: #e57373;
  }

  button.outline-danger:hover {
    background: #c62828;
    color: white;
    border-color: #c62828;
  }

  button.logout {
    background: #6c757d;
    color: white;
    border-color: #6c757d;
  }

  button.logout:hover {
    background: #5a6268;
    border-color: #5a6268;
  }

  input,
  textarea {
    padding: 8px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 14px;
    font-family: inherit;
  }

  input:focus,
  textarea:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
  }

  .error {
    color: #dc3545;
    font-size: 12px;
    margin-top: 4px;
  }

  .success {
    color: #28a745;
    font-size: 12px;
    margin-top: 4px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 16px 0;
  }

  th,
  td {
    padding: 8px;
    text-align: left;
    border-bottom: 1px solid #ddd;
    color: #333; /* Explicit dark text */
  }

  th {
    background: #f5f5f5;
    font-weight: 600;
    color: #000; /* Explicit black for headers */
  }

  tr:hover {
    background: #f9f9f9;
  }

  .correct {
    color: #28a745;
  }

  .incorrect {
    color: #dc3545;
  }

  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: var(--qd-modal-overlay-z-index, 9999);
    pointer-events: auto; /* Ensure overlay catches all clicks */
  }

  .modal-content {
    position: relative;
    background: white;
    padding: 24px;
    border-radius: 8px;
    max-width: 800px;
    max-height: 80vh;
    overflow: auto;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
    z-index: var(--qd-modal-z-index, 10000);
    color: #333; /* Explicit dark text color */
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .modal-title {
    font-size: 18px;
    font-weight: 600;
    margin: 0;
    color: #000; /* Explicit black for title */
  }

  .close-button {
    padding: 4px 8px;
    border: none;
    background: transparent;
    font-size: 20px;
    cursor: pointer;
    color: #666;
  }

  .close-button:hover {
    color: #000;
  }
`;var ne=Object.defineProperty,ie=Object.getOwnPropertyDescriptor,O=(e,t,s,r)=>{for(var o=r>1?void 0:r?ie(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&ne(t,s,o),o};let y=class extends f{constructor(){super(...arguments),this.password="",this.error="",this.remainingSeconds=0,this.rateLimiter=new Y(Q.MAX_ATTEMPTS-1),this.handlePasswordInput=e=>{const t=e.target;this.password=t.value,this.error=""},this.handleSubmit=async e=>{if(e.preventDefault(),!this.rateLimiter.attempt()){this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.startCountdown(),this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`;return}try{if(!X())throw new Error("Instructor password hash not configured");await G(this.password)?(this.rateLimiter.reset(),this.password="",this.error="",z(this,"qd:instructor-unlock",{})):(this.rateLimiter.recordFailure(),this.error="Invalid password",this.password="")}catch{this.error="Authentication failed",this.password=""}}}disconnectedCallback(){super.disconnectedCallback(),this.countdownInterval&&window.clearInterval(this.countdownInterval)}startCountdown(){this.countdownInterval&&window.clearInterval(this.countdownInterval),this.countdownInterval=window.setInterval(()=>{this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.remainingSeconds===0?(this.countdownInterval&&(window.clearInterval(this.countdownInterval),this.countdownInterval=void 0),this.error=""):this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`},1e3)}render(){const e=this.remainingSeconds>0;return d`
      <div class="unlock-container">
        <h3>Instructor Access</h3>
        <p>Enter the instructor password to unlock administrative features.</p>

        <form @submit=${this.handleSubmit}>
          <div class="form-group">
            <label for="password">Password:</label>
            <input
              type="password"
              id="password"
              .value=${this.password}
              @input=${this.handlePasswordInput}
              ?disabled=${e}
              autocomplete="current-password"
              required
            />
          </div>

          ${this.error?d`<div class="error" role="alert" aria-live="polite">${this.error}</div>`:""}

          <button type="submit" class="primary" ?disabled=${e||!this.password}>
            ${e?`Locked (${this.remainingSeconds}s)`:"Unlock"}
          </button>
        </form>
      </div>
    `}};y.styles=$;O([a()],y.prototype,"password",2);O([a()],y.prototype,"error",2);O([a()],y.prototype,"remainingSeconds",2);y=O([g("qd-instructor-unlock")],y);var ae=Object.defineProperty,de=Object.getOwnPropertyDescriptor,j=(e,t,s,r)=>{for(var o=r>1?void 0:r?de(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&ae(t,s,o),o};let k=class extends f{constructor(){super(...arguments),this.students=[],this.showModal=!1,this.handleClose=()=>{this.dispatchEvent(new CustomEvent("close"))}}render(){return d`
      <qd-scores-modal
        .open=${this.showModal}
        .students=${this.students}
        @close=${this.handleClose}
      ></qd-scores-modal>
    `}};k.styles=$;j([u({type:Array})],k.prototype,"students",2);j([u({type:Boolean})],k.prototype,"showModal",2);k=j([g("qd-instructor-scores")],k);var le=Object.defineProperty,ce=Object.getOwnPropertyDescriptor,V=(e,t,s,r)=>{for(var o=r>1?void 0:r?ce(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&le(t,s,o),o};let q=class extends f{constructor(){super(...arguments),this.students=[],this.handleExport=()=>{const e=this.generateCSV(),t=new Blob([e],{type:"text/csv;charset=utf-8;"}),s=URL.createObjectURL(t),r=document.createElement("a");r.href=s;const n=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);r.download=`quiz-data-${n}.csv`,document.body.appendChild(r),r.click(),document.body.removeChild(r),URL.revokeObjectURL(s)}}escapeCSVField(e){let t=String(e);return/^[=+\-@\t\r]/.test(t)&&(t=`'${t}`),t.includes(",")||t.includes('"')||t.includes(`
`)?`"${t.replace(/"/g,'""')}"`:t}generateCSV(){const e=[];e.push("Service ID,Name,Release,Page ID,Question Index,Answer,Success,Timestamp,Kind,Attempts,First Attempt Correct");for(const t of this.students){const s=[t.serviceId,t.name,t.release];for(const[r,o]of Object.entries(t.pages)){(o.answers||[]).forEach((l,v)=>{l&&l.answer.trim()!==""&&e.push(this.csvRow([...s,r,v,l.answer,l.success,l.timestamp,"quiz",l.attempts??"",l.firstSuccess??""]))});const i=o.analysis;if(i)for(const[l,v]of Object.entries(i.cells))v.trim()!==""&&e.push(this.csvRow([...s,r,i.labels?.[l]??l,v,"",i.lastEdited??"","analysis","",""]))}}return e.join(`
`)}csvRow(e){return e.map(t=>this.escapeCSVField(t)).join(",")}render(){const e=this.students.length>0&&this.students.some(s=>s.attempted>0||Object.values(s.pages).some(r=>Z(r.analysis)>0)),t=e?`Export ${this.students.length} student${this.students.length===1?"":"s"} to CSV`:this.students.length>0?"No answers to export (students have not answered any questions)":"No data to export";return d`
      <button
        @click=${this.handleExport}
        ?disabled=${!e}
        class="primary compact"
        title=${t}
      >
        Export CSV
      </button>
    `}};q.styles=$;V([u({type:Array})],q.prototype,"students",2);q=V([g("qd-instructor-export")],q);const E="browsertest-backup",P=1;function he(e,t,s=new Date){return{format:E,version:P,release:e,savedAt:s.toISOString(),students:t}}function pe(e,t=new Date){const s=e.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"release",r=t.toISOString().replace(/[:.]/g,"-").slice(0,19);return`${E}-${s}-${r}.json`}function _(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function ue(e,t){return _(e)&&typeof e.serviceId=="string"&&e.serviceId!==""&&typeof e.name=="string"&&e.release===t&&typeof e.schema=="number"&&typeof e.updated=="string"&&_(e.pages)}function fe(e,t){let s;try{s=JSON.parse(e)}catch{return{ok:!1,error:"This is not a BrowserTest backup file."}}if(!_(s)||s.format!==E||!Array.isArray(s.students))return{ok:!1,error:"This is not a BrowserTest backup file."};if(s.version!==P)return{ok:!1,error:"This backup was made by a different version of BrowserTest and cannot be read."};if(s.release!==t)return{ok:!1,error:`This backup is for "${String(s.release)}", not "${t}".`};const r=s.students,o=r.findIndex(n=>!ue(n,t));return o!==-1?{ok:!1,error:`Student ${o+1} in the backup is damaged. Nothing was restored.`}:{ok:!0,backup:{format:E,version:P,release:t,savedAt:typeof s.savedAt=="string"?s.savedAt:"",students:r}}}function ge(e,t){const s=new Map(e.map(n=>[n.serviceId,n])),r=[];let o=0;for(const n of t){const i=s.get(n.serviceId);!i||Date.parse(n.updated)>Date.parse(i.updated)?r.push(n):o++}return{write:r,keptNewer:o}}var me=Object.defineProperty,be=Object.getOwnPropertyDescriptor,C=(e,t,s,r)=>{for(var o=r>1?void 0:r?be(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&me(t,s,o),o};const we=5e3;let m=class extends f{constructor(){super(...arguments),this.students=[],this.pending=null,this.notice=null,this.handleSave=async()=>{const e=this.release;if(!e){this.show("Log in as instructor again to save a backup.","error");return}let t;try{t=await I().getStudentsByRelease(e)}catch{this.show("The student records could not be read. No backup was saved.","error");return}const s=JSON.stringify(he(e,t),null,2),r=URL.createObjectURL(new Blob([s],{type:"application/json"})),o=document.createElement("a");o.href=r,o.download=pe(e),document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(r);const n=t.length;this.show(`Backup of ${n} student${n===1?"":"s"} saved. Keep the file safe.`,"ok")},this.handleRestoreRequest=()=>{this.fileInput.value="",this.fileInput.click()},this.handleFileChosen=async()=>{const e=this.fileInput.files?.[0];e&&this.readBackup(await e.text())},this.handleCancel=()=>{this.pending=null},this.handleConfirm=async e=>{const t=this.pending;if(this.pending=null,!t)return;const s=await L(e.detail.password);if(!s.ok){this.show(`${N(s)} Nothing was restored.`,"error");return}try{const r=I(),o=await r.getStudentsByRelease(t.release),n=ge(o,t.students);for(const v of n.write)await r.restoreStudentRecord(v);const i=n.write.length,l=n.keptNewer?` ${n.keptNewer} already had newer work in this browser and ${n.keptNewer===1?"was":"were"} left as they are.`:"";this.show(`Restored ${i} student${i===1?"":"s"}.${l}`,"ok"),i>0&&z(this,"qd:data-restored",{restored:i})}catch{this.show("The backup could not be restored. The browser data was not changed.","error")}}}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.noticeTimer)}get release(){return R(A.SESSION)?.release??null}show(e,t){this.notice={text:e,kind:t},window.clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>{this.notice=null},we)}readBackup(e){const t=this.release;if(!t){this.show("Log in as instructor again to restore a backup.","error");return}const s=fe(e,t);if(!s.ok){this.show(s.error,"error");return}this.pending=s.backup}confirmMessage(e){const t=e.students.length,s=Number.isNaN(Date.parse(e.savedAt))?"":` saved ${new Date(e.savedAt).toLocaleString()}`;return`Restore ${t} student${t===1?"":"s"} from this backup${s}?<br><span style="font-size: 12px; color: #666;">A student whose work in this browser is newer than the backup is left as it is.</span>`}render(){const e=this.notice?.kind==="error"?"#dc3545":"#28a745";return d`
      <button
        @click=${this.handleSave}
        ?disabled=${this.students.length===0}
        class="secondary compact"
        title=${this.students.length===0?"No students to back up":"Save every student record to a file, to restore after the browser is cleared"}
      >
        Save backup
      </button>
      <button
        @click=${this.handleRestoreRequest}
        class="secondary compact"
        title="Load student records from a backup file"
      >
        Restore backup
      </button>
      <input
        type="file"
        accept=".json,application/json"
        hidden
        aria-hidden="true"
        tabindex="-1"
        @change=${this.handleFileChosen}
      />

      <qd-confirm-dialog
        .open=${this.pending!==null}
        title="Restore backup"
        .message=${this.pending?this.confirmMessage(this.pending):""}
        confirmText="Restore"
        cancelText="Cancel"
        requirePassword
        @qd:confirm=${this.handleConfirm}
        @qd:cancel=${this.handleCancel}
      ></qd-confirm-dialog>

      ${this.notice?d`<div
            role=${this.notice.kind==="error"?"alert":"status"}
            style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${e}; color: white; padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); z-index: 10001;"
          >
            ${this.notice.text}
          </div>`:""}
    `}};m.styles=$;C([u({type:Array})],m.prototype,"students",2);C([a()],m.prototype,"pending",2);C([a()],m.prototype,"notice",2);C([ee('input[type="file"]')],m.prototype,"fileInput",2);m=C([g("qd-instructor-backup")],m);var xe=Object.defineProperty,ve=Object.getOwnPropertyDescriptor,b=(e,t,s,r)=>{for(var o=r>1?void 0:r?ve(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&xe(t,s,o),o};let c=class extends f{constructor(){super(...arguments),this.showConfirmDialog=!1,this.confirmText="",this.password="",this.checking=!1,this.error="",this.success="",this.modalContainer=null,this.handleKeydown=e=>{e.key==="Escape"&&this.showConfirmDialog&&this.handleCancelClear()},this.handleClearRequest=()=>{this.showConfirmDialog=!0,this.confirmText="",this.password="",this.error="",this.success=""},this.handleCancelClear=()=>{this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error=""},this.handleConfirmInput=e=>{const t=e.target;this.confirmText=t.value},this.handlePasswordInput=e=>{this.password=e.target.value,this.error=""},this.handleConfirmClear=async()=>{if(this.confirmText!=="DELETE ALL DATA"){this.error="Confirmation text does not match";return}this.checking=!0;const e=await L(this.password);if(this.checking=!1,!e.ok){this.error=N(e),this.password="";return}try{await I().clearAll(),W(),z(this,"qd:data-cleared",{}),this.success="All quiz data cleared successfully",this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error="",setTimeout(()=>{this.success=""},3e3)}catch{this.error="Failed to clear data"}}}disconnectedCallback(){super.disconnectedCallback(),this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown)}updated(e){super.updated(e),e.has("showConfirmDialog")&&(this.showConfirmDialog?(this.renderModalToBody(),document.addEventListener("keydown",this.handleKeydown),this.modalContainer?.querySelector("input")?.focus()):(this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown))),this.showConfirmDialog&&(e.has("confirmText")||e.has("password")||e.has("checking")||e.has("error"))&&this.renderModalToBody()}renderModalToBody(){this.modalContainer||(this.modalContainer=document.createElement("div"),this.modalContainer.className="qd-manage-modal-container",document.body.appendChild(this.modalContainer)),H(this.renderConfirmDialog(),this.modalContainer)}removeModalFromBody(){this.modalContainer&&(this.modalContainer.remove(),this.modalContainer=null)}render(){return d`
      <button
        @click=${this.handleClearRequest}
        class="danger outline-danger compact"
        title="Clear all student quiz data and progress"
      >
        Erase All Data
      </button>

      ${this.success?d`
            <div
              style="position: fixed; top: 20px; right: 20px; background: #28a745; color: white; padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); z-index: 10001;"
            >
              ${this.success}
            </div>
          `:""}
    `}renderConfirmDialog(){const e=this.confirmText==="DELETE ALL DATA"&&this.password.length>0&&!this.checking;return d`
      <div
        class="qd-manage-modal-overlay"
        style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 10000;"
        @click=${t=>{t.target===t.currentTarget&&this.handleCancelClear()}}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qd-erase-title"
          style="background: white; border-radius: 8px; padding: 24px; max-width: 500px; width: 90%; max-height: 90vh; overflow-y: auto; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);"
          @click=${t=>t.stopPropagation()}
        >
          <div
            style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;"
          >
            <h2
              id="qd-erase-title"
              style="font-size: 18px; font-weight: 600; margin: 0; color: #000;"
            >
              Confirm Data Deletion
            </h2>
            <button
              aria-label="Close"
              style="padding: 4px 8px; border: none; background: transparent; font-size: 20px; cursor: pointer; color: #666;"
              @click=${this.handleCancelClear}
            >
              ✕
            </button>
          </div>

          <p style="color: #dc3545; font-weight: 600; margin: 12px 0;">
            ⚠️ This will permanently delete all student quiz data, answers, and progress.
          </p>

          <p style="margin: 12px 0; color: #333;">
            This action cannot be undone. All students will need to start over.
          </p>

          <label for="qd-erase-confirm" style="display: block; margin: 12px 0 0; color: #333;">
            Type <strong>DELETE ALL DATA</strong> to confirm:
          </label>

          <input
            id="qd-erase-confirm"
            type="text"
            .value=${this.confirmText}
            @input=${this.handleConfirmInput}
            placeholder="DELETE ALL DATA"
            style="width: 100%; padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; margin: 8px 0 16px; box-sizing: border-box;"
            autocomplete="off"
          />

          <label for="qd-erase-password" style="display: block; margin: 0; color: #333;">
            Instructor password:
          </label>

          <input
            id="qd-erase-password"
            type="password"
            .value=${this.password}
            @input=${this.handlePasswordInput}
            style="width: 100%; padding: 8px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; margin: 8px 0 16px; box-sizing: border-box;"
            autocomplete="current-password"
          />

          ${this.error?d`<div role="alert" style="color: #dc3545; font-size: 14px; margin: 8px 0;">
                ${this.error}
              </div>`:""}

          <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px;">
            <button
              style="padding: 8px 16px; border: 1px solid #ccc; border-radius: 4px; background: white; cursor: pointer; font-size: 14px;"
              @click=${this.handleCancelClear}
            >
              Cancel
            </button>
            <button
              style="padding: 8px 16px; border: none; border-radius: 4px; background: ${e?"#dc3545":"#ccc"}; color: white; cursor: ${e?"pointer":"not-allowed"}; font-size: 14px;"
              @click=${this.handleConfirmClear}
              ?disabled=${!e}
            >
              Delete All Data
            </button>
          </div>
        </div>
      </div>
    `}};c.styles=$;b([a()],c.prototype,"showConfirmDialog",2);b([a()],c.prototype,"confirmText",2);b([a()],c.prototype,"password",2);b([a()],c.prototype,"checking",2);b([a()],c.prototype,"error",2);b([a()],c.prototype,"success",2);c=b([g("qd-instructor-manage")],c);async function ye(e){const t=oe();if(!t)return{ok:!1,error:`Database name not configured. Add <span id="${re.dbName}">dbName</span> to page.`};try{const s=te(t);await s.init();const r=se(e);await s.saveStudent(r);const o={eventId:crypto.randomUUID(),serviceId:e.serviceId,resetBy:"instructor",resetAt:new Date().toISOString(),release:e.release};return await s.saveAuditEvent(o),{ok:!0,updated:r}}catch(s){return console.error("PIN reset error:",s),{ok:!1,error:"Failed to reset PIN. Please try again."}}}var Se=Object.defineProperty,$e=Object.getOwnPropertyDescriptor,T=(e,t,s,r)=>{for(var o=r>1?void 0:r?$e(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&Se(t,s,o),o};let S=class extends f{constructor(){super(...arguments),this.students=[],this.actionLabel="Select",this.searchText="",this.handleSearchInput=e=>{this.searchText=e.target.value}}get filteredStudents(){const e=this.searchText.toLowerCase().trim();return e?this.students.filter(t=>t.name.toLowerCase().includes(e)||t.serviceId.toLowerCase().includes(e)):this.students}emitSelect(e){this.dispatchEvent(new CustomEvent("select",{detail:e,bubbles:!0,composed:!0}))}render(){const e=this.filteredStudents;return d`
      <input
        type="text"
        class="search-input"
        placeholder="Search by name or ID..."
        .value=${this.searchText}
        @input=${this.handleSearchInput}
      />
      <div class="student-table-container">
        ${e.length===0?d`<div class="empty-message">
              ${this.searchText?"No matching students":"No students found"}
            </div>`:d`<table class="student-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Service ID</th>
                  <th>${this.actionLabel}</th>
                </tr>
              </thead>
              <tbody>
                ${e.map(t=>d`<tr>
                      <td>${t.name}</td>
                      <td>${t.serviceId}</td>
                      <td>
                        <button class="action-btn" type="button" @click=${()=>this.emitSelect(t)}>
                          ${this.actionLabel}
                        </button>
                      </td>
                    </tr>`)}
              </tbody>
            </table>`}
      </div>
    `}};S.styles=D`
    :host {
      display: block;
    }

    .search-input {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 12px;
      border: 1px solid #ccc;
      border-radius: 4px;
      margin-bottom: 12px;
      font-size: 12px;
    }

    .search-input:focus {
      outline: none;
      border-color: #0066cc;
      box-shadow: 0 0 0 2px rgba(0, 102, 204, 0.1);
    }

    .student-table-container {
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
    }

    .student-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }

    .student-table th {
      text-align: left;
      padding: 8px 12px;
      background: #f5f5f5;
      border-bottom: 1px solid #e0e0e0;
      font-weight: 500;
      position: sticky;
      top: 0;
    }

    .student-table td {
      padding: 6px 12px;
      border-bottom: 1px solid #f0f0f0;
    }

    .student-table tbody tr:nth-child(even) {
      background: #f8f8f8;
    }

    .student-table tbody tr:hover {
      background: #f0f0f0;
    }

    .student-table tr:last-child td {
      border-bottom: none;
    }

    .action-btn {
      background: #ff5722;
      color: white;
      border: none;
      border-radius: 4px;
      padding: 4px 8px;
      font-size: 10px;
      cursor: pointer;
    }

    .action-btn:hover {
      background: #e64a19;
    }

    .empty-message {
      padding: 16px;
      text-align: center;
      color: #666;
      font-size: 12px;
    }
  `;T([u({type:Array})],S.prototype,"students",2);T([u({type:String})],S.prototype,"actionLabel",2);T([a()],S.prototype,"searchText",2);S=T([g("qd-student-table")],S);var ke=Object.defineProperty,Ce=Object.getOwnPropertyDescriptor,w=(e,t,s,r)=>{for(var o=r>1?void 0:r?Ce(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&ke(t,s,o),o};let h=class extends f{constructor(){super(...arguments),this.students=[],this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage="",this.handleModalClose=()=>{this.confirmDialogOpen||(this.close(),this.dispatchEvent(new CustomEvent("close")))},this.handleResetClick=e=>{this.confirmingStudent=e,this.confirmDialogOpen=!0},this.handleConfirmReset=e=>{const t=this.confirmingStudent;t&&this.verifyThenReset(t,e.detail?.password??"")},this.handleCancelReset=()=>{this.confirmDialogOpen=!1,this.confirmingStudent=null}}set showModal(e){this.open=e}get showModal(){return this.open}close(){this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage=""}show(){this.open=!0}async verifyThenReset(e,t){const s=await L(t);if(!s.ok){this.confirmDialogOpen=!1,this.confirmingStudent=null,this.errorMessage=`${N(s)}. The PIN was not reset.`;return}await this.executeReset(e)}async executeReset(e){const t=await ye(e);if(this.confirmDialogOpen=!1,this.confirmingStudent=null,!t.ok){this.errorMessage=t.error??"Failed to reset PIN. Please try again.";return}if(t.updated){const s=this.students.findIndex(r=>r.serviceId===e.serviceId);s>=0&&(this.students[s]=t.updated,this.students=[...this.students])}this.errorMessage="",this.dispatchEvent(new CustomEvent("qd:pin-reset",{detail:{serviceId:e.serviceId,resetBy:"instructor",timestamp:new Date().toISOString()},bubbles:!0,composed:!0}))}render(){const e=this.confirmingStudent,t=e?`Reset PIN for <strong>${F(e.name)}</strong> (${F(e.serviceId)})?<br><span style="font-size: 11px; color: #666;">They will need to create a new PIN on next login.</span>`:"";return d`
      <qd-modal
        .open=${this.open&&!this.confirmDialogOpen}
        @qd:modal-close=${this.handleModalClose}
      >
        <span slot="header">Reset Student PIN</span>

        ${this.open?d`
              <div class="pin-reset-content">
                <qd-student-table
                  .students=${this.students}
                  actionLabel="Reset"
                  @select=${s=>this.handleResetClick(s.detail)}
                ></qd-student-table>

                ${this.errorMessage?d`<div
                      class="error-message"
                      role="alert"
                      style="color: #d32f2f; font-size: 12px; margin-top: 8px; padding: 8px; background: #ffebee; border-radius: 4px;"
                    >
                      ${this.errorMessage}
                    </div>`:""}
              </div>
            `:K}
      </qd-modal>

      <qd-confirm-dialog
        .open=${this.confirmDialogOpen}
        title="Reset PIN"
        .message=${t}
        confirmText="Reset PIN"
        cancelText="Cancel"
        destructive
        requirePassword
        @qd:confirm=${this.handleConfirmReset}
        @qd:cancel=${this.handleCancelReset}
      ></qd-confirm-dialog>
    `}};h.styles=D`
    :host {
      display: contents;
    }

    .pin-reset-content {
      min-width: 400px;
      max-width: 500px;
    }

    .error-message {
      color: #d32f2f;
      font-size: 11px;
      margin-top: 8px;
      padding: 8px;
      background: #ffebee;
      border-radius: 4px;
    }
  `;w([u({type:Array})],h.prototype,"students",2);w([u({type:Boolean,reflect:!0})],h.prototype,"open",2);w([a()],h.prototype,"confirmingStudent",2);w([a()],h.prototype,"confirmDialogOpen",2);w([a()],h.prototype,"errorMessage",2);w([u({type:Boolean})],h.prototype,"showModal",1);h=w([g("qd-pin-reset-dialog")],h);var Ie=Object.defineProperty,qe=Object.getOwnPropertyDescriptor,x=(e,t,s,r)=>{for(var o=r>1?void 0:r?qe(t,s):t,n=e.length-1,i;n>=0;n--)(i=e[n])&&(o=(r?i(t,s,o):i(o))||o);return r&&o&&Ie(t,s,o),o};let p=class extends f{constructor(){super(...arguments),this.unlocked=!1,this.showScores=!1,this.students=[],this.showStudentAnswers=!1,this.showPinReset=!1,this.helpOpen=!1,this.handleLoginEvent=e=>{const s=e.detail?.role;this.updateVisibility(),s==="instructor"&&(this.unlock(),this.refreshStudents())},this.handleLogoutEvent=()=>{this.updateVisibility(),this.lock()},this.handleResetPins=async()=>{await this.refreshStudents(),this.showPinReset=!0},this.handleClosePinReset=()=>{this.showPinReset=!1},this.handlePinReset=()=>{this.dispatchEvent(new CustomEvent("qd:pin-reset",{bubbles:!0,composed:!0}))},this.handleUnlock=()=>{this.unlocked=!0,this.dispatchEvent(new CustomEvent("qd:instructor-unlock",{bubbles:!0,composed:!0}))},this.handleViewScores=async()=>{await this.refreshStudents(),this.showScores=!0},this.handleCloseScores=()=>{this.showScores=!1},this.handleDataCleared=()=>{this.dispatchEvent(new CustomEvent("qd:data-cleared",{bubbles:!0,composed:!0})),this.students=[]},this.handleDataRestored=()=>{this.refreshStudents()},this.handleLogout=()=>{const e=R(A.SESSION);new J().clearSession(),this.dispatchEvent(new CustomEvent("qd:logout",{detail:{serviceId:e?.serviceId||"unknown"},bubbles:!0,composed:!0}))},this.handleToggleStudentAnswers=async e=>{const t=e.target;this.showStudentAnswers=t.checked,this.showStudentAnswers&&this.students.length===0&&await this.refreshStudents();const s=this.showStudentAnswers?"qd:instructor-show-answers":"qd:instructor-hide-answers";this.dispatchEvent(new CustomEvent(s,{bubbles:!0,composed:!0})),sessionStorage.setItem(M,String(this.showStudentAnswers))},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility();const e=B();e&&(this.unlock(),this.refreshStudents());const t=sessionStorage.getItem(M);t!==null&&(this.showStudentAnswers=t==="true",this.showStudentAnswers&&e&&setTimeout(()=>{this.dispatchEvent(new CustomEvent("qd:instructor-show-answers",{bubbles:!0,composed:!0}))},100)),document.addEventListener("qd:login",this.handleLoginEvent),document.addEventListener("qd:logout",this.handleLogoutEvent)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:login",this.handleLoginEvent),document.removeEventListener("qd:logout",this.handleLogoutEvent)}updateVisibility(){this.toggleAttribute("data-show",B())}setStudents(e){this.students=e}async refreshStudents(){const e=R(A.SESSION);if(e)try{const t=I();this.students=await t.getStudentsByRelease(e.release)}catch(t){console.error("Failed to load students:",t),this.students=[]}}unlock(){this.unlocked=!0}lock(){this.unlocked=!1,this.showScores=!1,this.showPinReset=!1}render(){return this.unlocked?d`
      <div class="instructor-panel">
        <div class="instructor-title">
          Instructor Mode
          <qd-help-trigger
            panelType="instructor"
            @qd:help-open=${this.handleHelpOpen}
          ></qd-help-trigger>
          <qd-build-info></qd-build-info>
        </div>

        <label class="toggle-label">
          <input
            type="checkbox"
            .checked=${this.showStudentAnswers}
            @change=${this.handleToggleStudentAnswers}
          />
          Show current answers
        </label>

        <button @click=${this.handleViewScores} class="primary compact">View All Scores</button>

        <qd-instructor-export .students=${this.students}></qd-instructor-export>

        <qd-instructor-backup
          .students=${this.students}
          @qd:data-restored=${this.handleDataRestored}
        ></qd-instructor-backup>

        <span class="danger-zone" role="group" aria-label="Actions that change student data">
          <button @click=${this.handleResetPins} class="outline-danger compact">Reset PINs</button>
          <qd-instructor-manage @qd:data-cleared=${this.handleDataCleared}></qd-instructor-manage>
        </span>

        <button @click=${this.handleLogout} class="logout">Logout</button>

        <qd-instructor-scores
          .students=${this.students}
          .showModal=${this.showScores}
          @close=${this.handleCloseScores}
        ></qd-instructor-scores>

        <qd-pin-reset-dialog
          .students=${this.students}
          .showModal=${this.showPinReset}
          @close=${this.handleClosePinReset}
          @qd:pin-reset=${this.handlePinReset}
        ></qd-pin-reset-dialog>

        <qd-help-popup
          .open=${this.helpOpen}
          .title=${U("instructor").title}
          .content=${U("instructor").body}
          @qd:modal-close=${this.handleHelpClose}
        ></qd-help-popup>
      </div>
    `:d`
        <qd-instructor-unlock @qd:instructor-unlock=${this.handleUnlock}></qd-instructor-unlock>
      `}};p.styles=[$,D`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `];x([a()],p.prototype,"unlocked",2);x([a()],p.prototype,"showScores",2);x([a()],p.prototype,"students",2);x([a()],p.prototype,"showStudentAnswers",2);x([a()],p.prototype,"showPinReset",2);x([a()],p.prototype,"helpOpen",2);p=x([g("qd-instructor")],p);
