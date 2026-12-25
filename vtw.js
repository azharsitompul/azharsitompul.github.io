/* The hand that draws: a worker that keeps the drawings it used last and paints parts of them */
importScripts('vt.js'+self.location.search);
const docs=new Map(),MAX=(navigator.hardwareConcurrency||4)<6?12e6:36e6;let cv=null;
function doc(u){let p=docs.get(u);if(p){docs.delete(u);docs.set(u,p);return p}p=VT.load(u);p.then(s=>{p.n=s.u.length;let t=0;const k=[...docs.keys()].reverse();for(const q of k){t+=docs.get(q).n||0;if(t>MAX&&q!==u)docs.delete(q)}},()=>docs.delete(u));docs.set(u,p);return p}
/* the same drawing on dark paper, and on the grey paper of the storm: every colour is a mixture of paper, ink and black, and each of the three has its own tone there */
const mixer=(P,K,R,B,G)=>{const R0=[212,69,47],B0=[30,87,214],memo=new Map();return c=>{const k=c[0]<<16|c[1]<<8|c[2];let o=memo.get(k);if(!o){const mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]);
  if(mx-mn<14){const l=(c[0]+c[1]+c[2])/3;o=G(l)}
  else{const I=c[0]>c[2]?R0:B0,J=c[0]>c[2]?R:B;// weights of paper and ink; the rest is black
   let a=0,b=0,d=0,e=0,f=0;for(let i=0;i<3;i++){a+=65025;b+=255*I[i];d+=I[i]*I[i];e+=255*c[i];f+=I[i]*c[i]}const q=a*d-b*b;let w=(e*d-f*b)/q,r=(a*f-b*e)/q;w=Math.max(0,w);r=Math.max(0,r);const s=w+r;if(s>1){w/=s;r/=s}o=[0,1,2].map(i=>P[i]*w+J[i]*r+K[i]*(1-w-r))}
  memo.set(k,o)}return[o[0],o[1],o[2],c[3]]}};
const MAP={k:mixer([24,24,24],[240,238,233],[231,101,83],[97,147,252],l=>{const v=l>=250?24:24+(250-l)*(238-24)/235;return[v,v,v].map(t=>Math.min(240,t))}),
 g:mixer([179,179,179],[22,20,20],[178,68,53],[27,74,178],l=>[l,l,l].map(t=>t>=250?179:22+(t-20)*(179-22)/230))};
onmessage=async e=>{const m=e.data;try{const D=await Promise.all(m.f.map(doc));
  if(!cv||cv.width!==m.w||cv.height!==m.h)cv=new OffscreenCanvas(m.w,m.h);const g=cv.getContext('2d',{willReadFrequently:true}),f=m.map?MAP[m.map]:null;
  let p=m.paper;if(p&&f)p='rgb('+f([255,255,255,1]).slice(0,3).map(Math.round)+')';VT.clear(g,m.w,m.h,p);for(const S of D)VT.paint(g,S,m.x,m.y,m.z,m.w,m.h,f);const b=cv.transferToImageBitmap();postMessage({id:m.id,b},[b])
 }catch(x){postMessage({id:m.id,err:String(x&&x.stack||x)})}};
