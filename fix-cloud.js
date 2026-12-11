// fix-cloud.js - بيانات محل واحدة للكل
// كل الموظفين يقرأون ويحفظون من نفس الوثيقة: appData/main

(function(){
  const SHARED_COLLECTION = "appData";
  const SHARED_DOC = "main";
  const OWNER_EMAIL = "edrees@shay-sah.com";

  function getDb(){
    if(window.firebase && window.firebase.firestore) return window.firebase.firestore();
    if(window.db && window.db.collection) return window.db;
    return null;
  }

  // لما التطبيق يحاول يحفظ، نحوله للوثيقة المشتركة
  const origSetItem = localStorage.setItem.bind(localStorage);
  window.__saveToCloud = async function(key, value){
    try{
      const db = getDb();
      if(!db) return;
      // نحفظ كل البيانات في وثيقة المحل الواحدة
      await db.collection(SHARED_COLLECTION).doc(SHARED_DOC).set({
        data: value,
        email: OWNER_EMAIL,
        updatedAt: new Date(),
        lastKey: key
      }, {merge:true});
    }catch(e){ console.log("cloud save skip", e.message); }
  };

  // لما التطبيق يفتح، نجيب بيانات المحل من الكلاود
  window.__loadFromCloud = async function(){
    try{
      const db = getDb();
      if(!db) return null;
      const doc = await db.collection(SHARED_COLLECTION).doc(SHARED_DOC).get();
      if(doc.exists){
        const d = doc.data();
        return d.data || null;
      }
      // لو ما فيه وثيقة مشتركة، انسخ بيانات المالك القديمة لها مرة وحدة
      const oldDoc = await db.collection("users").doc("9EHSmJfU41N88vNjE6RtK4R6N7R2").get();
      if(oldDoc.exists){
        const oldData = oldDoc.data().data;
        if(oldData){
          await db.collection(SHARED_COLLECTION).doc(SHARED_DOC).set({
            data: oldData,
            email: OWNER_EMAIL,
            updatedAt: new Date()
          });
          return oldData;
        }
      }
      return null;
    }catch(e){ console.log("cloud load skip", e.message); return null; }
  };

  // الدخول: لا تفرق بين مالك وموظف، الكل يدخل نفس المحل
  // نلغي شرط ان كل مستخدم له وثيقة لحاله
  window.__SHARED_MODE = true;

  console.log("Shared shop mode ON - appData/main");
})();
