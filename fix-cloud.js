(function(){
  var syncing = false;
  function patch(){
    if(!window.LocalDB) return false;
    var origSave = window.LocalDB.save;
    window.LocalDB.save = function(){
      origSave.call(window.LocalDB);
      if(syncing) return;
      try{
        if(window.db && window.db.collection){
          window.db.collection("appData").doc("main").set({ data: window.LocalDB.data, updatedAt: Date.now() }).catch(function(){});
        }
      }catch(e){}
    };
    try{
      if(window.db && window.db.collection){
        window.db.collection("appData").doc("main").get().then(function(snap){
          if(snap && snap.exists && snap.data().data){
            var cloudStr = JSON.stringify(snap.data().data);
            var localStr = JSON.stringify(window.LocalDB.data);
            if(cloudStr !== localStr){
              syncing = true;
              window.LocalDB.data = snap.data().data;
              try{ localStorage.setItem("tea-sah-data-v1", JSON.stringify(window.LocalDB.data)); }catch(e){}
              syncing = false;
            }
          }
        }).catch(function(){});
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
