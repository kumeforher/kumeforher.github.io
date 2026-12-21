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
function loginBox(msg){let o=document.getElementById("kLogin");if(!o){o=document.createElement("div");o.id="kLogin";document.body.appendChild(o)}
 o.innerHTML=`<div class="kl-card"><img src="icon-192.png" alt="" width="96" height="96"><h1>Küme</h1><p>Entra con tu cuenta de Google del equipo.</p><button type="button" id="kGo">Iniciar sesión con Google</button><button type="button" id="kGo2" class="kl-alt">¿No se abre? Entrar en esta misma pestaña</button><p class="kl-err">${msg||""}</p></div>`;
 document.getElementById("kGo2").onclick=()=>{try{sessionStorage.setItem("kRedir","1")}catch(e){}auth.signInWithRedirect(prov).catch(e=>loginBox("No se pudo ir a Google ("+(e.code||e.message)+")"))};
 document.getElementById("kGo").onclick=async()=>{try{await auth.signInWithPopup(prov)}catch(e){const c=e.code||"";
 if(c==="auth/popup-blocked")loginBox("Chrome no ha dejado abrir la ventana de Google. Pulsa el botón de abajo, «Entrar en esta misma pestaña».");
 else if(c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request")loginBox("Se cerró la ventana de Google antes de terminar. Vuelve a pulsar el botón y elige tu cuenta.");
 else if(c==="auth/unauthorized-domain")loginBox("Falta añadir kumeforher.github.io en Firebase → Authentication → Configuración → Dominios autorizados.");
 else loginBox("No se pudo entrar ("+c+"). Mándale una captura a Olaia.")}}}

auth.getRedirectResult().catch(e=>{let r=null;try{r=sessionStorage.getItem("kRedir")}catch(x){}if(r)loginBox("Google no ha podido terminar el inicio de sesión ("+(e.code||e.message)+"). Mándale una captura a Olaia.")});
auth.onAuthStateChanged(async u=>{
 if(!u){shown=true;const f=()=>loginBox();document.body?f():addEventListener("DOMContentLoaded",f);return}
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
