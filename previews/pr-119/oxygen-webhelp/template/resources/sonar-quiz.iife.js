var SonarQuiz=function(t){"use strict";let r=!1;function n(t){if(t.length<2)return"**";if(2===t.length)return t;return t.slice(0,2)+"*".repeat(t.length-2)}function o(t){if(null===t||"object"!=typeof t)return t;const r={};for(const[s,a]of Object.entries(t))"name"!==s&&"passwordHash"!==s&&(r[s]="serviceId"!==s||"string"!=typeof a?"object"!=typeof a||null===a?a:o(a):n(a));return r}function s(t,n){r&&(void 0!==n?console.log(`[INFO] ${t}`,o(n)):console.log(`[INFO] ${t}`))}function a(t,n){if(n instanceof Error){const o={name:n.name,message:n.message};r&&n.stack&&(o.stack=n.stack),console.error(`[ERROR] ${t}`,o)}else void 0!==n?console.error(`[ERROR] ${t}`,o(n)):console.error(`[ERROR] ${t}`)}function d(t,r){void 0!==r?console.warn(`[WARN] ${t}`,o(r)):console.warn(`[WARN] ${t}`)}const c=".wh_top_menu_and_indexterms_link",l=".wh_publication_title .title",u="",p="qd-status-container",h="qd-title-selector",g="qd-instructor-hash",m="qd-db-name",f="qd-answer-key",b="qd-question-total";function v(){const t=document.getElementById(b)?.textContent?.trim()??"";if(!/^\d+$/.test(t))return;const r=Number(t);return r>0?r:void 0}function y(t,r){const n=document.querySelector(`#${t}`);if(!n)return r;const o=n.textContent?.trim()||"";return""===o?(d(`Config element #${t} found but empty, using default: "${r}"`),r):(s(`Config read from #${t}: "${o}"`),o)}function w(){s("Reading configuration from DOM...");const t=function(t){const r=document.querySelector(`#${t}`);if(!r){const r=`FATAL: Required config element #${t} not found in DOM. Processing stopped.`;throw console.error(r),new Error(r)}const n=r.textContent?.trim()||"";if(""===n){const r=`FATAL: Required config element #${t} is empty. Processing stopped.`;throw console.error(r),new Error(r)}return s(`Required config read from #${t}: "${n}"`),n}(m),r={statusPanelContainer:y(p,c),titleSelector:y(h,l),instructorHash:y(g,u),dbName:t};return s("Configuration loaded:",r),r}function x(){const t=document.querySelector(`#${m}`);return t?.textContent?.trim()||""}function q(){const t=document.querySelector(y(h,l));return t?.textContent?.trim()||""}const S="0123456789-+.",$="qd1:";function E(t){return t.trim().startsWith($)}function C(t){return/^[A-Z]{13}$/.test(t)&&13===new Set(t).size}function A(){return document.getElementById(f)?.textContent?.trim()??""}class AnswerDecodeError extends Error{}function O(t,r){const n=t.trim();if(!n.startsWith($))return n;if(!C(r))throw new AnswerDecodeError("Encoded quiz answer found but #qd-answer-key is missing or invalid");let o="";for(const s of n.slice(4)){const t=r.indexOf(s);if(t<0)throw new AnswerDecodeError(`Encoded quiz answer contains "${s}", which the key does not map`);o+=S[t]}return o}function T(t,r=""){const n=[],o=[];if(!t.classList.contains("qd-quiz"))return n.push('Table must have class "qd-quiz"'),{element:t,questions:o,errors:n};const s=Array.from(t.querySelectorAll("tbody tr"));return 0===s.length?(n.push("Quiz table has no data rows"),{element:t,questions:o,errors:n}):(s.forEach((t,s)=>{const a=Array.from(t.querySelectorAll("td"));if(3!==a.length)return void n.push(`Row ${s+1} has ${a.length} columns, expected 3 (Question | Answer | Detail)`);const d=a[0],c=a[1],l=a[2];if(!d||!c||!l)return;const u=d.textContent?.trim()||"";if(!u)return void n.push(`Row ${s+1} has empty question text`);let p;try{p=O(c.textContent??"",r)}catch(m){return void n.push(`Row ${s+1}: ${m.message}`)}if(!p)return void n.push(`Row ${s+1} has empty answer`);const h=l.querySelector("ol");if(h){const t=(g=h,Array.from(g.querySelectorAll("li")).map(t=>t.textContent?.trim()||"").filter(t=>t.length>0));if(0===t.length)return void n.push(`Row ${s+1} MCQ has no options in <ol>`);o.push({text:u,kind:"mcq",correctAnswer:p,options:t})}else{let t;try{t=O(l.textContent??"",r)}catch(m){return void n.push(`Row ${s+1}: ${m.message}`)}const a=parseFloat(t);if(isNaN(a))return void n.push(`Row ${s+1} appears to be numeric but has invalid tolerance: "${t}"`);o.push({text:u,kind:"numeric",correctAnswer:p,tolerance:a})}var g}),{element:t,questions:o,errors:n.length>0?n:void 0})}function P(t,r){if(!r||""===r.trim())return!1;const n=r.trim();if("mcq"===t.kind)return n===t.correctAnswer;{const r=parseFloat(n),o=parseFloat(t.correctAnswer);if(isNaN(r)||isNaN(o))return!1;const s=t.tolerance??0;return Math.abs(r-o)<=s}}function D(t,r){const n=r.answers.length,o=r.answers.filter(t=>""!==t.answer.trim()).length,s=r.answers.filter(t=>t.success).length;return{state:r.state,total:n,answered:o,correct:s,last:r.lastAttempted,answers:r.answers,analysis:r.analysis}}class Debouncer{constructor(){this.timers=new Map}debounce(t,r,n=200){const o=this.timers.get(t);void 0!==o&&clearTimeout(o);const s=setTimeout(()=>{this.timers.delete(t),r()},n);this.timers.set(t,s)}cancel(t){const r=this.timers.get(t);return void 0!==r&&(clearTimeout(r),this.timers.delete(t),!0)}cancelAll(){let t=0;for(const r of this.timers.values())clearTimeout(r),t++;return this.timers.clear(),t}isPending(t){return this.timers.has(t)}getPendingCount(){return this.timers.size}}function _(t){const r=t.querySelector("tbody");return r?Array.from(r.querySelectorAll("tr")):[]}function j(t){return Array.from(t.cells)}function U(t){return t&&t.textContent?.trim()||""}function B(t,r,n){return document.createElement(t)}function F(t,...r){t.classList.add(...r)}function V(t,...r){t.classList.remove(...r)}function Q(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const K="qd/instructor/showAnswers";function W(t){try{const r=sessionStorage.getItem(t);return r?JSON.parse(r):null}catch(r){return d(`Failed to parse JSON from sessionStorage key: ${t}`,r),null}}function J(t,r){try{const n=JSON.stringify(r);return sessionStorage.setItem(t,n),!0}catch(n){return d(`Failed to store JSON in sessionStorage key: ${t}`,n),!1}}function Y(){const t=[];for(let r=0;r<sessionStorage.length;r++){const n=sessionStorage.key(r);n&&(n.startsWith("qd/")||n.startsWith("qd:"))&&t.push(n)}for(const r of t)sessionStorage.removeItem(r);return t.length}const X=6e5,Z={SESSION:"qd/session",CACHE:"qd/state",INSTRUCTOR:"qd/instructor",PIN_ATTEMPTS:"qd:pin-attempts",SESSION_EXPIRED:"qd:session-expired"},G=3,ee=3e4,te=6e5,re=16;class RateLimiter{constructor(t=0){this.freeFailures=t,this.failureCount=0,this.lockoutUntil=null}attempt(){return!(this.lockoutUntil&&Date.now()<this.lockoutUntil)&&(this.lockoutUntil&&Date.now()>=this.lockoutUntil&&(this.lockoutUntil=null),!0)}recordFailure(){if(this.failureCount++,this.failureCount<=this.freeFailures)return;const t=[2e3,4e3,8e3,16e3,3e4],r=t[Math.min(this.failureCount-this.freeFailures-1,t.length-1)]??3e4;this.lockoutUntil=Date.now()+r}reset(){this.failureCount=0,this.lockoutUntil=null}getRemainingSeconds(){if(!this.lockoutUntil)return 0;const t=Math.max(0,this.lockoutUntil-Date.now());return Math.ceil(t/1e3)}isLockedOut(){return null!==this.lockoutUntil&&Date.now()<this.lockoutUntil}}function ne(){const t=document.getElementById(g);return t?.textContent?.trim()||""}async function oe(t){const r=ne().toLowerCase();if(!r)return!1;const n=await async function(t){const r=(new TextEncoder).encode(t),n=await crypto.subtle.digest("SHA-256",r);return Array.from(new Uint8Array(n)).map(t=>t.toString(16).padStart(2,"0")).join("")}(t);return async function(t,r){if(t.length!==r.length)return!1;if(0===t.length)return!0;const n=new TextEncoder,o=n.encode(t),s=n.encode(r);try{const t=await crypto.subtle.importKey("raw",o,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),r=await crypto.subtle.sign("HMAC",t,s),n=await crypto.subtle.importKey("raw",s,{name:"HMAC",hash:"SHA-256"},!1,["sign"]),a=await crypto.subtle.sign("HMAC",n,o);if(r.byteLength!==a.byteLength)return!1;const d=new Uint8Array(r),c=new Uint8Array(a);let l=0;for(let o=0;o<d.length;o++)l|=(d[o]??0)^(c[o]??0);return 0===l}catch(a){return console.error("Constant-time comparison failed:",a),!1}}(64===r.length?n:n.substring(0,12),r)}let se=!1;const ie=new RateLimiter(G-1);async function ae(t){return ie.attempt()?await oe(t)?(ie.reset(),{ok:!0}):(ie.recordFailure(),{ok:!1,reason:"incorrect"}):{ok:!1,reason:"locked",retryInSeconds:ie.getRemainingSeconds()}}function de(t){return"locked"===t.reason?`Too many attempts. Try again in ${t.retryInSeconds}s`:"Incorrect instructor password"}async function ce(t){return!!(await oe(t))&&(sessionStorage.setItem(Z.INSTRUCTOR,t),se=!0,!0)}function le(){return null!==W(Z.SESSION)}function ue(){return se&&null!==sessionStorage.getItem(Z.INSTRUCTOR)}const pe=new WeakMap;function he(t){const r=t.querySelectorAll("thead th, thead td");r[1]&&F(r[1],"qd-hidden");t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td");r[1]&&(F(r[1],"qd-hidden"),r[1].textContent="")})}function ge(t){const r=t.querySelectorAll("thead th, thead td");r[2]&&F(r[2],"qd-hidden");t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td")[2];r&&(F(r,"qd-hidden"),pe.has(r)||pe.set(r,r.innerHTML),r.textContent="")})}const me=new WeakMap;const fe=new WeakMap;function be(t,r){let n=fe.get(t);if(!r)return void n?.remove();n||(n=document.createElement("p"),n.className="qd-login-notice",n.setAttribute("role","note"),n.textContent="Log in at the top of the page to answer these questions.",fe.set(t,n));const o=!0===t.parentElement?.classList.contains("simpletable-container")?t.parentElement:t;n.isConnected||o.parentNode?.insertBefore(n,o)}function ve(t,r){const n=function(t,r){if("mcq"===t.kind){const n=(t.options||[]).map((t,r)=>({value:String(r+1),text:`${r+1}. ${t}`}));return{type:"select",className:"qd-quiz-input",placeholder:"Select an answer...",value:r?.answer||"",options:n}}return{type:"text",className:"qd-quiz-input",placeholder:"Enter value",value:r?.answer||""}}(t,r);if("select"===n.type){const t=B("select");t.className=n.className;const r=B("option");return r.value="",r.textContent=n.placeholder,r.disabled=!0,t.appendChild(r),n.options&&n.options.forEach(r=>{const n=B("option");n.value=r.value,n.textContent=r.text,t.appendChild(n)}),t.value=n.value,t}const o=B("input");return o.type=n.type,o.className=n.className,o.placeholder=n.placeholder,o.value=n.value,o}function ye(t,r){return`qd/${t}/u${r}`}class StorageError extends Error{constructor(t,r,n){super(t),this.operation=r,this.cause=n,this.name="StorageError",n?a(`Storage error in ${r}: ${t}`,n):a(`Storage error in ${r}: ${t}`)}}class StorageNotInitializedError extends StorageError{constructor(t){super("Storage adapter not initialized. Call init() first.",t),this.name="StorageNotInitializedError"}}class StorageQuotaError extends StorageError{constructor(t){super("Storage quota exceeded. Please clear old data or free up space.",t),this.name="StorageQuotaError"}}class StorageFormatError extends StorageError{constructor(t,r,n,o){super(t,"formatCheck"),this.name="StorageFormatError",this.expected=r,this.found=n,this.storageKey=o}}const we="students",xe="auditLog",qe=["by-release","by-service-id"],Se="backups";function $e(t){return new Promise((r,n)=>{let o,s=!1;const c=()=>{o&&(clearTimeout(o),o=void 0)};o=window.setTimeout(()=>{if(s)return;s=!0,d("IndexedDB open timed out after 5000ms - attempting recovery");const o=indexedDB.deleteDatabase(t);o.onsuccess=()=>{$e(t).then(r).catch(n)},o.onerror=()=>{n(new StorageError(`Database "${t}" appears corrupted. Please clear site data in browser settings.`,"init"))},o.onblocked=()=>{n(new StorageError("Cannot recover database - close all other tabs with this site and reload.","init"))}},5e3);const l=indexedDB.open(t,5);l.onerror=()=>{s||(s=!0,c(),a(`IndexedDB open error: ${l.error?.message||"unknown"}`),n(new StorageError("Failed to open database","init",l.error)))},l.onblocked=()=>{d("IndexedDB open blocked - close other tabs with this database")},l.onsuccess=()=>{if(s)return;s=!0,c();const o=l.result;if(function(t){return!t.objectStoreNames.contains(we)||!t.objectStoreNames.contains(xe)}(o)){d(`Database corrupted (missing stores). Found: [${Array.from(o.objectStoreNames).join(", ")}]`),o.close();const s=indexedDB.deleteDatabase(t);return s.onsuccess=()=>{$e(t).then(r).catch(n)},void(s.onerror=()=>{n(new StorageError("Failed to delete corrupted database","init",s.error))})}r(o)},l.onupgradeneeded=t=>{!function(t){const r=t.target.result,n=t.target.transaction;n&&(n.onerror=()=>{a(`Upgrade transaction error: ${n.error?.message||"unknown"}`)},n.onabort=()=>{a(`Upgrade transaction aborted: ${n.error?.message||"unknown"}`)});try{if(r.objectStoreNames.contains(we)){if(n){const t=n.objectStore(we);for(const r of qe)t.indexNames.contains(r)&&t.deleteIndex(r)}}else r.createObjectStore(we,{keyPath:null});if(r.objectStoreNames.contains(Se)&&r.deleteObjectStore(Se),!r.objectStoreNames.contains(xe)){const t=r.createObjectStore(xe,{keyPath:"eventId"});t.createIndex("by-service-id","serviceId",{unique:!1}),t.createIndex("by-reset-at","resetAt",{unique:!1})}}catch(o){throw a("Error during database upgrade",o),o}}(t)}})}function Ee(t,r){return new Promise((n,o)=>{t.onsuccess=()=>n(t.result),t.onerror=()=>o(Ce(t.error,r))})}function ke(t,r,n,o,s){return new Promise((a,d)=>{let c;try{const a=t.transaction(r,n),l=a.objectStore(r);c=o(l),a.onerror=()=>d(Ce(a.error,s))}catch(l){return void d(new StorageError(`Failed during ${s}`,s,l))}c.onsuccess=()=>a(c.result),c.onerror=()=>d(Ce(c.error,s))})}function Ce(t,r){return"QuotaExceededError"===t?.name?new StorageQuotaError(r):new StorageError(`Failed during ${r}`,r,t)}const Ie="OBF:";function Ae(t){return t?t.split("").map(t=>t.charCodeAt(0).toString()).join(""):""}function Oe(t){return(new TextEncoder).encode(t)}function Te(t,r){if(0===r.length)return t;const n=new Uint8Array(t.length);for(let o=0;o<t.length;o++){const s=t[o],a=r[o%r.length];void 0!==s&&void 0!==a&&(n[o]=s^a)}return n}function Pe(t,r){const n=function(t){let r="";for(let n=0;n<t.length;n++){const o=t[n];void 0!==o&&(r+=String.fromCharCode(o))}return btoa(r)}(Te(Oe(JSON.stringify(t)),Oe(r||"default")));return`${Ie}${n}`}function Ne(t,r){const n=t.slice(4);if(!n)throw new Error("Empty obfuscated payload");let o;try{o=function(t){const r=atob(t),n=new Uint8Array(r.length);for(let o=0;o<r.length;o++)n[o]=r.charCodeAt(o);return n}(n)}catch{throw new Error("Invalid base64 in obfuscated data")}const s=Te(o,Oe(r||"default"));let a;try{d=s,a=(new TextDecoder).decode(d)}catch{throw new Error("Failed to decode UTF-8 data - possibly corrupted")}var d;try{return JSON.parse(a)}catch{throw new Error("Failed to parse JSON - data may be corrupted or tampered")}}function Le(t){return"string"==typeof t&&t.startsWith(Ie)}const De="qs1:",Re="QJXWDKRMVZHTB";function _e(t){if(""===t||t.startsWith(De))return t;let r="";for(const n of t){const o=S.indexOf(n);if(o<0)return t;r+=Re[o]}return De+r}function ze(t){if(!t.startsWith(De))return t;let r="";for(const n of t.slice(4)){const o=Re.indexOf(n);if(o<0)return t;r+=S[o]}return r}function Me(t,r){const n={};for(const[o,s]of Object.entries(t.pages??{}))n[o]=Array.isArray(s.answers)?{...s,answers:s.answers.map(t=>"string"==typeof t.answer?{...t,answer:r(t.answer)}:t)}:s;return{...t,pages:n}}function je(t){return Me(t,ze)}function Ue(t){const r=function(t){return Me(t,_e)}(t);return r}class IndexedDBStorageAdapter{constructor(t){if(this.db=null,this.initPromise=null,!t)throw new Error("FATAL: dbName is required for IndexedDBStorageAdapter");this.dbName=t}async init(){return this.initPromise?this.initPromise:this.db?Promise.resolve():(this.initPromise=$e(this.dbName).then(t=>{this.db=t}).finally(()=>{this.initPromise=null}),this.initPromise)}ensureInitialized(){if(!this.db)throw new StorageNotInitializedError("ensureInitialized");return this.db}async getStudent(t,r){const n=this.ensureInitialized(),o=ye(t,r),s=await ke(n,we,"readonly",t=>t.get(o),"getStudent");return null==s?null:function(t,r,n){if(Le(t))throw new StorageFormatError("Obfuscated data found with ENCRYPT_STORAGE disabled. Run migration to decrypt or re-enable encryption.","plain","obfuscated",n);return je(t)}(s,0,o)}async saveStudent(t){const r=this.ensureInitialized(),n=ye(t.release,t.serviceId),o=Ue(t);await ke(r,we,"readwrite",t=>t.put(o,n),"saveStudent")}async getStudentsByRelease(t){const r=this.ensureInitialized();return new Promise((n,o)=>{const s=r.transaction(we,"readonly").objectStore(we).openCursor(),a=[];s.onsuccess=()=>{const r=s.result;if(r){const n=null===(o=r.value)||"object"!=typeof o||Le(o)?null:je(o);n&&n.release===t&&a.push(n),r.continue()}else n(a);var o},s.onerror=()=>{o(new StorageError("Failed during getStudentsByRelease","getStudentsByRelease",s.error))}})}async clearAll(){const t=this.ensureInitialized().transaction([we,xe],"readwrite");await Promise.all([Ee(t.objectStore(we).clear(),"clearAll"),Ee(t.objectStore(xe).clear(),"clearAll")])}async saveAuditEvent(t){const r=this.ensureInitialized();await async function(t,r){await ke(t,xe,"readwrite",t=>t.add(r),"saveAuditEvent")}(r,t)}close(){this.db&&(this.db.close(),this.db=null,this.initPromise=null)}}let He=null,Be=null;function Fe(t){if(!t)throw new Error("FATAL: dbName is required for getStorageAdapter()");return He&&Be!==t&&(He.close(),He=null),He||(He=new IndexedDBStorageAdapter(t),Be=t),He}function Ve(t,r){return 0===r||function(t){return 0===t.length}(t)?"unstarted":function(t,r){if(t.length!==r)return!1;return t.every(t=>!0===t.success)}(t,r)?"complete":"incomplete"}function Qe(t){return t?Object.values(t.cells).filter(t=>""!==t.trim()).length:0}function Ke(t){const r=t.totalQuestions??0,n=t.answers.filter(t=>""!==t.answer.trim()),o=Qe(t.analysis);if(0===n.length&&0===o)return"unstarted";const s=0===r||"complete"===Ve(t.answers,r),a=!t.analysis||void 0!==t.analysis.totalCells&&o>=t.analysis.totalCells;return s&&a?"complete":"incomplete"}function We(t){return{schema:1,docId:t.release,release:t.release,serviceId:t.serviceId,name:t.name,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{}}}class StorageService{constructor(t){if(!t)throw new Error("FATAL: dbName is required for StorageService");this.dbName=t,this.adapter=Fe(t)}async init(){try{await this.adapter.init(),s(`Storage service initialized (IndexedDB "${this.dbName}" ready)`)}catch(t){throw a("Failed to initialize storage service",t),t}}async loadStudentRecord(t){try{const r=await this.adapter.getStudent(t.release,t.serviceId);if(r)return s(`Loaded student record for ${t.serviceId} from IndexedDB`),r;const n=We(t);return s(`Created new student record for ${t.serviceId}`),n}catch(r){return d(`IndexedDB error, creating new record: ${r.message}`),We(t)}}async saveStudentRecord(t){try{t.updated=(new Date).toISOString();const r=function(t){let r=0,n=0;for(const o in t){const s=t[o];if(s&&s.answers&&Array.isArray(s.answers)){const t=s.answers.filter(t=>""!==t.answer.trim());r+=t.length,n+=t.filter(t=>t.success).length}}return{attempted:r,correct:n}}(t.pages);t.attempted=r.attempted,t.correct=r.correct,await this.adapter.saveStudent(t),s(`Saved student record for ${t.serviceId} to IndexedDB`)}catch(r){throw a("Failed to save student record",r),r}}async restoreStudentRecord(t){try{await this.adapter.saveStudent(t),s(`Restored student record for ${t.serviceId} from a backup`)}catch(r){throw a("Failed to restore student record",r),r}}updateRecordWithAnswer(t,r,n,o,s,a={}){const d=t.pages[r]||{answers:[],state:"unstarted"};for(;d.answers.length<=n;)d.answers.push({answer:"",success:!1,timestamp:(new Date).toISOString()});d.answers[n]=function(t,r,n){const{answer:o,success:s,timestamp:a}=r;if(void 0!==t&&""!==t.answer.trim()&&void 0===t.attempts)return{answer:o,success:s,timestamp:a};const d=t?.attempts??0;if(!n||""===o.trim())return void 0===t?.firstSuccess?{answer:o,success:s,timestamp:a,attempts:d}:{answer:o,success:s,timestamp:a,attempts:d,firstSuccess:t.firstSuccess};const c=d+1;return{answer:o,success:s,timestamp:a,attempts:c,firstSuccess:1===c?s:t?.firstSuccess??s}}(d.answers[n],o,!0===a.commit);const c=(new Date).toISOString();return d.firstAttempted||(d.firstAttempted=c),d.lastAttempted=c,d.totalQuestions=s,d.state=Ke(d),{...t,pages:{...t.pages,[r]:d}}}updateRecordWithAnalysis(t,r,n,o,s,a={}){const d=t.pages[r]||{answers:[],state:"unstarted"},c=d.analysis||{tableId:n,cells:{}};c.cells[o]=s,void 0!==a.totalCells&&(c.totalCells=a.totalCells),a.label&&(c.labels={...c.labels,[o]:a.label});const l=(new Date).toISOString();return c.firstEdited||(c.firstEdited=l),c.lastEdited=l,d.analysis=c,d.state=Ke(d),t.pages[r]=d,t.updated=l,t}buildCache(t){return function(t){const r={totals:{total:0,answered:0,correct:0},pages:{}};for(const[n,o]of Object.entries(t.pages)){const t=D(0,o);r.pages[n]=t,r.totals.total+=t.total,r.totals.answered+=t.answered,r.totals.correct+=t.correct}return r}(t)}async getStudentsByRelease(t){try{return await this.adapter.getStudentsByRelease(t)}catch(r){throw a("Failed to get students by release",r),r}}async refreshCacheOnLogin(t){try{const r=await this.loadStudentRecord(t);await this.saveStudentRecord(r),J(Z.CACHE,this.buildCache(r)),s(`Cache built from IndexedDB for ${t.serviceId}`)}catch{s("Failed to load from IndexedDB, initializing empty cache"),J(Z.CACHE,{totals:{total:0,answered:0,correct:0},pages:{}})}}async clearAll(){try{await this.adapter.clearAll(),s("Cleared all data from IndexedDB")}catch(t){throw a("Failed to clear all data",t),t}}}let Je=null,Ye=null;function Xe(t){if(Je&&!t)return Je;if(Je&&t&&Ye!==t)return d(`Storage service already initialized with dbName="${Ye}", ignoring new dbName="${t}"`),Je;if(!Je){if(!t)throw new Error("FATAL: dbName is required for first getStorageService() call");Je=new StorageService(t),Ye=t}return Je}function Ze(t,r,n){const o=new CustomEvent(t,{detail:r,bubbles:n?.bubbles??!0,composed:n?.composed??!0,cancelable:n?.cancelable??!1});return document.dispatchEvent(o)}function Ge(t,r,n,o){const s=new CustomEvent(r,{detail:n,bubbles:!0,composed:!0,cancelable:!1});return t.dispatchEvent(s)}async function et(t,r){const n=Xe();try{await n.saveStudentRecord(t)}catch(a){d("Failed to save student record to IndexedDB",a)}const o=n.buildCache(t);J(Z.CACHE,o),r.onSavedDom?.();const s=Ze;for(const d of r.events)s(d.name,d.detail)}const tt="qd-sr-only",rt="qd-live-region";let nt=0;function ot(t,r){return t.id||(nt++,t.id=`${r}-${nt}`),t.id}function st(t,r,n,o,c=!1){const{debouncer:l,pageId:u,parsed:p}=r;if(!l||!u)return;p.questions[n]&&l.debounce(`save-answer-${n}`,()=>{!async function(t,r,n,o,c=!1){const{pageId:l,parsed:u,inputs:p}=r;if(!l||!p)return;const h=u.questions[n];if(!h)return;const g=W(Z.SESSION);if(!g)return void a("No active session found");const m=P(h,o),f={answer:o.trim(),success:m,timestamp:(new Date).toISOString()},b=Xe();let v;try{v=await b.loadStudentRecord(g)}catch(q){return void d("Failed to load student record, answer not saved",q)}const y=u.questions.length,w=b.updateRecordWithAnswer(v,l,n,f,y,{commit:c}),x=w.pages[l];await et(w,{onSavedDom:()=>{const r=t.querySelector(`tbody tr:nth-child(${n+1})`),o=r?.querySelector("td:nth-child(2)");o&&it(o,m),function(t){let r=document.getElementById(rt);r||(r=document.createElement("div"),r.id=rt,r.className=tt,r.setAttribute("role","status"),r.setAttribute("aria-live","polite"),r.setAttribute("aria-atomic","true"),document.body.appendChild(r)),r.textContent="",r.textContent=t}(`Question ${n+1}: ${m?"correct":"incorrect"}`)},events:[{name:"qd:answer-saved",detail:{pageId:l,answer:f}},...x?[{name:"qd:state-changed",detail:{pageId:l,state:x.state}}]:[]]}),s(`Answer saved for question ${n+1} on page ${l}: ${m?"correct":"incorrect"}`)}(t,r,n,o,c)},200)}function it(t,r){V(t,"qd-answer-correct","qd-answer-incorrect"),F(t,r?"qd-answer-correct":"qd-answer-incorrect");let n=t.querySelector(".qd-answer-feedback");n||(n=document.createElement("span"),n.className="qd-answer-feedback",t.appendChild(n)),n.replaceChildren();const o=document.createElement("span");o.setAttribute("aria-hidden","true"),o.textContent=r?"✓ Correct":"✗ Incorrect";const s=document.createElement("span");s.className=tt,s.textContent=r?"Correct":"Incorrect",n.append(o,s);const a=t.querySelector("select, input");a&&a.setAttribute("aria-describedby",ot(n,"qd-feedback"))}function at(t,r,n){let o=t.querySelector(".qd-input-error");o||(o=document.createElement("span"),o.className="qd-input-error",o.setAttribute("role","alert"),r.insertAdjacentElement("afterend",o)),o.textContent=n,r.setAttribute("aria-invalid","true"),r.setAttribute("aria-errormessage",ot(o,"qd-input-error"))}function dt(t,r){t.querySelector(".qd-input-error")?.remove(),r.removeAttribute("aria-invalid"),r.removeAttribute("aria-errormessage")}function ct(t,r,n){const o={};return t&&""!==t.trim()||(o.name="Name required"),r?/^[a-zA-Z0-9]{2,10}$/.test(r)||(o.serviceId="Service ID must be 2-10 alphanumeric characters"):o.serviceId="Service ID required",n?/^\d{4}$/.test(n)||(o.pin="PIN must be exactly 4 digits"):o.pin="PIN required",o}function lt(t){return/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)}const ut="Enter a number, for example 1500";function pt(t){return function(t,r="display"){if(null==t)return console.warn("Invalid date provided to formatTimestamp:",t),"Invalid Date";const n="string"==typeof t?new Date(t):t;return isNaN(n.getTime())?(console.warn("Invalid date provided to formatTimestamp:",t),"Invalid Date"):"csv"===r?function(t){return t.toISOString()}(n):function(t){return`${t.toLocaleDateString("en-US",{month:"short"})} ${t.getDate()} ${t.getHours().toString().padStart(2,"0")}:${t.getMinutes().toString().padStart(2,"0")}`}(n)}(t,"display")}
/**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const ht=globalThis,gt=ht.ShadowRoot&&(void 0===ht.ShadyCSS||ht.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,mt=Symbol(),ft=new WeakMap;let bt=class{constructor(t,r,n){if(this._$cssResult$=!0,n!==mt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=r}get styleSheet(){let t=this.o;const r=this.t;if(gt&&void 0===t){const n=void 0!==r&&1===r.length;n&&(t=ft.get(r)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&ft.set(r,t))}return t}toString(){return this.cssText}};const vt=(t,...r)=>{const n=1===t.length?t[0]:r.reduce((r,n,o)=>r+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+t[o+1],t[0]);return new bt(n,t,mt)},yt=gt?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let r="";for(const n of t.cssRules)r+=n.cssText;return(t=>new bt("string"==typeof t?t:t+"",void 0,mt))(r)})(t):t,{is:wt,defineProperty:xt,getOwnPropertyDescriptor:qt,getOwnPropertyNames:St,getOwnPropertySymbols:$t,getPrototypeOf:Et}=Object,kt=globalThis,Ct=kt.trustedTypes,It=Ct?Ct.emptyScript:"",At=kt.reactiveElementPolyfillSupport,Ot=(t,r)=>t,Tt={toAttribute(t,r){switch(r){case Boolean:t=t?It:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,r){let n=t;switch(r){case Boolean:n=null!==t;break;case Number:n=null===t?null:Number(t);break;case Object:case Array:try{n=JSON.parse(t)}catch(o){n=null}}return n}},Pt=(t,r)=>!wt(t,r),Nt={attribute:!0,type:String,converter:Tt,reflect:!1,useDefault:!1,hasChanged:Pt};
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */Symbol.metadata??=Symbol("metadata"),kt.litPropertyMetadata??=new WeakMap;let Lt=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,r=Nt){if(r.state&&(r.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((r=Object.create(r)).wrapped=!0),this.elementProperties.set(t,r),!r.noAccessor){const n=Symbol(),o=this.getPropertyDescriptor(t,n,r);void 0!==o&&xt(this.prototype,t,o)}}static getPropertyDescriptor(t,r,n){const{get:o,set:s}=qt(this.prototype,t)??{get(){return this[r]},set(t){this[r]=t}};return{get:o,set(r){const a=o?.call(this);s?.call(this,r),this.requestUpdate(t,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Nt}static _$Ei(){if(this.hasOwnProperty(Ot("elementProperties")))return;const t=Et(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ot("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ot("properties"))){const t=this.properties,r=[...St(t),...$t(t)];for(const n of r)this.createProperty(n,t[n])}const t=this[Symbol.metadata];if(null!==t){const r=litPropertyMetadata.get(t);if(void 0!==r)for(const[t,n]of r)this.elementProperties.set(t,n)}this._$Eh=new Map;for(const[r,n]of this.elementProperties){const t=this._$Eu(r,n);void 0!==t&&this._$Eh.set(t,r)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const r=[];if(Array.isArray(t)){const n=new Set(t.flat(1/0).reverse());for(const t of n)r.unshift(yt(t))}else void 0!==t&&r.push(yt(t));return r}static _$Eu(t,r){const n=r.attribute;return!1===n?void 0:"string"==typeof n?n:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,r=this.constructor.elementProperties;for(const n of r.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,r)=>{if(gt)t.adoptedStyleSheets=r.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const n of r){const r=document.createElement("style"),o=ht.litNonce;void 0!==o&&r.setAttribute("nonce",o),r.textContent=n.cssText,t.appendChild(r)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,r,n){this._$AK(t,n)}_$ET(t,r){const n=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,n);if(void 0!==o&&!0===n.reflect){const s=(void 0!==n.converter?.toAttribute?n.converter:Tt).toAttribute(r,n.type);this._$Em=t,null==s?this.removeAttribute(o):this.setAttribute(o,s),this._$Em=null}}_$AK(t,r){const n=this.constructor,o=n._$Eh.get(t);if(void 0!==o&&this._$Em!==o){const t=n.getPropertyOptions(o),s="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:Tt;this._$Em=o;const a=s.fromAttribute(r,t.type);this[o]=a??this._$Ej?.get(o)??a,this._$Em=null}}requestUpdate(t,r,n){if(void 0!==t){const o=this.constructor,s=this[t];if(n??=o.getPropertyOptions(t),!((n.hasChanged??Pt)(s,r)||n.useDefault&&n.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,n))))return;this.C(t,r,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,r,{useDefault:n,reflect:o,wrapped:s},a){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??r??this[t]),!0!==s||void 0!==a)||(this._$AL.has(t)||(this.hasUpdated||n||(r=void 0),this._$AL.set(t,r)),!0===o&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(r){Promise.reject(r)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,r]of this._$Ep)this[t]=r;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[r,n]of t){const{wrapped:t}=n,o=this[r];!0!==t||this._$AL.has(r)||void 0===o||this.C(r,void 0,n,o)}}let t=!1;const r=this._$AL;try{t=this.shouldUpdate(r),t?(this.willUpdate(r),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(r)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(r)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};Lt.elementStyles=[],Lt.shadowRootOptions={mode:"open"},Lt[Ot("elementProperties")]=new Map,Lt[Ot("finalized")]=new Map,At?.({ReactiveElement:Lt}),(kt.reactiveElementVersions??=[]).push("2.1.1");
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const Dt=globalThis,Rt=Dt.trustedTypes,_t=Rt?Rt.createPolicy("lit-html",{createHTML:t=>t}):void 0,zt="$lit$",Mt=`lit$${Math.random().toFixed(9).slice(2)}$`,jt="?"+Mt,Ut=`<${jt}>`,Ht=document,Bt=()=>Ht.createComment(""),Ft=t=>null===t||"object"!=typeof t&&"function"!=typeof t,Vt=Array.isArray,Qt="[ \t\n\f\r]",Kt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Wt=/-->/g,Jt=/>/g,Yt=RegExp(`>|${Qt}(?:([^\\s"'>=/]+)(${Qt}*=${Qt}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),Xt=/'/g,Zt=/"/g,Gt=/^(?:script|style|textarea|title)$/i,er=(sr=1,(t,...r)=>({_$litType$:sr,strings:t,values:r})),tr=Symbol.for("lit-noChange"),rr=Symbol.for("lit-nothing"),nr=new WeakMap,or=Ht.createTreeWalker(Ht,129);var sr;function ir(t,r){if(!Vt(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==_t?_t.createHTML(r):r}class N{constructor({strings:t,_$litType$:r},n){let o;this.parts=[];let s=0,a=0;const d=t.length-1,c=this.parts,[l,u]=((t,r)=>{const n=t.length-1,o=[];let s,a=2===r?"<svg>":3===r?"<math>":"",d=Kt;for(let c=0;c<n;c++){const r=t[c];let n,l,u=-1,p=0;for(;p<r.length&&(d.lastIndex=p,l=d.exec(r),null!==l);)p=d.lastIndex,d===Kt?"!--"===l[1]?d=Wt:void 0!==l[1]?d=Jt:void 0!==l[2]?(Gt.test(l[2])&&(s=RegExp("</"+l[2],"g")),d=Yt):void 0!==l[3]&&(d=Yt):d===Yt?">"===l[0]?(d=s??Kt,u=-1):void 0===l[1]?u=-2:(u=d.lastIndex-l[2].length,n=l[1],d=void 0===l[3]?Yt:'"'===l[3]?Zt:Xt):d===Zt||d===Xt?d=Yt:d===Wt||d===Jt?d=Kt:(d=Yt,s=void 0);const h=d===Yt&&t[c+1].startsWith("/>")?" ":"";a+=d===Kt?r+Ut:u>=0?(o.push(n),r.slice(0,u)+zt+r.slice(u)+Mt+h):r+Mt+(-2===u?c:h)}return[ir(t,a+(t[n]||"<?>")+(2===r?"</svg>":3===r?"</math>":"")),o]})(t,r);if(this.el=N.createElement(l,n),or.currentNode=this.el.content,2===r||3===r){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(o=or.nextNode())&&c.length<d;){if(1===o.nodeType){if(o.hasAttributes())for(const t of o.getAttributeNames())if(t.endsWith(zt)){const r=u[a++],n=o.getAttribute(t).split(Mt),d=/([.?@])?(.*)/.exec(r);c.push({type:1,index:s,name:d[2],strings:n,ctor:"."===d[1]?H:"?"===d[1]?I:"@"===d[1]?L:k}),o.removeAttribute(t)}else t.startsWith(Mt)&&(c.push({type:6,index:s}),o.removeAttribute(t));if(Gt.test(o.tagName)){const t=o.textContent.split(Mt),r=t.length-1;if(r>0){o.textContent=Rt?Rt.emptyScript:"";for(let n=0;n<r;n++)o.append(t[n],Bt()),or.nextNode(),c.push({type:2,index:++s});o.append(t[r],Bt())}}}else if(8===o.nodeType)if(o.data===jt)c.push({type:2,index:s});else{let t=-1;for(;-1!==(t=o.data.indexOf(Mt,t+1));)c.push({type:7,index:s}),t+=Mt.length-1}s++}}static createElement(t,r){const n=Ht.createElement("template");return n.innerHTML=t,n}}function ar(t,r,n=t,o){if(r===tr)return r;let s=void 0!==o?n._$Co?.[o]:n._$Cl;const a=Ft(r)?void 0:r._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),void 0===a?s=void 0:(s=new a(t),s._$AT(t,n,o)),void 0!==o?(n._$Co??=[])[o]=s:n._$Cl=s),void 0!==s&&(r=ar(t,s._$AS(t,r.values),s,o)),r}class M{constructor(t,r){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=r}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:r},parts:n}=this._$AD,o=(t?.creationScope??Ht).importNode(r,!0);or.currentNode=o;let s=or.nextNode(),a=0,d=0,c=n[0];for(;void 0!==c;){if(a===c.index){let r;2===c.type?r=new R(s,s.nextSibling,this,t):1===c.type?r=new c.ctor(s,c.name,c.strings,this,t):6===c.type&&(r=new z(s,this,t)),this._$AV.push(r),c=n[++d]}a!==c?.index&&(s=or.nextNode(),a++)}return or.currentNode=Ht,o}p(t){let r=0;for(const n of this._$AV)void 0!==n&&(void 0!==n.strings?(n._$AI(t,n,r),r+=n.strings.length-2):n._$AI(t[r])),r++}}class R{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,r,n,o){this.type=2,this._$AH=rr,this._$AN=void 0,this._$AA=t,this._$AB=r,this._$AM=n,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const r=this._$AM;return void 0!==r&&11===t?.nodeType&&(t=r.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,r=this){t=ar(this,t,r),Ft(t)?t===rr||null==t||""===t?(this._$AH!==rr&&this._$AR(),this._$AH=rr):t!==this._$AH&&t!==tr&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>Vt(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==rr&&Ft(this._$AH)?this._$AA.nextSibling.data=t:this.T(Ht.createTextNode(t)),this._$AH=t}$(t){const{values:r,_$litType$:n}=t,o="number"==typeof n?this._$AC(t):(void 0===n.el&&(n.el=N.createElement(ir(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===o)this._$AH.p(r);else{const t=new M(o,this),n=t.u(this.options);t.p(r),this.T(n),this._$AH=t}}_$AC(t){let r=nr.get(t.strings);return void 0===r&&nr.set(t.strings,r=new N(t)),r}k(t){Vt(this._$AH)||(this._$AH=[],this._$AR());const r=this._$AH;let n,o=0;for(const s of t)o===r.length?r.push(n=new R(this.O(Bt()),this.O(Bt()),this,this.options)):n=r[o],n._$AI(s),o++;o<r.length&&(this._$AR(n&&n._$AB.nextSibling,o),r.length=o)}_$AR(t=this._$AA.nextSibling,r){for(this._$AP?.(!1,!0,r);t!==this._$AB;){const r=t.nextSibling;t.remove(),t=r}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class k{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,r,n,o,s){this.type=1,this._$AH=rr,this._$AN=void 0,this.element=t,this.name=r,this._$AM=o,this.options=s,n.length>2||""!==n[0]||""!==n[1]?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=rr}_$AI(t,r=this,n,o){const s=this.strings;let a=!1;if(void 0===s)t=ar(this,t,r,0),a=!Ft(t)||t!==this._$AH&&t!==tr,a&&(this._$AH=t);else{const o=t;let d,c;for(t=s[0],d=0;d<s.length-1;d++)c=ar(this,o[n+d],r,d),c===tr&&(c=this._$AH[d]),a||=!Ft(c)||c!==this._$AH[d],c===rr?t=rr:t!==rr&&(t+=(c??"")+s[d+1]),this._$AH[d]=c}a&&!o&&this.j(t)}j(t){t===rr?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class H extends k{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===rr?void 0:t}}class I extends k{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==rr)}}class L extends k{constructor(t,r,n,o,s){super(t,r,n,o,s),this.type=5}_$AI(t,r=this){if((t=ar(this,t,r,0)??rr)===tr)return;const n=this._$AH,o=t===rr&&n!==rr||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,s=t!==rr&&(n===rr||o);o&&this.element.removeEventListener(this.name,this,n),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class z{constructor(t,r,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=r,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){ar(this,t)}}const dr=Dt.litHtmlPolyfillSupport;dr?.(N,R),(Dt.litHtmlVersions??=[]).push("3.3.1");const cr=(t,r,n)=>{const o=n?.renderBefore??r;let s=o._$litPart$;if(void 0===s){const t=n?.renderBefore??null;o._$litPart$=s=new R(r.insertBefore(Bt(),t),t,void 0,n??{})}return s._$AI(t),s},lr=globalThis;
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */let ur=class extends Lt{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const r=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=cr(r,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return tr}};ur._$litElement$=!0,ur.finalized=!0,lr.litElementHydrateSupport?.({LitElement:ur});const pr=lr.litElementPolyfillSupport;pr?.({LitElement:ur}),(lr.litElementVersions??=[]).push("4.2.1");
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const hr=t=>(r,n)=>{void 0!==n?n.addInitializer(()=>{customElements.define(t,r)}):customElements.define(t,r)},gr={attribute:!0,type:String,converter:Tt,reflect:!1,hasChanged:Pt},mr=(t=gr,r,n)=>{const{kind:o,metadata:s}=n;let a=globalThis.litPropertyMetadata.get(s);if(void 0===a&&globalThis.litPropertyMetadata.set(s,a=new Map),"setter"===o&&((t=Object.create(t)).wrapped=!0),a.set(n.name,t),"accessor"===o){const{name:o}=n;return{set(n){const s=r.get.call(this);r.set.call(this,n),this.requestUpdate(o,s,t)},init(r){return void 0!==r&&this.C(o,void 0,t,r),r}}}if("setter"===o){const{name:o}=n;return function(n){const s=this[o];r.call(this,n),this.requestUpdate(o,s,t)}}throw Error("Unsupported decorator location: "+o)};
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */function fr(t){return(r,n)=>"object"==typeof n?mr(t,r,n):((t,r,n)=>{const o=r.hasOwnProperty(n);return r.constructor.createProperty(n,t),o?Object.getOwnPropertyDescriptor(r,n):void 0})(t,r,n)}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */function br(t){return fr({...t,state:!0,attribute:!1})}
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
function vr(t,r){return(r,n,o)=>((t,r,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&"object"!=typeof r&&Object.defineProperty(t,r,n),n))(r,n,{get(){return(r=>r.renderRoot?.querySelector(t)??null)(this)}})}var yr=Object.defineProperty,wr=Object.getOwnPropertyDescriptor,xr=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?wr(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&yr(r,n,a),a};let qr=class extends ur{constructor(){super(...arguments),this.answers=[]}render(){return this.answers.map(t=>er`<div class="qd-student-answer ${t.cssClass}">
          <span class="qd-student-name">${t.name} (${t.maskedServiceId})</span>:
          <span class="qd-student-answer-text">${t.answer}</span>
          <span class="qd-timestamp">${t.formattedTimestamp}</span>
        </div>`)}};async function Sr(t,r){const{pageId:n,parsed:o}=r;if(!n)return;const d=W(Z.SESSION);if(!d)return;const c=Xe();try{const r=await c.getStudentsByRelease(d.release);if(0===r.length)return s("No student data available for this release"),void alert("No student data available for this release. Students need to log in and answer questions first.");const a=t.querySelector("tbody");if(!a)return;const l=Array.from(a.querySelectorAll("tr"));o.questions.forEach((t,o)=>{const s=l[o];if(!s)return;const a=Array.from(s.querySelectorAll("td"))[1];if(!a)return;const d=a.querySelector(".qd-student-answers");d&&d.remove();const c=function(t,r,n){const o=[];for(const s of t){const t=s.pages[r];if(!t||!t.answers)continue;const a=t.answers[n];a&&o.push({name:s.name,maskedServiceId:s.serviceId.slice(-4),answer:a.answer,success:a.success,formattedTimestamp:pt(a.timestamp),cssClass:a.success?"qd-correct":"qd-incorrect"})}return o}(r,n,o);if(c.length>0){const t=document.createElement("qd-student-answers");t.classList.add("qd-student-answers"),t.answers=c,a.appendChild(t)}}),s(`Displayed student answers for ${r.length} students on page ${n}`)}catch(l){a("Failed to load student answers",l)}}function $r(t){t.querySelectorAll(".qd-student-answers").forEach(t=>t.remove()),s("Hid student answers from quiz table")}qr.styles=vt`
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
  `,xr([fr({attribute:!1})],qr.prototype,"answers",2),qr=xr([hr("qd-student-answers")],qr);const Er=new WeakMap;function kr(t,r){const n=Er.get(t);let o;if(n){if(n.interactive||!r.interactive)return s("Quiz table already enhanced, skipping"),!0;s("Upgrading quiz table from non-interactive to interactive mode"),o=n.parsed}else{const r=A();if(function(t,r){return!C(r)&&Array.from(t.querySelectorAll("tbody td")).some(t=>E(t.textContent??""))}(t,r))return a("Quiz table has encoded answers but #qd-answer-key is missing or invalid; table not enhanced"),!1;o=T(t,r),o.errors&&o.errors.length>0&&a("Quiz table has validation errors:",o.errors)}const d={parsed:o,interactive:r.interactive,pageId:r.pageId};if(r.interactive){if(!r.pageId)return a("Interactive mode requires pageId option"),!1;s(`Preparing interactive enhancement for pageId: ${r.pageId}`),d.debouncer=new Debouncer,d.inputs=[]}if(Er.set(t,d),r.interactive){const r=function(t,r){const{parsed:n,pageId:o,debouncer:d}=r;if(!o||!d)return a("Interactive mode requires pageId and debouncer"),!1;(function(t){const r=t.querySelectorAll("thead th, thead td");r[1]&&V(r[1],"qd-hidden"),t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td");r[1]&&V(r[1],"qd-hidden")})})(t),function(t){const r=t.querySelectorAll("thead th, thead td")[1];r&&(me.has(t)||me.set(t,r.textContent??""),r.textContent="Your answer")}(t),be(t,!1),ge(t);if(!W(Z.SESSION))return a("No active session found"),!1;let c=W(Z.CACHE);c?s(`Cache loaded: ${c.totals.total} total questions, ${Object.keys(c.pages).length} pages`):(s("No cache found, creating empty cache"),c={totals:{total:0,answered:0,correct:0},pages:{}});const l=n.questions.length;c=function(t,r,n){const o=t.pages[r];if(o&&o.total>=n)return t;const s=n-(o?.total||0),a={state:o?.state||"unstarted",total:n,answered:o?.answered||0,correct:o?.correct||0,last:o?.last,answers:o?.answers,analysis:o?.analysis};return{totals:{total:t.totals.total+s,answered:t.totals.answered,correct:t.totals.correct},pages:{...t.pages,[r]:a}}}(c,o,l),J(Z.CACHE,c);const u=c?.pages[o],p=u?.answers||[];s(`Page ${o}: ${p.length} existing answers, state: ${u?.state||"none"}`);const h=t.querySelector("tbody");if(!h)return a("Quiz table has no tbody element"),!1;const g=Array.from(h.querySelectorAll("tr")),m=[];n.questions.forEach((n,o)=>{const a=g[o];if(!a)return;const d=Array.from(a.querySelectorAll("td"));if(3!==d.length)return;const c=d[0],l=d[1];if(!c||!l)return;const u=p[o];u&&u.answer&&s(`Q${o+1}: Pre-filling with "${u.answer}" (${u.success?"correct":"incorrect"})`);const h=ve(n,u);m.push(h),h.setAttribute("aria-labelledby",ot(c,"qd-question")),V(l,"qd-answer-correct","qd-answer-incorrect"),l.textContent="",l.appendChild(h),u&&it(l,u.success),h instanceof HTMLSelectElement?h.addEventListener("change",()=>{st(t,r,o,h.value,!0)}):(h.inputMode="decimal",h.addEventListener("input",()=>{const n=h.value.trim();!function(t){return/[^0-9+\-.\s]/.test(t)}(n)?(dt(l,h),(""===n||lt(n))&&st(t,r,o,h.value)):at(l,h,ut)}),h.addEventListener("blur",()=>{const t=h.value.trim();""===t||lt(t)||at(l,h,ut)}),h.addEventListener("change",()=>{lt(h.value.trim())&&st(t,r,o,h.value,!0)}))}),r.inputs=m;const f=()=>{Sr(t,r)},b=()=>{$r(t)};document.addEventListener("qd:instructor-show-answers",f),document.addEventListener("qd:instructor-hide-answers",b);const v=ue(),y="true"===sessionStorage.getItem(K);v&&y&&Sr(t,r);const w=()=>{if(t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td")[1];if(!r)return;!function(t){V(t,"qd-answer-correct","qd-answer-incorrect"),t.querySelector(".qd-answer-feedback")?.remove(),t.querySelector("select, input")?.removeAttribute("aria-describedby")}(r);const n=r.querySelector("select, input");n&&dt(r,n)}),r.inputs)for(const t of r.inputs)t instanceof HTMLSelectElement?t.selectedIndex=0:t instanceof HTMLInputElement&&(t.value="");$r(t)},x=()=>{w(),be(t,!0),s("Cleared student UI state from quiz table on logout")},q=()=>{w(),be(t,!1),s("Reset quiz table UI on login")};return document.addEventListener("qd:logout",x),document.addEventListener("qd:login",q),r.cleanupInstructorListeners=()=>{document.removeEventListener("qd:instructor-show-answers",f),document.removeEventListener("qd:instructor-hide-answers",b),document.removeEventListener("qd:logout",x),document.removeEventListener("qd:login",q)},F(t,"qd-quiz-interactive"),s(`Quiz table enhanced in interactive mode for page ${o}`),!0}(t,d);return r?s(`Interactive enhancement succeeded for table with ${o.questions.length} questions`):a("Interactive enhancement failed"),r}return function(t){return function(t){const r=t.querySelector("colgroup");r&&r.remove()}(t),he(t),ge(t),be(t,!0),F(t,"qd-quiz-non-interactive"),s("Quiz table enhanced in non-interactive mode"),!0}(t)}function Cr(t){return Er.get(t)}function Ir(t,r=16){let n=5381;for(let s=0;s<t.length;s++){n=(n<<5)+n+t.charCodeAt(s),n&=n}const o=Math.abs(n).toString(16).padStart(8,"0");return o.repeat(Math.ceil(r/o.length)).substring(0,r)}function Ar(t){const r=_(t),n=r[0],o=n?j(n).length:0,s=t.className||"qd-analysis";return Ir(`${r.length}x${o}:${s}`,16)}function Or(t,r,n){return`R${t}C${r}#f:${Ir(n.replace(/\s+/g," ").trim(),8)}`}function Tr(t){return t.classList.contains("interactive")}function Pr(t){const r=[];t.querySelector("tbody")||r.push("Analysis table must have a tbody element");const n=_(t);0===n.length&&r.push("Analysis table must have at least one row");const o=Ar(t),s=[];return n.forEach((t,r)=>{j(t).forEach((t,n)=>{if(Tr(t)){const o=U(t),a=Or(r,n,o);s.push({row:r,col:n,key:a})}})}),{element:t,tableId:o,editableCells:s,errors:r.length>0?r:void 0}}function Nr(t,r,n){const{debouncer:o,pageId:c}=t;if(!o||!c)return;const l=U(r),u=function(t){const r=t.getAttribute("aria-labelledby"),n=r?document.getElementById(r)?.textContent:void 0,o=n?.replace(/\s+/g," ").trim().replace(/:$/,"").trim();return o||void 0}(r);o.debounce(`save-cell-${n}`,()=>{!async function(t,r,n,o){const{pageId:c,parsed:l}=t;if(!c)return;const u=W(Z.SESSION);if(!u)return void a("No active session found");const p=Xe();let h;try{h=await p.loadStudentRecord(u)}catch(m){return void d("Failed to load student record, analysis not saved",m)}const g=p.updateRecordWithAnalysis(h,c,l.tableId,r,n,{totalCells:l.editableCells.length,label:o});await et(g,{events:[{name:"qd:analysis-saved",detail:{pageId:c,tableId:l.tableId,cellKey:r,content:n}}]}),s(`Analysis cell saved for ${r} on page ${c}`)}(t,n,l,u)},500)}var Lr=Object.defineProperty,Dr=Object.getOwnPropertyDescriptor,Rr=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Dr(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Lr(r,n,a),a};let _r=class extends ur{constructor(){super(...arguments),this.entries=[]}render(){return 0===this.entries.length?(this.setAttribute("data-empty",""),er`<div class="qd-no-entries">(No entries yet)</div>`):(this.removeAttribute("data-empty"),(t=this.entries,[...t].sort((t,r)=>{const n=new Date(t.timestamp).getTime();return new Date(r.timestamp).getTime()-n})).map(t=>{const r=t.serviceId.slice(-4),n=pt(t.timestamp);return er`<div class="qd-entry">
        <span class="qd-entry-name">${t.name} (${r}) • ${n}: </span>
        <span class="qd-entry-content">${t.content}</span>
      </div>`}));var t}};async function zr(t,r){const n=r.pageId||function(){const t=document.body.dataset.pageId;if(t)return t;const r=window.location.pathname,n=(r.split("/").pop()||"").replace(".html","");return n||void 0}();if(!n)return void d("Cannot show student entries: page ID not found");const o=W(Z.SESSION);if(!o)return void d("Cannot show student entries: no active session");const c=Xe();let l;try{l=await c.getStudentsByRelease(o.release)}catch(g){return void a("Failed to load students for instructor view:",g)}const u=function(t,r){const n={};return t.forEach(t=>{const o=t.pages[r];if(!o||!o.analysis)return;const{cells:s}=o.analysis,a=o.analysis.lastEdited||t.updated;Object.entries(s).forEach(([r,o])=>{n[r]||(n[r]=[]),n[r].push({serviceId:t.serviceId,name:t.name,content:o,timestamp:a})})}),n}(l,n),{editableCells:p}=r.parsed,h=_(t);p.forEach(({row:t,col:r,key:n})=>{const o=h[t];if(!o)return;const s=j(o)[r];if(!s)return;const a=function(t){const r=document.createElement("qd-student-entries");return r.entries=t,r}(u[n]||[]);a.setAttribute("data-qd-student-entries","true");const d=s.querySelector("[data-qd-student-entries]");d&&d.remove(),s.appendChild(a)}),s(`Displayed student entries for ${p.length} cells`)}function Mr(t){t.querySelectorAll("[data-qd-student-entries]").forEach(t=>t.remove()),s("Hidden student entries from analysis table")}_r.styles=vt`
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
  `,Rr([fr({attribute:!1})],_r.prototype,"entries",2),_r=Rr([hr("qd-student-entries")],_r);const jr=new WeakMap;function Ur(t,r){const n=Pr(t);n.errors&&n.errors.length>0&&a("Analysis table has validation errors:",n.errors);const o={parsed:n,interactive:r.interactive,pageId:r.pageId};if(r.interactive){if(!r.pageId)return a("Interactive mode requires pageId option"),!1;o.debouncer=new Debouncer,o.cellKeyMap=new Map}return jr.set(t,o),r.interactive?function(t,r){const{parsed:n,pageId:o,debouncer:d,cellKeyMap:c}=r;if(!o||!d||!c)return a("Interactive mode requires pageId, debouncer, and cellKeyMap"),!1;if(!W(Z.SESSION))return a("No active session found"),!1;const l=W(Z.CACHE),u=l?.pages[o],p=u?.analysis,h=p?.cells||{},g=_(t);return n.editableCells.forEach(({row:t,col:n,key:o})=>{const s=g[t];if(!s)return;const d=j(s),l=d[n];if(!l)return;if(!Tr(l))return void a(`Cell at R${t}C${n} is no longer editable`);c.set(l,o),h[o]&&(l.textContent=h[o]),l.contentEditable="true",F(l,"qd-editable"),l.setAttribute("role","textbox"),l.setAttribute("aria-multiline","true");const u=function(t,r){for(let n=r-1;n>=0;n--){const r=t[n];if(r&&!Tr(r)&&r.textContent?.trim())return r}return}(d,n);u&&l.setAttribute("aria-labelledby",ot(u,"qd-analysis-label")),l.addEventListener("input",()=>{Nr(r,l,o)})}),F(t,"qd-analysis-interactive"),s(`Analysis table enhanced in interactive mode for page ${o}`),!0}(t,o):function(t){F(t,"qd-analysis-non-interactive");const r=()=>{const r=jr.get(t);r&&zr(t,r)},n=()=>{Mr(t)};return document.addEventListener("qd:instructor-show-answers",r),document.addEventListener("qd:instructor-hide-answers",n),s("Analysis table enhanced in non-interactive mode with instructor view support"),!0}(t)}function Hr(t,r,n={}){n.addInstructorClass&&t.classList.add("qd-quiz-instructor");t.querySelectorAll("td:nth-child(2), th:nth-child(2)").forEach(t=>{t.classList.remove("qd-hidden")});t.querySelectorAll("tbody td:nth-child(2)").forEach((t,n)=>{const o=r.parsed.questions[n];o&&t instanceof HTMLTableCellElement&&(t.textContent=o.correctAnswer)}),function(t){const r=t.querySelectorAll("thead th, thead td");r[2]&&V(r[2],"qd-hidden"),t.querySelectorAll("tbody tr").forEach(t=>{const r=t.querySelectorAll("td")[2];if(r){V(r,"qd-hidden");const t=pe.get(r);if(void 0!==t&&(r.innerHTML=t),E(r.textContent??""))try{r.textContent=O(r.textContent??"",A())}catch{}}})}(t),function(t){const r=me.get(t),n=t.querySelectorAll("thead th, thead td")[1];n&&void 0!==r&&(n.textContent=r)}(t),be(t,!1);const o=()=>{Sr(t,r)};document.addEventListener("qd:instructor-show-answers",o),document.addEventListener("qd:instructor-hide-answers",()=>{$r(t)});"true"===sessionStorage.getItem(K)&&o()}function Br(t){const r=window.location.pathname.split(/[?#]/)[0]??"";return r.substring(r.lastIndexOf("/")+1).replace(/\.html?$/i,"")}function Fr(){const t=Br();if(!t)return void s("No pageId found, skipping table upgrade to interactive mode");if(ue())return void function(t){s("Instructor session detected, tables remain in non-interactive mode with answers visible");const r=document.querySelectorAll("table.qd-quiz");r.forEach(r=>{const n=Cr(r);n&&(n.pageId=t,Hr(r,n))})}(t);const r=document.querySelectorAll("table.qd-quiz");r.length>0&&(s(`Upgrading ${r.length} quiz table(s) to interactive mode...`),r.forEach(r=>kr(r,{interactive:!0,pageId:t})));const n=document.querySelectorAll("table.qd-analysis");n.length>0&&(s(`Upgrading ${n.length} analysis table(s) to interactive mode...`),n.forEach(r=>Ur(r,{interactive:!0,pageId:t})))}class EventCoordinator{constructor(){this.listeners=new Map}initialize(){this.registerLoginHandlers(),this.registerLogoutHandlers(),this.registerAnswerHandlers(),this.registerStateHandlers(),this.registerInstructorHandlers(),this.registerDataHandlers(),s("Event coordinator initialized")}registerLoginHandlers(){this.addEventListener("qd:login",t=>{(async()=>{const r=t.detail;if(s(`Login event: ${r.serviceId} (${r.name})`),"INSTRUCTOR"===r.serviceId)return void s("Instructor login - skipping student record handling");const n=W(Z.SESSION);n?(await Xe().refreshCacheOnLogin(n),this.dispatchEvent("qd:cache-rebuild",{}),Fr()):s("No session found in storage, skipping cache rebuild")})()})}registerLogoutHandlers(){this.addEventListener("qd:logout",t=>{s(`Logout event: ${t.detail.serviceId}`);document.querySelectorAll("table.qd-quiz").forEach(t=>{!function(t){const r=Er.get(t);r&&(r.interactive=!1,r.pageId=void 0,r.inputs=void 0,r.cleanupInstructorListeners?.(),r.cleanupInstructorListeners=void 0,he(t),ge(t),V(t,"qd-quiz-interactive"),be(t,!0),s("Quiz table reset to non-interactive mode"))}(t)});document.querySelectorAll("table.qd-analysis").forEach(t=>{!function(t){const r=jr.get(t);r&&(Mr(t),r.interactive&&(t.querySelectorAll(".qd-editable").forEach(t=>{t instanceof HTMLTableCellElement&&(t.contentEditable="false",t.classList.remove("qd-editable"),t.textContent="")}),t.classList.remove("qd-analysis-interactive"),r.debouncer?.cancelAll()),r.interactive=!1,r.pageId=void 0,r.debouncer=void 0,r.cellKeyMap=void 0,s("Reset analysis table to non-interactive mode"))}(t)}),this.dispatchEvent("qd:cache-clear",{})})}registerAnswerHandlers(){this.addEventListener("qd:answer-saved",t=>{const r=t.detail;s(`Answer saved: ${r.pageId} Q${r.questionIndex} = ${r.answer} (${r.success?"correct":"incorrect"})`),this.dispatchEvent("qd:cache-update",{pageId:r.pageId})})}registerStateHandlers(){this.addEventListener("qd:state-changed",t=>{const r=t.detail;s(`State changed: ${r.pageId} → ${r.state}`),this.dispatchEvent("qd:badge-update",{pageId:r.pageId,state:r.state})})}registerInstructorHandlers(){this.addEventListener("qd:instructor-unlock",t=>{s(`Instructor mode unlocked at ${t.detail.unlockTime}`)}),this.addEventListener("qd:instructor-lock",()=>{s("Instructor mode locked")})}registerDataHandlers(){this.addEventListener("qd:data-cleared",t=>{s(`All data cleared at ${t.detail.timestamp}`),this.dispatchEvent("qd:cache-clear",{})})}addEventListener(t,r){document.addEventListener(t,r);const n=this.listeners.get(t)||[];n.push(r),this.listeners.set(t,n)}dispatchEvent(t,r){const n=new CustomEvent(t,{detail:r,bubbles:!0,composed:!0});document.dispatchEvent(n)}cleanup(){for(const[t,r]of this.listeners)for(const n of r)document.removeEventListener(t,n);this.listeners.clear(),s("Event coordinator cleaned up")}}class SessionService{createSession(t,r,n){const o=new Date,a=o.toISOString(),d={serviceId:t,name:r,release:n,loginTime:a,lastActivity:a,expiresAt:new Date(o.getTime()+X).toISOString(),instructorUnlocked:!1};return this.saveSession(d),s(`Session created for ${t} (${r})`),this.emitEvent("qd:login",{serviceId:t,name:r,release:n,loginTime:a}),d}getSession(){try{const t=sessionStorage.getItem(Z.SESSION);if(!t)return null;const r=JSON.parse(t);return r.serviceId&&r.release&&r.expiresAt?r:(d("Invalid session data, missing required fields"),null)}catch(t){return a("Failed to parse session data",t),null}}updateActivity(){const t=this.getSession();if(!t)return;const r=new Date;t.lastActivity=r.toISOString(),t.expiresAt=new Date(r.getTime()+X).toISOString(),this.saveSession(t)}isExpired(){const t=this.getSession();return!t||function(t,r=new Date){const n=new Date(t);return!!isNaN(n.getTime())||r>=n}(t.expiresAt)}clearSession(){const t=this.getSession();sessionStorage.removeItem(Z.SESSION),sessionStorage.removeItem(Z.CACHE),se=!1,sessionStorage.removeItem(Z.INSTRUCTOR),sessionStorage.removeItem(K),t&&(s(`Session cleared for ${t.serviceId}`),this.emitEvent("qd:logout",{serviceId:t.serviceId,timestamp:(new Date).toISOString()}))}unlockInstructor(){const t=this.getSession();t&&(t.instructorUnlocked=!0,t.unlockTime=(new Date).toISOString(),this.saveSession(t),s("Instructor mode unlocked"),this.emitEvent("qd:instructor-unlock",{timestamp:t.unlockTime}))}lockInstructor(){const t=this.getSession();t&&(t.instructorUnlocked=!1,delete t.unlockTime,this.saveSession(t),s("Instructor mode locked"),this.emitEvent("qd:instructor-lock",{timestamp:(new Date).toISOString()}))}isInstructorUnlocked(){const t=this.getSession();return!0===t?.instructorUnlocked}getCache(){try{const t=sessionStorage.getItem(Z.CACHE);return t?JSON.parse(t):null}catch(t){return a("Failed to parse cache data",t),null}}saveCache(t){try{sessionStorage.setItem(Z.CACHE,JSON.stringify(t))}catch(r){a("Failed to save cache",r)}}clearCache(){sessionStorage.removeItem(Z.CACHE)}saveSession(t){try{sessionStorage.setItem(Z.SESSION,JSON.stringify(t))}catch(r){a("Failed to save session",r)}}emitEvent(t,r){try{const n=new CustomEvent(t,{detail:r,bubbles:!0});document.dispatchEvent(n)}catch(n){a(`Failed to emit event ${t}`,n)}}}class SessionCoordinator{constructor(){this.activityTrackingActive=!1,this.handleLogin=()=>{const t=this.sessionService.getSession();t&&(this.scheduleExpiryCheck(t),this.setupActivityTracking())},this.sessionService=new SessionService}initialize(){const t=this.sessionService.getSession();if(t){if(s(`Existing session loaded for ${t.serviceId}`),this.sessionService.isExpired())return d("Session expired, clearing"),void this.expireSession();this.scheduleExpiryCheck(t),this.setupActivityTracking()}else s("No existing session found");document.addEventListener("qd:login",this.handleLogin)}expireSession(){sessionStorage.setItem(Z.SESSION_EXPIRED,(new Date).toISOString()),document.dispatchEvent(new CustomEvent("qd:session-expired",{bubbles:!0,composed:!0})),this.sessionService.clearSession()}scheduleExpiryCheck(t){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId);const r=(new Date).getTime(),n=new Date(t.expiresAt).getTime()-r;n<=0?this.expireSession():this.expiryTimeoutId=window.setTimeout(()=>{s("Session expired (timeout)"),this.expireSession()},n)}setupActivityTracking(){if(this.activityTrackingActive)return;this.activityTrackingActive=!0;const t=()=>{if(!this.sessionService.getSession())return;this.sessionService.updateActivity();const t=this.sessionService.getSession();t&&this.scheduleExpiryCheck(t)};let r;const n=()=>{void 0!==r&&window.clearTimeout(r),r=window.setTimeout(()=>{t()},5e3)};["click","keydown","scroll","mousemove"].forEach(t=>{document.addEventListener(t,n,{passive:!0})})}cleanup(){void 0!==this.expiryTimeoutId&&window.clearTimeout(this.expiryTimeoutId),document.removeEventListener("qd:login",this.handleLogin)}getSessionService(){return this.sessionService}}const Vr=vt`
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
`;function Qr(t){return t.schema<2}function Kr(t){return Boolean(t.pinHash&&t.pinHash.length>0)}function Wr(t){return Array.from(t).map(t=>t.toString(16).padStart(2,"0")).join("")}function Jr(t){const r=new Uint8Array(new ArrayBuffer(t.length/2));for(let n=0;n<r.length;n++)r[n]=parseInt(t.substring(2*n,2*n+2),16);return r}async function Yr(t,r,n){const o=await crypto.subtle.importKey("raw",(new TextEncoder).encode(t),"PBKDF2",!1,["deriveBits"]),s=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Jr(r),iterations:n},o,256);return Wr(new Uint8Array(s))}async function Xr(t,r=te){const n=Wr(crypto.getRandomValues(new Uint8Array(re)));return{pinHash:await Yr(t,n,r),pinSalt:n,pinIterations:r,pinKdf:"pbkdf2-sha256"}}async function Zr(t,r){const n=r.pinHash??"";if(!n)return{valid:!1};if("pbkdf2-sha256"===r.pinKdf&&r.pinSalt&&r.pinIterations){return{valid:Gr(await Yr(t,r.pinSalt,r.pinIterations),n)}}return await async function(t,r){const n=await async function(t){const r=(new TextEncoder).encode(t),n=await crypto.subtle.digest("SHA-256",r);return Array.from(new Uint8Array(n)).map(t=>t.toString(16).padStart(2,"0")).join("")}(t);return Gr(n,r)}(t,n)?{valid:!0,upgrade:await Xr(t)}:{valid:!1}}function Gr(t,r){if(t.length!==r.length)return!1;let n=0;for(let o=0;o<t.length;o++)n|=t.charCodeAt(o)^r.charCodeAt(o);return 0===n}function en(t){return`${Z.PIN_ATTEMPTS}:${t}`}function tn(t){const r=en(t),n=sessionStorage.getItem(r);if(!n)return null;try{return JSON.parse(n)}catch{return null}}function rn(t){const r=tn(t);if(!r||!r.lockoutUntil)return{isLocked:!1,remainingMs:0};const n=new Date(r.lockoutUntil).getTime(),o=Date.now();return n>o?{isLocked:!0,remainingMs:n-o}:(nn(t),{isLocked:!1,remainingMs:0})}function nn(t){const r=tn(t);r&&r.attempts>0&&s(`Cleared ${r.attempts} failed PIN attempts for ${n(t)} on successful login`);const o=en(t);sessionStorage.removeItem(o)}function on(t){const r=tn(t);if(!r)return G;return rn(t).isLocked?0:Math.max(0,G-r.attempts)}class AuthService{loginStudent(t){return this.runLogin(t,{checkLock:!0,surfaceMigration:!0,errorMessage:"Login failed. Please try again.",errorLabel:"Student login error:"})}retryAfterMigration(t){return this.runLogin(t,{checkLock:!1,surfaceMigration:!1,errorMessage:"Login failed after migration. Please try again.",errorLabel:"Post-migration login error:"})}async isRegistered(t,r,n){try{const o=Fe(n);await o.init();const s=await o.getStudent(r,t);return!!s&&(Kr(s)&&!Qr(s))}catch{return null}}async runLogin(t,r){const{serviceId:o,name:a,pin:c,release:l,dbName:u}=t;if(r.checkLock){const t=rn(o);if(t.isLocked)return{kind:"lockout",lockoutMs:t.remainingMs}}try{const t=Fe(u);await t.init();const r=await t.getStudent(l,o);if(r){if(Qr(r)||!Kr(r)){const n=function(t,r){return{...t,schema:3,...r,pinCreatedAt:(new Date).toISOString()}}(r,await Xr(c));return await t.saveStudent(n),{kind:"pin-created",serviceId:o,name:a,release:l}}const u=await Zr(c,r);if(!u.valid){const t=function(t){const r=(new Date).toISOString();let o=tn(t);if(o||(o={serviceId:t,attempts:0,lockoutUntil:null,lastAttempt:r}),o.attempts+=1,o.lastAttempt=r,o.attempts>=G){const r=new Date(Date.now()+ee);o.lockoutUntil=r.toISOString(),d(`PIN lockout triggered for ${n(t)} after ${o.attempts} failed attempts`)}else s(`Failed PIN attempt ${o.attempts}/${G} for ${n(t)}`);const a=en(t);return sessionStorage.setItem(a,JSON.stringify(o)),o}(o);if(t.lockoutUntil){return{kind:"lockout",lockoutMs:new Date(t.lockoutUntil).getTime()-Date.now()}}return{kind:"bad-pin",remaining:on(o)}}return nn(o),u.upgrade&&await t.saveStudent(function(t,r){return{...t,schema:3,...r}}(r,u.upgrade)),{kind:"pin-verified",serviceId:o,name:a,release:l}}const p=await Xr(c),h={schema:3,docId:"",release:l,serviceId:o,name:a,attempted:0,correct:0,updated:(new Date).toISOString(),pages:{},...p,pinCreatedAt:(new Date).toISOString()};return await t.saveStudent(h),{kind:"pin-created",serviceId:o,name:a,release:l}}catch(p){return r.surfaceMigration&&p instanceof StorageFormatError?{kind:"needs-migration",error:p}:(console.error(r.errorLabel,p),{kind:"error",message:r.errorMessage})}}}var sn=Object.getOwnPropertyDescriptor;let an=class extends ur{render(){return er`
      <span class="info-icon" tabindex="0" role="button" aria-label="Build information">i</span>
      <div class="tooltip" role="tooltip">
        <span class="tooltip-line">BrowserTest, from Deep Blue C Ltd</span>
        <span class="tooltip-line">Version ${"0.2.0"}, build ${"8eee19b5"}</span>
      </div>
    `}};an.styles=vt`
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
  `,an=((t,r,n,o)=>{for(var s,a=o>1?void 0:o?sn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=s(a)||a);return a})([hr("qd-build-info")],an);var dn=Object.defineProperty,cn=Object.getOwnPropertyDescriptor,ln=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?cn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&dn(r,n,a),a};const un="__qdModalCurrentRef__";function pn(){return globalThis[un]??null}function hn(t){globalThis[un]=t}let gn=class extends ur{constructor(){super(...arguments),this.open=!1,this.closable=!0,this.previouslyFocused=null,this.originalParent=null,this.originalNextSibling=null,this.isInBody=!1,this.handleKeyDown=t=>{"Escape"===t.key&&this.open&&this.closable&&(this.emitCloseEvent(),this.close())},this.handleBackdropClick=()=>{this.closable&&(this.emitCloseEvent(),this.close())},this.handleCloseClick=()=>{this.emitCloseEvent(),this.close()},this.stopPropagation=t=>{t.stopPropagation()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.handleKeyDown)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.handleKeyDown),pn()!==this||this.isInBody||hn(null)}updated(t){t.has("open")&&(this.open?this.handleOpen():this.handleClose())}moveToBody(){this.isInBody||(this.originalParent=this.parentNode,this.originalNextSibling=this.nextSibling,this.isInBody=!0,document.body.appendChild(this))}restorePosition(){this.isInBody&&this.originalParent&&(this.originalNextSibling?this.originalParent.insertBefore(this,this.originalNextSibling):this.originalParent.appendChild(this),this.originalParent=null,this.originalNextSibling=null,this.isInBody=!1)}render(){return er`
      <div class="backdrop" @click=${this.handleBackdropClick}>
        <div class="content" role="dialog" aria-modal="true" @click=${this.stopPropagation}>
          <div class="header">
            <span class="header-title"><slot name="header"></slot></span>
            ${this.closable?er`<button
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
    `}show(){this.open=!0}close(){this.open=!1}handleOpen(){const t=pn();t&&t!==this&&t.close(),hn(this),this.previouslyFocused=document.activeElement,this.moveToBody(),requestAnimationFrame(()=>{this.focusFirstElement()})}handleClose(){pn()===this&&hn(null),this.restorePosition(),this.previouslyFocused instanceof HTMLElement&&this.previouslyFocused.focus()}focusFirstElement(){const t=this.shadowRoot?.querySelector(".content");if(!t)return;const r=this.shadowRoot?.querySelector("slot:not([name])");if(r){const t=r.assignedElements({flatten:!0});for(const r of t){const t=r.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');if(t)return void t.focus();if(r instanceof HTMLElement&&r.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))return void r.focus()}}const n=this.shadowRoot?.querySelector(".close-button");n&&n.focus()}emitCloseEvent(){const t=new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0});this.dispatchEvent(t)}};gn.styles=vt`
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
  `,ln([fr({type:Boolean,reflect:!0})],gn.prototype,"open",2),ln([fr({type:Boolean})],gn.prototype,"closable",2),gn=ln([hr("qd-modal")],gn);var mn=Object.defineProperty,fn=Object.getOwnPropertyDescriptor,bn=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?fn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&mn(r,n,a),a};let vn=class extends ur{constructor(){super(...arguments),this.open=!1,this.title="Enter Password",this.error="",this.password="",this.handleModalClose=()=>{this.close()},this.handleInput=t=>{const r=t.target;this.password=r.value,this.error&&(this.error="")},this.handleSubmit=t=>{t.preventDefault(),this.password.trim()&&this.dispatchEvent(new CustomEvent("qd:password-submit",{detail:{password:this.password},bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.close()}}show(){this.open=!0,this.password="",this.error=""}close(){this.open=!1,this.password="",this.error="",this.dispatchEvent(new CustomEvent("close",{bubbles:!0,composed:!0}))}updated(t){t.has("open")&&this.open&&(this.password="",this.updateComplete.then(()=>{this.passwordInput?.focus()}))}render(){return er`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        ${this.open?er`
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

                ${this.error?er`<div class="error-message">${this.error}</div>`:""}

                <div class="button-row">
                  <button type="button" @click=${this.handleCancel}>Cancel</button>
                  <button type="submit">Login</button>
                </div>
              </form>
            `:rr}
      </qd-modal>
    `}};vn.styles=vt`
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
  `,bn([fr({type:Boolean,reflect:!0})],vn.prototype,"open",2),bn([fr({type:String})],vn.prototype,"title",2),bn([fr({type:String})],vn.prototype,"error",2),bn([br()],vn.prototype,"password",2),bn([vr('input[type="password"]')],vn.prototype,"passwordInput",2),vn=bn([hr("qd-password-modal")],vn);var yn=Object.defineProperty,wn=Object.getOwnPropertyDescriptor,xn=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?wn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&yn(r,n,a),a};let qn=class extends ur{constructor(){super(...arguments),this.disabled=!1,this.showModal=!1,this.error="",this.rateLimiter=new RateLimiter(G-1),this.open=()=>{this.showModal=!0,this.error=""},this.handleClose=()=>{this.showModal=!1,this.error=""},this.handleSubmit=t=>{this.login(t.detail.password)}}render(){return er`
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
    `}async login(t){if(ne())if(this.rateLimiter.attempt())try{if(!(await ce(t)))return this.rateLimiter.recordFailure(),void(this.error="Incorrect password");this.rateLimiter.reset();const r=q();(new SessionService).createSession("INSTRUCTOR","Instructor",r||""),this.dispatchEvent(new CustomEvent("qd:login",{detail:{serviceId:"INSTRUCTOR",name:"Instructor",release:r||"",role:"instructor"},bubbles:!0,composed:!0})),this.showModal=!1,this.error=""}catch(r){this.error="Login failed. Please try again.",console.error("Instructor login error:",r)}else this.error=`Too many attempts. Try again in ${this.rateLimiter.getRemainingSeconds()}s`;else this.error="Instructor password not configured"}};qn.styles=vt`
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
  `,xn([fr({type:Boolean})],qn.prototype,"disabled",2),xn([br()],qn.prototype,"showModal",2),xn([br()],qn.prototype,"error",2),qn=xn([hr("qd-instructor-login")],qn);var Sn=Object.defineProperty,$n=Object.getOwnPropertyDescriptor,En=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?$n(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Sn(r,n,a),a};let kn=class extends ur{constructor(){super(...arguments),this.untilMs=0,this.seconds=0,this.interval=null}disconnectedCallback(){super.disconnectedCallback(),this.clearTimer()}willUpdate(t){if(t.has("untilMs")){const t=this.untilMs-Date.now();this.seconds=t>0?Math.ceil(t/1e3):0}}updated(t){t.has("untilMs")&&this.startTimer()}render(){return this.seconds<=0?er``:er`<div class="lockout-message" role="alert" aria-live="polite" aria-atomic="true">
      Too many attempts. Try again in ${this.seconds}s
    </div>`}startTimer(){this.clearTimer(),this.seconds<=0||(this.interval=window.setInterval(()=>{this.seconds--,this.seconds<=0&&(this.clearTimer(),this.dispatchEvent(new CustomEvent("qd:lockout-expired",{bubbles:!0,composed:!0})))},1e3))}clearTimer(){this.interval&&(clearInterval(this.interval),this.interval=null)}};kn.styles=vt`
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
  `,En([fr({type:Number})],kn.prototype,"untilMs",2),En([br()],kn.prototype,"seconds",2),kn=En([hr("qd-lockout-banner")],kn);var Cn=Object.defineProperty,In=Object.getOwnPropertyDescriptor,An=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?In(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Cn(r,n,a),a};let On=class extends ur{constructor(){super(...arguments),this.panelType="login",this.handleClick=()=>{this.dispatchEvent(new CustomEvent("qd:help-open",{detail:{panelType:this.panelType},bubbles:!0,composed:!0}))}}render(){return er`
      <button class="help-icon" @click=${this.handleClick} aria-label="Help" title="Help">?</button>
    `}};On.styles=vt`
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
  `,An([fr({type:String})],On.prototype,"panelType",2),On=An([hr("qd-help-trigger")],On);var Tn=Object.defineProperty,Pn=Object.getOwnPropertyDescriptor,Nn=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Pn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Tn(r,n,a),a};let Ln=class extends ur{constructor(){super(...arguments),this.portalElement=null,this.previouslyFocused=null,this.open=!1,this.title="Help",this.content="",this._isOpen=!1,this.handleKeyDown=t=>{"Escape"===t.key&&this._isOpen&&this.close()},this.handleBackdropClick=()=>{this.close()},this.handleCloseClick=()=>{this.close()},this.stopPropagation=t=>{t.stopPropagation()}}connectedCallback(){super.connectedCallback(),document.addEventListener("keydown",this.handleKeyDown),this.ensureStyles()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("keydown",this.handleKeyDown),this.removePortal()}updated(t){t.has("open")&&(this.open&&!this._isOpen?this.handleOpen():!this.open&&this._isOpen&&this.handleClose())}ensureStyles(){Ln.styleElement||(Ln.styleElement=document.createElement("style"),Ln.styleElement.textContent="\n.qd-help-backdrop{position:fixed;top:0;left:0;right:0;bottom:0;background:var(--qd-color-overlay, rgba(0,0,0,.5));display:flex;align-items:center;justify-content:center;z-index:99999;font-family:var(--qd-font-family, system-ui, -apple-system, sans-serif)}\n.qd-help-content{background:var(--qd-color-surface, #fff);border-radius:8px;box-shadow:0 4px 20px var(--qd-color-shadow, rgba(0,0,0,.3));max-width:450px;max-height:80vh;overflow:auto}\n.qd-help-header{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid var(--qd-color-border-subtle, #eee)}\n.qd-help-title{font-weight:600;font-size:18px;color:var(--qd-color-text, #333);margin:0}\n.qd-help-close{background:none;border:none;font-size:24px;color:var(--qd-color-text-muted, #666);cursor:pointer;padding:0;line-height:1;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:4px}\n.qd-help-close:hover{background:var(--qd-color-surface-alt, #f0f0f0);color:var(--qd-color-text, #333)}\n.qd-help-close:focus{outline:2px solid var(--qd-color-primary, #0066cc);outline-offset:2px}\n.qd-help-body{padding:20px;line-height:1.6;color:var(--qd-color-text, #444)}\n.qd-help-body h3{margin-top:0;margin-bottom:12px;color:var(--qd-color-text, #333);font-size:16px}\n.qd-help-body p{margin:0 0 12px 0}\n.qd-help-body p:last-child{margin-bottom:0}\n.qd-help-body strong{color:var(--qd-color-text, #333)}",document.head.appendChild(Ln.styleElement))}createPortal(){this.removePortal(),this.portalElement=document.createElement("div"),this.portalElement.className="qd-help-backdrop",this.portalElement.addEventListener("click",this.handleBackdropClick);const t=document.createElement("div");t.className="qd-help-content",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-labelledby","qd-help-title"),t.addEventListener("click",this.stopPropagation);const r=document.createElement("div");r.className="qd-help-header";const n=document.createElement("h2");n.className="qd-help-title",n.id="qd-help-title",n.textContent=this.title;const o=document.createElement("button");o.className="qd-help-close",o.setAttribute("aria-label","Close"),o.innerHTML="×",o.addEventListener("click",this.handleCloseClick),r.appendChild(n),r.appendChild(o);const s=document.createElement("div");s.className="qd-help-body",s.innerHTML=this.content,t.appendChild(r),t.appendChild(s),this.portalElement.appendChild(t),document.body.appendChild(this.portalElement),requestAnimationFrame(()=>{o.focus()})}removePortal(){this.portalElement&&(this.portalElement.remove(),this.portalElement=null)}handleOpen(){this._isOpen=!0,this.previouslyFocused=document.activeElement,this.createPortal()}handleClose(){this._isOpen=!1,this.removePortal(),this.previouslyFocused instanceof HTMLElement&&this.previouslyFocused.focus()}close(){this.open=!1,this.dispatchEvent(new CustomEvent("qd:modal-close",{bubbles:!0,composed:!0}))}render(){return rr}};Ln.styleElement=null,Nn([fr({type:Boolean,reflect:!0})],Ln.prototype,"open",2),Nn([fr({type:String})],Ln.prototype,"title",2),Nn([fr({type:String})],Ln.prototype,"content",2),Nn([br()],Ln.prototype,"_isOpen",2),Ln=Nn([hr("qd-help-popup")],Ln);const Dn="students";async function Rn(t,r,n){const o=performance.now(),c={migrated:0,skipped:0,errors:[],durationMs:0},{releaseId:l,dryRun:u=!1}=n,p=Ae(l);s(`Starting obfuscation migration: direction=${r}, dryRun=${u}`);const h=await async function(t){return new Promise((r,n)=>{const o=indexedDB.open(t);o.onsuccess=()=>r(o.result),o.onerror=()=>{a(`Failed to open database: ${o.error?.message}`),n(new Error(`Failed to open database: ${o.error?.message}`))}})}(t);try{const t=await async function(t){return new Promise((r,n)=>{const o=t.transaction(Dn,"readonly").objectStore(Dn).openCursor(),s=[];o.onsuccess=()=>{const t=o.result;if(t){const r="string"==typeof t.key?t.key:JSON.stringify(t.key);s.push({key:r,value:t.value}),t.continue()}else r(s)},o.onerror=()=>{n(new Error(`Failed to read records: ${o.error?.message}`))}})}(h);for(const{key:n,value:o}of t)try{const t=Le(o);if("encrypt"===r){if(t){c.skipped++;continue}const r=Pe(o,p);u||await _n(h,n,r),c.migrated++}else{if(!t){c.skipped++;continue}const r=Ne(o,p);u||await _n(h,n,r),c.migrated++}}catch(g){const t=g instanceof Error?g.message:String(g);c.errors.push({key:n,error:t}),d(`Migration error for key ${n}: ${t}`)}}finally{h.close()}return c.durationMs=performance.now()-o,s(`Migration complete: migrated=${c.migrated}, skipped=${c.skipped}, errors=${c.errors.length}, duration=${c.durationMs.toFixed(2)}ms`),c}async function _n(t,r,n){return new Promise((o,s)=>{const a=t.transaction(Dn,"readwrite").objectStore(Dn).put(n,r);a.onsuccess=()=>o(),a.onerror=()=>{s(new Error(`Failed to save record: ${a.error?.message}`))}})}const zn=vt`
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
`,Mn=vt`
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
`;var jn=Object.getOwnPropertyDescriptor;let Un=class extends ur{render(){return er`<div class="spinner" role="status" aria-label="Loading"></div>`}};Un.styles=[Mn],Un=((t,r,n,o)=>{for(var s,a=o>1?void 0:o?jn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=s(a)||a);return a})([hr("qd-spinner")],Un);var Hn=Object.defineProperty,Bn=Object.getOwnPropertyDescriptor,Fn=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Bn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Hn(r,n,a),a};let Vn=class extends ur{constructor(){super(...arguments),this.open=!1,this.expected="plain",this.found="plain",this.dbName="",this.releaseId="",this.dialogState="password",this.password="",this.error="",this.migrationResult=null,this.handleModalClose=()=>{this.dispatchEvent(new CustomEvent("qd:migration-cancel",{bubbles:!0,composed:!0}))},this.handleInput=t=>{const r=t.target;this.password=r.value,this.error&&(this.error="")},this.handleSubmit=async t=>{if(t.preventDefault(),!this.password.trim())return;await this.validatePassword(this.password)?await this.runMigration():this.error||(this.error="Incorrect instructor password")},this.handleContinue=()=>{this.dispatchEvent(new CustomEvent("qd:migration-complete",{detail:this.migrationResult,bubbles:!0,composed:!0}))},this.handleCancel=()=>{this.dispatchEvent(new CustomEvent("qd:migration-cancel",{bubbles:!0,composed:!0}))}}updated(t){t.has("open")&&this.open&&(this.dialogState="password",this.password="",this.error="",this.migrationResult=null,this.updateComplete.then(()=>{this.passwordInput?.focus()}))}async validatePassword(t){return ne()?oe(t):(this.error="Instructor password not configured",!1)}async runMigration(){this.dialogState="migrating",this.error="";try{const t="decrypt",r=await Rn(this.dbName,t,{releaseId:this.releaseId,dryRun:!1});if(r.errors.length>0)return this.dialogState="error",void(this.error=`Migration completed with ${r.errors.length} error(s). Some records may not have been migrated.`);this.migrationResult={migrated:r.migrated,skipped:r.skipped},this.dialogState="success"}catch(t){this.dialogState="error",this.error=`Migration failed: ${t instanceof Error?t.message:"Unknown error"}`}}render(){return er`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">Database Migration Required</span>

        ${this.open?this.renderContent():rr}
      </qd-modal>
    `}renderContent(){switch(this.dialogState){case"password":return this.renderPasswordForm();case"migrating":return this.renderMigrating();case"error":return this.renderError();case"success":return this.renderSuccess()}}renderPasswordForm(){return er`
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

          ${this.error?er`<div class="error-message">${this.error}</div>`:rr}

          <div class="button-row">
            <button type="button" class="secondary" @click=${this.handleCancel}>Cancel</button>
            <button type="submit" class="primary">Migrate Database</button>
          </div>
        </form>
      </div>
    `}renderMigrating(){return er`
      <div class="migration-content">
        <div class="migrating-state">
          <qd-spinner></qd-spinner>
          <p>Migrating database records...</p>
          <p class="format-info">Please wait, do not close this window.</p>
        </div>
      </div>
    `}renderError(){return er`
      <div class="migration-content">
        <div class="error-message">${this.error}</div>

        <div class="button-row">
          <button type="button" class="secondary" @click=${this.handleCancel}>Cancel</button>
          <button type="button" class="primary" @click=${()=>this.dialogState="password"}>
            Try Again
          </button>
        </div>
      </div>
    `}renderSuccess(){return er`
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
    `}};Vn.styles=[zn],Fn([fr({type:Boolean,reflect:!0})],Vn.prototype,"open",2),Fn([fr({type:String})],Vn.prototype,"expected",2),Fn([fr({type:String})],Vn.prototype,"found",2),Fn([fr({type:String})],Vn.prototype,"dbName",2),Fn([fr({type:String})],Vn.prototype,"releaseId",2),Fn([br()],Vn.prototype,"dialogState",2),Fn([br()],Vn.prototype,"password",2),Fn([br()],Vn.prototype,"error",2),Fn([br()],Vn.prototype,"migrationResult",2),Fn([vr('input[type="password"]')],Vn.prototype,"passwordInput",2),Vn=Fn([hr("qd-migration-dialog")],Vn);const Qn={login:{title:"Login Help",body:'<p>Enter <strong>Name</strong> and <strong>Service ID</strong> to log in.  Provide a new <strong>4-digit PIN</strong> if this is your first visit to this release of this document, otherwise use the PIN you previously created. Your instructor is able to reset PINs.  See the <b>Feedback</b> page for more support.</p><p> <strong>Instructors:</strong> click "Instructor" for instructor login page (password accompanies distribution).</p>'},status:{title:"Student View",body:'<p>Page badges in the contents:<ul><li><strong style="color:var(--qd-color-success-strong, #2e7d32)">Green</strong>: every question on the page answered correctly</li><li><strong style="color:var(--qd-color-warning-strong, #b26a00)">Amber</strong>: started, with some questions unanswered or incorrect</li><li><strong style="color:var(--qd-color-danger-strong, #c62828)">Red</strong>: not started</li></ul></p><p>On a quiz page, each answer shows <strong>✓ Correct</strong> or <strong>✗ Incorrect</strong>. You can change an answer at any time.</p><p>The <b>Test progress</b> panel counts the questions you have answered and how many are correct.</p>'},instructor:{title:"Instructor Tools",body:"<p><ul><li><strong>Show current answers</strong>: Toggle for display of student answers for the current page.</li><li><strong>View All Scores</strong>: View table scores for all students.</li><li><strong>Reset PIN</strong>: Reset student PINs.</li><li><strong>Export CSV</strong>: CSV download of all scores/answers.</li><li><strong>Save backup</strong>: Save every student record to a file. Clearing browser data deletes the class, so save one after each session and keep it safe.</li><li><strong>Restore backup</strong>: Load a saved backup into this browser. Newer work already in the browser is kept.</li><li><strong>Erase All Data</strong>: Clear all stored student data.</li></ul></p>"}};function Kn(t){return Qn[t]}var Wn=Object.defineProperty,Jn=Object.getOwnPropertyDescriptor,Yn=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Jn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Wn(r,n,a),a};let Xn=class extends ur{constructor(){super(...arguments),this.title="Sonar Quiz System",this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.isRegistered=null,this.pendingPin="",this.helpOpen=!1,this.sessionNotice="",this.showMigrationDialog=!1,this.migrationError=null,this.pendingLoginData=null,this.authService=new AuthService,this.handleLoginEvent=()=>{this.sessionNotice="",this.updateVisibility()},this.handleLogoutEvent=()=>{this.name="",this.serviceId="",this.errorMessage="",this.isSubmitting=!1,this.pin="",this.lockoutUntil=0,this.touched=new Set,this.helpOpen=!1,this.isRegistered=null,this.pendingPin="",this.takeSessionExpiredNotice(),this.updateVisibility()},this.handleLockoutExpired=()=>{this.lockoutUntil=0},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1},this.handleMigrationComplete=()=>{if(this.showMigrationDialog=!1,this.migrationError=null,this.pendingLoginData){const{serviceId:t,name:r,release:n}=this.pendingLoginData;this.pendingLoginData=null,this.retryLoginAfterMigration(t,r,n)}},this.handleMigrationCancel=()=>{this.showMigrationDialog=!1,this.migrationError=null,this.pendingLoginData=null,this.errorMessage="Data migration cancelled. Please contact your instructor for assistance.",this.isSubmitting=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.takeSessionExpiredNotice(),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:login",this.handleLoginEvent)}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.registrationTimer),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:login",this.handleLoginEvent)}takeSessionExpiredNotice(){if(null===sessionStorage.getItem(Z.SESSION_EXPIRED))return;sessionStorage.removeItem(Z.SESSION_EXPIRED);const t=Math.round(10);this.sessionNotice=`Your session ended after ${t} minutes without activity. Log in again to continue.`}firstUpdated(){this.setAttribute("data-ready","")}updateVisibility(){this.toggleAttribute("data-show",!le()&&!ue())}isLockedOut(){return this.lockoutUntil>Date.now()}render(){return er`
      <div class="login-container">
        <div class="header-row">
          <div class="message-slot">
            ${this.errorMessage?er`<div class="error-message" role="alert">${this.errorMessage}</div>`:this.validationHint?er`<div class="hint-message" role="status">${this.validationHint}</div>`:""}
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

        ${this.sessionNotice?er`<div class="notice-message" role="status">${this.sessionNotice}</div>`:""}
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
        .title=${Kn("login").title}
        .content=${Kn("login").body}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
      <qd-migration-dialog
        .open=${this.showMigrationDialog}
        .expected=${this.migrationError?.expected??"plain"}
        .found=${this.migrationError?.found??"plain"}
        .dbName=${this.pendingLoginData?.dbName??""}
        .releaseId=${this.pendingLoginData?.release??""}
        @qd:migration-complete=${this.handleMigrationComplete}
        @qd:migration-cancel=${this.handleMigrationCancel}
      ></qd-migration-dialog>
    `}handleNameInput(t){this.name=t.target.value,this.errorMessage="",this.touch("name")}handleServiceIdInput(t){this.serviceId=t.target.value,this.errorMessage="",this.touch("serviceId"),this.pendingPin="",this.scheduleRegistrationCheck()}scheduleRegistrationCheck(){window.clearTimeout(this.registrationTimer),this.isRegistered=null;const t=this.serviceId.trim();/^[a-zA-Z0-9]{2,10}$/.test(t)&&(this.registrationTimer=window.setTimeout(()=>{this.checkRegistration(t)},300))}async checkRegistration(t){let r=null;try{const n=q();r=n?await this.authService.isRegistered(t,n,x()):null}catch{r=null}t===this.serviceId.trim()&&(this.isRegistered=r)}get submitLabel(){return this.pendingPin?"Confirm":!1===this.isRegistered?"Create":"Login"}handlePinInput(t){this.pin=t.target.value.replace(/\D/g,""),this.errorMessage="",this.touch("pin")}touch(t){this.touched.has(t)||(this.touched=new Set([...this.touched,t]))}get fieldErrors(){const t=ct(this.name,this.serviceId,this.pin),r={};for(const n of this.touched)t[n]&&(r[n]=t[n]);return r}isValid(){return 0===function(t,r,n){const o=[];t&&""!==t.trim()||o.push("Name required"),r?/^[a-zA-Z0-9]{2,10}$/.test(r)||o.push("Service ID must be 2-10 alphanumeric characters"):o.push("Service ID required");n?/^\d{4}$/.test(n)||o.push("PIN must be exactly 4 digits"):o.push("PIN required");return o}(this.name,this.serviceId,this.pin).length}get validationHint(){return this.pendingPin?"Re-enter your PIN to confirm":this.name||this.serviceId||this.pin?Object.values(ct(this.name,this.serviceId,this.pin)).join(" · "):""}async handleStudentLogin(t){if(t.preventDefault(),!this.isValid())return this.touched=new Set(["name","serviceId","pin"]),void(this.errorMessage="Please enter name, service ID, and 4-digit PIN");if(null!==this.isRegistered||this.pendingPin||await this.checkRegistration(this.serviceId.trim()),this.pendingPin){if(this.pin!==this.pendingPin)return this.pendingPin="",this.pin="",void(this.errorMessage="PINs did not match. Please enter your PIN again.");this.pendingPin=""}else if(!1===this.isRegistered)return this.pendingPin=this.pin,this.pin="",void(this.errorMessage="");this.isSubmitting=!0,this.errorMessage="";const r=q();if(!r)return this.errorMessage="Release not found (missing publication title element)",void(this.isSubmitting=!1);const n=this.serviceId.trim(),o=this.name.trim(),s=x(),a=this.pin,d=await this.authService.loginStudent({serviceId:n,name:o,pin:a,release:r,dbName:s});if("needs-migration"===d.kind)return this.migrationError=d.error,this.pendingLoginData={serviceId:n,name:o,release:r,pin:a,dbName:s},this.showMigrationDialog=!0,void(this.isSubmitting=!1);this.applyLoginResult(d)}applyLoginResult(t){switch(t.kind){case"pin-created":this.dispatchPinEvent("qd:pin-created",t.serviceId),this.completeLogin(t.serviceId,t.name,t.release);break;case"pin-verified":this.dispatchPinEvent("qd:pin-verified",t.serviceId),this.completeLogin(t.serviceId,t.name,t.release);break;case"lockout":this.lockoutUntil=Date.now()+t.lockoutMs,this.errorMessage="",this.isSubmitting=!1;break;case"bad-pin":this.errorMessage=`Incorrect PIN. ${t.remaining} attempt${1!==t.remaining?"s":""} remaining`,this.pin="",this.isSubmitting=!1;break;case"error":this.errorMessage=t.message,this.isSubmitting=!1}}dispatchPinEvent(t,r){this.dispatchEvent(new CustomEvent(t,{detail:{serviceId:r,timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}async retryLoginAfterMigration(t,r,n){this.isSubmitting=!0,this.errorMessage="";const o=await this.authService.retryAfterMigration({serviceId:t,name:r,pin:this.pin,release:n,dbName:x()});this.applyLoginResult(o)}completeLogin(t,r,n){(new SessionService).createSession(t,r,n);const o={serviceId:t,name:r,release:n,role:"student"};this.dispatchEvent(new CustomEvent("qd:login",{detail:o,bubbles:!0,composed:!0})),this.pin="",this.isSubmitting=!1,this.updateVisibility()}};Xn.styles=Vr,Yn([fr({type:String})],Xn.prototype,"title",2),Yn([br()],Xn.prototype,"name",2),Yn([br()],Xn.prototype,"serviceId",2),Yn([br()],Xn.prototype,"errorMessage",2),Yn([br()],Xn.prototype,"isSubmitting",2),Yn([br()],Xn.prototype,"pin",2),Yn([br()],Xn.prototype,"lockoutUntil",2),Yn([br()],Xn.prototype,"touched",2),Yn([br()],Xn.prototype,"isRegistered",2),Yn([br()],Xn.prototype,"pendingPin",2),Yn([br()],Xn.prototype,"helpOpen",2),Yn([br()],Xn.prototype,"sessionNotice",2),Yn([br()],Xn.prototype,"showMigrationDialog",2),Yn([br()],Xn.prototype,"migrationError",2),Yn([br()],Xn.prototype,"pendingLoginData",2),Xn=Yn([hr("qd-login")],Xn);var Zn=Object.defineProperty,Gn=Object.getOwnPropertyDescriptor,eo=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Gn(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Zn(r,n,a),a};let to=class extends ur{constructor(){super(...arguments),this.answered=0,this.correct=0,this.questionTotal=void 0,this.statusColor="red",this.name="",this.serviceId="",this.helpOpen=!1,this.handleStateChanged=()=>{this.loadCache()},this.handleLogin=()=>{this.updateVisibility(),this.loadCache()},this.handleCacheRebuild=()=>{this.loadCache()},this.handleLogoutEvent=()=>{this.updateVisibility()},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility(),this.loadCache(),document.addEventListener("qd:state-changed",this.handleStateChanged),document.addEventListener("qd:login",this.handleLogin),document.addEventListener("qd:logout",this.handleLogoutEvent),document.addEventListener("qd:cache-rebuild",this.handleCacheRebuild)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:state-changed",this.handleStateChanged),document.removeEventListener("qd:login",this.handleLogin),document.removeEventListener("qd:logout",this.handleLogoutEvent),document.removeEventListener("qd:cache-rebuild",this.handleCacheRebuild)}render(){const t=this.serviceId.slice(-4);return er`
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
            ${r=this.answered,n=this.correct,o=this.questionTotal,`${void 0!==o?`${r} of ${o} answered`:`${r} answered`} · ${n} correct`}
          </div>
        </div>
      </div>
      <qd-help-popup
        .open=${this.helpOpen}
        .title=${Kn("status").title}
        .content=${Kn("status").body}
        @qd:modal-close=${this.handleHelpClose}
      ></qd-help-popup>
    `;var r,n,o}loadCache(){const t=W(Z.SESSION);t?(this.name=t.name||"",this.serviceId=t.serviceId||""):(this.name="",this.serviceId=""),this.questionTotal=v();const r=W(Z.CACHE);var n,o,s;this.answered=r?.totals.answered??0,this.correct=r?.totals.correct??0,this.statusColor=(n=this.answered,o=this.correct,s=this.questionTotal,0===n?"red":void 0!==s&&o>=s?"green":"amber")}updateVisibility(){this.toggleAttribute("data-show",le()&&!ue())}handleLogout(){const t=W(Z.SESSION);(new SessionService).clearSession();const r=new CustomEvent("qd:logout",{detail:{serviceId:t?.serviceId||"unknown"},bubbles:!0,composed:!0});this.dispatchEvent(r)}};to.styles=vt`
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
  `,eo([br()],to.prototype,"answered",2),eo([br()],to.prototype,"correct",2),eo([br()],to.prototype,"questionTotal",2),eo([br()],to.prototype,"statusColor",2),eo([br()],to.prototype,"name",2),eo([br()],to.prototype,"serviceId",2),eo([br()],to.prototype,"helpOpen",2),to=eo([hr("qd-status")],to);const ro=vt`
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
`;var no=Object.defineProperty,oo=Object.getOwnPropertyDescriptor,so=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?oo(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&no(r,n,a),a};let io=class extends ur{constructor(){super(...arguments),this.password="",this.error="",this.remainingSeconds=0,this.rateLimiter=new RateLimiter(G-1),this.handlePasswordInput=t=>{const r=t.target;this.password=r.value,this.error=""},this.handleSubmit=async t=>{t.preventDefault();if(!this.rateLimiter.attempt())return this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),this.startCountdown(),void(this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`);try{if(!ne())throw new Error("Instructor password hash not configured");await ce(this.password)?(this.rateLimiter.reset(),this.password="",this.error="",Ge(this,"qd:instructor-unlock",{})):(this.rateLimiter.recordFailure(),this.error="Invalid password",this.password="")}catch{this.error="Authentication failed",this.password=""}}}disconnectedCallback(){super.disconnectedCallback(),this.countdownInterval&&window.clearInterval(this.countdownInterval)}startCountdown(){this.countdownInterval&&window.clearInterval(this.countdownInterval),this.countdownInterval=window.setInterval(()=>{this.remainingSeconds=this.rateLimiter.getRemainingSeconds(),0===this.remainingSeconds?(this.countdownInterval&&(window.clearInterval(this.countdownInterval),this.countdownInterval=void 0),this.error=""):this.error=`Too many attempts. Try again in ${this.remainingSeconds}s`},1e3)}render(){const t=this.remainingSeconds>0;return er`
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

          ${this.error?er`<div class="error" role="alert" aria-live="polite">${this.error}</div>`:""}

          <button type="submit" class="primary" ?disabled=${t||!this.password}>
            ${t?`Locked (${this.remainingSeconds}s)`:"Unlock"}
          </button>
        </form>
      </div>
    `}};io.styles=ro,so([br()],io.prototype,"password",2),so([br()],io.prototype,"error",2),so([br()],io.prototype,"remainingSeconds",2),io=so([hr("qd-instructor-unlock")],io);var ao=Object.defineProperty,co=Object.getOwnPropertyDescriptor,lo=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?co(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&ao(r,n,a),a};let uo=class extends ur{constructor(){super(...arguments),this.open=!1,this.students=[],this.handleModalClose=()=>{this.open=!1,this.dispatchEvent(new CustomEvent("close"))}}render(){return er`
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
          ${0===this.students.length?er`<p class="empty-message">No student data available.</p>`:this.renderScoresTable()}
        </div>
      </qd-modal>
    `}renderScoresTable(){const t=[...this.students].sort((t,r)=>t.name.localeCompare(r.name));return er`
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
    `}renderStudentRow(t){const r=this.calculateSummary(t),n=Object.entries(t.pages);return er`
      <tr class="student-row">
        <td>${r.name}</td>
        <td>${r.serviceId}</td>
        <td>${this.answeredText(r.attempted)}</td>
        <td class=${this.getScoreClass(r)}>
          ${r.attempted>0?`${r.correct} (${r.percentage}% of answered)`:"0"}
        </td>
        <td>${this.firstTimeText(t)}</td>
        <td>
          ${0===n.length?er`<span class="no-answers">—</span>`:er`
                <div class="answers-cell">
                  ${n.map(([t,r])=>er`
                      <div class="page-row">
                        <span class="page-name">${t}</span>
                        <div class="page-answers">
                          ${r.analysis?er`<span class="analysis-badge"
                                >${this.analysisSummary(r.analysis)}</span
                              >`:""}
                          ${r.answers.map((t,r)=>t&&""!==t.answer.trim()?er`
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
    `}analysisSummary(t){const r=Qe(t);return void 0!==t.totalCells?`Analysis: ${r} of ${t.totalCells} cells`:`Analysis: ${r} cell${1===r?"":"s"}`}answeredText(t){const r=v();return void 0!==r?`${t} of ${r}`:String(t)}firstTimeText(t){const{tracked:r,correctFirstTime:n,untracked:o}=function(t){let r=0,n=0,o=0;for(const s of Object.values(t.pages))for(const t of s.answers??[])t&&""!==t.answer.trim()&&(void 0===t.firstSuccess?o++:(r++,t.firstSuccess&&n++));return{tracked:r,correctFirstTime:n,untracked:o}}(t);if(0===r)return"–";const s=`${n} of ${r}`;return o>0?`${s} (${o} older answer${1===o?"":"s"} –)`:s}getScoreClass(t){return 0===t.attempted?"":100===t.percentage?"score-perfect":0===t.percentage?"score-zero":""}calculateSummary(t){const r=t.attempted>0?Math.round(t.correct/t.attempted*100):0;return{serviceId:t.serviceId,name:t.name,attempted:t.attempted,correct:t.correct,percentage:r}}show(){this.open=!0}close(){this.open=!1}};uo.styles=vt`
    :host {
      display: contents;
    }
  `,lo([fr({type:Boolean,reflect:!0})],uo.prototype,"open",2),lo([fr({type:Array})],uo.prototype,"students",2),uo=lo([hr("qd-scores-modal")],uo);var po=Object.defineProperty,ho=Object.getOwnPropertyDescriptor,go=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?ho(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&po(r,n,a),a};let mo=class extends ur{constructor(){super(...arguments),this.students=[],this.showModal=!1,this.handleClose=()=>{this.dispatchEvent(new CustomEvent("close"))}}render(){return er`
      <qd-scores-modal
        .open=${this.showModal}
        .students=${this.students}
        @close=${this.handleClose}
      ></qd-scores-modal>
    `}};mo.styles=ro,go([fr({type:Array})],mo.prototype,"students",2),go([fr({type:Boolean})],mo.prototype,"showModal",2),mo=go([hr("qd-instructor-scores")],mo);var fo=Object.defineProperty,bo=Object.getOwnPropertyDescriptor,vo=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?bo(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&fo(r,n,a),a};let yo=class extends ur{constructor(){super(...arguments),this.students=[],this.handleExport=()=>{const t=this.generateCSV(),r=new Blob([t],{type:"text/csv;charset=utf-8;"}),n=URL.createObjectURL(r),o=document.createElement("a");o.href=n;const s=(new Date).toISOString().replace(/[:.]/g,"-").slice(0,19);o.download=`quiz-data-${s}.csv`,document.body.appendChild(o),o.click(),document.body.removeChild(o),URL.revokeObjectURL(n)}}escapeCSVField(t){let r=String(t);return/^[=+\-@\t\r]/.test(r)&&(r=`'${r}`),r.includes(",")||r.includes('"')||r.includes("\n")?`"${r.replace(/"/g,'""')}"`:r}generateCSV(){const t=[];t.push("Service ID,Name,Release,Page ID,Question Index,Answer,Success,Timestamp,Kind,Attempts,First Attempt Correct");for(const r of this.students){const n=[r.serviceId,r.name,r.release];for(const[o,s]of Object.entries(r.pages)){(s.answers||[]).forEach((r,s)=>{r&&""!==r.answer.trim()&&t.push(this.csvRow([...n,o,s,r.answer,r.success,r.timestamp,"quiz",r.attempts??"",r.firstSuccess??""]))});const r=s.analysis;if(r)for(const[s,a]of Object.entries(r.cells))""!==a.trim()&&t.push(this.csvRow([...n,o,r.labels?.[s]??s,a,"",r.lastEdited??"","analysis","",""]))}}return t.join("\n")}csvRow(t){return t.map(t=>this.escapeCSVField(t)).join(",")}render(){const t=this.students.length>0&&this.students.some(t=>t.attempted>0||Object.values(t.pages).some(t=>Qe(t.analysis)>0)),r=t?`Export ${this.students.length} student${1===this.students.length?"":"s"} to CSV`:this.students.length>0?"No answers to export (students have not answered any questions)":"No data to export";return er`
      <button
        @click=${this.handleExport}
        ?disabled=${!t}
        class="primary compact"
        title=${r}
      >
        Export CSV
      </button>
    `}};yo.styles=ro,vo([fr({type:Array})],yo.prototype,"students",2),yo=vo([hr("qd-instructor-export")],yo);const wo="browsertest-backup";function xo(t){return"object"==typeof t&&null!==t&&!Array.isArray(t)}function qo(t,r){let n;try{n=JSON.parse(t)}catch{return{ok:!1,error:"This is not a BrowserTest backup file."}}if(!xo(n)||n.format!==wo||!Array.isArray(n.students))return{ok:!1,error:"This is not a BrowserTest backup file."};if(1!==n.version)return{ok:!1,error:"This backup was made by a different version of BrowserTest and cannot be read."};if(n.release!==r)return{ok:!1,error:`This backup is for "${String(n.release)}", not "${r}".`};const o=n.students,s=o.findIndex(t=>!function(t,r){return xo(t)&&"string"==typeof t.serviceId&&""!==t.serviceId&&"string"==typeof t.name&&t.release===r&&"number"==typeof t.schema&&"string"==typeof t.updated&&xo(t.pages)}(t,r));return-1!==s?{ok:!1,error:`Student ${s+1} in the backup is damaged. Nothing was restored.`}:{ok:!0,backup:{format:wo,version:1,release:r,savedAt:"string"==typeof n.savedAt?n.savedAt:"",students:o}}}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */
const So=2;class i{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,r,n){this._$Ct=t,this._$AM=r,this._$Ci=n}_$AS(t,r){return this.update(t,r)}update(t,r){return this.render(...r)}}
/**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   */class e extends i{constructor(t){if(super(t),this.it=rr,t.type!==So)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===rr||null==t)return this._t=void 0,this.it=t;if(t===tr)return t;if("string"!=typeof t)throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;const r=[t];return r.raw=r,this._t={_$litType$:this.constructor.resultType,strings:r,values:[]}}}e.directiveName="unsafeHTML",e.resultType=1;const $o=(t=>(...r)=>({_$litDirective$:t,values:r}))(e);var Eo=Object.defineProperty,ko=Object.getOwnPropertyDescriptor,Co=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?ko(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Eo(r,n,a),a};const Io="padding: 8px 0;",Ao="font-size: 14px; color: var(--qd-color-text, #333); line-height: 1.5; margin-bottom: 16px;",Oo="display: block; font-size: 13px; color: var(--qd-color-text, #333); margin: 0 0 4px;",To="width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid var(--qd-color-border, #ccc); border-radius: 4px; font-size: 14px; margin-bottom: 16px;",Po="display: flex; gap: 8px; justify-content: flex-end;",No="padding: 8px 16px; border: none; border-radius: 4px; font-size: 13px; font-weight: 500; cursor: pointer;",Lo="background: var(--qd-color-surface-muted, #e0e0e0); color: var(--qd-color-text, #333);",Do="background: var(--qd-color-primary, #0066cc); color: var(--qd-color-on-accent, white);",Ro="background: var(--qd-color-danger, #d32f2f); color: var(--qd-color-on-accent, white);",_o="background: var(--qd-color-surface-muted, #ccc); color: var(--qd-color-on-accent, white); cursor: not-allowed;";let zo=class extends ur{constructor(){super(...arguments),this.open=!1,this.title="Confirm",this.message="",this.confirmText="Confirm",this.cancelText="Cancel",this.destructive=!1,this.requirePassword=!1,this.password="",this.handleModalClose=()=>{this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))},this.handleConfirm=()=>{if(this.requirePassword&&!this.password)return;const t=this.password;this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:confirm",{detail:this.requirePassword?{password:t}:void 0,bubbles:!0,composed:!0}))},this.handlePasswordInput=t=>{this.password=t.target.value},this.handleCancel=()=>{this.password="",this.close(),this.dispatchEvent(new CustomEvent("qd:cancel",{bubbles:!0,composed:!0}))}}show(){this.open=!0}close(){this.open=!1}get confirmBlocked(){return this.requirePassword&&!this.password}render(){return er`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header">${this.title}</span>

        <div class="confirm-content" style=${Io}>
          <div class="message" style=${Ao}>${$o(this.message)}</div>

          ${this.requirePassword?er`<label
                  class="password-label"
                  for="qd-confirm-password"
                  style=${Oo}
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
                  style=${To}
                />`:rr}

          <div class="button-row" style=${Po}>
            ${this.cancelText?er`<button
                  type="button"
                  class="cancel-btn"
                  style=${No+Lo}
                  @click=${this.handleCancel}
                >
                  ${this.cancelText}
                </button>`:rr}
            <button
              type="button"
              class="confirm-btn ${this.destructive?"destructive":""}"
              style=${No+(this.confirmBlocked?_o:this.destructive?Ro:Do)}
              ?disabled=${this.confirmBlocked}
              @click=${this.handleConfirm}
            >
              ${this.confirmText}
            </button>
          </div>
        </div>
      </qd-modal>
    `}};zo.styles=vt`
    :host {
      display: contents;
    }
  `,Co([fr({type:Boolean,reflect:!0})],zo.prototype,"open",2),Co([fr({type:String})],zo.prototype,"title",2),Co([fr({type:String})],zo.prototype,"message",2),Co([fr({type:String})],zo.prototype,"confirmText",2),Co([fr({type:String})],zo.prototype,"cancelText",2),Co([fr({type:Boolean})],zo.prototype,"destructive",2),Co([fr({type:Boolean})],zo.prototype,"requirePassword",2),Co([br()],zo.prototype,"password",2),zo=Co([hr("qd-confirm-dialog")],zo);var Mo=Object.defineProperty,jo=Object.getOwnPropertyDescriptor,Uo=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?jo(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Mo(r,n,a),a};let Ho=class extends ur{constructor(){super(...arguments),this.students=[],this.pending=null,this.notice=null,this.handleSave=async()=>{const t=this.release;if(!t)return void this.show("Log in as instructor again to save a backup.","error");let r;try{r=await Xe().getStudentsByRelease(t)}catch{return void this.show("The student records could not be read. No backup was saved.","error")}const n=JSON.stringify(function(t,r,n=new Date){return{format:wo,version:1,release:t,savedAt:n.toISOString(),students:r}}(t,r),null,2),o=URL.createObjectURL(new Blob([n],{type:"application/json"})),s=document.createElement("a");s.href=o,s.download=function(t,r=new Date){const n=t.replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"release",o=r.toISOString().replace(/[:.]/g,"-").slice(0,19);return`${wo}-${n}-${o}.json`}(t),document.body.appendChild(s),s.click(),s.remove(),URL.revokeObjectURL(o);const a=r.length;this.show(`Backup of ${a} student${1===a?"":"s"} saved. Keep the file safe.`,"ok")},this.handleRestoreRequest=()=>{this.fileInput.value="",this.fileInput.click()},this.handleFileChosen=async()=>{const t=this.fileInput.files?.[0];t&&this.readBackup(await t.text())},this.handleCancel=()=>{this.pending=null},this.handleConfirm=async t=>{const r=this.pending;if(this.pending=null,!r)return;const n=await ae(t.detail.password);if(n.ok)try{const t=Xe(),n=function(t,r){const n=new Map(t.map(t=>[t.serviceId,t])),o=[];let s=0;for(const a of r){const t=n.get(a.serviceId);!t||Date.parse(a.updated)>Date.parse(t.updated)?o.push(a):s++}return{write:o,keptNewer:s}}(await t.getStudentsByRelease(r.release),r.students);for(const r of n.write)await t.restoreStudentRecord(r);const o=n.write.length,s=n.keptNewer?` ${n.keptNewer} already had newer work in this browser and ${1===n.keptNewer?"was":"were"} left as they are.`:"";this.show(`Restored ${o} student${1===o?"":"s"}.${s}`,"ok"),o>0&&Ge(this,"qd:data-restored",{restored:o})}catch{this.show("The backup could not be restored. The browser data was not changed.","error")}else this.show(`${de(n)} Nothing was restored.`,"error")}}disconnectedCallback(){super.disconnectedCallback(),window.clearTimeout(this.noticeTimer)}get release(){return W(Z.SESSION)?.release??null}show(t,r){this.notice={text:t,kind:r},window.clearTimeout(this.noticeTimer),this.noticeTimer=window.setTimeout(()=>{this.notice=null},5e3)}readBackup(t){const r=this.release;if(!r)return void this.show("Log in as instructor again to restore a backup.","error");const n=qo(t,r);n.ok?this.pending=n.backup:this.show(n.error,"error")}confirmMessage(t){const r=t.students.length;return`Restore ${r} student${1===r?"":"s"} from this backup${Number.isNaN(Date.parse(t.savedAt))?"":` saved ${new Date(t.savedAt).toLocaleString()}`}?<br><span style="font-size: 12px; color: var(--qd-color-text-muted, #666);">A student whose work in this browser is newer than the backup is left as it is.</span>`}render(){const t="error"===this.notice?.kind?"var(--qd-color-danger, #dc3545)":"var(--qd-color-success, #28a745)";return er`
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

      ${this.notice?er`<div
            role=${"error"===this.notice.kind?"alert":"status"}
            style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${t}; color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
          >
            ${this.notice.text}
          </div>`:""}
    `}};Ho.styles=ro,Uo([fr({type:Array})],Ho.prototype,"students",2),Uo([br()],Ho.prototype,"pending",2),Uo([br()],Ho.prototype,"notice",2),Uo([vr('input[type="file"]')],Ho.prototype,"fileInput",2),Ho=Uo([hr("qd-instructor-backup")],Ho);var Bo=Object.defineProperty,Fo=Object.getOwnPropertyDescriptor,Vo=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Fo(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Bo(r,n,a),a};let Qo=class extends ur{constructor(){super(...arguments),this.showConfirmDialog=!1,this.confirmText="",this.password="",this.checking=!1,this.error="",this.success="",this.modalContainer=null,this.handleKeydown=t=>{"Escape"===t.key&&this.showConfirmDialog&&this.handleCancelClear()},this.handleClearRequest=()=>{this.showConfirmDialog=!0,this.confirmText="",this.password="",this.error="",this.success=""},this.handleCancelClear=()=>{this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error=""},this.handleConfirmInput=t=>{const r=t.target;this.confirmText=r.value},this.handlePasswordInput=t=>{this.password=t.target.value,this.error=""},this.handleConfirmClear=async()=>{if("DELETE ALL DATA"!==this.confirmText)return void(this.error="Confirmation text does not match");this.checking=!0;const t=await ae(this.password);if(this.checking=!1,!t.ok)return this.error=de(t),void(this.password="");try{await Xe().clearAll(),Y(),Ge(this,"qd:data-cleared",{}),this.success="All quiz data cleared successfully",this.showConfirmDialog=!1,this.confirmText="",this.password="",this.error="",setTimeout(()=>{this.success=""},3e3)}catch{this.error="Failed to clear data"}}}disconnectedCallback(){super.disconnectedCallback(),this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown)}updated(t){super.updated(t),t.has("showConfirmDialog")&&(this.showConfirmDialog?(this.renderModalToBody(),document.addEventListener("keydown",this.handleKeydown),this.modalContainer?.querySelector("input")?.focus()):(this.removeModalFromBody(),document.removeEventListener("keydown",this.handleKeydown))),this.showConfirmDialog&&(t.has("confirmText")||t.has("password")||t.has("checking")||t.has("error"))&&this.renderModalToBody()}renderModalToBody(){this.modalContainer||(this.modalContainer=document.createElement("div"),this.modalContainer.className="qd-manage-modal-container",document.body.appendChild(this.modalContainer)),cr(this.renderConfirmDialog(),this.modalContainer)}removeModalFromBody(){this.modalContainer&&(this.modalContainer.remove(),this.modalContainer=null)}render(){return er`
      <button
        @click=${this.handleClearRequest}
        class="danger outline-danger compact"
        title="Clear all student quiz data and progress"
      >
        Erase All Data
      </button>

      ${this.success?er`
            <div
              style="position: fixed; top: 20px; right: 20px; background: var(--qd-color-success, #28a745); color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
            >
              ${this.success}
            </div>
          `:""}
    `}renderConfirmDialog(){const t="DELETE ALL DATA"===this.confirmText&&this.password.length>0&&!this.checking;return er`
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

          ${this.error?er`<div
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
    `}};async function Ko(t){const r=x();if(!r)return{ok:!1,error:`Database name not configured. Add <span id="${m}">dbName</span> to page.`};try{const n=Fe(r);await n.init();const o=function(t){const{pinSalt:r,pinIterations:n,pinKdf:o,...s}=t;return{...s,pinHash:"",pinResetAt:(new Date).toISOString()}}(t);await n.saveStudent(o);const s={eventId:crypto.randomUUID(),serviceId:t.serviceId,resetBy:"instructor",resetAt:(new Date).toISOString(),release:t.release};return await n.saveAuditEvent(s),{ok:!0,updated:o}}catch(n){return console.error("PIN reset error:",n),{ok:!1,error:"Failed to reset PIN. Please try again."}}}Qo.styles=ro,Vo([br()],Qo.prototype,"showConfirmDialog",2),Vo([br()],Qo.prototype,"confirmText",2),Vo([br()],Qo.prototype,"password",2),Vo([br()],Qo.prototype,"checking",2),Vo([br()],Qo.prototype,"error",2),Vo([br()],Qo.prototype,"success",2),Qo=Vo([hr("qd-instructor-manage")],Qo);var Wo=Object.defineProperty,Jo=Object.getOwnPropertyDescriptor,Yo=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Jo(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Wo(r,n,a),a};let Xo=class extends ur{constructor(){super(...arguments),this.students=[],this.actionLabel="Select",this.searchText="",this.handleSearchInput=t=>{this.searchText=t.target.value}}get filteredStudents(){const t=this.searchText.toLowerCase().trim();return t?this.students.filter(r=>r.name.toLowerCase().includes(t)||r.serviceId.toLowerCase().includes(t)):this.students}emitSelect(t){this.dispatchEvent(new CustomEvent("select",{detail:t,bubbles:!0,composed:!0}))}render(){const t=this.filteredStudents;return er`
      <input
        type="text"
        class="search-input"
        placeholder="Search by name or ID..."
        .value=${this.searchText}
        @input=${this.handleSearchInput}
      />
      <div class="student-table-container">
        ${0===t.length?er`<div class="empty-message">
              ${this.searchText?"No matching students":"No students found"}
            </div>`:er`<table class="student-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Service ID</th>
                  <th>${this.actionLabel}</th>
                </tr>
              </thead>
              <tbody>
                ${t.map(t=>er`<tr>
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
    `}};Xo.styles=vt`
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
  `,Yo([fr({type:Array})],Xo.prototype,"students",2),Yo([fr({type:String})],Xo.prototype,"actionLabel",2),Yo([br()],Xo.prototype,"searchText",2),Xo=Yo([hr("qd-student-table")],Xo);var Zo=Object.defineProperty,Go=Object.getOwnPropertyDescriptor,es=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?Go(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&Zo(r,n,a),a};let ts=class extends ur{constructor(){super(...arguments),this.students=[],this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage="",this.handleModalClose=()=>{this.confirmDialogOpen||(this.close(),this.dispatchEvent(new CustomEvent("close")))},this.handleResetClick=t=>{this.confirmingStudent=t,this.confirmDialogOpen=!0},this.handleConfirmReset=t=>{const r=this.confirmingStudent;r&&this.verifyThenReset(r,t.detail?.password??"")},this.handleCancelReset=()=>{this.confirmDialogOpen=!1,this.confirmingStudent=null}}set showModal(t){this.open=t}get showModal(){return this.open}close(){this.open=!1,this.confirmingStudent=null,this.confirmDialogOpen=!1,this.errorMessage=""}show(){this.open=!0}async verifyThenReset(t,r){const n=await ae(r);if(!n.ok)return this.confirmDialogOpen=!1,this.confirmingStudent=null,void(this.errorMessage=`${de(n)}. The PIN was not reset.`);await this.executeReset(t)}async executeReset(t){const r=await Ko(t);if(this.confirmDialogOpen=!1,this.confirmingStudent=null,r.ok){if(r.updated){const n=this.students.findIndex(r=>r.serviceId===t.serviceId);n>=0&&(this.students[n]=r.updated,this.students=[...this.students])}this.errorMessage="",this.dispatchEvent(new CustomEvent("qd:pin-reset",{detail:{serviceId:t.serviceId,resetBy:"instructor",timestamp:(new Date).toISOString()},bubbles:!0,composed:!0}))}else this.errorMessage=r.error??"Failed to reset PIN. Please try again."}render(){const t=this.confirmingStudent,r=t?`Reset PIN for <strong>${Q(t.name)}</strong> (${Q(t.serviceId)})?<br><span style="font-size: 11px; color: var(--qd-color-text-muted, #666);">They will need to create a new PIN on next login.</span>`:"";return er`
      <qd-modal
        .open=${this.open&&!this.confirmDialogOpen}
        @qd:modal-close=${this.handleModalClose}
      >
        <span slot="header">Reset Student PIN</span>

        ${this.open?er`
              <div class="pin-reset-content">
                <qd-student-table
                  .students=${this.students}
                  actionLabel="Reset"
                  @select=${t=>this.handleResetClick(t.detail)}
                ></qd-student-table>

                ${this.errorMessage?er`<div
                      class="error-message"
                      role="alert"
                      style="color: var(--qd-color-danger-strong, #d32f2f); font-size: 12px; margin-top: 8px; padding: 8px; background: var(--qd-color-danger-tint, #ffebee); border-radius: 4px;"
                    >
                      ${this.errorMessage}
                    </div>`:""}
              </div>
            `:rr}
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
    `}};ts.styles=vt`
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
  `,es([fr({type:Array})],ts.prototype,"students",2),es([fr({type:Boolean,reflect:!0})],ts.prototype,"open",2),es([br()],ts.prototype,"confirmingStudent",2),es([br()],ts.prototype,"confirmDialogOpen",2),es([br()],ts.prototype,"errorMessage",2),es([fr({type:Boolean})],ts.prototype,"showModal",1),ts=es([hr("qd-pin-reset-dialog")],ts);var rs=Object.defineProperty,ns=Object.getOwnPropertyDescriptor,os=(t,r,n,o)=>{for(var s,a=o>1?void 0:o?ns(r,n):r,d=t.length-1;d>=0;d--)(s=t[d])&&(a=(o?s(r,n,a):s(a))||a);return o&&a&&rs(r,n,a),a};let ss=class extends ur{constructor(){super(...arguments),this.unlocked=!1,this.showScores=!1,this.students=[],this.showStudentAnswers=!1,this.showPinReset=!1,this.helpOpen=!1,this.handleLoginEvent=t=>{const r=t,n=r.detail?.role;this.updateVisibility(),"instructor"===n&&(this.unlock(),this.refreshStudents())},this.handleLogoutEvent=()=>{this.updateVisibility(),this.lock()},this.handleResetPins=async()=>{await this.refreshStudents(),this.showPinReset=!0},this.handleClosePinReset=()=>{this.showPinReset=!1},this.handlePinReset=()=>{this.dispatchEvent(new CustomEvent("qd:pin-reset",{bubbles:!0,composed:!0}))},this.handleUnlock=()=>{this.unlocked=!0,this.dispatchEvent(new CustomEvent("qd:instructor-unlock",{bubbles:!0,composed:!0}))},this.handleViewScores=async()=>{await this.refreshStudents(),this.showScores=!0},this.handleCloseScores=()=>{this.showScores=!1},this.handleDataCleared=()=>{this.dispatchEvent(new CustomEvent("qd:data-cleared",{bubbles:!0,composed:!0})),this.students=[]},this.handleDataRestored=()=>{this.refreshStudents()},this.handleLogout=()=>{const t=W(Z.SESSION);(new SessionService).clearSession(),this.dispatchEvent(new CustomEvent("qd:logout",{detail:{serviceId:t?.serviceId||"unknown"},bubbles:!0,composed:!0}))},this.handleToggleStudentAnswers=async t=>{const r=t.target;this.showStudentAnswers=r.checked,this.showStudentAnswers&&0===this.students.length&&await this.refreshStudents();const n=this.showStudentAnswers?"qd:instructor-show-answers":"qd:instructor-hide-answers";this.dispatchEvent(new CustomEvent(n,{bubbles:!0,composed:!0})),sessionStorage.setItem(K,String(this.showStudentAnswers))},this.handleHelpOpen=()=>{this.helpOpen=!0},this.handleHelpClose=()=>{this.helpOpen=!1}}connectedCallback(){super.connectedCallback(),this.updateVisibility();const t=ue();t&&(this.unlock(),this.refreshStudents());const r=sessionStorage.getItem(K);null!==r&&(this.showStudentAnswers="true"===r,this.showStudentAnswers&&t&&setTimeout(()=>{this.dispatchEvent(new CustomEvent("qd:instructor-show-answers",{bubbles:!0,composed:!0}))},100)),document.addEventListener("qd:login",this.handleLoginEvent),document.addEventListener("qd:logout",this.handleLogoutEvent)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("qd:login",this.handleLoginEvent),document.removeEventListener("qd:logout",this.handleLogoutEvent)}updateVisibility(){this.toggleAttribute("data-show",ue())}setStudents(t){this.students=t}async refreshStudents(){const t=W(Z.SESSION);if(t)try{const r=Xe();this.students=await r.getStudentsByRelease(t.release)}catch(r){console.error("Failed to load students:",r),this.students=[]}}unlock(){this.unlocked=!0}lock(){this.unlocked=!1,this.showScores=!1,this.showPinReset=!1}render(){return this.unlocked?er`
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
          .title=${Kn("instructor").title}
          .content=${Kn("instructor").body}
          @qd:modal-close=${this.handleHelpClose}
        ></qd-help-popup>
      </div>
    `:er`
        <qd-instructor-unlock @qd:instructor-unlock=${this.handleUnlock}></qd-instructor-unlock>
      `}};ss.styles=[ro,vt`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `],os([br()],ss.prototype,"unlocked",2),os([br()],ss.prototype,"showScores",2),os([br()],ss.prototype,"students",2),os([br()],ss.prototype,"showStudentAnswers",2),os([br()],ss.prototype,"showPinReset",2),os([br()],ss.prototype,"helpOpen",2),ss=os([hr("qd-instructor")],ss);const is={statusPanel:".wh_top_menu_and_indexterms_link"};function as(t={}){const r=t.statusPanelContainer||is.statusPanel;!function(t){const r=document.querySelector(t);if(!r)return s(`Login component not injected: container '${t}' not found`),null;const n=document.createElement("qd-login");r.appendChild(n),s("Login component injected")}(r),function(t){const r=document.querySelector(t);if(!r)return s(`Status component not injected: container '${t}' not found`),null;const n=document.createElement("qd-status");r.appendChild(n),s("Status component injected")}(r),function(t){const r=document.querySelector(t);if(!r)return s(`Instructor component not injected: container '${t}' not found`),null;const n=document.createElement("qd-instructor");r.appendChild(n),s("Instructor component injected")}(r),function(t){const r=document.querySelector(t);if(!r)return;r.classList.add(ds),r.parentElement?.classList.add(cs)}(r)}const ds="qd-panel-host",cs="qd-panel-host-parent";const ls={red:"qd-badge-red",amber:"qd-badge-amber",green:"qd-badge-green"},us={unstarted:"red",incomplete:"amber",complete:"green"};function ps(t){Object.values(ls).forEach(r=>{t.classList.remove(r)})}function hs(t){const r=function(t,r){if(!t||!r?.pages)return"unstarted";const n=r.pages[t];return n?.state??"unstarted"}(t.getAttribute("data-page-id"),W(Z.CACHE));!function(t,r){ps(t);const n=ls[us[r]];t.classList.add(n)}(t,r)}function gs(){const t=document.querySelectorAll(".quizPageBtn"),r=W(Z.CACHE),n=ue();if(!r||n)return t.forEach(t=>{ps(t)}),void s(n?`Removed badge styling from ${t.length} page links (instructor mode)`:`Removed badge styling from ${t.length} page links (no session)`);t.forEach(t=>{hs(t)}),s(`Updated ${t.length} page badges`)}function ms(t){const r=t,{pageId:n}=r.detail,o=document.querySelector(`[data-page-id="${n}"]`);o&&o.classList.contains("quizPageBtn")&&(hs(o),s(`Updated badge for page ${n}`))}function fs(){s("Cache rebuilt, refreshing all badges"),gs()}function bs(){s("Logout detected, removing all badge styling");const t=document.querySelectorAll(".quizPageBtn");t.forEach(t=>{ps(t)}),s(`Removed badge styling from ${t.length} page links`)}const vs={initialized:!1};async function ys(t={}){if(vs.initialized)return void d("Bootstrap already initialized, skipping");if(s("Bootstrapping Sonar Quiz System..."),function(){if(document.getElementById("qd-global-styles"))return;const t=document.createElement("style");t.id="qd-global-styles",t.textContent="\n    /* Sonar Quiz System - Global Styles */\n    .qd-hidden {\n      display: none !important;\n    }\n\n    /* Quiz table interactive mode styles */\n    .qd-quiz-interactive .qd-quiz-input {\n      width: 100%;\n      padding: 0.5rem;\n      font-size: inherit;\n      border: 1px solid var(--qd-color-border, #ccc);\n      border-radius: 4px;\n    }\n\n    /* Ensure select elements inherit font properly */\n    .qd-quiz-interactive select.qd-quiz-input {\n      font-family: inherit;\n      font-size: inherit;\n    }\n\n    /* Visually hidden text that screen readers still announce (SRD 013 A11Y-02) */\n    .qd-sr-only {\n      position: absolute !important;\n      width: 1px;\n      height: 1px;\n      padding: 0;\n      margin: -1px;\n      overflow: hidden;\n      clip: rect(0, 0, 0, 0);\n      white-space: nowrap;\n      border: 0;\n    }\n\n    /* Validation styling for answer cells */\n    .qd-quiz-interactive .qd-answer-correct {\n      background-color: var(--qd-color-success-tint, #d4edda) !important;\n      border-color: var(--qd-color-success, #28a745) !important;\n    }\n\n    .qd-quiz-interactive .qd-answer-incorrect {\n      background-color: var(--qd-color-danger-tint, #f8d7da) !important;\n      border-color: var(--qd-color-danger, #dc3545) !important;\n    }\n\n    /* Non-colour correctness cue: a mark plus hidden text (SRD 013 A11Y-02) */\n    .qd-answer-feedback {\n      display: inline-block;\n      margin-top: 4px;\n      font-size: 0.9em;\n      font-weight: 600;\n    }\n\n    .qd-answer-correct .qd-answer-feedback {\n      color: var(--qd-color-success-strong, #1e7b34);\n    }\n\n    .qd-answer-incorrect .qd-answer-feedback {\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Invalid numeric input message (SRD 013 UX-03) */\n    .qd-input-error {\n      display: block;\n      margin-top: 4px;\n      font-size: 0.85em;\n      color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    .qd-quiz-interactive .qd-quiz-input[aria-invalid='true'] {\n      border-color: var(--qd-color-danger-strong, #b02a37);\n      outline-color: var(--qd-color-danger-strong, #b02a37);\n    }\n\n    /* Prompt shown above quiz tables while nobody is logged in (SRD 013 UX-05) */\n    .qd-login-notice {\n      margin: 0 0 8px;\n      padding: 6px 10px;\n      border-left: 3px solid var(--qd-color-primary, #1d6fb8);\n      background: var(--qd-color-primary-tint, #e8f1fb);\n      color: var(--qd-color-primary-strong, #0b4f8a);\n      font-size: 0.9em;\n    }\n\n    /*\n     * Narrow screens: give the header's panel container its own full-width row\n     * so the login and status panels stay on screen (SRD 013 UX-06)\n     */\n    /* !important: Oxygen's c-no-wrap and Bootstrap's navbar-collapse rules\n       outrank a single class; these only touch elements we marked */\n    @media (max-width: 1000px) {\n      .qd-panel-host-parent {\n        flex-wrap: wrap !important;\n      }\n\n      .qd-panel-host-parent > .qd-panel-host {\n        flex: 1 1 100% !important;\n        max-width: 100% !important;\n        justify-content: flex-end;\n      }\n\n      .qd-panel-host qd-login,\n      .qd-panel-host qd-status,\n      .qd-panel-host qd-instructor {\n        max-width: 100%;\n      }\n    }\n\n    /* Home page badge styles (R/A/G indicators) */\n    .qd-badge-red {\n      border-left: 4px solid var(--qd-color-danger, #d32f2f) !important;\n      background-color: var(--qd-color-danger-tint, #ffebee) !important;\n    }\n\n    .qd-badge-amber {\n      border-left: 4px solid var(--qd-color-warning, #ff9800) !important;\n      background-color: var(--qd-color-warning-tint, #fff3e0) !important;\n    }\n\n    .qd-badge-green {\n      border-left: 4px solid var(--qd-color-success, #4caf50) !important;\n      background-color: var(--qd-color-success-tint, #e8f5e9) !important;\n    }\n\n    /* Instructor-mode student answers/entries are now rendered by the\n       Shadow-DOM <qd-student-answers> / <qd-student-entries> components, which\n       own their styles. No global rules are needed here. */\n\n    /* Modal error message styles (needed because qd-modal moves to body) */\n    .error-message {\n      color: var(--qd-color-danger-strong, #d32f2f);\n      font-size: 12px;\n      padding: 8px;\n      background: var(--qd-color-danger-tint, #ffebee);\n      border-radius: 4px;\n      border-left: 3px solid var(--qd-color-danger, #d32f2f);\n    }\n  ",document.head.appendChild(t),s("Global styles injected")}(),!t.dbName){const t="FATAL: dbName not provided in bootstrap config. Processing stopped.";throw console.error(t),new Error(t)}const r=Xe(t.dbName);await r.init(),await async function(){se=!1;const t=sessionStorage.getItem(Z.INSTRUCTOR);if(null===t)return!1;if(await oe(t))return se=!0,!0;sessionStorage.removeItem(Z.INSTRUCTOR);try{const t=JSON.parse(sessionStorage.getItem(Z.SESSION)??"null");"INSTRUCTOR"===t?.serviceId&&sessionStorage.removeItem(Z.SESSION)}catch{}return!1}();const n=new EventCoordinator;n.initialize(),vs.eventCoordinator=n;const o=new SessionCoordinator;o.initialize(),vs.sessionCoordinator=o,as({statusPanelContainer:t.statusPanelContainer,dbName:t.dbName}),!1!==t.autoEnhanceQuizTables&&ws("table.qd-quiz","quiz",t=>kr(t,{interactive:!1})),!1!==t.autoEnhanceAnalysisTables&&ws("table.qd-analysis","analysis",t=>Ur(t,{interactive:!1})),!1!==t.autoEnhanceHomeBadges&&function(){const t=document.querySelectorAll(".quizPageBtn");if(0===t.length)return void s("No .quizPageBtn links found, skipping badge enhancement");s(`Enhancing home page badges for ${t.length} link(s)...`);try{document.querySelectorAll(".quizPageBtn").forEach(t=>{const r=function(t){const r=t.getAttribute("href");return r&&r.substring(r.lastIndexOf("/")+1).replace(/\.html?$/i,"")||null}(t);r?(t.setAttribute("data-page-id",r),s(`Set data-page-id="${r}" for link: ${t.textContent?.trim()}`)):s(`Failed to extract pageId from href: ${t.getAttribute("href")}`)}),gs(),document.addEventListener("qd:state-changed",ms),document.addEventListener("qd:cache-rebuild",fs),document.addEventListener("qd:logout",bs),s("Home page badges enhanced with event listeners"),s("Home page badges enhanced")}catch(r){d(`Failed to enhance home badges: ${r.message}`)}}(),await async function(){if(ue())return s("Instructor session detected, revealing answers in non-interactive tables"),void xs();const t=W(Z.SESSION);if(!t)return void s("No existing session, tables remain in non-interactive mode");s(`Existing session detected for ${t.serviceId}, upgrading tables to interactive mode`);const r=Xe();let n=W(Z.CACHE);if(!n){s("Cache not found, rebuilding from IndexedDB...");try{const o=await r.loadStudentRecord(t);n=r.buildCache(o),J(Z.CACHE,n),s(`Cache rebuilt from IndexedDB: ${n.totals.total} total questions`)}catch{d("Failed to rebuild cache from IndexedDB, using empty cache"),n={totals:{total:0,answered:0,correct:0},pages:{}},J(Z.CACHE,n)}}const o=Br();if(!o)return void s("No pageId found, skipping table upgrade");const a=document.querySelectorAll("table.qd-quiz");a.length>0&&(s(`Upgrading ${a.length} quiz table(s) to interactive mode...`),a.forEach(t=>{kr(t,{interactive:!0,pageId:o})}));const c=document.querySelectorAll("table.qd-analysis");c.length>0&&(s(`Upgrading ${c.length} analysis table(s) to interactive mode...`),c.forEach(t=>{Ur(t,{interactive:!0,pageId:o})}))}(),document.addEventListener("qd:login",t=>{const r=t.detail;"instructor"===r?.role&&(s("Instructor login event received, revealing quiz answers"),xs())}),vs.initialized=!0,s("Bootstrap complete")}function ws(t,r,n){const o=document.querySelectorAll(t);if(0===o.length)return void s(`No ${r} tables found to enhance`);s(`Enhancing ${o.length} ${r} table(s) in non-interactive mode...`);let a=0;for(const s of Array.from(o))try{n(s),a++}catch(c){d(`Failed to enhance ${r} table: ${c.message}`)}s(`Enhanced ${a} of ${o.length} ${r} table(s) (non-interactive)`)}function xs(){const t=Br(),r=document.querySelectorAll("table.qd-quiz");0!==r.length?(r.forEach(r=>{const n=Cr(r);n&&(n.pageId=t,Hr(r,n,{addInstructorClass:!0}))}),s(`Revealed answers for instructor on ${r.length} quiz table(s)`)):s("No quiz tables found to reveal answers for")}if("undefined"!=typeof window){const t=()=>{s("Auto-initializing Sonar Quiz System");const t=w();ys({dbName:t.dbName,statusPanelContainer:t.statusPanelContainer,autoEnhanceQuizTables:!0,autoEnhanceAnalysisTables:!0,autoEnhanceHomeBadges:!0}).catch(t=>{console.error("[FATAL] Bootstrap failed:",t)})};"loading"===document.readyState?document.addEventListener("DOMContentLoaded",()=>{t()}):t()}return t.BUILD_ID="8eee19b5",t.DEFAULT_CONTAINERS=is,t.Debouncer=Debouncer,t.OBFUSCATION_PREFIX=Ie,t.SCHEMA_VERSION=3,t.SESSION_TIMEOUT_MS=X,t.STORAGE_KEYS=Z,t.VERSION="0.2.0",t.bootstrap=ys,t.calculateCompletionState=Ve,t.cleanup=function(){vs.initialized?(s("Cleaning up bootstrap resources..."),vs.eventCoordinator?.cleanup(),vs.sessionCoordinator?.cleanup(),vs.initialized=!1,vs.eventCoordinator=void 0,vs.sessionCoordinator=void 0,s("Bootstrap cleanup complete")):d("Bootstrap not initialized, nothing to cleanup")},t.clearQuizData=Y,t.decode=Ne,t.deriveKey=Ae,t.encode=Pe,t.enhanceAnalysisTable=Ur,t.enhanceQuizTable=kr,t.error=a,t.generateCellKey=Or,t.generateTableId=Ar,t.getAnalysisTableMetadata=function(t){return jr.get(t)},t.getJSON=W,t.getQuizTableMetadata=Cr,t.info=s,t.injectComponents=as,t.isAnalysisTableEnhanced=function(t){return jr.has(t)},t.isCellEditable=Tr,t.isInitialized=function(){return vs.initialized},t.isObfuscated=Le,t.isQuizTableEnhanced=function(t){return Er.has(t)},t.migrateObfuscation=Rn,t.parseAnalysisTable=Pr,t.parseQuizTable=T,t.setDebugMode=function(t){r=t},t.setJSON=J,t.validateAnswer=P,t.warn=d,Object.defineProperty(t,Symbol.toStringTag,{value:"Module"}),t}({});
//# sourceMappingURL=sonar-quiz.iife.js.map
