// The hinge and piston, drawn again from the measured drawing so that the piston can push the flap.
// Everything sits in the pixels of the drawing (3000 by 2059). n: across the flap, d: down, z: along the hinge, all from the axis of the hinge.
'use strict';
const HP=(n,d,z)=>[1862+.9447*n+.5824*z,831.7-.2441*n+d+.3959*z],HV=[-.4756,-.4215,.7714],BL='#1e57d6',HD=[[],[]];
{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<120;i++)HD[0].push([r(),r()]);for(let i=0;i<34;i++)HD[1].push([r(),r()])}
function hingeScene(g,th,k,o){ // k: how many pixels of the drawing make one pixel of the screen
 const c=Math.cos(th),s=Math.sin(th),R=([n,d,z])=>[n*c+d*s,d*c-n*s,z],front=th<.8447,W=[1.35*k,.75*k,.5*k];g.lineCap='round';g.lineJoin='round';
 const L=(a,w,col=BL,close)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();a.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));close&&g.closePath();g.stroke()};
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,t=1)=>a.map((v,i)=>v+b[i]*t);
 // a prism: polygon P pushed along e. Only the faces turned to the eye are drawn; edges between two of them are thin, the outline is thick
 const prism=(P,e,m,{fill='#fff',cap=null,w=W[0],wi=W[1]}={})=>{const n=P.length,A=P.map(m),B=P.map(p=>m([p[0]+e[0],p[1]+e[1],p[2]+e[2]])),cen=[0,1,2].map(i=>(A.reduce((x,p)=>x+p[i],0)+B.reduce((x,p)=>x+p[i],0))/(2*n)),F=[[A,0],[B,1],...P.map((_,i)=>[[A[i],A[(i+1)%n],B[(i+1)%n],B[i]],2+i])],ed=new Map();
  const vis=f=>{const N=crs(add(f[1],f[0],-1),add(f[2],f[1],-1)),mid=[0,1,2].map(i=>f.reduce((x,p)=>x+p[i],0)/f.length-cen[i]);return dot(N,HV)*(dot(N,mid)>0?1:-1)>0};
  const key=(p,q)=>[p,q].map(t=>t.map(x=>Math.round(x*4)).join()).sort().join('|');
  for(const[f,i]of F)if(vis(f)){const q=f.map(p=>HP(...p));g.fillStyle=i===cap?BL:fill;g.beginPath();q.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();f.forEach((p,j)=>{const r=f[(j+1)%f.length],K=key(p,r),h=ed.get(K);h?h[2]++:ed.set(K,[HP(...p),HP(...r),1])})}
  for(const[a,b,t]of ed.values())L([a,b],t>1?wi:w)};
 const box=(n0,n1,d0,d1,z0,z1,m,q)=>prism([[n0,d0,z0],[n1,d0,z0],[n1,d1,z0],[n0,d1,z0]],[0,0,z1-z0],m,q);
 // a round bar from a to b
 const rod=(a,b,r,q={})=>{const x=unit(add(b,a,-1)),t=unit(crs(x,HV)),u=crs(t,x),ring=(p,A,B,N=22)=>Array.from({length:N+1},(_,i)=>{const w=A+(B-A)*i/N,C=Math.cos(w)*r,S=Math.sin(w)*r;return HP(...p.map((v,j)=>v+t[j]*C+u[j]*S))}),toB=dot(x,HV)>0,near=toB?b:a,far=toB?a:b,h=(dot(u,HV)>0?1:-1)*Math.PI;
  // the far end shows only the half that is turned to the eye
  const f=ring(far,0,h),n=ring(near,0,h),n2=ring(near,h,2*h);g.fillStyle='#fff';g.beginPath();[...f,...n2].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();
  const w=q.w||W[0];if(q.shade)for(const e of q.shade){const v=h*(1-e/Math.PI);L([far,near].map(p=>HP(...p.map((y,j)=>y+(t[j]*Math.cos(v)+u[j]*Math.sin(v))*r))),W[2])}
  L([f[0],n[0]],w);L([f[22],n[22]],w);if(q.far!==0)L(f,w);if(q.near!==0){L(n,W[1]);L(n2,w)}};
 const hex=(p,r,a)=>Array.from({length:6},(_,i)=>{const w=Math.PI/3*i,C=Math.cos(w)*r,S=Math.sin(w)*r;return a==='z'?[p[0]+C,p[1]+S,p[2]]:[p[0],p[1]+S,p[2]+C]});
 const specks=(l,m,f)=>{if(!o.detail)return;g.fillStyle='rgba(30,87,214,.55)';const e=.55*k;for(const p of l){const q=HP(...m(f(...p)));g.fillRect(q[0]-e/2,q[1]-e/2,e,e)}};

 // ---- where the piston is held: T on the wall, E on the flap
 const Z0=-769.9,T=[-980.7,990.1,-1120.4],E0=[-52.5,573.2,-364],ZF=-336.8,turn=a=>{const C=Math.cos(a),S=Math.sin(a);return([n,d,z])=>[n*C+d*S,d*C-n*S,z]},rad=Math.PI/180;
 // ---- the opening positions, drawn as thin lines and arcs
 if(o.guides){for(const[a,col,w]of[[15,'#b9c9ec',W[2]],[30,'#b9c9ec',W[2]],[60,'#b9c9ec',W[2]],[45,'#5f89de',W[2]*1.25],[80,'#5f89de',W[2]*1.25]]){const m=turn(a*rad),e=m(E0),x=unit(add(e,T,-1)),t=unit(crs(x,HV)),A=h=>add(T,x,h);L([[7,40,0],[7,1194.5,0],[7,1194.5,Z0],[7,40,Z0]].map(p=>HP(...m(p))),w,col,true);for(const r of[0,-10,10])L([HP(...add(A(84),t,r)),HP(...add(r?A(1144.3):e,t,r))],w,col);L([-10,10].map(r=>HP(...add(A(1144.3),t,r))),w,col)}
  g.setLineDash([3.4*k,2.6*k]);for(const p of[[7,1194.5,0],[7,1194.5,Z0],E0])L(Array.from({length:49},(_,i)=>HP(...turn(80*rad*i/48)(p))),W[2]*1.5,'#3f70da');g.setLineDash([])}

 // ---- the parts
 const glass=()=>{for(const n of[3,11])L([[n,75,0],[n,1194.5,0],[n,1194.5,-727.6]].map(p=>HP(...R(p))),W[1])},
 fins=()=>{const col='#8aa8ea';for(let j=0;j<28;j++){const d=78.5+39.47*j,P=(n,e,z)=>HP(...R([n,d+e,z]));L([P(22.5,0,-727.6),P(22.5,0,0),P(46.2,29.7,0),P(43.6,30.2,0),P(24.6,3.6,0),P(24.6,3.6,-727.6)],W[2],col);L([P(46.2,29.7,-727.6),P(46.2,29.7,0)],W[2],col)}},
 frame=()=>{const f=()=>{box(-17,24.8,72.1,1193,-767.6,-727.6,R);for(const n of[0,8.3])L([HP(...R([n,72.1,-727.6])),HP(...R([n,1193,-727.6]))],W[1]);box(-6.9,7.9,8,30.5,-712,-678.5,R);box(-17,24.8,30.5,72.1,-766.8,0,R,{cap:1})},b2=()=>prism([[-17,192.8,-9.2],[-17,215.1,11.8],[-17,951.6,-716],[-17,931,-739.9]],[41.8,0,0],R),b1=()=>prism([[-17,192,-716],[-17,215.4,-739.9],[-17,951.1,-9.2],[-17,930,11.8]],[41.8,0,0],R);f();b2();b1()},
 plate=()=>{box(-25.2,-16.7,514.8,630.7,-420.7,-306.8,R);if(front){specks(HD[0],R,(a,b)=>[-25.2,514.8+115.9*a,-420.7+113.9*b]);for(const[d,z]of[[531,-406.1],[531,-322.8],[615.2,-322.8],[615.2,-406.1]])prism(hex([-25.2,d,z],6.8,'n'),[-5.9,0,0],R)}},
 lug=z=>{prism([[-25.2,538.8,z],[-74.2,546.3,z],[-82.1,559.5,z],[-82.1,585.8,z],[-74.3,598.9,z],[-25.2,606.8,z]],[0,0,-7.45],R);specks(HD[1],R,(a,b)=>[-28-48*a,547+52*b,z])},
 E=R(E0),x=unit(add(E,T,-1)),len=Math.hypot(...add(E,T,-1)),A=h=>add(T,x,h),up=unit(add([0,-1,0],x,x[1])),side=crs(up,x),
 valve=h=>{const p=A(h),P=Array.from({length:6},(_,i)=>{const w=.2+Math.PI/3*i;return add(add(add(p,up,43.6),x,9*Math.cos(w)),side,9*Math.sin(w))});rod(add(p,up,26),add(p,up,44),6.8,{near:0,far:0});prism(P,up.map(v=>v*6.6),q=>q)},
 eyelet=()=>{const e=R([-50.6,575.5,0]);rod([e[0],e[1],-376],[e[0],e[1],-351],23.6)},
 ram=()=>{const sh=o.detail?[.56,.45,.34]:[.5];rod(A(15.3),A(57.7),15.7,{near:0});rod(A(57.7),A(81.6),29.4);valve(69.6);rod(A(1156.6),A(len-14),10.6,{near:0,far:0});rod(A(81.6),A(1120),23.6,{near:0,shade:sh});rod(A(1120),A(1143.2),29.4);valve(1131.6);rod(A(1143.2),A(1156.6),15.7);rod(A(1156.6),A(len-20),10.6,{near:0})},
 pin=()=>prism(hex([-50.6,575,ZF],11.7,'z'),[0,0,5.2],R);
 if(front){fins();glass();frame();plate();lug(ZF-46.9);eyelet();ram();lug(ZF);pin()}else{lug(ZF-46.9);eyelet();ram();lug(ZF);pin();plate();frame();glass();fins()}}
if(typeof window!=='undefined')window.hingeScene=hingeScene;
