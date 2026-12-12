/* Remplace la plateforme Claude : même interface (user, db), mais via ce serveur. */
(function(){
  var ID;try{ID=localStorage.getItem("bmf-uid")}catch(e){}
  if(!ID){ID="u_"+Math.random().toString(36).slice(2,12)+Date.now().toString(36);try{localStorage.setItem("bmf-uid",ID)}catch(e){}}
  var ADMIN="042acff83a2283a596e8a27695f04f15654355e631af5279a91d0ff83fb1151b";
  var state=null,ls=[];
  function adm(){try{return localStorage.getItem("bmf-rg")===ADMIN?ADMIN:""}catch(e){return ""}}
  function slice(kind,name){
    if(!state)return null;
    if(kind==="col")return state[name]||{};
    var p=name.split("/");return (state[p[0]]||{})[p[1]]||null;
  }
  function wrap(o){return{data:function(){return JSON.parse(JSON.stringify(o))}}}
  function notify(force){
    ls.forEach(function(l){
      var v=slice(l.kind,l.name);if(v===null&&state===null)return;
      var j=JSON.stringify(v);
      if(!force&&j===l.last)return;
      l.last=j;
      if(l.kind==="col"){
        l.cb({docs:Object.keys(v).map(function(id){var d=wrap(v[id]);d.id=id;return d})});
      }else{
        var d=wrap(v||{});d.exists=!!v;l.cb(d);
      }
    });
  }
  function connect(){
    var es=new EventSource("/events");
    es.onmessage=function(e){try{state=JSON.parse(e.data)}catch(x){return}notify(false)};
  }
  function send(path,op,data){
    return fetch("/api/write",{method:"POST",headers:{"content-type":"application/json","x-admin":adm()},body:JSON.stringify({path:path,op:op,data:data,uid:ID})})
      .then(function(r){if(!r.ok)throw new Error("write "+r.status)});
  }
  function reg(kind,name,cb){
    var l={kind:kind,name:name,cb:cb,last:undefined};ls.push(l);
    if(state)notify(false);
    return function(){ls=ls.filter(function(x){return x!==l})};
  }
  var db={
    collection:function(n){return{onSnapshot:function(cb){return reg("col",n,cb)}}},
    doc:function(p){return{
      onSnapshot:function(cb){return reg("doc",p,cb)},
      set:function(d){return send(p,"set",d)},
      delete:function(){return send(p,"delete")}
    }}
  };
  var user={id:function(){return Promise.resolve(ID)},canEdit:function(){return Promise.resolve(!!adm())}};
  window.claude={use:function(n){return Promise.resolve(n==="db"?db:n==="user"?user:null)}};
  connect();
})();
