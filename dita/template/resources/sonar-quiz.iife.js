var SonarQuiz=function(e){Object.defineProperty(e,Symbol.toStringTag,{value:"Module"});var t=!1;function s(e){return e.length<2?"**":2===e.length?e:e.slice(0,2)+"*".repeat(e.length-2)}function n(e){if(null===e||"object"!=typeof e)return e;const t={};for(const[r,o]of Object.entries(e))"name"!==r&&"passwordHash"!==r&&(t[r]="serviceId"!==r||"string"!=typeof o?"object"!=typeof o||null===o?o:n(o):s(o));return t}function r(e,s){t&&(void 0!==s?console.log(`[INFO] ${e}`,n(s)):console.log(`[INFO] ${e}`))}function o(e,s){if(s instanceof Error){const n={name:s.name,message:s.message};t&&s.stack&&(n.stack=s.stack),console.error(`[ERROR] ${e}`,n)}else void 0!==s?console.error(`[ERROR] ${e}`,n(s)):console.error(`[ERROR] ${e}`)}function i(e,t){void 0!==t?console.warn(`[WARN] ${e}`,n(t)):console.warn(`[WARN] ${e}`)}var a=".wh_top_menu_and_indexterms_link",d=".wh_publication_title .title",c="",l="qd-status-container",u="qd-title-selector",h="qd-instructor-hash",p="qd-db-name",g="qd-answer-key",m="qd-question-total";function f(){const e=document.getElementById(m)?.textContent?.trim()??"";if(!/^\d+$/.test(e))return;const t=Number(e);return t>0?t:void 0}function v(e,t){const s=document.querySelector(`#${e}`);if(!s)return t;const n=s.textContent?.trim()||"";return""===n?(i(`Config element #${e} found but empty, using default: "${t}"`),t):(r(`Config read from #${e}: "${n}"`),n)}function b(){r("Reading configuration from DOM...");const e=function(e){const t=document.querySelector(`#${e}`);if(!t){const t=`FATAL: Required config element #${e} not found in DOM. Processing stopped.`;throw console.error(t),new Error(t)}const s=t.textContent?.trim()||"";if(""===s){const t=`FATAL: Required config element #${e} is empty. Processing stopped.`;throw console.error(t),new Error(t)}return r(`Required config read from #${e}: "${s}"`),s}(p),t={statusPanelContainer:v(l,a),titleSelector:v(u,d),instructorHash:v(h,c),dbName:e};return r("Configuration loaded:",t),t}function w(){return document.querySelector(`#${p}`)?.textContent?.trim()||""}function y(){return document.querySelector(v(u,d))?.textContent?.trim()||""}var q="0123456789-+.";function x(e){return e.trim().startsWith("qd1:")}function $(e){return/^[A-Z]{13}$/.test(e)&&13===new Set(e).size}function I(){return document.getElementById(g)?.textContent?.trim()??""}var A=class extends Error{};function C(e,t){const s=e.trim();if(!s.startsWith("qd1:"))return s;if(!$(t))throw new A("Encoded quiz answer found but #qd-answer-key is missing or invalid");let n="";for(const r of s.slice(4)){const e=t.indexOf(r);if(e<0)throw new A(`Encoded quiz answer contains "${r}", which the key does not map`);n+=q[e]}return n}function E(e,t=""){const s=[],n=[];if(!e.classList.contains("qd-quiz"))return s.push('Table must have class "qd-quiz"'),{element:e,questions:n,errors:s};const r=Array.from(e.querySelectorAll("tbody tr"));return 0===r.length?(s.push("Quiz table has no data rows"),{element:e,questions:n,errors:s}):(r.forEach((e,r)=>{const o=Array.from(e.querySelectorAll("td"));if(3!==o.length)return void s.push(`Row ${r+1} has ${o.length} columns, expected 3 (Question | Answer | Detail)`);const i=o[0],a=o[1],d=o[2];if(!i||!a||!d)return;const c=i.textContent?.trim()||"";if(!c)return void s.push(`Row ${r+1} has empty question text`);let l;try{l=C(a.textContent??"",t)}catch(p){return void s.push(`Row ${r+1}: ${p.message}`)}if(!l)return void s.push(`Row ${r+1} has empty answer`);const u=d.querySelector("ol");if(u){const e=(h=u,Array.from(h.querySelectorAll("li")).map(e=>e.textContent?.trim()||"").filter(e=>e.length>0));if(0===e.length)return void s.push(`Row ${r+1} MCQ has no options in <ol>`);n.push({text:c,kind:"mcq",correctAnswer:l,options:e})}else{let e;try{e=C(d.textContent??"",t)}catch(p){return void s.push(`Row ${r+1}: ${p.message}`)}const o=parseFloat(e);if(isNaN(o))return void s.push(`Row ${r+1} appears to be numeric but has invalid tolerance: "${e}"`);n.push({text:c,kind:"numeric",correctAnswer:l,tolerance:o})}var h}),{element:e,questions:n,errors:s.length>0?s:void 0})}function T(e,t){const s=t.answers.length,n=t.answers.filter(e=>""!==e.answer.trim()).length,r=t.answers.filter(e=>e.success).length;return{state:t.state,total:s,answered:n,correct:r,last:t.lastAttempted,answers:t.answers,analysis:t.analysis}}var L=class{constructor(){this.timers=new Map}debounce(e,t,s=200){const n=this.timers.get(e);void 0!==n&&clearTimeout(n);const r=setTimeout(()=>{this.timers.delete(e),t()},s);this.timers.set(e,r)}cancel(e){const t=this.timers.get(e);return void 0!==t&&(clearTimeout(t),this.timers.delete(e),!0)}cancelAll(){let e=0;for(const t of this.timers.values())clearTimeout(t),e++;return this.timers.clear(),e}isPending(e){return this.timers.has(e)}getPendingCount(){return this.timers.size}};function N(e){const t=e.querySelector("tbody");return t?Array.from(t.querySelectorAll("tr")):[]}function R(e){return Array.from(e.cells)}function _(e){return e&&e.textContent?.trim()||""}function z(e,t,s){const n=document.createElement(e);return void 0!==t&&(n.textContent=t),void 0!==s&&(n.className=s),n}function P(e,...t){e.classList.add(...t)}function D(e,...t){e.classList.remove(...t)}function O(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var M="qd/instructor/showAnswers";function U(e){try{const t=sessionStorage.getItem(e);return t?JSON.parse(t):null}catch(o){return i(`Failed to parse JSON from sessionStorage key: ${e}`,o),null}}function H(e,t){try{const s=JSON.stringify(t);return sessionStorage.setItem(e,s),!0}catch(o){return i(`Failed to store JSON in sessionStorage key: ${e}`,o),!1}}var B=6e5,F="qd/session",j="qd/state",W="qd/instructor",V="qd:pin-attempts",Q="qd:session-expired",K=3,J=3e4,Y=6e5,G=16,Z=class{constructor(e=0){this.freeFailures=e,this.failureCount=0,this.lockoutUntil=null}attempt(){return!(this.lockoutUntil&&Date.now()<this.lockoutUntil)&&(this.lockoutUntil&&Date.now()>=this.lockoutUntil&&(this.lockoutUntil=null),!0)}recordFailure(){if(this.failureCount++,this.failureCount<=this.freeFailures)return;const e=[2e3,4e3,8e3,16e3,3e4],t=e[Math.min(this.failureCount-this.freeFailures-1,e.length-1)]??3e4;this.lockoutUntil=Date.now()+t}reset(){this.failureCount=0,this.lockoutUntil=null}getRemainingSeconds(){if(!this.lockoutUntil)return 0;const e=Math.max(0,this.lockoutUntil-Date.now());return Math.ceil(e/1e3)}isLockedOut(){return null!==this.lockoutUntil&&Date.now()<this.lockoutUntil}};function X(){return document.getElementById(h)?.textContent?.trim()||""}async function ee(e){const t=X().toLowerCase();if(!t)return!1;const s=await async function(e){const t=(new TextEncoder).encode(e),s=await crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(s)).map(e=>e.toString(16).padStart(2,"0")).join("")}(e);return async function(e,t){if(e.length!==t.length)return!1;if(0===e.length)return!0;const s=new TextEncoder,n=s.encode(e),r=s.encode(t);try{const e=await crypto.subtle.importKey("raw",n,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),t=await crypto.subtle.sign("HMAC",e,r),s=await crypto.subtle.importKey("raw",r,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),o=await crypto.subtle.sign("HMAC",s,n);if(t.byteLength!==o.byteLength)return!1;const i=new Uint8Array(t),a=new Uint8Array(o);let d=0;for(let n=0;n<i.length;n++)d|=(i[n]??0)^(a[n]??0);return 0===d}catch(o){return console.error("Constant-time comparison failed:",o),!1}}(64===t.length?s:s.substring(0,12),t)}var te=!1,se=new Z(K-1);async function ne(e){return se.attempt()?await ee(e)?(se.reset(),{ok:!0}):(se.recordFailure(),{ok:!1,reason:"incorrect"}):{ok:!1,reason:"locked",retryInSeconds:se.getRemainingSeconds()}}function re(e){return"locked"===e.reason?`Too many attempts. Try again in ${e.retryInSeconds}s`:"Incorrect instructor password"}async function oe(e){return!!(await ee(e))&&(sessionStorage.setItem(W,e),te=!0,!0)}function ie(){return null!==U(F)}function ae(){return te&&null!==sessionStorage.getItem(W)}var de=new WeakMap;function ce(e){const t=e.querySelectorAll("thead th, thead td");t[1]&&P(t[1],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td");t[1]&&(P(t[1],"qd-hidden"),t[1].textContent="",D(t[1],"qd-answer-correct","qd-answer-incorrect"))})}function le(e){const t=e.querySelectorAll("thead th, thead td");t[2]&&P(t[2],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td")[2];t&&(P(t,"qd-hidden"),de.has(t)||de.set(t,t.innerHTML),t.textContent="")})}var ue=new WeakMap;var he=new WeakMap;function pe(e,t){let s=he.get(e);if(!t)return void s?.remove();s||(s=document.createElement("p"),s.className="qd-login-notice",s.setAttribute("role","note"),s.textContent="Log in to answer these questions.",he.set(e,s));const n=!0===e.parentElement?.classList.contains("simpletable-container")?e.parentElement:e;s.isConnected||n.parentNode?.insertBefore(s,n)}function ge(e,t){const s=function(e,t){if("mcq"===e.kind){const s=(e.options||[]).map((e,t)=>({value:String(t+1),text:`${t+1}. ${e}`}));return{type:"select",className:"qd-quiz-input",placeholder:"Select an answer...",value:t?.answer||"",options:s}}return{type:"text",className:"qd-quiz-input",placeholder:"Enter value",value:t?.answer||""}}(e,t);if("select"===s.type){const e=z("select");e.className=s.className;const t=z("option");return t.value="",t.textContent=s.placeholder,t.disabled=!0,e.appendChild(t),s.options&&s.options.forEach(t=>{const s=z("option");s.value=t.value,s.textContent=t.text,e.appendChild(s)}),e.value=s.value,e}const n=z("input");return n.type=s.type,n.className=s.className,n.placeholder=s.placeholder,n.value=s.value,n}function me(e,t){return`qd/${e}/u${t}`}var fe=class extends Error{constructor(e,t,s){super(e),this.operation=t,this.cause=s,this.name="StorageError",s?o(`Storage error in ${t}: ${e}`,s):o(`Storage error in ${t}: ${e}`)}},ve=class extends fe{constructor(e){super("Storage adapter not initialized. Call init() first.",e),this.name="StorageNotInitializedError"}},be=class extends fe{constructor(e){super("Storage quota exceeded. Please clear old data or free up space.",e),this.name="StorageQuotaError"}},we="students";function ye(e){return new Promise((t,s)=>{let n,r=!1;const a=()=>{n&&(clearTimeout(n),n=void 0)};n=window.setTimeout(()=>{if(r)return;r=!0,i("IndexedDB open timed out after 5000ms - attempting recovery");const n=indexedDB.deleteDatabase(e);n.onsuccess=()=>{ye(e).then(t).catch(s)},n.onerror=()=>{s(new fe(`Database "${e}" appears corrupted. Please clear site data in browser settings.`,"init"))},n.onblocked=()=>{s(new fe("Cannot recover database - close all other tabs with this site and reload.","init"))}},5e3);const d=indexedDB.open(e,6);d.onerror=()=>{r||(r=!0,a(),o(`IndexedDB open error: ${d.error?.message||"unknown"}`),s(new fe("Failed to open database","init",d.error)))},d.onblocked=()=>{i("IndexedDB open blocked - close other tabs with this database")},d.onsuccess=()=>{if(r)return;r=!0,a();const n=d.result;if(function(e){return!e.objectStoreNames.contains(we)}(n)){i(`Database corrupted (missing stores). Found: [${Array.from(n.objectStoreNames).join(", ")}]`),n.close();const r=indexedDB.deleteDatabase(e);return r.onsuccess=()=>{ye(e).then(t).catch(s)},void(r.onerror=()=>{s(new fe("Failed to delete corrupted database","init",r.error))})}t(n)},d.onupgradeneeded=e=>{!function(e){const t=e.target.result,s=e.target.transaction;s&&(s.onerror=()=>{o(`Upgrade transaction error: ${s.error?.message||"unknown"}`)},s.onabort=()=>{o(`Upgrade transaction aborted: ${s.error?.message||"unknown"}`)});try{for(const e of Array.from(t.objectStoreNames))"students"!==e&&t.deleteObjectStore(e);if(t.objectStoreNames.contains("students")){if(s){const e=s.objectStore(we);for(const t of Array.from(e.indexNames))e.deleteIndex(t)}}else t.createObjectStore(we,{keyPath:null})}catch(n){throw o("Error during database upgrade",n),n}}(e)}})}function qe(e,t,s,n,r){return new Promise((i,a)=>{let d;try{const o=e.transaction(t,s);d=n(o.objectStore(t)),o.onerror=()=>a(xe(o.error,r))}catch(o){return void a(new fe(`Failed during ${r}`,r,o))}d.onsuccess=()=>i(d.result),d.onerror=()=>a(xe(d.error,r))})}function xe(e,t){return"QuotaExceededError"===e?.name?new be(t):new fe(`Failed during ${t}`,t,e)}var $e="QJXWDKRMVZHTB";function Se(e){if(""===e||e.startsWith("qs1:"))return e;let t="";for(const s of e){const n=q.indexOf(s);if(n<0)return e;t+=$e[n]}return"qs1:"+t}function ke(e){if(!e.startsWith("qs1:"))return e;let t="";for(const s of e.slice(4)){const n=$e.indexOf(s);if(n<0)return e;t+=q[n]}return t}function Ie(e,t){const s={};for(const[n,r]of Object.entries(e.pages??{}))s[n]=Array.isArray(r.answers)?{...r,answers:r.answers.map(e=>"string"==typeof e.answer?{...e,answer:t(e.answer)}:e)}:r;return{...e,pages:s}}function Ae(e){return Ie(e,ke)}function Ce(e){return function(e){return Ie(e,Se)}(e)}function Ee(e,t){if(!Te(e))throw new fe(`Unreadable student record at ${t}`,"getStudent");return Ae(e)}function Te(e){return null!==e&&"object"==typeof e&&!Array.isArray(e)}var Le=class{constructor(e){if(this.db=null,this.initPromise=null,!e)throw new Error("FATAL: dbName is required for IndexedDBStorageAdapter");this.dbName=e}async init(){return this.initPromise?this.initPromise:this.db?Promise.resolve():(this.initPromise=ye(this.dbName).then(e=>{this.db=e}).finally(()=>{this.initPromise=null}),this.initPromise)}ensureInitialized(){if(!this.db)throw new ve("ensureInitialized");return this.db}async getStudent(e,t){const s=this.ensureInitialized(),n=me(e,t),r=await qe(s,we,"readonly",e=>e.get(n),"getStudent");return null==r?null:Ee(r,n)}async saveStudent(e){const t=this.ensureInitialized(),s=me(e.release,e.serviceId),n=Ce(e);await qe(t,we,"readwrite",e=>e.put(n,s),"saveStudent")}async updateStudent(e,t,s){const n=this.ensureInitialized(),r=me(e,t);return new Promise((e,t)=>{let i,a,d;try{d=n.transaction(we,"readwrite")}catch(o){return void t(new fe("Failed during updateStudent","updateStudent",o))}const c=d.objectStore(we),l=c.get(r);l.onsuccess=()=>{try{const e=l.result;i=s(null==e?null:Ee(e,r)),c.put(Ce(i),r)}catch(o){a=o instanceof Error?o:new Error(String(o)),d.abort()}},d.oncomplete=()=>e(i),d.onabort=()=>t(a??xe(d.error,"updateStudent"))})}async getStudentsByRelease(e){const t=this.ensureInitialized();return new Promise((s,n)=>{const r=t.transaction(we,"readonly").objectStore(we).openCursor(),o=[];r.onsuccess=()=>{const t=r.result;if(t){const s=Te(n=t.value)?Ae(n):null;s&&s.release===e&&o.push(s),t.continue()}else s(o);var n},r.onerror=()=>{n(new fe("Failed during getStudentsByRelease","getStudentsByRelease",r.error))}})}async clearAll(){const e=this.ensureInitialized().transaction(we,"readwrite");var t,s;await(t=e.objectStore(we).clear(),s="clearAll",new Promise((e,n)=>{t.onsuccess=()=>e(t.result),t.onerror=()=>n(xe(t.error,s))}))}close(){this.db&&(this.db.close(),this.db=null,this.initPromise=null)}},Ne=null,Re=null;function _e(e){if(!e)throw new Error("FATAL: dbName is required for getStorageAdapter()");return Ne&&Re!==e&&(Ne.close(),Ne=null),Ne||(Ne=new Le(e),Re=e),Ne}function ze(e){return e?Object.values(e.cells).filter(e=>""!==e.trim()).length:0}function Pe(e){const t=e.totalQuestions??0,s=e.answers.filter(e=>""!==e.answer.trim()),n=ze(e.analysis);if(0===s.length&&0===n)return"unstarted";const r=0===t||"complete"===function(e,t){return 0===t||function(e){return 0===e.length}(e)?"unstarted":function(e,t){return e.length===t&&e.every(e=>!0===e.success)}(e,t)?"complete":"incomplete"}(e.answers,t),o=!e.analysis||void 0!==e.analysis.totalCells&&n>=e.analysis.totalCells;return r&&o?"complete":"incomplete"}function De(e){return{schema:1,docId:e.release,release:e.release,serviceId:e.serviceId,name:e.name,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{}}}var Oe=class{constructor(e){if(!e)throw new Error("FATAL: dbName is required for StorageService");this.dbName=e,this.adapter=_e(e)}async init(){try{await this.adapter.init(),r(`Storage service initialized (IndexedDB "${this.dbName}" ready)`)}catch(e){throw o("Failed to initialize storage service",e),e}}async loadStudentRecord(e){try{const t=await this.adapter.getStudent(e.release,e.serviceId);if(t)return r(`Loaded student record for ${e.serviceId} from IndexedDB`),t;const s=De(e);return r(`Created new student record for ${e.serviceId}`),s}catch(t){return i(`IndexedDB error, creating new record: ${t.message}`),De(e)}}async updateStudentRecord(e,t){const s=await this.adapter.updateStudent(e.release,e.serviceId,s=>{const n=t(s??De(e));n.updated=(new Date).toISOString();const r=function(e){let t=0,s=0;for(const n in e){const r=e[n];if(r&&r.answers&&Array.isArray(r.answers)){const e=r.answers.filter(e=>""!==e.answer.trim());t+=e.length,s+=e.filter(e=>e.success).length}}return{attempted:t,correct:s}}(n.pages);return n.attempted=r.attempted,n.correct=r.correct,n});return r(`Saved student record for ${e.serviceId} to IndexedDB`),s}async restoreStudentRecord(e){try{await this.adapter.saveStudent(e),r(`Restored student record for ${e.serviceId} from a backup`)}catch(t){throw o("Failed to restore student record",t),t}}updateRecordWithAnswer(e,t,s,n,r,o={}){const i=e.pages[t]||{answers:[],state:"unstarted"};for(;i.answers.length<=s;)i.answers.push({answer:"",success:!1,timestamp:(new Date).toISOString()});i.answers[s]=function(e,t,s){const{answer:n,success:r,timestamp:o}=t;if(void 0!==e&&""!==e.answer.trim()&&void 0===e.attempts)return{answer:n,success:r,timestamp:o};const i=e?.attempts??0;if(!s||""===n.trim())return void 0===e?.firstSuccess?{answer:n,success:r,timestamp:o,attempts:i}:{answer:n,success:r,timestamp:o,attempts:i,firstSuccess:e.firstSuccess};const a=i+1;return{answer:n,success:r,timestamp:o,attempts:a,firstSuccess:1===a?r:e?.firstSuccess??r}}(i.answers[s],n,!0===o.commit);const a=(new Date).toISOString();return i.firstAttempted||(i.firstAttempted=a),i.lastAttempted=a,i.totalQuestions=r,i.state=Pe(i),{...e,pages:{...e.pages,[t]:i}}}updateRecordWithAnalysis(e,t,s,n,r,o={}){const i=e.pages[t]||{answers:[],state:"unstarted"},a=i.analysis||{tableId:s,cells:{}};a.cells[n]=r,void 0!==o.totalCells&&(a.totalCells=o.totalCells),o.label&&(a.labels={...a.labels,[n]:o.label});const d=(new Date).toISOString();return a.firstEdited||(a.firstEdited=d),a.lastEdited=d,i.analysis=a,i.state=Pe(i),e.pages[t]=i,e.updated=d,e}buildCache(e){return function(e){const t={totals:{total:0,answered:0,correct:0},pages:{}};for(const[s,n]of Object.entries(e.pages)){const e=T(0,n);t.pages[s]=e,t.totals.total+=e.total,t.totals.answered+=e.answered,t.totals.correct+=e.correct}return t}(e)}async getStudentsByRelease(e){try{return await this.adapter.getStudentsByRelease(e)}catch(t){throw o("Failed to get students by release",t),t}}async refreshCacheOnLogin(e){try{const t=await this.updateStudentRecord(e,e=>e);H(j,this.buildCache(t)),r(`Cache built from IndexedDB for ${e.serviceId}`)}catch{r("Failed to load from IndexedDB, initializing empty cache"),H(j,{totals:{total:0,answered:0,correct:0},pages:{}})}}async clearAll(){try{await this.adapter.clearAll(),r("Cleared all data from IndexedDB")}catch(e){throw o("Failed to clear all data",e),e}}},Me=null,Ue=null;function He(e){if(Me&&!e)return Me;if(Me&&e&&Ue!==e)return i(`Storage service already initialized with dbName="${Ue}", ignoring new dbName="${e}"`),Me;if(!Me){if(!e)throw new Error("FATAL: dbName is required for first getStorageService() call");Me=new Oe(e),Ue=e}return Me}function Be(e,t,s){const n=new CustomEvent(e,{detail:t,bubbles:s?.bubbles??!0,composed:s?.composed??!0,cancelable:s?.cancelable??!1});return document.dispatchEvent(n)}function Fe(e,t,s,n){const r=new CustomEvent(t,{detail:s,bubbles:n?.bubbles??!0,composed:n?.composed??!0,cancelable:n?.cancelable??!1});return e.dispatchEvent(r)}async function je(e,t,s){const n=He();let r;try{r=await n.updateStudentRecord(e,t)}catch(a){return i("Failed to save student record to IndexedDB",a),s.onSavedDom?.(),null}H(j,n.buildCache(r)),s.onSavedDom?.();const o=Be;for(const i of s.events(r))o(i.name,i.detail);return r}var We="qd-sr-only",Ve="qd-live-region",Qe=0;function Ke(e,t){return e.id||(Qe++,e.id=`${t}-${Qe}`),e.id}function Je(e,t,s,n,i=!1){const{debouncer:a,pageId:d,parsed:c}=t;a&&d&&c.questions[s]&&a.debounce(`save-answer-${s}`,()=>{!async function(e,t,s,n,i=!1){const{pageId:a,parsed:d,inputs:c}=t;if(!a||!c)return;const l=d.questions[s];if(!l)return;const u=U(F);if(!u)return void o("No active session found");const h=function(e,t){if(!t||""===t.trim())return!1;const s=t.trim();if("mcq"===e.kind)return s===e.correctAnswer;{const t=parseFloat(s),n=parseFloat(e.correctAnswer);if(isNaN(t)||isNaN(n))return!1;const r=e.tolerance??0;return Math.abs(t-n)<=r}}(l,n),p={answer:n.trim(),success:h,timestamp:(new Date).toISOString()},g=He(),m=d.questions.length;await je(u,e=>g.updateRecordWithAnswer(e,a,s,p,m,{commit:i}),{onSavedDom:()=>{const t=e.querySelector(`tbody tr:nth-child(${s+1})`)?.querySelector("td:nth-child(2)");t&&(i?(Ye(t,h),function(e){let t=document.getElementById(Ve);t||(t=document.createElement("div"),t.id=Ve,t.className=We,t.setAttribute("role","status"),t.setAttribute("aria-live","polite"),t.setAttribute("aria-atomic","true"),document.body.appendChild(t)),t.textContent="",t.textContent=e}(`Question ${s+1}: ${h?"correct":"incorrect"}`)):Ge(t))},events:e=>{const t=e.pages[a];return[{name:"qd:answer-saved",detail:{pageId:a,answer:p}},...t?[{name:"qd:state-changed",detail:{pageId:a,state:t.state}}]:[]]}}),r(`Answer saved for question ${s+1} on page ${a}: ${h?"correct":"incorrect"}`)}(e,t,s,n,i)},200)}function Ye(e,t){D(e,"qd-answer-correct","qd-answer-incorrect"),P(e,t?"qd-answer-correct":"qd-answer-incorrect");let s=e.querySelector(".qd-answer-feedback");s||(s=document.createElement("span"),s.className="qd-answer-feedback",e.appendChild(s)),s.replaceChildren();const n=document.createElement("span");n.setAttribute("aria-hidden","true"),n.textContent=t?"✓ Correct":"✗ Incorrect";const r=document.createElement("span");r.className=We,r.textContent=t?"Correct":"Incorrect",s.append(n,r);const o=e.querySelector("select, input");o&&o.setAttribute("aria-describedby",Ke(s,"qd-feedback"))}function Ge(e){D(e,"qd-answer-correct","qd-answer-incorrect"),e.querySelector(".qd-answer-feedback")?.remove(),e.querySelector("select, input")?.removeAttribute("aria-describedby")}function Ze(e,t,s){let n=e.querySelector(".qd-input-error");n||(n=document.createElement("span"),n.className="qd-input-error",n.setAttribute("role","alert"),t.insertAdjacentElement("afterend",n)),n.textContent=s,t.setAttribute("aria-invalid","true"),t.setAttribute("aria-errormessage",Ke(n,"qd-input-error"))}function Xe(e,t){e.querySelector(".qd-input-error")?.remove(),t.removeAttribute("aria-invalid"),t.removeAttribute("aria-errormessage")}function et(e,t,s){const n={};return e&&""!==e.trim()||(n.name="Name required"),t?/^[a-zA-Z0-9]{2,10}$/.test(t)||(n.serviceId="Service ID must be 2-10 alphanumeric characters"):n.serviceId="Service ID required",s?/^\d{4}$/.test(s)||(n.pin="PIN must be exactly 4 digits"):n.pin="PIN required",n}function tt(e){return/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(e)}var st="Enter a number, for example 1500";function nt(e){return function(e,t="display"){if(null==e)return console.warn("Invalid date provided to formatTimestamp:",e),"Invalid Date";const s="string"==typeof e?new Date(e):e;return isNaN(s.getTime())?(console.warn("Invalid date provided to formatTimestamp:",e),"Invalid Date"):"csv"===t?function(e){return e.toISOString()}(s):function(e){return`${e.toLocaleDateString("en-US",{month:"short"})} ${e.getDate()} ${e.getHours().toString().padStart(2,"0")}:${e.getMinutes().toString().padStart(2,"0")}`}(s)}(e,"display")}var rt=globalThis,ot=rt.ShadowRoot&&(void 0===rt.ShadyCSS||rt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,it=Symbol(),at=new WeakMap,dt=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==it)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(ot&&void 0===e){const s=void 0!==t&&1===t.length;s&&(e=at.get(t)),void 0===e&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&at.set(t,e))}return e}toString(){return this.cssText}},ct=(e,...t)=>{const s=1===e.length?e[0]:t.reduce((t,s,n)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if("number"==typeof e)return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[n+1],e[0]);return new dt(s,e,it)},lt=ot?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return(e=>new dt("string"==typeof e?e:e+"",void 0,it))(t)})(e):e,{is:ut,defineProperty:ht,getOwnPropertyDescriptor:pt,getOwnPropertyNames:gt,getOwnPropertySymbols:mt,getPrototypeOf:ft}=Object,vt=globalThis,bt=vt.trustedTypes,wt=bt?bt.emptyScript:"",yt=vt.reactiveElementPolyfillSupport,qt=(e,t)=>e,xt={toAttribute(e,t){switch(t){case Boolean:e=e?wt:null;break;case Object:case Array:e=null==e?e:JSON.stringify(e)}return e},fromAttribute(e,t){let s=e;switch(t){case Boolean:s=null!==e;break;case Number:s=null===e?null:Number(e);break;case Object:case Array:try{s=JSON.parse(e)}catch(e){s=null}}return s}},$t=(e,t)=>!ut(e,t),St={attribute:!0,type:String,converter:xt,reflect:!1,useDefault:!1,hasChanged:$t};Symbol.metadata??=Symbol("metadata"),vt.litPropertyMetadata??=new WeakMap;var kt=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=St){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const s=Symbol(),n=this.getPropertyDescriptor(e,s,t);void 0!==n&&ht(this.prototype,e,n)}}static getPropertyDescriptor(e,t,s){const{get:n,set:r}=pt(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:n,set(t){const o=n?.call(this);r?.call(this,t),this.requestUpdate(e,o,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??St}static _$Ei(){if(this.hasOwnProperty(qt("elementProperties")))return;const e=ft(this);e.finalize(),void 0!==e.l&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(qt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(qt("properties"))){const e=this.properties,t=[...gt(e),...mt(e)];for(const s of t)this.createProperty(s,e[s])}const e=this[Symbol.metadata];if(null!==e){const t=litPropertyMetadata.get(e);if(void 0!==t)for(const[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const e=this._$Eu(t,s);void 0!==e&&this._$Eh.set(e,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const s=new Set(e.flat(1/0).reverse());for(const e of s)t.unshift(lt(e))}else void 0!==e&&t.push(lt(e));return t}static _$Eu(e,t){const s=t.attribute;return!1===s?void 0:"string"==typeof s?s:"string"==typeof e?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),void 0!==this.renderRoot&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((e,t)=>{if(ot)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const s of t){const t=document.createElement("style"),n=rt.litNonce;void 0!==n&&t.setAttribute("nonce",n),t.textContent=s.cssText,e.appendChild(t)}})(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){const s=this.constructor.elementProperties.get(e),n=this.constructor._$Eu(e,s);if(void 0!==n&&!0===s.reflect){const r=(void 0!==s.converter?.toAttribute?s.converter:xt).toAttribute(t,s.type);this._$Em=e,null==r?this.removeAttribute(n):this.setAttribute(n,r),this._$Em=null}}_$AK(e,t){const s=this.constructor,n=s._$Eh.get(e);if(void 0!==n&&this._$Em!==n){const e=s.getPropertyOptions(n),r="function"==typeof e.converter?{fromAttribute:e.converter}:void 0!==e.converter?.fromAttribute?e.converter:xt;this._$Em=n;const o=r.fromAttribute(t,e.type);this[n]=o??this._$Ej?.get(n)??o,this._$Em=null}}requestUpdate(e,t,s,n=!1,r){if(void 0!==e){const o=this.constructor;if(!1===n&&(r=this[e]),s??=o.getPropertyOptions(e),!((s.hasChanged??$t)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,s))))return;this.C(e,t,s)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:n,wrapped:r},o){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),!0!==r||void 0!==o)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),!0===n&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const e=this.scheduleUpdate();return null!=e&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[t,s]of e){const{wrapped:e}=s,n=this[t];!0!==e||this._$AL.has(t)||void 0===n||this.C(t,void 0,s,n)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};kt.elementStyles=[],kt.shadowRootOptions={mode:"open"},kt[qt("elementProperties")]=new Map,kt[qt("finalized")]=new Map,yt?.({ReactiveElement:kt}),(vt.reactiveElementVersions??=[]).push("2.1.2");var It=globalThis,At=e=>e,Ct=It.trustedTypes,Et=Ct?Ct.createPolicy("lit-html",{createHTML:e=>e}):void 0,Tt="$lit$",Lt=`lit$${Math.random().toFixed(9).slice(2)}$`,Nt="?"+Lt,Rt=`<${Nt}>`,_t=document,zt=()=>_t.createComment(""),Pt=e=>null===e||"object"!=typeof e&&"function"!=typeof e,Dt=Array.isArray,Ot="[ \t\n\f\r]",Mt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ut=/-->/g,Ht=/>/g,Bt=RegExp(`>|${Ot}(?:([^\\s"'>=/]+)(${Ot}*=${Ot}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),Ft=/'/g,jt=/"/g,Wt=/^(?:script|style|textarea|title)$/i,Vt=e=>(t,...s)=>({_$litType$:e,strings:t,values:s}),Qt=Vt(1),Kt=(Vt(2),Vt(3),Symbol.for("lit-noChange")),Jt=Symbol.for("lit-nothing"),Yt=new WeakMap,Gt=_t.createTreeWalker(_t,129);function Zt(e,t){if(!Dt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==Et?Et.createHTML(t):t}var Xt=(e,t)=>{const s=e.length-1,n=[];let r,o=2===t?"<svg>":3===t?"<math>":"",i=Mt;for(let a=0;a<s;a++){const t=e[a];let s,d,c=-1,l=0;for(;l<t.length&&(i.lastIndex=l,d=i.exec(t),null!==d);)l=i.lastIndex,i===Mt?"!--"===d[1]?i=Ut:void 0!==d[1]?i=Ht:void 0!==d[2]?(Wt.test(d[2])&&(r=RegExp("</"+d[2],"g")),i=Bt):void 0!==d[3]&&(i=Bt):i===Bt?">"===d[0]?(i=r??Mt,c=-1):void 0===d[1]?c=-2:(c=i.lastIndex-d[2].length,s=d[1],i=void 0===d[3]?Bt:'"'===d[3]?jt:Ft):i===jt||i===Ft?i=Bt:i===Ut||i===Ht?i=Mt:(i=Bt,r=void 0);const u=i===Bt&&e[a+1].startsWith("/>")?" ":"";o+=i===Mt?t+Rt:c>=0?(n.push(s),t.slice(0,c)+Tt+t.slice(c)+Lt+u):t+Lt+(-2===c?a:u)}return[Zt(e,o+(e[s]||"<?>")+(2===t?"</svg>":3===t?"</math>":"")),n]},es=class S{constructor({strings:e,_$litType$:t},s){let n;this.parts=[];let r=0,o=0;const i=e.length-1,a=this.parts,[d,c]=Xt(e,t);if(this.el=S.createElement(d,s),Gt.currentNode=this.el.content,2===t||3===t){const e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;null!==(n=Gt.nextNode())&&a.length<i;){if(1===n.nodeType){if(n.hasAttributes())for(const e of n.getAttributeNames())if(e.endsWith(Tt)){const t=c[o++],s=n.getAttribute(e).split(Lt),i=/([.?@])?(.*)/.exec(t);a.push({type:1,index:r,name:i[2],strings:s,ctor:"."===i[1]?os:"?"===i[1]?is:"@"===i[1]?as:rs}),n.removeAttribute(e)}else e.startsWith(Lt)&&(a.push({type:6,index:r}),n.removeAttribute(e));if(Wt.test(n.tagName)){const e=n.textContent.split(Lt),t=e.length-1;if(t>0){n.textContent=Ct?Ct.emptyScript:"";for(let s=0;s<t;s++)n.append(e[s],zt()),Gt.nextNode(),a.push({type:2,index:++r});n.append(e[t],zt())}}}else if(8===n.nodeType)if(n.data===Nt)a.push({type:2,index:r});else{let e=-1;for(;-1!==(e=n.data.indexOf(Lt,e+1));)a.push({type:7,index:r}),e+=Lt.length-1}r++}}static createElement(e,t){const s=_t.createElement("template");return s.innerHTML=e,s}};function ts(e,t,s=e,n){if(t===Kt)return t;let r=void 0!==n?s._$Co?.[n]:s._$Cl;const o=Pt(t)?void 0:t._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),void 0===o?r=void 0:(r=new o(e),r._$AT(e,s,n)),void 0!==n?(s._$Co??=[])[n]=r:s._$Cl=r),void 0!==r&&(t=ts(e,r._$AS(e,t.values),r,n)),t}var ss=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,n=(e?.creationScope??_t).importNode(t,!0);Gt.currentNode=n;let r=Gt.nextNode(),o=0,i=0,a=s[0];for(;void 0!==a;){if(o===a.index){let t;2===a.type?t=new ns(r,r.nextSibling,this,e):1===a.type?t=new a.ctor(r,a.name,a.strings,this,e):6===a.type&&(t=new ds(r,this,e)),this._$AV.push(t),a=s[++i]}o!==a?.index&&(r=Gt.nextNode(),o++)}return Gt.currentNode=_t,n}p(e){let t=0;for(const s of this._$AV)void 0!==s&&(void 0!==s.strings?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},ns=class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,n){this.type=2,this._$AH=Jt,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return void 0!==t&&11===e?.nodeType&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=ts(this,e,t),Pt(e)?e===Jt||null==e||""===e?(this._$AH!==Jt&&this._$AR(),this._$AH=Jt):e!==this._$AH&&e!==Kt&&this._(e):void 0!==e._$litType$?this.$(e):void 0!==e.nodeType?this.T(e):(e=>Dt(e)||"function"==typeof e?.[Symbol.iterator])(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==Jt&&Pt(this._$AH)?this._$AA.nextSibling.data=e:this.T(_t.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,n="number"==typeof s?this._$AC(e):(void 0===s.el&&(s.el=es.createElement(Zt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(t);else{const e=new ss(n,this),s=e.u(this.options);e.p(t),this.T(s),this._$AH=e}}_$AC(e){let t=Yt.get(e.strings);return void 0===t&&Yt.set(e.strings,t=new es(e)),t}k(e){Dt(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,n=0;for(const r of e)n===t.length?t.push(s=new k(this.O(zt()),this.O(zt()),this,this.options)):s=t[n],s._$AI(r),n++;n<t.length&&(this._$AR(s&&s._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const t=At(e).nextSibling;At(e).remove(),e=t}}setConnected(e){void 0===this._$AM&&(this._$Cv=e,this._$AP?.(e))}},rs=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,n,r){this.type=1,this._$AH=Jt,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=r,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=Jt}_$AI(e,t=this,s,n){const r=this.strings;let o=!1;if(void 0===r)e=ts(this,e,t,0),o=!Pt(e)||e!==this._$AH&&e!==Kt,o&&(this._$AH=e);else{const n=e;let i,a;for(e=r[0],i=0;i<r.length-1;i++)a=ts(this,n[s+i],t,i),a===Kt&&(a=this._$AH[i]),o||=!Pt(a)||a!==this._$AH[i],a===Jt?e=Jt:e!==Jt&&(e+=(a??"")+r[i+1]),this._$AH[i]=a}o&&!n&&this.j(e)}j(e){e===Jt?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},os=class extends rs{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===Jt?void 0:e}},is=class extends rs{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==Jt)}},as=class extends rs{constructor(e,t,s,n,r){super(e,t,s,n,r),this.type=5}_$AI(e,t=this){if((e=ts(this,e,t,0)??Jt)===Kt)return;const s=this._$AH,n=e===Jt&&s!==Jt||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==Jt&&(s===Jt||n);n&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ds=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){ts(this,e)}};(0,It.litHtmlPolyfillSupport)?.(es,ns),(It.litHtmlVersions??=[]).push("3.3.3");var cs=globalThis,ls=class extends kt{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=((e,t,s)=>{const n=s?.renderBefore??t;let r=n._$litPart$;if(void 0===r){const e=s?.renderBefore??null;n._$litPart$=r=new ns(t.insertBefore(zt(),e),e,void 0,s??{})}return r._$AI(e),r})(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Kt}};ls._$litElement$=!0,ls.finalized=!0,cs.litElementHydrateSupport?.({LitElement:ls}),(0,cs.litElementPolyfillSupport)?.({LitElement:ls}),(cs.litElementVersions??=[]).push("4.2.2");var us=e=>(t,s)=>{void 0!==s?s.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)},hs={attribute:!0,type:String,converter:xt,reflect:!1,hasChanged:$t},ps=(e=hs,t,s)=>{const{kind:n,metadata:r}=s;let o=globalThis.litPropertyMetadata.get(r);if(void 0===o&&globalThis.litPropertyMetadata.set(r,o=new Map),"setter"===n&&((e=Object.create(e)).wrapped=!0),o.set(s.name,e),"accessor"===n){const{name:n}=s;return{set(s){const r=t.get.call(this);t.set.call(this,s),this.requestUpdate(n,r,e,!0,s)},init(t){return void 0!==t&&this.C(n,void 0,e,t),t}}}if("setter"===n){const{name:n}=s;return function(s){const r=this[n];t.call(this,s),this.requestUpdate(n,r,e,!0,s)}}throw Error("Unsupported decorator location: "+n)};function gs(e){return(t,s)=>"object"==typeof s?ps(e,t,s):((e,t,s)=>{const n=t.hasOwnProperty(s);return t.constructor.createProperty(s,e),n?Object.getOwnPropertyDescriptor(t,s):void 0})(e,t,s)}function ms(e){return gs({...e,state:!0,attribute:!1})}var fs=(e,t,s)=>(s.configurable=!0,s.enumerable=!0,Reflect.decorate&&"object"!=typeof t&&Object.defineProperty(e,t,s),s);function vs(e,t){return(s,n,r)=>{const o=t=>t.renderRoot?.querySelector(e)??null;if(t){const{get:e,set:t}="object"==typeof n?s:r??(()=>{const e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return fs(s,n,{get(){let s=e.call(this);return void 0===s&&(s=o(this),(null!==s||this.hasUpdated)&&t.call(this,s)),s}})}return fs(s,n,{get(){return o(this)}})}}function bs(e,t,s,n){var r,o=arguments.length,i=o<3?t:null===n?n=Object.getOwnPropertyDescriptor(t,s):n;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)i=Reflect.decorate(e,t,s,n);else for(var a=e.length-1;a>=0;a--)(r=e[a])&&(i=(o<3?r(i):o>3?r(t,s,i):r(t,s))||i);return o>3&&i&&Object.defineProperty(t,s,i),i}var ws=class extends ls{constructor(...e){super(...e),this.answers=[]}static{this.styles=ct`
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
  `}render(){return this.answers.map(e=>Qt`<div class="qd-student-answer ${e.cssClass}">
          <span class="qd-mark" aria-hidden="true">${e.success?"✓":"✗"}</span>
          <span class="sr-only">${e.success?"correct":"incorrect"}</span>
          <span class="qd-student-name">${e.name} (${e.maskedServiceId})</span>:
          <span class="qd-student-answer-text">${e.answer}</span>
          <span class="qd-timestamp">${e.formattedTimestamp}</span>
        </div>`)}};async function ys(e,t){const{pageId:s,parsed:n}=t;if(!s)return;const i=U(F);if(!i)return;const a=He();try{const t=await a.getStudentsByRelease(i.release);if(0===t.length)return r("No student data available for this release"),void alert("No student data available for this release. Students need to log in and answer questions first.");const o=e.querySelector("tbody");if(!o)return;const d=Array.from(o.querySelectorAll("tr"));n.questions.forEach((e,n)=>{const r=d[n];if(!r)return;const o=Array.from(r.querySelectorAll("td"))[1];if(!o)return;const i=o.querySelector(".qd-student-answers");i&&i.remove();const a=function(e,t,s){const n=[];for(const r of e){const e=r.pages[t];if(!e||!e.answers)continue;const o=e.answers[s];o&&n.push({name:r.name,maskedServiceId:r.serviceId.slice(-4),answer:o.answer,success:o.success,formattedTimestamp:nt(o.timestamp),cssClass:o.success?"qd-correct":"qd-incorrect"})}return n}(t,s,n);if(a.length>0){const e=document.createElement("qd-student-answers");e.classList.add("qd-student-answers"),e.answers=a,o.appendChild(e)}}),r(`Displayed student answers for ${t.length} students on page ${s}`)}catch(d){o("Failed to load student answers",d)}}function qs(e){e.querySelectorAll(".qd-student-answers").forEach(e=>e.remove()),r("Hid student answers from quiz table")}bs([gs({attribute:!1})],ws.prototype,"answers",void 0),ws=bs([us("qd-student-answers")],ws);var xs=new WeakMap;function $s(e,t){const s=xs.get(e);let n;if(s){if(s.interactive||!t.interactive)return r("Quiz table already enhanced, skipping"),!0;r("Upgrading quiz table from non-interactive to interactive mode"),n=s.parsed}else{const t=I();if(function(e,t){return!$(t)&&Array.from(e.querySelectorAll("tbody td")).some(e=>x(e.textContent??""))}(e,t))return o("Quiz table has encoded answers but #qd-answer-key is missing or invalid; table not enhanced"),!1;n=E(e,t),n.errors&&n.errors.length>0&&o("Quiz table has validation errors:",n.errors)}const i={parsed:n,interactive:t.interactive,pageId:t.pageId};if(t.interactive){if(!t.pageId)return o("Interactive mode requires pageId option"),!1;r(`Preparing interactive enhancement for pageId: ${t.pageId}`),i.debouncer=new L,i.inputs=[]}if(xs.set(e,i),t.interactive){const t=function(e,t){const{parsed:s,pageId:n,debouncer:i}=t;if(!n||!i)return o("Interactive mode requires pageId and debouncer"),!1;if(function(e){const t=e.querySelectorAll("thead th, thead td");t[1]&&D(t[1],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td");t[1]&&D(t[1],"qd-hidden")})}(e),function(e){const t=e.querySelectorAll("thead th, thead td")[1];t&&(ue.has(e)||ue.set(e,t.textContent??""),t.textContent="Your answer")}(e),pe(e,!1),le(e),!U(F))return o("No active session found"),!1;let a=U(j);a?r(`Cache loaded: ${a.totals.total} total questions, ${Object.keys(a.pages).length} pages`):(r("No cache found, creating empty cache"),a={totals:{total:0,answered:0,correct:0},pages:{}});const d=s.questions.length;a=function(e,t,s){const n=e.pages[t];if(n&&n.total>=s)return e;const r=s-(n?.total||0),o={state:n?.state||"unstarted",total:s,answered:n?.answered||0,correct:n?.correct||0,last:n?.last,answers:n?.answers,analysis:n?.analysis};return{totals:{total:e.totals.total+r,answered:e.totals.answered,correct:e.totals.correct},pages:{...e.pages,[t]:o}}}(a,n,d),H(j,a);const c=a?.pages[n],l=c?.answers||[];r(`Page ${n}: ${l.length} existing answers, state: ${c?.state||"none"}`);const u=e.querySelector("tbody");if(!u)return o("Quiz table has no tbody element"),!1;const h=Array.from(u.querySelectorAll("tr")),p=[];s.questions.forEach((s,n)=>{const o=h[n];if(!o)return;const i=Array.from(o.querySelectorAll("td"));if(3!==i.length)return;const a=i[0],d=i[1];if(!a||!d)return;const c=l[n];c&&c.answer&&r(`Q${n+1}: Pre-filling with "${c.answer}" (${c.success?"correct":"incorrect"})`);const u=ge(s,c);p.push(u),u.setAttribute("aria-labelledby",Ke(a,"qd-question")),D(d,"qd-answer-correct","qd-answer-incorrect"),d.textContent="",d.appendChild(u),c&&Ye(d,c.success),u instanceof HTMLSelectElement?function(e,t,s,n){let r=t,o=!1,i=!1;const a=()=>{i=!1,e.value!==r&&""!==e.value&&(r=e.value,s(e.value))};e.addEventListener("keydown",e=>{"Enter"!==e.key?ks.has(e.key)||(o=!0,setTimeout(()=>{o=!1},0)):i&&a()}),e.addEventListener("change",()=>{if(o)return i=!0,void n();a()}),e.addEventListener("blur",()=>{i&&a()})}(u,u.value,s=>{Je(e,t,n,s,!0)},()=>Ge(d)):(u.inputMode="decimal",u.addEventListener("input",()=>{const s=u.value.trim();!function(e){return/[^0-9+\-.\s]/.test(e)}(s)?(Xe(d,u),(""===s||tt(s))&&Je(e,t,n,u.value)):Ze(d,u,st)}),u.addEventListener("blur",()=>{const e=u.value.trim();""===e||tt(e)||Ze(d,u,st)}),u.addEventListener("change",()=>{tt(u.value.trim())&&Je(e,t,n,u.value,!0)}))}),t.inputs=p;const g=()=>{ys(e,t)},m=()=>{qs(e)};document.addEventListener("qd:instructor-show-answers",g),document.addEventListener("qd:instructor-hide-answers",m);const f=ae(),v="true"===sessionStorage.getItem(M);f&&v&&ys(e,t);const b=()=>{if(e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td")[1];if(!t)return;Ge(t);const s=t.querySelector("select, input");s&&Xe(t,s)}),t.inputs)for(const e of t.inputs)e instanceof HTMLSelectElement?e.selectedIndex=0:e instanceof HTMLInputElement&&(e.value="");qs(e)},w=()=>{b(),pe(e,!0),r("Cleared student UI state from quiz table on logout")},y=()=>{b(),pe(e,!1),r("Reset quiz table UI on login")};return document.addEventListener("qd:logout",w),document.addEventListener("qd:login",y),t.cleanupInstructorListeners=()=>{document.removeEventListener("qd:instructor-show-answers",g),document.removeEventListener("qd:instructor-hide-answers",m),document.removeEventListener("qd:logout",w),document.removeEventListener("qd:login",y)},P(e,"qd-quiz-interactive"),r(`Quiz table enhanced in interactive mode for page ${n}`),!0}(e,i);return t?r(`Interactive enhancement succeeded for table with ${n.questions.length} questions`):o("Interactive enhancement failed"),t}return function(e){return function(e){const t=e.querySelector("colgroup");t&&t.remove()}(e),ce(e),le(e),pe(e,!0),P(e,"qd-quiz-non-interactive"),r("Quiz table enhanced in non-interactive mode"),!0}(e)}function Ss(e){return xs.get(e)}var ks=new Set(["Enter","Tab","Escape","Shift","Control","Alt","Meta"]);function Is(e,t=16){let s=5381;for(let r=0;r<e.length;r++){s=(s<<5)+s+e.charCodeAt(r),s&=s}const n=Math.abs(s).toString(16).padStart(8,"0");return n.repeat(Math.ceil(t/n.length)).substring(0,t)}function As(e){return e.classList.contains("interactive")}function Cs(e){const t=[];e.querySelector("tbody")||t.push("Analysis table must have a tbody element");const s=N(e);0===s.length&&t.push("Analysis table must have at least one row");const n=function(e){const t=N(e),s=t[0],n=s?R(s).length:0,r=e.className||"qd-analysis";return Is(`${t.length}x${n}:${r}`,16)}(e),r=[];return s.forEach((e,t)=>{R(e).forEach((e,s)=>{if(As(e)){const n=function(e,t,s){return`R${e}C${t}#f:${Is(s.replace(/\s+/g," ").trim(),8)}`}(t,s,_(e));r.push({row:t,col:s,key:n})}})}),{element:e,tableId:n,editableCells:r,errors:t.length>0?t:void 0}}function Es(e,t,s){const{debouncer:n,pageId:i}=e;if(!n||!i)return;const a=_(t),d=function(e){const t=e.getAttribute("aria-labelledby");return(t?document.getElementById(t)?.textContent:void 0)?.replace(/\s+/g," ").trim().replace(/:$/,"").trim()||void 0}(t);n.debounce(`save-cell-${s}`,()=>{!async function(e,t,s,n){const{pageId:i,parsed:a}=e;if(!i)return;const d=U(F);if(!d)return void o("No active session found");const c=He();await je(d,e=>c.updateRecordWithAnalysis(e,i,a.tableId,t,s,{totalCells:a.editableCells.length,label:n}),{events:()=>[{name:"qd:analysis-saved",detail:{pageId:i,tableId:a.tableId,cellKey:t,content:s}}]}),r(`Analysis cell saved for ${t} on page ${i}`)}(e,s,a,d)},500)}var Ts=class extends ls{constructor(...e){super(...e),this.entries=[]}static{this.styles=ct`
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
  `}render(){return 0===this.entries.length?(this.setAttribute("data-empty",""),Qt`<div class="qd-no-entries">(No entries yet)</div>`):(this.removeAttribute("data-empty"),(e=this.entries,[...e].sort((e,t)=>{const s=new Date(e.timestamp).getTime();return new Date(t.timestamp).getTime()-s})).map(e=>{const t=e.serviceId.slice(-4),s=nt(e.timestamp);return Qt`<div class="qd-entry">
        <span class="qd-entry-name">${e.name} (${t}) • ${s}: </span>
        <span class="qd-entry-content">${e.content}</span>
      </div>`}));var e}};async function Ls(e,t){const s=t.pageId||function(){const e=document.body.dataset.pageId;return e||((window.location.pathname.split("/").pop()||"").replace(".html","")||void 0)}();if(!s)return void i("Cannot show student entries: page ID not found");const n=U(F);if(!n)return void i("Cannot show student entries: no active session");const a=He();let d;try{d=await a.getStudentsByRelease(n.release)}catch(h){return void o("Failed to load students for instructor view:",h)}const c=function(e,t){const s={};return e.forEach(e=>{const n=e.pages[t];if(!n||!n.analysis)return;const{cells:r}=n.analysis,o=n.analysis.lastEdited||e.updated;Object.entries(r).forEach(([t,n])=>{s[t]||(s[t]=[]),s[t].push({serviceId:e.serviceId,name:e.name,content:n,timestamp:o})})}),s}(d,s),{editableCells:l}=t.parsed,u=N(e);l.forEach(({row:e,col:t,key:s})=>{const n=u[e];if(!n)return;const r=R(n)[t];if(!r)return;const o=function(e){const t=document.createElement("qd-student-entries");return t.entries=e,t}(c[s]||[]);o.setAttribute("data-qd-student-entries","true");const i=r.querySelector("[data-qd-student-entries]");i&&i.remove(),r.appendChild(o)}),r(`Displayed student entries for ${l.length} cells`)}function Ns(e){e.querySelectorAll("[data-qd-student-entries]").forEach(e=>e.remove()),r("Hidden student entries from analysis table")}bs([gs({attribute:!1})],Ts.prototype,"entries",void 0),Ts=bs([us("qd-student-entries")],Ts);var Rs=new WeakMap;function _s(e,t){const s=Cs(e);s.errors&&s.errors.length>0&&o("Analysis table has validation errors:",s.errors);const n={parsed:s,interactive:t.interactive,pageId:t.pageId};if(t.interactive){if(!t.pageId)return o("Interactive mode requires pageId option"),!1;n.debouncer=new L,n.cellKeyMap=new Map}return Rs.set(e,n),t.interactive?function(e,t){const{parsed:s,pageId:n,debouncer:i,cellKeyMap:a}=t;if(!n||!i||!a)return o("Interactive mode requires pageId, debouncer, and cellKeyMap"),!1;if(!U(F))return o("No active session found"),!1;const d=((U(j)?.pages[n])?.analysis)?.cells||{},c=N(e);return s.editableCells.forEach(({row:s,col:n,key:r})=>{const i=c[s];if(!i)return;const l=R(i),u=l[n];if(!u)return;if(!As(u))return void o(`Cell at R${s}C${n} is no longer editable`);a.set(u,r),d[r]&&(u.textContent=d[r]),u.contentEditable="true",P(u,"qd-editable"),u.setAttribute("role","textbox"),u.setAttribute("aria-multiline","true");const h=[zs(l,n),Ps(e,n)].filter(e=>void 0!==e);h.length>0&&u.setAttribute("aria-labelledby",h.map(e=>Ke(e,"qd-analysis-label")).join(" ")),u.addEventListener("input",()=>{Es(t,u,r)})}),P(e,"qd-analysis-interactive"),r(`Analysis table enhanced in interactive mode for page ${n}`),!0}(e,n):function(e){P(e,"qd-analysis-non-interactive");const t=()=>{const t=Rs.get(e);t&&Ls(e,t)},s=()=>{Ns(e)};return document.addEventListener("qd:instructor-show-answers",t),document.addEventListener("qd:instructor-hide-answers",s),r("Analysis table enhanced in non-interactive mode with instructor view support"),!0}(e)}function zs(e,t){for(let s=0;s<t;s++){const t=e[s];if(t&&!As(t)&&t.textContent?.trim())return t}}function Ps(e,t){const s=e.tHead?.rows[0]?.cells[t];return s?.textContent?.trim()?s:void 0}function Ds(e,t,s={}){s.addInstructorClass&&e.classList.add("qd-quiz-instructor"),e.querySelectorAll("td:nth-child(2), th:nth-child(2)").forEach(e=>{e.classList.remove("qd-hidden")}),e.querySelectorAll("tbody td:nth-child(2)").forEach((e,s)=>{const n=t.parsed.questions[s];n&&e instanceof HTMLTableCellElement&&(e.textContent=n.correctAnswer)}),function(e){const t=e.querySelectorAll("thead th, thead td");t[2]&&D(t[2],"qd-hidden"),e.querySelectorAll("tbody tr").forEach(e=>{const t=e.querySelectorAll("td")[2];if(t){D(t,"qd-hidden");const e=de.get(t);if(void 0!==e&&(t.innerHTML=e),x(t.textContent??""))try{t.textContent=C(t.textContent??"",I())}catch{}}})}(e),function(e){const t=ue.get(e),s=e.querySelectorAll("thead th, thead td")[1];s&&void 0!==t&&(s.textContent=t)}(e),pe(e,!1);const n=()=>{ys(e,t)};document.addEventListener("qd:instructor-show-answers",n),document.addEventListener("qd:instructor-hide-answers",()=>{qs(e)}),"true"===sessionStorage.getItem("qd/instructor/showAnswers")&&n()}function Os(e){const t=(e??window.location.pathname).split(/[?#]/)[0]??"";return t.substring(t.lastIndexOf("/")+1).replace(/\.html?$/i,"")}function Ms(){const e=Os();if(!e)return void r("No pageId found, skipping table upgrade to interactive mode");if(ae())return void function(e){r("Instructor session detected, tables remain in non-interactive mode with answers visible"),document.querySelectorAll("table.qd-quiz").forEach(t=>{const s=Ss(t);s&&(s.pageId=e,Ds(t,s))})}(e);const t=document.querySelectorAll("table.qd-quiz");t.length>0&&(r(`Upgrading ${t.length} quiz table(s) to interactive mode...`),t.forEach(t=>$s(t,{interactive:!0,pageId:e})));const s=document.querySelectorAll("table.qd-analysis");s.length>0&&(r(`Upgrading ${s.length} analysis table(s) to interactive mode...`),s.forEach(t=>_s(t,{interactive:!0,pageId:e})))}var Us=class{constructor(){this.listeners=new Map}initialize(){this.registerLoginHandlers(),this.registerLogoutHandlers(),this.registerAnswerHandlers(),this.registerStateHandlers(),this.registerInstructorHandlers(),this.registerDataHandlers(),r("Event coordinator initialized")}registerLoginHandlers(){this.addEventListener("qd:login",e=>{(async()=>{const t=e.detail;if(r(`Login event: ${t.serviceId} (${t.name})`),"INSTRUCTOR"===t.serviceId)return void r("Instructor login - skipping student record handling");const s=U(F);s?(await He().refreshCacheOnLogin(s),this.dispatchEvent("qd:cache-rebuild",{}),Ms()):r("No session found in storage, skipping cache rebuild")})()})}registerLogoutHandlers(){this.addEventListener("qd:logout",e=>{r(`Logout event: ${e.detail.serviceId}`),document.querySelectorAll("table.qd-quiz").forEach(e=>{!function(e){const t=xs.get(e);t&&(t.interactive=!1,t.pageId=void 0,t.inputs=void 0,t.cleanupInstructorListeners?.(),t.cleanupInstructorListeners=void 0,ce(e),le(e),D(e,"qd-quiz-interactive"),pe(e,!0),r("Quiz table reset to non-interactive mode"))}(e)}),document.querySelectorAll("table.qd-analysis").forEach(e=>{!function(e){const t=Rs.get(e);t&&(Ns(e),t.interactive&&(e.querySelectorAll(".qd-editable").forEach(e=>{e instanceof HTMLTableCellElement&&(e.contentEditable="false",e.classList.remove("qd-editable"),e.textContent="")}),e.classList.remove("qd-analysis-interactive"),t.debouncer?.cancelAll()),t.interactive=!1,t.pageId=void 0,t.debouncer=void 0,t.cellKeyMap=void 0,r("Reset analysis table to non-interactive mode"))}(e)}),this.dispatchEvent("qd:cache-clear",{})})}registerAnswerHandlers(){this.addEventListener("qd:answer-saved",e=>{const t=e.detail;r(`Answer saved: ${t.pageId} Q${t.questionIndex} = ${t.answer} (${t.success?"correct":"incorrect"})`),this.dispatchEvent("qd:cache-update",{pageId:t.pageId})})}registerStateHandlers(){this.addEventListener("qd:state-changed",e=>{const t=e.detail;r(`State changed: ${t.pageId} → ${t.state}`),this.dispatchEvent("qd:badge-update",{pageId:t.pageId,state:t.state})})}registerInstructorHandlers(){this.addEventListener("qd:instructor-unlock",e=>{r(`Instructor mode unlocked at ${e.detail.unlockTime}`)}),this.addEventListener("qd:instructor-lock",()=>{r("Instructor mode locked")})}registerDataHandlers(){this.addEventListener("qd:data-cleared",e=>{r(`All data cleared at ${e.detail.timestamp}`),this.dispatchEvent("qd:cache-clear",{})})}addEventListener(e,t){document.addEventListener(e,t);const s=this.listeners.get(e)||[];s.push(t),this.listeners.set(e,s)}dispatchEvent(e,t){const s=new CustomEvent(e,{detail:t,bubbles:!0,composed:!0});document.dispatchEvent(s)}cleanup(){for(const[e,t]of this.listeners)for(const s of t)document.removeEventListener(e,s);this.listeners.clear(),r("Event coordinator cleaned up")}},Hs=class{createSession(e,t,s){const n=new Date,o=n.toISOString(),i={serviceId:e,name:t,release:s,loginTime:o,lastActivity:o,expiresAt:new Date(n.getTime()+B).toISOString(),instructorUnlocked:!1};return this.saveSession(i),r(`Session created for ${e} (${t})`),this.emitEvent("qd:login",{serviceId:e,name:t,release:s,loginTime:o}),i}getSession(){try{const e=sessionStorage.getItem(F);if(!e)return null;const t=JSON.parse(e);return t.serviceId&&t.release&&t.expiresAt?t:(i("Invalid session data, missing required fields"),null)}catch(e){return o("Failed to parse session data",e),null}}updateActivity(){const e=this.getSession();if(!e)return;const t=new Date;e.lastActivity=t.toISOString(),e.expiresAt=new Date(t.getTime()+B).toISOString(),this.saveSession(e)}isExpired(){const e=this.getSession();return!e||function(e,t=new Date){const s=new Date(e);return!!isNaN(s.getTime())||t>=s}(e.expiresAt)}clearSession(){const e=this.getSession();sessionStorage.removeItem(F),sessionStorage.removeItem(j),te=!1,sessionStorage.removeItem(W),sessionStorage.removeItem(M),e&&(r(`Session cleared for ${e.serviceId}`),this.emitEvent("qd:logout",{serviceId:e.serviceId,timestamp:(new Date).toISOString()}))}unlockInstructor(){const e=this.getSession();e&&(e.instructorUnlocked=!0,e.unlockTime=(new Date).toISOString(),this.saveSession(e),r("Instructor mode unlocked"),this.emitEvent("qd:instructor-unlock",{timestamp:e.unlockTime}))}lockInstructor(){const e=this.getSession();e&&(e.instructorUnlocked=!1,delete e.unlockTime,this.saveSession(e),r("Instructor mode locked"),this.emitEvent("qd:instructor-lock",{timestamp:(new Date).toISOString()}))}isInstructorUnlocked(){return!0===this.getSession()?.instructorUnlocked}getCache(){try{const e=sessionStorage.getItem(j);return e?JSON.parse(e):null}catch(e){return o("Failed to parse cache data",e),null}}saveCache(e){try{sessionStorage.setItem(j,JSON.stringify(e))}catch(t){o("Failed to save cache",t)}}clearCache(){sessionStorage.removeItem(j)}saveSession(e){try{sessionStorage.setItem(F,JSON.stringify(e))}catch(t){o("Failed to save session",t)}}emitEvent(e,t){try{const s=new CustomEvent(e,{detail:t,bubbles:!0});document.dispatchEvent(s)}catch(s){o(`Failed to emit event ${e}`,s)}}},Bs=ct`
  button,
  input,
  textarea {
    font-family: inherit;
  }
`,Fs=class extends ls{constructor(...e){super(...e),this.seconds=60,this.handleStay=()=>{this.dispatchEvent(new CustomEvent("qd:stay-logged-in",{bubbles:!0,composed:!0}))}}static{this.styles=ct`
    ${Bs}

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
  `}firstUpdated(){this.renderRoot.querySelector("button")?.focus()}render(){return Qt`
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
    `}};bs([gs({type:Number})],Fs.prototype,"seconds",void 0),Fs=bs([us("qd-timeout-warning")],Fs);var js=class{constructor(){this.activityTrackingActive=!1,this.handleLogin=()=>{const e=this.sessionService.getSession();e&&(this.scheduleExpiryCheck(e),this.setupActivityTracking())},this.handleStayLoggedIn=()=>{this.sessionService.updateActivity();const e=this.sessionService.getSession();e?this.scheduleExpiryCheck(e):this.hideWarning()},this.sessionService=new Hs}initialize(){const e=this.sessionService.getSession();if(e){if(r(`Existing session loaded for ${e.serviceId}`),this.sessionService.isExpired())return i("Session expired, clearing"),void this.expireSession();this.scheduleExpiryCheck(e),this.setupActivityTracking()}else r("No existing session found");document.addEventListener("qd:login",this.handleLogin)}expireSession(){this.hideWarning(),sessionStorage.setItem(Q,(new Date).toISOString()),document.dispatchEvent(new CustomEvent("qd:session-expired",{bubbles:!0,composed:!0})),this.sessionService.clearSession()}scheduleExpiryCheck(e){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId);const t=(new Date).getTime(),s=new Date(e.expiresAt).getTime()-t;s<=0?this.expireSession():(this.expiryTimeoutId=window.setTimeout(()=>{r("Session expired (timeout)"),this.expireSession()},s),this.hideWarning(),void 0!==this.warningTimeoutId&&window.clearTimeout(this.warningTimeoutId),this.warningTimeoutId=window.setTimeout(()=>this.showWarning(Math.round(Math.min(s,6e4)/1e3)),Math.max(0,s-6e4)))}showWarning(e){if(this.warning||!this.sessionService.getSession())return;const t=document.createElement("qd-timeout-warning");t.seconds=e,t.addEventListener("qd:stay-logged-in",this.handleStayLoggedIn),document.body.appendChild(t),this.warning=t}hideWarning(){this.warning?.remove(),this.warning=void 0}setupActivityTracking(){if(this.activityTrackingActive)return;this.activityTrackingActive=!0;const e=()=>{if(!this.sessionService.getSession())return;this.sessionService.updateActivity();const e=this.sessionService.getSession();e&&this.scheduleExpiryCheck(e)};let t;const s=s=>{this.warning&&s.composedPath().includes(this.warning)||(void 0!==t&&window.clearTimeout(t),t=window.setTimeout(()=>{e()},5e3))};["click","keydown","scroll","mousemove","focusin"].forEach(e=>{document.addEventListener(e,s,{passive:!0})})}cleanup(){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId),void 0!==this.warningTimeoutId&&window.clearTimeout(this.warningTimeoutId),this.hideWarning(),document.removeEventListener("qd:login",this.handleLogin)}getSessionService(){return this.sessionService}},Ws=ct`
  ${Bs}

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
`;function Vs(e){return Boolean(e.pinHash&&e.pinHash.length>0)}function Qs(e){return Array.from(e).map(e=>e.toString(16).padStart(2,"0")).join("")}function Ks(e){const t=new Uint8Array(new ArrayBuffer(e.length/2));for(let s=0;s<t.length;s++)t[s]=parseInt(e.substring(2*s,2*s+2),16);return t}async function Js(e,t,s){const n=await crypto.subtle.importKey("raw",(new TextEncoder).encode(e),"PBKDF2",!1,["deriveBits"]),r=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Ks(t),iterations:s},n,256);return Qs(new Uint8Array(r))}async function Ys(e,t=Y){const s=Qs(crypto.getRandomValues(new Uint8Array(G)));return{pinHash:await Js(e,s,t),pinSalt:s,pinIterations:t,pinKdf:"pbkdf2-sha256"}}function Gs(e){return`${V}:${e}`}function Zs(e){const t=Gs(e),s=sessionStorage.getItem(t);if(!s)return null;try{return JSON.parse(s)}catch{return null}}function Xs(e){const t=Zs(e);if(!t||!t.lockoutUntil)return{isLocked:!1,remainingMs:0};const s=new Date(t.lockoutUntil).getTime(),n=Date.now();return s>n?{isLocked:!0,remainingMs:s-n}:(en(e),{isLocked:!1,remainingMs:0})}function en(e){const t=Zs(e);t&&t.attempts>0&&r(`Cleared ${t.attempts} failed PIN attempts for ${s(e)} on successful login`);const n=Gs(e);sessionStorage.removeItem(n)}function tn(e){const t=Zs(e);return t?Xs(e).isLocked?0:Math.max(0,K-t.attempts):K}var sn=class{async loginStudent(e){const{serviceId:t,name:n,pin:o,release:a,dbName:d}=e,c=Xs(t);if(c.isLocked)return{kind:"lockout",lockoutMs:c.remainingMs};try{const e=_e(d);await e.init();const c=await e.getStudent(a,t);if(c){if(!Vs(c)){const s=await Ys(o);return await e.updateStudent(a,t,e=>function(e,t){return{...e,schema:3,...t,pinCreatedAt:(new Date).toISOString()}}(e??c,s)),{kind:"pin-created",serviceId:t,name:n,release:a}}if(!(await async function(e,t){const s=t.pinHash??"";return!!(s&&"pbkdf2-sha256"===t.pinKdf&&t.pinSalt&&t.pinIterations)&&function(e,t){if(e.length!==t.length)return!1;let s=0;for(let n=0;n<e.length;n++)s|=e.charCodeAt(n)^t.charCodeAt(n);return 0===s}(await Js(e,t.pinSalt,t.pinIterations),s)}(o,c))){const e=function(e){const t=(new Date).toISOString();let n=Zs(e);if(n||(n={serviceId:e,attempts:0,lockoutUntil:null,lastAttempt:t}),n.attempts+=1,n.lastAttempt=t,n.attempts>=K){const t=new Date(Date.now()+J);n.lockoutUntil=t.toISOString(),i(`PIN lockout triggered for ${s(e)} after ${n.attempts} failed attempts`)}else r(`Failed PIN attempt ${n.attempts}/${K} for ${s(e)}`);const o=Gs(e);return sessionStorage.setItem(o,JSON.stringify(n)),n}(t);return e.lockoutUntil?{kind:"lockout",lockoutMs:new Date(e.lockoutUntil).getTime()-Date.now()}:{kind:"bad-pin",remaining:tn(t)}}return en(t),{kind:"pin-verified",serviceId:t,name:n,release:a}}const l=await Ys(o),u={schema:3,docId:"",release:a,serviceId:t,name:n,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{},...l,pinCreatedAt:(new Date).toISOString()};return await e.saveStudent(u),{kind:"pin-created",serviceId:t,name:n,release:a}}catch(l){return console.error("Student login error:",l),{kind:"error",message:"Login failed. Please try again."}}}async isRegistered(e,t,s){try{const n=_e(s);await n.init();const r=await n.getStudent(t,e);return!!r&&Vs(r)}catch{return null}}},nn=class extends ls{constructor(...e){super(...e),this.dismissed=!1,this.handleKeydown=e=>{"Escape"===e.key&&(this.dismissed=!0)},this.handleBlur=()=>{this.dismissed=!1}}static{this.styles=ct`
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
  `}render(){return Qt`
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
        <span class="tooltip-line">Version ${"0.2.0"}, build ${"9d003ba8"}</span>
      </div>
    `}};bs([ms()],nn.prototype,"dismissed",void 0),nn=bs([us("qd-build-info")],nn);var rn="__qdModalCurrentRef__";function on(){return globalThis[rn]??null}function an(e){globalThis[rn]=e}var dn=class extends ls{constructor(...e){super(...e),this.open=!1,this.closable=!0,this.previouslyFocused=null,this.handleKeyDown=e=>{"Escape"===e.key&&this.open&&(e.preventDefault(),this.requestClose())},this.handleCancel=e=>{e.preventDefault(),this.requestClose()},this.handleDialogClick=e=>{e.target===e.currentTarget&&this.requestClose()},this.handleNativeClose=()=>{this.open&&(this.open=!1)},this.handleCloseClick=()=>{this.emitCloseEvent(),this.close()}}static{this.styles=ct`
    ${Bs}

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
  `}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.handleKeyDown)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.handleKeyDown),on()===this&&an(null)}updated(e){e.has("open")&&(this.open?this.handleOpen():this.handleClose())}render(){return Qt`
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
            ${this.closable?Qt`<button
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
    `}show(){this.open=!0}close(){this.open=!1}handleOpen(){const e=on();e&&e!==this&&e.close(),an(this),this.previouslyFocused=document.activeElement;const t=this.dialog;t&&!t.open&&t.showModal(),requestAnimationFrame(()=>{this.focusFirstElement()})}handleClose(){on()===this&&an(null);const e=this.dialog;e?.open&&e.close(),this.previouslyFocused instanceof HTMLElement&&this.previouslyFocused.focus()}get dialog(){return this.shadowRoot?.querySelector("dialog")??null}focusFirstElement(){if(!this.shadowRoot?.querySelector(".content"))return;const e=this.getRootNode().activeElement;if(e&&e!==this&&this.contains(e))return;const t=this.shadowRoot?.querySelector("slot:not([name])");if(t){const e=t.assignedElements({flatten:!0});for(const t of e){const e=t.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');if(e)return void e.focus();if(t instanceof HTMLElement&&t.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))return void t.focus()}}const s=this.shadowRoot?.querySelector(".close-button");s&&s.focus()}requestClose(){this.closable&&(this.emitCloseEvent(),this.close())}emitCloseEvent(){const e=new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0});this.dispatchEvent(e)}};bs([gs({type:Boolean,reflect:!0})],dn.prototype,"open",void 0),bs([gs({type:Boolean})],dn.prototype,"closable",void 0),dn=bs([us("qd-modal")],dn);var cn=class extends ls{constructor(...e){super(...e),this.open=!1,this.title="Enter Password",this.error="",this.password="",this.handleModalClose=()=>{this.close()},this.handleInput=e=>{const t=e.target;this.password=t.value,this.error&&(this.error="")},this.handleSubmit=e=>{e.preventDefault(),this.password.trim()&&this.dispatchEvent(new CustomEvent("qd:password-submit",{detail:{password:this.password},bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.close()}}static{this.styles=ct`
    ${Bs}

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
  `}show(){this.open=!0,this.password="",this.error=""}close(){this.open=!1,this.password="",this.error="",this.dispatchEvent(new CustomEvent("close",{bubbles:!0,composed:!0}))}updated(e){e.has("open")&&this.open&&(this.password="",this.updateComplete.then(()=>{this.passwordInput?.focus()}))}render(){return Qt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        ${this.open?Qt`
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
                      aria-describedby=${this.error?"password-error":Jt}
                    />
                  </div>

                  ${this.error?Qt`<div class="error-message" id="password-error" role="alert">
                          ${this.error}
                        </div>`:""}

                  <div class="button-row">
                    <button type="button" @click=${this.handleCancel}>Cancel</button>
                    <button type="submit">Login</button>
                  </div>
                </form>
              `:Jt}
      </qd-modal>
    `}};bs([gs({type:Boolean,reflect:!0})],cn.prototype,"open",void 0),bs([gs({type:String})],cn.prototype,"title",void 0),bs([gs({type:String})],cn.prototype,"error",void 0),bs([ms()],cn.prototype,"password",void 0),bs([vs('input[type="password"]')],cn.prototype,"passwordInput",void 0),cn=bs([us("qd-password-modal")],cn);var ln=class extends ls{constructor(...e){super(...e),this.disabled=!1,this.showModal=!1,this.error="",this.rateLimiter=new Z(K-1),this.open=()=>{this.showModal=!0,this.error=""},this.handleClose=()=>{this.showModal=!1,this.error=""},this.handleSubmit=e=>{this.login(e.detail.password)}}static{this.styles=ct`
    ${Bs}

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
  `}render(){return Qt`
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
    `}async login(e){if(X())if(this.rateLimiter.attempt())try{if(!(await oe(e)))return this.rateLimiter.recordFailure(),void(this.error="Incorrect password");this.rateLimiter.reset();const t=y();(new Hs).createSession("INSTRUCTOR","Instructor",t||""),this.dispatchEvent(new CustomEvent("qd:login",{detail:{serviceId:"INSTRUCTOR",name:"Instructor",release:t||"",role:"instructor"},bubbles:!0,composed:!0})),this.showModal=!1,this.error=""}catch(t){this.error="Login failed. Please try again.",console.error("Instructor login error:",t)}else this.error=`Too many attempts. Try again in ${this.rateLimiter.getRemainingSeconds()}s`;else this.error="Instructor password not configured"}};bs([gs({type:Boolean})],ln.prototype,"disabled",void 0),bs([ms()],ln.prototype,"showModal",void 0),bs([ms()],ln.prototype,"error",void 0),ln=bs([us("qd-instructor-login")],ln);var un=class extends ls{constructor(...e){super(...e),this.untilMs=0,this.seconds=0,this.interval=null}static{this.styles=ct`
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
  `}disconnectedCallback(){super.disconnectedCallback(),this.clearTimer()}willUpdate(e){if(e.has("untilMs")){const e=this.untilMs-Date.now();this.seconds=e>0?Math.ceil(e/1e3):0}}updated(e){e.has("untilMs")&&this.startTimer()}render(){return this.seconds<=0?Qt``:Qt`<div class="lockout-message" role="alert" aria-live="polite" aria-atomic="true">
      Too many attempts. Try again in ${this.seconds}s
    </div>`}startTimer(){this.clearTimer(),this.seconds<=0||(this.interval=window.setInterval(()=>{this.seconds--,this.seconds<=0&&(this.clearTimer(),this.dispatchEvent(new CustomEvent("qd:lockout-expired",{bubbles:!0,composed:!0})))},1e3))}clearTimer(){this.interval&&(clearInterval(this.interval),this.interval=null)}};bs([gs({type:Number})],un.prototype,"untilMs",void 0),bs([ms()],un.prototype,"seconds",void 0),un=bs([us("qd-lockout-banner")],un);var hn=class extends ls{constructor(...e){super(...e),this.panelType="login",this.handleClick=()=>{this.dispatchEvent(new CustomEvent("qd:help-open",{detail:{panelType:this.panelType},bubbles:!0,composed:!0}))}}static{this.styles=ct`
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
  `}render(){return Qt`
      <button class="help-icon" @click=${this.handleClick} aria-label="Help" title="Help">?</button>
    `}};bs([gs({type:String})],hn.prototype,"panelType",void 0),hn=bs([us("qd-help-trigger")],hn);var pn=2,gn=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,s){this._$Ct=e,this._$AM=t,this._$Ci=s}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},mn=class extends gn{constructor(e){if(super(e),this.it=Jt,e.type!==pn)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(e){if(e===Jt||null==e)return this._t=void 0,this.it=e;if(e===Kt)return e;if("string"!=typeof e)throw Error(this.constructor.directiveName+"() called with a non-string value");if(e===this.it)return this._t;this.it=e;const t=[e];return t.raw=t,this._t={_$litType$:this.constructor.resultType,strings:t,values:[]}}};mn.directiveName="unsafeHTML",mn.resultType=1;var fn=(e=>(...t)=>({_$litDirective$:e,values:t}))(mn),vn=class extends ls{constructor(...e){super(...e),this.open=!1,this.title="Help",this.content="",this.handleModalClose=()=>{this.open=!1}}static{this.styles=ct`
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

    .qd-help-body strong {
      color: var(--qd-color-text, #333);
    }
  `}close(){this.open=!1,this.dispatchEvent(new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0}))}render(){return Qt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header" class="qd-help-title">${this.title}</span>
        ${this.open?Qt`<div class="qd-help-body">${fn(this.content)}</div>`:Jt}
      </qd-modal>
    `}};bs([gs({type:Boolean,reflect:!0})],vn.prototype,"open",void 0),bs([gs({type:String})],vn.prototype,"title",void 0),bs([gs({type:String})],vn.prototype,"content",void 0),vn=bs([us("qd-help-popup")],vn);var bn={login:{title:"Login Help",body:'<p>Enter <strong>Name</strong> and <strong>Service ID</strong> to log in.  Provide a new <strong>4-digit PIN</strong> if this is your first visit to this release of this document, otherwise use the PIN you previously created. Your instructor is able to reset PINs.  See the <b>Feedback</b> page for more support.</p><p> <strong>Instructors:</strong> click "Instructor" for instructor login page (password accompanies distribution).</p>'},status:{title:"Student View",body:"<p>The circle beside each page in the course list shows your progress:<ul><li><strong>Empty</strong>: not started</li><li><strong>Half full</strong>: started, with something unanswered, incorrect or not filled in</li><li><strong>Full</strong>: every question correct and every analysis field filled in</li></ul></p><p>On a quiz page, each answer shows <strong>✓ Correct</strong> or <strong>✗ Incorrect</strong>. You can change an answer at any time.</p><p>Beside your name are the questions you have answered in the whole course, and how many are correct.</p>"},instructor:{title:"Instructor Tools",body:"<p><ul><li><strong>Show current answers</strong>: Toggle for display of student answers for the current page.</li><li><strong>View All Scores</strong>: View table scores for all students.</li><li><strong>Reset PIN</strong>: Reset student PINs.</li><li><strong>Export CSV</strong>: CSV download of all scores/answers.</li><li><strong>Save backup</strong>: Save every student record to a file. Clearing browser data deletes the class, so save one after each session and keep it safe.</li><li><strong>Restore backup</strong>: Load a saved backup into this browser. Newer work already in the browser is kept.</li><li><strong>Erase All Data</strong>: Clear all stored student data.</li></ul></p>"}};function wn(e){return bn[e]}var yn=class extends ls{constructor(...e){super(...e),this.title="Sonar Quiz System",this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.isRegistered=null,this.pendingPin="",this.helpOpen=!1,this.sessionNotice="",this.authService=new sn,this.handleLoginEvent=()=>{this.sessionNotice="",this.updateVisibility()},this.handleLogoutEvent=()=>{this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.helpOpen=!1,this.isRegistered=null,this.pendingPin="",this.takeSessionExpiredNotice(),this.updateVisibility()},this.handleLockoutExpired=()=>{this.lockoutUntil=0},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}static{this.styles=Ws}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.takeSessionExpiredNotice(),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:login",this.handleLoginEvent)}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.registrationTimer),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:login",this.handleLoginEvent)}takeSessionExpiredNotice(){if(null===sessionStorage.getItem(Q))return;sessionStorage.removeItem(Q);const e=Math.round(10);this.sessionNotice=`Your session ended after ${e} minutes without activity. Log in again to continue.`}firstUpdated(){this.setAttribute("data-ready","")}updateVisibility(){this.toggleAttribute("data-show",!ie()&&!ae())}isLockedOut(){return this.lockoutUntil>Date.now()}render(){return Qt`
      <div class="login-container">
        <div class="header-row">
          <div class="message-slot">
            ${this.errorMessage?Qt`<div class="error-message" role="alert">${this.errorMessage}</div>`:this.validationHint?Qt`<div class="hint-message">${this.validationHint}</div>`:""}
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

        ${this.sessionNotice?Qt`<div class="notice-message" role="status">${this.sessionNotice}</div>`:""}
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
        .title=${wn("login").title}
        .content=${wn("login").body}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `}handleNameInput(e){this.name=e.target.value,this.errorMessage="",this.touch("name")}handleServiceIdInput(e){this.serviceId=e.target.value,this.errorMessage="",this.touch("serviceId"),this.pendingPin="",this.scheduleRegistrationCheck()}scheduleRegistrationCheck(){window.clearTimeout(this.registrationTimer),this.isRegistered=null;const e=this.serviceId.trim();/^[a-zA-Z0-9]{2,10}$/.test(e)&&(this.registrationTimer=window.setTimeout(()=>{this.checkRegistration(e)},300))}async checkRegistration(e){let t=null;try{const s=y();t=s?await this.authService.isRegistered(e,s,w()):null}catch{t=null}e===this.serviceId.trim()&&(this.isRegistered=t)}get submitLabel(){return this.pendingPin?"Confirm":!1===this.isRegistered?"Create":"Login"}handlePinInput(e){this.pin=e.target.value.replace(/\D/g,""),this.errorMessage="",this.touch("pin")}touch(e){this.touched.has(e)||(this.touched=new Set([...this.touched,e]))}get fieldErrors(){const e=et(this.name,this.serviceId,this.pin),t={};for(const s of this.touched)e[s]&&(t[s]=e[s]);return t}isValid(){return 0===function(e,t,s){const n=[];return e&&""!==e.trim()||n.push("Name required"),t?/^[a-zA-Z0-9]{2,10}$/.test(t)||n.push("Service ID must be 2-10 alphanumeric characters"):n.push("Service ID required"),s?/^\d{4}$/.test(s)||n.push("PIN must be exactly 4 digits"):n.push("PIN required"),n}(this.name,this.serviceId,this.pin).length}get validationHint(){return this.pendingPin?"Re-enter your PIN to confirm":this.name||this.serviceId||this.pin?Object.values(et(this.name,this.serviceId,this.pin)).join(" · "):""}async handleStudentLogin(e){if(e.preventDefault(),!this.isValid()){const e=et(this.name,this.serviceId,this.pin);this.touched=new Set(["name","serviceId","pin"]),this.errorMessage=Object.values(e).join(" · ");const t=["name","serviceId","pin"].find(t=>e[t]);return await this.updateComplete,void this.renderRoot.querySelector(`input[name="${t}"]`)?.focus()}if(null!==this.isRegistered||this.pendingPin||await this.checkRegistration(this.serviceId.trim()),this.pendingPin){if(this.pin!==this.pendingPin)return this.pendingPin="",this.pin="",this.errorMessage="PINs did not match. Please enter your PIN again.",void this.focusPinInput();this.pendingPin=""}else if(!1===this.isRegistered)return this.pendingPin=this.pin,this.pin="",this.errorMessage="",void this.focusPinInput();this.isSubmitting=!0,this.errorMessage="";const t=y();if(!t)return this.errorMessage="Release not found (missing publication title element)",void(this.isSubmitting=!1);const s=this.serviceId.trim(),n=this.name.trim(),r=w(),o=this.pin,i=await this.authService.loginStudent({serviceId:s,name:n,pin:o,release:t,dbName:r});this.applyLoginResult(i)}applyLoginResult(e){switch(e.kind){case"pin-created":this.dispatchPinEvent("qd:pin-created",e.serviceId),this.completeLogin(e.serviceId,e.name,e.release);break;case"pin-verified":this.dispatchPinEvent("qd:pin-verified",e.serviceId),this.completeLogin(e.serviceId,e.name,e.release);break;case"lockout":this.lockoutUntil=Date.now()+e.lockoutMs,this.errorMessage="",this.isSubmitting=!1;break;case"bad-pin":this.errorMessage=`Incorrect PIN. ${e.remaining} attempt${1!==e.remaining?"s":""} remaining`,this.pin="",this.isSubmitting=!1;break;case"error":this.errorMessage=e.message,this.isSubmitting=!1}}async focusPinInput(){await this.updateComplete,this.renderRoot.querySelector('input[name="pin"]')?.focus()}dispatchPinEvent(e,t){this.dispatchEvent(new CustomEvent(e,{detail:{serviceId:t,timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}completeLogin(e,t,s){(new Hs).createSession(e,t,s);const n={serviceId:e,name:t,release:s,role:"student"};this.dispatchEvent(new CustomEvent("qd:login",{detail:n,bubbles:!0,composed:!0})),this.pin="",this.isSubmitting=!1,this.updateVisibility()}};function qn(){const e=document.activeElement;return!e||e===document.body||"QD-LOGIN"===e.tagName}bs([gs({type:String})],yn.prototype,"title",void 0),bs([ms()],yn.prototype,"name",void 0),bs([ms()],yn.prototype,"serviceId",void 0),bs([ms()],yn.prototype,"errorMessage",void 0),bs([ms()],yn.prototype,"isSubmitting",void 0),bs([ms()],yn.prototype,"pin",void 0),bs([ms()],yn.prototype,"lockoutUntil",void 0),bs([ms()],yn.prototype,"touched",void 0),bs([ms()],yn.prototype,"isRegistered",void 0),bs([ms()],yn.prototype,"pendingPin",void 0),bs([ms()],yn.prototype,"helpOpen",void 0),bs([ms()],yn.prototype,"sessionNotice",void 0),yn=bs([us("qd-login")],yn);var xn=class extends ls{constructor(...e){super(...e),this.answered=0,this.correct=0,this.questionTotal=void 0,this.statusColor="red",this.name="",this.serviceId="",this.helpOpen=!1,this.handleStateChanged=()=>{this.loadCache()},this.handleLogin=()=>{this.updateVisibility(),this.loadCache(),this.hasAttribute("data-show")&&this.takeFocusAfterLogin()},this.handleCacheRebuild=()=>{this.loadCache()},this.handleLogoutEvent=()=>{this.updateVisibility()},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}static{this.styles=ct`
    ${Bs}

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
  `}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.loadCache(),document.addEventListener("qd:state-changed",this.handleStateChanged),document.addEventListener("qd:login",this.handleLogin),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:cache-rebuild",this.handleCacheRebuild)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:state-changed",this.handleStateChanged),document.removeEventListener("qd:login",this.handleLogin),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:cache-rebuild",this.handleCacheRebuild)}render(){const e=this.serviceId.slice(-4);return Qt`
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
        .title=${wn("status").title}
        .content=${wn("status").body}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `;var t,s,n}loadCache(){const e=U(F);e?(this.name=e.name||"",this.serviceId=e.serviceId||""):(this.name="",this.serviceId=""),this.questionTotal=f();const t=U(j);var s,n,r;this.answered=t?.totals.answered??0,this.correct=t?.totals.correct??0,this.statusColor=(s=this.answered,n=this.correct,r=this.questionTotal,0===s?"red":void 0!==r&&n>=r?"green":"amber")}updateVisibility(){this.toggleAttribute("data-show",ie()&&!ae())}async takeFocusAfterLogin(){await this.updateComplete,await new Promise(e=>setTimeout(e,0)),this.isConnected&&qn()&&this.shadowRoot?.querySelector(".status-panel")?.focus()}handleLogout(){const e=U(F);(new Hs).clearSession();const t=new CustomEvent("qd:logout",{detail:{serviceId:e?.serviceId||"unknown"},bubbles:!0,composed:!0});this.dispatchEvent(t)}};bs([ms()],xn.prototype,"answered",void 0),bs([ms()],xn.prototype,"correct",void 0),bs([ms()],xn.prototype,"questionTotal",void 0),bs([ms()],xn.prototype,"statusColor",void 0),bs([ms()],xn.prototype,"name",void 0),bs([ms()],xn.prototype,"serviceId",void 0),bs([ms()],xn.prototype,"helpOpen",void 0),xn=bs([us("qd-status")],xn);var $n=ct`
  ${Bs}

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
`,Sn=class extends ls{constructor(...e){super(...e),this.password="",this.error="",this.remainingSeconds=0,this.rateLimiter=new Z(K-1),this.handlePasswordInput=e=>{const t=e.target;this.password=t.value,this.error=""},this.handleSubmit=async e=>{if(e.preventDefault(),!this.rateLimiter.attempt())return this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.startCountdown(),void(this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`);try{if(!X())throw new Error("Instructor password hash not configured");await oe(this.password)?(this.rateLimiter.reset(),this.password="",this.error="",Fe(this,"qd:instructor-unlock",{})):(this.rateLimiter.recordFailure(),this.error="Invalid password",this.password="")}catch{this.error="Authentication failed",this.password=""}}}static{this.styles=$n}disconnectedCallback(){super.disconnectedCallback(),this.countdownInterval&&window.clearInterval(this.countdownInterval)}startCountdown(){this.countdownInterval&&window.clearInterval(this.countdownInterval),this.countdownInterval=window.setInterval(()=>{this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),0===this.remainingSeconds?(this.countdownInterval&&(window.clearInterval(this.countdownInterval),this.countdownInterval=void 0),this.error=""):this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`},1e3)}render(){const e=this.remainingSeconds>0;return Qt`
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

          ${this.error?Qt`<div class="error" role="alert" aria-live="polite">${this.error}</div>`:""}

          <button type="submit" class="primary" ?disabled=${e||!this.password}>
            ${e?`Locked (${this.remainingSeconds}s)`:"Unlock"}
          </button>
        </form>
      </div>
    `}};bs([ms()],Sn.prototype,"password",void 0),bs([ms()],Sn.prototype,"error",void 0),bs([ms()],Sn.prototype,"remainingSeconds",void 0),Sn=bs([us("qd-instructor-unlock")],Sn);var kn=class extends ls{constructor(...e){super(...e),this.open=!1,this.students=[],this.handleModalClose=()=>{this.open=!1,this.dispatchEvent(new CustomEvent("close"))}}static{this.styles=ct`
    :host {
      display: contents;
    }
  `}render(){return Qt`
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
          ${0===this.students.length?Qt`<p class="empty-message">No student data available.</p>`:this.renderScoresTable()}
        </div>
      </qd-modal>
    `}renderScoresTable(){const e=[...this.students].sort((e,t)=>e.name.localeCompare(t.name));return Qt`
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
          ${e.map(e=>this.renderStudentRow(e))}
        </tbody>
      </table>
    `}renderStudentRow(e){const t=this.calculateSummary(e),s=Object.entries(e.pages);return Qt`
      <tr class="student-row">
        <td>${t.name}</td>
        <td>${t.serviceId}</td>
        <td>${this.answeredText(t.attempted)}</td>
        <td class=${this.getScoreClass(t)}>
          ${t.attempted>0?`${t.correct} (${t.percentage}% of answered)`:"0"}
        </td>
        <td>${this.firstTimeText(e)}</td>
        <td>
          ${0===s.length?Qt`<span class="no-answers">—</span>`:Qt`
                  <div class="answers-cell">
                    ${s.map(([e,t])=>Qt`
                        <div class="page-row">
                          <span class="page-name">${e}</span>
                          <div class="page-answers">
                            ${t.analysis?Qt`<span class="analysis-badge"
                                    >${this.analysisSummary(t.analysis)}</span
                                  >`:""}
                            ${t.answers.map((e,t)=>e&&""!==e.answer.trim()?Qt`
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
    `}analysisSummary(e){const t=ze(e);return void 0!==e.totalCells?`Analysis: ${t} of ${e.totalCells} cells`:`Analysis: ${t} cell${1===t?"":"s"}`}answeredText(e){const t=f();return void 0!==t?`${e} of ${t}`:String(e)}firstTimeText(e){const{tracked:t,correctFirstTime:s,untracked:n}=function(e){let t=0,s=0,n=0;for(const r of Object.values(e.pages))for(const e of r.answers??[])e&&""!==e.answer.trim()&&(void 0===e.firstSuccess?n++:(t++,e.firstSuccess&&s++));return{tracked:t,correctFirstTime:s,untracked:n}}(e);if(0===t)return"–";const r=`${s} of ${t}`;return n>0?`${r} (${n} older answer${1===n?"":"s"} –)`:r}getScoreClass(e){return 0===e.attempted?"":100===e.percentage?"score-perfect":0===e.percentage?"score-zero":""}calculateSummary(e){const t=e.attempted>0?Math.round(e.correct/e.attempted*100):0;return{serviceId:e.serviceId,name:e.name,attempted:e.attempted,correct:e.correct,percentage:t}}show(){this.open=!0}close(){this.open=!1}};bs([gs({type:Boolean,reflect:!0})],kn.prototype,"open",void 0),bs([gs({type:Array})],kn.prototype,"students",void 0),kn=bs([us("qd-scores-modal")],kn);var In=class extends ls{constructor(...e){super(...e),this.students=[],this.showModal=!1,this.handleClose=()=>{this.dispatchEvent(new CustomEvent("close"))}}static{this.styles=$n}render(){return Qt`
      <qd-scores-modal
        .open=${this.showModal}
        .students=${this.students}
        @close=${this.handleClose}
      ></qd-scores-modal>
    `}};bs([gs({type:Array})],In.prototype,"students",void 0),bs([gs({type:Boolean})],In.prototype,"showModal",void 0),In=bs([us("qd-instructor-scores")],In);var An=class extends ls{constructor(...e){super(...e),this.students=[],this.handleExport=()=>{const e=this.generateCSV(),t=new Blob([e],{type:"text/csv;charset=utf-8;"}),s=URL.createObjectURL(t),n=document.createElement("a");n.href=s,n.download=`quiz-data-${(new Date).toISOString().replace(/[:.]/g,"-").slice(0,19)}.csv`,document.body.appendChild(n),n.click(),document.body.removeChild(n),URL.revokeObjectURL(s)}}static{this.styles=$n}escapeCSVField(e){let t=String(e);return/^[=+\-@\t\r]/.test(t)&&(t=`'${t}`),t.includes(",")||t.includes('"')||t.includes("\n")?`"${t.replace(/"/g,'""')}"`:t}generateCSV(){const e=[];e.push("Service ID,Name,Release,Page ID,Question Index,Answer,Success,Timestamp,Kind,Attempts,First Attempt Correct");for(const t of this.students){const s=[t.serviceId,t.name,t.release];for(const[n,r]of Object.entries(t.pages)){(r.answers||[]).forEach((t,r)=>{t&&""!==t.answer.trim()&&e.push(this.csvRow([...s,n,r,t.answer,t.success,t.timestamp,"quiz",t.attempts??"",t.firstSuccess??""]))});const t=r.analysis;if(t)for(const[r,o]of Object.entries(t.cells))""!==o.trim()&&e.push(this.csvRow([...s,n,t.labels?.[r]??r,o,"",t.lastEdited??"","analysis","",""]))}}return e.join("\n")}csvRow(e){return e.map(e=>this.escapeCSVField(e)).join(",")}render(){const e=this.students.length>0&&this.students.some(e=>e.attempted>0||Object.values(e.pages).some(e=>ze(e.analysis)>0)),t=e?`Export ${this.students.length} student${1===this.students.length?"":"s"} to CSV`:this.students.length>0?"No answers to export (students have not answered any questions)":"No data to export";return Qt`
      <button
        @click=${this.handleExport}
        ?disabled=${!e}
        class="primary compact"
        title=${t}
      >
        Export CSV
      </button>
    `}};bs([gs({type:Array})],An.prototype,"students",void 0),An=bs([us("qd-instructor-export")],An);var Cn="browsertest-backup";function En(e){return"object"==typeof e&&null!==e&&!Array.isArray(e)}function Tn(e,t){let s;try{s=JSON.parse(e)}catch{return{ok:!1,error:"This is not a BrowserTest backup file."}}if(!En(s)||"browsertest-backup"!==s.format||!Array.isArray(s.students))return{ok:!1,error:"This is not a BrowserTest backup file."};if(1!==s.version)return{ok:!1,error:"This backup was made by a different version of BrowserTest and cannot be read."};if(s.release!==t)return{ok:!1,error:`This backup is for "${String(s.release)}", not "${t}".`};const n=s.students,r=n.findIndex(e=>!function(e,t){return En(e)&&"string"==typeof e.serviceId&&""!==e.serviceId&&"string"==typeof e.name&&e.release===t&&"number"==typeof e.schema&&"string"==typeof e.updated&&En(e.pages)}(e,t));return-1!==r?{ok:!1,error:`Student ${r+1} in the backup is damaged. Nothing was restored.`}:{ok:!0,backup:{format:Cn,version:1,release:t,savedAt:"string"==typeof s.savedAt?s.savedAt:"",students:n}}}var Ln="padding: 8px 0;",Nn="font-size: 14px; color: var(--qd-color-text, #333); line-height: 1.5; margin-bottom: 16px;",Rn="display: block; font-size: 13px; color: var(--qd-color-text, #333); margin: 0 0 4px;",_n="width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; font-size: 14px; margin-bottom: 16px;",zn="display: flex; gap: 8px; justify-content: flex-end;",Pn="padding: 8px 16px; border: none; border-radius: 4px; font-size: 13px; font-weight: 500; cursor: pointer;",Dn="background: var(--qd-color-surface-muted, #e0e0e0); color: var(--qd-color-text, #333);",On="background: var(--qd-color-primary, #0066cc); color: var(--qd-color-on-accent, white);",Mn="background: var(--qd-color-danger, #d32f2f); color: var(--qd-color-on-accent, white);",Un="background: var(--qd-color-surface-muted, #ccc); color: var(--qd-color-on-accent, white); cursor: not-allowed;",Hn=class extends ls{constructor(...e){super(...e),this.open=!1,this.title="Confirm",this.message="",this.confirmText="Confirm",this.cancelText="Cancel",this.destructive=!1,this.requirePassword=!1,this.password="",this.handleModalClose=()=>{this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))},this.handleConfirm=()=>{if(this.requirePassword&&!this.password)return;const e=this.password;this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:confirm",{detail:this.requirePassword?{password:e}:void 0,bubbles:!0,composed:!0}))},this.handlePasswordInput=e=>{this.password=e.target.value},this.handleCancel=()=>{this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))}}static{this.styles=ct`
    ${Bs}

    :host {
      display: contents;
    }
  `}show(){this.open=!0}close(){this.open=!1}get confirmBlocked(){return this.requirePassword&&!this.password}render(){return Qt`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        <div class="confirm-content" style=${Ln}>
          <div class="message" style=${Nn}>${fn(this.message)}</div>

          ${this.requirePassword?Qt`<label
                    class="password-label"
                    for="qd-confirm-password"
                    style=${Rn}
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
                    style=${_n}
                  />`:Jt}

          <div class="button-row" style=${zn}>
            ${this.cancelText?Qt`<button
                    type="button"
                    class="cancel-btn"
                    style=${Pn+Dn}
                    @click=${this.handleCancel}
                  >
                    ${this.cancelText}
                  </button>`:Jt}
            <button
              type="button"
              class="confirm-btn ${this.destructive?"destructive":""}"
              style=${Pn+(this.confirmBlocked?Un:this.destructive?Mn:On)}
              ?disabled=${this.confirmBlocked}
              @click=${this.handleConfirm}
            >
              ${this.confirmText}
            </button>
          </div>
        </div>
      </qd-modal>
    `}};bs([gs({type:Boolean,reflect:!0})],Hn.prototype,"open",void 0),bs([gs({type:String})],Hn.prototype,"title",void 0),bs([gs({type:String})],Hn.prototype,"message",void 0),bs([gs({type:String})],Hn.prototype,"confirmText",void 0),bs([gs({type:String})],Hn.prototype,"cancelText",void 0),bs([gs({type:Boolean})],Hn.prototype,"destructive",void 0),bs([gs({type:Boolean})],Hn.prototype,"requirePassword",void 0),bs([ms()],Hn.prototype,"password",void 0),Hn=bs([us("qd-confirm-dialog")],Hn);var Bn=class extends ls{constructor(...e){super(...e),this.students=[],this.pending=null,this.notice=null,this.handleSave=async()=>{const e=this.release;if(!e)return void this.show("Log in as instructor again to save a backup.","error");let t;try{t=await He().getStudentsByRelease(e)}catch{return void this.show("The student records could not be read. No backup was saved.","error")}const s=JSON.stringify(function(e,t,s=new Date){return{format:Cn,version:1,release:e,savedAt:s.toISOString(),students:t}}(e,t),null,2),n=URL.createObjectURL(new Blob([s],{type:"application/json"})),r=document.createElement("a");r.href=n,r.download=function(e,t=new Date){const s=e.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"release",n=t.toISOString().replace(/[:.]/g,"-").slice(0,19);return`${Cn}-${s}-${n}.json`}(e),document.body.appendChild(r),r.click(),r.remove(),URL.revokeObjectURL(n);const o=t.length;this.show(`Backup of ${o} student${1===o?"":"s"} saved. Keep the file safe.`,"ok")},this.handleRestoreRequest=()=>{this.fileInput.value="",this.fileInput.click()},this.handleFileChosen=async()=>{const e=this.fileInput.files?.[0];e&&this.readBackup(await e.text())},this.handleCancel=()=>{this.pending=null},this.handleConfirm=async e=>{const t=this.pending;if(this.pending=null,!t)return;const s=await ne(e.detail.password);if(s.ok)try{const e=He(),s=function(e,t){const s=new Map(e.map(e=>[e.serviceId,e])),n=[];let r=0;for(const o of t){const e=s.get(o.serviceId);!e||Date.parse(o.updated)>Date.parse(e.updated)?n.push(o):r++}return{write:n,keptNewer:r}}(await e.getStudentsByRelease(t.release),t.students);for(const t of s.write)await e.restoreStudentRecord(t);const n=s.write.length,r=s.keptNewer?` ${s.keptNewer} already had newer work in this browser and ${1===s.keptNewer?"was":"were"} left as they are.`:"";this.show(`Restored ${n} student${1===n?"":"s"}.${r}`,"ok"),n>0&&Fe(this,"qd:data-restored",{restored:n})}catch{this.show("The backup could not be restored. The browser data was not changed.","error")}else this.show(`${re(s)} Nothing was restored.`,"error")}}static{this.styles=$n}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.noticeTimer)}get release(){return U(F)?.release??null}show(e,t){this.notice={text:e,kind:t},window.clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>{this.notice=null},5e3)}readBackup(e){const t=this.release;if(!t)return void this.show("Log in as instructor again to restore a backup.","error");const s=Tn(e,t);s.ok?this.pending=s.backup:this.show(s.error,"error")}confirmMessage(e){const t=e.students.length;return`Restore ${t} student${1===t?"":"s"} from this backup${Number.isNaN(Date.parse(e.savedAt))?"":` saved ${new Date(e.savedAt).toLocaleString()}`}?<br><span style="font-size: 12px; color: var(--qd-color-text-muted, #555);">A student whose work in this browser is newer than the backup is left as it is.</span>`}render(){const e="error"===this.notice?.kind?"var(--qd-color-danger, #dc3545)":"var(--qd-color-success, #28a745)";return Qt`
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

      ${this.notice?Qt`<div
              role=${"error"===this.notice.kind?"alert":"status"}
              style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${e}; color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
            >
              ${this.notice.text}
            </div>`:""}
    `}};bs([gs({type:Array})],Bn.prototype,"students",void 0),bs([ms()],Bn.prototype,"pending",void 0),bs([ms()],Bn.prototype,"notice",void 0),bs([vs('input[type="file"]')],Bn.prototype,"fileInput",void 0),Bn=bs([us("qd-instructor-backup")],Bn);var Fn=class extends ls{constructor(...e){super(...e),this.showConfirmDialog=!1,this.confirmText="",this.password="",this.checking=!1,this.error="",this.success="",this.handleClearRequest=()=>{this.showConfirmDialog=!0,this.confirmText="",this.password="",this.error="",this.success=""},this.handleCancelClear=()=>{this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error=""},this.handleConfirmInput=e=>{const t=e.target;this.confirmText=t.value},this.handlePasswordInput=e=>{this.password=e.target.value,this.error=""},this.handleConfirmClear=async()=>{if("DELETE ALL DATA"!==this.confirmText)return void(this.error="Confirmation text does not match");this.checking=!0;const e=await ne(this.password);if(this.checking=!1,!e.ok)return this.error=re(e),void(this.password="");try{await He().clearAll(),function(){const e=[];for(let t=0;t<sessionStorage.length;t++){const s=sessionStorage.key(t);s&&(s.startsWith("qd/")||s.startsWith("qd:"))&&e.push(s)}for(const t of e)sessionStorage.removeItem(t);e.length}(),Fe(this,"qd:data-cleared",{}),this.success="All quiz data cleared successfully",this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error="",setTimeout(()=>{this.success=""},3e3)}catch{this.error="Failed to clear data"}}}static{this.styles=$n}render(){return Qt`
      <button
        @click=${this.handleClearRequest}
        class="danger outline-danger compact"
        title="Clear all student quiz data and progress"
      >
        Erase All Data
      </button>

      ${this.success?Qt`
              <div
                style="position: fixed; top: 20px; right: 20px; background: var(--qd-color-success, #28a745); color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
              >
                ${this.success}
              </div>
            `:""}
      ${this.renderConfirmDialog()}
    `}renderConfirmDialog(){const e="DELETE ALL DATA"===this.confirmText&&this.password.length>0&&!this.checking;return Qt`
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

          ${this.error?Qt`<div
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
    `}};async function jn(e){const t=w();if(!t)return{ok:!1,error:`Database name not configured. Add <span id="${p}">dbName</span> to page.`};try{const s=_e(t);return await s.init(),{ok:!0,updated:await s.updateStudent(e.release,e.serviceId,t=>function(e){const{pinSalt:t,pinIterations:s,pinKdf:n,...r}=e;return{...r,pinHash:"",pinResetAt:(new Date).toISOString()}}(t??e))}}catch(s){return console.error("PIN reset error:",s),{ok:!1,error:"Failed to reset PIN. Please try again."}}}bs([ms()],Fn.prototype,"showConfirmDialog",void 0),bs([ms()],Fn.prototype,"confirmText",void 0),bs([ms()],Fn.prototype,"password",void 0),bs([ms()],Fn.prototype,"checking",void 0),bs([ms()],Fn.prototype,"error",void 0),bs([ms()],Fn.prototype,"success",void 0),Fn=bs([us("qd-instructor-manage")],Fn);var Wn=class extends ls{constructor(...e){super(...e),this.students=[],this.actionLabel="Select",this.actionName="",this.searchText="",this.handleSearchInput=e=>{this.searchText=e.target.value}}static{this.styles=ct`
    ${Bs}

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
  `}get filteredStudents(){const e=this.searchText.toLowerCase().trim();return e?this.students.filter(t=>t.name.toLowerCase().includes(e)||t.serviceId.toLowerCase().includes(e)):this.students}emitSelect(e){this.dispatchEvent(new CustomEvent("select",{detail:e,bubbles:!0,composed:!0}))}render(){const e=this.filteredStudents;return Qt`
      <input
        type="text"
        class="search-input"
        placeholder="Search by name or ID..."
        aria-label="Search by name or service ID"
        .value=${this.searchText}
        @input=${this.handleSearchInput}
      />
      <div class="student-table-container">
        ${0===e.length?Qt`<div class="empty-message">
                ${this.searchText?"No matching students":"No students found"}
              </div>`:Qt`<table class="student-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Service ID</th>
                    <th>${this.actionLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  ${e.map(e=>Qt`<tr>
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
    `}};bs([gs({type:Array})],Wn.prototype,"students",void 0),bs([gs({type:String})],Wn.prototype,"actionLabel",void 0),bs([gs({type:String})],Wn.prototype,"actionName",void 0),bs([ms()],Wn.prototype,"searchText",void 0),Wn=bs([us("qd-student-table")],Wn);var Vn=class extends ls{constructor(...e){super(...e),this.students=[],this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage="",this.handleModalClose=()=>{this.confirmDialogOpen||(this.close(),this.dispatchEvent(new CustomEvent("close")))},this.handleResetClick=e=>{this.confirmingStudent=e,this.confirmDialogOpen=!0},this.handleConfirmReset=e=>{const t=this.confirmingStudent;t&&this.verifyThenReset(t,e.detail?.password??"")},this.handleCancelReset=()=>{this.confirmDialogOpen=!1,this.confirmingStudent=null}}static{this.styles=ct`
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
  `}set showModal(e){this.open=e}get showModal(){return this.open}close(){this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage=""}show(){this.open=!0}async verifyThenReset(e,t){const s=await ne(t);if(!s.ok)return this.confirmDialogOpen=!1,this.confirmingStudent=null,void(this.errorMessage=`${re(s)}. The PIN was not reset.`);await this.executeReset(e)}async executeReset(e){const t=await jn(e);if(this.confirmDialogOpen=!1,this.confirmingStudent=null,t.ok){if(t.updated){const s=this.students.findIndex(t=>t.serviceId===e.serviceId);s>=0&&(this.students[s]=t.updated,this.students=[...this.students])}this.errorMessage="",this.dispatchEvent(new CustomEvent("qd:pin-reset",{detail:{serviceId:e.serviceId,resetBy:"instructor",timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}else this.errorMessage=t.error??"Failed to reset PIN. Please try again."}render(){const e=this.confirmingStudent,t=e?`Reset PIN for <strong>${O(e.name)}</strong> (${O(e.serviceId)})?<br><span style="font-size: 11px; color: var(--qd-color-text-muted, #555);">They will need to create a new PIN on next login.</span>`:"";return Qt`
      <qd-modal
        .open=${this.open&&!this.confirmDialogOpen}
        @qd:modal-close=${this.handleModalClose}
      >
        <span slot="header">Reset Student PIN</span>

        ${this.open?Qt`
                <div class="pin-reset-content">
                  <qd-student-table
                    .students=${this.students}
                    actionLabel="Reset"
                    actionName="Reset PIN"
                    @select=${e=>this.handleResetClick(e.detail)}
                  ></qd-student-table>

                  ${this.errorMessage?Qt`<div
                          class="error-message"
                          role="alert"
                          style="color: var(--qd-color-danger-strong, #d32f2f); font-size: 12px; margin-top: 8px; padding: 8px; background: var(--qd-color-danger-tint, #ffebee); border-radius: 4px;"
                        >
                          ${this.errorMessage}
                        </div>`:""}
                </div>
              `:Jt}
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
    `}};bs([gs({type:Array})],Vn.prototype,"students",void 0),bs([gs({type:Boolean,reflect:!0})],Vn.prototype,"open",void 0),bs([ms()],Vn.prototype,"confirmingStudent",void 0),bs([ms()],Vn.prototype,"confirmDialogOpen",void 0),bs([ms()],Vn.prototype,"errorMessage",void 0),bs([gs({type:Boolean})],Vn.prototype,"showModal",null),Vn=bs([us("qd-pin-reset-dialog")],Vn);var Qn=class extends ls{constructor(...e){super(...e),this.unlocked=!1,this.showScores=!1,this.students=[],this.showStudentAnswers=!1,this.showPinReset=!1,this.helpOpen=!1,this.handleLoginEvent=e=>{const t=e.detail?.role;this.updateVisibility(),"instructor"===t&&(this.unlock(),this.refreshStudents(),this.takeFocusAfterLogin())},this.handleLogoutEvent=()=>{this.updateVisibility(),this.lock()},this.handleResetPins=async()=>{await this.refreshStudents(),this.showPinReset=!0},this.handleClosePinReset=()=>{this.showPinReset=!1},this.handlePinReset=()=>{this.dispatchEvent(new CustomEvent("qd:pin-reset",{bubbles:!0,composed:!0}))},this.handleUnlock=()=>{this.unlocked=!0,this.dispatchEvent(new CustomEvent("qd:instructor-unlock",{bubbles:!0,composed:!0}))},this.handleViewScores=async()=>{await this.refreshStudents(),this.showScores=!0},this.handleCloseScores=()=>{this.showScores=!1},this.handleDataCleared=()=>{this.dispatchEvent(new CustomEvent("qd:data-cleared",{bubbles:!0,composed:!0})),this.students=[]},this.handleDataRestored=()=>{this.refreshStudents()},this.handleLogout=()=>{const e=U(F);(new Hs).clearSession(),this.dispatchEvent(new CustomEvent("qd:logout",{detail:{serviceId:e?.serviceId||"unknown"},bubbles:!0,composed:!0}))},this.handleToggleStudentAnswers=async e=>{const t=e.target;this.showStudentAnswers=t.checked,this.showStudentAnswers&&0===this.students.length&&await this.refreshStudents();const s=this.showStudentAnswers?"qd:instructor-show-answers":"qd:instructor-hide-answers";this.dispatchEvent(new CustomEvent(s,{bubbles:!0,composed:!0})),sessionStorage.setItem(M,String(this.showStudentAnswers))},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}static{this.styles=[$n,ct`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `]}connectedCallback(){super.connectedCallback(),this.updateVisibility();const e=ae();e&&(this.unlock(),this.refreshStudents());const t=sessionStorage.getItem(M);null!==t&&(this.showStudentAnswers="true"===t,this.showStudentAnswers&&e&&(this.restoreAnswersTimer=setTimeout(()=>{this.restoreAnswersTimer=void 0,this.dispatchEvent(new CustomEvent("qd:instructor-show-answers",{bubbles:!0,composed:!0}))},100))),document.addEventListener("qd:login",this.handleLoginEvent),document.addEventListener("qd:logout",this.handleLogoutEvent)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this.restoreAnswersTimer),this.restoreAnswersTimer=void 0,document.removeEventListener("qd:login",this.handleLoginEvent),document.removeEventListener("qd:logout",this.handleLogoutEvent)}updateVisibility(){this.toggleAttribute("data-show",ae())}async takeFocusAfterLogin(){await this.updateComplete,await new Promise(e=>setTimeout(e,0)),this.isConnected&&qn()&&this.shadowRoot?.querySelector(".instructor-panel")?.focus()}setStudents(e){this.students=e}async refreshStudents(){const e=U(F);if(e)try{const t=He();this.students=await t.getStudentsByRelease(e.release)}catch(t){console.error("Failed to load students:",t),this.students=[]}}unlock(){this.unlocked=!0}lock(){this.unlocked=!1,this.showScores=!1,this.showPinReset=!1}render(){return this.unlocked?Qt`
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
          .title=${wn("instructor").title}
          .content=${wn("instructor").body}
          @qd:modal-close=${this.handleHelpClose}
        ></qd-help-popup>
      </div>
    `:Qt`
        <qd-instructor-unlock @qd:instructor-unlock=${this.handleUnlock}></qd-instructor-unlock>
      `}};bs([ms()],Qn.prototype,"unlocked",void 0),bs([ms()],Qn.prototype,"showScores",void 0),bs([ms()],Qn.prototype,"students",void 0),bs([ms()],Qn.prototype,"showStudentAnswers",void 0),bs([ms()],Qn.prototype,"showPinReset",void 0),bs([ms()],Qn.prototype,"helpOpen",void 0),Qn=bs([us("qd-instructor")],Qn);var Kn="Open this course in Chrome or Edge to answer these questions.";var Jn=".wh_top_menu_and_indexterms_link";function Yn(e={}){const t=e.statusPanelContainer||Jn;!function(e){const t=document.querySelector(e);if(!t)return r(`Login component not injected: container '${e}' not found`),null;const s=document.createElement("qd-login");t.appendChild(s),r("Login component injected")}(t),function(e){const t=document.querySelector(e);if(!t)return r(`Status component not injected: container '${e}' not found`),null;const s=document.createElement("qd-status");t.appendChild(s),r("Status component injected")}(t),function(e){const t=document.querySelector(e);if(!t)return r(`Instructor component not injected: container '${e}' not found`),null;const s=document.createElement("qd-instructor");t.appendChild(s),r("Instructor component injected")}(t),Xn(t)}var Gn="qd-panel-host",Zn="qd-panel-host-parent";function Xn(e){const t=document.querySelector(e);t&&(t.classList.add(Gn),t.parentElement?.classList.add(Zn))}var er={red:"qd-badge-red",amber:"qd-badge-amber",green:"qd-badge-green"},tr={unstarted:"red",incomplete:"amber",complete:"green"};function sr(e){Object.values(er).forEach(t=>{e.classList.remove(t)}),e.querySelector(`.${nr}`)?.remove(),e.querySelector(`.${rr}`)?.remove()}var nr="qd-badge-state",rr="qd-badge-sep",or={unstarted:"Not started",incomplete:"In progress",complete:"Complete"};function ir(e){var t,s;!function(e,t){sr(e);const s=er[tr[t]];e.classList.add(s);const n=document.createElement("span");n.className=rr,n.textContent=", ";const r=document.createElement("span");r.className=nr,r.textContent=or[t],e.append(n,r)}(e,(t=e.getAttribute("data-page-id"),s=U(j),t&&s?.pages?s.pages[t]?.state??"unstarted":"unstarted"))}function ar(){const e=document.querySelectorAll(".quizPageBtn"),t=U(j),s=ae();if(!t||s)return e.forEach(e=>{sr(e)}),void r(s?`Removed badge styling from ${e.length} page links (instructor mode)`:`Removed badge styling from ${e.length} page links (no session)`);e.forEach(e=>{ir(e)}),r(`Updated ${e.length} page badges`)}function dr(e){const{pageId:t}=e.detail,s=document.querySelector(`[data-page-id="${t}"]`);s&&s.classList.contains("quizPageBtn")&&(ir(s),r(`Updated badge for page ${t}`))}function cr(){r("Cache rebuilt, refreshing all badges"),ar()}function lr(){r("Logout detected, removing all badge styling");const e=document.querySelectorAll(".quizPageBtn");e.forEach(e=>{sr(e)}),r(`Removed badge styling from ${e.length} page links`)}var ur={initialized:!1};async function hr(e={}){if(ur.initialized)return void i("Bootstrap already initialized, skipping");if(r("Bootstrapping Sonar Quiz System..."),function(){if(document.getElementById("qd-global-styles"))return;const e=document.createElement("style");e.id="qd-global-styles",e.textContent="\n    /* Sonar Quiz System - Global Styles */\n    .qd-hidden {\n      display: none !important;\n    }\n\n    /* Quiz table interactive mode styles */\n    .qd-quiz-interactive .qd-quiz-input {\n      width: 100%;\n      padding: 0.5rem;\n      font-size: inherit;\n      border: 1px solid var(--qd-color-border, #ccc);\n      border-radius: 4px;\n    }\n\n    /*\n     * A visible focus ring on every answer control: the WebHelp page CSS\n     * removes the browser's own from text inputs, which left the numeric\n     * answer box with no focus indicator at all (audit F3, WCAG 2.4.7)\n     */\n    .qd-quiz-interactive .qd-quiz-input:focus-visible,\n    .qd-analysis-interactive .qd-editable:focus-visible {\n      outline: 2px solid var(--qd-color-primary, #0066cc);\n      outline-offset: 2px;\n    }\n\n    /* Ensure select elements inherit font properly */\n    .qd-quiz-interactive select.qd-quiz-input {\n      font-family: inherit;\n      font-size: inherit;\n    }\n\n    /* Visually hidden text that screen readers still announce (SRD 013 A11Y-02) */\n    .qd-sr-only {\n      position: absolute !important;\n      width: 1px;\n      height: 1px;\n      padding: 0;\n      margin: -1px;\n      overflow: hidden;\n      clip: rect(0, 0, 0, 0);\n      white-space: nowrap;\n      border: 0;\n    }\n\n    /* Validation styling for answer cells */\n    .qd-quiz-interactive .qd-answer-correct {\n      background-color: var(--qd-color-success-tint, #d4edda) !important;\n      border-color: var(--qd-color-success, #28a745) !important;\n    }\n\n    .qd-quiz-interactive .qd-answer-incorrect {\n      background-color: var(--qd-color-danger-tint, #f8d7da) !important;\n      border-color: var(--qd-color-danger, #dc3545) !important;\n    }\n\n    /* Non-colour correctness cue: a mark plus hidden text (SRD 013 A11Y-02) */\n    .qd-answer-feedback {\n      display: inline-block;\n      margin-top: 4px;\n      font-size: 0.9em;\n      font-weight: 600;\n    }\n\n    /* #1a6b2d is 5.3:1 on the success tint (#1e7b34 was 4.3:1; issue #124) */\n    .qd-answer-correct .qd-answer-feedback {\n      color: var(--qd-color-success-strong, #1a6b2d);\n    }\n\n    .qd-answer-incorrect .qd-answer-feedback {\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Invalid numeric input message (SRD 013 UX-03) */\n    .qd-input-error {\n      display: block;\n      margin-top: 4px;\n      font-size: 0.85em;\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    .qd-quiz-interactive .qd-quiz-input[aria-invalid='true'] {\n      border-color: var(--qd-color-danger-strong, #b02a37);\n      outline-color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Prompt shown above quiz tables while nobody is logged in (SRD 013 UX-05) */\n    .qd-login-notice {\n      margin: 0 0 8px;\n      padding: 6px 10px;\n      border-left: 3px solid var(--qd-color-primary, #1d6fb8);\n      background: var(--qd-color-primary-tint, #e8f1fb);\n      color: var(--qd-color-primary-strong, #0b4f8a);\n      font-size: 0.9em;\n    }\n\n    /* In place of the login panel, in a browser that cannot run the course */\n    .qd-browser-notice {\n      margin: 0;\n      padding: 10px 12px;\n      border: 2px solid var(--qd-color-danger, #d32f2f);\n      background: var(--qd-color-danger-tint, #ffebee);\n      color: var(--qd-color-text, #333);\n      font-size: 1rem;\n      font-weight: 600;\n    }\n\n    /*\n     * Narrow screens: give the header's panel container its own full-width row\n     * so the login and status panels stay on screen (SRD 013 UX-06)\n     */\n    /* !important: Oxygen's c-no-wrap and Bootstrap's navbar-collapse rules\n       outrank a single class; these only touch elements we marked */\n    @media (max-width: 1000px) {\n      .qd-panel-host-parent {\n        flex-wrap: wrap !important;\n      }\n\n      .qd-panel-host-parent > .qd-panel-host {\n        flex: 1 1 100% !important;\n        max-width: 100% !important;\n        justify-content: flex-end;\n      }\n\n      .qd-panel-host qd-login,\n      .qd-panel-host qd-status,\n      .qd-panel-host qd-instructor {\n        max-width: 100%;\n      }\n    }\n\n    /* Home page badge styles (R/A/G indicators) */\n    .qd-badge-red {\n      border-left: 4px solid var(--qd-color-danger, #d32f2f) !important;\n      background-color: var(--qd-color-danger-tint, #ffebee) !important;\n    }\n\n    .qd-badge-amber {\n      border-left: 4px solid var(--qd-color-warning, #ff9800) !important;\n      background-color: var(--qd-color-warning-tint, #fff3e0) !important;\n    }\n\n    .qd-badge-green {\n      border-left: 4px solid var(--qd-color-success, #4caf50) !important;\n      background-color: var(--qd-color-success-tint, #e8f5e9) !important;\n    }\n\n    /* The page state in words, beside the colour (audit F5). The border is\n       currentColor, so it stays visible in Windows High Contrast. */\n    .qd-badge-state {\n      display: inline-block;\n      margin-left: 0.6em;\n      padding: 0.1em 0.5em;\n      border: 1px solid currentColor;\n      border-radius: 1em;\n      font-size: 0.55em;\n      font-weight: 600;\n      vertical-align: middle;\n      white-space: nowrap;\n    }\n\n    /* A comma for screen readers only, so the title and state are not run together */\n    .qd-badge-sep {\n      position: absolute;\n      width: 1px;\n      height: 1px;\n      overflow: hidden;\n      clip: rect(0 0 0 0);\n      white-space: nowrap;\n    }\n\n    /* Instructor-mode student answers/entries are now rendered by the\n       Shadow-DOM <qd-student-answers> / <qd-student-entries> components, which\n       own their styles. No global rules are needed here. */\n  ",document.head.appendChild(e),r("Global styles injected")}(),function(e=navigator.userAgent,t=window.location.protocol){return"file:"===t&&/\bFirefox\//.test(e)}())return void function(e){i("Unsupported browser: showing a message instead of the login"),function(e=Jn){const t=document.createElement("p");t.className="qd-browser-notice",t.setAttribute("role","alert"),t.textContent="This course does not work in Firefox, which would lose your login and answers between pages. Open this course in Chrome or Edge.";const s=document.querySelector(e);s?(s.appendChild(t),Xn(e)):document.body.prepend(t)}(e.statusPanelContainer),pr("table.qd-quiz","quiz",e=>$s(e,{interactive:!1})),pr("table.qd-analysis","analysis",e=>_s(e,{interactive:!1})),document.querySelectorAll(".qd-login-notice").forEach(e=>{e.textContent=Kn}),ur.initialized=!0}(e);if(!e.dbName){const e="FATAL: dbName not provided in bootstrap config. Processing stopped.";throw console.error(e),new Error(e)}await He(e.dbName).init(),await async function(){te=!1;const e=sessionStorage.getItem(W);if(null===e)return!1;if(await ee(e))return te=!0,!0;sessionStorage.removeItem(W);try{"INSTRUCTOR"===JSON.parse(sessionStorage.getItem(F)??"null")?.serviceId&&sessionStorage.removeItem(F)}catch{}return!1}();const t=new Us;t.initialize(),ur.eventCoordinator=t;const s=new js;s.initialize(),ur.sessionCoordinator=s,Yn({statusPanelContainer:e.statusPanelContainer,dbName:e.dbName}),!1!==e.autoEnhanceQuizTables&&pr("table.qd-quiz","quiz",e=>$s(e,{interactive:!1})),!1!==e.autoEnhanceAnalysisTables&&pr("table.qd-analysis","analysis",e=>_s(e,{interactive:!1})),!1!==e.autoEnhanceHomeBadges&&function(){const e=document.querySelectorAll(".quizPageBtn");if(0===e.length)return void r("No .quizPageBtn links found, skipping badge enhancement");r(`Enhancing home page badges for ${e.length} link(s)...`);try{document.querySelectorAll(".quizPageBtn").forEach(e=>{const t=function(e){const t=e.getAttribute("href");return t&&t.substring(t.lastIndexOf("/")+1).replace(/\.html?$/i,"")||null}(e);t?(e.setAttribute("data-page-id",t),r(`Set data-page-id="${t}" for link: ${e.textContent?.trim()}`)):r(`Failed to extract pageId from href: ${e.getAttribute("href")}`)}),ar(),document.addEventListener("qd:state-changed",dr),document.addEventListener("qd:cache-rebuild",cr),document.addEventListener("qd:logout",lr),r("Home page badges enhanced with event listeners"),r("Home page badges enhanced")}catch(t){i(`Failed to enhance home badges: ${t.message}`)}}(),await async function(){if(ae())return r("Instructor session detected, revealing answers in non-interactive tables"),void gr();const e=U(F);if(!e)return void r("No existing session, tables remain in non-interactive mode");r(`Existing session detected for ${e.serviceId}, upgrading tables to interactive mode`);const t=He();let s=U(j);if(!s){r("Cache not found, rebuilding from IndexedDB...");try{const n=await t.loadStudentRecord(e);s=t.buildCache(n),H(j,s),r(`Cache rebuilt from IndexedDB: ${s.totals.total} total questions`)}catch{i("Failed to rebuild cache from IndexedDB, using empty cache"),s={totals:{total:0,answered:0,correct:0},pages:{}},H(j,s)}}const n=Os();if(!n)return void r("No pageId found, skipping table upgrade");const o=document.querySelectorAll("table.qd-quiz");o.length>0&&(r(`Upgrading ${o.length} quiz table(s) to interactive mode...`),o.forEach(e=>{$s(e,{interactive:!0,pageId:n})}));const a=document.querySelectorAll("table.qd-analysis");a.length>0&&(r(`Upgrading ${a.length} analysis table(s) to interactive mode...`),a.forEach(e=>{_s(e,{interactive:!0,pageId:n})}))}(),document.addEventListener("qd:login",e=>{"instructor"===e.detail?.role&&(r("Instructor login event received, revealing quiz answers"),gr())}),ur.initialized=!0,r("Bootstrap complete")}function pr(e,t,s){const n=document.querySelectorAll(e);if(0===n.length)return void r(`No ${t} tables found to enhance`);r(`Enhancing ${n.length} ${t} table(s) in non-interactive mode...`);let o=0;for(const r of Array.from(n))try{s(r),o++}catch(a){i(`Failed to enhance ${t} table: ${a.message}`)}r(`Enhanced ${o} of ${n.length} ${t} table(s) (non-interactive)`)}function gr(){const e=Os(),t=document.querySelectorAll("table.qd-quiz");0!==t.length?(t.forEach(t=>{const s=Ss(t);s&&(s.pageId=e,Ds(t,s,{addInstructorClass:!0}))}),r(`Revealed answers for instructor on ${t.length} quiz table(s)`)):r("No quiz tables found to reveal answers for")}if("undefined"!=typeof window){const e=()=>{r("Auto-initializing Sonar Quiz System");const e=b();hr({dbName:e.dbName,statusPanelContainer:e.statusPanelContainer,autoEnhanceQuizTables:!0,autoEnhanceAnalysisTables:!0,autoEnhanceHomeBadges:!0}).catch(e=>{console.error("[FATAL] Bootstrap failed:",e)})};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",()=>{e()}):e()}return e.BUILD_ID="9d003ba8",e.VERSION="0.2.0",e.setDebugMode=function(e){t=e},e}({});
//# sourceMappingURL=sonar-quiz.iife.js.map