(function(){
  // تجاوز دخول Firebase - الدخول من بيانات المحل
  function forceLogin(name){
    try{
      const user = {name: name, email: name + "@shay-sah.com", role: name==="edrees" ? "owner" : "employee"};
      localStorage.setItem("currentUser", JSON.stringify(user));
      localStorage.setItem("shayUser", JSON.stringify(user));
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("loggedInUser", name);
      sessionStorage.setItem("currentUser", JSON.stringify(user));
    }catch(e){}
  }

  // امنع رسالة الخطأ من توقيف الدخول
  const origAlert = window.alert;
  window.alert = function(msg){
    if(String(msg).includes("invalid-credential") || String(msg).includes("Firebase")){
      // لا توقف، كمل دخول
      const nameInput = document.querySelector('input[type="text"], input[placeholder*="الاسم"], input[placeholder*="اسم"]');
      const name = nameInput ? nameInput.value.trim() : "test999";
      forceLogin(name);
      setTimeout(()=>{ location.reload(); }, 300);
      return;
    }
    return origAlert(msg);
  };

  // راقب زر الدخول
  document.addEventListener("click", function(e){
    const btn = e.target.closest("button");
    if(btn && btn.textContent.includes("دخول")){
      setTimeout(()=>{
        const inputs = document.querySelectorAll("input");
        if(inputs[0] && inputs[0].value){
          // احفظ الاسم عشان لو طلع خطأ نكمل دخول
          window.__lastLoginName = inputs[0].value.trim();
        }
      }, 100);
    }
  }, true);

  console.log("Login bypass ON - no Firebase Auth block");
})();
