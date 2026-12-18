import{i as x,a as q,x as l,E as y}from"./lit-element-DR9D0stx.js";import{t as $,n as g}from"./property-BRFVFa-w.js";import{r as h}from"./state-7B7Yt9om.js";import{e as k}from"./query-C-S87uso.js";import{d as C,i as E,a as M}from"./obfuscation-CQk4lrkt.js";import{w as R,i as P,e as I}from"./logger-DdbYlyfi.js";import{g as O,v as D}from"./instructor-auth-z7mVUIDs.js";import"./qd-modal-R5UJj3CE.js";const _=!1,f="students";async function z(r,e,a){const o=performance.now(),t={migrated:0,skipped:0,errors:[],durationMs:0},{releaseId:s,dryRun:i=!1}=a,d=C(s),p=await F(r);try{const S=await T(p);for(const{key:b,value:w}of S)try{const u=E(w);if(e!=="encrypt"){if(!u){t.skipped++;continue}const m=M(w,d);i||await j(p,b,m),t.migrated++}}catch(u){const m=u instanceof Error?u.message:String(u);t.errors.push({key:b,error:m}),R(`Migration error for key ${b}: ${m}`)}}finally{p.close()}return t.durationMs=performance.now()-o,P(`Migration complete: migrated=${t.migrated}, skipped=${t.skipped}, errors=${t.errors.length}, duration=${t.durationMs.toFixed(2)}ms`),t}async function F(r){return new Promise((e,a)=>{const o=indexedDB.open(r);o.onsuccess=()=>e(o.result),o.onerror=()=>{I(`Failed to open database: ${o.error?.message}`),a(new Error(`Failed to open database: ${o.error?.message}`))}})}async function T(r){return new Promise((e,a)=>{const s=r.transaction(f,"readonly").objectStore(f).openCursor(),i=[];s.onsuccess=()=>{const d=s.result;if(d){const p=typeof d.key=="string"?d.key:JSON.stringify(d.key);i.push({key:p,value:d.value}),d.continue()}else e(i)},s.onerror=()=>{a(new Error(`Failed to read records: ${s.error?.message}`))}})}async function j(r,e,a){return new Promise((o,t)=>{const d=r.transaction(f,"readwrite").objectStore(f).put(a,e);d.onsuccess=()=>o(),d.onerror=()=>{t(new Error(`Failed to save record: ${d.error?.message}`))}})}const N=x`
  :host {
    display: contents;
  }

  .migration-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 8px 0;
  }

  .warning-banner {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px;
    background: var(--qd-color-warning-tint, #fff3cd);
    border-radius: 4px;
    border-left: 4px solid var(--qd-color-warning, #ffc107);
  }

  .warning-icon {
    font-size: 20px;
    line-height: 1;
  }

  .warning-text {
    flex: 1;
  }

  .warning-text strong {
    display: block;
    margin-bottom: 4px;
    color: var(--qd-color-warning-strong, #856404);
  }

  .format-info {
    font-size: 13px;
    color: var(--qd-color-text-muted, #666);
  }

  .format-row {
    display: flex;
    gap: 8px;
    margin: 4px 0;
  }

  .format-label {
    font-weight: 500;
    min-width: 100px;
  }

  .format-value {
    font-family: monospace;
    background: var(--qd-color-surface-alt, #f5f5f5);
    padding: 2px 6px;
    border-radius: 3px;
  }

  .form-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  label {
    font-size: 13px;
    font-weight: 500;
    color: var(--qd-color-text, #333);
  }

  input[type='password'] {
    padding: 8px 12px;
    border: 1px solid var(--qd-color-border, #ccc);
    border-radius: 4px;
    font-size: 14px;
    width: 100%;
    box-sizing: border-box;
  }

  input[type='password']:focus {
    outline: none;
    border-color: var(--qd-color-primary, #0066cc);
    box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.1));
  }

  .error-message {
    color: var(--qd-color-danger-strong, #d32f2f);
    font-size: 12px;
    padding: 8px;
    background: var(--qd-color-danger-tint, #ffebee);
    border-radius: 4px;
    border-left: 3px solid var(--qd-color-danger, #d32f2f);
  }

  .success-message {
    color: var(--qd-color-success-strong, #2e7d32);
    font-size: 13px;
    padding: 12px;
    background: var(--qd-color-success-tint, #e8f5e9);
    border-radius: 4px;
    border-left: 3px solid var(--qd-color-success, #4caf50);
  }

  .migrating-state {
    text-align: center;
    padding: 20px;
  }

  .button-row {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 8px;
  }

  button {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  button.primary {
    background: var(--qd-color-primary, #0066cc);
    color: var(--qd-color-on-accent, white);
  }

  button.primary:hover:not(:disabled) {
    background: var(--qd-color-primary-strong, #0052a3);
  }

  button.secondary {
    background: var(--qd-color-surface-muted, #e0e0e0);
    color: var(--qd-color-text, #333);
  }

  button.secondary:hover:not(:disabled) {
    background: var(--qd-color-surface-muted, #d0d0d0);
  }
`,A=x`
  .spinner {
    display: inline-block;
    width: 24px;
    height: 24px;
    border: 3px solid var(--qd-color-border-subtle, #e0e0e0);
    border-top-color: var(--qd-color-primary, #0066cc);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 12px;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;var B=Object.getOwnPropertyDescriptor,K=(r,e,a,o)=>{for(var t=o>1?void 0:o?B(e,a):e,s=r.length-1,i;s>=0;s--)(i=r[s])&&(t=i(t)||t);return t};let v=class extends q{render(){return l`<div class="spinner" role="status" aria-label="Loading"></div>`}};v.styles=[A];v=K([$("qd-spinner")],v);var Q=Object.defineProperty,U=Object.getOwnPropertyDescriptor,c=(r,e,a,o)=>{for(var t=o>1?void 0:o?U(e,a):e,s=r.length-1,i;s>=0;s--)(i=r[s])&&(t=(o?i(e,a,t):i(t))||t);return o&&t&&Q(e,a,t),t};let n=class extends q{constructor(){super(...arguments),this.open=!1,this.expected="plain",this.found="plain",this.dbName="",this.releaseId="",this.dialogState="password",this.password="",this.error="",this.migrationResult=null,this.handleModalClose=()=>{this.dispatchEvent(new CustomEvent("qd:migration-cancel",{bubbles:!0,composed:!0}))},this.handleInput=r=>{const e=r.target;this.password=e.value,this.error&&(this.error="")},this.handleSubmit=async r=>{if(r.preventDefault(),!this.password.trim())return;if(!await this.validatePassword(this.password)){this.error||(this.error="Incorrect instructor password");return}await this.runMigration()},this.handleContinue=()=>{this.dispatchEvent(new CustomEvent("qd:migration-complete",{detail:this.migrationResult,bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.dispatchEvent(new CustomEvent("qd:migration-cancel",{bubbles:!0,composed:!0}))}}updated(r){r.has("open")&&this.open&&(this.dialogState="password",this.password="",this.error="",this.migrationResult=null,this.updateComplete.then(()=>{this.passwordInput?.focus()}))}async validatePassword(r){return O()?D(r):(this.error="Instructor password not configured",!1)}async runMigration(){this.dialogState="migrating",this.error="";try{const r=_?"encrypt":"decrypt",e=await z(this.dbName,r,{releaseId:this.releaseId,dryRun:!1});if(e.errors.length>0){this.dialogState="error",this.error=`Migration completed with ${e.errors.length} error(s). Some records may not have been migrated.`;return}this.migrationResult={migrated:e.migrated,skipped:e.skipped},this.dialogState="success"}catch(r){this.dialogState="error",this.error=`Migration failed: ${r instanceof Error?r.message:"Unknown error"}`}}render(){return l`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">Database Migration Required</span>

        ${this.open?this.renderContent():y}
      </qd-modal>
    `}renderContent(){switch(this.dialogState){case"password":return this.renderPasswordForm();case"migrating":return this.renderMigrating();case"error":return this.renderError();case"success":return this.renderSuccess()}}renderPasswordForm(){return l`
      <div class="migration-content">
        <div class="warning-banner">
          <span class="warning-icon">&#9888;</span>
          <div class="warning-text">
            <strong>Storage format mismatch detected</strong>
            <div class="format-info">
              <div class="format-row">
                <span class="format-label">Current data:</span>
                <span class="format-value">${this.found}</span>
              </div>
              <div class="format-row">
                <span class="format-label">Build expects:</span>
                <span class="format-value">${this.expected}</span>
              </div>
            </div>
          </div>
        </div>

        <p>Enter the instructor password to migrate all stored records to the new format.</p>

        <form @submit=${this.handleSubmit}>
          <div class="form-field">
            <label for="migration-password">Instructor Password</label>
            <input
              id="migration-password"
              type="password"
              placeholder="Password"
              .value=${this.password}
              @input=${this.handleInput}
              required
              aria-label="Enter instructor password to authorize migration"
            />
          </div>

          ${this.error?l`<div class="error-message">${this.error}</div>`:y}

          <div class="button-row">
            <button type="button" class="secondary" @click=${this.handleCancel}>Cancel</button>
            <button type="submit" class="primary">Migrate Database</button>
          </div>
        </form>
      </div>
    `}renderMigrating(){return l`
      <div class="migration-content">
        <div class="migrating-state">
          <qd-spinner></qd-spinner>
          <p>Migrating database records...</p>
          <p class="format-info">Please wait, do not close this window.</p>
        </div>
      </div>
    `}renderError(){return l`
      <div class="migration-content">
        <div class="error-message">${this.error}</div>

        <div class="button-row">
          <button type="button" class="secondary" @click=${this.handleCancel}>Cancel</button>
          <button type="button" class="primary" @click=${()=>this.dialogState="password"}>
            Try Again
          </button>
        </div>
      </div>
    `}renderSuccess(){return l`
      <div class="migration-content">
        <div class="success-message">
          Migration completed successfully!<br />
          <span class="format-info">
            ${this.migrationResult?.migrated??0} record(s) migrated,
            ${this.migrationResult?.skipped??0} already in correct format.
          </span>
        </div>

        <div class="button-row">
          <button type="button" class="primary" @click=${this.handleContinue}>Continue</button>
        </div>
      </div>
    `}};n.styles=[N];c([g({type:Boolean,reflect:!0})],n.prototype,"open",2);c([g({type:String})],n.prototype,"expected",2);c([g({type:String})],n.prototype,"found",2);c([g({type:String})],n.prototype,"dbName",2);c([g({type:String})],n.prototype,"releaseId",2);c([h()],n.prototype,"dialogState",2);c([h()],n.prototype,"password",2);c([h()],n.prototype,"error",2);c([h()],n.prototype,"migrationResult",2);c([k('input[type="password"]')],n.prototype,"passwordInput",2);n=c([$("qd-migration-dialog")],n);
