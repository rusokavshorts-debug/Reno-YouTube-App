// Tampermonkey-совместимость: хранилище в localStorage (живёт в памяти приложения)
(function(){
  var P='__GM_';
  function g(k,d){try{var v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v);}catch(e){return d;}}
  function s(k,v){try{localStorage.setItem(P+k,JSON.stringify(v));}catch(e){}}
  function del(k){try{localStorage.removeItem(P+k);}catch(e){}}
  function list(){var r=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf(P)===0)r.push(k.slice(P.length));}return r;}
  function open(u){try{if(window.RenoAndroid)RenoAndroid.openTab(String(u));else window.open(u,'_blank');}catch(e){}}
  window.unsafeWindow=window;
  window.GM_getValue=g; window.GM_setValue=s; window.GM_deleteValue=del; window.GM_listValues=list;
  window.GM_openInTab=function(u){open(u);return {close:function(){}};};
  window.GM_addStyle=function(css){var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);return st;};
  window.GM_setClipboard=function(t){try{navigator.clipboard.writeText(t);}catch(e){}};
  window.GM_log=function(){console.log.apply(console,arguments);};
  window.GM_registerMenuCommand=function(){};
  window.GM_info={script:{name:'Reno YouTube',version:'6'},scriptHandler:'RenoWebView'};
  window.GM_xmlhttpRequest=function(o){
    fetch(o.url,{method:o.method||'GET',headers:o.headers,body:o.data}).then(function(r){return r.text().then(function(t){
      var res={status:r.status,statusText:r.statusText,responseText:t,response:t,finalUrl:r.url};o.onload&&o.onload(res);});}).catch(function(e){o.onerror&&o.onerror(e);});
  };
  window.GM={getValue:function(k,d){return Promise.resolve(g(k,d));},setValue:function(k,v){s(k,v);return Promise.resolve();},
    deleteValue:function(k){del(k);return Promise.resolve();},listValues:function(){return Promise.resolve(list());},
    openInTab:open,addStyle:window.GM_addStyle,setClipboard:window.GM_setClipboard,xmlHttpRequest:window.GM_xmlhttpRequest,info:window.GM_info};
  // Фоновое воспроизведение: YouTube не должен узнавать, что страница скрыта
  try{
    Object.defineProperty(document,'hidden',{get:function(){return false;},configurable:true});
    Object.defineProperty(document,'visibilityState',{get:function(){return 'visible';},configurable:true});
    document.addEventListener('visibilitychange',function(e){e.stopImmediatePropagation();},true);
  }catch(e){}
})();
