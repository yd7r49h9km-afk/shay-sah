import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,signInAnonymously} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,onSnapshot,query,orderBy} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const c={apiKey:"AIzaSyDoNcI0SUmwXTyoyG2MCDUFqTgtks-VKSE",authDomain:"shay-sah.firebaseapp.com",projectId:"shay-sah",storageBucket:"shay-sah.firebasestorage.app",messagingSenderId:"53941645442",appId:"1:53941645442:web:b66ad7a958f40d0ca9449b"};
const app=initializeApp(c); const auth=getAuth(app); const db=getFirestore(app);
signInAnonymously(auth).catch(()=>{});
window.cloudUsers=[];
onSnapshot(query(collection(db,"users"),orderBy("createdAt")),(sn)=>{window.cloudUsers=[];sn.forEach(d=>window.cloudUsers.push({id:d.id,...d.data()}));});
