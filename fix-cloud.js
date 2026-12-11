(function(){
  function patch(){
    if(!window.LocalDB || !window.SEED) return false;
    var origSave = window.LocalDB.save;
    window.LocalDB.save = function(){
      origSave.call(window.LocalDB);
      try{
        if(window.db && window.db.collection){
          window.db.collection("appData").doc("main").set({ data: window.LocalDB.data, updatedAt: Date.now() });
        }
      }catch(e){}
    };
    try{
      if(window.db && window.db.collection){
        window.db.collection("appData").doc("main").get().then(function(snap){
          if(snap && snap.exists && snap.data().data){
            window.LocalDB.data = snap.data().data;
            try{ localStorage.setItem("tea-sah-data-v1", JSON.stringify(window.LocalDB.data)); }catch(e){}
            if(window.renderAll) window.renderAll();
          }
        });
      }
    }catch(e){}
    return true;
  }
  var tries = 0;
  var timer = setInterval(function(){
    tries++;
    if(patch() || tries > 40) clearInterval(timer);
  }, 500);
})();
