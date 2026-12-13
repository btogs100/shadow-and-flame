(function(){const peers={},conns={};
function Em(o){const ev={};o.on=(e,f)=>{(ev[e]=ev[e]||[]).push(f);return o};o._emit=(e,...a)=>{(ev[e]||[]).slice().forEach(f=>{try{f(...a)}catch(x){console.error('fp',e,x&&x.stack)}})}}
function mkConn(po,remote,cid){const c={peer:remote,open:false,_cid:cid,_po:po};Em(c);
 c.send=d=>{if(!c.open)throw new Error('closed');window.__net({k:'data',c:cid,to:remote,d:JSON.stringify(d)})};
 c.close=()=>{if(c.open){c.open=false;window.__net({k:'close',c:cid,to:remote});c._emit('close')}};conns[cid]=c;return c}
window.Peer=function(id){const p=this;Em(p);p.id=id||('r'+Math.random().toString(36).slice(2,10));p.destroyed=false;
 window.__net({k:'claim',id:p.id}).then(ok=>{if(p.destroyed)return;if(ok){peers[p.id]=p;p._emit('open',p.id)}else p._emit('error',{type:'unavailable-id'})});
 p.connect=(to)=>{const cid='c'+Math.random().toString(36).slice(2);const c=mkConn(p,to,cid);window.__net({k:'connect',from:p.id,to,c:cid}).then(ok=>{if(!ok){p._emit('error',{type:'peer-unavailable'});c._emit('error',{})}});return c};
 p.destroy=()=>{if(p.destroyed)return;p.destroyed=true;for(const k in conns){const c=conns[k];if(c._po===p&&c.open){c.open=false;window.__net({k:'close',c:c._cid,to:c.peer})}}window.__net({k:'release',id:p.id});delete peers[p.id]};
 p.reconnect=()=>{}};
window.__fpIn=m=>{
 if(m.k==='incoming'){const p=peers[m.to];if(!p)return;const c=mkConn(p,m.from,m.c);p._emit('connection',c);setTimeout(()=>{c.open=true;c._emit('open');window.__net({k:'opened',c:m.c,to:m.from})},5)}
 else if(m.k==='opened'){const c=conns[m.c];if(c&&!c.open){c.open=true;c._emit('open')}}
 else if(m.k==='data'){const c=conns[m.c];if(c&&c.open)c._emit('data',JSON.parse(m.d))}
 else if(m.k==='close'){const c=conns[m.c];if(c&&c.open){c.open=false;c._emit('close')}}};
})();
