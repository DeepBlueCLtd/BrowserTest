var SonarQuiz=function(t){"use strict";let r=!1;function n(t){if(t.length<2)return"**";if(2===t.length)return t;return t.slice(0,2)+"*".repeat(t.length-2)}function s(t){if(null===t||"object"!=typeof t)return t;const r={};for(const[o,a]of Object.entries(t))"name"!==o&&"passwordHash"!==o&&(r[o]="serviceId"!==o||"string"!=typeof a?"object"!=typeof a||null===a?a:s(a):n(a));return r}function o(t,n){r&&(void 0!==n?console.log(`[INFO] ${t}`,s(n)):console.log(`[INFO] ${t}`))}function a(t,n){if(n instanceof Error){const s={name:n.name,message:n.message};r&&n.stack&&(s.stack=n.stack),console.error(`[ERROR] ${t}`,s)}else void 0!==n?console.error(`[ERROR] ${t}`,s(n)):console.error(`[ERROR] ${t}`)}function d(t,r){void 0!==r?console.warn(`[WARN] ${t}`,s(r)):console.warn(`[WARN] ${t}`)}const c=".wh_top_menu_and_indexterms_link",l=".wh_publication_title .title",u="",h="qd-status-container",p="qd-title-selector",g="qd-instructor-hash",m="qd-db-name",f="qd-answer-key",b="qd-question-total";function v(){const t=document.getElementById(b)?.textContent?.trim()??"";if(!/^\d+$/.test(t))return;const r=Number(t);return r>0?r:void 0}function y(t,r){const n=document.querySelector(`#${t}`);if(!n)return r;const s=n.textContent?.trim()||"";return""===s?(d(`Config element #${t} found but empty, using default: "${r}"`),r):(o(`Config read from #${t}: "${s}"`),s)}function w(){o("Reading configuration from DOM...");const t=function(t){const r=document.querySelector(`#${t}`);if(!r){const r=`FATAL: Required config element #${t} not found in DOM. Processing stopped.`;throw console.error(r),new Error(r)}const n=r.textContent?.trim()||"";if(""===n){const r=`FATAL: Required config element #${t} is empty. Processing stopped.`;throw console.error(r),new Error(r)}return o(`Required config read from #${t}: "${n}"`),n}(m),r={statusPanelContainer:y(h,c),titleSelector:y(p,l),instructorHash:y(g,u),dbName:t};return o("Configuration loaded:",r),r}function q(){const t=document.querySelector(`#${m}`);return t?.textContent?.trim()||""}function x(){const t=document.querySelector(y(p,l));return t?.textContent?.trim()||""}const S="0123456789-+.",$="qd1:";function E(t){return t.trim().startsWith($)}function C(t){return/^[A-Z]{13}$/.test(t)&&13===new Set(t).size}function A(){return document.getElementById(f)?.textContent?.trim()??""}class AnswerDecodeError extends Error{}function P(t,r){const n=t.trim();if(!n.startsWith($))return n;if(!C(r))throw new AnswerDecodeError("Encoded quiz answer found but #qd-answer-key is missing or invalid");let s="";for(const o of n.slice(4)){const t=r.indexOf(o);if(t<0)throw new AnswerDecodeError(`Encoded quiz answer contains "${o}", which the key does not map`);s+=S[t]}return s}function T(t,r=""){const n=[],s=[];if(!t.classList.contains("qd-quiz"))return n.push('Table must have class "qd-quiz"'),{element:t,questions:s,errors:n};const o=Array.from(t.querySelectorAll("tbody tr"));return 0===o.length?(n.push("Quiz table has no data rows"),{element:t,questions:s,errors:n}):(o.forEach((t,o)=>{const a=Array.from(t.querySelectorAll("td"));if(3!==a.length)return void n.push(`Row ${o+1} has ${a.length} columns, expected 3 (Question | Answer | Detail)`);const d=a[0],c=a[1],l=a[2];if(!d||!c||!l)return;const u=d.textContent?.trim()||"";if(!u)return void n.push(`Row ${o+1} has empty question text`);let h;try{h=P(c.textContent??"",r)}catch(m){return void n.push(`Row ${o+1}: ${m.message}`)}if(!h)return void n.push(`Row ${o+1} has empty answer`);const p=l.querySelector("ol");if(p){const t=(g=p,Array.from(g.querySelectorAll("li")).map(t=>t.textContent?.trim()||"").filter(t=>t.length>0));if(0===t.length)return void n.push(`Row ${o+1} MCQ has no options in <ol>`);s.push({text:u,kind:"mcq",correctAnswer:h,options:t})}else{let t;try{t=P(l.textContent??"",r)}catch(m){return void n.push(`Row ${o+1}: ${m.message}`)}const a=parseFloat(t);if(isNaN(a))return void n.push(`Row ${o+1} appears to be numeric but has invalid tolerance: "${t}"`);s.push({text:u,kind:"numeric",correctAnswer:h,tolerance:a})}var g}),{element:t,questions:s,errors:n.length>0?n:void 0})}function O(t,r){const n=r.answers.length,s=r.answers.filter(t=>""!==t.answer.trim()).length,o=r.answers.filter(t=>t.success).length;return{state:r.state,total:n,answered:s,correct:o,last:r.lastAttempted,answers:r.answers,analysis:r.analysis}}class Debouncer{constructor(){this.timers=new Map}debounce(t,r,n=200){const s=this.timers.get(t);void 0!==s&&clearTimeout(s);const o=setTimeout(()=>{this.timers.delete(t),r()},n);this.timers.set(t,o)}cancel(t){const r=this.timers.get(t);return void 0!==r&&(clearTimeout(r),this.timers.delete(t),!0)}cancelAll(){let t=0;for(const r of this.timers.values())clearTimeout(r),t++;return this.timers.clear(),t}isPending(t){return this.timers.has(t)}getPendingCount(){return this.timers.size}}function D(t){const r=t.querySelector("tbody");return r?Array.from(r.querySelectorAll("tr")):[]}function _(t){return Array.from(t.cells)}function j(t){return t&&t.textContent?.trim()||""}function U(t,r,n){return document.createElement(t)}function B(t,...r){t.classList.add(...r)}function F(t,...r){t.classList.remove(...r)}function V(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const Q="qd/instructor/showAnswers";function W(t){try{const r=sessionStorage.getItem(t);return r?JSON.parse(r):null}catch(r){return d(`Failed to parse JSON from sessionStorage key: ${t}`,r),null}}function K(t,r){try{const n=JSON.stringify(r);return sessionStorage.setItem(t,n),!0}catch(n){return d(`Failed to store JSON in sessionStorage key: ${t}`,n),!1}}const J=6e5,Y="qd/session",Z="qd/state",G="qd/instructor",X="qd:pin-attempts",ee="qd:session-expired",te=3,re=3e4,ne=6e5,se=16;class RateLimiter{constructor(t=0){this.freeFailures=t,this.failureCount=0,this.lockoutUntil=null}attempt(){return!(this.lockoutUntil&&Date.now()<this.lockoutUntil)&&(this.lockoutUntil&&Date.now()>=this.lockoutUntil&&(this.lockoutUntil=null),!0)}recordFailure(){if(this.failureCount++,this.failureCount<=this.freeFailures)return;const t=[2e3,4e3,8e3,16e3,3e4],r=t[Math.min(this.failureCount-this.freeFailures-1,t.length-1)]??3e4;this.lockoutUntil=Date.now()+r}reset(){this.failureCount=0,this.lockoutUntil=null}getRemainingSeconds(){if(!this.lockoutUntil)return 0;const t=Math.max(0,this.lockoutUntil-Date.now());return Math.ceil(t/1e3)}isLockedOut(){return null!==this.lockoutUntil&&Date.now()<this.lockoutUntil}}function oe(){const t=document.getElementById(g);return t?.textContent?.trim()||""}async function ie(t){const r=oe().toLowerCase();if(!r)return!1;const n=await async function(t){const r=(new TextEncoder).encode(t),n=await crypto.subtle.digest("SHA-256",r);return Array.from(new Uint8Array(n)).map(t=>t.toString(16).padStart(2,"0")).join("")}(t);return async function(t,r){if(t.length!==r.length)return!1;if(0===t.length)return!0;const n=new TextEncoder,s=n.encode(t),o=n.encode(r);try{const t=await crypto.subtle.importKey("raw",s,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),r=await crypto.subtle.sign("HMAC",t,o),n=await crypto.subtle.importKey("raw",o,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),a=await crypto.subtle.sign("HMAC",n,s);if(r.byteLength!==a.byteLength)return!1;const d=new Uint8Array(r),c=new Uint8Array(a);let l=0;for(let s=0;s<d.length;s++)l|=(d[s]??0)^(c[s]??0);return 0===l}catch(a){return console.error("Constant-time comparison failed:",a),!1}}(64===r.length?n:n.substring(0,12),r)}let ae=!1;const de=new RateLimiter(te-1);async function ce(t){return de.attempt()?await ie(t)?(de.reset(),{ok:!0}):(de.recordFailure(),{ok:!1,reason:"incorrect"}):{ok:!1,reason:"locked",retryInSeconds:de.getRemainingSeconds()}}function le(t){return"locked"===t.reason?`Too many attempts. Try again in ${t.retryInSeconds}s`:"Incorrect instructor password"}async function ue(t){return!!(await ie(t))&&(sessionStorage.setItem(G,t),ae=!0,!0)}function he(){return null!==W(Y)}function pe(){return ae&&null!==sessionStorage.getItem(G)}const ge=new WeakMap;function me(t){const r=t.querySelectorAll("thead th, thead td");r[1]&&B(r[1],"qd-hidden");t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td");r[1]&&(B(r[1],"qd-hidden"),r[1].textContent="")})}function fe(t){const r=t.querySelectorAll("thead th, thead td");r[2]&&B(r[2],"qd-hidden");t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td")[2];r&&(B(r,"qd-hidden"),ge.has(r)||ge.set(r,r.innerHTML),r.textContent="")})}const be=new WeakMap;const ve=new WeakMap;function ye(t,r){let n=ve.get(t);if(!r)return void n?.remove();n||(n=document.createElement("p"),n.className="qd-login-notice",n.setAttribute("role","note"),n.textContent="Log in at the top of the page to answer these questions.",ve.set(t,n));const s=!0===t.parentElement?.classList.contains("simpletable-container")?t.parentElement:t;n.isConnected||s.parentNode?.insertBefore(n,s)}function we(t,r){const n=function(t,r){if("mcq"===t.kind){const n=(t.options||[]).map((t,r)=>({value:String(r+1),text:`${r+1}. ${t}`}));return{type:"select",className:"qd-quiz-input",placeholder:"Select an answer...",value:r?.answer||"",options:n}}return{type:"text",className:"qd-quiz-input",placeholder:"Enter value",value:r?.answer||""}}(t,r);if("select"===n.type){const t=U("select");t.className=n.className;const r=U("option");return r.value="",r.textContent=n.placeholder,r.disabled=!0,t.appendChild(r),n.options&&n.options.forEach(r=>{const n=U("option");n.value=r.value,n.textContent=r.text,t.appendChild(n)}),t.value=n.value,t}const s=U("input");return s.type=n.type,s.className=n.className,s.placeholder=n.placeholder,s.value=n.value,s}function qe(t,r){return`qd/${t}/u${r}`}class StorageError extends Error{constructor(t,r,n){super(t),this.operation=r,this.cause=n,this.name="StorageError",n?a(`Storage error in ${r}: ${t}`,n):a(`Storage error in ${r}: ${t}`)}}class StorageNotInitializedError extends StorageError{constructor(t){super("Storage adapter not initialized. Call init() first.",t),this.name="StorageNotInitializedError"}}class StorageQuotaError extends StorageError{constructor(t){super("Storage quota exceeded. Please clear old data or free up space.",t),this.name="StorageQuotaError"}}const xe="students",Se="auditLog",$e=["by-release","by-service-id"],ke="backups";function Ee(t){return new Promise((r,n)=>{let s,o=!1;const c=()=>{s&&(clearTimeout(s),s=void 0)};s=window.setTimeout(()=>{if(o)return;o=!0,d("IndexedDB open timed out after 5000ms - attempting recovery");const s=indexedDB.deleteDatabase(t);s.onsuccess=()=>{Ee(t).then(r).catch(n)},s.onerror=()=>{n(new StorageError(`Database "${t}" appears corrupted. Please clear site data in browser settings.`,"init"))},s.onblocked=()=>{n(new StorageError("Cannot recover database - close all other tabs with this site and reload.","init"))}},5e3);const l=indexedDB.open(t,5);l.onerror=()=>{o||(o=!0,c(),a(`IndexedDB open error: ${l.error?.message||"unknown"}`),n(new StorageError("Failed to open database","init",l.error)))},l.onblocked=()=>{d("IndexedDB open blocked - close other tabs with this database")},l.onsuccess=()=>{if(o)return;o=!0,c();const s=l.result;if(function(t){return!t.objectStoreNames.contains(xe)||!t.objectStoreNames.contains(Se)}(s)){d(`Database corrupted (missing stores). Found: [${Array.from(s.objectStoreNames).join(", ")}]`),s.close();const o=indexedDB.deleteDatabase(t);return o.onsuccess=()=>{Ee(t).then(r).catch(n)},void(o.onerror=()=>{n(new StorageError("Failed to delete corrupted database","init",o.error))})}r(s)},l.onupgradeneeded=t=>{!function(t){const r=t.target.result,n=t.target.transaction;n&&(n.onerror=()=>{a(`Upgrade transaction error: ${n.error?.message||"unknown"}`)},n.onabort=()=>{a(`Upgrade transaction aborted: ${n.error?.message||"unknown"}`)});try{if(r.objectStoreNames.contains(xe)){if(n){const t=n.objectStore(xe);for(const r of $e)t.indexNames.contains(r)&&t.deleteIndex(r)}}else r.createObjectStore(xe,{keyPath:null});if(r.objectStoreNames.contains(ke)&&r.deleteObjectStore(ke),!r.objectStoreNames.contains(Se)){const t=r.createObjectStore(Se,{keyPath:"eventId"});t.createIndex("by-service-id","serviceId",{unique:!1}),t.createIndex("by-reset-at","resetAt",{unique:!1})}}catch(s){throw a("Error during database upgrade",s),s}}(t)}})}function Ie(t,r){return new Promise((n,s)=>{t.onsuccess=()=>n(t.result),t.onerror=()=>s(Ae(t.error,r))})}function Ce(t,r,n,s,o){return new Promise((a,d)=>{let c;try{const a=t.transaction(r,n),l=a.objectStore(r);c=s(l),a.onerror=()=>d(Ae(a.error,o))}catch(l){return void d(new StorageError(`Failed during ${o}`,o,l))}c.onsuccess=()=>a(c.result),c.onerror=()=>d(Ae(c.error,o))})}function Ae(t,r){return"QuotaExceededError"===t?.name?new StorageQuotaError(r):new StorageError(`Failed during ${r}`,r,t)}const Pe="qs1:",Te="QJXWDKRMVZHTB";function Le(t){if(""===t||t.startsWith(Pe))return t;let r="";for(const n of t){const s=S.indexOf(n);if(s<0)return t;r+=Te[s]}return Pe+r}function Oe(t){if(!t.startsWith(Pe))return t;let r="";for(const n of t.slice(4)){const s=Te.indexOf(n);if(s<0)return t;r+=S[s]}return r}function De(t,r){const n={};for(const[s,o]of Object.entries(t.pages??{}))n[s]=Array.isArray(o.answers)?{...o,answers:o.answers.map(t=>"string"==typeof t.answer?{...t,answer:r(t.answer)}:t)}:o;return{...t,pages:n}}function Ne(t){return De(t,Oe)}function _e(t){return function(t){return De(t,Le)}(t)}function ze(t,r){if(!Re(t))throw new StorageError(`Unreadable student record at ${r}`,"getStudent");return Ne(t)}function Re(t){return null!==t&&"object"==typeof t&&!Array.isArray(t)}class IndexedDBStorageAdapter{constructor(t){if(this.db=null,this.initPromise=null,!t)throw new Error("FATAL: dbName is required for IndexedDBStorageAdapter");this.dbName=t}async init(){return this.initPromise?this.initPromise:this.db?Promise.resolve():(this.initPromise=Ee(this.dbName).then(t=>{this.db=t}).finally(()=>{this.initPromise=null}),this.initPromise)}ensureInitialized(){if(!this.db)throw new StorageNotInitializedError("ensureInitialized");return this.db}async getStudent(t,r){const n=this.ensureInitialized(),s=qe(t,r),o=await Ce(n,xe,"readonly",t=>t.get(s),"getStudent");return null==o?null:ze(o,s)}async saveStudent(t){const r=this.ensureInitialized(),n=qe(t.release,t.serviceId),s=_e(t);await Ce(r,xe,"readwrite",t=>t.put(s,n),"saveStudent")}async updateStudent(t,r,n){const s=this.ensureInitialized(),o=qe(t,r);return new Promise((t,r)=>{let a,d,c;try{c=s.transaction(xe,"readwrite")}catch(h){return void r(new StorageError("Failed during updateStudent","updateStudent",h))}const l=c.objectStore(xe),u=l.get(o);u.onsuccess=()=>{try{const t=u.result,r=null==t?null:ze(t,o);a=n(r),l.put(_e(a),o)}catch(h){d=h instanceof Error?h:new Error(String(h)),c.abort()}},c.oncomplete=()=>t(a),c.onabort=()=>r(d??Ae(c.error,"updateStudent"))})}async getStudentsByRelease(t){const r=this.ensureInitialized();return new Promise((n,s)=>{const o=r.transaction(xe,"readonly").objectStore(xe).openCursor(),a=[];o.onsuccess=()=>{const r=o.result;if(r){const n=Re(s=r.value)?Ne(s):null;n&&n.release===t&&a.push(n),r.continue()}else n(a);var s},o.onerror=()=>{s(new StorageError("Failed during getStudentsByRelease","getStudentsByRelease",o.error))}})}async clearAll(){const t=this.ensureInitialized().transaction([xe,Se],"readwrite");await Promise.all([Ie(t.objectStore(xe).clear(),"clearAll"),Ie(t.objectStore(Se).clear(),"clearAll")])}async saveAuditEvent(t){const r=this.ensureInitialized();await async function(t,r){await Ce(t,Se,"readwrite",t=>t.add(r),"saveAuditEvent")}(r,t)}close(){this.db&&(this.db.close(),this.db=null,this.initPromise=null)}}let Me=null,je=null;function Ue(t){if(!t)throw new Error("FATAL: dbName is required for getStorageAdapter()");return Me&&je!==t&&(Me.close(),Me=null),Me||(Me=new IndexedDBStorageAdapter(t),je=t),Me}function Be(t){return t?Object.values(t.cells).filter(t=>""!==t.trim()).length:0}function He(t){const r=t.totalQuestions??0,n=t.answers.filter(t=>""!==t.answer.trim()),s=Be(t.analysis);if(0===n.length&&0===s)return"unstarted";const o=0===r||"complete"===function(t,r){return 0===r||function(t){return 0===t.length}(t)?"unstarted":function(t,r){return t.length===r&&t.every(t=>!0===t.success)}(t,r)?"complete":"incomplete"}(t.answers,r),a=!t.analysis||void 0!==t.analysis.totalCells&&s>=t.analysis.totalCells;return o&&a?"complete":"incomplete"}function Fe(t){return{schema:1,docId:t.release,release:t.release,serviceId:t.serviceId,name:t.name,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{}}}class StorageService{constructor(t){if(!t)throw new Error("FATAL: dbName is required for StorageService");this.dbName=t,this.adapter=Ue(t)}async init(){try{await this.adapter.init(),o(`Storage service initialized (IndexedDB "${this.dbName}" ready)`)}catch(t){throw a("Failed to initialize storage service",t),t}}async loadStudentRecord(t){try{const r=await this.adapter.getStudent(t.release,t.serviceId);if(r)return o(`Loaded student record for ${t.serviceId} from IndexedDB`),r;const n=Fe(t);return o(`Created new student record for ${t.serviceId}`),n}catch(r){return d(`IndexedDB error, creating new record: ${r.message}`),Fe(t)}}async updateStudentRecord(t,r){const n=await this.adapter.updateStudent(t.release,t.serviceId,n=>{const s=r(n??Fe(t));s.updated=(new Date).toISOString();const o=function(t){let r=0,n=0;for(const s in t){const o=t[s];if(o&&o.answers&&Array.isArray(o.answers)){const t=o.answers.filter(t=>""!==t.answer.trim());r+=t.length,n+=t.filter(t=>t.success).length}}return{attempted:r,correct:n}}(s.pages);return s.attempted=o.attempted,s.correct=o.correct,s});return o(`Saved student record for ${t.serviceId} to IndexedDB`),n}async restoreStudentRecord(t){try{await this.adapter.saveStudent(t),o(`Restored student record for ${t.serviceId} from a backup`)}catch(r){throw a("Failed to restore student record",r),r}}updateRecordWithAnswer(t,r,n,s,o,a={}){const d=t.pages[r]||{answers:[],state:"unstarted"};for(;d.answers.length<=n;)d.answers.push({answer:"",success:!1,timestamp:(new Date).toISOString()});d.answers[n]=function(t,r,n){const{answer:s,success:o,timestamp:a}=r;if(void 0!==t&&""!==t.answer.trim()&&void 0===t.attempts)return{answer:s,success:o,timestamp:a};const d=t?.attempts??0;if(!n||""===s.trim())return void 0===t?.firstSuccess?{answer:s,success:o,timestamp:a,attempts:d}:{answer:s,success:o,timestamp:a,attempts:d,firstSuccess:t.firstSuccess};const c=d+1;return{answer:s,success:o,timestamp:a,attempts:c,firstSuccess:1===c?o:t?.firstSuccess??o}}(d.answers[n],s,!0===a.commit);const c=(new Date).toISOString();return d.firstAttempted||(d.firstAttempted=c),d.lastAttempted=c,d.totalQuestions=o,d.state=He(d),{...t,pages:{...t.pages,[r]:d}}}updateRecordWithAnalysis(t,r,n,s,o,a={}){const d=t.pages[r]||{answers:[],state:"unstarted"},c=d.analysis||{tableId:n,cells:{}};c.cells[s]=o,void 0!==a.totalCells&&(c.totalCells=a.totalCells),a.label&&(c.labels={...c.labels,[s]:a.label});const l=(new Date).toISOString();return c.firstEdited||(c.firstEdited=l),c.lastEdited=l,d.analysis=c,d.state=He(d),t.pages[r]=d,t.updated=l,t}buildCache(t){return function(t){const r={totals:{total:0,answered:0,correct:0},pages:{}};for(const[n,s]of Object.entries(t.pages)){const t=O(0,s);r.pages[n]=t,r.totals.total+=t.total,r.totals.answered+=t.answered,r.totals.correct+=t.correct}return r}(t)}async getStudentsByRelease(t){try{return await this.adapter.getStudentsByRelease(t)}catch(r){throw a("Failed to get students by release",r),r}}async refreshCacheOnLogin(t){try{const r=await this.updateStudentRecord(t,t=>t);K(Z,this.buildCache(r)),o(`Cache built from IndexedDB for ${t.serviceId}`)}catch{o("Failed to load from IndexedDB, initializing empty cache"),K(Z,{totals:{total:0,answered:0,correct:0},pages:{}})}}async clearAll(){try{await this.adapter.clearAll(),o("Cleared all data from IndexedDB")}catch(t){throw a("Failed to clear all data",t),t}}}let Ve=null,Qe=null;function We(t){if(Ve&&!t)return Ve;if(Ve&&t&&Qe!==t)return d(`Storage service already initialized with dbName="${Qe}", ignoring new dbName="${t}"`),Ve;if(!Ve){if(!t)throw new Error("FATAL: dbName is required for first getStorageService() call");Ve=new StorageService(t),Qe=t}return Ve}function Ke(t,r,n){const s=new CustomEvent(t,{detail:r,bubbles:n?.bubbles??!0,composed:n?.composed??!0,cancelable:n?.cancelable??!1});return document.dispatchEvent(s)}function Je(t,r,n,s){const o=new CustomEvent(r,{detail:n,bubbles:!0,composed:!0,cancelable:!1});return t.dispatchEvent(o)}async function Ye(t,r,n){const s=We();let o;try{o=await s.updateStudentRecord(t,r)}catch(c){return d("Failed to save student record to IndexedDB",c),n.onSavedDom?.(),null}K(Z,s.buildCache(o)),n.onSavedDom?.();const a=Ke;for(const d of n.events(o))a(d.name,d.detail);return o}const Ze="qd-sr-only",Ge="qd-live-region";let Xe=0;function et(t,r){return t.id||(Xe++,t.id=`${r}-${Xe}`),t.id}function tt(t,r,n,s,d=!1){const{debouncer:c,pageId:l,parsed:u}=r;if(!c||!l)return;u.questions[n]&&c.debounce(`save-answer-${n}`,()=>{!async function(t,r,n,s,d=!1){const{pageId:c,parsed:l,inputs:u}=r;if(!c||!u)return;const h=l.questions[n];if(!h)return;const p=W(Y);if(!p)return void a("No active session found");const g=function(t,r){if(!r||""===r.trim())return!1;const n=r.trim();if("mcq"===t.kind)return n===t.correctAnswer;{const r=parseFloat(n),s=parseFloat(t.correctAnswer);if(isNaN(r)||isNaN(s))return!1;const o=t.tolerance??0;return Math.abs(r-s)<=o}}(h,s),m={answer:s.trim(),success:g,timestamp:(new Date).toISOString()},f=We(),b=l.questions.length;await Ye(p,t=>f.updateRecordWithAnswer(t,c,n,m,b,{commit:d}),{onSavedDom:()=>{const r=t.querySelector(`tbody tr:nth-child(${n+1})`),s=r?.querySelector("td:nth-child(2)");s&&rt(s,g),function(t){let r=document.getElementById(Ge);r||(r=document.createElement("div"),r.id=Ge,r.className=Ze,r.setAttribute("role","status"),r.setAttribute("aria-live","polite"),r.setAttribute("aria-atomic","true"),document.body.appendChild(r)),r.textContent="",r.textContent=t}(`Question ${n+1}: ${g?"correct":"incorrect"}`)},events:t=>{const r=t.pages[c];return[{name:"qd:answer-saved",detail:{pageId:c,answer:m}},...r?[{name:"qd:state-changed",detail:{pageId:c,state:r.state}}]:[]]}}),o(`Answer saved for question ${n+1} on page ${c}: ${g?"correct":"incorrect"}`)}(t,r,n,s,d)},200)}function rt(t,r){F(t,"qd-answer-correct","qd-answer-incorrect"),B(t,r?"qd-answer-correct":"qd-answer-incorrect");let n=t.querySelector(".qd-answer-feedback");n||(n=document.createElement("span"),n.className="qd-answer-feedback",t.appendChild(n)),n.replaceChildren();const s=document.createElement("span");s.setAttribute("aria-hidden","true"),s.textContent=r?"✓ Correct":"✗ Incorrect";const o=document.createElement("span");o.className=Ze,o.textContent=r?"Correct":"Incorrect",n.append(s,o);const a=t.querySelector("select, input");a&&a.setAttribute("aria-describedby",et(n,"qd-feedback"))}function nt(t,r,n){let s=t.querySelector(".qd-input-error");s||(s=document.createElement("span"),s.className="qd-input-error",s.setAttribute("role","alert"),r.insertAdjacentElement("afterend",s)),s.textContent=n,r.setAttribute("aria-invalid","true"),r.setAttribute("aria-errormessage",et(s,"qd-input-error"))}function st(t,r){t.querySelector(".qd-input-error")?.remove(),r.removeAttribute("aria-invalid"),r.removeAttribute("aria-errormessage")}function ot(t,r,n){const s={};return t&&""!==t.trim()||(s.name="Name required"),r?/^[a-zA-Z0-9]{2,10}$/.test(r)||(s.serviceId="Service ID must be 2-10 alphanumeric characters"):s.serviceId="Service ID required",n?/^\d{4}$/.test(n)||(s.pin="PIN must be exactly 4 digits"):s.pin="PIN required",s}function it(t){return/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)}const at="Enter a number, for example 1500";function dt(t){return function(t,r="display"){if(null==t)return console.warn("Invalid date provided to formatTimestamp:",t),"Invalid Date";const n="string"==typeof t?new Date(t):t;return isNaN(n.getTime())?(console.warn("Invalid date provided to formatTimestamp:",t),"Invalid Date"):"csv"===r?function(t){return t.toISOString()}(n):function(t){return`${t.toLocaleDateString("en-US",{month:"short"})} ${t.getDate()} ${t.getHours().toString().padStart(2,"0")}:${t.getMinutes().toString().padStart(2,"0")}`}(n)}(t,"display")}
/**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const ct=globalThis,lt=ct.ShadowRoot&&(void 0===ct.ShadyCSS||ct.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ut=Symbol(),ht=new WeakMap;let pt=class{constructor(t,r,n){if(this._$cssResult$=!0,n!==ut)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=r}get styleSheet(){let t=this.o;const r=this.t;if(lt&&void 0===t){const n=void 0!==r&&1===r.length;n&&(t=ht.get(r)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&ht.set(r,t))}return t}toString(){return this.cssText}};const gt=(t,...r)=>{const n=1===t.length?t[0]:r.reduce((r,n,s)=>r+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+t[s+1],t[0]);return new pt(n,t,ut)},mt=lt?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let r="";for(const n of t.cssRules)r+=n.cssText;return(t=>new pt("string"==typeof t?t:t+"",void 0,ut))(r)})(t):t,{is:ft,defineProperty:bt,getOwnPropertyDescriptor:vt,getOwnPropertyNames:yt,getOwnPropertySymbols:wt,getPrototypeOf:qt}=Object,xt=globalThis,St=xt.trustedTypes,$t=St?St.emptyScript:"",kt=xt.reactiveElementPolyfillSupport,Et=(t,r)=>t,It={toAttribute(t,r){switch(r){case Boolean:t=t?$t:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,r){let n=t;switch(r){case Boolean:n=null!==t;break;case Number:n=null===t?null:Number(t);break;case Object:case Array:try{n=JSON.parse(t)}catch(s){n=null}}return n}},Ct=(t,r)=>!ft(t,r),At={attribute:!0,type:String,converter:It,reflect:!1,useDefault:!1,hasChanged:Ct};
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */Symbol.metadata??=Symbol("metadata"),xt.litPropertyMetadata??=new WeakMap;let Pt=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,r=At){if(r.state&&(r.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((r=Object.create(r)).wrapped=!0),this.elementProperties.set(t,r),!r.noAccessor){const n=Symbol(),s=this.getPropertyDescriptor(t,n,r);void 0!==s&&bt(this.prototype,t,s)}}static getPropertyDescriptor(t,r,n){const{get:s,set:o}=vt(this.prototype,t)??{get(){return this[r]},set(t){this[r]=t}};return{get:s,set(r){const a=s?.call(this);o?.call(this,r),this.requestUpdate(t,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??At}static _$Ei(){if(this.hasOwnProperty(Et("elementProperties")))return;const t=qt(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Et("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Et("properties"))){const t=this.properties,r=[...yt(t),...wt(t)];for(const n of r)this.createProperty(n,t[n])}const t=this[Symbol.metadata];if(null!==t){const r=litPropertyMetadata.get(t);if(void 0!==r)for(const[t,n]of r)this.elementProperties.set(t,n)}this._$Eh=new Map;for(const[r,n]of this.elementProperties){const t=this._$Eu(r,n);void 0!==t&&this._$Eh.set(t,r)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const r=[];if(Array.isArray(t)){const n=new Set(t.flat(1/0).reverse());for(const t of n)r.unshift(mt(t))}else void 0!==t&&r.push(mt(t));return r}static _$Eu(t,r){const n=r.attribute;return!1===n?void 0:"string"==typeof n?n:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,r=this.constructor.elementProperties;for(const n of r.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,r)=>{if(lt)t.adoptedStyleSheets=r.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const n of r){const r=document.createElement("style"),s=ct.litNonce;void 0!==s&&r.setAttribute("nonce",s),r.textContent=n.cssText,t.appendChild(r)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,r,n){this._$AK(t,n)}_$ET(t,r){const n=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,n);if(void 0!==s&&!0===n.reflect){const o=(void 0!==n.converter?.toAttribute?n.converter:It).toAttribute(r,n.type);this._$Em=t,null==o?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,r){const n=this.constructor,s=n._$Eh.get(t);if(void 0!==s&&this._$Em!==s){const t=n.getPropertyOptions(s),o="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:It;this._$Em=s;const a=o.fromAttribute(r,t.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,r,n){if(void 0!==t){const s=this.constructor,o=this[t];if(n??=s.getPropertyOptions(t),!((n.hasChanged??Ct)(o,r)||n.useDefault&&n.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(s._$Eu(t,n))))return;this.C(t,r,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,r,{useDefault:n,reflect:s,wrapped:o},a){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??r??this[t]),!0!==o||void 0!==a)||(this._$AL.has(t)||(this.hasUpdated||n||(r=void 0),this._$AL.set(t,r)),!0===s&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(r){Promise.reject(r)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,r]of this._$Ep)this[t]=r;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[r,n]of t){const{wrapped:t}=n,s=this[r];!0!==t||this._$AL.has(r)||void 0===s||this.C(r,void 0,n,s)}}let t=!1;const r=this._$AL;try{t=this.shouldUpdate(r),t?(this.willUpdate(r),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(r)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(r)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};Pt.elementStyles=[],Pt.shadowRootOptions={mode:"open"},Pt[Et("elementProperties")]=new Map,Pt[Et("finalized")]=new Map,kt?.({ReactiveElement:Pt}),(xt.reactiveElementVersions??=[]).push("2.1.1");
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const Tt=globalThis,Lt=Tt.trustedTypes,Ot=Lt?Lt.createPolicy("lit-html",{createHTML:t=>t}):void 0,Dt="$lit$",Nt=`lit$${Math.random().toFixed(9).slice(2)}$`,_t="?"+Nt,zt=`<${_t}>`,Rt=document,Mt=()=>Rt.createComment(""),jt=t=>null===t||"object"!=typeof t&&"function"!=typeof t,Ut=Array.isArray,Bt="[ \t\n\f\r]",Ht=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ft=/-->/g,Vt=/>/g,Qt=RegExp(`>|${Bt}(?:([^\\s"'>=/]+)(${Bt}*=${Bt}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),Wt=/'/g,Kt=/"/g,Jt=/^(?:script|style|textarea|title)$/i,Yt=(tr=1,(t,...r)=>({_$litType$:tr,strings:t,values:r})),Zt=Symbol.for("lit-noChange"),Gt=Symbol.for("lit-nothing"),Xt=new WeakMap,er=Rt.createTreeWalker(Rt,129);var tr;function rr(t,r){if(!Ut(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==Ot?Ot.createHTML(r):r}class N{constructor({strings:t,_$litType$:r},n){let s;this.parts=[];let o=0,a=0;const d=t.length-1,c=this.parts,[l,u]=((t,r)=>{const n=t.length-1,s=[];let o,a=2===r?"<svg>":3===r?"<math>":"",d=Ht;for(let c=0;c<n;c++){const r=t[c];let n,l,u=-1,h=0;for(;h<r.length&&(d.lastIndex=h,l=d.exec(r),null!==l);)h=d.lastIndex,d===Ht?"!--"===l[1]?d=Ft:void 0!==l[1]?d=Vt:void 0!==l[2]?(Jt.test(l[2])&&(o=RegExp("</"+l[2],"g")),d=Qt):void 0!==l[3]&&(d=Qt):d===Qt?">"===l[0]?(d=o??Ht,u=-1):void 0===l[1]?u=-2:(u=d.lastIndex-l[2].length,n=l[1],d=void 0===l[3]?Qt:'"'===l[3]?Kt:Wt):d===Kt||d===Wt?d=Qt:d===Ft||d===Vt?d=Ht:(d=Qt,o=void 0);const p=d===Qt&&t[c+1].startsWith("/>")?" ":"";a+=d===Ht?r+zt:u>=0?(s.push(n),r.slice(0,u)+Dt+r.slice(u)+Nt+p):r+Nt+(-2===u?c:p)}return[rr(t,a+(t[n]||"<?>")+(2===r?"</svg>":3===r?"</math>":"")),s]})(t,r);if(this.el=N.createElement(l,n),er.currentNode=this.el.content,2===r||3===r){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(s=er.nextNode())&&c.length<d;){if(1===s.nodeType){if(s.hasAttributes())for(const t of s.getAttributeNames())if(t.endsWith(Dt)){const r=u[a++],n=s.getAttribute(t).split(Nt),d=/([.?@])?(.*)/.exec(r);c.push({type:1,index:o,name:d[2],strings:n,ctor:"."===d[1]?H:"?"===d[1]?I:"@"===d[1]?L:k}),s.removeAttribute(t)}else t.startsWith(Nt)&&(c.push({type:6,index:o}),s.removeAttribute(t));if(Jt.test(s.tagName)){const t=s.textContent.split(Nt),r=t.length-1;if(r>0){s.textContent=Lt?Lt.emptyScript:"";for(let n=0;n<r;n++)s.append(t[n],Mt()),er.nextNode(),c.push({type:2,index:++o});s.append(t[r],Mt())}}}else if(8===s.nodeType)if(s.data===_t)c.push({type:2,index:o});else{let t=-1;for(;-1!==(t=s.data.indexOf(Nt,t+1));)c.push({type:7,index:o}),t+=Nt.length-1}o++}}static createElement(t,r){const n=Rt.createElement("template");return n.innerHTML=t,n}}function nr(t,r,n=t,s){if(r===Zt)return r;let o=void 0!==s?n._$Co?.[s]:n._$Cl;const a=jt(r)?void 0:r._$litDirective$;return o?.constructor!==a&&(o?._$AO?.(!1),void 0===a?o=void 0:(o=new a(t),o._$AT(t,n,s)),void 0!==s?(n._$Co??=[])[s]=o:n._$Cl=o),void 0!==o&&(r=nr(t,o._$AS(t,r.values),o,s)),r}class M{constructor(t,r){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=r}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:r},parts:n}=this._$AD,s=(t?.creationScope??Rt).importNode(r,!0);er.currentNode=s;let o=er.nextNode(),a=0,d=0,c=n[0];for(;void 0!==c;){if(a===c.index){let r;2===c.type?r=new R(o,o.nextSibling,this,t):1===c.type?r=new c.ctor(o,c.name,c.strings,this,t):6===c.type&&(r=new z(o,this,t)),this._$AV.push(r),c=n[++d]}a!==c?.index&&(o=er.nextNode(),a++)}return er.currentNode=Rt,s}p(t){let r=0;for(const n of this._$AV)void 0!==n&&(void 0!==n.strings?(n._$AI(t,n,r),r+=n.strings.length-2):n._$AI(t[r])),r++}}class R{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,r,n,s){this.type=2,this._$AH=Gt,this._$AN=void 0,this._$AA=t,this._$AB=r,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const r=this._$AM;return void 0!==r&&11===t?.nodeType&&(t=r.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,r=this){t=nr(this,t,r),jt(t)?t===Gt||null==t||""===t?(this._$AH!==Gt&&this._$AR(),this._$AH=Gt):t!==this._$AH&&t!==Zt&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>Ut(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==Gt&&jt(this._$AH)?this._$AA.nextSibling.data=t:this.T(Rt.createTextNode(t)),this._$AH=t}$(t){const{values:r,_$litType$:n}=t,s="number"==typeof n?this._$AC(t):(void 0===n.el&&(n.el=N.createElement(rr(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(r);else{const t=new M(s,this),n=t.u(this.options);t.p(r),this.T(n),this._$AH=t}}_$AC(t){let r=Xt.get(t.strings);return void 0===r&&Xt.set(t.strings,r=new N(t)),r}k(t){Ut(this._$AH)||(this._$AH=[],this._$AR());const r=this._$AH;let n,s=0;for(const o of t)s===r.length?r.push(n=new R(this.O(Mt()),this.O(Mt()),this,this.options)):n=r[s],n._$AI(o),s++;s<r.length&&(this._$AR(n&&n._$AB.nextSibling,s),r.length=s)}_$AR(t=this._$AA.nextSibling,r){for(this._$AP?.(!1,!0,r);t!==this._$AB;){const r=t.nextSibling;t.remove(),t=r}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class k{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,r,n,s,o){this.type=1,this._$AH=Gt,this._$AN=void 0,this.element=t,this.name=r,this._$AM=s,this.options=o,n.length>2||""!==n[0]||""!==n[1]?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=Gt}_$AI(t,r=this,n,s){const o=this.strings;let a=!1;if(void 0===o)t=nr(this,t,r,0),a=!jt(t)||t!==this._$AH&&t!==Zt,a&&(this._$AH=t);else{const s=t;let d,c;for(t=o[0],d=0;d<o.length-1;d++)c=nr(this,s[n+d],r,d),c===Zt&&(c=this._$AH[d]),a||=!jt(c)||c!==this._$AH[d],c===Gt?t=Gt:t!==Gt&&(t+=(c??"")+o[d+1]),this._$AH[d]=c}a&&!s&&this.j(t)}j(t){t===Gt?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class H extends k{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===Gt?void 0:t}}class I extends k{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==Gt)}}class L extends k{constructor(t,r,n,s,o){super(t,r,n,s,o),this.type=5}_$AI(t,r=this){if((t=nr(this,t,r,0)??Gt)===Zt)return;const n=this._$AH,s=t===Gt&&n!==Gt||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,o=t!==Gt&&(n===Gt||s);s&&this.element.removeEventListener(this.name,this,n),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class z{constructor(t,r,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=r,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){nr(this,t)}}const sr=Tt.litHtmlPolyfillSupport;sr?.(N,R),(Tt.litHtmlVersions??=[]).push("3.3.1");const or=(t,r,n)=>{const s=n?.renderBefore??r;let o=s._$litPart$;if(void 0===o){const t=n?.renderBefore??null;s._$litPart$=o=new R(r.insertBefore(Mt(),t),t,void 0,n??{})}return o._$AI(t),o},ir=globalThis;
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */let ar=class extends Pt{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const r=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=or(r,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Zt}};ar._$litElement$=!0,ar.finalized=!0,ir.litElementHydrateSupport?.({LitElement:ar});const dr=ir.litElementPolyfillSupport;dr?.({LitElement:ar}),(ir.litElementVersions??=[]).push("4.2.1");
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const cr=t=>(r,n)=>{void 0!==n?n.addInitializer(()=>{customElements.define(t,r)}):customElements.define(t,r)},lr={attribute:!0,type:String,converter:It,reflect:!1,hasChanged:Ct},ur=(t=lr,r,n)=>{const{kind:s,metadata:o}=n;let a=globalThis.litPropertyMetadata.get(o);if(void 0===a&&globalThis.litPropertyMetadata.set(o,a=new Map),"setter"===s&&((t=Object.create(t)).wrapped=!0),a.set(n.name,t),"accessor"===s){const{name:s}=n;return{set(n){const o=r.get.call(this);r.set.call(this,n),this.requestUpdate(s,o,t)},init(r){return void 0!==r&&this.C(s,void 0,t,r),r}}}if("setter"===s){const{name:s}=n;return function(n){const o=this[s];r.call(this,n),this.requestUpdate(s,o,t)}}throw Error("Unsupported decorator location: "+s)};
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */function hr(t){return(r,n)=>"object"==typeof n?ur(t,r,n):((t,r,n)=>{const s=r.hasOwnProperty(n);return r.constructor.createProperty(n,t),s?Object.getOwnPropertyDescriptor(r,n):void 0})(t,r,n)}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */function pr(t){return hr({...t,state:!0,attribute:!1})}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
function gr(t,r){return(r,n,s)=>((t,r,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&"object"!=typeof r&&Object.defineProperty(t,r,n),n))(r,n,{get(){return(r=>r.renderRoot?.querySelector(t)??null)(this)}})}var mr=Object.defineProperty,fr=Object.getOwnPropertyDescriptor,br=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?fr(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&mr(r,n,a),a};let vr=class extends ar{constructor(){super(...arguments),this.answers=[]}render(){return this.answers.map(t=>Yt`<div class="qd-student-answer ${t.cssClass}">
          <span class="qd-student-name">${t.name} (${t.maskedServiceId})</span>:
          <span class="qd-student-answer-text">${t.answer}</span>
          <span class="qd-timestamp">${t.formattedTimestamp}</span>
        </div>`)}};async function yr(t,r){const{pageId:n,parsed:s}=r;if(!n)return;const d=W(Y);if(!d)return;const c=We();try{const r=await c.getStudentsByRelease(d.release);if(0===r.length)return o("No student data available for this release"),void alert("No student data available for this release. Students need to log in and answer questions first.");const a=t.querySelector("tbody");if(!a)return;const l=Array.from(a.querySelectorAll("tr"));s.questions.forEach((t,s)=>{const o=l[s];if(!o)return;const a=Array.from(o.querySelectorAll("td"))[1];if(!a)return;const d=a.querySelector(".qd-student-answers");d&&d.remove();const c=function(t,r,n){const s=[];for(const o of t){const t=o.pages[r];if(!t||!t.answers)continue;const a=t.answers[n];a&&s.push({name:o.name,maskedServiceId:o.serviceId.slice(-4),answer:a.answer,success:a.success,formattedTimestamp:dt(a.timestamp),cssClass:a.success?"qd-correct":"qd-incorrect"})}return s}(r,n,s);if(c.length>0){const t=document.createElement("qd-student-answers");t.classList.add("qd-student-answers"),t.answers=c,a.appendChild(t)}}),o(`Displayed student answers for ${r.length} students on page ${n}`)}catch(l){a("Failed to load student answers",l)}}function wr(t){t.querySelectorAll(".qd-student-answers").forEach(t=>t.remove()),o("Hid student answers from quiz table")}vr.styles=gt`
    :host {
      display: block;
      margin-top: 12px;
      padding: 8px;
      background: var(--qd-color-surface-alt, #f8f9fa);
      border-radius: 4px;
      border: 1px solid var(--qd-color-border-subtle, #dee2e6);
    }

    .qd-student-answer {
      font-size: 12px;
      padding: 4px 0;
      line-height: 1.4;
    }

    .qd-student-answer.qd-correct {
      color: var(--qd-color-success-strong, #28a745);
    }

    .qd-student-answer.qd-incorrect {
      color: var(--qd-color-danger-strong, #dc3545);
    }

    .qd-student-name {
      font-weight: 600;
    }

    .qd-student-answer-text {
      margin: 0 4px;
    }

    .qd-timestamp {
      color: var(--qd-color-neutral, #6c757d);
      font-size: 11px;
      margin-left: 8px;
    }
  `,br([hr({attribute:!1})],vr.prototype,"answers",2),vr=br([cr("qd-student-answers")],vr);const qr=new WeakMap;function xr(t,r){const n=qr.get(t);let s;if(n){if(n.interactive||!r.interactive)return o("Quiz table already enhanced, skipping"),!0;o("Upgrading quiz table from non-interactive to interactive mode"),s=n.parsed}else{const r=A();if(function(t,r){return!C(r)&&Array.from(t.querySelectorAll("tbody td")).some(t=>E(t.textContent??""))}(t,r))return a("Quiz table has encoded answers but #qd-answer-key is missing or invalid; table not enhanced"),!1;s=T(t,r),s.errors&&s.errors.length>0&&a("Quiz table has validation errors:",s.errors)}const d={parsed:s,interactive:r.interactive,pageId:r.pageId};if(r.interactive){if(!r.pageId)return a("Interactive mode requires pageId option"),!1;o(`Preparing interactive enhancement for pageId: ${r.pageId}`),d.debouncer=new Debouncer,d.inputs=[]}if(qr.set(t,d),r.interactive){const r=function(t,r){const{parsed:n,pageId:s,debouncer:d}=r;if(!s||!d)return a("Interactive mode requires pageId and debouncer"),!1;(function(t){const r=t.querySelectorAll("thead th, thead td");r[1]&&F(r[1],"qd-hidden"),t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td");r[1]&&F(r[1],"qd-hidden")})})(t),function(t){const r=t.querySelectorAll("thead th, thead td")[1];r&&(be.has(t)||be.set(t,r.textContent??""),r.textContent="Your answer")}(t),ye(t,!1),fe(t);if(!W(Y))return a("No active session found"),!1;let c=W(Z);c?o(`Cache loaded: ${c.totals.total} total questions, ${Object.keys(c.pages).length} pages`):(o("No cache found, creating empty cache"),c={totals:{total:0,answered:0,correct:0},pages:{}});const l=n.questions.length;c=function(t,r,n){const s=t.pages[r];if(s&&s.total>=n)return t;const o=n-(s?.total||0),a={state:s?.state||"unstarted",total:n,answered:s?.answered||0,correct:s?.correct||0,last:s?.last,answers:s?.answers,analysis:s?.analysis};return{totals:{total:t.totals.total+o,answered:t.totals.answered,correct:t.totals.correct},pages:{...t.pages,[r]:a}}}(c,s,l),K(Z,c);const u=c?.pages[s],h=u?.answers||[];o(`Page ${s}: ${h.length} existing answers, state: ${u?.state||"none"}`);const p=t.querySelector("tbody");if(!p)return a("Quiz table has no tbody element"),!1;const g=Array.from(p.querySelectorAll("tr")),m=[];n.questions.forEach((n,s)=>{const a=g[s];if(!a)return;const d=Array.from(a.querySelectorAll("td"));if(3!==d.length)return;const c=d[0],l=d[1];if(!c||!l)return;const u=h[s];u&&u.answer&&o(`Q${s+1}: Pre-filling with "${u.answer}" (${u.success?"correct":"incorrect"})`);const p=we(n,u);m.push(p),p.setAttribute("aria-labelledby",et(c,"qd-question")),F(l,"qd-answer-correct","qd-answer-incorrect"),l.textContent="",l.appendChild(p),u&&rt(l,u.success),p instanceof HTMLSelectElement?p.addEventListener("change",()=>{tt(t,r,s,p.value,!0)}):(p.inputMode="decimal",p.addEventListener("input",()=>{const n=p.value.trim();!function(t){return/[^0-9+\-.\s]/.test(t)}(n)?(st(l,p),(""===n||it(n))&&tt(t,r,s,p.value)):nt(l,p,at)}),p.addEventListener("blur",()=>{const t=p.value.trim();""===t||it(t)||nt(l,p,at)}),p.addEventListener("change",()=>{it(p.value.trim())&&tt(t,r,s,p.value,!0)}))}),r.inputs=m;const f=()=>{yr(t,r)},b=()=>{wr(t)};document.addEventListener("qd:instructor-show-answers",f),document.addEventListener("qd:instructor-hide-answers",b);const v=pe(),y="true"===sessionStorage.getItem(Q);v&&y&&yr(t,r);const w=()=>{if(t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td")[1];if(!r)return;!function(t){F(t,"qd-answer-correct","qd-answer-incorrect"),t.querySelector(".qd-answer-feedback")?.remove(),t.querySelector("select, input")?.removeAttribute("aria-describedby")}(r);const n=r.querySelector("select, input");n&&st(r,n)}),r.inputs)for(const t of r.inputs)t instanceof HTMLSelectElement?t.selectedIndex=0:t instanceof HTMLInputElement&&(t.value="");wr(t)},q=()=>{w(),ye(t,!0),o("Cleared student UI state from quiz table on logout")},x=()=>{w(),ye(t,!1),o("Reset quiz table UI on login")};return document.addEventListener("qd:logout",q),document.addEventListener("qd:login",x),r.cleanupInstructorListeners=()=>{document.removeEventListener("qd:instructor-show-answers",f),document.removeEventListener("qd:instructor-hide-answers",b),document.removeEventListener("qd:logout",q),document.removeEventListener("qd:login",x)},B(t,"qd-quiz-interactive"),o(`Quiz table enhanced in interactive mode for page ${s}`),!0}(t,d);return r?o(`Interactive enhancement succeeded for table with ${s.questions.length} questions`):a("Interactive enhancement failed"),r}return function(t){return function(t){const r=t.querySelector("colgroup");r&&r.remove()}(t),me(t),fe(t),ye(t,!0),B(t,"qd-quiz-non-interactive"),o("Quiz table enhanced in non-interactive mode"),!0}(t)}function Sr(t){return qr.get(t)}function $r(t,r=16){let n=5381;for(let o=0;o<t.length;o++){n=(n<<5)+n+t.charCodeAt(o),n&=n}const s=Math.abs(n).toString(16).padStart(8,"0");return s.repeat(Math.ceil(r/s.length)).substring(0,r)}function kr(t){return t.classList.contains("interactive")}function Er(t){const r=[];t.querySelector("tbody")||r.push("Analysis table must have a tbody element");const n=D(t);0===n.length&&r.push("Analysis table must have at least one row");const s=function(t){const r=D(t),n=r[0],s=n?_(n).length:0,o=t.className||"qd-analysis";return $r(`${r.length}x${s}:${o}`,16)}(t),o=[];return n.forEach((t,r)=>{_(t).forEach((t,n)=>{if(kr(t)){const s=j(t),a=function(t,r,n){return`R${t}C${r}#f:${$r(n.replace(/\s+/g," ").trim(),8)}`}(r,n,s);o.push({row:r,col:n,key:a})}})}),{element:t,tableId:s,editableCells:o,errors:r.length>0?r:void 0}}function Ir(t,r,n){const{debouncer:s,pageId:d}=t;if(!s||!d)return;const c=j(r),l=function(t){const r=t.getAttribute("aria-labelledby"),n=r?document.getElementById(r)?.textContent:void 0,s=n?.replace(/\s+/g," ").trim().replace(/:$/,"").trim();return s||void 0}(r);s.debounce(`save-cell-${n}`,()=>{!async function(t,r,n,s){const{pageId:d,parsed:c}=t;if(!d)return;const l=W(Y);if(!l)return void a("No active session found");const u=We();await Ye(l,t=>u.updateRecordWithAnalysis(t,d,c.tableId,r,n,{totalCells:c.editableCells.length,label:s}),{events:()=>[{name:"qd:analysis-saved",detail:{pageId:d,tableId:c.tableId,cellKey:r,content:n}}]}),o(`Analysis cell saved for ${r} on page ${d}`)}(t,n,c,l)},500)}var Cr=Object.defineProperty,Ar=Object.getOwnPropertyDescriptor,Pr=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Ar(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Cr(r,n,a),a};let Tr=class extends ar{constructor(){super(...arguments),this.entries=[]}render(){return 0===this.entries.length?(this.setAttribute("data-empty",""),Yt`<div class="qd-no-entries">(No entries yet)</div>`):(this.removeAttribute("data-empty"),(t=this.entries,[...t].sort((t,r)=>{const n=new Date(t.timestamp).getTime();return new Date(r.timestamp).getTime()-n})).map(t=>{const r=t.serviceId.slice(-4),n=dt(t.timestamp);return Yt`<div class="qd-entry">
        <span class="qd-entry-name">${t.name} (${r}) • ${n}: </span>
        <span class="qd-entry-content">${t.content}</span>
      </div>`}));var t}};async function Lr(t,r){const n=r.pageId||function(){const t=document.body.dataset.pageId;if(t)return t;const r=window.location.pathname,n=(r.split("/").pop()||"").replace(".html","");return n||void 0}();if(!n)return void d("Cannot show student entries: page ID not found");const s=W(Y);if(!s)return void d("Cannot show student entries: no active session");const c=We();let l;try{l=await c.getStudentsByRelease(s.release)}catch(g){return void a("Failed to load students for instructor view:",g)}const u=function(t,r){const n={};return t.forEach(t=>{const s=t.pages[r];if(!s||!s.analysis)return;const{cells:o}=s.analysis,a=s.analysis.lastEdited||t.updated;Object.entries(o).forEach(([r,s])=>{n[r]||(n[r]=[]),n[r].push({serviceId:t.serviceId,name:t.name,content:s,timestamp:a})})}),n}(l,n),{editableCells:h}=r.parsed,p=D(t);h.forEach(({row:t,col:r,key:n})=>{const s=p[t];if(!s)return;const o=_(s)[r];if(!o)return;const a=function(t){const r=document.createElement("qd-student-entries");return r.entries=t,r}(u[n]||[]);a.setAttribute("data-qd-student-entries","true");const d=o.querySelector("[data-qd-student-entries]");d&&d.remove(),o.appendChild(a)}),o(`Displayed student entries for ${h.length} cells`)}function Or(t){t.querySelectorAll("[data-qd-student-entries]").forEach(t=>t.remove()),o("Hidden student entries from analysis table")}Tr.styles=gt`
    :host {
      display: block;
      margin-top: 12px;
      padding-top: 8px;
      border-top: 2px solid var(--qd-color-primary, #3b82f6);
    }

    :host([data-empty]) {
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }

    .qd-no-entries {
      color: var(--qd-color-text-subtle, #9ca3af);
      font-style: italic;
      font-size: 13px;
      padding: 8px 0;
    }

    .qd-entry {
      padding: 8px 0;
      border-bottom: 1px solid var(--qd-color-border-subtle, #e5e7eb);
      font-size: 13px;
      color: var(--qd-color-text, #1f2937);
    }

    .qd-entry-name {
      font-weight: 600;
      color: var(--qd-color-text, #374151);
    }

    .qd-entry-content {
      white-space: pre-wrap;
    }
  `,Pr([hr({attribute:!1})],Tr.prototype,"entries",2),Tr=Pr([cr("qd-student-entries")],Tr);const Dr=new WeakMap;function Nr(t,r){const n=Er(t);n.errors&&n.errors.length>0&&a("Analysis table has validation errors:",n.errors);const s={parsed:n,interactive:r.interactive,pageId:r.pageId};if(r.interactive){if(!r.pageId)return a("Interactive mode requires pageId option"),!1;s.debouncer=new Debouncer,s.cellKeyMap=new Map}return Dr.set(t,s),r.interactive?function(t,r){const{parsed:n,pageId:s,debouncer:d,cellKeyMap:c}=r;if(!s||!d||!c)return a("Interactive mode requires pageId, debouncer, and cellKeyMap"),!1;if(!W(Y))return a("No active session found"),!1;const l=W(Z),u=l?.pages[s],h=u?.analysis,p=h?.cells||{},g=D(t);return n.editableCells.forEach(({row:t,col:n,key:s})=>{const o=g[t];if(!o)return;const d=_(o),l=d[n];if(!l)return;if(!kr(l))return void a(`Cell at R${t}C${n} is no longer editable`);c.set(l,s),p[s]&&(l.textContent=p[s]),l.contentEditable="true",B(l,"qd-editable"),l.setAttribute("role","textbox"),l.setAttribute("aria-multiline","true");const u=function(t,r){for(let n=r-1;n>=0;n--){const r=t[n];if(r&&!kr(r)&&r.textContent?.trim())return r}return}(d,n);u&&l.setAttribute("aria-labelledby",et(u,"qd-analysis-label")),l.addEventListener("input",()=>{Ir(r,l,s)})}),B(t,"qd-analysis-interactive"),o(`Analysis table enhanced in interactive mode for page ${s}`),!0}(t,s):function(t){B(t,"qd-analysis-non-interactive");const r=()=>{const r=Dr.get(t);r&&Lr(t,r)},n=()=>{Or(t)};return document.addEventListener("qd:instructor-show-answers",r),document.addEventListener("qd:instructor-hide-answers",n),o("Analysis table enhanced in non-interactive mode with instructor view support"),!0}(t)}function _r(t,r,n={}){n.addInstructorClass&&t.classList.add("qd-quiz-instructor");t.querySelectorAll("td:nth-child(2), th:nth-child(2)").forEach(t=>{t.classList.remove("qd-hidden")});t.querySelectorAll("tbody td:nth-child(2)").forEach((t,n)=>{const s=r.parsed.questions[n];s&&t instanceof HTMLTableCellElement&&(t.textContent=s.correctAnswer)}),function(t){const r=t.querySelectorAll("thead th, thead td");r[2]&&F(r[2],"qd-hidden"),t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td")[2];if(r){F(r,"qd-hidden");const t=ge.get(r);if(void 0!==t&&(r.innerHTML=t),E(r.textContent??""))try{r.textContent=P(r.textContent??"",A())}catch{}}})}(t),function(t){const r=be.get(t),n=t.querySelectorAll("thead th, thead td")[1];n&&void 0!==r&&(n.textContent=r)}(t),ye(t,!1);const s=()=>{yr(t,r)};document.addEventListener("qd:instructor-show-answers",s),document.addEventListener("qd:instructor-hide-answers",()=>{wr(t)});"true"===sessionStorage.getItem(Q)&&s()}function zr(t){const r=window.location.pathname.split(/[?#]/)[0]??"";return r.substring(r.lastIndexOf("/")+1).replace(/\.html?$/i,"")}function Rr(){const t=zr();if(!t)return void o("No pageId found, skipping table upgrade to interactive mode");if(pe())return void function(t){o("Instructor session detected, tables remain in non-interactive mode with answers visible");const r=document.querySelectorAll("table.qd-quiz");r.forEach(r=>{const n=Sr(r);n&&(n.pageId=t,_r(r,n))})}(t);const r=document.querySelectorAll("table.qd-quiz");r.length>0&&(o(`Upgrading ${r.length} quiz table(s) to interactive mode...`),r.forEach(r=>xr(r,{interactive:!0,pageId:t})));const n=document.querySelectorAll("table.qd-analysis");n.length>0&&(o(`Upgrading ${n.length} analysis table(s) to interactive mode...`),n.forEach(r=>Nr(r,{interactive:!0,pageId:t})))}class EventCoordinator{constructor(){this.listeners=new Map}initialize(){this.registerLoginHandlers(),this.registerLogoutHandlers(),this.registerAnswerHandlers(),this.registerStateHandlers(),this.registerInstructorHandlers(),this.registerDataHandlers(),o("Event coordinator initialized")}registerLoginHandlers(){this.addEventListener("qd:login",t=>{(async()=>{const r=t.detail;if(o(`Login event: ${r.serviceId} (${r.name})`),"INSTRUCTOR"===r.serviceId)return void o("Instructor login - skipping student record handling");const n=W(Y);n?(await We().refreshCacheOnLogin(n),this.dispatchEvent("qd:cache-rebuild",{}),Rr()):o("No session found in storage, skipping cache rebuild")})()})}registerLogoutHandlers(){this.addEventListener("qd:logout",t=>{o(`Logout event: ${t.detail.serviceId}`);document.querySelectorAll("table.qd-quiz").forEach(t=>{!function(t){const r=qr.get(t);r&&(r.interactive=!1,r.pageId=void 0,r.inputs=void 0,r.cleanupInstructorListeners?.(),r.cleanupInstructorListeners=void 0,me(t),fe(t),F(t,"qd-quiz-interactive"),ye(t,!0),o("Quiz table reset to non-interactive mode"))}(t)});document.querySelectorAll("table.qd-analysis").forEach(t=>{!function(t){const r=Dr.get(t);r&&(Or(t),r.interactive&&(t.querySelectorAll(".qd-editable").forEach(t=>{t instanceof HTMLTableCellElement&&(t.contentEditable="false",t.classList.remove("qd-editable"),t.textContent="")}),t.classList.remove("qd-analysis-interactive"),r.debouncer?.cancelAll()),r.interactive=!1,r.pageId=void 0,r.debouncer=void 0,r.cellKeyMap=void 0,o("Reset analysis table to non-interactive mode"))}(t)}),this.dispatchEvent("qd:cache-clear",{})})}registerAnswerHandlers(){this.addEventListener("qd:answer-saved",t=>{const r=t.detail;o(`Answer saved: ${r.pageId} Q${r.questionIndex} = ${r.answer} (${r.success?"correct":"incorrect"})`),this.dispatchEvent("qd:cache-update",{pageId:r.pageId})})}registerStateHandlers(){this.addEventListener("qd:state-changed",t=>{const r=t.detail;o(`State changed: ${r.pageId} → ${r.state}`),this.dispatchEvent("qd:badge-update",{pageId:r.pageId,state:r.state})})}registerInstructorHandlers(){this.addEventListener("qd:instructor-unlock",t=>{o(`Instructor mode unlocked at ${t.detail.unlockTime}`)}),this.addEventListener("qd:instructor-lock",()=>{o("Instructor mode locked")})}registerDataHandlers(){this.addEventListener("qd:data-cleared",t=>{o(`All data cleared at ${t.detail.timestamp}`),this.dispatchEvent("qd:cache-clear",{})})}addEventListener(t,r){document.addEventListener(t,r);const n=this.listeners.get(t)||[];n.push(r),this.listeners.set(t,n)}dispatchEvent(t,r){const n=new CustomEvent(t,{detail:r,bubbles:!0,composed:!0});document.dispatchEvent(n)}cleanup(){for(const[t,r]of this.listeners)for(const n of r)document.removeEventListener(t,n);this.listeners.clear(),o("Event coordinator cleaned up")}}class SessionService{createSession(t,r,n){const s=new Date,a=s.toISOString(),d={serviceId:t,name:r,release:n,loginTime:a,lastActivity:a,expiresAt:new Date(s.getTime()+J).toISOString(),instructorUnlocked:!1};return this.saveSession(d),o(`Session created for ${t} (${r})`),this.emitEvent("qd:login",{serviceId:t,name:r,release:n,loginTime:a}),d}getSession(){try{const t=sessionStorage.getItem(Y);if(!t)return null;const r=JSON.parse(t);return r.serviceId&&r.release&&r.expiresAt?r:(d("Invalid session data, missing required fields"),null)}catch(t){return a("Failed to parse session data",t),null}}updateActivity(){const t=this.getSession();if(!t)return;const r=new Date;t.lastActivity=r.toISOString(),t.expiresAt=new Date(r.getTime()+J).toISOString(),this.saveSession(t)}isExpired(){const t=this.getSession();return!t||function(t,r=new Date){const n=new Date(t);return!!isNaN(n.getTime())||r>=n}(t.expiresAt)}clearSession(){const t=this.getSession();sessionStorage.removeItem(Y),sessionStorage.removeItem(Z),ae=!1,sessionStorage.removeItem(G),sessionStorage.removeItem(Q),t&&(o(`Session cleared for ${t.serviceId}`),this.emitEvent("qd:logout",{serviceId:t.serviceId,timestamp:(new Date).toISOString()}))}unlockInstructor(){const t=this.getSession();t&&(t.instructorUnlocked=!0,t.unlockTime=(new Date).toISOString(),this.saveSession(t),o("Instructor mode unlocked"),this.emitEvent("qd:instructor-unlock",{timestamp:t.unlockTime}))}lockInstructor(){const t=this.getSession();t&&(t.instructorUnlocked=!1,delete t.unlockTime,this.saveSession(t),o("Instructor mode locked"),this.emitEvent("qd:instructor-lock",{timestamp:(new Date).toISOString()}))}isInstructorUnlocked(){const t=this.getSession();return!0===t?.instructorUnlocked}getCache(){try{const t=sessionStorage.getItem(Z);return t?JSON.parse(t):null}catch(t){return a("Failed to parse cache data",t),null}}saveCache(t){try{sessionStorage.setItem(Z,JSON.stringify(t))}catch(r){a("Failed to save cache",r)}}clearCache(){sessionStorage.removeItem(Z)}saveSession(t){try{sessionStorage.setItem(Y,JSON.stringify(t))}catch(r){a("Failed to save session",r)}}emitEvent(t,r){try{const n=new CustomEvent(t,{detail:r,bubbles:!0});document.dispatchEvent(n)}catch(n){a(`Failed to emit event ${t}`,n)}}}class SessionCoordinator{constructor(){this.activityTrackingActive=!1,this.handleLogin=()=>{const t=this.sessionService.getSession();t&&(this.scheduleExpiryCheck(t),this.setupActivityTracking())},this.sessionService=new SessionService}initialize(){const t=this.sessionService.getSession();if(t){if(o(`Existing session loaded for ${t.serviceId}`),this.sessionService.isExpired())return d("Session expired, clearing"),void this.expireSession();this.scheduleExpiryCheck(t),this.setupActivityTracking()}else o("No existing session found");document.addEventListener("qd:login",this.handleLogin)}expireSession(){sessionStorage.setItem(ee,(new Date).toISOString()),document.dispatchEvent(new CustomEvent("qd:session-expired",{bubbles:!0,composed:!0})),this.sessionService.clearSession()}scheduleExpiryCheck(t){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId);const r=(new Date).getTime(),n=new Date(t.expiresAt).getTime()-r;n<=0?this.expireSession():this.expiryTimeoutId=window.setTimeout(()=>{o("Session expired (timeout)"),this.expireSession()},n)}setupActivityTracking(){if(this.activityTrackingActive)return;this.activityTrackingActive=!0;const t=()=>{if(!this.sessionService.getSession())return;this.sessionService.updateActivity();const t=this.sessionService.getSession();t&&this.scheduleExpiryCheck(t)};let r;const n=()=>{void 0!==r&&window.clearTimeout(r),r=window.setTimeout(()=>{t()},5e3)};["click","keydown","scroll","mousemove"].forEach(t=>{document.addEventListener(t,n,{passive:!0})})}cleanup(){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId),document.removeEventListener("qd:login",this.handleLogin)}getSessionService(){return this.sessionService}}const Mr=gt`
    :host {
      display: none; /* Hidden if already logged in */
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    :host([data-show]) {
      display: block;
    }

    .login-container {
      padding: 8px 12px;
      background: var(--qd-color-surface, #fff);
      border: 1px solid var(--qd-color-border, #ddd);
      border-radius: 4px;
      /* Wide enough to keep every control on one row, including the PIN field
         with its "PIN (4 digits)" placeholder. The surrounding header has
         ample horizontal space; this panel was the constraint, not the page. */
      max-width: 560px;
    }

    /*
     * Messages share the title row: the space left of the title is otherwise
     * empty, so a hint, error or lockout notice needs no row of its own and
     * the header does not resize as they come and go (SRD 013 UX-11). An
     * earlier reserved row under the form left an empty band on every page.
     */
    .header-row {
      display: flex;
      align-items: center;
      gap: 8px;
      /* Tall enough for a message, so one appearing does not move the form */
      min-height: 22px;
      margin: 0 0 8px 0;
    }

    .message-slot {
      flex: 1 1 auto;
      min-width: 0;
      text-align: left;
    }

    .title {
      flex: 0 0 auto;
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: var(--qd-color-text, #333);
    }

    .login-form {
      display: flex;
      gap: 6px;
      align-items: flex-start;
      flex-wrap: wrap;
    }

    input {
      padding: 6px 10px;
      border: 1px solid var(--qd-color-border, #ccc);
      border-radius: 4px;
      font-size: 11px;
      width: 110px;
      min-width: 75px;
      max-width: 110px;
    }

    input.pin-input {
      /* Sized to show the "PIN (4 digits)" placeholder in full, so the field
         states its own rule rather than reading as an unexplained box. */
      width: 88px;
      min-width: 88px;
      max-width: 88px;
      text-align: center;
      letter-spacing: 1px;
    }

    input:focus {
      outline: none;
      border-color: var(--qd-color-primary, #0066cc);
      box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.1));
    }

    input:disabled {
      background-color: var(--qd-color-surface-alt, #f5f5f5);
      cursor: not-allowed;
    }

    button {
      padding: 6px 12px;
      border: none;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .login-btn {
      background: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
    }

    .login-btn:hover:not(:disabled) {
      background: var(--qd-color-primary-strong, #0052a3);
    }

    .login-btn:disabled {
      background: var(--qd-color-surface-muted, #ccc);
      cursor: not-allowed;
    }

    .instructor-btn {
      background: var(--qd-color-neutral, #6c757d);
      color: var(--qd-color-on-accent, white);
    }

    .instructor-btn:hover {
      background: var(--qd-color-neutral-strong, #5a6268);
    }

    input[aria-invalid='true'] {
      border-color: var(--qd-color-danger, #d32f2f);
    }

    .hint-message {
      width: 100%;
      /* Padding inside the 100% width, so long messages stay in the panel */
      box-sizing: border-box;
      color: var(--qd-color-text-muted, #555);
      font-size: 11px;
      padding: 4px 8px;
      background: var(--qd-color-surface-alt, #f1f3f4);
      border-radius: 3px;
      border-left: 3px solid var(--qd-color-neutral, #9aa0a6);
    }

    .notice-message {
      color: var(--qd-color-primary-strong, #0b4f8a);
      font-size: 11px;
      margin: 0 0 6px;
      padding: 4px 8px;
      background: var(--qd-color-primary-tint, #e8f1fb);
      border-radius: 3px;
      border-left: 3px solid var(--qd-color-primary, #1d6fb8);
    }

    .error-message {
      width: 100%;
      /* Padding inside the 100% width, so long messages stay in the panel */
      box-sizing: border-box;
      color: var(--qd-color-danger-strong, #d32f2f);
      font-size: 11px;
      padding: 4px 8px;
      background: var(--qd-color-danger-tint, #ffebee);
      border-radius: 3px;
      border-left: 3px solid var(--qd-color-danger, #d32f2f);
    }

    .lockout-message {
      width: 100%;
      /* Padding inside the 100% width, so long messages stay in the panel */
      box-sizing: border-box;
      color: var(--qd-color-warning-strong, #f57c00);
      font-size: 11px;
      margin-top: 3px;
      padding: 4px 8px;
      background: var(--qd-color-warning-tint, #fff3e0);
      border-radius: 3px;
      border-left: 3px solid var(--qd-color-warning, #f57c00);
    }

    /* Responsive */
    @media (max-width: 600px) {
      .login-form {
        flex-direction: column;
      }

      input,
      button {
        width: 100%;
      }
`;function jr(t){return Boolean(t.pinHash&&t.pinHash.length>0)}function Ur(t){return Array.from(t).map(t=>t.toString(16).padStart(2,"0")).join("")}function Br(t){const r=new Uint8Array(new ArrayBuffer(t.length/2));for(let n=0;n<r.length;n++)r[n]=parseInt(t.substring(2*n,2*n+2),16);return r}async function Hr(t,r,n){const s=await crypto.subtle.importKey("raw",(new TextEncoder).encode(t),"PBKDF2",!1,["deriveBits"]),o=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Br(r),iterations:n},s,256);return Ur(new Uint8Array(o))}async function Fr(t,r=ne){const n=Ur(crypto.getRandomValues(new Uint8Array(se)));return{pinHash:await Hr(t,n,r),pinSalt:n,pinIterations:r,pinKdf:"pbkdf2-sha256"}}function Vr(t){return`${X}:${t}`}function Qr(t){const r=Vr(t),n=sessionStorage.getItem(r);if(!n)return null;try{return JSON.parse(n)}catch{return null}}function Wr(t){const r=Qr(t);if(!r||!r.lockoutUntil)return{isLocked:!1,remainingMs:0};const n=new Date(r.lockoutUntil).getTime(),s=Date.now();return n>s?{isLocked:!0,remainingMs:n-s}:(Kr(t),{isLocked:!1,remainingMs:0})}function Kr(t){const r=Qr(t);r&&r.attempts>0&&o(`Cleared ${r.attempts} failed PIN attempts for ${n(t)} on successful login`);const s=Vr(t);sessionStorage.removeItem(s)}function Jr(t){const r=Qr(t);if(!r)return te;return Wr(t).isLocked?0:Math.max(0,te-r.attempts)}class AuthService{async loginStudent(t){const{serviceId:r,name:s,pin:a,release:c,dbName:l}=t,u=Wr(r);if(u.isLocked)return{kind:"lockout",lockoutMs:u.remainingMs};try{const t=Ue(l);await t.init();const u=await t.getStudent(c,r);if(u){if(!jr(u)){const n=await Fr(a);return await t.updateStudent(c,r,t=>function(t,r){return{...t,schema:3,...r,pinCreatedAt:(new Date).toISOString()}}(t??u,n)),{kind:"pin-created",serviceId:r,name:s,release:c}}if(!(await async function(t,r){const n=r.pinHash??"";return!!(n&&"pbkdf2-sha256"===r.pinKdf&&r.pinSalt&&r.pinIterations)&&function(t,r){if(t.length!==r.length)return!1;let n=0;for(let s=0;s<t.length;s++)n|=t.charCodeAt(s)^r.charCodeAt(s);return 0===n}(await Hr(t,r.pinSalt,r.pinIterations),n)}(a,u))){const t=function(t){const r=(new Date).toISOString();let s=Qr(t);if(s||(s={serviceId:t,attempts:0,lockoutUntil:null,lastAttempt:r}),s.attempts+=1,s.lastAttempt=r,s.attempts>=te){const r=new Date(Date.now()+re);s.lockoutUntil=r.toISOString(),d(`PIN lockout triggered for ${n(t)} after ${s.attempts} failed attempts`)}else o(`Failed PIN attempt ${s.attempts}/${te} for ${n(t)}`);const a=Vr(t);return sessionStorage.setItem(a,JSON.stringify(s)),s}(r);if(t.lockoutUntil){return{kind:"lockout",lockoutMs:new Date(t.lockoutUntil).getTime()-Date.now()}}return{kind:"bad-pin",remaining:Jr(r)}}return Kr(r),{kind:"pin-verified",serviceId:r,name:s,release:c}}const h=await Fr(a),p={schema:3,docId:"",release:c,serviceId:r,name:s,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{},...h,pinCreatedAt:(new Date).toISOString()};return await t.saveStudent(p),{kind:"pin-created",serviceId:r,name:s,release:c}}catch(h){return console.error("Student login error:",h),{kind:"error",message:"Login failed. Please try again."}}}async isRegistered(t,r,n){try{const s=Ue(n);await s.init();const o=await s.getStudent(r,t);return!!o&&jr(o)}catch{return null}}}var Yr=Object.getOwnPropertyDescriptor;let Zr=class extends ar{render(){return Yt`
      <span class="info-icon" tabindex="0" role="button" aria-label="Build information">i</span>
      <div class="tooltip" role="tooltip">
        <span class="tooltip-line">BrowserTest, from Deep Blue C Ltd</span>
        <span class="tooltip-line">Version ${"0.2.0"}, build ${"20e98672"}</span>
      </div>
    `}};Zr.styles=gt`
    :host {
      display: inline-block;
      position: relative;
    }

    .info-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--qd-color-neutral, #6c757d);
      color: var(--qd-color-on-accent, white);
      font-size: 10px;
      font-weight: bold;
      font-style: italic;
      font-family: Georgia, serif;
      cursor: help;
      user-select: none;
    }

    .info-icon:hover {
      background: var(--qd-color-neutral-strong, #5a6268);
    }

    .tooltip {
      position: absolute;
      top: 50%;
      right: 100%;
      transform: translateY(-50%);
      margin-right: 8px;
      padding: 8px 12px;
      background: var(--qd-color-text, #333);
      color: var(--qd-color-on-accent, white);
      font-size: 11px;
      font-style: normal;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      border-radius: 4px;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition:
        opacity 0.2s,
        visibility 0.2s;
      z-index: 1000;
      pointer-events: none;
    }

    .tooltip::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 100%;
      transform: translateY(-50%);
      border: 5px solid transparent;
      border-left-color: var(--qd-color-text, #333);
    }

    .info-icon:hover + .tooltip,
    .info-icon:focus + .tooltip {
      opacity: 1;
      visibility: visible;
    }

    .tooltip-line {
      display: block;
      line-height: 1.4;
    }
  `,Zr=((t,r,n,s)=>{for(var o,a=s>1?void 0:s?Yr(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=o(a)||a);return a})([cr("qd-build-info")],Zr);var Gr=Object.defineProperty,Xr=Object.getOwnPropertyDescriptor,en=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Xr(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Gr(r,n,a),a};const tn="__qdModalCurrentRef__";function rn(){return globalThis[tn]??null}function nn(t){globalThis[tn]=t}let sn=class extends ar{constructor(){super(...arguments),this.open=!1,this.closable=!0,this.previouslyFocused=null,this.originalParent=null,this.originalNextSibling=null,this.isInBody=!1,this.handleKeyDown=t=>{"Escape"===t.key&&this.open&&this.closable&&(this.emitCloseEvent(),this.close())},this.handleBackdropClick=()=>{this.closable&&(this.emitCloseEvent(),this.close())},this.handleCloseClick=()=>{this.emitCloseEvent(),this.close()},this.stopPropagation=t=>{t.stopPropagation()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.handleKeyDown)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.handleKeyDown),rn()!==this||this.isInBody||nn(null)}updated(t){t.has("open")&&(this.open?this.handleOpen():this.handleClose())}moveToBody(){this.isInBody||(this.originalParent=this.parentNode,this.originalNextSibling=this.nextSibling,this.isInBody=!0,document.body.appendChild(this))}restorePosition(){this.isInBody&&this.originalParent&&(this.originalNextSibling?this.originalParent.insertBefore(this,this.originalNextSibling):this.originalParent.appendChild(this),this.originalParent=null,this.originalNextSibling=null,this.isInBody=!1)}render(){return Yt`
      <div class="backdrop" @click=${this.handleBackdropClick}>
        <div class="content" role="dialog" aria-modal="true" @click=${this.stopPropagation}>
          <div class="header">
            <span class="header-title"><slot name="header"></slot></span>
            ${this.closable?Yt`<button
                  type="button"
                  class="close-button"
                  @click=${this.handleCloseClick}
                  aria-label="Close"
                  title="Close"
                >
                  ×
                </button>`:""}
          </div>
          <div class="body">
            <slot></slot>
          </div>
        </div>
      </div>
    `}show(){this.open=!0}close(){this.open=!1}handleOpen(){const t=rn();t&&t!==this&&t.close(),nn(this),this.previouslyFocused=document.activeElement,this.moveToBody(),requestAnimationFrame(()=>{this.focusFirstElement()})}handleClose(){rn()===this&&nn(null),this.restorePosition(),this.previouslyFocused instanceof HTMLElement&&this.previouslyFocused.focus()}focusFirstElement(){const t=this.shadowRoot?.querySelector(".content");if(!t)return;const r=this.shadowRoot?.querySelector("slot:not([name])");if(r){const t=r.assignedElements({flatten:!0});for(const r of t){const t=r.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');if(t)return void t.focus();if(r instanceof HTMLElement&&r.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))return void r.focus()}}const n=this.shadowRoot?.querySelector(".close-button");n&&n.focus()}emitCloseEvent(){const t=new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0});this.dispatchEvent(t)}};sn.styles=gt`
    :host {
      display: contents;
    }

    .backdrop {
      display: none;
    }

    :host([open]) .backdrop {
      display: flex;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--qd-color-overlay, rgba(0, 0, 0, 0.5));
      align-items: center;
      justify-content: center;
      z-index: 99999;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      animation: qd-modal-fadeIn 0.15s ease-out;
    }

    @keyframes qd-modal-fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .content {
      background: var(--qd-color-surface, white);
      border-radius: 8px;
      box-shadow: 0 4px 20px var(--qd-color-shadow, rgba(0, 0, 0, 0.3));
      max-width: 90vw;
      max-height: 90vh;
      overflow: auto;
      animation: qd-modal-slideIn 0.15s ease-out;
    }

    @keyframes qd-modal-slideIn {
      from {
        transform: translateY(-20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid var(--qd-color-border-subtle, #eee);
      font-weight: 600;
      font-size: 18px;
    }

    .header ::slotted(*) {
      margin: 0;
    }

    .close-button {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px 8px;
      font-size: 20px;
      color: var(--qd-color-text-muted, #666);
      line-height: 1;
      border-radius: 4px;
      transition:
        background-color 0.2s,
        color 0.2s;
      margin-left: auto;
    }

    .close-button:hover {
      background: var(--qd-color-surface-alt, #f0f0f0);
      color: var(--qd-color-text, #333);
    }

    .close-button:focus {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    .body {
      padding: 20px;
    }
  `,en([hr({type:Boolean,reflect:!0})],sn.prototype,"open",2),en([hr({type:Boolean})],sn.prototype,"closable",2),sn=en([cr("qd-modal")],sn);var on=Object.defineProperty,an=Object.getOwnPropertyDescriptor,dn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?an(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&on(r,n,a),a};let cn=class extends ar{constructor(){super(...arguments),this.open=!1,this.title="Enter Password",this.error="",this.password="",this.handleModalClose=()=>{this.close()},this.handleInput=t=>{const r=t.target;this.password=r.value,this.error&&(this.error="")},this.handleSubmit=t=>{t.preventDefault(),this.password.trim()&&this.dispatchEvent(new CustomEvent("qd:password-submit",{detail:{password:this.password},bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.close()}}show(){this.open=!0,this.password="",this.error=""}close(){this.open=!1,this.password="",this.error="",this.dispatchEvent(new CustomEvent("close",{bubbles:!0,composed:!0}))}updated(t){t.has("open")&&this.open&&(this.password="",this.updateComplete.then(()=>{this.passwordInput?.focus()}))}render(){return Yt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        ${this.open?Yt`
              <form class="password-form" @submit=${this.handleSubmit}>
                <div class="form-field">
                  <label for="password-input">Password</label>
                  <input
                    id="password-input"
                    type="password"
                    placeholder="Password"
                    .value=${this.password}
                    @input=${this.handleInput}
                    required
                    aria-label="Enter your password"
                  />
                </div>

                ${this.error?Yt`<div class="error-message">${this.error}</div>`:""}

                <div class="button-row">
                  <button type="button" @click=${this.handleCancel}>Cancel</button>
                  <button type="submit">Login</button>
                </div>
              </form>
            `:Gt}
      </qd-modal>
    `}};cn.styles=gt`
    :host {
      display: contents;
    }

    .password-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 8px 0;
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

    button[type='submit'] {
      background: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
    }

    button[type='submit']:hover {
      background: var(--qd-color-primary-strong, #0052a3);
    }

    button[type='button'] {
      background: var(--qd-color-surface-muted, #e0e0e0);
      color: var(--qd-color-text, #333);
    }

    button[type='button']:hover {
      background: var(--qd-color-surface-muted, #d0d0d0);
    }
  `,dn([hr({type:Boolean,reflect:!0})],cn.prototype,"open",2),dn([hr({type:String})],cn.prototype,"title",2),dn([hr({type:String})],cn.prototype,"error",2),dn([pr()],cn.prototype,"password",2),dn([gr('input[type="password"]')],cn.prototype,"passwordInput",2),cn=dn([cr("qd-password-modal")],cn);var ln=Object.defineProperty,un=Object.getOwnPropertyDescriptor,hn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?un(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&ln(r,n,a),a};let pn=class extends ar{constructor(){super(...arguments),this.disabled=!1,this.showModal=!1,this.error="",this.rateLimiter=new RateLimiter(te-1),this.open=()=>{this.showModal=!0,this.error=""},this.handleClose=()=>{this.showModal=!1,this.error=""},this.handleSubmit=t=>{this.login(t.detail.password)}}render(){return Yt`
      <button type="button" class="instructor-btn" @click=${this.open} ?disabled=${this.disabled}>
        Instructor
      </button>

      <qd-password-modal
        .open=${this.showModal}
        title="Instructor Login"
        .error=${this.error}
        @qd:password-submit=${this.handleSubmit}
        @close=${this.handleClose}
      ></qd-password-modal>
    `}async login(t){if(oe())if(this.rateLimiter.attempt())try{if(!(await ue(t)))return this.rateLimiter.recordFailure(),void(this.error="Incorrect password");this.rateLimiter.reset();const r=x();(new SessionService).createSession("INSTRUCTOR","Instructor",r||""),this.dispatchEvent(new CustomEvent("qd:login",{detail:{serviceId:"INSTRUCTOR",name:"Instructor",release:r||"",role:"instructor"},bubbles:!0,composed:!0})),this.showModal=!1,this.error=""}catch(r){this.error="Login failed. Please try again.",console.error("Instructor login error:",r)}else this.error=`Too many attempts. Try again in ${this.rateLimiter.getRemainingSeconds()}s`;else this.error="Instructor password not configured"}};pn.styles=gt`
    button {
      padding: 6px 12px;
      border: none;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
      background: var(--qd-color-neutral, #6c757d);
      color: var(--qd-color-on-accent, white);
    }

    button:hover:not(:disabled) {
      background: var(--qd-color-neutral-strong, #5a6268);
    }

    button:disabled {
      cursor: not-allowed;
      opacity: 0.7;
    }
  `,hn([hr({type:Boolean})],pn.prototype,"disabled",2),hn([pr()],pn.prototype,"showModal",2),hn([pr()],pn.prototype,"error",2),pn=hn([cr("qd-instructor-login")],pn);var gn=Object.defineProperty,mn=Object.getOwnPropertyDescriptor,fn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?mn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&gn(r,n,a),a};let bn=class extends ar{constructor(){super(...arguments),this.untilMs=0,this.seconds=0,this.interval=null}disconnectedCallback(){super.disconnectedCallback(),this.clearTimer()}willUpdate(t){if(t.has("untilMs")){const t=this.untilMs-Date.now();this.seconds=t>0?Math.ceil(t/1e3):0}}updated(t){t.has("untilMs")&&this.startTimer()}render(){return this.seconds<=0?Yt``:Yt`<div class="lockout-message" role="alert" aria-live="polite" aria-atomic="true">
      Too many attempts. Try again in ${this.seconds}s
    </div>`}startTimer(){this.clearTimer(),this.seconds<=0||(this.interval=window.setInterval(()=>{this.seconds--,this.seconds<=0&&(this.clearTimer(),this.dispatchEvent(new CustomEvent("qd:lockout-expired",{bubbles:!0,composed:!0})))},1e3))}clearTimer(){this.interval&&(clearInterval(this.interval),this.interval=null)}};bn.styles=gt`
    .lockout-message {
      width: 100%;
      /* Padding inside the 100% width, so the banner stays in the title row */
      box-sizing: border-box;
      color: var(--qd-color-warning-strong, #f57c00);
      font-size: 11px;
      padding: 4px 8px;
      background: var(--qd-color-warning-tint, #fff3e0);
      border-radius: 3px;
      border-left: 3px solid var(--qd-color-warning, #f57c00);
    }
  `,fn([hr({type:Number})],bn.prototype,"untilMs",2),fn([pr()],bn.prototype,"seconds",2),bn=fn([cr("qd-lockout-banner")],bn);var vn=Object.defineProperty,yn=Object.getOwnPropertyDescriptor,wn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?yn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&vn(r,n,a),a};let qn=class extends ar{constructor(){super(...arguments),this.panelType="login",this.handleClick=()=>{this.dispatchEvent(new CustomEvent("qd:help-open",{detail:{panelType:this.panelType},bubbles:!0,composed:!0}))}}render(){return Yt`
      <button class="help-icon" @click=${this.handleClick} aria-label="Help" title="Help">?</button>
    `}};qn.styles=gt`
    :host {
      display: inline-block;
    }

    .help-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
      font-size: 12px;
      font-weight: bold;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      cursor: pointer;
      border: none;
      padding: 0;
      transition: background 0.15s ease;
    }

    .help-icon:hover {
      background: var(--qd-color-primary-strong, #0052a3);
    }

    .help-icon:focus {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    .help-icon:active {
      background: var(--qd-color-primary-strong, #004080);
    }
  `,wn([hr({type:String})],qn.prototype,"panelType",2),qn=wn([cr("qd-help-trigger")],qn);var xn=Object.defineProperty,Sn=Object.getOwnPropertyDescriptor,$n=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Sn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&xn(r,n,a),a};let kn=class extends ar{constructor(){super(...arguments),this.portalElement=null,this.previouslyFocused=null,this.open=!1,this.title="Help",this.content="",this._isOpen=!1,this.handleKeyDown=t=>{"Escape"===t.key&&this._isOpen&&this.close()},this.handleBackdropClick=()=>{this.close()},this.handleCloseClick=()=>{this.close()},this.stopPropagation=t=>{t.stopPropagation()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.handleKeyDown),this.ensureStyles()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.handleKeyDown),this.removePortal()}updated(t){t.has("open")&&(this.open&&!this._isOpen?this.handleOpen():!this.open&&this._isOpen&&this.handleClose())}ensureStyles(){kn.styleElement||(kn.styleElement=document.createElement("style"),kn.styleElement.textContent="\n.qd-help-backdrop{position:fixed;top:0;left:0;right:0;bottom:0;background:var(--qd-color-overlay, rgba(0,0,0,.5));display:flex;align-items:center;justify-content:center;z-index:99999;font-family:var(--qd-font-family, system-ui, -apple-system, sans-serif)}\n.qd-help-content{background:var(--qd-color-surface, #fff);border-radius:8px;box-shadow:0 4px 20px var(--qd-color-shadow, rgba(0,0,0,.3));max-width:450px;max-height:80vh;overflow:auto}\n.qd-help-header{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--qd-color-border-subtle, #eee)}\n.qd-help-title{font-weight:600;font-size:18px;color:var(--qd-color-text, #333);margin:0}\n.qd-help-close{background:none;border:none;font-size:24px;color:var(--qd-color-text-muted, #666);cursor:pointer;padding:0;line-height:1;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:4px}\n.qd-help-close:hover{background:var(--qd-color-surface-alt, #f0f0f0);color:var(--qd-color-text, #333)}\n.qd-help-close:focus{outline:2px solid var(--qd-color-primary, #0066cc);outline-offset:2px}\n.qd-help-body{padding:20px;line-height:1.6;color:var(--qd-color-text, #444)}\n.qd-help-body h3{margin-top:0;margin-bottom:12px;color:var(--qd-color-text, #333);font-size:16px}\n.qd-help-body p{margin:0 0 12px 0}\n.qd-help-body p:last-child{margin-bottom:0}\n.qd-help-body strong{color:var(--qd-color-text, #333)}",document.head.appendChild(kn.styleElement))}createPortal(){this.removePortal(),this.portalElement=document.createElement("div"),this.portalElement.className="qd-help-backdrop",this.portalElement.addEventListener("click",this.handleBackdropClick);const t=document.createElement("div");t.className="qd-help-content",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-labelledby","qd-help-title"),t.addEventListener("click",this.stopPropagation);const r=document.createElement("div");r.className="qd-help-header";const n=document.createElement("h2");n.className="qd-help-title",n.id="qd-help-title",n.textContent=this.title;const s=document.createElement("button");s.className="qd-help-close",s.setAttribute("aria-label","Close"),s.innerHTML="×",s.addEventListener("click",this.handleCloseClick),r.appendChild(n),r.appendChild(s);const o=document.createElement("div");o.className="qd-help-body",o.innerHTML=this.content,t.appendChild(r),t.appendChild(o),this.portalElement.appendChild(t),document.body.appendChild(this.portalElement),requestAnimationFrame(()=>{s.focus()})}removePortal(){this.portalElement&&(this.portalElement.remove(),this.portalElement=null)}handleOpen(){this._isOpen=!0,this.previouslyFocused=document.activeElement,this.createPortal()}handleClose(){this._isOpen=!1,this.removePortal(),this.previouslyFocused instanceof HTMLElement&&this.previouslyFocused.focus()}close(){this.open=!1,this.dispatchEvent(new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0}))}render(){return Gt}};kn.styleElement=null,$n([hr({type:Boolean,reflect:!0})],kn.prototype,"open",2),$n([hr({type:String})],kn.prototype,"title",2),$n([hr({type:String})],kn.prototype,"content",2),$n([pr()],kn.prototype,"_isOpen",2),kn=$n([cr("qd-help-popup")],kn);const En={login:{title:"Login Help",body:'<p>Enter <strong>Name</strong> and <strong>Service ID</strong> to log in.  Provide a new <strong>4-digit PIN</strong> if this is your first visit to this release of this document, otherwise use the PIN you previously created. Your instructor is able to reset PINs.  See the <b>Feedback</b> page for more support.</p><p> <strong>Instructors:</strong> click "Instructor" for instructor login page (password accompanies distribution).</p>'},status:{title:"Student View",body:'<p>Page badges in the contents:<ul><li><strong style="color:var(--qd-color-success-strong, #2e7d32)">Green</strong>: every question on the page answered correctly</li><li><strong style="color:var(--qd-color-warning-strong, #b26a00)">Amber</strong>: started, with some questions unanswered or incorrect</li><li><strong style="color:var(--qd-color-danger-strong, #c62828)">Red</strong>: not started</li></ul></p><p>On a quiz page, each answer shows <strong>✓ Correct</strong> or <strong>✗ Incorrect</strong>. You can change an answer at any time.</p><p>The <b>Test progress</b> panel counts the questions you have answered and how many are correct.</p>'},instructor:{title:"Instructor Tools",body:"<p><ul><li><strong>Show current answers</strong>: Toggle for display of student answers for the current page.</li><li><strong>View All Scores</strong>: View table scores for all students.</li><li><strong>Reset PIN</strong>: Reset student PINs.</li><li><strong>Export CSV</strong>: CSV download of all scores/answers.</li><li><strong>Save backup</strong>: Save every student record to a file. Clearing browser data deletes the class, so save one after each session and keep it safe.</li><li><strong>Restore backup</strong>: Load a saved backup into this browser. Newer work already in the browser is kept.</li><li><strong>Erase All Data</strong>: Clear all stored student data.</li></ul></p>"}};function In(t){return En[t]}var Cn=Object.defineProperty,An=Object.getOwnPropertyDescriptor,Pn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?An(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Cn(r,n,a),a};let Tn=class extends ar{constructor(){super(...arguments),this.title="Sonar Quiz System",this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.isRegistered=null,this.pendingPin="",this.helpOpen=!1,this.sessionNotice="",this.authService=new AuthService,this.handleLoginEvent=()=>{this.sessionNotice="",this.updateVisibility()},this.handleLogoutEvent=()=>{this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.helpOpen=!1,this.isRegistered=null,this.pendingPin="",this.takeSessionExpiredNotice(),this.updateVisibility()},this.handleLockoutExpired=()=>{this.lockoutUntil=0},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.takeSessionExpiredNotice(),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:login",this.handleLoginEvent)}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.registrationTimer),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:login",this.handleLoginEvent)}takeSessionExpiredNotice(){if(null===sessionStorage.getItem(ee))return;sessionStorage.removeItem(ee);const t=Math.round(10);this.sessionNotice=`Your session ended after ${t} minutes without activity. Log in again to continue.`}firstUpdated(){this.setAttribute("data-ready","")}updateVisibility(){this.toggleAttribute("data-show",!he()&&!pe())}isLockedOut(){return this.lockoutUntil>Date.now()}render(){return Yt`
      <div class="login-container">
        <div class="header-row">
          <div class="message-slot">
            ${this.errorMessage?Yt`<div class="error-message" role="alert">${this.errorMessage}</div>`:this.validationHint?Yt`<div class="hint-message" role="status">${this.validationHint}</div>`:""}
            <qd-lockout-banner
              .untilMs=${this.lockoutUntil}
              @qd:lockout-expired=${this.handleLockoutExpired}
            ></qd-lockout-banner>
          </div>
          <div class="title">
            ${this.title}
            <qd-build-info></qd-build-info>
            <qd-help-trigger
              panelType="login"
              @qd:help-open=${this.handleHelpOpen}
            ></qd-help-trigger>
          </div>
        </div>

        ${this.sessionNotice?Yt`<div class="notice-message" role="status">${this.sessionNotice}</div>`:""}
        <form class="login-form" @submit=${t=>this.handleStudentLogin(t)}>
          <input
            type="text"
            name="name"
            placeholder="Name (J Smith)"
            aria-label="Name"
            aria-invalid=${this.fieldErrors.name?"true":"false"}
            .value=${this.name}
            @input=${t=>this.handleNameInput(t)}
            @blur=${()=>this.touch("name")}
            ?disabled=${this.isSubmitting}
            required
          />
          <input
            type="text"
            name="serviceId"
            placeholder="Service ID (30012345)"
            aria-label="Service ID"
            aria-invalid=${this.fieldErrors.serviceId?"true":"false"}
            .value=${this.serviceId}
            @input=${t=>this.handleServiceIdInput(t)}
            @blur=${()=>this.touch("serviceId")}
            ?disabled=${this.isSubmitting}
            pattern="[A-Za-z0-9]{2,10}"
            title="2-10 alphanumeric characters"
            required
          />
          <input
            type="password"
            name="pin"
            class="pin-input"
            placeholder=${this.pendingPin?"Re-enter PIN":"PIN (4 digits)"}
            inputmode="numeric"
            pattern="[0-9]*"
            maxlength="4"
            autocomplete="off"
            aria-label="Enter your 4-digit PIN"
            aria-invalid=${this.fieldErrors.pin?"true":"false"}
            .value=${this.pin}
            @input=${t=>this.handlePinInput(t)}
            @blur=${()=>this.touch("pin")}
            ?disabled=${this.isSubmitting||this.isLockedOut()}
            required
          />
          <button
            type="submit"
            class="login-btn"
            ?disabled=${this.isSubmitting||!this.isValid()||this.isLockedOut()}
          >
            ${this.submitLabel}
          </button>
          <qd-instructor-login ?disabled=${this.isSubmitting}></qd-instructor-login>
        </form>
      </div>
      <qd-help-popup
        .open=${this.helpOpen}
        .title=${In("login").title}
        .content=${In("login").body}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `}handleNameInput(t){this.name=t.target.value,this.errorMessage="",this.touch("name")}handleServiceIdInput(t){this.serviceId=t.target.value,this.errorMessage="",this.touch("serviceId"),this.pendingPin="",this.scheduleRegistrationCheck()}scheduleRegistrationCheck(){window.clearTimeout(this.registrationTimer),this.isRegistered=null;const t=this.serviceId.trim();/^[a-zA-Z0-9]{2,10}$/.test(t)&&(this.registrationTimer=window.setTimeout(()=>{this.checkRegistration(t)},300))}async checkRegistration(t){let r=null;try{const n=x();r=n?await this.authService.isRegistered(t,n,q()):null}catch{r=null}t===this.serviceId.trim()&&(this.isRegistered=r)}get submitLabel(){return this.pendingPin?"Confirm":!1===this.isRegistered?"Create":"Login"}handlePinInput(t){this.pin=t.target.value.replace(/\D/g,""),this.errorMessage="",this.touch("pin")}touch(t){this.touched.has(t)||(this.touched=new Set([...this.touched,t]))}get fieldErrors(){const t=ot(this.name,this.serviceId,this.pin),r={};for(const n of this.touched)t[n]&&(r[n]=t[n]);return r}isValid(){return 0===function(t,r,n){const s=[];t&&""!==t.trim()||s.push("Name required"),r?/^[a-zA-Z0-9]{2,10}$/.test(r)||s.push("Service ID must be 2-10 alphanumeric characters"):s.push("Service ID required");n?/^\d{4}$/.test(n)||s.push("PIN must be exactly 4 digits"):s.push("PIN required");return s}(this.name,this.serviceId,this.pin).length}get validationHint(){return this.pendingPin?"Re-enter your PIN to confirm":this.name||this.serviceId||this.pin?Object.values(ot(this.name,this.serviceId,this.pin)).join(" · "):""}async handleStudentLogin(t){if(t.preventDefault(),!this.isValid())return this.touched=new Set(["name","serviceId","pin"]),void(this.errorMessage="Please enter name, service ID, and 4-digit PIN");if(null!==this.isRegistered||this.pendingPin||await this.checkRegistration(this.serviceId.trim()),this.pendingPin){if(this.pin!==this.pendingPin)return this.pendingPin="",this.pin="",void(this.errorMessage="PINs did not match. Please enter your PIN again.");this.pendingPin=""}else if(!1===this.isRegistered)return this.pendingPin=this.pin,this.pin="",void(this.errorMessage="");this.isSubmitting=!0,this.errorMessage="";const r=x();if(!r)return this.errorMessage="Release not found (missing publication title element)",void(this.isSubmitting=!1);const n=this.serviceId.trim(),s=this.name.trim(),o=q(),a=this.pin,d=await this.authService.loginStudent({serviceId:n,name:s,pin:a,release:r,dbName:o});this.applyLoginResult(d)}applyLoginResult(t){switch(t.kind){case"pin-created":this.dispatchPinEvent("qd:pin-created",t.serviceId),this.completeLogin(t.serviceId,t.name,t.release);break;case"pin-verified":this.dispatchPinEvent("qd:pin-verified",t.serviceId),this.completeLogin(t.serviceId,t.name,t.release);break;case"lockout":this.lockoutUntil=Date.now()+t.lockoutMs,this.errorMessage="",this.isSubmitting=!1;break;case"bad-pin":this.errorMessage=`Incorrect PIN. ${t.remaining} attempt${1!==t.remaining?"s":""} remaining`,this.pin="",this.isSubmitting=!1;break;case"error":this.errorMessage=t.message,this.isSubmitting=!1}}dispatchPinEvent(t,r){this.dispatchEvent(new CustomEvent(t,{detail:{serviceId:r,timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}completeLogin(t,r,n){(new SessionService).createSession(t,r,n);const s={serviceId:t,name:r,release:n,role:"student"};this.dispatchEvent(new CustomEvent("qd:login",{detail:s,bubbles:!0,composed:!0})),this.pin="",this.isSubmitting=!1,this.updateVisibility()}};Tn.styles=Mr,Pn([hr({type:String})],Tn.prototype,"title",2),Pn([pr()],Tn.prototype,"name",2),Pn([pr()],Tn.prototype,"serviceId",2),Pn([pr()],Tn.prototype,"errorMessage",2),Pn([pr()],Tn.prototype,"isSubmitting",2),Pn([pr()],Tn.prototype,"pin",2),Pn([pr()],Tn.prototype,"lockoutUntil",2),Pn([pr()],Tn.prototype,"touched",2),Pn([pr()],Tn.prototype,"isRegistered",2),Pn([pr()],Tn.prototype,"pendingPin",2),Pn([pr()],Tn.prototype,"helpOpen",2),Pn([pr()],Tn.prototype,"sessionNotice",2),Tn=Pn([cr("qd-login")],Tn);var Ln=Object.defineProperty,On=Object.getOwnPropertyDescriptor,Dn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?On(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Ln(r,n,a),a};let Nn=class extends ar{constructor(){super(...arguments),this.answered=0,this.correct=0,this.questionTotal=void 0,this.statusColor="red",this.name="",this.serviceId="",this.helpOpen=!1,this.handleStateChanged=()=>{this.loadCache()},this.handleLogin=()=>{this.updateVisibility(),this.loadCache()},this.handleCacheRebuild=()=>{this.loadCache()},this.handleLogoutEvent=()=>{this.updateVisibility()},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.loadCache(),document.addEventListener("qd:state-changed",this.handleStateChanged),document.addEventListener("qd:login",this.handleLogin),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:cache-rebuild",this.handleCacheRebuild)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:state-changed",this.handleStateChanged),document.removeEventListener("qd:login",this.handleLogin),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:cache-rebuild",this.handleCacheRebuild)}render(){const t=this.serviceId.slice(-4);return Yt`
      <div class="status-panel">
        <div class="top-row">
          <span class="user-info">
            <span class="user-label">Test progress:</span>
            ${this.name} **${t}
          </span>
          <qd-help-trigger
            panelType="status"
            @qd:help-open=${this.handleHelpOpen}
          ></qd-help-trigger>
          <button class="logout-button" @click=${()=>this.handleLogout()}>Logout</button>
          <qd-build-info></qd-build-info>
        </div>
        <div class="bottom-row">
          <div class="status-indicator ${this.statusColor}"></div>
          <div class="progress-text">
            ${r=this.answered,n=this.correct,s=this.questionTotal,`${void 0!==s?`${r} of ${s} answered`:`${r} answered`} · ${n} correct`}
          </div>
        </div>
      </div>
      <qd-help-popup
        .open=${this.helpOpen}
        .title=${In("status").title}
        .content=${In("status").body}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `;var r,n,s}loadCache(){const t=W(Y);t?(this.name=t.name||"",this.serviceId=t.serviceId||""):(this.name="",this.serviceId=""),this.questionTotal=v();const r=W(Z);var n,s,o;this.answered=r?.totals.answered??0,this.correct=r?.totals.correct??0,this.statusColor=(n=this.answered,s=this.correct,o=this.questionTotal,0===n?"red":void 0!==o&&s>=o?"green":"amber")}updateVisibility(){this.toggleAttribute("data-show",he()&&!pe())}handleLogout(){const t=W(Y);(new SessionService).clearSession();const r=new CustomEvent("qd:logout",{detail:{serviceId:t?.serviceId||"unknown"},bubbles:!0,composed:!0});this.dispatchEvent(r)}};Nn.styles=gt`
    :host {
      display: none; /* Hidden by default, shown when logged in */
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    :host([data-show]) {
      display: block;
    }

    .status-panel {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 6px 12px;
      background: var(--qd-color-surface, #fff);
      border: 1px solid var(--qd-color-border, #ddd);
      border-radius: 4px;
    }

    .top-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .bottom-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .user-info {
      font-size: 13px;
      color: var(--qd-color-text, #333);
      white-space: nowrap;
    }

    .user-label {
      font-weight: 500;
      color: var(--qd-color-text-muted, #555);
    }

    .status-indicator {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .status-indicator.red {
      background: var(--qd-color-danger, #d32f2f);
    }

    .status-indicator.amber {
      background: var(--qd-color-warning, #ff9800);
    }

    .status-indicator.green {
      background: var(--qd-color-success, #4caf50);
    }

    .progress-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--qd-color-text-muted, #555);
      white-space: nowrap;
    }

    .progress-text {
      font-size: 13px;
      color: var(--qd-color-text, #333);
      white-space: nowrap;
    }

    .logout-button {
      padding: 5px 10px;
      background: var(--qd-color-danger, #d32f2f);
      color: var(--qd-color-on-accent, white);
      border: none;
      border-radius: 3px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
      white-space: nowrap;
    }

    .logout-button:hover {
      background: var(--qd-color-danger, #b71c1c);
    }
  `,Dn([pr()],Nn.prototype,"answered",2),Dn([pr()],Nn.prototype,"correct",2),Dn([pr()],Nn.prototype,"questionTotal",2),Dn([pr()],Nn.prototype,"statusColor",2),Dn([pr()],Nn.prototype,"name",2),Dn([pr()],Nn.prototype,"serviceId",2),Dn([pr()],Nn.prototype,"helpOpen",2),Nn=Dn([cr("qd-status")],Nn);const _n=gt`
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
`;var zn=Object.defineProperty,Rn=Object.getOwnPropertyDescriptor,Mn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Rn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&zn(r,n,a),a};let jn=class extends ar{constructor(){super(...arguments),this.password="",this.error="",this.remainingSeconds=0,this.rateLimiter=new RateLimiter(te-1),this.handlePasswordInput=t=>{const r=t.target;this.password=r.value,this.error=""},this.handleSubmit=async t=>{t.preventDefault();if(!this.rateLimiter.attempt())return this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.startCountdown(),void(this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`);try{if(!oe())throw new Error("Instructor password hash not configured");await ue(this.password)?(this.rateLimiter.reset(),this.password="",this.error="",Je(this,"qd:instructor-unlock",{})):(this.rateLimiter.recordFailure(),this.error="Invalid password",this.password="")}catch{this.error="Authentication failed",this.password=""}}}disconnectedCallback(){super.disconnectedCallback(),this.countdownInterval&&window.clearInterval(this.countdownInterval)}startCountdown(){this.countdownInterval&&window.clearInterval(this.countdownInterval),this.countdownInterval=window.setInterval(()=>{this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),0===this.remainingSeconds?(this.countdownInterval&&(window.clearInterval(this.countdownInterval),this.countdownInterval=void 0),this.error=""):this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`},1e3)}render(){const t=this.remainingSeconds>0;return Yt`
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
              ?disabled=${t}
              autocomplete="current-password"
              required
            />
          </div>

          ${this.error?Yt`<div class="error" role="alert" aria-live="polite">${this.error}</div>`:""}

          <button type="submit" class="primary" ?disabled=${t||!this.password}>
            ${t?`Locked (${this.remainingSeconds}s)`:"Unlock"}
          </button>
        </form>
      </div>
    `}};jn.styles=_n,Mn([pr()],jn.prototype,"password",2),Mn([pr()],jn.prototype,"error",2),Mn([pr()],jn.prototype,"remainingSeconds",2),jn=Mn([cr("qd-instructor-unlock")],jn);var Un=Object.defineProperty,Bn=Object.getOwnPropertyDescriptor,Hn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Bn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Un(r,n,a),a};let Fn=class extends ar{constructor(){super(...arguments),this.open=!1,this.students=[],this.handleModalClose=()=>{this.open=!1,this.dispatchEvent(new CustomEvent("close"))}}render(){return Yt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">Student Scores</span>
        <style>
          .scores-content {
            min-width: 500px;
            max-width: 800px;
          }
          .scores-content .empty-message {
            color: var(--qd-color-text-muted, #666);
            padding: 20px;
            text-align: center;
          }
          .scores-content table {
            width: 100%;
            border-collapse: collapse;
          }
          .scores-content thead th {
            padding: 6px 8px;
            text-align: left;
            border-bottom: 1px solid var(--qd-color-border, #ddd);
            background: var(--qd-color-surface-alt, #f5f5f5);
            font-weight: 600;
            font-size: 12px;
          }
          .scores-content .student-row td {
            padding: 4px 8px;
            border-bottom: 1px solid var(--qd-color-border-subtle, #eee);
            vertical-align: middle;
            font-size: 12px;
          }
          .scores-content .student-row:nth-child(even) {
            background: var(--qd-color-surface-alt, #e8e8e8);
          }
          .scores-content .student-row:hover {
            background: var(--qd-color-surface-alt, #f0f0f0);
          }
          .scores-content .score-perfect {
            color: var(--qd-color-success-strong, #28a745);
            font-weight: 500;
          }
          .scores-content .score-zero {
            color: var(--qd-color-danger-strong, #dc3545);
          }
          .scores-content .answers-cell {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }
          .scores-content .page-row {
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .scores-content .page-name {
            font-weight: 500;
            font-size: 10px;
            color: var(--qd-color-text-muted, #555);
            min-width: 80px;
          }
          .scores-content .page-answers {
            display: flex;
            flex-wrap: wrap;
            gap: 3px;
          }
          .scores-content .answer-badge {
            display: inline-block;
            padding: 1px 4px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: 500;
          }
          .scores-content .answer-badge.correct {
            background: var(--qd-color-success-tint, #d4edda);
            color: var(--qd-color-success-strong, #155724);
            border: 1px solid var(--qd-color-success-tint, #c3e6cb);
          }
          .scores-content .answer-badge.incorrect {
            background: var(--qd-color-danger-tint, #f8d7da);
            color: var(--qd-color-danger-strong, #721c24);
            border: 1px solid var(--qd-color-danger-tint, #f5c6cb);
          }
          .scores-content .analysis-badge {
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 11px;
            background: var(--qd-color-primary-tint, #e8eaf6);
            color: var(--qd-color-primary-strong, #283593);
          }

          .scores-content .no-answers {
            color: var(--qd-color-text-subtle, #999);
            font-style: italic;
            font-size: 11px;
          }
        </style>
        <div class="scores-content">
          ${0===this.students.length?Yt`<p class="empty-message">No student data available.</p>`:this.renderScoresTable()}
        </div>
      </qd-modal>
    `}renderScoresTable(){const t=[...this.students].sort((t,r)=>t.name.localeCompare(r.name));return Yt`
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Service ID</th>
            <th>Answered</th>
            <th>Correct</th>
            <th>Right first time</th>
            <th>Answers</th>
          </tr>
        </thead>
        <tbody>
          ${t.map(t=>this.renderStudentRow(t))}
        </tbody>
      </table>
    `}renderStudentRow(t){const r=this.calculateSummary(t),n=Object.entries(t.pages);return Yt`
      <tr class="student-row">
        <td>${r.name}</td>
        <td>${r.serviceId}</td>
        <td>${this.answeredText(r.attempted)}</td>
        <td class=${this.getScoreClass(r)}>
          ${r.attempted>0?`${r.correct} (${r.percentage}% of answered)`:"0"}
        </td>
        <td>${this.firstTimeText(t)}</td>
        <td>
          ${0===n.length?Yt`<span class="no-answers">—</span>`:Yt`
                <div class="answers-cell">
                  ${n.map(([t,r])=>Yt`
                      <div class="page-row">
                        <span class="page-name">${t}</span>
                        <div class="page-answers">
                          ${r.analysis?Yt`<span class="analysis-badge"
                                >${this.analysisSummary(r.analysis)}</span
                              >`:""}
                          ${r.answers.map((t,r)=>t&&""!==t.answer.trim()?Yt`
                                  <span
                                    class="answer-badge ${t?.success?"correct":"incorrect"}"
                                  >
                                    Q${r+1}:
                                    ${t?.answer??"—"}${t?.attempts&&t.attempts>1?` (${t.attempts} tries)`:""}
                                  </span>
                                `:"")}
                        </div>
                      </div>
                    `)}
                </div>
              `}
        </td>
      </tr>
    `}analysisSummary(t){const r=Be(t);return void 0!==t.totalCells?`Analysis: ${r} of ${t.totalCells} cells`:`Analysis: ${r} cell${1===r?"":"s"}`}answeredText(t){const r=v();return void 0!==r?`${t} of ${r}`:String(t)}firstTimeText(t){const{tracked:r,correctFirstTime:n,untracked:s}=function(t){let r=0,n=0,s=0;for(const o of Object.values(t.pages))for(const t of o.answers??[])t&&""!==t.answer.trim()&&(void 0===t.firstSuccess?s++:(r++,t.firstSuccess&&n++));return{tracked:r,correctFirstTime:n,untracked:s}}(t);if(0===r)return"–";const o=`${n} of ${r}`;return s>0?`${o} (${s} older answer${1===s?"":"s"} –)`:o}getScoreClass(t){return 0===t.attempted?"":100===t.percentage?"score-perfect":0===t.percentage?"score-zero":""}calculateSummary(t){const r=t.attempted>0?Math.round(t.correct/t.attempted*100):0;return{serviceId:t.serviceId,name:t.name,attempted:t.attempted,correct:t.correct,percentage:r}}show(){this.open=!0}close(){this.open=!1}};Fn.styles=gt`
    :host {
      display: contents;
    }
  `,Hn([hr({type:Boolean,reflect:!0})],Fn.prototype,"open",2),Hn([hr({type:Array})],Fn.prototype,"students",2),Fn=Hn([cr("qd-scores-modal")],Fn);var Vn=Object.defineProperty,Qn=Object.getOwnPropertyDescriptor,Wn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Qn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Vn(r,n,a),a};let Kn=class extends ar{constructor(){super(...arguments),this.students=[],this.showModal=!1,this.handleClose=()=>{this.dispatchEvent(new CustomEvent("close"))}}render(){return Yt`
      <qd-scores-modal
        .open=${this.showModal}
        .students=${this.students}
        @close=${this.handleClose}
      ></qd-scores-modal>
    `}};Kn.styles=_n,Wn([hr({type:Array})],Kn.prototype,"students",2),Wn([hr({type:Boolean})],Kn.prototype,"showModal",2),Kn=Wn([cr("qd-instructor-scores")],Kn);var Jn=Object.defineProperty,Yn=Object.getOwnPropertyDescriptor,Zn=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Yn(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Jn(r,n,a),a};let Gn=class extends ar{constructor(){super(...arguments),this.students=[],this.handleExport=()=>{const t=this.generateCSV(),r=new Blob([t],{type:"text/csv;charset=utf-8;"}),n=URL.createObjectURL(r),s=document.createElement("a");s.href=n;const o=(new Date).toISOString().replace(/[:.]/g,"-").slice(0,19);s.download=`quiz-data-${o}.csv`,document.body.appendChild(s),s.click(),document.body.removeChild(s),URL.revokeObjectURL(n)}}escapeCSVField(t){let r=String(t);return/^[=+\-@\t\r]/.test(r)&&(r=`'${r}`),r.includes(",")||r.includes('"')||r.includes("\n")?`"${r.replace(/"/g,'""')}"`:r}generateCSV(){const t=[];t.push("Service ID,Name,Release,Page ID,Question Index,Answer,Success,Timestamp,Kind,Attempts,First Attempt Correct");for(const r of this.students){const n=[r.serviceId,r.name,r.release];for(const[s,o]of Object.entries(r.pages)){(o.answers||[]).forEach((r,o)=>{r&&""!==r.answer.trim()&&t.push(this.csvRow([...n,s,o,r.answer,r.success,r.timestamp,"quiz",r.attempts??"",r.firstSuccess??""]))});const r=o.analysis;if(r)for(const[o,a]of Object.entries(r.cells))""!==a.trim()&&t.push(this.csvRow([...n,s,r.labels?.[o]??o,a,"",r.lastEdited??"","analysis","",""]))}}return t.join("\n")}csvRow(t){return t.map(t=>this.escapeCSVField(t)).join(",")}render(){const t=this.students.length>0&&this.students.some(t=>t.attempted>0||Object.values(t.pages).some(t=>Be(t.analysis)>0)),r=t?`Export ${this.students.length} student${1===this.students.length?"":"s"} to CSV`:this.students.length>0?"No answers to export (students have not answered any questions)":"No data to export";return Yt`
      <button
        @click=${this.handleExport}
        ?disabled=${!t}
        class="primary compact"
        title=${r}
      >
        Export CSV
      </button>
    `}};Gn.styles=_n,Zn([hr({type:Array})],Gn.prototype,"students",2),Gn=Zn([cr("qd-instructor-export")],Gn);const Xn="browsertest-backup";function es(t){return"object"==typeof t&&null!==t&&!Array.isArray(t)}function ts(t,r){let n;try{n=JSON.parse(t)}catch{return{ok:!1,error:"This is not a BrowserTest backup file."}}if(!es(n)||n.format!==Xn||!Array.isArray(n.students))return{ok:!1,error:"This is not a BrowserTest backup file."};if(1!==n.version)return{ok:!1,error:"This backup was made by a different version of BrowserTest and cannot be read."};if(n.release!==r)return{ok:!1,error:`This backup is for "${String(n.release)}", not "${r}".`};const s=n.students,o=s.findIndex(t=>!function(t,r){return es(t)&&"string"==typeof t.serviceId&&""!==t.serviceId&&"string"==typeof t.name&&t.release===r&&"number"==typeof t.schema&&"string"==typeof t.updated&&es(t.pages)}(t,r));return-1!==o?{ok:!1,error:`Student ${o+1} in the backup is damaged. Nothing was restored.`}:{ok:!0,backup:{format:Xn,version:1,release:r,savedAt:"string"==typeof n.savedAt?n.savedAt:"",students:s}}}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const rs=2;class i{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,r,n){this._$Ct=t,this._$AM=r,this._$Ci=n}_$AS(t,r){return this.update(t,r)}update(t,r){return this.render(...r)}}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */class e extends i{constructor(t){if(super(t),this.it=Gt,t.type!==rs)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===Gt||null==t)return this._t=void 0,this.it=t;if(t===Zt)return t;if("string"!=typeof t)throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;const r=[t];return r.raw=r,this._t={_$litType$:this.constructor.resultType,strings:r,values:[]}}}e.directiveName="unsafeHTML",e.resultType=1;const ns=(t=>(...r)=>({_$litDirective$:t,values:r}))(e);var ss=Object.defineProperty,os=Object.getOwnPropertyDescriptor,is=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?os(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&ss(r,n,a),a};const as="padding: 8px 0;",ds="font-size: 14px; color: var(--qd-color-text, #333); line-height: 1.5; margin-bottom: 16px;",cs="display: block; font-size: 13px; color: var(--qd-color-text, #333); margin: 0 0 4px;",ls="width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; font-size: 14px; margin-bottom: 16px;",us="display: flex; gap: 8px; justify-content: flex-end;",hs="padding: 8px 16px; border: none; border-radius: 4px; font-size: 13px; font-weight: 500; cursor: pointer;",ps="background: var(--qd-color-surface-muted, #e0e0e0); color: var(--qd-color-text, #333);",gs="background: var(--qd-color-primary, #0066cc); color: var(--qd-color-on-accent, white);",ms="background: var(--qd-color-danger, #d32f2f); color: var(--qd-color-on-accent, white);",fs="background: var(--qd-color-surface-muted, #ccc); color: var(--qd-color-on-accent, white); cursor: not-allowed;";let bs=class extends ar{constructor(){super(...arguments),this.open=!1,this.title="Confirm",this.message="",this.confirmText="Confirm",this.cancelText="Cancel",this.destructive=!1,this.requirePassword=!1,this.password="",this.handleModalClose=()=>{this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))},this.handleConfirm=()=>{if(this.requirePassword&&!this.password)return;const t=this.password;this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:confirm",{detail:this.requirePassword?{password:t}:void 0,bubbles:!0,composed:!0}))},this.handlePasswordInput=t=>{this.password=t.target.value},this.handleCancel=()=>{this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))}}show(){this.open=!0}close(){this.open=!1}get confirmBlocked(){return this.requirePassword&&!this.password}render(){return Yt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        <div class="confirm-content" style=${as}>
          <div class="message" style=${ds}>${ns(this.message)}</div>

          ${this.requirePassword?Yt`<label
                  class="password-label"
                  for="qd-confirm-password"
                  style=${cs}
                  >Instructor password</label
                >
                <input
                  id="qd-confirm-password"
                  class="password-input"
                  type="password"
                  autocomplete="current-password"
                  .value=${this.password}
                  @input=${this.handlePasswordInput}
                  @keydown=${t=>"Enter"===t.key&&this.handleConfirm()}
                  style=${ls}
                />`:Gt}

          <div class="button-row" style=${us}>
            ${this.cancelText?Yt`<button
                  type="button"
                  class="cancel-btn"
                  style=${hs+ps}
                  @click=${this.handleCancel}
                >
                  ${this.cancelText}
                </button>`:Gt}
            <button
              type="button"
              class="confirm-btn ${this.destructive?"destructive":""}"
              style=${hs+(this.confirmBlocked?fs:this.destructive?ms:gs)}
              ?disabled=${this.confirmBlocked}
              @click=${this.handleConfirm}
            >
              ${this.confirmText}
            </button>
          </div>
        </div>
      </qd-modal>
    `}};bs.styles=gt`
    :host {
      display: contents;
    }
  `,is([hr({type:Boolean,reflect:!0})],bs.prototype,"open",2),is([hr({type:String})],bs.prototype,"title",2),is([hr({type:String})],bs.prototype,"message",2),is([hr({type:String})],bs.prototype,"confirmText",2),is([hr({type:String})],bs.prototype,"cancelText",2),is([hr({type:Boolean})],bs.prototype,"destructive",2),is([hr({type:Boolean})],bs.prototype,"requirePassword",2),is([pr()],bs.prototype,"password",2),bs=is([cr("qd-confirm-dialog")],bs);var vs=Object.defineProperty,ys=Object.getOwnPropertyDescriptor,ws=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?ys(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&vs(r,n,a),a};let qs=class extends ar{constructor(){super(...arguments),this.students=[],this.pending=null,this.notice=null,this.handleSave=async()=>{const t=this.release;if(!t)return void this.show("Log in as instructor again to save a backup.","error");let r;try{r=await We().getStudentsByRelease(t)}catch{return void this.show("The student records could not be read. No backup was saved.","error")}const n=JSON.stringify(function(t,r,n=new Date){return{format:Xn,version:1,release:t,savedAt:n.toISOString(),students:r}}(t,r),null,2),s=URL.createObjectURL(new Blob([n],{type:"application/json"})),o=document.createElement("a");o.href=s,o.download=function(t,r=new Date){const n=t.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"release",s=r.toISOString().replace(/[:.]/g,"-").slice(0,19);return`${Xn}-${n}-${s}.json`}(t),document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(s);const a=r.length;this.show(`Backup of ${a} student${1===a?"":"s"} saved. Keep the file safe.`,"ok")},this.handleRestoreRequest=()=>{this.fileInput.value="",this.fileInput.click()},this.handleFileChosen=async()=>{const t=this.fileInput.files?.[0];t&&this.readBackup(await t.text())},this.handleCancel=()=>{this.pending=null},this.handleConfirm=async t=>{const r=this.pending;if(this.pending=null,!r)return;const n=await ce(t.detail.password);if(n.ok)try{const t=We(),n=function(t,r){const n=new Map(t.map(t=>[t.serviceId,t])),s=[];let o=0;for(const a of r){const t=n.get(a.serviceId);!t||Date.parse(a.updated)>Date.parse(t.updated)?s.push(a):o++}return{write:s,keptNewer:o}}(await t.getStudentsByRelease(r.release),r.students);for(const r of n.write)await t.restoreStudentRecord(r);const s=n.write.length,o=n.keptNewer?` ${n.keptNewer} already had newer work in this browser and ${1===n.keptNewer?"was":"were"} left as they are.`:"";this.show(`Restored ${s} student${1===s?"":"s"}.${o}`,"ok"),s>0&&Je(this,"qd:data-restored",{restored:s})}catch{this.show("The backup could not be restored. The browser data was not changed.","error")}else this.show(`${le(n)} Nothing was restored.`,"error")}}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.noticeTimer)}get release(){return W(Y)?.release??null}show(t,r){this.notice={text:t,kind:r},window.clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>{this.notice=null},5e3)}readBackup(t){const r=this.release;if(!r)return void this.show("Log in as instructor again to restore a backup.","error");const n=ts(t,r);n.ok?this.pending=n.backup:this.show(n.error,"error")}confirmMessage(t){const r=t.students.length;return`Restore ${r} student${1===r?"":"s"} from this backup${Number.isNaN(Date.parse(t.savedAt))?"":` saved ${new Date(t.savedAt).toLocaleString()}`}?<br><span style="font-size: 12px; color: var(--qd-color-text-muted, #666);">A student whose work in this browser is newer than the backup is left as it is.</span>`}render(){const t="error"===this.notice?.kind?"var(--qd-color-danger, #dc3545)":"var(--qd-color-success, #28a745)";return Yt`
      <button
        @click=${this.handleSave}
        ?disabled=${0===this.students.length}
        class="primary compact"
        title=${0===this.students.length?"No students to back up":"Save every student record to a file, to restore after the browser is cleared"}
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
        .open=${null!==this.pending}
        title="Restore backup"
        .message=${this.pending?this.confirmMessage(this.pending):""}
        confirmText="Restore"
        cancelText="Cancel"
        requirePassword
        @qd:confirm=${this.handleConfirm}
        @qd:cancel=${this.handleCancel}
      ></qd-confirm-dialog>

      ${this.notice?Yt`<div
            role=${"error"===this.notice.kind?"alert":"status"}
            style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${t}; color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
          >
            ${this.notice.text}
          </div>`:""}
    `}};qs.styles=_n,ws([hr({type:Array})],qs.prototype,"students",2),ws([pr()],qs.prototype,"pending",2),ws([pr()],qs.prototype,"notice",2),ws([gr('input[type="file"]')],qs.prototype,"fileInput",2),qs=ws([cr("qd-instructor-backup")],qs);var xs=Object.defineProperty,Ss=Object.getOwnPropertyDescriptor,$s=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Ss(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&xs(r,n,a),a};let ks=class extends ar{constructor(){super(...arguments),this.showConfirmDialog=!1,this.confirmText="",this.password="",this.checking=!1,this.error="",this.success="",this.modalContainer=null,this.handleKeydown=t=>{"Escape"===t.key&&this.showConfirmDialog&&this.handleCancelClear()},this.handleClearRequest=()=>{this.showConfirmDialog=!0,this.confirmText="",this.password="",this.error="",this.success=""},this.handleCancelClear=()=>{this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error=""},this.handleConfirmInput=t=>{const r=t.target;this.confirmText=r.value},this.handlePasswordInput=t=>{this.password=t.target.value,this.error=""},this.handleConfirmClear=async()=>{if("DELETE ALL DATA"!==this.confirmText)return void(this.error="Confirmation text does not match");this.checking=!0;const t=await ce(this.password);if(this.checking=!1,!t.ok)return this.error=le(t),void(this.password="");try{await We().clearAll(),function(){const t=[];for(let r=0;r<sessionStorage.length;r++){const n=sessionStorage.key(r);n&&(n.startsWith("qd/")||n.startsWith("qd:"))&&t.push(n)}for(const r of t)sessionStorage.removeItem(r);t.length}(),Je(this,"qd:data-cleared",{}),this.success="All quiz data cleared successfully",this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error="",setTimeout(()=>{this.success=""},3e3)}catch{this.error="Failed to clear data"}}}disconnectedCallback(){super.disconnectedCallback(),this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown)}updated(t){super.updated(t),t.has("showConfirmDialog")&&(this.showConfirmDialog?(this.renderModalToBody(),document.addEventListener("keydown",this.handleKeydown),this.modalContainer?.querySelector("input")?.focus()):(this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown))),this.showConfirmDialog&&(t.has("confirmText")||t.has("password")||t.has("checking")||t.has("error"))&&this.renderModalToBody()}renderModalToBody(){this.modalContainer||(this.modalContainer=document.createElement("div"),this.modalContainer.className="qd-manage-modal-container",document.body.appendChild(this.modalContainer)),or(this.renderConfirmDialog(),this.modalContainer)}removeModalFromBody(){this.modalContainer&&(this.modalContainer.remove(),this.modalContainer=null)}render(){return Yt`
      <button
        @click=${this.handleClearRequest}
        class="danger outline-danger compact"
        title="Clear all student quiz data and progress"
      >
        Erase All Data
      </button>

      ${this.success?Yt`
            <div
              style="position: fixed; top: 20px; right: 20px; background: var(--qd-color-success, #28a745); color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
            >
              ${this.success}
            </div>
          `:""}
    `}renderConfirmDialog(){const t="DELETE ALL DATA"===this.confirmText&&this.password.length>0&&!this.checking;return Yt`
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

          ${this.error?Yt`<div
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
              style="padding: 8px 16px; border: none; border-radius: 4px; background: ${t?"var(--qd-color-danger, #dc3545)":"var(--qd-color-surface-muted, #ccc)"}; color: var(--qd-color-on-accent, white); cursor: ${t?"pointer":"not-allowed"}; font-size: 14px;"
              @click=${this.handleConfirmClear}
              ?disabled=${!t}
            >
              Delete All Data
            </button>
          </div>
        </div>
      </div>
    `}};async function Es(t){const r=q();if(!r)return{ok:!1,error:`Database name not configured. Add <span id="${m}">dbName</span> to page.`};try{const n=Ue(r);await n.init();const s=await n.updateStudent(t.release,t.serviceId,r=>function(t){const{pinSalt:r,pinIterations:n,pinKdf:s,...o}=t;return{...o,pinHash:"",pinResetAt:(new Date).toISOString()}}(r??t)),o={eventId:crypto.randomUUID(),serviceId:t.serviceId,resetBy:"instructor",resetAt:(new Date).toISOString(),release:t.release};return await n.saveAuditEvent(o),{ok:!0,updated:s}}catch(n){return console.error("PIN reset error:",n),{ok:!1,error:"Failed to reset PIN. Please try again."}}}ks.styles=_n,$s([pr()],ks.prototype,"showConfirmDialog",2),$s([pr()],ks.prototype,"confirmText",2),$s([pr()],ks.prototype,"password",2),$s([pr()],ks.prototype,"checking",2),$s([pr()],ks.prototype,"error",2),$s([pr()],ks.prototype,"success",2),ks=$s([cr("qd-instructor-manage")],ks);var Is=Object.defineProperty,Cs=Object.getOwnPropertyDescriptor,As=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Cs(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Is(r,n,a),a};let Ps=class extends ar{constructor(){super(...arguments),this.students=[],this.actionLabel="Select",this.searchText="",this.handleSearchInput=t=>{this.searchText=t.target.value}}get filteredStudents(){const t=this.searchText.toLowerCase().trim();return t?this.students.filter(r=>r.name.toLowerCase().includes(t)||r.serviceId.toLowerCase().includes(t)):this.students}emitSelect(t){this.dispatchEvent(new CustomEvent("select",{detail:t,bubbles:!0,composed:!0}))}render(){const t=this.filteredStudents;return Yt`
      <input
        type="text"
        class="search-input"
        placeholder="Search by name or ID..."
        .value=${this.searchText}
        @input=${this.handleSearchInput}
      />
      <div class="student-table-container">
        ${0===t.length?Yt`<div class="empty-message">
              ${this.searchText?"No matching students":"No students found"}
            </div>`:Yt`<table class="student-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Service ID</th>
                  <th>${this.actionLabel}</th>
                </tr>
              </thead>
              <tbody>
                ${t.map(t=>Yt`<tr>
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
    `}};Ps.styles=gt`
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
  `,As([hr({type:Array})],Ps.prototype,"students",2),As([hr({type:String})],Ps.prototype,"actionLabel",2),As([pr()],Ps.prototype,"searchText",2),Ps=As([cr("qd-student-table")],Ps);var Ts=Object.defineProperty,Ls=Object.getOwnPropertyDescriptor,Os=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?Ls(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Ts(r,n,a),a};let Ds=class extends ar{constructor(){super(...arguments),this.students=[],this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage="",this.handleModalClose=()=>{this.confirmDialogOpen||(this.close(),this.dispatchEvent(new CustomEvent("close")))},this.handleResetClick=t=>{this.confirmingStudent=t,this.confirmDialogOpen=!0},this.handleConfirmReset=t=>{const r=this.confirmingStudent;r&&this.verifyThenReset(r,t.detail?.password??"")},this.handleCancelReset=()=>{this.confirmDialogOpen=!1,this.confirmingStudent=null}}set showModal(t){this.open=t}get showModal(){return this.open}close(){this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage=""}show(){this.open=!0}async verifyThenReset(t,r){const n=await ce(r);if(!n.ok)return this.confirmDialogOpen=!1,this.confirmingStudent=null,void(this.errorMessage=`${le(n)}. The PIN was not reset.`);await this.executeReset(t)}async executeReset(t){const r=await Es(t);if(this.confirmDialogOpen=!1,this.confirmingStudent=null,r.ok){if(r.updated){const n=this.students.findIndex(r=>r.serviceId===t.serviceId);n>=0&&(this.students[n]=r.updated,this.students=[...this.students])}this.errorMessage="",this.dispatchEvent(new CustomEvent("qd:pin-reset",{detail:{serviceId:t.serviceId,resetBy:"instructor",timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}else this.errorMessage=r.error??"Failed to reset PIN. Please try again."}render(){const t=this.confirmingStudent,r=t?`Reset PIN for <strong>${V(t.name)}</strong> (${V(t.serviceId)})?<br><span style="font-size: 11px; color: var(--qd-color-text-muted, #666);">They will need to create a new PIN on next login.</span>`:"";return Yt`
      <qd-modal
        .open=${this.open&&!this.confirmDialogOpen}
        @qd:modal-close=${this.handleModalClose}
      >
        <span slot="header">Reset Student PIN</span>

        ${this.open?Yt`
              <div class="pin-reset-content">
                <qd-student-table
                  .students=${this.students}
                  actionLabel="Reset"
                  @select=${t=>this.handleResetClick(t.detail)}
                ></qd-student-table>

                ${this.errorMessage?Yt`<div
                      class="error-message"
                      role="alert"
                      style="color: var(--qd-color-danger-strong, #d32f2f); font-size: 12px; margin-top: 8px; padding: 8px; background: var(--qd-color-danger-tint, #ffebee); border-radius: 4px;"
                    >
                      ${this.errorMessage}
                    </div>`:""}
              </div>
            `:Gt}
      </qd-modal>

      <qd-confirm-dialog
        .open=${this.confirmDialogOpen}
        title="Reset PIN"
        .message=${r}
        confirmText="Reset PIN"
        cancelText="Cancel"
        destructive
        requirePassword
        @qd:confirm=${this.handleConfirmReset}
        @qd:cancel=${this.handleCancelReset}
      ></qd-confirm-dialog>
    `}};Ds.styles=gt`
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
  `,Os([hr({type:Array})],Ds.prototype,"students",2),Os([hr({type:Boolean,reflect:!0})],Ds.prototype,"open",2),Os([pr()],Ds.prototype,"confirmingStudent",2),Os([pr()],Ds.prototype,"confirmDialogOpen",2),Os([pr()],Ds.prototype,"errorMessage",2),Os([hr({type:Boolean})],Ds.prototype,"showModal",1),Ds=Os([cr("qd-pin-reset-dialog")],Ds);var Ns=Object.defineProperty,_s=Object.getOwnPropertyDescriptor,zs=(t,r,n,s)=>{for(var o,a=s>1?void 0:s?_s(r,n):r,d=t.length-1;d>=0;d--)(o=t[d])&&(a=(s?o(r,n,a):o(a))||a);return s&&a&&Ns(r,n,a),a};let Rs=class extends ar{constructor(){super(...arguments),this.unlocked=!1,this.showScores=!1,this.students=[],this.showStudentAnswers=!1,this.showPinReset=!1,this.helpOpen=!1,this.handleLoginEvent=t=>{const r=t,n=r.detail?.role;this.updateVisibility(),"instructor"===n&&(this.unlock(),this.refreshStudents())},this.handleLogoutEvent=()=>{this.updateVisibility(),this.lock()},this.handleResetPins=async()=>{await this.refreshStudents(),this.showPinReset=!0},this.handleClosePinReset=()=>{this.showPinReset=!1},this.handlePinReset=()=>{this.dispatchEvent(new CustomEvent("qd:pin-reset",{bubbles:!0,composed:!0}))},this.handleUnlock=()=>{this.unlocked=!0,this.dispatchEvent(new CustomEvent("qd:instructor-unlock",{bubbles:!0,composed:!0}))},this.handleViewScores=async()=>{await this.refreshStudents(),this.showScores=!0},this.handleCloseScores=()=>{this.showScores=!1},this.handleDataCleared=()=>{this.dispatchEvent(new CustomEvent("qd:data-cleared",{bubbles:!0,composed:!0})),this.students=[]},this.handleDataRestored=()=>{this.refreshStudents()},this.handleLogout=()=>{const t=W(Y);(new SessionService).clearSession(),this.dispatchEvent(new CustomEvent("qd:logout",{detail:{serviceId:t?.serviceId||"unknown"},bubbles:!0,composed:!0}))},this.handleToggleStudentAnswers=async t=>{const r=t.target;this.showStudentAnswers=r.checked,this.showStudentAnswers&&0===this.students.length&&await this.refreshStudents();const n=this.showStudentAnswers?"qd:instructor-show-answers":"qd:instructor-hide-answers";this.dispatchEvent(new CustomEvent(n,{bubbles:!0,composed:!0})),sessionStorage.setItem(Q,String(this.showStudentAnswers))},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility();const t=pe();t&&(this.unlock(),this.refreshStudents());const r=sessionStorage.getItem(Q);null!==r&&(this.showStudentAnswers="true"===r,this.showStudentAnswers&&t&&setTimeout(()=>{this.dispatchEvent(new CustomEvent("qd:instructor-show-answers",{bubbles:!0,composed:!0}))},100)),document.addEventListener("qd:login",this.handleLoginEvent),document.addEventListener("qd:logout",this.handleLogoutEvent)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:login",this.handleLoginEvent),document.removeEventListener("qd:logout",this.handleLogoutEvent)}updateVisibility(){this.toggleAttribute("data-show",pe())}setStudents(t){this.students=t}async refreshStudents(){const t=W(Y);if(t)try{const r=We();this.students=await r.getStudentsByRelease(t.release)}catch(r){console.error("Failed to load students:",r),this.students=[]}}unlock(){this.unlocked=!0}lock(){this.unlocked=!1,this.showScores=!1,this.showPinReset=!1}render(){return this.unlocked?Yt`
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
          .title=${In("instructor").title}
          .content=${In("instructor").body}
          @qd:modal-close=${this.handleHelpClose}
        ></qd-help-popup>
      </div>
    `:Yt`
        <qd-instructor-unlock @qd:instructor-unlock=${this.handleUnlock}></qd-instructor-unlock>
      `}};Rs.styles=[_n,gt`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `],zs([pr()],Rs.prototype,"unlocked",2),zs([pr()],Rs.prototype,"showScores",2),zs([pr()],Rs.prototype,"students",2),zs([pr()],Rs.prototype,"showStudentAnswers",2),zs([pr()],Rs.prototype,"showPinReset",2),zs([pr()],Rs.prototype,"helpOpen",2),Rs=zs([cr("qd-instructor")],Rs);const Ms=".wh_top_menu_and_indexterms_link";function js(t={}){const r=t.statusPanelContainer||Ms;!function(t){const r=document.querySelector(t);if(!r)return o(`Login component not injected: container '${t}' not found`),null;const n=document.createElement("qd-login");r.appendChild(n),o("Login component injected")}(r),function(t){const r=document.querySelector(t);if(!r)return o(`Status component not injected: container '${t}' not found`),null;const n=document.createElement("qd-status");r.appendChild(n),o("Status component injected")}(r),function(t){const r=document.querySelector(t);if(!r)return o(`Instructor component not injected: container '${t}' not found`),null;const n=document.createElement("qd-instructor");r.appendChild(n),o("Instructor component injected")}(r),function(t){const r=document.querySelector(t);if(!r)return;r.classList.add(Us),r.parentElement?.classList.add(Bs)}(r)}const Us="qd-panel-host",Bs="qd-panel-host-parent";const Hs={red:"qd-badge-red",amber:"qd-badge-amber",green:"qd-badge-green"},Fs={unstarted:"red",incomplete:"amber",complete:"green"};function Vs(t){Object.values(Hs).forEach(r=>{t.classList.remove(r)})}function Qs(t){const r=function(t,r){if(!t||!r?.pages)return"unstarted";const n=r.pages[t];return n?.state??"unstarted"}(t.getAttribute("data-page-id"),W(Z));!function(t,r){Vs(t);const n=Hs[Fs[r]];t.classList.add(n)}(t,r)}function Ws(){const t=document.querySelectorAll(".quizPageBtn"),r=W(Z),n=pe();if(!r||n)return t.forEach(t=>{Vs(t)}),void o(n?`Removed badge styling from ${t.length} page links (instructor mode)`:`Removed badge styling from ${t.length} page links (no session)`);t.forEach(t=>{Qs(t)}),o(`Updated ${t.length} page badges`)}function Ks(t){const r=t,{pageId:n}=r.detail,s=document.querySelector(`[data-page-id="${n}"]`);s&&s.classList.contains("quizPageBtn")&&(Qs(s),o(`Updated badge for page ${n}`))}function Js(){o("Cache rebuilt, refreshing all badges"),Ws()}function Ys(){o("Logout detected, removing all badge styling");const t=document.querySelectorAll(".quizPageBtn");t.forEach(t=>{Vs(t)}),o(`Removed badge styling from ${t.length} page links`)}const Zs={initialized:!1};async function Gs(t={}){if(Zs.initialized)return void d("Bootstrap already initialized, skipping");if(o("Bootstrapping Sonar Quiz System..."),function(){if(document.getElementById("qd-global-styles"))return;const t=document.createElement("style");t.id="qd-global-styles",t.textContent="\n    /* Sonar Quiz System - Global Styles */\n    .qd-hidden {\n      display: none !important;\n    }\n\n    /* Quiz table interactive mode styles */\n    .qd-quiz-interactive .qd-quiz-input {\n      width: 100%;\n      padding: 0.5rem;\n      font-size: inherit;\n      border: 1px solid var(--qd-color-border, #ccc);\n      border-radius: 4px;\n    }\n\n    /* Ensure select elements inherit font properly */\n    .qd-quiz-interactive select.qd-quiz-input {\n      font-family: inherit;\n      font-size: inherit;\n    }\n\n    /* Visually hidden text that screen readers still announce (SRD 013 A11Y-02) */\n    .qd-sr-only {\n      position: absolute !important;\n      width: 1px;\n      height: 1px;\n      padding: 0;\n      margin: -1px;\n      overflow: hidden;\n      clip: rect(0, 0, 0, 0);\n      white-space: nowrap;\n      border: 0;\n    }\n\n    /* Validation styling for answer cells */\n    .qd-quiz-interactive .qd-answer-correct {\n      background-color: var(--qd-color-success-tint, #d4edda) !important;\n      border-color: var(--qd-color-success, #28a745) !important;\n    }\n\n    .qd-quiz-interactive .qd-answer-incorrect {\n      background-color: var(--qd-color-danger-tint, #f8d7da) !important;\n      border-color: var(--qd-color-danger, #dc3545) !important;\n    }\n\n    /* Non-colour correctness cue: a mark plus hidden text (SRD 013 A11Y-02) */\n    .qd-answer-feedback {\n      display: inline-block;\n      margin-top: 4px;\n      font-size: 0.9em;\n      font-weight: 600;\n    }\n\n    .qd-answer-correct .qd-answer-feedback {\n      color: var(--qd-color-success-strong, #1e7b34);\n    }\n\n    .qd-answer-incorrect .qd-answer-feedback {\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Invalid numeric input message (SRD 013 UX-03) */\n    .qd-input-error {\n      display: block;\n      margin-top: 4px;\n      font-size: 0.85em;\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    .qd-quiz-interactive .qd-quiz-input[aria-invalid='true'] {\n      border-color: var(--qd-color-danger-strong, #b02a37);\n      outline-color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Prompt shown above quiz tables while nobody is logged in (SRD 013 UX-05) */\n    .qd-login-notice {\n      margin: 0 0 8px;\n      padding: 6px 10px;\n      border-left: 3px solid var(--qd-color-primary, #1d6fb8);\n      background: var(--qd-color-primary-tint, #e8f1fb);\n      color: var(--qd-color-primary-strong, #0b4f8a);\n      font-size: 0.9em;\n    }\n\n    /*\n     * Narrow screens: give the header's panel container its own full-width row\n     * so the login and status panels stay on screen (SRD 013 UX-06)\n     */\n    /* !important: Oxygen's c-no-wrap and Bootstrap's navbar-collapse rules\n       outrank a single class; these only touch elements we marked */\n    @media (max-width: 1000px) {\n      .qd-panel-host-parent {\n        flex-wrap: wrap !important;\n      }\n\n      .qd-panel-host-parent > .qd-panel-host {\n        flex: 1 1 100% !important;\n        max-width: 100% !important;\n        justify-content: flex-end;\n      }\n\n      .qd-panel-host qd-login,\n      .qd-panel-host qd-status,\n      .qd-panel-host qd-instructor {\n        max-width: 100%;\n      }\n    }\n\n    /* Home page badge styles (R/A/G indicators) */\n    .qd-badge-red {\n      border-left: 4px solid var(--qd-color-danger, #d32f2f) !important;\n      background-color: var(--qd-color-danger-tint, #ffebee) !important;\n    }\n\n    .qd-badge-amber {\n      border-left: 4px solid var(--qd-color-warning, #ff9800) !important;\n      background-color: var(--qd-color-warning-tint, #fff3e0) !important;\n    }\n\n    .qd-badge-green {\n      border-left: 4px solid var(--qd-color-success, #4caf50) !important;\n      background-color: var(--qd-color-success-tint, #e8f5e9) !important;\n    }\n\n    /* Instructor-mode student answers/entries are now rendered by the\n       Shadow-DOM <qd-student-answers> / <qd-student-entries> components, which\n       own their styles. No global rules are needed here. */\n\n    /* Modal error message styles (needed because qd-modal moves to body) */\n    .error-message {\n      color: var(--qd-color-danger-strong, #d32f2f);\n      font-size: 12px;\n      padding: 8px;\n      background: var(--qd-color-danger-tint, #ffebee);\n      border-radius: 4px;\n      border-left: 3px solid var(--qd-color-danger, #d32f2f);\n    }\n  ",document.head.appendChild(t),o("Global styles injected")}(),!t.dbName){const t="FATAL: dbName not provided in bootstrap config. Processing stopped.";throw console.error(t),new Error(t)}const r=We(t.dbName);await r.init(),await async function(){ae=!1;const t=sessionStorage.getItem(G);if(null===t)return!1;if(await ie(t))return ae=!0,!0;sessionStorage.removeItem(G);try{const t=JSON.parse(sessionStorage.getItem(Y)??"null");"INSTRUCTOR"===t?.serviceId&&sessionStorage.removeItem(Y)}catch{}return!1}();const n=new EventCoordinator;n.initialize(),Zs.eventCoordinator=n;const s=new SessionCoordinator;s.initialize(),Zs.sessionCoordinator=s,js({statusPanelContainer:t.statusPanelContainer,dbName:t.dbName}),!1!==t.autoEnhanceQuizTables&&Xs("table.qd-quiz","quiz",t=>xr(t,{interactive:!1})),!1!==t.autoEnhanceAnalysisTables&&Xs("table.qd-analysis","analysis",t=>Nr(t,{interactive:!1})),!1!==t.autoEnhanceHomeBadges&&function(){const t=document.querySelectorAll(".quizPageBtn");if(0===t.length)return void o("No .quizPageBtn links found, skipping badge enhancement");o(`Enhancing home page badges for ${t.length} link(s)...`);try{document.querySelectorAll(".quizPageBtn").forEach(t=>{const r=function(t){const r=t.getAttribute("href");return r&&r.substring(r.lastIndexOf("/")+1).replace(/\.html?$/i,"")||null}(t);r?(t.setAttribute("data-page-id",r),o(`Set data-page-id="${r}" for link: ${t.textContent?.trim()}`)):o(`Failed to extract pageId from href: ${t.getAttribute("href")}`)}),Ws(),document.addEventListener("qd:state-changed",Ks),document.addEventListener("qd:cache-rebuild",Js),document.addEventListener("qd:logout",Ys),o("Home page badges enhanced with event listeners"),o("Home page badges enhanced")}catch(r){d(`Failed to enhance home badges: ${r.message}`)}}(),await async function(){if(pe())return o("Instructor session detected, revealing answers in non-interactive tables"),void eo();const t=W(Y);if(!t)return void o("No existing session, tables remain in non-interactive mode");o(`Existing session detected for ${t.serviceId}, upgrading tables to interactive mode`);const r=We();let n=W(Z);if(!n){o("Cache not found, rebuilding from IndexedDB...");try{const s=await r.loadStudentRecord(t);n=r.buildCache(s),K(Z,n),o(`Cache rebuilt from IndexedDB: ${n.totals.total} total questions`)}catch{d("Failed to rebuild cache from IndexedDB, using empty cache"),n={totals:{total:0,answered:0,correct:0},pages:{}},K(Z,n)}}const s=zr();if(!s)return void o("No pageId found, skipping table upgrade");const a=document.querySelectorAll("table.qd-quiz");a.length>0&&(o(`Upgrading ${a.length} quiz table(s) to interactive mode...`),a.forEach(t=>{xr(t,{interactive:!0,pageId:s})}));const c=document.querySelectorAll("table.qd-analysis");c.length>0&&(o(`Upgrading ${c.length} analysis table(s) to interactive mode...`),c.forEach(t=>{Nr(t,{interactive:!0,pageId:s})}))}(),document.addEventListener("qd:login",t=>{const r=t.detail;"instructor"===r?.role&&(o("Instructor login event received, revealing quiz answers"),eo())}),Zs.initialized=!0,o("Bootstrap complete")}function Xs(t,r,n){const s=document.querySelectorAll(t);if(0===s.length)return void o(`No ${r} tables found to enhance`);o(`Enhancing ${s.length} ${r} table(s) in non-interactive mode...`);let a=0;for(const o of Array.from(s))try{n(o),a++}catch(c){d(`Failed to enhance ${r} table: ${c.message}`)}o(`Enhanced ${a} of ${s.length} ${r} table(s) (non-interactive)`)}function eo(){const t=zr(),r=document.querySelectorAll("table.qd-quiz");0!==r.length?(r.forEach(r=>{const n=Sr(r);n&&(n.pageId=t,_r(r,n,{addInstructorClass:!0}))}),o(`Revealed answers for instructor on ${r.length} quiz table(s)`)):o("No quiz tables found to reveal answers for")}if("undefined"!=typeof window){const t=()=>{o("Auto-initializing Sonar Quiz System");const t=w();Gs({dbName:t.dbName,statusPanelContainer:t.statusPanelContainer,autoEnhanceQuizTables:!0,autoEnhanceAnalysisTables:!0,autoEnhanceHomeBadges:!0}).catch(t=>{console.error("[FATAL] Bootstrap failed:",t)})};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",()=>{t()}):t()}return t.BUILD_ID="20e98672",t.VERSION="0.2.0",t.setDebugMode=function(t){r=t},Object.defineProperty(t,Symbol.toStringTag,{value:"Module"}),t}({});
//# sourceMappingURL=sonar-quiz.iife.js.map
