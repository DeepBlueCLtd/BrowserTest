import{i as x,a as S,x as p,E as v}from"./lit-element-DR9D0stx.js";import{t as $,n as u}from"./property-BRFVFa-w.js";import{r as h}from"./state-7B7Yt9om.js";import{e as C}from"./query-C-S87uso.js";import{i as E,d as R,p as M,e as P}from"./obfuscation-D3StAS3u.js";import{w as q,i as I,e as O}from"./logger-DdbYlyfi.js";import{g as D,v as _}from"./instructor-auth-z7mVUIDs.js";import"./qd-modal-Co8ngVCc.js";const z=!0,f="students";async function F(r,t,n){const s=performance.now(),e={migrated:0,skipped:0,errors:[],durationMs:0},{releaseId:o,dryRun:d=!1}=n,a=await T(r);try{const b=await j(a);for(const{key:g,value:y}of b)try{const l=E(y),m=R(M(g)?.release??o);if(t==="encrypt"){if(l){e.skipped++;continue}const k=P(y,m);d||await N(a,g,k),e.migrated++}}catch(l){const m=l instanceof Error?l.message:String(l);e.errors.push({key:g,error:m}),q(`Migration error for key ${g}: ${m}`)}}finally{a.close()}return e.durationMs=performance.now()-s,I(`Migration complete: migrated=${e.migrated}, skipped=${e.skipped}, errors=${e.errors.length}, duration=${e.durationMs.toFixed(2)}ms`),e}async function T(r){return new Promise((t,n)=>{const s=indexedDB.open(r);s.onsuccess=()=>t(s.result),s.onerror=()=>{O(`Failed to open database: ${s.error?.message}`),n(new Error(`Failed to open database: ${s.error?.message}`))}})}async function j(r){return new Promise((t,n)=>{const o=r.transaction(f,"readonly").objectStore(f).openCursor(),d=[];o.onsuccess=()=>{const a=o.result;if(a){const b=typeof a.key=="string"?a.key:JSON.stringify(a.key);d.push({key:b,value:a.value}),a.continue()}else t(d)},o.onerror=()=>{n(new Error(`Failed to read records: ${o.error?.message}`))}})}async function N(r,t,n){return new Promise((s,e)=>{const a=r.transaction(f,"readwrite").objectStore(f).put(n,t);a.onsuccess=()=>s(),a.onerror=()=>{e(new Error(`Failed to save record: ${a.error?.message}`))}})}const A=x`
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
    background: #fff3cd;
    border-radius: 4px;
    border-left: 4px solid #ffc107;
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
    color: #856404;
  }

  .format-info {
    font-size: 13px;
    color: #666;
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
    background: #f5f5f5;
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
    color: #333;
  }

  input[type='password'] {
    padding: 8px 12px;
    border: 1px solid #ccc;
    border-radius: 4px;
    font-size: 14px;
    width: 100%;
    box-sizing: border-box;
  }

  input[type='password']:focus {
    outline: none;
    border-color: #0066cc;
    box-shadow: 0 0 0 2px rgba(0, 102, 204, 0.1);
  }

  .error-message {
    color: #d32f2f;
    font-size: 12px;
    padding: 8px;
    background: #ffebee;
    border-radius: 4px;
    border-left: 3px solid #d32f2f;
  }

  .success-message {
    color: #2e7d32;
    font-size: 13px;
    padding: 12px;
    background: #e8f5e9;
    border-radius: 4px;
    border-left: 3px solid #4caf50;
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
    background: #0066cc;
    color: white;
  }

  button.primary:hover:not(:disabled) {
    background: #0052a3;
  }

  button.secondary {
    background: #e0e0e0;
    color: #333;
  }

  button.secondary:hover:not(:disabled) {
    background: #d0d0d0;
  }
`,B=x`
  .spinner {
    display: inline-block;
    width: 24px;
    height: 24px;
    border: 3px solid #e0e0e0;
    border-top-color: #0066cc;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 12px;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;var K=Object.getOwnPropertyDescriptor,V=(r,t,n,s)=>{for(var e=s>1?void 0:s?K(t,n):t,o=r.length-1,d;o>=0;o--)(d=r[o])&&(e=d(e)||e);return e};let w=class extends S{render(){return p`<div class="spinner" role="status" aria-label="Loading"></div>`}};w.styles=[B];w=V([$("qd-spinner")],w);var Q=Object.defineProperty,U=Object.getOwnPropertyDescriptor,c=(r,t,n,s)=>{for(var e=s>1?void 0:s?U(t,n):t,o=r.length-1,d;o>=0;o--)(d=r[o])&&(e=(s?d(t,n,e):d(e))||e);return s&&e&&Q(t,n,e),e};let i=class extends S{constructor(){super(...arguments),this.open=!1,this.expected="plain",this.found="plain",this.dbName="",this.releaseId="",this.dialogState="password",this.password="",this.error="",this.migrationResult=null,this.handleModalClose=()=>{this.dispatchEvent(new CustomEvent("qd:migration-cancel",{bubbles:!0,composed:!0}))},this.handleInput=r=>{const t=r.target;this.password=t.value,this.error&&(this.error="")},this.handleSubmit=async r=>{if(r.preventDefault(),!this.password.trim())return;if(!await this.validatePassword(this.password)){this.error||(this.error="Incorrect instructor password");return}await this.runMigration()},this.handleContinue=()=>{this.dispatchEvent(new CustomEvent("qd:migration-complete",{detail:this.migrationResult,bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.dispatchEvent(new CustomEvent("qd:migration-cancel",{bubbles:!0,composed:!0}))}}updated(r){r.has("open")&&this.open&&(this.dialogState="password",this.password="",this.error="",this.migrationResult=null,this.updateComplete.then(()=>{this.passwordInput?.focus()}))}async validatePassword(r){return D()?_(r):(this.error="Instructor password not configured",!1)}async runMigration(){this.dialogState="migrating",this.error="";try{const r=z?"encrypt":"decrypt",t=await F(this.dbName,r,{releaseId:this.releaseId,dryRun:!1});if(t.errors.length>0){this.dialogState="error",this.error=`Migration completed with ${t.errors.length} error(s). Some records may not have been migrated.`;return}this.migrationResult={migrated:t.migrated,skipped:t.skipped},this.dialogState="success"}catch(r){this.dialogState="error",this.error=`Migration failed: ${r instanceof Error?r.message:"Unknown error"}`}}render(){return p`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">Database Migration Required</span>

        ${this.open?this.renderContent():v}
      </qd-modal>
    `}renderContent(){switch(this.dialogState){case"password":return this.renderPasswordForm();case"migrating":return this.renderMigrating();case"error":return this.renderError();case"success":return this.renderSuccess()}}renderPasswordForm(){return p`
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

          ${this.error?p`<div class="error-message">${this.error}</div>`:v}

          <div class="button-row">
            <button type="button" class="secondary" @click=${this.handleCancel}>Cancel</button>
            <button type="submit" class="primary">Migrate Database</button>
          </div>
        </form>
      </div>
    `}renderMigrating(){return p`
      <div class="migration-content">
        <div class="migrating-state">
          <qd-spinner></qd-spinner>
          <p>Migrating database records...</p>
          <p class="format-info">Please wait, do not close this window.</p>
        </div>
      </div>
    `}renderError(){return p`
      <div class="migration-content">
        <div class="error-message">${this.error}</div>

        <div class="button-row">
          <button type="button" class="secondary" @click=${this.handleCancel}>Cancel</button>
          <button type="button" class="primary" @click=${()=>this.dialogState="password"}>
            Try Again
          </button>
        </div>
      </div>
    `}renderSuccess(){return p`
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
    `}};i.styles=[A];c([u({type:Boolean,reflect:!0})],i.prototype,"open",2);c([u({type:String})],i.prototype,"expected",2);c([u({type:String})],i.prototype,"found",2);c([u({type:String})],i.prototype,"dbName",2);c([u({type:String})],i.prototype,"releaseId",2);c([h()],i.prototype,"dialogState",2);c([h()],i.prototype,"password",2);c([h()],i.prototype,"error",2);c([h()],i.prototype,"migrationResult",2);c([C('input[type="password"]')],i.prototype,"passwordInput",2);i=c([$("qd-migration-dialog")],i);
