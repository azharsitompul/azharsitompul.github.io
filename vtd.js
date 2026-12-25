/* Sharp drawings: a drawing kept as lines is drawn by the browser itself, at the size at which it stands on this screen.
   The hand that draws is a worker (vtw.js), so the page never waits for it. VD (vd.js) says which files make a drawing, and which part of them shows. */
'use strict';
const VTD=(()=>{
const VQ=((document.currentScript||{}).src||'').match(/\?.*$/),QV=VQ?VQ[0]:'';// the version of this script counts for the files too
const can=(()=>{try{new DecompressionStream('deflate-raw');return!!(window.Worker&&new OffscreenCanvas(1,1).getContext('2d')&&'transferToImageBitmap'in OffscreenCanvas.prototype)}catch(e){return false}})();
const N=can?(matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||2)<6?1:2):0,hands=[],Q=[],P=new Map(),home=new Map();let id=0,dead=false;
const hand=()=>{let w;try{w=new Worker('vtw.js'+QV)}catch(e){dead=true;return}const h={w,n:0,load:0};w.onmessage=e=>{const m=e.data;if(m.b||m.err||m.got){h.n--;const j=P.get(m.id);P.delete(m.id);if(j)j.done(m);else if(m.b)m.b.close();pump()}};w.onerror=e=>{console.error('drawing',e.message);fail()};hands.push(h)};
// without the worker the still pictures stay
const fails=[];function fail(){if(dead)return;dead=true;Q.length=0;for(const j of P.values())j.done({err:'no worker'});P.clear();fails.forEach(f=>f())}
const ready=()=>{if(!hands.length&&!dead)for(let i=0;i<N;i++)hand();return can&&!dead};
const of=f=>{const k=f[0];let h=home.get(k);if(!h){h=hands.reduce((a,b)=>b.load<a.load?b:a);h.load++;home.set(k,h)}return h};
const val=j=>typeof j.prio==='function'?j.prio():j.prio;
function pump(){if(dead)return;for(const h of hands)while(h.n<2){let b=-1,v=1e12;for(let i=0;i<Q.length;i++){const j=Q[i];if(j.h!==h)continue;const p=val(j)+j.o;if(p<v){v=p;b=i}}if(b<0)break;const j=Q.splice(b,1)[0];h.n++;P.set(j.m.id,j);h.w.postMessage(j.m)}}
/* d: a drawing of VD. x,y: where the part starts, in units of the drawing; z: pixels of the screen for each unit; w,h: size in pixels of the screen.
   Gives a canvas, or hands over the strips one by one (each); rows: which rows are wanted first; first: called when these are there */
function draw(d,x,y,z,w,h,{prio=0,rows=null,first=null,cv=null,each=null}={}){
 if(!ready())return{p:Promise.reject(new Error('none')),stop(){}};
 let g=null;if(!each){cv=cv||document.createElement('canvas');cv.width=w;cv.height=h;g=cv.getContext('2d',{alpha:d.p==null})}const S=Math.max(64,Math.min(384,Math.round(9e5/w))),J=[];let left=0,near=0,over=false,ok,no;const p=new Promise((a,b)=>{ok=a;no=b}),H=of(d.f),fs=d.f.map(f=>'vt/'+f+'.vt'+QV);
 for(let y0=0;y0<h;y0+=S){const sh=Math.min(S,h-y0),far=rows?Math.max(0,rows[0]-y0-sh,y0-rows[1]):0,j={h:H,prio,o:far>0?1e3+far:y0*1e-3,m:{id:++id,f:fs,x,y:y+y0/z,z,w,h:sh,paper:d.p==null?null:d.p,map:d.m||0},done(m){if(over)return m.b&&m.b.close();if(m.err){over=true;stop();return no(m.err)}each?each(m.b,y0):g.drawImage(m.b,0,y0);m.b.close();left--;if(!far&&!--near&&first)first(cv);if(!left)ok(cv)}};left++;if(!far)near++;J.push(j);Q.push(j)}
 const stop=()=>{over=true;for(const j of J){const i=Q.indexOf(j);if(i>=0)Q.splice(i,1)}};pump();return{p,cv,stop}}
// the files are fetched ahead, so that the hand finds them in the cache
const got=new Set(),fetch_=d=>Promise.all(d.f.map(f=>{if(got.has(f))return;got.add(f);return fetch('vt/'+f+'.vt'+QV).then(r=>r.arrayBuffer()).catch(()=>got.delete(f))}));
return{get can(){return can&&!dead},draw,fetch:fetch_,fails,pump,get todo(){return Q.length+P.size}}})();
