import{i as D,a as f,x as d,B as H,E as K}from"./lit-element-DR9D0stx.js";import{t as g,n as p}from"./property-BRFVFa-w.js";import{r as i}from"./state-7B7Yt9om.js";import{P as Q,g as R,S as A,d as W,I as M}from"./storage-helpers-h0mJMTqi.js";import{s as G,c as L,r as N,a as B}from"./session-state-Cbzz7Lnd.js";import{S as J,g as U}from"./help-content-k38zqpK9.js";import{h as z,g as C,i as F}from"./dom-helpers-DD7-pOn-.js";import{R as Y,g as X}from"./instructor-auth-z7mVUIDs.js";import{c as Z}from"./qd-scores-modal-puH6D5ui.js";import{e as ee}from"./query-C-S87uso.js";import"./qd-confirm-dialog-kq3VqgAe.js";import{g as te,r as re}from"./migration-D6BjUxmC.js";import{b as oe,C as se}from"./dom-config-reader-DImSGrCl.js";import"./qd-modal-R5UJj3CE.js";import"./qd-help-trigger-CqKaYAq_.js";import"./qd-help-popup-D-52GUNv.js";const S=D`
  :host {
    display: inline-block;
    font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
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
    color: var(--qd-color-on-dark, #fff);
    margin-right: 8px;
  }

  .toggle-label {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    font-size: 13px;
    color: var(--qd-color-on-dark, #fff);
    user-select: none;
  }

  .toggle-label input[type='checkbox'] {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }

  button {
    padding: 8px 16px;
    border: 1px solid var(--qd-color-border, #ccc);
    border-radius: 4px;
    background: var(--qd-color-surface, #fff);
    cursor: pointer;
    font-size: 14px;
    transition: all 0.2s;
  }

  button:hover {
    background: var(--qd-color-surface-alt, #f5f5f5);
    border-color: var(--qd-color-border-strong, #999);
  }

  button:active {
    background: var(--qd-color-surface-alt, #e5e5e5);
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
    background: var(--qd-color-primary, #0062cc);
    color: var(--qd-color-on-accent, white);
    border-color: var(--qd-color-primary, #0062cc);
  }

  button.primary:hover {
    background: var(--qd-color-primary-strong, #004c9e);
    border-color: var(--qd-color-primary-strong, #004c9e);
  }

  button.secondary {
    background: var(--qd-color-warning, #ff9800);
    color: var(--qd-color-on-accent, white);
    border-color: var(--qd-color-warning, #ff9800);
  }

  button.secondary:hover {
    background: var(--qd-color-warning, #f57c00);
    border-color: var(--qd-color-warning, #f57c00);
  }

  button.danger {
    background: var(--qd-color-danger, #dc3545);
    color: var(--qd-color-on-accent, white);
    border-color: var(--qd-color-danger, #dc3545);
  }

  button.danger:hover {
    background: var(--qd-color-danger-strong, #c82333);
    border-color: var(--qd-color-danger-strong, #c82333);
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
    border-left: 1px solid var(--qd-color-divider-on-dark, rgba(255, 255, 255, 0.35));
  }

  button.outline-danger {
    background: transparent;
    color: var(--qd-color-danger-tint, #ffcdd2);
    border-color: var(--qd-color-danger, #e57373);
  }

  button.outline-danger:hover {
    background: var(--qd-color-danger, #c62828);
    color: var(--qd-color-on-accent, white);
    border-color: var(--qd-color-danger, #c62828);
  }

  button.logout {
    background: var(--qd-color-neutral, #6c757d);
    color: var(--qd-color-on-accent, white);
    border-color: var(--qd-color-neutral, #6c757d);
  }

  button.logout:hover {
    background: var(--qd-color-neutral-strong, #5a6268);
    border-color: var(--qd-color-neutral-strong, #5a6268);
  }

  input,
  textarea {
    padding: 8px;
    border: 1px solid var(--qd-color-border, #ccc);
    border-radius: 4px;
    font-size: 14px;
    font-family: inherit;
  }

  input:focus,
  textarea:focus {
    outline: none;
    border-color: var(--qd-color-primary, #007bff);
    box-shadow: 0 0 0 3px var(--qd-color-focus-ring, rgba(0, 123, 255, 0.1));
  }

  .error {
    color: var(--qd-color-danger-strong, #dc3545);
    font-size: 12px;
    margin-top: 4px;
  }

  .success {
    color: var(--qd-color-success-strong, #28a745);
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
    border-bottom: 1px solid var(--qd-color-border, #ddd);
    color: var(--qd-color-text, #333); /* Explicit dark text */
  }

  th {
    background: var(--qd-color-surface-alt, #f5f5f5);
    font-weight: 600;
    color: var(--qd-color-text, #000); /* Explicit black for headers */
  }

  tr:hover {
    background: var(--qd-color-surface-alt, #f9f9f9);
  }

  .correct {
    color: var(--qd-color-success-strong, #28a745);
  }

  .incorrect {
    color: var(--qd-color-danger-strong, #dc3545);
  }

  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--qd-color-overlay, rgba(0, 0, 0, 0.5));
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: var(--qd-modal-overlay-z-index, 9999);
    pointer-events: auto; /* Ensure overlay catches all clicks */
  }

  .modal-content {
    position: relative;
    background: var(--qd-color-surface, white);
    padding: 24px;
    border-radius: 8px;
    max-width: 800px;
    max-height: 80vh;
    overflow: auto;
    box-shadow: 0 4px 16px var(--qd-color-shadow, rgba(0, 0, 0, 0.2));
    z-index: var(--qd-modal-z-index, 10000);
    color: var(--qd-color-text, #333); /* Explicit dark text color */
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
    color: var(--qd-color-text, #000); /* Explicit black for title */
  }

  .close-button {
    padding: 4px 8px;
    border: none;
    background: transparent;
    font-size: 20px;
    cursor: pointer;
    color: var(--qd-color-text-muted, #666);
  }

  .close-button:hover {
    color: var(--qd-color-text, #000);
  }
`;var ne=Object.defineProperty,ae=Object.getOwnPropertyDescriptor,O=(e,t,r,s)=>{for(var o=s>1?void 0:s?ae(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&ne(t,r,o),o};let y=class extends f{constructor(){super(...arguments),this.password="",this.error="",this.remainingSeconds=0,this.rateLimiter=new Y(Q.MAX_ATTEMPTS-1),this.handlePasswordInput=e=>{const t=e.target;this.password=t.value,this.error=""},this.handleSubmit=async e=>{if(e.preventDefault(),!this.rateLimiter.attempt()){this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.startCountdown(),this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`;return}try{if(!X())throw new Error("Instructor password hash not configured");await G(this.password)?(this.rateLimiter.reset(),this.password="",this.error="",z(this,"qd:instructor-unlock",{})):(this.rateLimiter.recordFailure(),this.error="Invalid password",this.password="")}catch{this.error="Authentication failed",this.password=""}}}disconnectedCallback(){super.disconnectedCallback(),this.countdownInterval&&window.clearInterval(this.countdownInterval)}startCountdown(){this.countdownInterval&&window.clearInterval(this.countdownInterval),this.countdownInterval=window.setInterval(()=>{this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.remainingSeconds===0?(this.countdownInterval&&(window.clearInterval(this.countdownInterval),this.countdownInterval=void 0),this.error=""):this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`},1e3)}render(){const e=this.remainingSeconds>0;return d`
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
    `}};y.styles=S;O([i()],y.prototype,"password",2);O([i()],y.prototype,"error",2);O([i()],y.prototype,"remainingSeconds",2);y=O([g("qd-instructor-unlock")],y);var ie=Object.defineProperty,de=Object.getOwnPropertyDescriptor,j=(e,t,r,s)=>{for(var o=s>1?void 0:s?de(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&ie(t,r,o),o};let $=class extends f{constructor(){super(...arguments),this.students=[],this.showModal=!1,this.handleClose=()=>{this.dispatchEvent(new CustomEvent("close"))}}render(){return d`
      <qd-scores-modal
        .open=${this.showModal}
        .students=${this.students}
        @close=${this.handleClose}
      ></qd-scores-modal>
    `}};$.styles=S;j([p({type:Array})],$.prototype,"students",2);j([p({type:Boolean})],$.prototype,"showModal",2);$=j([g("qd-instructor-scores")],$);var ce=Object.defineProperty,le=Object.getOwnPropertyDescriptor,V=(e,t,r,s)=>{for(var o=s>1?void 0:s?le(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&ce(t,r,o),o};let I=class extends f{constructor(){super(...arguments),this.students=[],this.handleExport=()=>{const e=this.generateCSV(),t=new Blob([e],{type:"text/csv;charset=utf-8;"}),r=URL.createObjectURL(t),s=document.createElement("a");s.href=r;const n=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);s.download=`quiz-data-${n}.csv`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(r)}}escapeCSVField(e){let t=String(e);return/^[=+\-@\t\r]/.test(t)&&(t=`'${t}`),t.includes(",")||t.includes('"')||t.includes(`
`)?`"${t.replace(/"/g,'""')}"`:t}generateCSV(){const e=[];e.push("Service ID,Name,Release,Page ID,Question Index,Answer,Success,Timestamp,Kind,Attempts,First Attempt Correct");for(const t of this.students){const r=[t.serviceId,t.name,t.release];for(const[s,o]of Object.entries(t.pages)){(o.answers||[]).forEach((c,x)=>{c&&c.answer.trim()!==""&&e.push(this.csvRow([...r,s,x,c.answer,c.success,c.timestamp,"quiz",c.attempts??"",c.firstSuccess??""]))});const a=o.analysis;if(a)for(const[c,x]of Object.entries(a.cells))x.trim()!==""&&e.push(this.csvRow([...r,s,a.labels?.[c]??c,x,"",a.lastEdited??"","analysis","",""]))}}return e.join(`
`)}csvRow(e){return e.map(t=>this.escapeCSVField(t)).join(",")}render(){const e=this.students.length>0&&this.students.some(r=>r.attempted>0||Object.values(r.pages).some(s=>Z(s.analysis)>0)),t=e?`Export ${this.students.length} student${this.students.length===1?"":"s"} to CSV`:this.students.length>0?"No answers to export (students have not answered any questions)":"No data to export";return d`
      <button
        @click=${this.handleExport}
        ?disabled=${!e}
        class="primary compact"
        title=${t}
      >
        Export CSV
      </button>
    `}};I.styles=S;V([p({type:Array})],I.prototype,"students",2);I=V([g("qd-instructor-export")],I);const E="browsertest-backup",P=1;function he(e,t,r=new Date){return{format:E,version:P,release:e,savedAt:r.toISOString(),students:t}}function ue(e,t=new Date){const r=e.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"release",s=t.toISOString().replace(/[:.]/g,"-").slice(0,19);return`${E}-${r}-${s}.json`}function _(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function pe(e,t){return _(e)&&typeof e.serviceId=="string"&&e.serviceId!==""&&typeof e.name=="string"&&e.release===t&&typeof e.schema=="number"&&typeof e.updated=="string"&&_(e.pages)}function fe(e,t){let r;try{r=JSON.parse(e)}catch{return{ok:!1,error:"This is not a BrowserTest backup file."}}if(!_(r)||r.format!==E||!Array.isArray(r.students))return{ok:!1,error:"This is not a BrowserTest backup file."};if(r.version!==P)return{ok:!1,error:"This backup was made by a different version of BrowserTest and cannot be read."};if(r.release!==t)return{ok:!1,error:`This backup is for "${String(r.release)}", not "${t}".`};const s=r.students,o=s.findIndex(n=>!pe(n,t));return o!==-1?{ok:!1,error:`Student ${o+1} in the backup is damaged. Nothing was restored.`}:{ok:!0,backup:{format:E,version:P,release:t,savedAt:typeof r.savedAt=="string"?r.savedAt:"",students:s}}}function ge(e,t){const r=new Map(e.map(n=>[n.serviceId,n])),s=[];let o=0;for(const n of t){const a=r.get(n.serviceId);!a||Date.parse(n.updated)>Date.parse(a.updated)?s.push(n):o++}return{write:s,keptNewer:o}}var me=Object.defineProperty,be=Object.getOwnPropertyDescriptor,k=(e,t,r,s)=>{for(var o=s>1?void 0:s?be(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&me(t,r,o),o};const ve=5e3;let m=class extends f{constructor(){super(...arguments),this.students=[],this.pending=null,this.notice=null,this.handleSave=async()=>{const e=this.release;if(!e){this.show("Log in as instructor again to save a backup.","error");return}let t;try{t=await C().getStudentsByRelease(e)}catch{this.show("The student records could not be read. No backup was saved.","error");return}const r=JSON.stringify(he(e,t),null,2),s=URL.createObjectURL(new Blob([r],{type:"application/json"})),o=document.createElement("a");o.href=s,o.download=ue(e),document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(s);const n=t.length;this.show(`Backup of ${n} student${n===1?"":"s"} saved. Keep the file safe.`,"ok")},this.handleRestoreRequest=()=>{this.fileInput.value="",this.fileInput.click()},this.handleFileChosen=async()=>{const e=this.fileInput.files?.[0];e&&this.readBackup(await e.text())},this.handleCancel=()=>{this.pending=null},this.handleConfirm=async e=>{const t=this.pending;if(this.pending=null,!t)return;const r=await L(e.detail.password);if(!r.ok){this.show(`${N(r)} Nothing was restored.`,"error");return}try{const s=C(),o=await s.getStudentsByRelease(t.release),n=ge(o,t.students);for(const x of n.write)await s.restoreStudentRecord(x);const a=n.write.length,c=n.keptNewer?` ${n.keptNewer} already had newer work in this browser and ${n.keptNewer===1?"was":"were"} left as they are.`:"";this.show(`Restored ${a} student${a===1?"":"s"}.${c}`,"ok"),a>0&&z(this,"qd:data-restored",{restored:a})}catch{this.show("The backup could not be restored. The browser data was not changed.","error")}}}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.noticeTimer)}get release(){return R(A.SESSION)?.release??null}show(e,t){this.notice={text:e,kind:t},window.clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>{this.notice=null},ve)}readBackup(e){const t=this.release;if(!t){this.show("Log in as instructor again to restore a backup.","error");return}const r=fe(e,t);if(!r.ok){this.show(r.error,"error");return}this.pending=r.backup}confirmMessage(e){const t=e.students.length,r=Number.isNaN(Date.parse(e.savedAt))?"":` saved ${new Date(e.savedAt).toLocaleString()}`;return`Restore ${t} student${t===1?"":"s"} from this backup${r}?<br><span style="font-size: 12px; color: var(--qd-color-text-muted, #666);">A student whose work in this browser is newer than the backup is left as it is.</span>`}render(){const e=this.notice?.kind==="error"?"var(--qd-color-danger, #dc3545)":"var(--qd-color-success, #28a745)";return d`
      <button
        @click=${this.handleSave}
        ?disabled=${this.students.length===0}
        class="primary compact"
        title=${this.students.length===0?"No students to back up":"Save every student record to a file, to restore after the browser is cleared"}
      >
        Save backup
      </button>
      <button
        @click=${this.handleRestoreRequest}
        class="primary compact"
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
            style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${e}; color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
          >
            ${this.notice.text}
          </div>`:""}
    `}};m.styles=S;k([p({type:Array})],m.prototype,"students",2);k([i()],m.prototype,"pending",2);k([i()],m.prototype,"notice",2);k([ee('input[type="file"]')],m.prototype,"fileInput",2);m=k([g("qd-instructor-backup")],m);var we=Object.defineProperty,xe=Object.getOwnPropertyDescriptor,b=(e,t,r,s)=>{for(var o=s>1?void 0:s?xe(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&we(t,r,o),o};let l=class extends f{constructor(){super(...arguments),this.showConfirmDialog=!1,this.confirmText="",this.password="",this.checking=!1,this.error="",this.success="",this.modalContainer=null,this.handleKeydown=e=>{e.key==="Escape"&&this.showConfirmDialog&&this.handleCancelClear()},this.handleClearRequest=()=>{this.showConfirmDialog=!0,this.confirmText="",this.password="",this.error="",this.success=""},this.handleCancelClear=()=>{this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error=""},this.handleConfirmInput=e=>{const t=e.target;this.confirmText=t.value},this.handlePasswordInput=e=>{this.password=e.target.value,this.error=""},this.handleConfirmClear=async()=>{if(this.confirmText!=="DELETE ALL DATA"){this.error="Confirmation text does not match";return}this.checking=!0;const e=await L(this.password);if(this.checking=!1,!e.ok){this.error=N(e),this.password="";return}try{await C().clearAll(),W(),z(this,"qd:data-cleared",{}),this.success="All quiz data cleared successfully",this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error="",setTimeout(()=>{this.success=""},3e3)}catch{this.error="Failed to clear data"}}}disconnectedCallback(){super.disconnectedCallback(),this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown)}updated(e){super.updated(e),e.has("showConfirmDialog")&&(this.showConfirmDialog?(this.renderModalToBody(),document.addEventListener("keydown",this.handleKeydown),this.modalContainer?.querySelector("input")?.focus()):(this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown))),this.showConfirmDialog&&(e.has("confirmText")||e.has("password")||e.has("checking")||e.has("error"))&&this.renderModalToBody()}renderModalToBody(){this.modalContainer||(this.modalContainer=document.createElement("div"),this.modalContainer.className="qd-manage-modal-container",document.body.appendChild(this.modalContainer)),H(this.renderConfirmDialog(),this.modalContainer)}removeModalFromBody(){this.modalContainer&&(this.modalContainer.remove(),this.modalContainer=null)}render(){return d`
      <button
        @click=${this.handleClearRequest}
        class="danger outline-danger compact"
        title="Clear all student quiz data and progress"
      >
        Erase All Data
      </button>

      ${this.success?d`
            <div
              style="position: fixed; top: 20px; right: 20px; background: var(--qd-color-success, #28a745); color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
            >
              ${this.success}
            </div>
          `:""}
    `}renderConfirmDialog(){const e=this.confirmText==="DELETE ALL DATA"&&this.password.length>0&&!this.checking;return d`
      <div
        class="qd-manage-modal-overlay"
        style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: var(--qd-color-overlay, rgba(0, 0, 0, 0.5)); display: flex; align-items: center; justify-content: center; z-index: 10000;"
        @click=${t=>{t.target===t.currentTarget&&this.handleCancelClear()}}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qd-erase-title"
          style="background: var(--qd-color-surface, white); border-radius: 8px; padding: 24px; max-width: 500px; width: 90%; max-height: 90vh; overflow-y: auto; box-shadow: 0 4px 20px var(--qd-color-shadow, rgba(0, 0, 0, 0.3));"
          @click=${t=>t.stopPropagation()}
        >
          <div
            style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;"
          >
            <h2
              id="qd-erase-title"
              style="font-size: 18px; font-weight: 600; margin: 0; color: var(--qd-color-text, #000);"
            >
              Confirm Data Deletion
            </h2>
            <button
              aria-label="Close"
              style="padding: 4px 8px; border: none; background: transparent; font-size: 20px; cursor: pointer; color: var(--qd-color-text-muted, #666);"
              @click=${this.handleCancelClear}
            >
              ✕
            </button>
          </div>

          <p
            style="color: var(--qd-color-danger-strong, #dc3545); font-weight: 600; margin: 12px 0;"
          >
            ⚠️ This will permanently delete all student quiz data, answers, and progress.
          </p>

          <p style="margin: 12px 0; color: var(--qd-color-text, #333);">
            This action cannot be undone. All students will need to start over.
          </p>

          <label
            for="qd-erase-confirm"
            style="display: block; margin: 12px 0 0; color: var(--qd-color-text, #333);"
          >
            Type <strong>DELETE ALL DATA</strong> to confirm:
          </label>

          <input
            id="qd-erase-confirm"
            type="text"
            .value=${this.confirmText}
            @input=${this.handleConfirmInput}
            placeholder="DELETE ALL DATA"
            style="width: 100%; padding: 8px 12px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; font-size: 14px; margin: 8px 0 16px; box-sizing: border-box;"
            autocomplete="off"
          />

          <label
            for="qd-erase-password"
            style="display: block; margin: 0; color: var(--qd-color-text, #333);"
          >
            Instructor password:
          </label>

          <input
            id="qd-erase-password"
            type="password"
            .value=${this.password}
            @input=${this.handlePasswordInput}
            style="width: 100%; padding: 8px 12px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; font-size: 14px; margin: 8px 0 16px; box-sizing: border-box;"
            autocomplete="current-password"
          />

          ${this.error?d`<div
                role="alert"
                style="color: var(--qd-color-danger-strong, #dc3545); font-size: 14px; margin: 8px 0;"
              >
                ${this.error}
              </div>`:""}

          <div style="display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px;">
            <button
              style="padding: 8px 16px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; background: var(--qd-color-surface, white); cursor: pointer; font-size: 14px;"
              @click=${this.handleCancelClear}
            >
              Cancel
            </button>
            <button
              style="padding: 8px 16px; border: none; border-radius: 4px; background: ${e?"var(--qd-color-danger, #dc3545)":"var(--qd-color-surface-muted, #ccc)"}; color: var(--qd-color-on-accent, white); cursor: ${e?"pointer":"not-allowed"}; font-size: 14px;"
              @click=${this.handleConfirmClear}
              ?disabled=${!e}
            >
              Delete All Data
            </button>
          </div>
        </div>
      </div>
    `}};l.styles=S;b([i()],l.prototype,"showConfirmDialog",2);b([i()],l.prototype,"confirmText",2);b([i()],l.prototype,"password",2);b([i()],l.prototype,"checking",2);b([i()],l.prototype,"error",2);b([i()],l.prototype,"success",2);l=b([g("qd-instructor-manage")],l);async function ye(e){const t=oe();if(!t)return{ok:!1,error:`Database name not configured. Add <span id="${se.dbName}">dbName</span> to page.`};try{const r=te(t);await r.init();const s=re(e);await r.saveStudent(s);const o={eventId:crypto.randomUUID(),serviceId:e.serviceId,resetBy:"instructor",resetAt:new Date().toISOString(),release:e.release};return await r.saveAuditEvent(o),{ok:!0,updated:s}}catch(r){return console.error("PIN reset error:",r),{ok:!1,error:"Failed to reset PIN. Please try again."}}}var qe=Object.defineProperty,Se=Object.getOwnPropertyDescriptor,T=(e,t,r,s)=>{for(var o=s>1?void 0:s?Se(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&qe(t,r,o),o};let q=class extends f{constructor(){super(...arguments),this.students=[],this.actionLabel="Select",this.searchText="",this.handleSearchInput=e=>{this.searchText=e.target.value}}get filteredStudents(){const e=this.searchText.toLowerCase().trim();return e?this.students.filter(t=>t.name.toLowerCase().includes(e)||t.serviceId.toLowerCase().includes(e)):this.students}emitSelect(e){this.dispatchEvent(new CustomEvent("select",{detail:e,bubbles:!0,composed:!0}))}render(){const e=this.filteredStudents;return d`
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
    `}};q.styles=D`
    :host {
      display: block;
    }

    .search-input {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 12px;
      border: 1px solid var(--qd-color-border, #ccc);
      border-radius: 4px;
      margin-bottom: 12px;
      font-size: 12px;
    }

    .search-input:focus {
      outline: none;
      border-color: var(--qd-color-primary, #0066cc);
      box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.1));
    }

    .student-table-container {
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid var(--qd-color-border-subtle, #e0e0e0);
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
      background: var(--qd-color-surface-alt, #f5f5f5);
      border-bottom: 1px solid var(--qd-color-border-subtle, #e0e0e0);
      font-weight: 500;
      position: sticky;
      top: 0;
    }

    .student-table td {
      padding: 6px 12px;
      border-bottom: 1px solid var(--qd-color-border-subtle, #f0f0f0);
    }

    .student-table tbody tr:nth-child(even) {
      background: var(--qd-color-surface-alt, #f8f8f8);
    }

    .student-table tbody tr:hover {
      background: var(--qd-color-surface-alt, #f0f0f0);
    }

    .student-table tr:last-child td {
      border-bottom: none;
    }

    .action-btn {
      background: var(--qd-color-warning, #ff5722);
      color: var(--qd-color-on-accent, white);
      border: none;
      border-radius: 4px;
      padding: 4px 8px;
      font-size: 10px;
      cursor: pointer;
    }

    .action-btn:hover {
      background: var(--qd-color-warning, #e64a19);
    }

    .empty-message {
      padding: 16px;
      text-align: center;
      color: var(--qd-color-text-muted, #666);
      font-size: 12px;
    }
  `;T([p({type:Array})],q.prototype,"students",2);T([p({type:String})],q.prototype,"actionLabel",2);T([i()],q.prototype,"searchText",2);q=T([g("qd-student-table")],q);var $e=Object.defineProperty,ke=Object.getOwnPropertyDescriptor,v=(e,t,r,s)=>{for(var o=s>1?void 0:s?ke(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&$e(t,r,o),o};let h=class extends f{constructor(){super(...arguments),this.students=[],this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage="",this.handleModalClose=()=>{this.confirmDialogOpen||(this.close(),this.dispatchEvent(new CustomEvent("close")))},this.handleResetClick=e=>{this.confirmingStudent=e,this.confirmDialogOpen=!0},this.handleConfirmReset=e=>{const t=this.confirmingStudent;t&&this.verifyThenReset(t,e.detail?.password??"")},this.handleCancelReset=()=>{this.confirmDialogOpen=!1,this.confirmingStudent=null}}set showModal(e){this.open=e}get showModal(){return this.open}close(){this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage=""}show(){this.open=!0}async verifyThenReset(e,t){const r=await L(t);if(!r.ok){this.confirmDialogOpen=!1,this.confirmingStudent=null,this.errorMessage=`${N(r)}. The PIN was not reset.`;return}await this.executeReset(e)}async executeReset(e){const t=await ye(e);if(this.confirmDialogOpen=!1,this.confirmingStudent=null,!t.ok){this.errorMessage=t.error??"Failed to reset PIN. Please try again.";return}if(t.updated){const r=this.students.findIndex(s=>s.serviceId===e.serviceId);r>=0&&(this.students[r]=t.updated,this.students=[...this.students])}this.errorMessage="",this.dispatchEvent(new CustomEvent("qd:pin-reset",{detail:{serviceId:e.serviceId,resetBy:"instructor",timestamp:new Date().toISOString()},bubbles:!0,composed:!0}))}render(){const e=this.confirmingStudent,t=e?`Reset PIN for <strong>${F(e.name)}</strong> (${F(e.serviceId)})?<br><span style="font-size: 11px; color: var(--qd-color-text-muted, #666);">They will need to create a new PIN on next login.</span>`:"";return d`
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
                  @select=${r=>this.handleResetClick(r.detail)}
                ></qd-student-table>

                ${this.errorMessage?d`<div
                      class="error-message"
                      role="alert"
                      style="color: var(--qd-color-danger-strong, #d32f2f); font-size: 12px; margin-top: 8px; padding: 8px; background: var(--qd-color-danger-tint, #ffebee); border-radius: 4px;"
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
      color: var(--qd-color-danger-strong, #d32f2f);
      font-size: 11px;
      margin-top: 8px;
      padding: 8px;
      background: var(--qd-color-danger-tint, #ffebee);
      border-radius: 4px;
    }
  `;v([p({type:Array})],h.prototype,"students",2);v([p({type:Boolean,reflect:!0})],h.prototype,"open",2);v([i()],h.prototype,"confirmingStudent",2);v([i()],h.prototype,"confirmDialogOpen",2);v([i()],h.prototype,"errorMessage",2);v([p({type:Boolean})],h.prototype,"showModal",1);h=v([g("qd-pin-reset-dialog")],h);var Ce=Object.defineProperty,Ie=Object.getOwnPropertyDescriptor,w=(e,t,r,s)=>{for(var o=s>1?void 0:s?Ie(t,r):t,n=e.length-1,a;n>=0;n--)(a=e[n])&&(o=(s?a(t,r,o):a(o))||o);return s&&o&&Ce(t,r,o),o};let u=class extends f{constructor(){super(...arguments),this.unlocked=!1,this.showScores=!1,this.students=[],this.showStudentAnswers=!1,this.showPinReset=!1,this.helpOpen=!1,this.handleLoginEvent=e=>{const r=e.detail?.role;this.updateVisibility(),r==="instructor"&&(this.unlock(),this.refreshStudents())},this.handleLogoutEvent=()=>{this.updateVisibility(),this.lock()},this.handleResetPins=async()=>{await this.refreshStudents(),this.showPinReset=!0},this.handleClosePinReset=()=>{this.showPinReset=!1},this.handlePinReset=()=>{this.dispatchEvent(new CustomEvent("qd:pin-reset",{bubbles:!0,composed:!0}))},this.handleUnlock=()=>{this.unlocked=!0,this.dispatchEvent(new CustomEvent("qd:instructor-unlock",{bubbles:!0,composed:!0}))},this.handleViewScores=async()=>{await this.refreshStudents(),this.showScores=!0},this.handleCloseScores=()=>{this.showScores=!1},this.handleDataCleared=()=>{this.dispatchEvent(new CustomEvent("qd:data-cleared",{bubbles:!0,composed:!0})),this.students=[]},this.handleDataRestored=()=>{this.refreshStudents()},this.handleLogout=()=>{const e=R(A.SESSION);new J().clearSession(),this.dispatchEvent(new CustomEvent("qd:logout",{detail:{serviceId:e?.serviceId||"unknown"},bubbles:!0,composed:!0}))},this.handleToggleStudentAnswers=async e=>{const t=e.target;this.showStudentAnswers=t.checked,this.showStudentAnswers&&this.students.length===0&&await this.refreshStudents();const r=this.showStudentAnswers?"qd:instructor-show-answers":"qd:instructor-hide-answers";this.dispatchEvent(new CustomEvent(r,{bubbles:!0,composed:!0})),sessionStorage.setItem(M,String(this.showStudentAnswers))},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility();const e=B();e&&(this.unlock(),this.refreshStudents());const t=sessionStorage.getItem(M);t!==null&&(this.showStudentAnswers=t==="true",this.showStudentAnswers&&e&&setTimeout(()=>{this.dispatchEvent(new CustomEvent("qd:instructor-show-answers",{bubbles:!0,composed:!0}))},100)),document.addEventListener("qd:login",this.handleLoginEvent),document.addEventListener("qd:logout",this.handleLogoutEvent)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:login",this.handleLoginEvent),document.removeEventListener("qd:logout",this.handleLogoutEvent)}updateVisibility(){this.toggleAttribute("data-show",B())}setStudents(e){this.students=e}async refreshStudents(){const e=R(A.SESSION);if(e)try{const t=C();this.students=await t.getStudentsByRelease(e.release)}catch(t){console.error("Failed to load students:",t),this.students=[]}}unlock(){this.unlocked=!0}lock(){this.unlocked=!1,this.showScores=!1,this.showPinReset=!1}render(){return this.unlocked?d`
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
      `}};u.styles=[S,D`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `];w([i()],u.prototype,"unlocked",2);w([i()],u.prototype,"showScores",2);w([i()],u.prototype,"students",2);w([i()],u.prototype,"showStudentAnswers",2);w([i()],u.prototype,"showPinReset",2);w([i()],u.prototype,"helpOpen",2);u=w([g("qd-instructor")],u);
