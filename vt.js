/* Draws a drawing kept as outlines, lines and dots at any size. Runs in a worker or on the page. */
(function(G){
const u8=b=>new Uint8Array(b);
async function inflate(b){const u=u8(b);if(u[0]==86&&u[1]==84&&u[2]==51)return u;return u8(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
function parse(u){
  const d=new DataView(u.buffer,u.byteOffset,u.byteLength),W=d.getUint16(4,1),H=d.getUint16(6,1),q=u[8],dq=u[9],np=d.getUint16(10,1),P=[],T=[];let o=12;
  for(let i=0;i<np;i++,o+=8)P.push({t:u[o],c:[u[o+1],u[o+2],u[o+3],u[o+4]/255],p:u[o+5]/255,w:d.getUint16(o+6,1)/256});
  const nt=d.getUint16(o,1);o+=2;for(let i=0;i<nt;i++,o+=20)T.push({x:d.getUint16(o,1),y:d.getUint16(o+2,1),w:d.getUint16(o+4,1),h:d.getUint16(o+6,1),b:[d.getInt16(o+8,1),d.getInt16(o+10,1),d.getInt16(o+12,1),d.getInt16(o+14,1)],n:d.getUint32(o+16,1)});
  for(const t of T){t.o=o;o+=t.n}
  return{W,H,q,dq,P,T,u,d}}
/* one tile: numbers -> paths and dot positions, once */
function open(S,t){
  if(t.p)return t;const u=S.u,A=[];let o=t.o+24;for(let i=0;i<6;i++){A.push(o);o+=S.d.getUint32(t.o+i*4,1)}
  const rd=k=>{let p=A[k];return()=>{let v=0,s=1,b;do{b=u[p++];v+=(b&127)*s;s*=128}while(b>127);return v}},zz=v=>v%2?-(v+1)/2:v/2;
  const h=rd(0),cn=rd(1),rx=rd(2),ry=rd(3),g=rd(4),e=rd(5),k=1/S.q,kd=1/S.dq;let x=0,y=0;t.p=new Map;
  for(let n=h();n--;){const i=h(),y_=S.P[i].t;let c=h();
    if(y_>1){const X=new Float32Array(c),Y=new Float32Array(c);
      if(y_==3){let a=-1;for(let j=0;j<c;j++){a+=g()+1;X[j]=t.x+a%t.w+.5;Y[j]=t.y+Math.floor(a/t.w)+.5}}
      else{let b=0,a=0;for(let j=0;j<c;j++){b+=zz(e());a+=zz(e());X[j]=t.x+a*kd;Y[j]=t.y+b*kd}}
      t.p.set(i,{X,Y});continue}
    const p=new Path2D;for(;c--;){for(let m=cn(),j=0;j<m;j++){x+=zz(rx());y+=zz(ry());const X=t.x+x*k,Y=t.y+y*k;j?p.lineTo(X,Y):p.moveTo(X,Y)}if(!y_)p.closePath()}t.p.set(i,p)}
  return t}
const css=(c,f)=>{if(f)c=f(c);return'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+c[3]+')'};
/* grain: a square of specks that repeats, at its own size and averaged down for small scales */
const GR={};
function grain(p,n,c){
  const k=c.join()+p.p+n.c.join();if(GR[k])return GR[k];const N=512,mk=(w,h)=>{if(self.OffscreenCanvas)return new OffscreenCanvas(w,h);const e=document.createElement('canvas');e.width=w;e.height=h;return e};
  let a=7+n.c[2]|0,A=new Float32Array(N*N);const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  for(let i=0;i<A.length;i++)A[i]=r()<p.p?(n.c[0]+(n.c[1]-n.c[0])*r())/255:c[3];
  const L=[];for(let m=N;m>=32;m>>=1){const e=mk(m,m),g=e.getContext('2d'),d=g.createImageData(m,m);for(let i=0;i<m*m;i++){d.data[i*4]=c[0];d.data[i*4+1]=c[1];d.data[i*4+2]=c[2];d.data[i*4+3]=A[i]*255+r()|0}g.putImageData(d,0,0);L.push(e);const B=new Float32Array(m*m/4);for(let y=0;y<m/2;y++)for(let x=0;x<m/2;x++)B[y*m/2+x]=(A[2*y*m+2*x]+A[2*y*m+2*x+1]+A[2*y*m+m+2*x]+A[2*y*m+m+2*x+1])/4;A=B}
  return GR[k]=L}
/* draws the part that starts at x,y (source pixels), z device pixels per source pixel, on top of what the context holds. f: colour change or null */
function paint(g,S,x,y,z,w,h,f){
  const x1=x+w/z,y1=y+h/z,V=S.T.filter(t=>t.n>26&&t.b[0]<x1&&t.b[2]>x&&t.b[1]<y1&&t.b[3]>y).map(t=>open(S,t));
  g.setTransform(z,0,0,z,-x*z,-y*z);g.miterLimit=6;
  let J=[];S.P.forEach((p,i)=>{let s=0;if(p.t==5)return;
    if(p.t==4){const c=(f?f(p.c):p.c).slice(),L=grain(p,S.P[i+1],c),l=Math.min(L.length-1,Math.max(0,Math.round(-Math.log2(p.w*z)))),q=g.createPattern(L[l],'repeat'),e=p.w*(1<<l);q.setTransform(new DOMMatrix([e,0,0,e,0,0]));const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.fillStyle=q;const a=Math.max(0,x),b=Math.max(0,y);g.fillRect(a,b,Math.min(S.W,x1)-a,Math.min(S.H,y1)-b);g.imageSmoothingEnabled=sm;return}
    const set=()=>{if(!s){s=1;if(p.t==1){g.strokeStyle=css(p.c,f);g.lineWidth=p.w;const e=Math.round(p.p*255);g.lineCap=['round','butt','square','butt'][e];g.lineJoin=e==1||e==2?'miter':'round'}else g.fillStyle=css(p.c,f)}};
    if(p.t==1&&p.c[3]<1){let n=0,o=null;for(const t of V){const q=t.p.get(i);if(!q)continue;if(!n++)o=q;else{if(n==2){const e=new Path2D;e.addPath(o);o=e}o.addPath(q)}}if(n){set();g.stroke(o)}return}
    /* an area marked p = 1 is a pair of scissors: of all that this drawing holds so far only what lies inside it stays */
    if(!p.t&&p.p==1){const o=new Path2D;for(const t of V){const q=t.p.get(i);if(q)o.addPath(q)}g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.fill(o);g.globalCompositeOperation='source-over';return}
    if(p.t<2){for(const t of V){const q=t.p.get(i);if(q){set();p.t?g.stroke(q):g.fill(q)}}return}
    /* dots of several sizes that belong together (p = 1: the next pass goes on with them) are filled as one shape, so that they do not add up where they touch */
    J.push(i);const nx=S.P[i+1];if(p.p==1&&nx&&nx.t==p.t)return;const K=J;J=[];const big=K.some(k=>S.P[k].w*z>1.2);let b=null;
    for(const t of V){const all=t.b[0]>=x&&t.b[1]>=y&&t.b[2]<=x1&&t.b[3]<=y1;
      if(!big&&all){const c=t.r=t.r||{};if(c[i]===undefined){let o=null;for(const k of K){const q=t.p.get(k),m=S.P[k].w*.886;if(!q)continue;o=o||new Path2D;for(let j=0;j<q.X.length;j++)o.rect(q.X[j]-m,q.Y[j]-m,2*m,2*m)}c[i]=o}if(c[i]){set();g.fill(c[i])}continue}
      for(const k of K){const q=t.p.get(k),r=S.P[k].w,m=r*.886;if(!q)continue;b=b||new Path2D;for(let j=0;j<q.X.length;j++){const a=q.X[j],c=q.Y[j];if(a<x-r||c<y-r||a>x1+r||c>y1+r)continue;if(big){b.moveTo(a+r,c);b.arc(a,c,r,0,6.2832)}else b.rect(a-m,c-m,2*m,2*m)}}}
    if(b){set();g.fill(b)}});
  return V.length}
function clear(g,w,h,paper){g.setTransform(1,0,0,1,0,0);if(paper){g.fillStyle=paper;g.fillRect(0,0,w,h)}else g.clearRect(0,0,w,h)}
G.VT={inflate,parse,paint,clear,load:async u=>{const r=await fetch(u);if(!r.ok)throw r.status;return parse(await inflate(await r.arrayBuffer()))}}
})(self);
