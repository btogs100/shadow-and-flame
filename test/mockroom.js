(()=>{
 const me = Math.random().toString(36).slice(2,10);
 const bc = new BroadcastChannel('mockroom'); const rooms = {};
 function mkRoom(name){
   const R={name, peers:new Map(), ls:[], mine:{}, snapshot:[]};
   R.peers.set(me,{peer:me,presence:{}});
   R.deliver=()=>{ const arr=[...R.peers.values()].map(p=>Object.freeze({peer:p.peer, by:'u'+p.peer, isMe:p.peer===me, sameTab:p.peer===me, kind:'viewer', guest:false, presence:Object.freeze(p.presence), updatedAt:Date.now()})); R.snapshot=arr; setTimeout(()=>R.ls.forEach(f=>f({peers:arr,joined:[],left:[],updated:[]})),0); };
   R.post=()=>{ if(R.pt) return; R.pt=setTimeout(()=>{R.pt=null; bc.postMessage({t:'pres',room:name,peer:me,p:R.mine});}, 30+Math.random()*80); };
   R.api={ name, emit:async()=>{}, on:()=>()=>{},
     presence:async(patch)=>{ const n={...R.mine}; for(const k in patch){ if(patch[k]===null) delete n[k]; else n[k]=JSON.parse(JSON.stringify(patch[k])); } if(JSON.stringify(n).length>4096){ window.__big=(window.__big||0)+1; throw {code:'invalid_argument'}; } R.mine=n; R.peers.get(me).presence=n; R.post(); R.deliver(); },
     peers:()=>R.snapshot, onPeers:(fn)=>{R.ls.push(fn); R.deliver(); return ()=>{R.ls=R.ls.filter(f=>f!==fn)}},
     connected:()=>true, onConnection:(fn)=>{setTimeout(()=>fn(true));return()=>{}},
     leave:async()=>{ bc.postMessage({t:'leave',room:name,peer:me}); delete rooms[name]; R.ls=[]; } };
   rooms[name]=R; bc.postMessage({t:'hello',room:name,peer:me}); return R;
 }
 bc.onmessage=(ev)=>{ const m=ev.data; const R=rooms[m.room]; if(!R) return;
   if(m.t==='hello'){ if(!R.peers.has(m.peer)) R.peers.set(m.peer,{peer:m.peer,presence:{}}); bc.postMessage({t:'pres',room:m.room,peer:me,p:R.mine}); R.deliver(); }
   else if(m.t==='pres'){ if(window.__drop) return; R.peers.set(m.peer,{peer:m.peer,presence:m.p}); R.deliver(); }
   else if(m.t==='leave'){ R.peers.delete(m.peer); R.deliver(); } };
 window.__mockLeaveAll=()=>{ for(const n in rooms) bc.postMessage({t:'leave',room:n,peer:me}); };
 const lobby=mkRoom('__lobby');
 const roomApi=Object.assign({}, lobby.api, {join: async(name)=> (rooms[name]||mkRoom(name)).api });
 window.claude={use: async(n)=> n==='room'? roomApi : n==='user'? {id:async()=>'u'+me, profiles: async(ids)=>Object.fromEntries(ids.map(i=>[i,{name:'Tester '+i.slice(1,4)}]))} : null};
})();
