import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const c={apiKey:"AIzaSyDoNcI0SUmwXTyoyG2MCDUFqTgtks-VKSE",authDomain:"shay-sah.firebaseapp.com",projectId:"shay-sah",storageBucket:"shay-sah.firebasestorage.app",messagingSenderId:"53941645442",appId:"1:53941645442:web:b66ad7a958f40d0ca9449b"};
const app = getApps().length ? getApp() : initializeApp(c);
const auth=getAuth(app);
const db=getFirestore(app);
await signInAnonymously(auth).catch(()=>{});
const ref=doc(db,"app","state");
let fromCloud=false;
let lastPush=0;
let cloudLoaded=false;
let firstCloudSnap=true;
onSnapshot(ref,(snap)=>{
  if(!snap.exists()){
    cloudLoaded=true;
    firstCloudSnap=false;
    return;
  }
  const data=snap.data().data || {};
  fromCloud=true;
  for(const k in data){ try{ localStorage.setItem(k, data[k]); }catch(e){} }
  fromCloud=false;
  cloudLoaded=true;
  if(!firstCloudSnap && Date.now()-lastPush>1000) location.reload();
  firstCloudSnap=false;
});
const origSet=localStorage.setItem.bind(localStorage);
localStorage.setItem=function(k,v){
  origSet(k,v);
  if(fromCloud) return;
  if(!cloudLoaded) return;
  lastPush=Date.now();
  const all={};
  for(let i=0;i<localStorage.length;i++){ const key=localStorage.key(i); all[key]=localStorage.getItem(key); }
  setDoc(ref,{data:all},{merge:true}).catch(()=>{});
};
const origRemove=localStorage.removeItem.bind(localStorage);
localStorage.removeItem=function(k){
  origRemove(k);
  if(fromCloud) return;
  if(!cloudLoaded) return;
  lastPush=Date.now();
  const all={};
  for(let i=0;i<localStorage.length;i++){ const key=localStorage.key(i); all[key]=localStorage.getItem(key); }
  setDoc(ref,{data:all},{merge:true}).catch(()=>{});
};
