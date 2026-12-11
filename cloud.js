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
let isApplyingCloud=false;

function getAllLocal(){
  const all={};
  for(let i=0;i<localStorage.length;i++){ const key=localStorage.key(i); all[key]=localStorage.getItem(key); }
  return all;
}

function pushToCloud(){
  lastPush=Date.now();
  const all=getAllLocal();
  setDoc(ref,{data:all, updatedAt: Date.now()},{merge:true}).catch(()=>{});
}

// 1) اذا تغير شي في السحابة، حدث المحلي
onSnapshot(ref,(snap)=>{
  if(!snap.exists()) return;
  let cloudData = snap.data().data || {};
  // إصلاح الصيغة القديمة: إذا كانت نص، حاول تفسرها
  if(typeof cloudData === 'string'){
    try{ cloudData = JSON.parse(cloudData); }catch(e){ 
      // إذا كان النص هو القيمة نفسها لمفتاح واحد
      cloudData = { "tea-sah-data": cloudData };
    }
  }
  if(typeof cloudData !== 'object') return;

  const local = getAllLocal();
  let changed = false;

  // قارن هل فيه فرق فعلاً؟ عشان ما نسوي ريلود على الفاضي
  const cloudKeys = Object.keys(cloudData);
  const localKeys = Object.keys(local);
  if(cloudKeys.length !== localKeys.length) changed = true;
  else {
    for(const k of cloudKeys){
      if(local[k] !== cloudData[k]){ changed = true; break; }
    }
  }
  if(!changed) return;

  isApplyingCloud = true;
  fromCloud = true;
  try{
    // احذف المفاتيح اللي انحذفت من السحابة - هذا هو الإصلاح الأساسي
    for(const k of localKeys){
      if(!(k in cloudData)){
        // استخدم الأصلي عشان ما نرفع للسحابة مرة ثانية
        localStorage.removeItem(k);
      }
    }
    // حدث أو أضف المفاتيح الجديدة
    for(const k in cloudData){
      try{ localStorage.setItem(k, cloudData[k]); }catch(e){}
    }
  } finally {
    fromCloud = false;
    isApplyingCloud = false;
  }

  // حدث الصفحة بس إذا التغيير جاء من جهاز ثاني، مو مني
  if(Date.now()-lastPush>1500) location.reload();
});

// 2) اذا تغير شي محلي، ارفعه للسحابة
const origSet=localStorage.setItem.bind(localStorage);
localStorage.setItem=function(k,v){
  origSet(k,v);
  if(fromCloud || isApplyingCloud) return;
  pushToCloud();
};
const origRemove=localStorage.removeItem.bind(localStorage);
localStorage.removeItem=function(k){
  origRemove(k);
  if(fromCloud || isApplyingCloud) return;
  pushToCloud();
};
const origClear=localStorage.clear.bind(localStorage);
localStorage.clear=function(){
  origClear();
  if(fromCloud || isApplyingCloud) return;
  pushToCloud();
};
