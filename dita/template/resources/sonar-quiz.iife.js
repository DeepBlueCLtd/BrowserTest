var SonarQuiz=function(e){Object.defineProperty(e,Symbol.toStringTag,{value:"Module"});var t=!1;function s(e){return e.length<2?"**":2===e.length?e:e.slice(0,2)+"*".repeat(e.length-2)}function n(e){if(null===e||"object"!=typeof e)return e;const t={};for(const[o,r]of Object.entries(e))"name"!==o&&"passwordHash"!==o&&(t[o]="serviceId"!==o||"string"!=typeof r?"object"!=typeof r||null===r?r:n(r):s(r));return t}function o(e,s){t&&(void 0!==s?console.log(`[INFO] ${e}`,n(s)):console.log(`[INFO] ${e}`))}function r(e,s){if(s instanceof Error){const n={name:s.name,message:s.message};t&&s.stack&&(n.stack=s.stack),console.error(`[ERROR] ${e}`,n)}else void 0!==s?console.error(`[ERROR] ${e}`,n(s)):console.error(`[ERROR] ${e}`)}function i(e,t){void 0!==t?console.warn(`[WARN] ${e}`,n(t)):console.warn(`[WARN] ${e}`)}var a=".wh_top_menu_and_indexterms_link",d=".wh_publication_title .title",c="",l="qd-status-container",u="qd-title-selector",h="qd-instructor-hash",p="qd-db-name",g="qd-answer-key",m="qd-question-total";function f(){const e=document.getElementById(m)?.textContent?.trim()??"";if(!/^\d+$/.test(e))return;const t=Number(e);return t>0?t:void 0}function v(e,t){const s=document.querySelector(`#${e}`);if(!s)return t;const n=s.textContent?.trim()||"";return""===n?(i(`Config element #${e} found but empty, using default: "${t}"`),t):(o(`Config read from #${e}: "${n}"`),n)}function b(){o("Reading configuration from DOM...");const e=function(e){const t=document.querySelector(`#${e}`);if(!t){const t=`FATAL: Required config element #${e} not found in DOM. Processing stopped.`;throw console.error(t),new Error(t)}const s=t.textContent?.trim()||"";if(""===s){const t=`FATAL: Required config element #${e} is empty. Processing stopped.`;throw console.error(t),new Error(t)}return o(`Required config read from #${e}: "${s}"`),s}(p),t={statusPanelContainer:v(l,a),titleSelector:v(u,d),instructorHash:v(h,c),dbName:e};return o("Configuration loaded:",t),t}function w(){return document.querySelector(`#${p}`)?.textContent?.trim()||""}function y(){return document.querySelector(v(u,d))?.textContent?.trim()||""}var x="0123456789-+.";function q(e){return e.trim().startsWith("qd1:")}function $(e){return/^[A-Z]{13}$/.test(e)&&13===new Set(e).size}function I(){return document.getElementById(g)?.textContent?.trim()??""}var A=class extends Error{};function C(e,t){const s=e.trim();if(!s.startsWith("qd1:"))return s;if(!$(t))throw new A("Encoded quiz answer found but #qd-answer-key is missing or invalid");let n="";for(const o of s.slice(4)){const e=t.indexOf(o);if(e<0)throw new A(`Encoded quiz answer contains "${o}", which the key does not map`);n+=x[e]}return n}function E(e,t=""){const s=[],n=[];if(!e.classList.contains("qd-quiz"))return s.push('Table must have class "qd-quiz"'),{element:e,questions:n,errors:s};const o=Array.from(e.querySelectorAll("tbody tr"));return 0===o.length?(s.push("Quiz table has no data rows"),{element:e,questions:n,errors:s}):(o.forEach((e,o)=>{const r=Array.from(e.querySelectorAll("td"));if(3!==r.length)return void s.push(`Row ${o+1} has ${r.length} columns, expected 3 (Question | Answer | Detail)`);const i=r[0],a=r[1],d=r[2];if(!i||!a||!d)return;const c=i.textContent?.trim()||"";if(!c)return void s.push(`Row ${o+1} has empty question text`);let l;try{l=C(a.textContent??"",t)}catch(p){return void s.push(`Row ${o+1}: ${p.message}`)}if(!l)return void s.push(`Row ${o+1} has empty answer`);const u=d.querySelector("ol");if(u){const e=(h=u,Array.from(h.querySelectorAll("li")).map(e=>e.textContent?.trim()||"").filter(e=>e.length>0));if(0===e.length)return void s.push(`Row ${o+1} MCQ has no options in <ol>`);n.push({text:c,kind:"mcq",correctAnswer:l,options:e})}else{let e;try{e=C(d.textContent??"",t)}catch(p){return void s.push(`Row ${o+1}: ${p.message}`)}const r=parseFloat(e);if(isNaN(r))return void s.push(`Row ${o+1} appears to be numeric but has invalid tolerance: "${e}"`);n.push({text:c,kind:"numeric",correctAnswer:l,tolerance:r})}var h}),{element:e,questions:n,errors:s.length>0?s:void 0})}function T(e,t){const s=t.answers.length,n=t.answers.filter(e=>""!==e.answer.trim()).length,o=t.answers.filter(e=>e.success).length;return{state:t.state,total:s,answered:n,correct:o,last:t.lastAttempted,answers:t.answers,analysis:t.analysis}}var L=class{constructor(){this.timers=new Map}debounce(e,t,s=200){const n=this.timers.get(e);void 0!==n&&clearTimeout(n);const o=setTimeout(()=>{this.timers.delete(e),t()},s);this.timers.set(e,o)}cancel(e){const t=this.timers.get(e);return void 0!==t&&(clearTimeout(t),this.timers.delete(e),!0)}cancelAll(){let e=0;for(const t of this.timers.values())clearTimeout(t),e++;return this.timers.clear(),e}isPending(e){return this.timers.has(e)}getPendingCount(){return this.timers.size}};function R(e){const t=e.querySelector("tbody");return t?Array.from(t.querySelectorAll("tr")):[]}function N(e){return Array.from(e.cells)}function z(e){return e&&e.textContent?.trim()||""}function _(e,t,s){const n=document.createElement(e);return void 0!==t&&(n.textContent=t),void 0!==s&&(n.className=s),n}function P(e,...t){e.classList.add(...t)}function D(e,...t){e.classList.remove(...t)}function O(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var M="qd/instructor/showAnswers";function U(e){try{const t=sessionStorage.getItem(e);return t?JSON.parse(t):null}catch(r){return i(`Failed to parse JSON from sessionStorage key: ${e}`,r),null}}function H(e,t){try{const s=JSON.stringify(t);return sessionStorage.setItem(e,s),!0}catch(r){return i(`Failed to store JSON in sessionStorage key: ${e}`,r),!1}}var B=6e5,F="qd/session",j="qd/state",W="qd/instructor",V="qd:pin-attempts",Q="qd/walkthrough",K="qd:session-expired",Y=3,J=3e4,G=6e5,Z=16,X=class{constructor(e=0){this.freeFailures=e,this.failureCount=0,this.lockoutUntil=null}attempt(){return!(this.lockoutUntil&&Date.now()<this.lockoutUntil)&&(this.lockoutUntil&&Date.now()>=this.lockoutUntil&&(this.lockoutUntil=null),!0)}recordFailure(){if(this.failureCount++,this.failureCount<=this.freeFailures)return;const e=[2e3,4e3,8e3,16e3,3e4],t=e[Math.min(this.failureCount-this.freeFailures-1,e.length-1)]??3e4;this.lockoutUntil=Date.now()+t}reset(){this.failureCount=0,this.lockoutUntil=null}getRemainingSeconds(){if(!this.lockoutUntil)return 0;const e=Math.max(0,this.lockoutUntil-Date.now());return Math.ceil(e/1e3)}isLockedOut(){return null!==this.lockoutUntil&&Date.now()<this.lockoutUntil}};function ee(){return document.getElementById(h)?.textContent?.trim()||""}async function te(e){const t=ee().toLowerCase();if(!t)return!1;const s=await async function(e){const t=(new TextEncoder).encode(e),s=await crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(s)).map(e=>e.toString(16).padStart(2,"0")).join("")}(e);return async function(e,t){if(e.length!==t.length)return!1;if(0===e.length)return!0;const s=new TextEncoder,n=s.encode(e),o=s.encode(t);try{const e=await crypto.subtle.importKey("raw",n,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),t=await crypto.subtle.sign("HMAC",e,o),s=await crypto.subtle.importKey("raw",o,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),r=await crypto.subtle.sign("HMAC",s,n);if(t.byteLength!==r.byteLength)return!1;const i=new Uint8Array(t),a=new Uint8Array(r);let d=0;for(let n=0;n<i.length;n++)d|=(i[n]??0)^(a[n]??0);return 0===d}catch(r){return console.error("Constant-time comparison failed:",r),!1}}(64===t.length?s:s.substring(0,12),t)}var se=!1,ne=new X(Y-1);async function oe(e){return ne.attempt()?await te(e)?(ne.reset(),{ok:!0}):(ne.recordFailure(),{ok:!1,reason:"incorrect"}):{ok:!1,reason:"locked",retryInSeconds:ne.getRemainingSeconds()}}function re(e){return"locked"===e.reason?`Too many attempts. Try again in ${e.retryInSeconds}s`:"Incorrect instructor password"}async function ie(e){return!!(await te(e))&&(sessionStorage.setItem(W,e),se=!0,!0)}function ae(){return null!==U(F)}function de(){return se&&null!==sessionStorage.getItem(W)}function ce(){return ae()&&!de()}var le=new WeakMap;function ue(e){const t=e.querySelectorAll("thead th, thead td");t[1]&&P(t[1],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td");t[1]&&(P(t[1],"qd-hidden"),t[1].textContent="",D(t[1],"qd-answer-correct","qd-answer-incorrect"))})}function he(e){const t=e.querySelectorAll("thead th, thead td");t[2]&&P(t[2],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td")[2];t&&(P(t,"qd-hidden"),le.has(t)||le.set(t,t.innerHTML),t.textContent="")})}var pe=new WeakMap;var ge=new WeakMap;function me(e,t){let s=ge.get(e);if(!t)return void s?.remove();s||(s=document.createElement("p"),s.className="qd-login-notice",s.setAttribute("role","note"),s.textContent="Log in to answer these questions.",ge.set(e,s));const n=!0===e.parentElement?.classList.contains("simpletable-container")?e.parentElement:e;s.isConnected||n.parentNode?.insertBefore(s,n)}function fe(e,t){const s=function(e,t){if("mcq"===e.kind){const s=(e.options||[]).map((e,t)=>({value:String(t+1),text:`${t+1}. ${e}`}));return{type:"select",className:"qd-quiz-input",placeholder:"Select an answer...",value:t?.answer||"",options:s}}return{type:"text",className:"qd-quiz-input",placeholder:"Enter value",value:t?.answer||""}}(e,t);if("select"===s.type){const e=_("select");e.className=s.className;const t=_("option");return t.value="",t.textContent=s.placeholder,t.disabled=!0,e.appendChild(t),s.options&&s.options.forEach(t=>{const s=_("option");s.value=t.value,s.textContent=t.text,e.appendChild(s)}),e.value=s.value,e}const n=_("input");return n.type=s.type,n.className=s.className,n.placeholder=s.placeholder,n.value=s.value,n}function ve(e,t){return`qd/${e}/u${t}`}var be=class extends Error{constructor(e,t,s){super(e),this.operation=t,this.cause=s,this.name="StorageError",s?r(`Storage error in ${t}: ${e}`,s):r(`Storage error in ${t}: ${e}`)}},we=class extends be{constructor(e){super("Storage adapter not initialized. Call init() first.",e),this.name="StorageNotInitializedError"}},ye=class extends be{constructor(e){super("Storage quota exceeded. Please clear old data or free up space.",e),this.name="StorageQuotaError"}},xe="students";function qe(e){return new Promise((t,s)=>{let n,o=!1;const a=()=>{n&&(clearTimeout(n),n=void 0)};n=window.setTimeout(()=>{if(o)return;o=!0,i("IndexedDB open timed out after 5000ms - attempting recovery");const n=indexedDB.deleteDatabase(e);n.onsuccess=()=>{qe(e).then(t).catch(s)},n.onerror=()=>{s(new be(`Database "${e}" appears corrupted. Please clear site data in browser settings.`,"init"))},n.onblocked=()=>{s(new be("Cannot recover database - close all other tabs with this site and reload.","init"))}},5e3);const d=indexedDB.open(e,6);d.onerror=()=>{o||(o=!0,a(),r(`IndexedDB open error: ${d.error?.message||"unknown"}`),s(new be("Failed to open database","init",d.error)))},d.onblocked=()=>{i("IndexedDB open blocked - close other tabs with this database")},d.onsuccess=()=>{if(o)return;o=!0,a();const n=d.result;if(function(e){return!e.objectStoreNames.contains(xe)}(n)){i(`Database corrupted (missing stores). Found: [${Array.from(n.objectStoreNames).join(", ")}]`),n.close();const o=indexedDB.deleteDatabase(e);return o.onsuccess=()=>{qe(e).then(t).catch(s)},void(o.onerror=()=>{s(new be("Failed to delete corrupted database","init",o.error))})}t(n)},d.onupgradeneeded=e=>{!function(e){const t=e.target.result,s=e.target.transaction;s&&(s.onerror=()=>{r(`Upgrade transaction error: ${s.error?.message||"unknown"}`)},s.onabort=()=>{r(`Upgrade transaction aborted: ${s.error?.message||"unknown"}`)});try{for(const e of Array.from(t.objectStoreNames))"students"!==e&&t.deleteObjectStore(e);if(t.objectStoreNames.contains("students")){if(s){const e=s.objectStore(xe);for(const t of Array.from(e.indexNames))e.deleteIndex(t)}}else t.createObjectStore(xe,{keyPath:null})}catch(n){throw r("Error during database upgrade",n),n}}(e)}})}function $e(e,t,s,n,o){return new Promise((i,a)=>{let d;try{const r=e.transaction(t,s);d=n(r.objectStore(t)),r.onerror=()=>a(Se(r.error,o))}catch(r){return void a(new be(`Failed during ${o}`,o,r))}d.onsuccess=()=>i(d.result),d.onerror=()=>a(Se(d.error,o))})}function Se(e,t){return"QuotaExceededError"===e?.name?new ye(t):new be(`Failed during ${t}`,t,e)}var ke="QJXWDKRMVZHTB";function Ie(e){if(""===e||e.startsWith("qs1:"))return e;let t="";for(const s of e){const n=x.indexOf(s);if(n<0)return e;t+=ke[n]}return"qs1:"+t}function Ae(e){if(!e.startsWith("qs1:"))return e;let t="";for(const s of e.slice(4)){const n=ke.indexOf(s);if(n<0)return e;t+=x[n]}return t}function Ce(e,t){const s={};for(const[n,o]of Object.entries(e.pages??{}))s[n]=Array.isArray(o.answers)?{...o,answers:o.answers.map(e=>"string"==typeof e.answer?{...e,answer:t(e.answer)}:e)}:o;return{...e,pages:s}}function Ee(e){return Ce(e,Ae)}function Te(e){return function(e){return Ce(e,Ie)}(e)}function Le(e,t){if(!Re(e))throw new be(`Unreadable student record at ${t}`,"getStudent");return Ee(e)}function Re(e){return null!==e&&"object"==typeof e&&!Array.isArray(e)}var Ne=class{constructor(e){if(this.db=null,this.initPromise=null,!e)throw new Error("FATAL: dbName is required for IndexedDBStorageAdapter");this.dbName=e}async init(){return this.initPromise?this.initPromise:this.db?Promise.resolve():(this.initPromise=qe(this.dbName).then(e=>{this.db=e}).finally(()=>{this.initPromise=null}),this.initPromise)}ensureInitialized(){if(!this.db)throw new we("ensureInitialized");return this.db}async getStudent(e,t){const s=this.ensureInitialized(),n=ve(e,t),o=await $e(s,xe,"readonly",e=>e.get(n),"getStudent");return null==o?null:Le(o,n)}async saveStudent(e){const t=this.ensureInitialized(),s=ve(e.release,e.serviceId),n=Te(e);await $e(t,xe,"readwrite",e=>e.put(n,s),"saveStudent")}async updateStudent(e,t,s){const n=this.ensureInitialized(),o=ve(e,t);return new Promise((e,t)=>{let i,a,d;try{d=n.transaction(xe,"readwrite")}catch(r){return void t(new be("Failed during updateStudent","updateStudent",r))}const c=d.objectStore(xe),l=c.get(o);l.onsuccess=()=>{try{const e=l.result;i=s(null==e?null:Le(e,o)),c.put(Te(i),o)}catch(r){a=r instanceof Error?r:new Error(String(r)),d.abort()}},d.oncomplete=()=>e(i),d.onabort=()=>t(a??Se(d.error,"updateStudent"))})}async getStudentsByRelease(e){const t=this.ensureInitialized();return new Promise((s,n)=>{const o=t.transaction(xe,"readonly").objectStore(xe).openCursor(),r=[];o.onsuccess=()=>{const t=o.result;if(t){const s=Re(n=t.value)?Ee(n):null;s&&s.release===e&&r.push(s),t.continue()}else s(r);var n},o.onerror=()=>{n(new be("Failed during getStudentsByRelease","getStudentsByRelease",o.error))}})}async clearAll(){const e=this.ensureInitialized().transaction(xe,"readwrite");var t,s;await(t=e.objectStore(xe).clear(),s="clearAll",new Promise((e,n)=>{t.onsuccess=()=>e(t.result),t.onerror=()=>n(Se(t.error,s))}))}close(){this.db&&(this.db.close(),this.db=null,this.initPromise=null)}},ze=null,_e=null;function Pe(e){if(!e)throw new Error("FATAL: dbName is required for getStorageAdapter()");return ze&&_e!==e&&(ze.close(),ze=null),ze||(ze=new Ne(e),_e=e),ze}function De(e){return e?Object.values(e.cells).filter(e=>""!==e.trim()).length:0}function Oe(e){const t=e.totalQuestions??0,s=e.answers.filter(e=>""!==e.answer.trim()),n=De(e.analysis);if(0===s.length&&0===n)return"unstarted";const o=0===t||"complete"===function(e,t){return 0===t||function(e){return 0===e.length}(e)?"unstarted":function(e,t){return e.length===t&&e.every(e=>!0===e.success)}(e,t)?"complete":"incomplete"}(e.answers,t),r=!e.analysis||void 0!==e.analysis.totalCells&&n>=e.analysis.totalCells;return o&&r?"complete":"incomplete"}function Me(e){return{schema:1,docId:e.release,release:e.release,serviceId:e.serviceId,name:e.name,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{}}}var Ue=class{constructor(e){if(!e)throw new Error("FATAL: dbName is required for StorageService");this.dbName=e,this.adapter=Pe(e)}async init(){try{await this.adapter.init(),o(`Storage service initialized (IndexedDB "${this.dbName}" ready)`)}catch(e){throw r("Failed to initialize storage service",e),e}}async loadStudentRecord(e){try{const t=await this.adapter.getStudent(e.release,e.serviceId);if(t)return o(`Loaded student record for ${e.serviceId} from IndexedDB`),t;const s=Me(e);return o(`Created new student record for ${e.serviceId}`),s}catch(t){return i(`IndexedDB error, creating new record: ${t.message}`),Me(e)}}async updateStudentRecord(e,t){const s=await this.adapter.updateStudent(e.release,e.serviceId,s=>{const n=t(s??Me(e));n.updated=(new Date).toISOString();const o=function(e){let t=0,s=0;for(const n in e){const o=e[n];if(o&&o.answers&&Array.isArray(o.answers)){const e=o.answers.filter(e=>""!==e.answer.trim());t+=e.length,s+=e.filter(e=>e.success).length}}return{attempted:t,correct:s}}(n.pages);return n.attempted=o.attempted,n.correct=o.correct,n});return o(`Saved student record for ${e.serviceId} to IndexedDB`),s}async restoreStudentRecord(e){try{await this.adapter.saveStudent(e),o(`Restored student record for ${e.serviceId} from a backup`)}catch(t){throw r("Failed to restore student record",t),t}}updateRecordWithAnswer(e,t,s,n,o,r={}){const i=e.pages[t]||{answers:[],state:"unstarted"};for(;i.answers.length<=s;)i.answers.push({answer:"",success:!1,timestamp:(new Date).toISOString()});i.answers[s]=function(e,t,s){const{answer:n,success:o,timestamp:r}=t;if(void 0!==e&&""!==e.answer.trim()&&void 0===e.attempts)return{answer:n,success:o,timestamp:r};const i=e?.attempts??0;if(!s||""===n.trim())return void 0===e?.firstSuccess?{answer:n,success:o,timestamp:r,attempts:i}:{answer:n,success:o,timestamp:r,attempts:i,firstSuccess:e.firstSuccess};const a=i+1;return{answer:n,success:o,timestamp:r,attempts:a,firstSuccess:1===a?o:e?.firstSuccess??o}}(i.answers[s],n,!0===r.commit);const a=(new Date).toISOString();return i.firstAttempted||(i.firstAttempted=a),i.lastAttempted=a,i.totalQuestions=o,i.state=Oe(i),{...e,pages:{...e.pages,[t]:i}}}updateRecordWithAnalysis(e,t,s,n,o,r={}){const i=e.pages[t]||{answers:[],state:"unstarted"},a=i.analysis||{tableId:s,cells:{}};a.cells[n]=o,void 0!==r.totalCells&&(a.totalCells=r.totalCells),r.label&&(a.labels={...a.labels,[n]:r.label});const d=(new Date).toISOString();return a.firstEdited||(a.firstEdited=d),a.lastEdited=d,i.analysis=a,i.state=Oe(i),e.pages[t]=i,e.updated=d,e}buildCache(e){return function(e){const t={totals:{total:0,answered:0,correct:0},pages:{}};for(const[s,n]of Object.entries(e.pages)){const e=T(0,n);t.pages[s]=e,t.totals.total+=e.total,t.totals.answered+=e.answered,t.totals.correct+=e.correct}return t}(e)}async getStudentsByRelease(e){try{return await this.adapter.getStudentsByRelease(e)}catch(t){throw r("Failed to get students by release",t),t}}async refreshCacheOnLogin(e){try{const t=await this.updateStudentRecord(e,e=>e);H(j,this.buildCache(t)),o(`Cache built from IndexedDB for ${e.serviceId}`)}catch{o("Failed to load from IndexedDB, initializing empty cache"),H(j,{totals:{total:0,answered:0,correct:0},pages:{}})}}async clearAll(){try{await this.adapter.clearAll(),o("Cleared all data from IndexedDB")}catch(e){throw r("Failed to clear all data",e),e}}},He=null,Be=null;function Fe(e){if(He&&!e)return He;if(He&&e&&Be!==e)return i(`Storage service already initialized with dbName="${Be}", ignoring new dbName="${e}"`),He;if(!He){if(!e)throw new Error("FATAL: dbName is required for first getStorageService() call");He=new Ue(e),Be=e}return He}function je(e,t,s){const n=new CustomEvent(e,{detail:t,bubbles:s?.bubbles??!0,composed:s?.composed??!0,cancelable:s?.cancelable??!1});return document.dispatchEvent(n)}function We(e,t,s,n){const o=new CustomEvent(t,{detail:s,bubbles:n?.bubbles??!0,composed:n?.composed??!0,cancelable:n?.cancelable??!1});return e.dispatchEvent(o)}async function Ve(e,t,s){const n=Fe();let o;try{o=await n.updateStudentRecord(e,t)}catch(a){return i("Failed to save student record to IndexedDB",a),s.onSavedDom?.(),null}H(j,n.buildCache(o)),s.onSavedDom?.();const r=je;for(const i of s.events(o))r(i.name,i.detail);return o}var Qe="qd-sr-only",Ke="qd-live-region",Ye=0;function Je(e,t){return e.id||(Ye++,e.id=`${t}-${Ye}`),e.id}function Ge(e,t,s,n,i=!1){const{debouncer:a,pageId:d,parsed:c}=t;a&&d&&c.questions[s]&&a.debounce(`save-answer-${s}`,()=>{!async function(e,t,s,n,i=!1){const{pageId:a,parsed:d,inputs:c}=t;if(!a||!c)return;const l=d.questions[s];if(!l)return;const u=U(F);if(!u)return void r("No active session found");const h=function(e,t){if(!t||""===t.trim())return!1;const s=t.trim();if("mcq"===e.kind)return s===e.correctAnswer;{const t=parseFloat(s),n=parseFloat(e.correctAnswer);if(isNaN(t)||isNaN(n))return!1;const o=e.tolerance??0;return Math.abs(t-n)<=o}}(l,n),p={answer:n.trim(),success:h,timestamp:(new Date).toISOString()},g=Fe(),m=d.questions.length;await Ve(u,e=>g.updateRecordWithAnswer(e,a,s,p,m,{commit:i}),{onSavedDom:()=>{const t=e.querySelector(`tbody tr:nth-child(${s+1})`)?.querySelector("td:nth-child(2)");t&&(i?(Ze(t,h),function(e){let t=document.getElementById(Ke);t||(t=document.createElement("div"),t.id=Ke,t.className=Qe,t.setAttribute("role","status"),t.setAttribute("aria-live","polite"),t.setAttribute("aria-atomic","true"),document.body.appendChild(t)),t.textContent="",t.textContent=e}(`Question ${s+1}: ${h?"correct":"incorrect"}`)):Xe(t))},events:e=>{const t=e.pages[a];return[{name:"qd:answer-saved",detail:{pageId:a,answer:p}},...t?[{name:"qd:state-changed",detail:{pageId:a,state:t.state}}]:[]]}}),o(`Answer saved for question ${s+1} on page ${a}: ${h?"correct":"incorrect"}`)}(e,t,s,n,i)},200)}function Ze(e,t){D(e,"qd-answer-correct","qd-answer-incorrect"),P(e,t?"qd-answer-correct":"qd-answer-incorrect");let s=e.querySelector(".qd-answer-feedback");s||(s=document.createElement("span"),s.className="qd-answer-feedback",e.appendChild(s)),s.replaceChildren();const n=document.createElement("span");n.setAttribute("aria-hidden","true"),n.textContent=t?"✓ Correct":"✗ Incorrect";const o=document.createElement("span");o.className=Qe,o.textContent=t?"Correct":"Incorrect",s.append(n,o);const r=e.querySelector("select, input");r&&r.setAttribute("aria-describedby",Je(s,"qd-feedback"))}function Xe(e){D(e,"qd-answer-correct","qd-answer-incorrect"),e.querySelector(".qd-answer-feedback")?.remove(),e.querySelector("select, input")?.removeAttribute("aria-describedby")}function et(e,t,s){let n=e.querySelector(".qd-input-error");n||(n=document.createElement("span"),n.className="qd-input-error",n.setAttribute("role","alert"),t.insertAdjacentElement("afterend",n)),n.textContent=s,t.setAttribute("aria-invalid","true"),t.setAttribute("aria-errormessage",Je(n,"qd-input-error"))}function tt(e,t){e.querySelector(".qd-input-error")?.remove(),t.removeAttribute("aria-invalid"),t.removeAttribute("aria-errormessage")}function st(e,t,s){const n={};return e&&""!==e.trim()||(n.name="Name required"),t?/^[a-zA-Z0-9]{2,10}$/.test(t)||(n.serviceId="Service ID must be 2-10 alphanumeric characters"):n.serviceId="Service ID required",s?/^\d{4}$/.test(s)||(n.pin="PIN must be exactly 4 digits"):n.pin="PIN required",n}function nt(e){return/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(e)}var ot="Enter a number, for example 1500";function rt(e){return function(e,t="display"){if(null==e)return console.warn("Invalid date provided to formatTimestamp:",e),"Invalid Date";const s="string"==typeof e?new Date(e):e;return isNaN(s.getTime())?(console.warn("Invalid date provided to formatTimestamp:",e),"Invalid Date"):"csv"===t?function(e){return e.toISOString()}(s):function(e){return`${e.toLocaleDateString("en-US",{month:"short"})} ${e.getDate()} ${e.getHours().toString().padStart(2,"0")}:${e.getMinutes().toString().padStart(2,"0")}`}(s)}(e,"display")}var it=globalThis,at=it.ShadowRoot&&(void 0===it.ShadyCSS||it.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,dt=Symbol(),ct=new WeakMap,lt=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==dt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(at&&void 0===e){const s=void 0!==t&&1===t.length;s&&(e=ct.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&ct.set(t,e))}return e}toString(){return this.cssText}},ut=(e,...t)=>{const s=1===e.length?e[0]:t.reduce((t,s,n)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[n+1],e[0]);return new lt(s,e,dt)},ht=at?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return(e=>new lt("string"==typeof e?e:e+"",void 0,dt))(t)})(e):e,{is:pt,defineProperty:gt,getOwnPropertyDescriptor:mt,getOwnPropertyNames:ft,getOwnPropertySymbols:vt,getPrototypeOf:bt}=Object,wt=globalThis,yt=wt.trustedTypes,xt=yt?yt.emptyScript:"",qt=wt.reactiveElementPolyfillSupport,$t=(e,t)=>e,St={toAttribute(e,t){switch(t){case Boolean:e=e?xt:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=null!==e;break;case Number:s=null===e?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch(e){s=null}}return s}},kt=(e,t)=>!pt(e,t),It={attribute:!0,type:String,converter:St,reflect:!1,useDefault:!1,hasChanged:kt};Symbol.metadata??=Symbol("metadata"),wt.litPropertyMetadata??=new WeakMap;var At=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=It){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),n=this.getPropertyDescriptor(e,s,t);void 0!==n&&gt(this.prototype,e,n)}}static getPropertyDescriptor(e,t,s){const{get:n,set:o}=mt(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:n,set(t){const r=n?.call(this);o?.call(this,t),this.requestUpdate(e,r,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??It}static _$Ei(){if(this.hasOwnProperty($t("elementProperties")))return;const e=bt(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty($t("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty($t("properties"))){const e=this.properties,t=[...ft(e),...vt(e)];for(const s of t)this.createProperty(s,e[s])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const e=this._$Eu(t,s);void 0!==e&&this._$Eh.set(e,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const e of s)t.unshift(ht(e))}else void 0!==e&&t.push(ht(e));return t}static _$Eu(e,t){const s=t.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,t)=>{if(at)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const s of t){const t=document.createElement("style"),n=it.litNonce;void 0!==n&&t.setAttribute("nonce",n),t.textContent=s.cssText,e.appendChild(t)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){const s=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,s);if(void 0!==n&&!0===s.reflect){const o=(void 0!==s.converter?.toAttribute?s.converter:St).toAttribute(t,s.type);this._$Em=e,null==o?this.removeAttribute(n):this.setAttribute(n,o),this._$Em=null}}_$AK(e,t){const s=this.constructor,n=s._$Eh.get(e);if(void 0!==n&&this._$Em!==n){const e=s.getPropertyOptions(n),o="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:St;this._$Em=n;const r=o.fromAttribute(t,e.type);this[n]=r??this._$Ej?.get(n)??r,this._$Em=null}}requestUpdate(e,t,s,n=!1,o){if(void 0!==e){const r=this.constructor;if(!1===n&&(o=this[e]),s??=r.getPropertyOptions(e),!((s.hasChanged??kt)(o,t)||s.useDefault&&s.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,s))))return;this.C(e,t,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:n,wrapped:o},r){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),!0!==o||void 0!==r)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),!0===n&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,s]of e){const{wrapped:e}=s,n=this[t];!0!==e||this._$AL.has(t)||void 0===n||this.C(t,void 0,s,n)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};At.elementStyles=[],At.shadowRootOptions={mode:"open"},At[$t("elementProperties")]=new Map,At[$t("finalized")]=new Map,qt?.({ReactiveElement:At}),(wt.reactiveElementVersions??=[]).push("2.1.2");var Ct=globalThis,Et=e=>e,Tt=Ct.trustedTypes,Lt=Tt?Tt.createPolicy("lit-html",{createHTML:e=>e}):void 0,Rt="$lit$",Nt=`lit$${Math.random().toFixed(9).slice(2)}$`,zt="?"+Nt,_t=`<${zt}>`,Pt=document,Dt=()=>Pt.createComment(""),Ot=e=>null===e||"object"!=typeof e&&"function"!=typeof e,Mt=Array.isArray,Ut="[ \t\n\f\r]",Ht=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Bt=/-->/g,Ft=/>/g,jt=RegExp(`>|${Ut}(?:([^\\s"'>=/]+)(${Ut}*=${Ut}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),Wt=/'/g,Vt=/"/g,Qt=/^(?:script|style|textarea|title)$/i,Kt=e=>(t,...s)=>({_$litType$:e,strings:t,values:s}),Yt=Kt(1),Jt=(Kt(2),Kt(3),Symbol.for("lit-noChange")),Gt=Symbol.for("lit-nothing"),Zt=new WeakMap,Xt=Pt.createTreeWalker(Pt,129);function es(e,t){if(!Mt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==Lt?Lt.createHTML(t):t}var ts=(e,t)=>{const s=e.length-1,n=[];let o,r=2===t?"<svg>":3===t?"<math>":"",i=Ht;for(let a=0;a<s;a++){const t=e[a];let s,d,c=-1,l=0;for(;l<t.length&&(i.lastIndex=l,d=i.exec(t),null!==d);)l=i.lastIndex,i===Ht?"!--"===d[1]?i=Bt:void 0!==d[1]?i=Ft:void 0!==d[2]?(Qt.test(d[2])&&(o=RegExp("</"+d[2],"g")),i=jt):void 0!==d[3]&&(i=jt):i===jt?">"===d[0]?(i=o??Ht,c=-1):void 0===d[1]?c=-2:(c=i.lastIndex-d[2].length,s=d[1],i=void 0===d[3]?jt:'"'===d[3]?Vt:Wt):i===Vt||i===Wt?i=jt:i===Bt||i===Ft?i=Ht:(i=jt,o=void 0);const u=i===jt&&e[a+1].startsWith("/>")?" ":"";r+=i===Ht?t+_t:c>=0?(n.push(s),t.slice(0,c)+Rt+t.slice(c)+Nt+u):t+Nt+(-2===c?a:u)}return[es(e,r+(e[s]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),n]},ss=class S{constructor({strings:e,_$litType$:t},s){let n;this.parts=[];let o=0,r=0;const i=e.length-1,a=this.parts,[d,c]=ts(e,t);if(this.el=S.createElement(d,s),Xt.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(n=Xt.nextNode())&&a.length<i;){if(1===n.nodeType){if(n.hasAttributes())for(const e of n.getAttributeNames())if(e.endsWith(Rt)){const t=c[r++],s=n.getAttribute(e).split(Nt),i=/([.?@])?(.*)/.exec(t);a.push({type:1,index:o,name:i[2],strings:s,ctor:"."===i[1]?as:"?"===i[1]?ds:"@"===i[1]?cs:is}),n.removeAttribute(e)}else e.startsWith(Nt)&&(a.push({type:6,index:o}),n.removeAttribute(e));if(Qt.test(n.tagName)){const e=n.textContent.split(Nt),t=e.length-1;if(t>0){n.textContent=Tt?Tt.emptyScript:"";for(let s=0;s<t;s++)n.append(e[s],Dt()),Xt.nextNode(),a.push({type:2,index:++o});n.append(e[t],Dt())}}}else if(8===n.nodeType)if(n.data===zt)a.push({type:2,index:o});else{let e=-1;for(;-1!==(e=n.data.indexOf(Nt,e+1));)a.push({type:7,index:o}),e+=Nt.length-1}o++}}static createElement(e,t){const s=Pt.createElement("template");return s.innerHTML=e,s}};function ns(e,t,s=e,n){if(t===Jt)return t;let o=void 0!==n?s._$Co?.[n]:s._$Cl;const r=Ot(t)?void 0:t._$litDirective$;return o?.constructor!==r&&(o?._$AO?.(!1),void 0===r?o=void 0:(o=new r(e),o._$AT(e,s,n)),void 0!==n?(s._$Co??=[])[n]=o:s._$Cl=o),void 0!==o&&(t=ns(e,o._$AS(e,t.values),o,n)),t}var os=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,n=(e?.creationScope??Pt).importNode(t,!0);Xt.currentNode=n;let o=Xt.nextNode(),r=0,i=0,a=s[0];for(;void 0!==a;){if(r===a.index){let t;2===a.type?t=new rs(o,o.nextSibling,this,e):1===a.type?t=new a.ctor(o,a.name,a.strings,this,e):6===a.type&&(t=new ls(o,this,e)),this._$AV.push(t),a=s[++i]}r!==a?.index&&(o=Xt.nextNode(),r++)}return Xt.currentNode=Pt,n}p(e){let t=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},rs=class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,n){this.type=2,this._$AH=Gt,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ns(this,e,t),Ot(e)?e===Gt||null==e||""===e?(this._$AH!==Gt&&this._$AR(),this._$AH=Gt):e!==this._$AH&&e!==Jt&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>Mt(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==Gt&&Ot(this._$AH)?this._$AA.nextSibling.data=e:this.T(Pt.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,n="number"==typeof s?this._$AC(e):(void 0===s.el&&(s.el=ss.createElement(es(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(t);else{const e=new os(n,this),s=e.u(this.options);e.p(t),this.T(s),this._$AH=e}}_$AC(e){let t=Zt.get(e.strings);return void 0===t&&Zt.set(e.strings,t=new ss(e)),t}k(e){Mt(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,n=0;for(const o of e)n===t.length?t.push(s=new k(this.O(Dt()),this.O(Dt()),this,this.options)):s=t[n],s._$AI(o),n++;n<t.length&&(this._$AR(s&&s._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=Et(e).nextSibling;Et(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}},is=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,n,o){this.type=1,this._$AH=Gt,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=o,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=Gt}_$AI(e,t=this,s,n){const o=this.strings;let r=!1;if(void 0===o)e=ns(this,e,t,0),r=!Ot(e)||e!==this._$AH&&e!==Jt,r&&(this._$AH=e);else{const n=e;let i,a;for(e=o[0],i=0;i<o.length-1;i++)a=ns(this,n[s+i],t,i),a===Jt&&(a=this._$AH[i]),r||=!Ot(a)||a!==this._$AH[i],a===Gt?e=Gt:e!==Gt&&(e+=(a??"")+o[i+1]),this._$AH[i]=a}r&&!n&&this.j(e)}j(e){e===Gt?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},as=class extends is{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===Gt?void 0:e}},ds=class extends is{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==Gt)}},cs=class extends is{constructor(e,t,s,n,o){super(e,t,s,n,o),this.type=5}_$AI(e,t=this){if((e=ns(this,e,t,0)??Gt)===Jt)return;const s=this._$AH,n=e===Gt&&s!==Gt||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,o=e!==Gt&&(s===Gt||n);n&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ls=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){ns(this,e)}};(0,Ct.litHtmlPolyfillSupport)?.(ss,rs),(Ct.litHtmlVersions??=[]).push("3.3.3");var us=globalThis,hs=class extends At{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,s)=>{const n=s?.renderBefore??t;let o=n._$litPart$;if(void 0===o){const e=s?.renderBefore??null;n._$litPart$=o=new rs(t.insertBefore(Dt(),e),e,void 0,s??{})}return o._$AI(e),o})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Jt}};hs._$litElement$=!0,hs.finalized=!0,us.litElementHydrateSupport?.({LitElement:hs}),(0,us.litElementPolyfillSupport)?.({LitElement:hs}),(us.litElementVersions??=[]).push("4.2.2");var ps=e=>(t,s)=>{void 0!==s?s.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},gs={attribute:!0,type:String,converter:St,reflect:!1,hasChanged:kt},ms=(e=gs,t,s)=>{const{kind:n,metadata:o}=s;let r=globalThis.litPropertyMetadata.get(o);if(void 0===r&&globalThis.litPropertyMetadata.set(o,r=new Map),"setter"===n&&((e=Object.create(e)).wrapped=!0),r.set(s.name,e),"accessor"===n){const{name:n}=s;return{set(s){const o=t.get.call(this);t.set.call(this,s),this.requestUpdate(n,o,e,!0,s)},init(t){return void 0!==t&&this.C(n,void 0,e,t),t}}}if("setter"===n){const{name:n}=s;return function(s){const o=this[n];t.call(this,s),this.requestUpdate(n,o,e,!0,s)}}throw Error("Unsupported decorator location: "+n)};function fs(e){return(t,s)=>"object"==typeof s?ms(e,t,s):((e,t,s)=>{const n=t.hasOwnProperty(s);return t.constructor.createProperty(s,e),n?Object.getOwnPropertyDescriptor(t,s):void 0})(e,t,s)}function vs(e){return fs({...e,state:!0,attribute:!1})}var bs=(e,t,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,s),s);function ws(e,t){return(s,n,o)=>{const r=t=>t.renderRoot?.querySelector(e)??null;if(t){const{get:e,set:t}="object"==typeof n?s:o??(()=>{const e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return bs(s,n,{get(){let s=e.call(this);return void 0===s&&(s=r(this),(null!==s||this.hasUpdated)&&t.call(this,s)),s}})}return bs(s,n,{get(){return r(this)}})}}function ys(e,t,s,n){var o,r=arguments.length,i=r<3?t:null===n?n=Object.getOwnPropertyDescriptor(t,s):n;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)i=Reflect.decorate(e,t,s,n);else for(var a=e.length-1;a>=0;a--)(o=e[a])&&(i=(r<3?o(i):r>3?o(t,s,i):o(t,s))||i);return r>3&&i&&Object.defineProperty(t,s,i),i}var xs=class extends hs{constructor(...e){super(...e),this.answers=[]}static{this.styles=ut`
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

    /* The -strong text colours (5:1 and more on this panel); the old fallbacks
       were 2.97:1 and 4.29:1, and right or wrong was shown by colour alone
       (audit F7) */
    .qd-student-answer.qd-correct {
      color: var(--qd-color-success-strong, #1a6b2d);
    }

    .qd-student-answer.qd-incorrect {
      color: var(--qd-color-danger-strong, #b02a37);
    }

    .qd-mark {
      display: inline-block;
      width: 1.2em;
      font-weight: 700;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .qd-student-name {
      font-weight: 600;
    }

    .qd-student-answer-text {
      margin: 0 4px;
    }

    .qd-timestamp {
      color: var(--qd-color-text-muted, #555);
      font-size: 11px;
      margin-left: 8px;
    }
  `}render(){return this.answers.map(e=>Yt`<div class="qd-student-answer ${e.cssClass}">
          <span class="qd-mark" aria-hidden="true">${e.success?"✓":"✗"}</span>
          <span class="sr-only">${e.success?"correct":"incorrect"}</span>
          <span class="qd-student-name">${e.name} (${e.maskedServiceId})</span>:
          <span class="qd-student-answer-text">${e.answer}</span>
          <span class="qd-timestamp">${e.formattedTimestamp}</span>
        </div>`)}};async function qs(e,t){const{pageId:s,parsed:n}=t;if(!s)return;const i=U(F);if(!i)return;const a=Fe();try{const t=await a.getStudentsByRelease(i.release);if(0===t.length)return o("No student data available for this release"),void alert("No student data available for this release. Students need to log in and answer questions first.");const r=e.querySelector("tbody");if(!r)return;const d=Array.from(r.querySelectorAll("tr"));n.questions.forEach((e,n)=>{const o=d[n];if(!o)return;const r=Array.from(o.querySelectorAll("td"))[1];if(!r)return;const i=r.querySelector(".qd-student-answers");i&&i.remove();const a=function(e,t,s){const n=[];for(const o of e){const e=o.pages[t];if(!e||!e.answers)continue;const r=e.answers[s];r&&n.push({name:o.name,maskedServiceId:o.serviceId.slice(-4),answer:r.answer,success:r.success,formattedTimestamp:rt(r.timestamp),cssClass:r.success?"qd-correct":"qd-incorrect"})}return n}(t,s,n);if(a.length>0){const e=document.createElement("qd-student-answers");e.classList.add("qd-student-answers"),e.answers=a,r.appendChild(e)}}),o(`Displayed student answers for ${t.length} students on page ${s}`)}catch(d){r("Failed to load student answers",d)}}function $s(e){e.querySelectorAll(".qd-student-answers").forEach(e=>e.remove()),o("Hid student answers from quiz table")}ys([fs({attribute:!1})],xs.prototype,"answers",void 0),xs=ys([ps("qd-student-answers")],xs);var Ss=new WeakMap;function ks(e,t){const s=Ss.get(e);let n;if(s){if(s.interactive||!t.interactive)return o("Quiz table already enhanced, skipping"),!0;o("Upgrading quiz table from non-interactive to interactive mode"),n=s.parsed}else{const t=I();if(function(e,t){return!$(t)&&Array.from(e.querySelectorAll("tbody td")).some(e=>q(e.textContent??""))}(e,t))return r("Quiz table has encoded answers but #qd-answer-key is missing or invalid; table not enhanced"),!1;n=E(e,t),n.errors&&n.errors.length>0&&r("Quiz table has validation errors:",n.errors)}const i={parsed:n,interactive:t.interactive,pageId:t.pageId};if(t.interactive){if(!t.pageId)return r("Interactive mode requires pageId option"),!1;o(`Preparing interactive enhancement for pageId: ${t.pageId}`),i.debouncer=new L,i.inputs=[]}if(Ss.set(e,i),t.interactive){const t=function(e,t){const{parsed:s,pageId:n,debouncer:i}=t;if(!n||!i)return r("Interactive mode requires pageId and debouncer"),!1;if(function(e){const t=e.querySelectorAll("thead th, thead td");t[1]&&D(t[1],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td");t[1]&&D(t[1],"qd-hidden")})}(e),function(e){const t=e.querySelectorAll("thead th, thead td")[1];t&&(pe.has(e)||pe.set(e,t.textContent??""),t.textContent="Your answer")}(e),me(e,!1),he(e),!U(F))return r("No active session found"),!1;let a=U(j);a?o(`Cache loaded: ${a.totals.total} total questions, ${Object.keys(a.pages).length} pages`):(o("No cache found, creating empty cache"),a={totals:{total:0,answered:0,correct:0},pages:{}});const d=s.questions.length;a=function(e,t,s){const n=e.pages[t];if(n&&n.total>=s)return e;const o=s-(n?.total||0),r={state:n?.state||"unstarted",total:s,answered:n?.answered||0,correct:n?.correct||0,last:n?.last,answers:n?.answers,analysis:n?.analysis};return{totals:{total:e.totals.total+o,answered:e.totals.answered,correct:e.totals.correct},pages:{...e.pages,[t]:r}}}(a,n,d),H(j,a);const c=a?.pages[n],l=c?.answers||[];o(`Page ${n}: ${l.length} existing answers, state: ${c?.state||"none"}`);const u=e.querySelector("tbody");if(!u)return r("Quiz table has no tbody element"),!1;const h=Array.from(u.querySelectorAll("tr")),p=[];s.questions.forEach((s,n)=>{const r=h[n];if(!r)return;const i=Array.from(r.querySelectorAll("td"));if(3!==i.length)return;const a=i[0],d=i[1];if(!a||!d)return;const c=l[n];c&&c.answer&&o(`Q${n+1}: Pre-filling with "${c.answer}" (${c.success?"correct":"incorrect"})`);const u=fe(s,c);p.push(u),u.setAttribute("aria-labelledby",Je(a,"qd-question")),D(d,"qd-answer-correct","qd-answer-incorrect"),d.textContent="",d.appendChild(u),c&&Ze(d,c.success),u instanceof HTMLSelectElement?function(e,t,s,n){let o=t,r=!1,i=!1;const a=()=>{i=!1,e.value!==o&&""!==e.value&&(o=e.value,s(e.value))};e.addEventListener("keydown",e=>{"Enter"!==e.key?As.has(e.key)||(r=!0,setTimeout(()=>{r=!1},0)):i&&a()}),e.addEventListener("change",()=>{if(r)return i=!0,void n();a()}),e.addEventListener("blur",()=>{i&&a()})}(u,u.value,s=>{Ge(e,t,n,s,!0)},()=>Xe(d)):(u.inputMode="decimal",u.addEventListener("input",()=>{const s=u.value.trim();!function(e){return/[^0-9+\-.\s]/.test(e)}(s)?(tt(d,u),(""===s||nt(s))&&Ge(e,t,n,u.value)):et(d,u,ot)}),u.addEventListener("blur",()=>{const e=u.value.trim();""===e||nt(e)||et(d,u,ot)}),u.addEventListener("change",()=>{nt(u.value.trim())&&Ge(e,t,n,u.value,!0)}))}),t.inputs=p;const g=()=>{qs(e,t)},m=()=>{$s(e)};document.addEventListener("qd:instructor-show-answers",g),document.addEventListener("qd:instructor-hide-answers",m);const f=de(),v="true"===sessionStorage.getItem(M);f&&v&&qs(e,t);const b=()=>{if(e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td")[1];if(!t)return;Xe(t);const s=t.querySelector("select, input");s&&tt(t,s)}),t.inputs)for(const e of t.inputs)e instanceof HTMLSelectElement?e.selectedIndex=0:e instanceof HTMLInputElement&&(e.value="");$s(e)},w=()=>{b(),me(e,!0),o("Cleared student UI state from quiz table on logout")},y=()=>{b(),me(e,!1),o("Reset quiz table UI on login")};return document.addEventListener("qd:logout",w),document.addEventListener("qd:login",y),t.cleanupInstructorListeners=()=>{document.removeEventListener("qd:instructor-show-answers",g),document.removeEventListener("qd:instructor-hide-answers",m),document.removeEventListener("qd:logout",w),document.removeEventListener("qd:login",y)},P(e,"qd-quiz-interactive"),o(`Quiz table enhanced in interactive mode for page ${n}`),!0}(e,i);return t?o(`Interactive enhancement succeeded for table with ${n.questions.length} questions`):r("Interactive enhancement failed"),t}return function(e){return function(e){const t=e.querySelector("colgroup");t&&t.remove()}(e),ue(e),he(e),me(e,!0),P(e,"qd-quiz-non-interactive"),o("Quiz table enhanced in non-interactive mode"),!0}(e)}function Is(e){return Ss.get(e)}var As=new Set(["Enter","Tab","Escape","Shift","Control","Alt","Meta"]);function Cs(e,t=16){let s=5381;for(let o=0;o<e.length;o++){s=(s<<5)+s+e.charCodeAt(o),s&=s}const n=Math.abs(s).toString(16).padStart(8,"0");return n.repeat(Math.ceil(t/n.length)).substring(0,t)}function Es(e){return e.classList.contains("interactive")}function Ts(e){const t=[];e.querySelector("tbody")||t.push("Analysis table must have a tbody element");const s=R(e);0===s.length&&t.push("Analysis table must have at least one row");const n=function(e){const t=R(e),s=t[0],n=s?N(s).length:0,o=e.className||"qd-analysis";return Cs(`${t.length}x${n}:${o}`,16)}(e),o=[];return s.forEach((e,t)=>{N(e).forEach((e,s)=>{if(Es(e)){const n=function(e,t,s){return`R${e}C${t}#f:${Cs(s.replace(/\s+/g," ").trim(),8)}`}(t,s,z(e));o.push({row:t,col:s,key:n})}})}),{element:e,tableId:n,editableCells:o,errors:t.length>0?t:void 0}}function Ls(e,t,s){const{debouncer:n,pageId:i}=e;if(!n||!i)return;const a=z(t),d=function(e){const t=e.getAttribute("aria-labelledby");return(t?document.getElementById(t)?.textContent:void 0)?.replace(/\s+/g," ").trim().replace(/:$/,"").trim()||void 0}(t);n.debounce(`save-cell-${s}`,()=>{!async function(e,t,s,n){const{pageId:i,parsed:a}=e;if(!i)return;const d=U(F);if(!d)return void r("No active session found");const c=Fe();await Ve(d,e=>c.updateRecordWithAnalysis(e,i,a.tableId,t,s,{totalCells:a.editableCells.length,label:n}),{events:()=>[{name:"qd:analysis-saved",detail:{pageId:i,tableId:a.tableId,cellKey:t,content:s}}]}),o(`Analysis cell saved for ${t} on page ${i}`)}(e,s,a,d)},500)}var Rs=class extends hs{constructor(...e){super(...e),this.entries=[]}static{this.styles=ut`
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
      /* Muted text: the subtle grey was 1.81:1 on the analysis cell's yellow
         (audit F7) */
      color: var(--qd-color-text-muted, #555);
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
  `}render(){return 0===this.entries.length?(this.setAttribute("data-empty",""),Yt`<div class="qd-no-entries">(No entries yet)</div>`):(this.removeAttribute("data-empty"),(e=this.entries,[...e].sort((e,t)=>{const s=new Date(e.timestamp).getTime();return new Date(t.timestamp).getTime()-s})).map(e=>{const t=e.serviceId.slice(-4),s=rt(e.timestamp);return Yt`<div class="qd-entry">
        <span class="qd-entry-name">${e.name} (${t}) • ${s}: </span>
        <span class="qd-entry-content">${e.content}</span>
      </div>`}));var e}};async function Ns(e,t){const s=t.pageId||function(){const e=document.body.dataset.pageId;return e||((window.location.pathname.split("/").pop()||"").replace(".html","")||void 0)}();if(!s)return void i("Cannot show student entries: page ID not found");const n=U(F);if(!n)return void i("Cannot show student entries: no active session");const a=Fe();let d;try{d=await a.getStudentsByRelease(n.release)}catch(h){return void r("Failed to load students for instructor view:",h)}const c=function(e,t){const s={};return e.forEach(e=>{const n=e.pages[t];if(!n||!n.analysis)return;const{cells:o}=n.analysis,r=n.analysis.lastEdited||e.updated;Object.entries(o).forEach(([t,n])=>{s[t]||(s[t]=[]),s[t].push({serviceId:e.serviceId,name:e.name,content:n,timestamp:r})})}),s}(d,s),{editableCells:l}=t.parsed,u=R(e);l.forEach(({row:e,col:t,key:s})=>{const n=u[e];if(!n)return;const o=N(n)[t];if(!o)return;const r=function(e){const t=document.createElement("qd-student-entries");return t.entries=e,t}(c[s]||[]);r.setAttribute("data-qd-student-entries","true");const i=o.querySelector("[data-qd-student-entries]");i&&i.remove(),o.appendChild(r)}),o(`Displayed student entries for ${l.length} cells`)}function zs(e){e.querySelectorAll("[data-qd-student-entries]").forEach(e=>e.remove()),o("Hidden student entries from analysis table")}ys([fs({attribute:!1})],Rs.prototype,"entries",void 0),Rs=ys([ps("qd-student-entries")],Rs);var _s=new WeakMap;function Ps(e,t){const s=Ts(e);s.errors&&s.errors.length>0&&r("Analysis table has validation errors:",s.errors);const n={parsed:s,interactive:t.interactive,pageId:t.pageId};if(t.interactive){if(!t.pageId)return r("Interactive mode requires pageId option"),!1;n.debouncer=new L,n.cellKeyMap=new Map}return _s.set(e,n),t.interactive?function(e,t){const{parsed:s,pageId:n,debouncer:i,cellKeyMap:a}=t;if(!n||!i||!a)return r("Interactive mode requires pageId, debouncer, and cellKeyMap"),!1;if(!U(F))return r("No active session found"),!1;const d=((U(j)?.pages[n])?.analysis)?.cells||{},c=R(e);return s.editableCells.forEach(({row:s,col:n,key:o})=>{const i=c[s];if(!i)return;const l=N(i),u=l[n];if(!u)return;if(!Es(u))return void r(`Cell at R${s}C${n} is no longer editable`);a.set(u,o),d[o]&&(u.textContent=d[o]),u.contentEditable="true",P(u,"qd-editable"),u.setAttribute("role","textbox"),u.setAttribute("aria-multiline","true");const h=[Ds(l,n),Os(e,n)].filter(e=>void 0!==e);h.length>0&&u.setAttribute("aria-labelledby",h.map(e=>Je(e,"qd-analysis-label")).join(" ")),u.addEventListener("input",()=>{Ls(t,u,o)})}),P(e,"qd-analysis-interactive"),o(`Analysis table enhanced in interactive mode for page ${n}`),!0}(e,n):function(e){P(e,"qd-analysis-non-interactive");const t=()=>{const t=_s.get(e);t&&Ns(e,t)},s=()=>{zs(e)};return document.addEventListener("qd:instructor-show-answers",t),document.addEventListener("qd:instructor-hide-answers",s),o("Analysis table enhanced in non-interactive mode with instructor view support"),!0}(e)}function Ds(e,t){for(let s=0;s<t;s++){const t=e[s];if(t&&!Es(t)&&t.textContent?.trim())return t}}function Os(e,t){const s=e.tHead?.rows[0]?.cells[t];return s?.textContent?.trim()?s:void 0}function Ms(e,t,s={}){s.addInstructorClass&&e.classList.add("qd-quiz-instructor"),e.querySelectorAll("td:nth-child(2), th:nth-child(2)").forEach(e=>{e.classList.remove("qd-hidden")}),e.querySelectorAll("tbody td:nth-child(2)").forEach((e,s)=>{const n=t.parsed.questions[s];n&&e instanceof HTMLTableCellElement&&(e.textContent=n.correctAnswer)}),function(e){const t=e.querySelectorAll("thead th, thead td");t[2]&&D(t[2],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td")[2];if(t){D(t,"qd-hidden");const e=le.get(t);if(void 0!==e&&(t.innerHTML=e),q(t.textContent??""))try{t.textContent=C(t.textContent??"",I())}catch{}}})}(e),function(e){const t=pe.get(e),s=e.querySelectorAll("thead th, thead td")[1];s&&void 0!==t&&(s.textContent=t)}(e),me(e,!1);const n=()=>{qs(e,t)};document.addEventListener("qd:instructor-show-answers",n),document.addEventListener("qd:instructor-hide-answers",()=>{$s(e)}),"true"===sessionStorage.getItem("qd/instructor/showAnswers")&&n()}function Us(e){const t=(e??window.location.pathname).split(/[?#]/)[0]??"";return t.substring(t.lastIndexOf("/")+1).replace(/\.html?$/i,"")}function Hs(){const e=Us();if(!e)return void o("No pageId found, skipping table upgrade to interactive mode");if(de())return void function(e){o("Instructor session detected, tables remain in non-interactive mode with answers visible"),document.querySelectorAll("table.qd-quiz").forEach(t=>{const s=Is(t);s&&(s.pageId=e,Ms(t,s))})}(e);const t=document.querySelectorAll("table.qd-quiz");t.length>0&&(o(`Upgrading ${t.length} quiz table(s) to interactive mode...`),t.forEach(t=>ks(t,{interactive:!0,pageId:e})));const s=document.querySelectorAll("table.qd-analysis");s.length>0&&(o(`Upgrading ${s.length} analysis table(s) to interactive mode...`),s.forEach(t=>Ps(t,{interactive:!0,pageId:e})))}var Bs=class{constructor(){this.listeners=new Map}initialize(){this.registerLoginHandlers(),this.registerLogoutHandlers(),this.registerAnswerHandlers(),this.registerStateHandlers(),this.registerInstructorHandlers(),this.registerDataHandlers(),o("Event coordinator initialized")}registerLoginHandlers(){this.addEventListener("qd:login",e=>{(async()=>{const t=e.detail;if(o(`Login event: ${t.serviceId} (${t.name})`),"INSTRUCTOR"===t.serviceId)return void o("Instructor login - skipping student record handling");const s=U(F);s?(await Fe().refreshCacheOnLogin(s),this.dispatchEvent("qd:cache-rebuild",{}),Hs()):o("No session found in storage, skipping cache rebuild")})()})}registerLogoutHandlers(){this.addEventListener("qd:logout",e=>{o(`Logout event: ${e.detail.serviceId}`),document.querySelectorAll("table.qd-quiz").forEach(e=>{!function(e){const t=Ss.get(e);t&&(t.interactive=!1,t.pageId=void 0,t.inputs=void 0,t.cleanupInstructorListeners?.(),t.cleanupInstructorListeners=void 0,ue(e),he(e),D(e,"qd-quiz-interactive"),me(e,!0),o("Quiz table reset to non-interactive mode"))}(e)}),document.querySelectorAll("table.qd-analysis").forEach(e=>{!function(e){const t=_s.get(e);t&&(zs(e),t.interactive&&(e.querySelectorAll(".qd-editable").forEach(e=>{e instanceof HTMLTableCellElement&&(e.contentEditable="false",e.classList.remove("qd-editable"),e.textContent="")}),e.classList.remove("qd-analysis-interactive"),t.debouncer?.cancelAll()),t.interactive=!1,t.pageId=void 0,t.debouncer=void 0,t.cellKeyMap=void 0,o("Reset analysis table to non-interactive mode"))}(e)}),this.dispatchEvent("qd:cache-clear",{})})}registerAnswerHandlers(){this.addEventListener("qd:answer-saved",e=>{const t=e.detail;o(`Answer saved: ${t.pageId} Q${t.questionIndex} = ${t.answer} (${t.success?"correct":"incorrect"})`),this.dispatchEvent("qd:cache-update",{pageId:t.pageId})})}registerStateHandlers(){this.addEventListener("qd:state-changed",e=>{const t=e.detail;o(`State changed: ${t.pageId} → ${t.state}`),this.dispatchEvent("qd:badge-update",{pageId:t.pageId,state:t.state})})}registerInstructorHandlers(){this.addEventListener("qd:instructor-unlock",e=>{o(`Instructor mode unlocked at ${e.detail.unlockTime}`)}),this.addEventListener("qd:instructor-lock",()=>{o("Instructor mode locked")})}registerDataHandlers(){this.addEventListener("qd:data-cleared",e=>{o(`All data cleared at ${e.detail.timestamp}`),this.dispatchEvent("qd:cache-clear",{})})}addEventListener(e,t){document.addEventListener(e,t);const s=this.listeners.get(e)||[];s.push(t),this.listeners.set(e,s)}dispatchEvent(e,t){const s=new CustomEvent(e,{detail:t,bubbles:!0,composed:!0});document.dispatchEvent(s)}cleanup(){for(const[e,t]of this.listeners)for(const s of t)document.removeEventListener(e,s);this.listeners.clear(),o("Event coordinator cleaned up")}},Fs=class{createSession(e,t,s){const n=new Date,r=n.toISOString(),i={serviceId:e,name:t,release:s,loginTime:r,lastActivity:r,expiresAt:new Date(n.getTime()+B).toISOString(),instructorUnlocked:!1};return this.saveSession(i),o(`Session created for ${e} (${t})`),this.emitEvent("qd:login",{serviceId:e,name:t,release:s,loginTime:r}),i}getSession(){try{const e=sessionStorage.getItem(F);if(!e)return null;const t=JSON.parse(e);return t.serviceId&&t.release&&t.expiresAt?t:(i("Invalid session data, missing required fields"),null)}catch(e){return r("Failed to parse session data",e),null}}updateActivity(){const e=this.getSession();if(!e)return;const t=new Date;e.lastActivity=t.toISOString(),e.expiresAt=new Date(t.getTime()+B).toISOString(),this.saveSession(e)}isExpired(){const e=this.getSession();return!e||function(e,t=new Date){const s=new Date(e);return!!isNaN(s.getTime())||t>=s}(e.expiresAt)}clearSession(){const e=this.getSession();sessionStorage.removeItem(F),sessionStorage.removeItem(j),se=!1,sessionStorage.removeItem(W),sessionStorage.removeItem(M),e&&(o(`Session cleared for ${e.serviceId}`),this.emitEvent("qd:logout",{serviceId:e.serviceId,timestamp:(new Date).toISOString()}))}unlockInstructor(){const e=this.getSession();e&&(e.instructorUnlocked=!0,e.unlockTime=(new Date).toISOString(),this.saveSession(e),o("Instructor mode unlocked"),this.emitEvent("qd:instructor-unlock",{timestamp:e.unlockTime}))}lockInstructor(){const e=this.getSession();e&&(e.instructorUnlocked=!1,delete e.unlockTime,this.saveSession(e),o("Instructor mode locked"),this.emitEvent("qd:instructor-lock",{timestamp:(new Date).toISOString()}))}isInstructorUnlocked(){return!0===this.getSession()?.instructorUnlocked}getCache(){try{const e=sessionStorage.getItem(j);return e?JSON.parse(e):null}catch(e){return r("Failed to parse cache data",e),null}}saveCache(e){try{sessionStorage.setItem(j,JSON.stringify(e))}catch(t){r("Failed to save cache",t)}}clearCache(){sessionStorage.removeItem(j)}saveSession(e){try{sessionStorage.setItem(F,JSON.stringify(e))}catch(t){r("Failed to save session",t)}}emitEvent(e,t){try{const s=new CustomEvent(e,{detail:t,bubbles:!0});document.dispatchEvent(s)}catch(s){r(`Failed to emit event ${e}`,s)}}},js=ut`
  button,
  input,
  textarea {
    font-family: inherit;
  }
`,Ws=class extends hs{constructor(...e){super(...e),this.seconds=60,this.handleStay=()=>{this.dispatchEvent(new CustomEvent("qd:stay-logged-in",{bubbles:!0,composed:!0}))}}static{this.styles=ut`
    ${js}

    :host {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10002;
      max-width: calc(100vw - 32px);
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    .warning {
      padding: 12px 16px;
      background: var(--qd-color-warning-tint, #fff3e0);
      color: var(--qd-color-text, #333);
      border: 2px solid var(--qd-color-warning-strong, #b26a00);
      border-radius: 4px;
      box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0, 0, 0, 0.2));
    }

    h2 {
      margin: 0 0 4px;
      font-size: 15px;
    }

    p {
      margin: 0 0 8px;
      font-size: 13px;
    }

    button {
      min-height: 32px;
      padding: 6px 14px;
      border: none;
      border-radius: 4px;
      background: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
      font-size: 13px;
      cursor: pointer;
    }

    button:focus-visible {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }
  `}firstUpdated(){this.renderRoot.querySelector("button")?.focus()}render(){return Yt`
      <div
        class="warning"
        role="alertdialog"
        aria-modal="false"
        aria-labelledby="timeout-title"
        aria-describedby="timeout-text"
      >
        <h2 id="timeout-title">Your session is about to end</h2>
        <p id="timeout-text">
          You will be logged out in ${this.seconds} seconds because nothing has happened on the
          page. Your answers are saved.
        </p>
        <button type="button" @click=${this.handleStay}>Stay logged in</button>
      </div>
    `}};ys([fs({type:Number})],Ws.prototype,"seconds",void 0),Ws=ys([ps("qd-timeout-warning")],Ws);var Vs=class{constructor(){this.activityTrackingActive=!1,this.handleLogin=()=>{const e=this.sessionService.getSession();e&&(this.scheduleExpiryCheck(e),this.setupActivityTracking())},this.handleStayLoggedIn=()=>{this.sessionService.updateActivity();const e=this.sessionService.getSession();e?this.scheduleExpiryCheck(e):this.hideWarning()},this.sessionService=new Fs}initialize(){const e=this.sessionService.getSession();if(e){if(o(`Existing session loaded for ${e.serviceId}`),this.sessionService.isExpired())return i("Session expired, clearing"),void this.expireSession();this.scheduleExpiryCheck(e),this.setupActivityTracking()}else o("No existing session found");document.addEventListener("qd:login",this.handleLogin)}expireSession(){this.hideWarning(),sessionStorage.setItem(K,(new Date).toISOString()),document.dispatchEvent(new CustomEvent("qd:session-expired",{bubbles:!0,composed:!0})),this.sessionService.clearSession()}scheduleExpiryCheck(e){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId);const t=(new Date).getTime(),s=new Date(e.expiresAt).getTime()-t;s<=0?this.expireSession():(this.expiryTimeoutId=window.setTimeout(()=>{o("Session expired (timeout)"),this.expireSession()},s),this.hideWarning(),void 0!==this.warningTimeoutId&&window.clearTimeout(this.warningTimeoutId),this.warningTimeoutId=window.setTimeout(()=>this.showWarning(Math.round(Math.min(s,6e4)/1e3)),Math.max(0,s-6e4)))}showWarning(e){if(this.warning||!this.sessionService.getSession())return;const t=document.createElement("qd-timeout-warning");t.seconds=e,t.addEventListener("qd:stay-logged-in",this.handleStayLoggedIn),document.body.appendChild(t),this.warning=t}hideWarning(){this.warning?.remove(),this.warning=void 0}setupActivityTracking(){if(this.activityTrackingActive)return;this.activityTrackingActive=!0;const e=()=>{if(!this.sessionService.getSession())return;this.sessionService.updateActivity();const e=this.sessionService.getSession();e&&this.scheduleExpiryCheck(e)};let t;const s=s=>{this.warning&&s.composedPath().includes(this.warning)||(void 0!==t&&window.clearTimeout(t),t=window.setTimeout(()=>{e()},5e3))};["click","keydown","scroll","mousemove","focusin"].forEach(e=>{document.addEventListener(e,s,{passive:!0})})}cleanup(){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId),void 0!==this.warningTimeoutId&&window.clearTimeout(this.warningTimeoutId),this.hideWarning(),document.removeEventListener("qd:login",this.handleLogin)}getSessionService(){return this.sessionService}},Qs=ut`
  ${js}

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
    /* Wraps at narrow widths so the title's buttons stay on screen (audit F10) */
    flex-wrap: wrap;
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
    flex: 0 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    margin: 0 0 0 auto;
    font-size: 15px;
    font-weight: 600;
    color: var(--qd-color-text, #333);
  }

  .login-form {
    display: flex;
    gap: 6px;
    align-items: flex-end;
    flex-wrap: wrap;
  }

  /* Visible labels: a placeholder vanishes as soon as the student types (audit F12) */
  .field {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .field-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--qd-color-text, #333);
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
    box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.45));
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
      align-items: stretch;
    }

    input,
    input.pin-input,
    button {
      width: 100%;
      max-width: none;
      box-sizing: border-box;
    }
  }
`;function Ks(e){return Boolean(e.pinHash&&e.pinHash.length>0)}function Ys(e){return Array.from(e).map(e=>e.toString(16).padStart(2,"0")).join("")}function Js(e){const t=new Uint8Array(new ArrayBuffer(e.length/2));for(let s=0;s<t.length;s++)t[s]=parseInt(e.substring(2*s,2*s+2),16);return t}async function Gs(e,t,s){const n=await crypto.subtle.importKey("raw",(new TextEncoder).encode(e),"PBKDF2",!1,["deriveBits"]),o=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Js(t),iterations:s},n,256);return Ys(new Uint8Array(o))}async function Zs(e,t=G){const s=Ys(crypto.getRandomValues(new Uint8Array(Z)));return{pinHash:await Gs(e,s,t),pinSalt:s,pinIterations:t,pinKdf:"pbkdf2-sha256"}}function Xs(e){return`${V}:${e}`}function en(e){const t=Xs(e),s=sessionStorage.getItem(t);if(!s)return null;try{return JSON.parse(s)}catch{return null}}function tn(e){const t=en(e);if(!t||!t.lockoutUntil)return{isLocked:!1,remainingMs:0};const s=new Date(t.lockoutUntil).getTime(),n=Date.now();return s>n?{isLocked:!0,remainingMs:s-n}:(sn(e),{isLocked:!1,remainingMs:0})}function sn(e){const t=en(e);t&&t.attempts>0&&o(`Cleared ${t.attempts} failed PIN attempts for ${s(e)} on successful login`);const n=Xs(e);sessionStorage.removeItem(n)}function nn(e){const t=en(e);return t?tn(e).isLocked?0:Math.max(0,Y-t.attempts):Y}var on=class{async loginStudent(e){const{serviceId:t,name:n,pin:r,release:a,dbName:d}=e,c=tn(t);if(c.isLocked)return{kind:"lockout",lockoutMs:c.remainingMs};try{const e=Pe(d);await e.init();const c=await e.getStudent(a,t);if(c){if(!Ks(c)){const s=await Zs(r);return await e.updateStudent(a,t,e=>function(e,t){return{...e,schema:3,...t,pinCreatedAt:(new Date).toISOString()}}(e??c,s)),{kind:"pin-created",serviceId:t,name:n,release:a}}if(!(await async function(e,t){const s=t.pinHash??"";return!!(s&&"pbkdf2-sha256"===t.pinKdf&&t.pinSalt&&t.pinIterations)&&function(e,t){if(e.length!==t.length)return!1;let s=0;for(let n=0;n<e.length;n++)s|=e.charCodeAt(n)^t.charCodeAt(n);return 0===s}(await Gs(e,t.pinSalt,t.pinIterations),s)}(r,c))){const e=function(e){const t=(new Date).toISOString();let n=en(e);if(n||(n={serviceId:e,attempts:0,lockoutUntil:null,lastAttempt:t}),n.attempts+=1,n.lastAttempt=t,n.attempts>=Y){const t=new Date(Date.now()+J);n.lockoutUntil=t.toISOString(),i(`PIN lockout triggered for ${s(e)} after ${n.attempts} failed attempts`)}else o(`Failed PIN attempt ${n.attempts}/${Y} for ${s(e)}`);const r=Xs(e);return sessionStorage.setItem(r,JSON.stringify(n)),n}(t);return e.lockoutUntil?{kind:"lockout",lockoutMs:new Date(e.lockoutUntil).getTime()-Date.now()}:{kind:"bad-pin",remaining:nn(t)}}return sn(t),{kind:"pin-verified",serviceId:t,name:n,release:a}}const l=await Zs(r),u={schema:3,docId:"",release:a,serviceId:t,name:n,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{},...l,pinCreatedAt:(new Date).toISOString()};return await e.saveStudent(u),{kind:"pin-created",serviceId:t,name:n,release:a}}catch(l){return console.error("Student login error:",l),{kind:"error",message:"Login failed. Please try again."}}}async isRegistered(e,t,s){try{const n=Pe(s);await n.init();const o=await n.getStudent(t,e);return!!o&&Ks(o)}catch{return null}}},rn=class extends hs{constructor(...e){super(...e),this.dismissed=!1,this.handleKeydown=e=>{"Escape"===e.key&&(this.dismissed=!0)},this.handleBlur=()=>{this.dismissed=!1}}static{this.styles=ut`
    :host {
      display: inline-block;
      position: relative;
    }

    .info-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      /* 24 px: the WCAG 2.2 minimum target size (audit F9) */
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--qd-color-neutral, #6c757d);
      color: var(--qd-color-on-accent, white);
      font-size: 13px;
      font-weight: bold;
      font-style: italic;
      font-family: Georgia, serif;
      cursor: help;
      user-select: none;
      border: none;
      padding: 0;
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

    /* Escape hides it until focus leaves (WCAG 1.4.13) */
    .info-icon + .tooltip.dismissed {
      opacity: 0;
      visibility: hidden;
    }

    .tooltip-line {
      display: block;
      line-height: 1.4;
    }
  `}render(){return Yt`
      <button
        type="button"
        class="info-icon"
        aria-label="Build information"
        aria-describedby="build-tip"
        @keydown=${this.handleKeydown}
        @blur=${this.handleBlur}
      >
        i
      </button>
      <div class="tooltip ${this.dismissed?"dismissed":""}" id="build-tip" role="tooltip">
        <span class="tooltip-line">BrowserTest, from Deep Blue C Ltd</span>
        <span class="tooltip-line">Version ${"0.2.0"}, build ${"d1bece4e"}</span>
      </div>
    `}};ys([vs()],rn.prototype,"dismissed",void 0),rn=ys([ps("qd-build-info")],rn);var an="__qdModalCurrentRef__";function dn(){return globalThis[an]??null}function cn(e){globalThis[an]=e}var ln=class extends hs{constructor(...e){super(...e),this.open=!1,this.closable=!0,this.previouslyFocused=null,this.handleKeyDown=e=>{"Escape"===e.key&&this.open&&(e.preventDefault(),this.requestClose())},this.handleCancel=e=>{e.preventDefault(),this.requestClose()},this.handleDialogClick=e=>{e.target===e.currentTarget&&this.requestClose()},this.handleNativeClose=()=>{this.open&&(this.open=!1)},this.handleCloseClick=()=>{this.emitCloseEvent(),this.close()}}static{this.styles=ut`
    ${js}

    :host {
      display: contents;
    }

    dialog {
      padding: 0;
      border: none;
      background: var(--qd-color-surface, white);
      color: inherit;
      border-radius: 8px;
      box-shadow: 0 4px 20px var(--qd-color-shadow, rgba(0, 0, 0, 0.3));
      max-width: 90vw;
      max-height: 90vh;
      overflow: auto;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      /* The dialog stays in the page where it was rendered (often inside the
         WebHelp header), so reset what it would otherwise inherit from there */
      color: var(--qd-color-text, #333);
      font-size: 14px;
      font-weight: normal;
      font-style: normal;
      line-height: normal;
      letter-spacing: normal;
      text-align: start;
      text-transform: none;
      white-space: normal;
    }

    dialog[open] {
      animation: qd-modal-slideIn 0.15s ease-out;
    }

    /* No slide-in for people who ask the system for less motion */
    @media (prefers-reduced-motion: reduce) {
      dialog[open] {
        animation: none;
      }
    }

    dialog::backdrop {
      background: var(--qd-color-overlay, rgba(0, 0, 0, 0.5));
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
      color: var(--qd-color-text-muted, #555);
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
  `}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.handleKeyDown)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.handleKeyDown),dn()===this&&cn(null)}updated(e){e.has("open")&&(this.open?this.handleOpen():this.handleClose())}render(){return Yt`
      <dialog
        aria-modal="true"
        aria-labelledby="qd-modal-title"
        @click=${this.handleDialogClick}
        @cancel=${this.handleCancel}
        @close=${this.handleNativeClose}
      >
        <div class="content">
          <div class="header">
            <span class="header-title" id="qd-modal-title"><slot name="header"></slot></span>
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
      </dialog>
    `}show(){this.open=!0}close(){this.open=!1}handleOpen(){const e=dn();e&&e!==this&&e.close(),cn(this),this.previouslyFocused=document.activeElement;const t=this.dialog;t&&!t.open&&t.showModal(),requestAnimationFrame(()=>{this.focusFirstElement()})}handleClose(){dn()===this&&cn(null);const e=this.dialog;e?.open&&e.close(),this.previouslyFocused instanceof HTMLElement&&this.previouslyFocused.focus()}get dialog(){return this.shadowRoot?.querySelector("dialog")??null}focusFirstElement(){if(!this.shadowRoot?.querySelector(".content"))return;const e=this.getRootNode().activeElement;if(e&&e!==this&&this.contains(e))return;const t=this.shadowRoot?.querySelector("slot:not([name])");if(t){const e=t.assignedElements({flatten:!0});for(const t of e){const e=t.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');if(e)return void e.focus();if(t instanceof HTMLElement&&t.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))return void t.focus()}}const s=this.shadowRoot?.querySelector(".close-button");s&&s.focus()}requestClose(){this.closable&&(this.emitCloseEvent(),this.close())}emitCloseEvent(){const e=new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0});this.dispatchEvent(e)}};ys([fs({type:Boolean,reflect:!0})],ln.prototype,"open",void 0),ys([fs({type:Boolean})],ln.prototype,"closable",void 0),ln=ys([ps("qd-modal")],ln);var un=class extends hs{constructor(...e){super(...e),this.open=!1,this.title="Enter Password",this.error="",this.password="",this.handleModalClose=()=>{this.close()},this.handleInput=e=>{const t=e.target;this.password=t.value,this.error&&(this.error="")},this.handleSubmit=e=>{e.preventDefault(),this.password.trim()&&this.dispatchEvent(new CustomEvent("qd:password-submit",{detail:{password:this.password},bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.close()}}static{this.styles=ut`
    ${js}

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
      box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.45));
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
  `}show(){this.open=!0,this.password="",this.error=""}close(){this.open=!1,this.password="",this.error="",this.dispatchEvent(new CustomEvent("close",{bubbles:!0,composed:!0}))}updated(e){e.has("open")&&this.open&&(this.password="",this.updateComplete.then(()=>{this.passwordInput?.focus()}))}render(){return Yt`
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
                      aria-invalid=${this.error?"true":"false"}
                      aria-describedby=${this.error?"password-error":Gt}
                    />
                  </div>

                  ${this.error?Yt`<div class="error-message" id="password-error" role="alert">
                          ${this.error}
                        </div>`:""}

                  <div class="button-row">
                    <button type="button" @click=${this.handleCancel}>Cancel</button>
                    <button type="submit">Login</button>
                  </div>
                </form>
              `:Gt}
      </qd-modal>
    `}};ys([fs({type:Boolean,reflect:!0})],un.prototype,"open",void 0),ys([fs({type:String})],un.prototype,"title",void 0),ys([fs({type:String})],un.prototype,"error",void 0),ys([vs()],un.prototype,"password",void 0),ys([ws('input[type="password"]')],un.prototype,"passwordInput",void 0),un=ys([ps("qd-password-modal")],un);var hn=class extends hs{constructor(...e){super(...e),this.disabled=!1,this.showModal=!1,this.error="",this.rateLimiter=new X(Y-1),this.open=()=>{this.showModal=!0,this.error=""},this.handleClose=()=>{this.showModal=!1,this.error=""},this.handleSubmit=e=>{this.login(e.detail.password)}}static{this.styles=ut`
    ${js}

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
  `}render(){return Yt`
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
    `}async login(e){if(ee())if(this.rateLimiter.attempt())try{if(!(await ie(e)))return this.rateLimiter.recordFailure(),void(this.error="Incorrect password");this.rateLimiter.reset();const t=y();(new Fs).createSession("INSTRUCTOR","Instructor",t||""),this.dispatchEvent(new CustomEvent("qd:login",{detail:{serviceId:"INSTRUCTOR",name:"Instructor",release:t||"",role:"instructor"},bubbles:!0,composed:!0})),this.showModal=!1,this.error=""}catch(t){this.error="Login failed. Please try again.",console.error("Instructor login error:",t)}else this.error=`Too many attempts. Try again in ${this.rateLimiter.getRemainingSeconds()}s`;else this.error="Instructor password not configured"}};ys([fs({type:Boolean})],hn.prototype,"disabled",void 0),ys([vs()],hn.prototype,"showModal",void 0),ys([vs()],hn.prototype,"error",void 0),hn=ys([ps("qd-instructor-login")],hn);var pn=class extends hs{constructor(...e){super(...e),this.untilMs=0,this.seconds=0,this.interval=null}static{this.styles=ut`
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
  `}disconnectedCallback(){super.disconnectedCallback(),this.clearTimer()}willUpdate(e){if(e.has("untilMs")){const e=this.untilMs-Date.now();this.seconds=e>0?Math.ceil(e/1e3):0}}updated(e){e.has("untilMs")&&this.startTimer()}render(){return this.seconds<=0?Yt``:Yt`<div class="lockout-message" role="alert" aria-live="polite" aria-atomic="true">
      Too many attempts. Try again in ${this.seconds}s
    </div>`}startTimer(){this.clearTimer(),this.seconds<=0||(this.interval=window.setInterval(()=>{this.seconds--,this.seconds<=0&&(this.clearTimer(),this.dispatchEvent(new CustomEvent("qd:lockout-expired",{bubbles:!0,composed:!0})))},1e3))}clearTimer(){this.interval&&(clearInterval(this.interval),this.interval=null)}};ys([fs({type:Number})],pn.prototype,"untilMs",void 0),ys([vs()],pn.prototype,"seconds",void 0),pn=ys([ps("qd-lockout-banner")],pn);var gn=class extends hs{constructor(...e){super(...e),this.panelType="login",this.handleClick=()=>{this.dispatchEvent(new CustomEvent("qd:help-open",{detail:{panelType:this.panelType},bubbles:!0,composed:!0}))}}static{this.styles=ut`
    :host {
      display: inline-block;
    }

    .help-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      /* 24 px: the WCAG 2.2 minimum target size (audit F9) */
      width: 24px;
      height: 24px;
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
  `}render(){return Yt`
      <button class="help-icon" @click=${this.handleClick} aria-label="Help" title="Help">?</button>
    `}};ys([fs({type:String})],gn.prototype,"panelType",void 0),gn=ys([ps("qd-help-trigger")],gn);var mn=1,fn=2,vn=e=>(...t)=>({_$litDirective$:e,values:t}),bn=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,s){this._$Ct=e,this._$AM=t,this._$Ci=s}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},wn=class extends bn{constructor(e){if(super(e),this.it=Gt,e.type!==fn)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(e){if(e===Gt||null==e)return this._t=void 0,this.it=e;if(e===Jt)return e;if("string"!=typeof e)throw Error(this.constructor.directiveName+"() called with a non-string value");if(e===this.it)return this._t;this.it=e;const t=[e];return t.raw=t,this._t={_$litType$:this.constructor.resultType,strings:t,values:[]}}};wn.directiveName="unsafeHTML",wn.resultType=1;var yn=vn(wn),xn=class extends hs{constructor(...e){super(...e),this.open=!1,this.title="Help",this.content="",this.walkthrough=!1,this.handleModalClose=()=>{this.open=!1},this.startWalkthrough=()=>{this.close(),document.dispatchEvent(new CustomEvent("qd:walkthrough-start"))}}static{this.styles=ut`
    :host {
      display: contents;
    }

    .qd-help-body {
      max-width: 410px;
      line-height: 1.6;
      color: var(--qd-color-text, #444);
    }

    .qd-help-body h3 {
      margin-top: 0;
      margin-bottom: 12px;
      color: var(--qd-color-text, #333);
      font-size: 16px;
    }

    .qd-help-body p {
      margin: 0 0 12px 0;
    }

    .qd-help-body p:last-child {
      margin-bottom: 0;
    }

    .walkthrough-button {
      margin-top: 16px;
      padding: 8px 14px;
      border: 1px solid var(--qd-color-border, #767676);
      border-radius: 4px;
      background: none;
      color: var(--qd-color-text, #333);
      font: inherit;
      cursor: pointer;
    }

    .walkthrough-button:focus-visible {
      outline: 3px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    .qd-help-body strong {
      color: var(--qd-color-text, #333);
    }
  `}close(){this.open=!1,this.dispatchEvent(new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0}))}render(){return Yt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header" class="qd-help-title">${this.title}</span>
        ${this.open?Yt`<div class="qd-help-body">${yn(this.content)}</div>`:Gt}
        ${this.open&&this.walkthrough?Yt`<button type="button" class="walkthrough-button" @click=${this.startWalkthrough}>
                Show the walkthrough
              </button>`:Gt}
      </qd-modal>
    `}};ys([fs({type:Boolean,reflect:!0})],xn.prototype,"open",void 0),ys([fs({type:String})],xn.prototype,"title",void 0),ys([fs({type:String})],xn.prototype,"content",void 0),ys([fs({type:Boolean})],xn.prototype,"walkthrough",void 0),xn=ys([ps("qd-help-popup")],xn);var qn={login:{title:"Login Help",body:'<p>Enter <strong>Name</strong> and <strong>Service ID</strong> to log in.  Provide a new <strong>4-digit PIN</strong> if this is your first visit to this release of this document, otherwise use the PIN you previously created. Your instructor is able to reset PINs.  See the <b>Feedback</b> page for more support.</p><p> <strong>Instructors:</strong> click "Instructor" for instructor login page (password accompanies distribution).</p>'},status:{title:"Student View",body:"<p>The circle beside each page in the course list shows your progress:<ul><li><strong>Empty</strong>: not started</li><li><strong>Half full</strong>: started, with something unanswered, incorrect or not filled in</li><li><strong>Full</strong>: every question correct and every analysis field filled in</li></ul></p><p>On a quiz page, each answer shows <strong>✓ Correct</strong> or <strong>✗ Incorrect</strong>. You can change an answer at any time.</p><p>Beside your name are the questions you have answered in the whole course, and how many are correct.</p>"},instructor:{title:"Instructor Tools",body:"<p><ul><li><strong>Show current answers</strong>: Toggle for display of student answers for the current page.</li><li><strong>View All Scores</strong>: View table scores for all students.</li><li><strong>Reset PIN</strong>: Reset student PINs.</li><li><strong>Export CSV</strong>: CSV download of all scores/answers.</li><li><strong>Save backup</strong>: Save every student record to a file. Clearing browser data deletes the class, so save one after each session and keep it safe.</li><li><strong>Restore backup</strong>: Load a saved backup into this browser. Newer work already in the browser is kept.</li><li><strong>Erase All Data</strong>: Clear all stored student data.</li></ul></p>"}};function $n(e){return qn[e]}var Sn=class extends hs{constructor(...e){super(...e),this.title="Sonar Quiz System",this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.isRegistered=null,this.pendingPin="",this.helpOpen=!1,this.sessionNotice="",this.authService=new on,this.handleLoginEvent=()=>{this.sessionNotice="",this.updateVisibility()},this.handleLogoutEvent=()=>{this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.helpOpen=!1,this.isRegistered=null,this.pendingPin="",this.takeSessionExpiredNotice(),this.updateVisibility()},this.handleLockoutExpired=()=>{this.lockoutUntil=0},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}static{this.styles=Qs}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.takeSessionExpiredNotice(),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:login",this.handleLoginEvent)}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.registrationTimer),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:login",this.handleLoginEvent)}takeSessionExpiredNotice(){if(null===sessionStorage.getItem(K))return;sessionStorage.removeItem(K);const e=Math.round(10);this.sessionNotice=`Your session ended after ${e} minutes without activity. Log in again to continue.`}firstUpdated(){this.setAttribute("data-ready","")}updateVisibility(){this.toggleAttribute("data-show",!ae()&&!de())}isLockedOut(){return this.lockoutUntil>Date.now()}render(){return Yt`
      <div class="login-container">
        <div class="header-row">
          <div class="message-slot">
            ${this.errorMessage?Yt`<div class="error-message" role="alert">${this.errorMessage}</div>`:this.validationHint?Yt`<div class="hint-message">${this.validationHint}</div>`:""}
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
        <form class="login-form" novalidate @submit=${e=>this.handleStudentLogin(e)}>
          <label class="field">
            <span class="field-label">Name</span>
            <input
              type="text"
              name="name"
              placeholder="J Smith"
              autocomplete="off"
              aria-invalid=${this.fieldErrors.name?"true":"false"}
              .value=${this.name}
              @input=${e=>this.handleNameInput(e)}
              @blur=${()=>this.touch("name")}
              ?disabled=${this.isSubmitting}
              required
            />
          </label>
          <label class="field">
            <span class="field-label">Service ID</span>
            <input
              type="text"
              name="serviceId"
              placeholder="30012345"
              autocomplete="off"
              aria-invalid=${this.fieldErrors.serviceId?"true":"false"}
              .value=${this.serviceId}
              @input=${e=>this.handleServiceIdInput(e)}
              @blur=${()=>this.touch("serviceId")}
              ?disabled=${this.isSubmitting}
              pattern="[A-Za-z0-9]{2,10}"
              title="2-10 letters or digits"
              required
            />
          </label>
          <label class="field">
            <span class="field-label">${this.pendingPin?"Confirm PIN":"PIN (4 digits)"}</span>
            <input
              type="password"
              name="pin"
              class="pin-input"
              placeholder=${this.pendingPin?"Re-enter PIN":""}
              inputmode="numeric"
              pattern="[0-9]*"
              maxlength="4"
              autocomplete="off"
              aria-invalid=${this.fieldErrors.pin?"true":"false"}
              .value=${this.pin}
              @input=${e=>this.handlePinInput(e)}
              @blur=${()=>this.touch("pin")}
              ?disabled=${this.isSubmitting||this.isLockedOut()}
              required
            />
          </label>
          <button
            type="submit"
            class="login-btn"
            ?disabled=${this.isSubmitting||this.isLockedOut()}
          >
            ${this.submitLabel}
          </button>
          <qd-instructor-login ?disabled=${this.isSubmitting}></qd-instructor-login>
        </form>
      </div>
      <qd-help-popup
        .open=${this.helpOpen}
        .title=${$n("login").title}
        .content=${$n("login").body}
        .walkthrough=${!0}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `}handleNameInput(e){this.name=e.target.value,this.errorMessage="",this.touch("name")}handleServiceIdInput(e){this.serviceId=e.target.value,this.errorMessage="",this.touch("serviceId"),this.pendingPin="",this.scheduleRegistrationCheck()}scheduleRegistrationCheck(){window.clearTimeout(this.registrationTimer),this.isRegistered=null;const e=this.serviceId.trim();/^[a-zA-Z0-9]{2,10}$/.test(e)&&(this.registrationTimer=window.setTimeout(()=>{this.checkRegistration(e)},300))}async checkRegistration(e){let t=null;try{const s=y();t=s?await this.authService.isRegistered(e,s,w()):null}catch{t=null}e===this.serviceId.trim()&&(this.isRegistered=t)}get submitLabel(){return this.pendingPin?"Confirm":!1===this.isRegistered?"Create":"Login"}handlePinInput(e){this.pin=e.target.value.replace(/\D/g,""),this.errorMessage="",this.touch("pin")}touch(e){this.touched.has(e)||(this.touched=new Set([...this.touched,e]))}get fieldErrors(){const e=st(this.name,this.serviceId,this.pin),t={};for(const s of this.touched)e[s]&&(t[s]=e[s]);return t}isValid(){return 0===function(e,t,s){const n=[];return e&&""!==e.trim()||n.push("Name required"),t?/^[a-zA-Z0-9]{2,10}$/.test(t)||n.push("Service ID must be 2-10 alphanumeric characters"):n.push("Service ID required"),s?/^\d{4}$/.test(s)||n.push("PIN must be exactly 4 digits"):n.push("PIN required"),n}(this.name,this.serviceId,this.pin).length}get validationHint(){return this.pendingPin?"Re-enter your PIN to confirm":this.name||this.serviceId||this.pin?Object.values(st(this.name,this.serviceId,this.pin)).join(" · "):""}async handleStudentLogin(e){if(e.preventDefault(),!this.isValid()){const e=st(this.name,this.serviceId,this.pin);this.touched=new Set(["name","serviceId","pin"]),this.errorMessage=Object.values(e).join(" · ");const t=["name","serviceId","pin"].find(t=>e[t]);return await this.updateComplete,void this.renderRoot.querySelector(`input[name="${t}"]`)?.focus()}if(null!==this.isRegistered||this.pendingPin||await this.checkRegistration(this.serviceId.trim()),this.pendingPin){if(this.pin!==this.pendingPin)return this.pendingPin="",this.pin="",this.errorMessage="PINs did not match. Please enter your PIN again.",void this.focusPinInput();this.pendingPin=""}else if(!1===this.isRegistered)return this.pendingPin=this.pin,this.pin="",this.errorMessage="",void this.focusPinInput();this.isSubmitting=!0,this.errorMessage="";const t=y();if(!t)return this.errorMessage="Release not found (missing publication title element)",void(this.isSubmitting=!1);const s=this.serviceId.trim(),n=this.name.trim(),o=w(),r=this.pin,i=await this.authService.loginStudent({serviceId:s,name:n,pin:r,release:t,dbName:o});this.applyLoginResult(i)}applyLoginResult(e){switch(e.kind){case"pin-created":this.dispatchPinEvent("qd:pin-created",e.serviceId),this.completeLogin(e.serviceId,e.name,e.release);break;case"pin-verified":this.dispatchPinEvent("qd:pin-verified",e.serviceId),this.completeLogin(e.serviceId,e.name,e.release);break;case"lockout":this.lockoutUntil=Date.now()+e.lockoutMs,this.errorMessage="",this.isSubmitting=!1;break;case"bad-pin":this.errorMessage=`Incorrect PIN. ${e.remaining} attempt${1!==e.remaining?"s":""} remaining`,this.pin="",this.isSubmitting=!1;break;case"error":this.errorMessage=e.message,this.isSubmitting=!1}}async focusPinInput(){await this.updateComplete,this.renderRoot.querySelector('input[name="pin"]')?.focus()}dispatchPinEvent(e,t){this.dispatchEvent(new CustomEvent(e,{detail:{serviceId:t,timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}completeLogin(e,t,s){(new Fs).createSession(e,t,s);const n={serviceId:e,name:t,release:s,role:"student"};this.dispatchEvent(new CustomEvent("qd:login",{detail:n,bubbles:!0,composed:!0})),this.pin="",this.isSubmitting=!1,this.updateVisibility()}};function kn(){const e=document.activeElement;return!e||e===document.body||"QD-LOGIN"===e.tagName}ys([fs({type:String})],Sn.prototype,"title",void 0),ys([vs()],Sn.prototype,"name",void 0),ys([vs()],Sn.prototype,"serviceId",void 0),ys([vs()],Sn.prototype,"errorMessage",void 0),ys([vs()],Sn.prototype,"isSubmitting",void 0),ys([vs()],Sn.prototype,"pin",void 0),ys([vs()],Sn.prototype,"lockoutUntil",void 0),ys([vs()],Sn.prototype,"touched",void 0),ys([vs()],Sn.prototype,"isRegistered",void 0),ys([vs()],Sn.prototype,"pendingPin",void 0),ys([vs()],Sn.prototype,"helpOpen",void 0),ys([vs()],Sn.prototype,"sessionNotice",void 0),Sn=ys([ps("qd-login")],Sn);var In=class extends hs{constructor(...e){super(...e),this.answered=0,this.correct=0,this.questionTotal=void 0,this.statusColor="red",this.name="",this.serviceId="",this.helpOpen=!1,this.handleStateChanged=()=>{this.loadCache()},this.handleLogin=()=>{this.updateVisibility(),this.loadCache(),this.hasAttribute("data-show")&&this.takeFocusAfterLogin()},this.handleCacheRebuild=()=>{this.loadCache()},this.handleLogoutEvent=()=>{this.updateVisibility()},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}static{this.styles=ut`
    ${js}

    :host {
      display: none; /* Hidden by default, shown when logged in */
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    :host([data-show]) {
      display: block;
      max-width: 100%;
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

    /* Rows wrap so the panel reflows at 320 px wide (WCAG 1.4.10; issue #124) */
    .top-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .bottom-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .user-info {
      font-size: 13px;
      color: var(--qd-color-text, #333);
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .user-label {
      font-weight: 500;
      color: var(--qd-color-text-muted, #555);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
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
  `}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.loadCache(),document.addEventListener("qd:state-changed",this.handleStateChanged),document.addEventListener("qd:login",this.handleLogin),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:cache-rebuild",this.handleCacheRebuild)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:state-changed",this.handleStateChanged),document.removeEventListener("qd:login",this.handleLogin),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:cache-rebuild",this.handleCacheRebuild)}render(){const e=this.serviceId.slice(-4);return Yt`
      <div class="status-panel" role="region" aria-label="Test progress" tabindex="-1">
        <div class="top-row">
          <span class="user-info">
            <span class="user-label">Test progress:</span>
            ${this.name} <span class="masked-id" aria-hidden="true">**${e}</span
            ><span class="sr-only">ID ending ${e}</span>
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
            ${t=this.answered,s=this.correct,n=this.questionTotal,`${void 0!==n?`${t} of ${n} answered`:`${t} answered`} · ${s} correct`}
          </div>
        </div>
      </div>
      <qd-help-popup
        .open=${this.helpOpen}
        .title=${$n("status").title}
        .content=${$n("status").body}
        .walkthrough=${!0}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `;var t,s,n}loadCache(){const e=U(F);e?(this.name=e.name||"",this.serviceId=e.serviceId||""):(this.name="",this.serviceId=""),this.questionTotal=f();const t=U(j);var s,n,o;this.answered=t?.totals.answered??0,this.correct=t?.totals.correct??0,this.statusColor=(s=this.answered,n=this.correct,o=this.questionTotal,0===s?"red":void 0!==o&&n>=o?"green":"amber")}updateVisibility(){this.toggleAttribute("data-show",ce())}async takeFocusAfterLogin(){await this.updateComplete,await new Promise(e=>setTimeout(e,0)),this.isConnected&&kn()&&this.shadowRoot?.querySelector(".status-panel")?.focus()}handleLogout(){const e=U(F);(new Fs).clearSession();const t=new CustomEvent("qd:logout",{detail:{serviceId:e?.serviceId||"unknown"},bubbles:!0,composed:!0});this.dispatchEvent(t)}};ys([vs()],In.prototype,"answered",void 0),ys([vs()],In.prototype,"correct",void 0),ys([vs()],In.prototype,"questionTotal",void 0),ys([vs()],In.prototype,"statusColor",void 0),ys([vs()],In.prototype,"name",void 0),ys([vs()],In.prototype,"serviceId",void 0),ys([vs()],In.prototype,"helpOpen",void 0),In=ys([ps("qd-status")],In);var An=ut`
  ${js}

  :host {
    display: inline-block;
    font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    font-size: 14px;
    line-height: 1.5;
  }

  /* When showing modal, host should not constrain size */
  .instructor-panel {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap; /* reflows at 320 px wide (WCAG 1.4.10; issue #124) */
    align-items: center;
    gap: 8px;
    max-width: 100%;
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
    color: var(--qd-color-danger-on-dark, #ffcdd2);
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
  }

  input:focus,
  textarea:focus {
    outline: none;
    border-color: var(--qd-color-primary, #007bff);
    box-shadow: 0 0 0 3px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.45));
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
`,Cn=class extends hs{constructor(...e){super(...e),this.password="",this.error="",this.remainingSeconds=0,this.rateLimiter=new X(Y-1),this.handlePasswordInput=e=>{const t=e.target;this.password=t.value,this.error=""},this.handleSubmit=async e=>{if(e.preventDefault(),!this.rateLimiter.attempt())return this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.startCountdown(),void(this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`);try{if(!ee())throw new Error("Instructor password hash not configured");await ie(this.password)?(this.rateLimiter.reset(),this.password="",this.error="",We(this,"qd:instructor-unlock",{})):(this.rateLimiter.recordFailure(),this.error="Invalid password",this.password="")}catch{this.error="Authentication failed",this.password=""}}}static{this.styles=An}disconnectedCallback(){super.disconnectedCallback(),this.countdownInterval&&window.clearInterval(this.countdownInterval)}startCountdown(){this.countdownInterval&&window.clearInterval(this.countdownInterval),this.countdownInterval=window.setInterval(()=>{this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),0===this.remainingSeconds?(this.countdownInterval&&(window.clearInterval(this.countdownInterval),this.countdownInterval=void 0),this.error=""):this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`},1e3)}render(){const e=this.remainingSeconds>0;return Yt`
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

          ${this.error?Yt`<div class="error" role="alert" aria-live="polite">${this.error}</div>`:""}

          <button type="submit" class="primary" ?disabled=${e||!this.password}>
            ${e?`Locked (${this.remainingSeconds}s)`:"Unlock"}
          </button>
        </form>
      </div>
    `}};ys([vs()],Cn.prototype,"password",void 0),ys([vs()],Cn.prototype,"error",void 0),ys([vs()],Cn.prototype,"remainingSeconds",void 0),Cn=ys([ps("qd-instructor-unlock")],Cn);var En=[["login","Before login"],["course","After login"]];function Tn(e,t,s){return"completed"===e.walkthrough?.[t]?.outcome?e:{...e,walkthrough:{...e.walkthrough,[t]:s}}}function Ln(e){switch(e?.outcome){case"completed":return"Completed";case"skipped":return"Skipped";case"closed":return`Closed at ${e.step} of ${e.steps}`;default:return"–"}}var Rn=class extends hs{constructor(...e){super(...e),this.open=!1,this.students=[],this.handleModalClose=()=>{this.open=!1,this.dispatchEvent(new CustomEvent("close"))}}static{this.styles=ut`
    :host {
      display: contents;
    }
  `}render(){return Yt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">Student Scores</span>
        <style>
          .scores-content {
            min-width: 500px;
            max-width: 800px;
          }
          .scores-content .empty-message {
            color: var(--qd-color-text-muted, #555);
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
          .scores-content .walkthrough-cell {
            white-space: nowrap;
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
    `}renderScoresTable(){const e=[...this.students].sort((e,t)=>e.name.localeCompare(t.name));return Yt`
      <table>
        <thead>
          <tr>
            <th>Student</th>
            <th>Service ID</th>
            <th>Answered</th>
            <th>Correct</th>
            <th>Right first time</th>
            <th>Walkthrough</th>
            <th>Answers</th>
          </tr>
        </thead>
        <tbody>
          ${e.map(e=>this.renderStudentRow(e))}
        </tbody>
      </table>
    `}renderStudentRow(e){const t=this.calculateSummary(e),s=Object.entries(e.pages);return Yt`
      <tr class="student-row">
        <td>${t.name}</td>
        <td>${t.serviceId}</td>
        <td>${this.answeredText(t.attempted)}</td>
        <td class=${this.getScoreClass(t)}>
          ${t.attempted>0?`${t.correct} (${t.percentage}% of answered)`:"0"}
        </td>
        <td>${this.firstTimeText(e)}</td>
        <td class="walkthrough-cell">
          <div>Before login: ${Ln(e.walkthrough?.login)}</div>
          <div>After login: ${Ln(e.walkthrough?.course)}</div>
        </td>
        <td>
          ${0===s.length?Yt`<span class="no-answers">—</span>`:Yt`
                  <div class="answers-cell">
                    ${s.map(([e,t])=>Yt`
                        <div class="page-row">
                          <span class="page-name">${e}</span>
                          <div class="page-answers">
                            ${t.analysis?Yt`<span class="analysis-badge"
                                    >${this.analysisSummary(t.analysis)}</span
                                  >`:""}
                            ${t.answers.map((e,t)=>e&&""!==e.answer.trim()?Yt`
                                    <span
                                      class="answer-badge ${e?.success?"correct":"incorrect"}"
                                    >
                                      Q${t+1}:
                                      ${e?.answer??"—"}${e?.attempts&&e.attempts>1?` (${e.attempts} tries)`:""}
                                    </span>
                                  `:"")}
                          </div>
                        </div>
                      `)}
                  </div>
                `}
        </td>
      </tr>
    `}analysisSummary(e){const t=De(e);return void 0!==e.totalCells?`Analysis: ${t} of ${e.totalCells} cells`:`Analysis: ${t} cell${1===t?"":"s"}`}answeredText(e){const t=f();return void 0!==t?`${e} of ${t}`:String(e)}firstTimeText(e){const{tracked:t,correctFirstTime:s,untracked:n}=function(e){let t=0,s=0,n=0;for(const o of Object.values(e.pages))for(const e of o.answers??[])e&&""!==e.answer.trim()&&(void 0===e.firstSuccess?n++:(t++,e.firstSuccess&&s++));return{tracked:t,correctFirstTime:s,untracked:n}}(e);if(0===t)return"–";const o=`${s} of ${t}`;return n>0?`${o} (${n} older answer${1===n?"":"s"} –)`:o}getScoreClass(e){return 0===e.attempted?"":100===e.percentage?"score-perfect":0===e.percentage?"score-zero":""}calculateSummary(e){const t=e.attempted>0?Math.round(e.correct/e.attempted*100):0;return{serviceId:e.serviceId,name:e.name,attempted:e.attempted,correct:e.correct,percentage:t}}show(){this.open=!0}close(){this.open=!1}};ys([fs({type:Boolean,reflect:!0})],Rn.prototype,"open",void 0),ys([fs({type:Array})],Rn.prototype,"students",void 0),Rn=ys([ps("qd-scores-modal")],Rn);var Nn=class extends hs{constructor(...e){super(...e),this.students=[],this.showModal=!1,this.handleClose=()=>{this.dispatchEvent(new CustomEvent("close"))}}static{this.styles=An}render(){return Yt`
      <qd-scores-modal
        .open=${this.showModal}
        .students=${this.students}
        @close=${this.handleClose}
      ></qd-scores-modal>
    `}};ys([fs({type:Array})],Nn.prototype,"students",void 0),ys([fs({type:Boolean})],Nn.prototype,"showModal",void 0),Nn=ys([ps("qd-instructor-scores")],Nn);var zn=class extends hs{constructor(...e){super(...e),this.students=[],this.handleExport=()=>{const e=this.generateCSV(),t=new Blob([e],{type:"text/csv;charset=utf-8;"}),s=URL.createObjectURL(t),n=document.createElement("a");n.href=s,n.download=`quiz-data-${(new Date).toISOString().replace(/[:.]/g,"-").slice(0,19)}.csv`,document.body.appendChild(n),n.click(),document.body.removeChild(n),URL.revokeObjectURL(s)}}static{this.styles=An}escapeCSVField(e){let t=String(e);return/^[=+\-@\t\r]/.test(t)&&(t=`'${t}`),t.includes(",")||t.includes('"')||t.includes("\n")?`"${t.replace(/"/g,'""')}"`:t}generateCSV(){const e=[];e.push("Service ID,Name,Release,Page ID,Question Index,Answer,Success,Timestamp,Kind,Attempts,First Attempt Correct");for(const t of this.students){const s=[t.serviceId,t.name,t.release];for(const[n,o]of En){const r=t.walkthrough?.[n];r&&e.push(this.csvRow([...s,"",o,Ln(r),"",r.at,"walkthrough","",""]))}for(const[n,o]of Object.entries(t.pages)){(o.answers||[]).forEach((t,o)=>{t&&""!==t.answer.trim()&&e.push(this.csvRow([...s,n,o,t.answer,t.success,t.timestamp,"quiz",t.attempts??"",t.firstSuccess??""]))});const t=o.analysis;if(t)for(const[o,r]of Object.entries(t.cells))""!==r.trim()&&e.push(this.csvRow([...s,n,t.labels?.[o]??o,r,"",t.lastEdited??"","analysis","",""]))}}return e.join("\n")}csvRow(e){return e.map(e=>this.escapeCSVField(e)).join(",")}render(){const e=this.students.length>0&&this.students.some(e=>e.attempted>0||void 0!==e.walkthrough||Object.values(e.pages).some(e=>De(e.analysis)>0)),t=e?`Export ${this.students.length} student${1===this.students.length?"":"s"} to CSV`:this.students.length>0?"No answers to export (students have not answered any questions)":"No data to export";return Yt`
      <button
        @click=${this.handleExport}
        ?disabled=${!e}
        class="primary compact"
        title=${t}
      >
        Export CSV
      </button>
    `}};ys([fs({type:Array})],zn.prototype,"students",void 0),zn=ys([ps("qd-instructor-export")],zn);var _n="browsertest-backup";function Pn(e){return"object"==typeof e&&null!==e&&!Array.isArray(e)}function Dn(e,t){let s;try{s=JSON.parse(e)}catch{return{ok:!1,error:"This is not a BrowserTest backup file."}}if(!Pn(s)||"browsertest-backup"!==s.format||!Array.isArray(s.students))return{ok:!1,error:"This is not a BrowserTest backup file."};if(1!==s.version)return{ok:!1,error:"This backup was made by a different version of BrowserTest and cannot be read."};if(s.release!==t)return{ok:!1,error:`This backup is for "${String(s.release)}", not "${t}".`};const n=s.students,o=n.findIndex(e=>!function(e,t){return Pn(e)&&"string"==typeof e.serviceId&&""!==e.serviceId&&"string"==typeof e.name&&e.release===t&&"number"==typeof e.schema&&"string"==typeof e.updated&&Pn(e.pages)}(e,t));return-1!==o?{ok:!1,error:`Student ${o+1} in the backup is damaged. Nothing was restored.`}:{ok:!0,backup:{format:_n,version:1,release:t,savedAt:"string"==typeof s.savedAt?s.savedAt:"",students:n}}}var On="padding: 8px 0;",Mn="font-size: 14px; color: var(--qd-color-text, #333); line-height: 1.5; margin-bottom: 16px;",Un="display: block; font-size: 13px; color: var(--qd-color-text, #333); margin: 0 0 4px;",Hn="width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; font-size: 14px; margin-bottom: 16px;",Bn="display: flex; gap: 8px; justify-content: flex-end;",Fn="padding: 8px 16px; border: none; border-radius: 4px; font-size: 13px; font-weight: 500; cursor: pointer;",jn="background: var(--qd-color-surface-muted, #e0e0e0); color: var(--qd-color-text, #333);",Wn="background: var(--qd-color-primary, #0066cc); color: var(--qd-color-on-accent, white);",Vn="background: var(--qd-color-danger, #d32f2f); color: var(--qd-color-on-accent, white);",Qn="background: var(--qd-color-surface-muted, #ccc); color: var(--qd-color-on-accent, white); cursor: not-allowed;",Kn=class extends hs{constructor(...e){super(...e),this.open=!1,this.title="Confirm",this.message="",this.confirmText="Confirm",this.cancelText="Cancel",this.destructive=!1,this.requirePassword=!1,this.password="",this.handleModalClose=()=>{this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))},this.handleConfirm=()=>{if(this.requirePassword&&!this.password)return;const e=this.password;this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:confirm",{detail:this.requirePassword?{password:e}:void 0,bubbles:!0,composed:!0}))},this.handlePasswordInput=e=>{this.password=e.target.value},this.handleCancel=()=>{this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))}}static{this.styles=ut`
    ${js}

    :host {
      display: contents;
    }
  `}show(){this.open=!0}close(){this.open=!1}get confirmBlocked(){return this.requirePassword&&!this.password}render(){return Yt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        <div class="confirm-content" style=${On}>
          <div class="message" style=${Mn}>${yn(this.message)}</div>

          ${this.requirePassword?Yt`<label
                    class="password-label"
                    for="qd-confirm-password"
                    style=${Un}
                    >Instructor password</label
                  >
                  <input
                    id="qd-confirm-password"
                    class="password-input"
                    type="password"
                    autocomplete="current-password"
                    .value=${this.password}
                    @input=${this.handlePasswordInput}
                    @keydown=${e=>"Enter"===e.key&&this.handleConfirm()}
                    style=${Hn}
                  />`:Gt}

          <div class="button-row" style=${Bn}>
            ${this.cancelText?Yt`<button
                    type="button"
                    class="cancel-btn"
                    style=${Fn+jn}
                    @click=${this.handleCancel}
                  >
                    ${this.cancelText}
                  </button>`:Gt}
            <button
              type="button"
              class="confirm-btn ${this.destructive?"destructive":""}"
              style=${Fn+(this.confirmBlocked?Qn:this.destructive?Vn:Wn)}
              ?disabled=${this.confirmBlocked}
              @click=${this.handleConfirm}
            >
              ${this.confirmText}
            </button>
          </div>
        </div>
      </qd-modal>
    `}};ys([fs({type:Boolean,reflect:!0})],Kn.prototype,"open",void 0),ys([fs({type:String})],Kn.prototype,"title",void 0),ys([fs({type:String})],Kn.prototype,"message",void 0),ys([fs({type:String})],Kn.prototype,"confirmText",void 0),ys([fs({type:String})],Kn.prototype,"cancelText",void 0),ys([fs({type:Boolean})],Kn.prototype,"destructive",void 0),ys([fs({type:Boolean})],Kn.prototype,"requirePassword",void 0),ys([vs()],Kn.prototype,"password",void 0),Kn=ys([ps("qd-confirm-dialog")],Kn);var Yn=class extends hs{constructor(...e){super(...e),this.students=[],this.pending=null,this.notice=null,this.handleSave=async()=>{const e=this.release;if(!e)return void this.show("Log in as instructor again to save a backup.","error");let t;try{t=await Fe().getStudentsByRelease(e)}catch{return void this.show("The student records could not be read. No backup was saved.","error")}const s=JSON.stringify(function(e,t,s=new Date){return{format:_n,version:1,release:e,savedAt:s.toISOString(),students:t}}(e,t),null,2),n=URL.createObjectURL(new Blob([s],{type:"application/json"})),o=document.createElement("a");o.href=n,o.download=function(e,t=new Date){const s=e.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"release",n=t.toISOString().replace(/[:.]/g,"-").slice(0,19);return`${_n}-${s}-${n}.json`}(e),document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(n);const r=t.length;this.show(`Backup of ${r} student${1===r?"":"s"} saved. Keep the file safe.`,"ok")},this.handleRestoreRequest=()=>{this.fileInput.value="",this.fileInput.click()},this.handleFileChosen=async()=>{const e=this.fileInput.files?.[0];e&&this.readBackup(await e.text())},this.handleCancel=()=>{this.pending=null},this.handleConfirm=async e=>{const t=this.pending;if(this.pending=null,!t)return;const s=await oe(e.detail.password);if(s.ok)try{const e=Fe(),s=function(e,t){const s=new Map(e.map(e=>[e.serviceId,e])),n=[];let o=0;for(const r of t){const e=s.get(r.serviceId);!e||Date.parse(r.updated)>Date.parse(e.updated)?n.push(r):o++}return{write:n,keptNewer:o}}(await e.getStudentsByRelease(t.release),t.students);for(const t of s.write)await e.restoreStudentRecord(t);const n=s.write.length,o=s.keptNewer?` ${s.keptNewer} already had newer work in this browser and ${1===s.keptNewer?"was":"were"} left as they are.`:"";this.show(`Restored ${n} student${1===n?"":"s"}.${o}`,"ok"),n>0&&We(this,"qd:data-restored",{restored:n})}catch{this.show("The backup could not be restored. The browser data was not changed.","error")}else this.show(`${re(s)} Nothing was restored.`,"error")}}static{this.styles=An}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.noticeTimer)}get release(){return U(F)?.release??null}show(e,t){this.notice={text:e,kind:t},window.clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>{this.notice=null},5e3)}readBackup(e){const t=this.release;if(!t)return void this.show("Log in as instructor again to restore a backup.","error");const s=Dn(e,t);s.ok?this.pending=s.backup:this.show(s.error,"error")}confirmMessage(e){const t=e.students.length;return`Restore ${t} student${1===t?"":"s"} from this backup${Number.isNaN(Date.parse(e.savedAt))?"":` saved ${new Date(e.savedAt).toLocaleString()}`}?<br><span style="font-size: 12px; color: var(--qd-color-text-muted, #555);">A student whose work in this browser is newer than the backup is left as it is.</span>`}render(){const e="error"===this.notice?.kind?"var(--qd-color-danger, #dc3545)":"var(--qd-color-success, #28a745)";return Yt`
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
              style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${e}; color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
            >
              ${this.notice.text}
            </div>`:""}
    `}};ys([fs({type:Array})],Yn.prototype,"students",void 0),ys([vs()],Yn.prototype,"pending",void 0),ys([vs()],Yn.prototype,"notice",void 0),ys([ws('input[type="file"]')],Yn.prototype,"fileInput",void 0),Yn=ys([ps("qd-instructor-backup")],Yn);var Jn=class extends hs{constructor(...e){super(...e),this.showConfirmDialog=!1,this.confirmText="",this.password="",this.checking=!1,this.error="",this.success="",this.handleClearRequest=()=>{this.showConfirmDialog=!0,this.confirmText="",this.password="",this.error="",this.success=""},this.handleCancelClear=()=>{this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error=""},this.handleConfirmInput=e=>{const t=e.target;this.confirmText=t.value},this.handlePasswordInput=e=>{this.password=e.target.value,this.error=""},this.handleConfirmClear=async()=>{if("DELETE ALL DATA"!==this.confirmText)return void(this.error="Confirmation text does not match");this.checking=!0;const e=await oe(this.password);if(this.checking=!1,!e.ok)return this.error=re(e),void(this.password="");try{await Fe().clearAll(),function(){const e=[];for(let t=0;t<sessionStorage.length;t++){const s=sessionStorage.key(t);s&&(s.startsWith("qd/")||s.startsWith("qd:"))&&e.push(s)}for(const t of e)sessionStorage.removeItem(t);e.length}(),We(this,"qd:data-cleared",{}),this.success="All quiz data cleared successfully",this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error="",setTimeout(()=>{this.success=""},3e3)}catch{this.error="Failed to clear data"}}}static{this.styles=An}render(){return Yt`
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
      ${this.renderConfirmDialog()}
    `}renderConfirmDialog(){const e="DELETE ALL DATA"===this.confirmText&&this.password.length>0&&!this.checking;return Yt`
      <qd-modal .open=${this.showConfirmDialog} @qd:modal-close=${this.handleCancelClear}>
        <span slot="header">Confirm Data Deletion</span>
        <div class="qd-erase-dialog" style="max-width: 500px;">
          <p
            id="qd-erase-warning"
            style="color: var(--qd-color-danger-strong, #b02a37); font-weight: 600; margin: 12px 0;"
          >
            ⚠️ This will permanently delete all student quiz data, answers, and progress.
          </p>

          <p id="qd-erase-undo" style="margin: 12px 0; color: var(--qd-color-text, #333);">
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
            aria-describedby="qd-erase-warning qd-erase-undo"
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
              style="padding: 8px 16px; border: none; border-radius: 4px; background: ${e?"var(--qd-color-danger, #dc3545)":"var(--qd-color-surface-muted, #ccc)"}; color: var(--qd-color-on-accent, white); cursor: ${e?"pointer":"not-allowed"}; font-size: 14px;"
              @click=${this.handleConfirmClear}
              ?disabled=${!e}
            >
              Delete All Data
            </button>
          </div>
        </div>
      </qd-modal>
    `}};async function Gn(e){const t=w();if(!t)return{ok:!1,error:`Database name not configured. Add <span id="${p}">dbName</span> to page.`};try{const s=Pe(t);return await s.init(),{ok:!0,updated:await s.updateStudent(e.release,e.serviceId,t=>function(e){const{pinSalt:t,pinIterations:s,pinKdf:n,...o}=e;return{...o,pinHash:"",pinResetAt:(new Date).toISOString()}}(t??e))}}catch(s){return console.error("PIN reset error:",s),{ok:!1,error:"Failed to reset PIN. Please try again."}}}ys([vs()],Jn.prototype,"showConfirmDialog",void 0),ys([vs()],Jn.prototype,"confirmText",void 0),ys([vs()],Jn.prototype,"password",void 0),ys([vs()],Jn.prototype,"checking",void 0),ys([vs()],Jn.prototype,"error",void 0),ys([vs()],Jn.prototype,"success",void 0),Jn=ys([ps("qd-instructor-manage")],Jn);var Zn=class extends hs{constructor(...e){super(...e),this.students=[],this.actionLabel="Select",this.actionName="",this.searchText="",this.handleSearchInput=e=>{this.searchText=e.target.value}}static{this.styles=ut`
    ${js}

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
      box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.45));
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

    /* White on the strong danger colour at 12 px; the orange was 3.16:1 at
       10 px (audit F8) */
    .action-btn {
      background: var(--qd-color-danger-strong, #b02a37);
      color: var(--qd-color-on-accent, white);
      border: none;
      border-radius: 4px;
      min-height: 24px;
      padding: 4px 10px;
      font-size: 12px;
      cursor: pointer;
    }

    .action-btn:hover {
      background: var(--qd-color-danger, #d32f2f);
    }

    .empty-message {
      padding: 16px;
      text-align: center;
      color: var(--qd-color-text-muted, #555);
      font-size: 12px;
    }
  `}get filteredStudents(){const e=this.searchText.toLowerCase().trim();return e?this.students.filter(t=>t.name.toLowerCase().includes(e)||t.serviceId.toLowerCase().includes(e)):this.students}emitSelect(e){this.dispatchEvent(new CustomEvent("select",{detail:e,bubbles:!0,composed:!0}))}render(){const e=this.filteredStudents;return Yt`
      <input
        type="text"
        class="search-input"
        placeholder="Search by name or ID..."
        aria-label="Search by name or service ID"
        .value=${this.searchText}
        @input=${this.handleSearchInput}
      />
      <div class="student-table-container">
        ${0===e.length?Yt`<div class="empty-message">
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
                  ${e.map(e=>Yt`<tr>
                        <td>${e.name}</td>
                        <td>${e.serviceId}</td>
                        <td>
                          <button
                            class="action-btn"
                            type="button"
                            aria-label="${this.actionName||this.actionLabel} for ${e.name}"
                            @click=${()=>this.emitSelect(e)}
                          >
                            ${this.actionLabel}
                          </button>
                        </td>
                      </tr>`)}
                </tbody>
              </table>`}
      </div>
    `}};ys([fs({type:Array})],Zn.prototype,"students",void 0),ys([fs({type:String})],Zn.prototype,"actionLabel",void 0),ys([fs({type:String})],Zn.prototype,"actionName",void 0),ys([vs()],Zn.prototype,"searchText",void 0),Zn=ys([ps("qd-student-table")],Zn);var Xn=class extends hs{constructor(...e){super(...e),this.students=[],this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage="",this.handleModalClose=()=>{this.confirmDialogOpen||(this.close(),this.dispatchEvent(new CustomEvent("close")))},this.handleResetClick=e=>{this.confirmingStudent=e,this.confirmDialogOpen=!0},this.handleConfirmReset=e=>{const t=this.confirmingStudent;t&&this.verifyThenReset(t,e.detail?.password??"")},this.handleCancelReset=()=>{this.confirmDialogOpen=!1,this.confirmingStudent=null}}static{this.styles=ut`
    :host {
      display: contents;
    }

    .pin-reset-content {
      min-width: min(400px, 100%); /* fits 320 px screens (audit F11) */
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
  `}set showModal(e){this.open=e}get showModal(){return this.open}close(){this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage=""}show(){this.open=!0}async verifyThenReset(e,t){const s=await oe(t);if(!s.ok)return this.confirmDialogOpen=!1,this.confirmingStudent=null,void(this.errorMessage=`${re(s)}. The PIN was not reset.`);await this.executeReset(e)}async executeReset(e){const t=await Gn(e);if(this.confirmDialogOpen=!1,this.confirmingStudent=null,t.ok){if(t.updated){const s=this.students.findIndex(t=>t.serviceId===e.serviceId);s>=0&&(this.students[s]=t.updated,this.students=[...this.students])}this.errorMessage="",this.dispatchEvent(new CustomEvent("qd:pin-reset",{detail:{serviceId:e.serviceId,resetBy:"instructor",timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}else this.errorMessage=t.error??"Failed to reset PIN. Please try again."}render(){const e=this.confirmingStudent,t=e?`Reset PIN for <strong>${O(e.name)}</strong> (${O(e.serviceId)})?<br><span style="font-size: 11px; color: var(--qd-color-text-muted, #555);">They will need to create a new PIN on next login.</span>`:"";return Yt`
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
                    actionName="Reset PIN"
                    @select=${e=>this.handleResetClick(e.detail)}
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
        .message=${t}
        confirmText="Reset PIN"
        cancelText="Cancel"
        destructive
        requirePassword
        @qd:confirm=${this.handleConfirmReset}
        @qd:cancel=${this.handleCancelReset}
      ></qd-confirm-dialog>
    `}};ys([fs({type:Array})],Xn.prototype,"students",void 0),ys([fs({type:Boolean,reflect:!0})],Xn.prototype,"open",void 0),ys([vs()],Xn.prototype,"confirmingStudent",void 0),ys([vs()],Xn.prototype,"confirmDialogOpen",void 0),ys([vs()],Xn.prototype,"errorMessage",void 0),ys([fs({type:Boolean})],Xn.prototype,"showModal",null),Xn=ys([ps("qd-pin-reset-dialog")],Xn);var eo=class extends hs{constructor(...e){super(...e),this.unlocked=!1,this.showScores=!1,this.students=[],this.showStudentAnswers=!1,this.showPinReset=!1,this.helpOpen=!1,this.handleLoginEvent=e=>{const t=e.detail?.role;this.updateVisibility(),"instructor"===t&&(this.unlock(),this.refreshStudents(),this.takeFocusAfterLogin())},this.handleLogoutEvent=()=>{this.updateVisibility(),this.lock()},this.handleResetPins=async()=>{await this.refreshStudents(),this.showPinReset=!0},this.handleClosePinReset=()=>{this.showPinReset=!1},this.handlePinReset=()=>{this.dispatchEvent(new CustomEvent("qd:pin-reset",{bubbles:!0,composed:!0}))},this.handleUnlock=()=>{this.unlocked=!0,this.dispatchEvent(new CustomEvent("qd:instructor-unlock",{bubbles:!0,composed:!0}))},this.handleViewScores=async()=>{await this.refreshStudents(),this.showScores=!0},this.handleCloseScores=()=>{this.showScores=!1},this.handleDataCleared=()=>{this.dispatchEvent(new CustomEvent("qd:data-cleared",{bubbles:!0,composed:!0})),this.students=[]},this.handleDataRestored=()=>{this.refreshStudents()},this.handleLogout=()=>{const e=U(F);(new Fs).clearSession(),this.dispatchEvent(new CustomEvent("qd:logout",{detail:{serviceId:e?.serviceId||"unknown"},bubbles:!0,composed:!0}))},this.handleToggleStudentAnswers=async e=>{const t=e.target;this.showStudentAnswers=t.checked,this.showStudentAnswers&&0===this.students.length&&await this.refreshStudents();const s=this.showStudentAnswers?"qd:instructor-show-answers":"qd:instructor-hide-answers";this.dispatchEvent(new CustomEvent(s,{bubbles:!0,composed:!0})),sessionStorage.setItem(M,String(this.showStudentAnswers))},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}static{this.styles=[An,ut`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `]}connectedCallback(){super.connectedCallback(),this.updateVisibility();const e=de();e&&(this.unlock(),this.refreshStudents());const t=sessionStorage.getItem(M);null!==t&&(this.showStudentAnswers="true"===t,this.showStudentAnswers&&e&&(this.restoreAnswersTimer=setTimeout(()=>{this.restoreAnswersTimer=void 0,this.dispatchEvent(new CustomEvent("qd:instructor-show-answers",{bubbles:!0,composed:!0}))},100))),document.addEventListener("qd:login",this.handleLoginEvent),document.addEventListener("qd:logout",this.handleLogoutEvent)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.restoreAnswersTimer),this.restoreAnswersTimer=void 0,document.removeEventListener("qd:login",this.handleLoginEvent),document.removeEventListener("qd:logout",this.handleLogoutEvent)}updateVisibility(){this.toggleAttribute("data-show",de())}async takeFocusAfterLogin(){await this.updateComplete,await new Promise(e=>setTimeout(e,0)),this.isConnected&&kn()&&this.shadowRoot?.querySelector(".instructor-panel")?.focus()}setStudents(e){this.students=e}async refreshStudents(){const e=U(F);if(e)try{const t=Fe();this.students=await t.getStudentsByRelease(e.release)}catch(t){console.error("Failed to load students:",t),this.students=[]}}unlock(){this.unlocked=!0}lock(){this.unlocked=!1,this.showScores=!1,this.showPinReset=!1}render(){return this.unlocked?Yt`
      <div class="instructor-panel" role="region" aria-label="Instructor tools" tabindex="-1">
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
          .title=${$n("instructor").title}
          .content=${$n("instructor").body}
          @qd:modal-close=${this.handleHelpClose}
        ></qd-help-popup>
      </div>
    `:Yt`
        <qd-instructor-unlock @qd:instructor-unlock=${this.handleUnlock}></qd-instructor-unlock>
      `}};ys([vs()],eo.prototype,"unlocked",void 0),ys([vs()],eo.prototype,"showScores",void 0),ys([vs()],eo.prototype,"students",void 0),ys([vs()],eo.prototype,"showStudentAnswers",void 0),ys([vs()],eo.prototype,"showPinReset",void 0),ys([vs()],eo.prototype,"helpOpen",void 0),eo=ys([ps("qd-instructor")],eo);var to="important",so=" !"+to,no=vn(class extends bn{constructor(e){if(super(e),e.type!==mn||"style"!==e.name||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,s)=>{const n=e[s];return null==n?t:t+`${s=s.includes("-")?s:s.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${n};`},"")}update(e,[t]){const{style:s}=e.element;if(void 0===this.ft)return this.ft=new Set(Object.keys(t)),this.render(t);for(const n of this.ft)t[n]??(this.ft.delete(n),n.includes("-")?s.removeProperty(n):s[n]=null);for(const n in t){const e=t[n];if(null!=e){this.ft.add(n);const t="string"==typeof e&&e.endsWith(so);n.includes("-")||t?s.setProperty(n,t?e.slice(0,-11):e,t?to:""):s[n]=e}}return Jt}}),oo=".lx-fold",ro={login:[{title:"New here?",places:[{target:"qd-login",text:"See how to log in, in three short notes. If you have logged in to this course before, carry on and log in."}]},{title:"Your name and service ID",places:[{target:'qd-login >>> input[name="serviceId"]',text:"Enter your name, then your own service ID. Your answers are kept under that ID, so use the same one every time."}]},{title:"Your PIN",places:[{target:'qd-login >>> input[name="pin"]',text:"First time here? Choose any 4 digits and remember them. Otherwise, use the PIN you chose before. If you forget it, your instructor can reset it."}]},{title:"Log in",places:[{target:"qd-login >>> button.login-btn",text:"Press this button. The first time, it says Create and asks for your PIN again, to make sure you typed what you meant."}]}],course:[{title:"You are logged in",places:[{target:"qd-status",text:"See how the course works, in three short notes. Your instructor can see whether you did."},{target:oo,text:"See how the course works, in three short notes. Your instructor can see whether you did."}]},{title:"The course",places:[{target:"body:not(.lx-slim) .lx-rail",text:"Every page is listed here, and you can open them in any order. The circle beside a page fills in as you get its answers right."},{target:".lx-rail",text:"Every page is listed here, and you can open them in any order. The list is folded to make room: press » to see its names. A circle fills in as you get the page right."}]},{title:"Answering",places:[{target:".lx-go",text:"This opens the next page with something left to do. You take each page one step at a time, and your answers save themselves."},{target:".lx-step-foot",text:"Answer the question or fill in the analysis, then press Next. Your work saves itself. You see at once if an answer is right, and you can try again. Your instructor sees how many tries you needed."}]},{title:"Progress, help and logging out",places:[{target:"qd-status",text:"Your progress is here. Press ? for help, or to see this again. Press Logout when you finish, because other people use this computer."},{target:oo,text:"Press this to see your progress, help and Logout. Log out when you finish, because other people use this computer."}]}]},io=16;function ao(){const e=U(F);return e&&"INSTRUCTOR"!==e.serviceId&&ce()?e:null}function co(e){let t=document,s=null;for(const n of e.target.split(" >>> "))s=t?.querySelector(n)??null,t=s?.shadowRoot;return s&&s.getClientRects().length>0&&"hidden"!==getComputedStyle(s).visibility?s:null}var lo=class extends hs{constructor(...e){super(...e),this.phase=null,this.index=0,this.cardAt={},this.ringAt=null,this.text="",this.checkedFor="",this.handleLogin=()=>{if("login"===this.phase){const e=this.index>0,t=this.mark("completed");this.hide(),e&&this.holdResult("login",t)}ao()||this.forget()},this.handleRecordReady=()=>{this.offerCourse()},this.handleLogout=()=>{this.forget(),this.show("login")},this.handleStart=()=>{if(ao())this.show("course");else{if(U(F))return;this.show("login")}window.setTimeout(()=>this.renderRoot.querySelector(".card")?.focus(),0)},this.handleKeydown=e=>{"Escape"===e.key&&this.finish("closed")}}static{this.styles=ut`
    :host {
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    .card {
      position: fixed;
      z-index: 1001;
      box-sizing: border-box;
      width: 340px;
      max-width: calc(100vw - 32px);
      padding: 16px 18px;
      background: var(--qd-color-surface, #fff);
      color: var(--qd-color-text, #333);
      border: 1px solid var(--qd-color-warning, #b26a00);
      border-radius: 8px;
      box-shadow: 0 6px 24px var(--qd-color-shadow, rgba(0, 0, 0, 0.3));
      font-size: 15px;
      line-height: 1.5;
    }

    /* Shows the place without getting in the way of using it */
    .ring {
      position: fixed;
      z-index: 1000;
      box-sizing: border-box;
      border: 3px solid var(--qd-color-warning, #b26a00);
      border-radius: 8px;
      pointer-events: none;
    }

    h2 {
      margin: 0 32px 6px 0;
      font-size: 17px;
      line-height: 1.3;
    }

    p {
      margin: 0;
    }

    .foot {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 14px;
    }

    .count {
      margin-right: auto;
      font-size: 13px;
      color: var(--qd-color-text-muted, #555);
    }

    button {
      min-height: 32px;
      padding: 6px 14px;
      border: 1px solid var(--qd-color-border, #767676);
      border-radius: 4px;
      background: none;
      color: inherit;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }

    button:hover {
      background: var(--qd-color-surface-alt, #f0f0f0);
    }

    button.main {
      background: var(--qd-color-primary, #0066cc);
      border-color: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
      font-weight: 600;
    }

    button.main:hover {
      background: var(--qd-color-primary-strong, #0052a3);
    }

    button.close {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 32px;
      padding: 0;
      border-color: transparent;
      font-size: 20px;
      line-height: 1;
    }

    button:focus-visible,
    .card:focus-visible {
      outline: 3px solid var(--qd-color-focus-ring, rgba(0, 102, 204, 0.7));
      outline-offset: 2px;
    }

    @media print {
      :host {
        display: none;
      }
    }
  `}connectedCallback(){if(super.connectedCallback(),document.addEventListener("qd:login",this.handleLogin),document.addEventListener("qd:cache-rebuild",this.handleRecordReady),document.addEventListener("qd:logout",this.handleLogout),document.addEventListener("qd:walkthrough-start",this.handleStart),ao())this.offerCourse();else if(!U(F)){const e=this.held;e.results?.login||this.show("login",e.index??0)}}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:login",this.handleLogin),document.removeEventListener("qd:cache-rebuild",this.handleRecordReady),document.removeEventListener("qd:logout",this.handleLogout),document.removeEventListener("qd:walkthrough-start",this.handleStart),window.clearInterval(this.follow)}get held(){return U(Q)??{}}hold(e){H(Q,{...this.held,...e})}get notes(){return this.phase?ro[this.phase]:[]}show(e,t=0){this.phase=e,this.index=Math.min(t,ro[e].length-1),this.hold({phase:e,index:this.index}),this.place(),window.clearInterval(this.follow),this.follow=window.setInterval(()=>this.place(),250)}hide(){this.phase=null,this.ringAt=null,window.clearInterval(this.follow),this.hold({phase:void 0,index:void 0})}mark(e){return{outcome:e,step:this.index+1,steps:this.notes.length,at:(new Date).toISOString()}}finish(e){const t=this.phase;if(!t)return;const s=this.mark(e),n=document.activeElement===this;this.hide(),this.holdResult(t,s);const o=ao();o&&this.saveResults(o),n&&this.returnFocus()}holdResult(e,t){this.hold({results:{...this.held.results,[e]:t}})}async saveResults(e){try{for(const t of["login","course"]){const s=this.held.results?.[t];s&&(await Fe().updateStudentRecord(e,e=>Tn(e,t,s)),this.held.results?.[t]?.at===s.at&&this.holdResult(t))}}catch(t){i(`Walkthrough result not saved: ${t.message}`)}}returnFocus(){(document.querySelector("qd-login[data-show]")?.shadowRoot?.querySelector("input")??document.querySelector("qd-status")?.shadowRoot?.querySelector(".status-panel"))?.focus()}async offerCourse(){const e=ao();if(!e||this.checkedFor===e.serviceId)return;this.checkedFor=e.serviceId;const{phase:t,index:s}=this.held;await this.saveResults(e);const n=await Fe().loadStudentRecord(e);ao()?.serviceId!==e.serviceId||this.phase||("course"===t?this.show("course",s):n.walkthrough?.course||this.held.results?.course||this.show("course"))}forget(){sessionStorage.removeItem(Q),this.checkedFor=""}go(e){this.phase&&this.show(this.phase,this.index+e)}place(){const e=this.notes[this.index];if(!e)return;const t=e.places.find(e=>co(e)),s=t?co(t):null;this.text=(t??e.places[0]).text;const n=s?.getBoundingClientRect(),o=this.renderRoot.querySelector(".card")?.getBoundingClientRect(),r=o?.width||340,i=o?.height||200,a=window.innerWidth-r-io,d=document.querySelector(".lx-step-foot")?.getBoundingClientRect(),c=(d?.height?d.top:window.innerHeight-36+io)-i-io;let l=a,u=c;n&&(n.right+io<=a?(l=n.right+io,u=n.top):(l=n.left,u=n.bottom+io<=c?n.bottom+io:n.top-i-io));const h={left:`${Math.max(io,Math.min(l,a))}px`,top:`${Math.max(36,Math.min(u,c))}px`},p=n&&{left:n.left-5+"px",top:n.top-5+"px",width:`${n.width+10}px`,height:`${n.height+10}px`};JSON.stringify([h,p])!==JSON.stringify([this.cardAt,this.ringAt])&&(this.cardAt=h,this.ringAt=p??null)}updated(e){this.phase&&(e.has("phase")||e.has("index")||e.has("text"))&&this.place()}render(){const e=this.notes[this.index];if(!e)return Gt;const t=0===this.index,s=this.index===this.notes.length-1;return Yt`
      ${this.ringAt?Yt`<div class="ring" style=${no(this.ringAt)}></div>`:Gt}
      <section
        class="card"
        aria-label="Walkthrough"
        tabindex="-1"
        style=${no(this.cardAt)}
        @keydown=${this.handleKeydown}
      >
        <div aria-live="polite">
          <h2>${e.title}</h2>
          <p>${this.text}</p>
        </div>
        <div class="foot">
          <span class="count">${this.index+1} of ${this.notes.length}</span>
          ${t?Yt`<button type="button" @click=${()=>this.finish("skipped")}>Skip</button>`:Yt`<button type="button" @click=${()=>this.go(-1)}>Back</button>`}
          <button
            type="button"
            class="main"
            @click=${()=>s?this.finish("completed"):this.go(1)}
          >
            ${t?"Show me":s?"Done":"Next"}
          </button>
        </div>
        <button
          type="button"
          class="close"
          aria-label="Close the walkthrough"
          @click=${()=>this.finish("closed")}
        >
          <span aria-hidden="true">×</span>
        </button>
      </section>
    `}};ys([vs()],lo.prototype,"phase",void 0),ys([vs()],lo.prototype,"index",void 0),ys([vs()],lo.prototype,"cardAt",void 0),ys([vs()],lo.prototype,"ringAt",void 0),ys([vs()],lo.prototype,"text",void 0),lo=ys([ps("qd-walkthrough")],lo);var uo="Open this course in Chrome or Edge to answer these questions.";var ho=".wh_top_menu_and_indexterms_link";function po(e={}){const t=e.statusPanelContainer||ho;var s;!function(e){const t=document.querySelector(e);if(!t)return o(`Login component not injected: container '${e}' not found`),null;const s=document.createElement("qd-login");t.appendChild(s),o("Login component injected")}(t),function(e){const t=document.querySelector(e);if(!t)return o(`Status component not injected: container '${e}' not found`),null;const s=document.createElement("qd-status");t.appendChild(s),o("Status component injected")}(t),function(e){const t=document.querySelector(e);if(!t)return o(`Instructor component not injected: container '${e}' not found`),null;const s=document.createElement("qd-instructor");t.appendChild(s),o("Instructor component injected")}(t),s=t,document.querySelector(s)&&document.body.prepend(document.createElement("qd-walkthrough")),fo(t)}var go="qd-panel-host",mo="qd-panel-host-parent";function fo(e){const t=document.querySelector(e);t&&(t.classList.add(go),t.parentElement?.classList.add(mo))}var vo={red:"qd-badge-red",amber:"qd-badge-amber",green:"qd-badge-green"},bo={unstarted:"red",incomplete:"amber",complete:"green"};function wo(e){Object.values(vo).forEach(t=>{e.classList.remove(t)}),e.querySelector(`.${yo}`)?.remove(),e.querySelector(`.${xo}`)?.remove()}var yo="qd-badge-state",xo="qd-badge-sep",qo={unstarted:"Not started",incomplete:"In progress",complete:"Complete"};function $o(e){var t,s;!function(e,t){wo(e);const s=vo[bo[t]];e.classList.add(s);const n=document.createElement("span");n.className=xo,n.textContent=", ";const o=document.createElement("span");o.className=yo,o.textContent=qo[t],e.append(n,o)}(e,(t=e.getAttribute("data-page-id"),s=U(j),t&&s?.pages?s.pages[t]?.state??"unstarted":"unstarted"))}function So(){const e=document.querySelectorAll(".quizPageBtn"),t=U(j),s=de();if(!t||s)return e.forEach(e=>{wo(e)}),void o(s?`Removed badge styling from ${e.length} page links (instructor mode)`:`Removed badge styling from ${e.length} page links (no session)`);e.forEach(e=>{$o(e)}),o(`Updated ${e.length} page badges`)}function ko(e){const{pageId:t}=e.detail,s=document.querySelector(`[data-page-id="${t}"]`);s&&s.classList.contains("quizPageBtn")&&($o(s),o(`Updated badge for page ${t}`))}function Io(){o("Cache rebuilt, refreshing all badges"),So()}function Ao(){o("Logout detected, removing all badge styling");const e=document.querySelectorAll(".quizPageBtn");e.forEach(e=>{wo(e)}),o(`Removed badge styling from ${e.length} page links`)}var Co={initialized:!1};async function Eo(e={}){if(Co.initialized)return void i("Bootstrap already initialized, skipping");if(o("Bootstrapping Sonar Quiz System..."),function(){if(document.getElementById("qd-global-styles"))return;const e=document.createElement("style");e.id="qd-global-styles",e.textContent="\n    /* Sonar Quiz System - Global Styles */\n    .qd-hidden {\n      display: none !important;\n    }\n\n    /* Quiz table interactive mode styles */\n    .qd-quiz-interactive .qd-quiz-input {\n      width: 100%;\n      padding: 0.5rem;\n      font-size: inherit;\n      border: 1px solid var(--qd-color-border, #ccc);\n      border-radius: 4px;\n    }\n\n    /*\n     * A visible focus ring on every answer control: the WebHelp page CSS\n     * removes the browser's own from text inputs, which left the numeric\n     * answer box with no focus indicator at all (audit F3, WCAG 2.4.7)\n     */\n    .qd-quiz-interactive .qd-quiz-input:focus-visible,\n    .qd-analysis-interactive .qd-editable:focus-visible {\n      outline: 2px solid var(--qd-color-primary, #0066cc);\n      outline-offset: 2px;\n    }\n\n    /* Ensure select elements inherit font properly */\n    .qd-quiz-interactive select.qd-quiz-input {\n      font-family: inherit;\n      font-size: inherit;\n    }\n\n    /* Visually hidden text that screen readers still announce (SRD 013 A11Y-02) */\n    .qd-sr-only {\n      position: absolute !important;\n      width: 1px;\n      height: 1px;\n      padding: 0;\n      margin: -1px;\n      overflow: hidden;\n      clip: rect(0, 0, 0, 0);\n      white-space: nowrap;\n      border: 0;\n    }\n\n    /* Validation styling for answer cells */\n    .qd-quiz-interactive .qd-answer-correct {\n      background-color: var(--qd-color-success-tint, #d4edda) !important;\n      border-color: var(--qd-color-success, #28a745) !important;\n    }\n\n    .qd-quiz-interactive .qd-answer-incorrect {\n      background-color: var(--qd-color-danger-tint, #f8d7da) !important;\n      border-color: var(--qd-color-danger, #dc3545) !important;\n    }\n\n    /* Non-colour correctness cue: a mark plus hidden text (SRD 013 A11Y-02) */\n    .qd-answer-feedback {\n      display: inline-block;\n      margin-top: 4px;\n      font-size: 0.9em;\n      font-weight: 600;\n    }\n\n    /* #1a6b2d is 5.3:1 on the success tint (#1e7b34 was 4.3:1; issue #124) */\n    .qd-answer-correct .qd-answer-feedback {\n      color: var(--qd-color-success-strong, #1a6b2d);\n    }\n\n    .qd-answer-incorrect .qd-answer-feedback {\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Invalid numeric input message (SRD 013 UX-03) */\n    .qd-input-error {\n      display: block;\n      margin-top: 4px;\n      font-size: 0.85em;\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    .qd-quiz-interactive .qd-quiz-input[aria-invalid='true'] {\n      border-color: var(--qd-color-danger-strong, #b02a37);\n      outline-color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Prompt shown above quiz tables while nobody is logged in (SRD 013 UX-05) */\n    .qd-login-notice {\n      margin: 0 0 8px;\n      padding: 6px 10px;\n      border-left: 3px solid var(--qd-color-primary, #1d6fb8);\n      background: var(--qd-color-primary-tint, #e8f1fb);\n      color: var(--qd-color-primary-strong, #0b4f8a);\n      font-size: 0.9em;\n    }\n\n    /* In place of the login panel, in a browser that cannot run the course */\n    .qd-browser-notice {\n      margin: 0;\n      padding: 10px 12px;\n      border: 2px solid var(--qd-color-danger, #d32f2f);\n      background: var(--qd-color-danger-tint, #ffebee);\n      color: var(--qd-color-text, #333);\n      font-size: 1rem;\n      font-weight: 600;\n    }\n\n    /*\n     * Narrow screens: give the header's panel container its own full-width row\n     * so the login and status panels stay on screen (SRD 013 UX-06)\n     */\n    /* !important: Oxygen's c-no-wrap and Bootstrap's navbar-collapse rules\n       outrank a single class; these only touch elements we marked */\n    @media (max-width: 1000px) {\n      .qd-panel-host-parent {\n        flex-wrap: wrap !important;\n      }\n\n      .qd-panel-host-parent > .qd-panel-host {\n        flex: 1 1 100% !important;\n        max-width: 100% !important;\n        justify-content: flex-end;\n      }\n\n      .qd-panel-host qd-login,\n      .qd-panel-host qd-status,\n      .qd-panel-host qd-instructor {\n        max-width: 100%;\n      }\n    }\n\n    /* Home page badge styles (R/A/G indicators) */\n    .qd-badge-red {\n      border-left: 4px solid var(--qd-color-danger, #d32f2f) !important;\n      background-color: var(--qd-color-danger-tint, #ffebee) !important;\n    }\n\n    .qd-badge-amber {\n      border-left: 4px solid var(--qd-color-warning, #ff9800) !important;\n      background-color: var(--qd-color-warning-tint, #fff3e0) !important;\n    }\n\n    .qd-badge-green {\n      border-left: 4px solid var(--qd-color-success, #4caf50) !important;\n      background-color: var(--qd-color-success-tint, #e8f5e9) !important;\n    }\n\n    /* The page state in words, beside the colour (audit F5). The border is\n       currentColor, so it stays visible in Windows High Contrast. */\n    .qd-badge-state {\n      display: inline-block;\n      margin-left: 0.6em;\n      padding: 0.1em 0.5em;\n      border: 1px solid currentColor;\n      border-radius: 1em;\n      font-size: 0.55em;\n      font-weight: 600;\n      vertical-align: middle;\n      white-space: nowrap;\n    }\n\n    /* A comma for screen readers only, so the title and state are not run together */\n    .qd-badge-sep {\n      position: absolute;\n      width: 1px;\n      height: 1px;\n      overflow: hidden;\n      clip: rect(0 0 0 0);\n      white-space: nowrap;\n    }\n\n    /* Instructor-mode student answers/entries are now rendered by the\n       Shadow-DOM <qd-student-answers> / <qd-student-entries> components, which\n       own their styles. No global rules are needed here. */\n  ",document.head.appendChild(e),o("Global styles injected")}(),function(e=navigator.userAgent,t=window.location.protocol){return"file:"===t&&/\bFirefox\//.test(e)}())return void function(e){i("Unsupported browser: showing a message instead of the login"),function(e=ho){const t=document.createElement("p");t.className="qd-browser-notice",t.setAttribute("role","alert"),t.textContent="This course does not work in Firefox, which would lose your login and answers between pages. Open this course in Chrome or Edge.";const s=document.querySelector(e);s?(s.appendChild(t),fo(e)):document.body.prepend(t)}(e.statusPanelContainer),To("table.qd-quiz","quiz",e=>ks(e,{interactive:!1})),To("table.qd-analysis","analysis",e=>Ps(e,{interactive:!1})),document.querySelectorAll(".qd-login-notice").forEach(e=>{e.textContent=uo}),Co.initialized=!0}(e);if(!e.dbName){const e="FATAL: dbName not provided in bootstrap config. Processing stopped.";throw console.error(e),new Error(e)}await Fe(e.dbName).init(),await async function(){se=!1;const e=sessionStorage.getItem(W);if(null===e)return!1;if(await te(e))return se=!0,!0;sessionStorage.removeItem(W);try{"INSTRUCTOR"===JSON.parse(sessionStorage.getItem(F)??"null")?.serviceId&&sessionStorage.removeItem(F)}catch{}return!1}();const t=new Bs;t.initialize(),Co.eventCoordinator=t;const s=new Vs;s.initialize(),Co.sessionCoordinator=s,po({statusPanelContainer:e.statusPanelContainer,dbName:e.dbName}),!1!==e.autoEnhanceQuizTables&&To("table.qd-quiz","quiz",e=>ks(e,{interactive:!1})),!1!==e.autoEnhanceAnalysisTables&&To("table.qd-analysis","analysis",e=>Ps(e,{interactive:!1})),!1!==e.autoEnhanceHomeBadges&&function(){const e=document.querySelectorAll(".quizPageBtn");if(0===e.length)return void o("No .quizPageBtn links found, skipping badge enhancement");o(`Enhancing home page badges for ${e.length} link(s)...`);try{document.querySelectorAll(".quizPageBtn").forEach(e=>{const t=function(e){const t=e.getAttribute("href");return t&&t.substring(t.lastIndexOf("/")+1).replace(/\.html?$/i,"")||null}(e);t?(e.setAttribute("data-page-id",t),o(`Set data-page-id="${t}" for link: ${e.textContent?.trim()}`)):o(`Failed to extract pageId from href: ${e.getAttribute("href")}`)}),So(),document.addEventListener("qd:state-changed",ko),document.addEventListener("qd:cache-rebuild",Io),document.addEventListener("qd:logout",Ao),o("Home page badges enhanced with event listeners"),o("Home page badges enhanced")}catch(t){i(`Failed to enhance home badges: ${t.message}`)}}(),await async function(){if(de())return o("Instructor session detected, revealing answers in non-interactive tables"),void Lo();const e=U(F);if(!e)return void o("No existing session, tables remain in non-interactive mode");o(`Existing session detected for ${e.serviceId}, upgrading tables to interactive mode`);const t=Fe();let s=U(j);if(!s){o("Cache not found, rebuilding from IndexedDB...");try{const n=await t.loadStudentRecord(e);s=t.buildCache(n),H(j,s),o(`Cache rebuilt from IndexedDB: ${s.totals.total} total questions`)}catch{i("Failed to rebuild cache from IndexedDB, using empty cache"),s={totals:{total:0,answered:0,correct:0},pages:{}},H(j,s)}}const n=Us();if(!n)return void o("No pageId found, skipping table upgrade");const r=document.querySelectorAll("table.qd-quiz");r.length>0&&(o(`Upgrading ${r.length} quiz table(s) to interactive mode...`),r.forEach(e=>{ks(e,{interactive:!0,pageId:n})}));const a=document.querySelectorAll("table.qd-analysis");a.length>0&&(o(`Upgrading ${a.length} analysis table(s) to interactive mode...`),a.forEach(e=>{Ps(e,{interactive:!0,pageId:n})}))}(),document.addEventListener("qd:login",e=>{"instructor"===e.detail?.role&&(o("Instructor login event received, revealing quiz answers"),Lo())}),Co.initialized=!0,o("Bootstrap complete")}function To(e,t,s){const n=document.querySelectorAll(e);if(0===n.length)return void o(`No ${t} tables found to enhance`);o(`Enhancing ${n.length} ${t} table(s) in non-interactive mode...`);let r=0;for(const o of Array.from(n))try{s(o),r++}catch(a){i(`Failed to enhance ${t} table: ${a.message}`)}o(`Enhanced ${r} of ${n.length} ${t} table(s) (non-interactive)`)}function Lo(){const e=Us(),t=document.querySelectorAll("table.qd-quiz");0!==t.length?(t.forEach(t=>{const s=Is(t);s&&(s.pageId=e,Ms(t,s,{addInstructorClass:!0}))}),o(`Revealed answers for instructor on ${t.length} quiz table(s)`)):o("No quiz tables found to reveal answers for")}if("undefined"!=typeof window){const e=()=>{o("Auto-initializing Sonar Quiz System");const e=b();Eo({dbName:e.dbName,statusPanelContainer:e.statusPanelContainer,autoEnhanceQuizTables:!0,autoEnhanceAnalysisTables:!0,autoEnhanceHomeBadges:!0}).catch(e=>{console.error("[FATAL] Bootstrap failed:",e)})};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",()=>{e()}):e()}return e.BUILD_ID="d1bece4e",e.VERSION="0.2.0",e.setDebugMode=function(e){t=e},e}({});
//# sourceMappingURL=sonar-quiz.iife.js.map