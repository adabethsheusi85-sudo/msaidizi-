
/* ADABETH: mlango tu. Kwa walimu hakifanyi chochote; hufanya kazi kwa #adabeth pekee. */
(function(){
  function fungua(){
    if(location.hash!=='#adabeth') return;
    function nenda(){ location.replace('adabeth/index.html'); }
    try{
      var data=JSON.stringify(MTAALA_TIE); /* inasomwa tu */
      var r=indexedDB.open('adabeth',1);
      r.onupgradeneeded=function(){ r.result.createObjectStore('kv'); };
      r.onsuccess=function(){
        var t=r.result.transaction('kv','readwrite');
        t.objectStore('kv').put(data,'mtaala');
        t.oncomplete=function(){ r.result.close(); nenda(); };
        t.onerror=nenda;
      };
      r.onerror=nenda;
    }catch(e){ nenda(); }
  }
  window.addEventListener('hashchange',fungua);
  fungua();
})();
