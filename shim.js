/* Küme · conexión con Firebase (sustituye a las funciones de Claude) */
(function(){
const cfg={apiKey:"AIzaSyB5T_hxOBYIv80oQGigXQRN4g-AT08Md1M",authDomain:"kume-3cf70.firebaseapp.com",projectId:"kume-3cf70",storageBucket:"kume-3cf70.firebasestorage.app",messagingSenderId:"111227819333",appId:"1:111227819333:web:76d8a03ad8072771d0da2c"};
firebase.initializeApp(cfg);
const auth=firebase.auth(),fs=firebase.firestore();
try{fs.settings({ignoreUndefinedProperties:true,merge:true})}catch(e){}
try{fs.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
const OWNERS=["kumeforher@gmail.com","olaiagarcia2005@gmail.com"];
window.KUME_EXT={auth,fs,OWNERS,user:null,isOwner:()=>!!window.KUME_EXT.user&&OWNERS.includes((window.KUME_EXT.user.email||"").toLowerCase())};
let ready,shown=false;const userP=new Promise(r=>ready=r);
const prov=new firebase.auth.GoogleAuthProvider();prov.setCustomParameters({prompt:"select_account"});
let kMode="in";
function loginBox(msg,ok){let o=document.getElementById("kLogin");if(!o){o=document.createElement("div");o.id="kLogin";document.body.appendChild(o)}
 const nueva=kMode==="new";
 o.innerHTML=`<div class="kl-card"><img src="icon-192.png" alt="" width="84" height="84"><h1>Küme</h1>
 <div class="kl-tabs"><button type="button" data-km="in" class="${nueva?"":"on"}">Ya tengo cuenta</button><button type="button" data-km="new" class="${nueva?"on":""}">Es mi primera vez</button></div>
 ${nueva?`<ol class="kl-steps"><li>Escribe <b>tu correo</b> (el que Olaia ha añadido al equipo).</li><li>Inventa una <b>contraseña</b> (mínimo 6 caracteres).</li><li>Pulsa <b>Crear mi cuenta</b>. Te llegará un correo para confirmar que es tuyo (mira en Spam).</li></ol>`:`<p>Escribe tu correo y tu contraseña de Küme.</p>`}
 <form id="kEF"><input id="kE" type="email" placeholder="tu correo" autocomplete="email" aria-label="Correo" required><input id="kP" type="password" placeholder="${nueva?"inventa una contraseña":"tu contraseña"}" autocomplete="${nueva?"new-password":"current-password"}" aria-label="Contraseña" required>
 <button type="submit" id="kIn">${nueva?"Crear mi cuenta":"Entrar"}</button></form>
 ${nueva?"":`<button type="button" id="kForgot" class="kl-link">He olvidado la contraseña</button>`}
 <div class="kl-or"><span>o</span></div><button type="button" id="kGo" class="kl-alt">Entrar con Google</button><small class="kl-note">Si tu correo es de Gmail, también puedes entrar directamente con Google.</small>
 <p class="${ok?"kl-ok":"kl-err"}">${msg||""}</p></div>`;
 o.querySelectorAll("[data-km]").forEach(b=>b.onclick=()=>{kMode=b.dataset.km;loginBox()});
 const E=()=>document.getElementById("kE").value.trim().toLowerCase(),P=()=>document.getElementById("kP").value;
 const err=e=>{const c=e.code||"";loginBox(c==="auth/invalid-credential"||c==="auth/wrong-password"||c==="auth/user-not-found"||c==="auth/invalid-login-credentials"?"Correo o contraseña incorrectos. Si nunca has entrado, elige «Es mi primera vez».":c==="auth/email-already-in-use"?"Ese correo ya tiene cuenta: elige «Ya tengo cuenta» y entra (o «He olvidado la contraseña»).":c==="auth/weak-password"?"La contraseña tiene que tener al menos 6 caracteres.":c==="auth/invalid-email"?"Ese correo no es válido.":c==="auth/operation-not-allowed"?"Falta activar «Correo electrónico/contraseña» en Firebase → Authentication → Método de acceso.":c==="auth/too-many-requests"?"Demasiados intentos. Espera unos minutos.":"No se pudo entrar ("+c+").")};
 document.getElementById("kEF").onsubmit=async ev=>{ev.preventDefault();if(nueva){if(P().length<6){loginBox("La contraseña tiene que tener al menos 6 caracteres.");return}try{const r=await auth.createUserWithEmailAndPassword(E(),P());await r.user.sendEmailVerification({url:location.origin+"/"})}catch(e){err(e)}}else{try{await auth.signInWithEmailAndPassword(E(),P())}catch(e){err(e)}}};
 if(document.getElementById("kForgot"))document.getElementById("kForgot").onclick=async()=>{if(!E()){loginBox("Escribe primero tu correo arriba y vuelve a pulsar «He olvidado la contraseña».");return}try{await auth.sendPasswordResetEmail(E());loginBox("Te hemos mandado un correo para crear una contraseña nueva. Mira también en Spam.",true)}catch(e){err(e)}};
 document.getElementById("kGo").onclick=async()=>{try{await auth.signInWithPopup(prov)}catch(e){const c=e.code||"";if(c!=="auth/popup-closed-by-user"&&c!=="auth/cancelled-popup-request")loginBox("Con Google no ha funcionado en este navegador ("+c+"). Entra con tu correo y contraseña.")}}}
function verifyBox(u){let o=document.getElementById("kLogin");if(!o){o=document.createElement("div");o.id="kLogin";document.body.appendChild(o)}
 o.innerHTML=`<div class="kl-card"><img src="icon-192.png" alt="" width="96" height="96"><h1>Confirma tu correo</h1><p>Te hemos mandado un correo a <b>${u.email}</b>. Ábrelo y pulsa el enlace (mira también en Spam). Después vuelve aquí.</p><button type="button" id="kVer">Ya lo he confirmado</button><button type="button" id="kRes" class="kl-alt">Reenviar el correo</button><button type="button" id="kOutV" class="kl-link">Usar otro correo</button><p class="kl-ok" id="kVmsg"></p></div>`;
 document.getElementById("kVer").onclick=async()=>{await u.reload();if(auth.currentUser.emailVerified){await auth.currentUser.getIdToken(true);location.reload()}else document.getElementById("kVmsg").textContent="Todavía no aparece como confirmado. Pulsa el enlace del correo y vuelve a probar."};
 document.getElementById("kRes").onclick=async()=>{try{await u.sendEmailVerification({url:location.origin+"/"});document.getElementById("kVmsg").textContent="Reenviado."}catch(e){document.getElementById("kVmsg").textContent="Espera un poco antes de reenviar."}};
 document.getElementById("kOutV").onclick=()=>auth.signOut()}
auth.onAuthStateChanged(async u=>{
 if(!u){shown=true;const f=()=>loginBox();document.body?f():addEventListener("DOMContentLoaded",f);return}
 if(!u.emailVerified&&(u.providerData||[]).some(p=>p.providerId==="password")){shown=true;const f=()=>verifyBox(u);document.body?f():addEventListener("DOMContentLoaded",f);return}
 window.KUME_EXT.user=u;
 try{await fs.doc("perfiles/"+u.uid).set({name:u.displayName||"",email:(u.email||"").toLowerCase(),foto:u.photoURL||"",at:Date.now()},{merge:true})}catch(e){}
 if(shown){location.reload();return}
 document.getElementById("kLogin")?.remove();ready(u)});
const userApi={id:async()=>(await userP).uid,me:async()=>{const u=await userP;return{id:u.uid,name:u.displayName||u.email}},isOwner:async()=>window.KUME_EXT.isOwner(),
 canEdit:async()=>window.KUME_EXT.isOwner(),can:async()=>null,
 profiles:async ids=>{const o={};await Promise.all((ids||[]).filter(Boolean).map(async id=>{try{const s=await fs.doc("perfiles/"+id).get();if(s.exists){const d=s.data();o[id]={id,name:d.name||d.email||"",email:d.email||""}}}catch(e){}}));return o},
 search:async()=>[]};
const dl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data]);const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=filename||"descarga";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);return{ok:true}}};
const assets={upload:async blob=>{const url=await new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const m=240,r=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext("2d").drawImage(img,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.82))};img.onerror=rej;img.src=URL.createObjectURL(blob)});return{id:"img"+Date.now(),url,sizeBytes:url.length,contentType:"image/jpeg"}},list:async()=>({assets:[],usage:{}}),delete:async()=>{}};
window.claude={use:async name=>{await userP;return name==="db"?fs:name==="user"?userApi:name==="downloads"?dl:name==="assets"?assets:null}};
})();
