/* Trees and plants that move in a drawing made of lines. Underneath lies the still drawing; over its moving parts lies this canvas, point for point at the same place, with the same lines in three sheets:
   A what stands behind the trees, T the trees, N what stands in front of them. r: the part of the drawing that the canvas covers, in units of the drawing (parts: several of them);
   o: the same part in the measure of w, which says how freely each spot moves (trunk 0, crown 1); M: a picture that says it instead, over the whole drawing;
   B, O: for a place that changes, what stood there before and its trees; the change runs over it as benchView says (bench.js);
   h: the height that z (size of a crown) and f (strength of the wind) are measured by; wn, zn, fn: the same for the sheet in front, if that moves too */
'use strict';
const SWAYS=[];
// a part r of what canvas g shows, in whole points of it: its size, what it shows, and where it goes on the page
const partV=(g,r)=>{const e=1e-3,a=Math.max(0,Math.floor((r[0]-g.x)*g.z+e)),b=Math.max(0,Math.floor((r[1]-g.y)*g.z+e)),W=Math.min(g.W,Math.ceil((r[2]-g.x)*g.z-e))-a,H=Math.min(g.H,Math.ceil((r[3]-g.y)*g.z-e))-b;if(W<8||H<8)return null;
 const o={a,b,W,H,z:g.z,x:g.x+a/g.z,y:g.y+b/g.z};if(g.t){const[x,y,s,k]=g.t;o.t=[x+a/k*s,y+b/k*s,s,k];o.css=atV(...o.t,W,H);return o}
 const u=String(g.css.width).endsWith('%')?'%':'px',i=parseFloat(g.css.width)/g.W,j=parseFloat(g.css.height)/g.H,L=parseFloat(g.css.left)||0,U=parseFloat(g.css.top)||0;o.css={left:L+a*i+u,top:U+b*j+u,width:W*i+u,height:H*j+u};return o};
function sway(el,name){
 const sc=SCENES[name],l0=VL.find(l=>l.h===el.parentNode);if(!l0||!VTD.can)return null;
 const PS=sc.parts||[sc.r],R0=sc.r||[l0.d.c[0],l0.d.c[1]],H0=sc.h||R0[3]-R0[1],cv=document.createElement('canvas'),gl=cv.getContext('webgl',{antialias:false,alpha:!!sc.parts,premultipliedAlpha:true});if(!gl)return null;el.append(cv);
 const n_=v=>v.toFixed(4),sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);return x},vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D A,T,N,M${sc.B?',B,O':''};uniform float t,on,asp,old;uniform vec4 o,q,g;uniform vec2 m;
`+NOISE+WIND+(sc.B?WAS:'')+`vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
void main(){vec2 P=o.xy+v*o.zw,Q=q.xy+v*q.zw,G=g.xy+v*g.zw;float w=${sc.w};vec2 a=v-wind(Q,w,${n_(sc.z)},${n_(sc.f)})/q.zw;${sc.wn?`float x=${sc.wn};vec2 b=(v-wind(Q+7.,x,${n_(sc.zn)},${n_(sc.fn)})/q.zw)*m;`:'vec2 b=v;'}vec4 c=vec4(0.);${sc.B?'if(old>0.)':''}c=over(texture2D(N,b),over(texture2D(T,a*m),texture2D(A,v)));${sc.B?'if(old<1.){vec4 e=over(texture2D(O,b),texture2D(B,v));c=old>0.?mix(e,c,was(vec2(28.2+G.x*846.85,28.35+G.y*547.7),old)):e;}':''}gl_FragColor=c;}`);
 const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);const u={},X=gl.TEXTURE_2D,LIM=Math.min(8192,gl.getParameter(gl.MAX_TEXTURE_SIZE));let on=false,key='',jobs=[],tx=[],mask=!sc.M,box=null;
 const o={name,sc,t:0,on:1,up:0,manual:null,visible:false,ready:false,gone:false,W:0,H:0};
 const wrap=()=>{for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(X,a,b)};
 const start=()=>{if(on)return true;if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(name,gl.getShaderInfoLog(fs));return false}gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  for(const n of['t','on','asp','old','o','q','g','m','A','T','N','M','B','O'])u[n]=gl.getUniformLocation(pr,n);['A','T','N'].forEach((n,i)=>gl.uniform1i(u[n],i));gl.uniform1i(u.M,4);gl.uniform1i(u.B,5);gl.uniform1i(u.O,6);gl.uniform1f(u.asp,1);return on=true};
 // how far the change has come: 0 the place as it was, 1 as it is
 let now=null;const goal=()=>+(el.parentNode.dataset.i||0)>1?1:0,age=()=>bv&&bv.ready?now=bv.p:now===null?now=goal():now;
 const halt=()=>{jobs.forEach(j=>j.stop());jobs=[]},SPARE=gl.TEXTURE3;
 if(sc.M)file(sc.M).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'})).then(b=>{if(o.gone)return;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(X,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(X,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,b);wrap();b.close();mask=true;show()}).catch(e=>console.error(sc.M,e));
 // one sheet, in strips
 const sheet=(d,x,y,z,W,H,p)=>{const t=gl.createTexture();gl.activeTexture(SPARE);gl.bindTexture(X,t);gl.texImage2D(X,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);wrap();
  const j=VTD.draw(d,x,y,z,W,H,{prio:()=>l0.v+p,each(b,y){if(o.gone)return;gl.activeTexture(SPARE);gl.bindTexture(X,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(X,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,b)}});jobs.push(j);return j.p.then(()=>t)};
 const free=()=>{for(const p of tx)p.q.forEach(t=>gl.deleteTexture(t));tx=[]};
 // the new sheets take the place of the old ones all at once
 let next=null;const show=()=>{if(!next||!mask||o.gone)return;const{ps,b,css}=next;next=null;free();tx=ps;box=b;o.W=cv.width=b.W;o.H=cv.height=b.H;Object.assign(cv.style,css);if(!start())return;if(!o.ready)o.up=0;o.ready=true;o.draw();el.classList.add('ready')};
 // the still drawing has a new size, or the camera shows another part: the sheets are drawn again for it
 const load=l=>{const g=l.g,mine=key,ps=PS.map(r=>partV(g,r)).filter(p=>p&&p.W<=LIM&&p.H<=LIM);halt();next=null;if(!ps.length)return;
  const a=Math.min(...ps.map(p=>p.a)),c=Math.min(...ps.map(p=>p.b)),W=Math.max(...ps.map(p=>p.a+p.W))-a,H=Math.max(...ps.map(p=>p.b+p.H))-c,b=partV(g,[g.x+a/g.z,g.y+c/g.z,g.x+(a+W)/g.z,g.y+(c+H)/g.z]);
  Promise.all(ps.map(p=>{const k=Math.max(1,Math.min(2,LIM/p.W,LIM/p.H,Math.sqrt((small?5e6:9e6)/(p.W*p.H)))),w=Math.round(p.W*k),k_=w/p.W,h=Math.round(p.H*k_);p.m=[1,p.H*k_/h];const big=[p.x,p.y,g.z*k_,w,h],one=[p.x,p.y,g.z,p.W,p.H];p.l=p.a-a;p.t=H-(p.b-c)-p.H;
   return Promise.all([sheet(VD[sc.A],...one,200),sheet(VD[sc.T],...big,210),sheet(VD[sc.N],...sc.wn?big:one,205),...sc.B?[sheet(VD[sc.B],...one,206),sheet(VD[sc.O],...sc.wn?big:one,207)]:[]]).then(q=>{p.q=q})})).then(()=>{if(o.gone||key!==mine)return ps.forEach(p=>p.q.forEach(t=>gl.deleteTexture(t)));jobs=[];next={ps,b,css:b.css};show()},()=>{})};
 // the drawing that lies under it now: in a zoom story each step of the camera has its own
 const cur=()=>{const s=l0.story;return s&&l0.h.parentNode===s.vw?l0.L.find(q=>q.on)||l0:l0};
 o.fit=()=>{};o.tend=()=>{o.turn();const l=cur();el.classList.toggle('off',PZ.some(p=>p.id===l&&p.cv));const k=l.k+'/'+(l.j||0);if(!l.g||!l.cv||l.job||l.want||k===key)return;
  if(key&&box){const c=l.d.c,f=(v,i)=>v/(c[i+2]-c[i])*100+'%';Object.assign(cv.style,{left:f(box.x-c[0],0),top:f(box.y-c[1],1),width:f(box.W/box.z,0),height:f(box.H/box.z,1),transform:'none'})}key=k;load(l)};
 o.draw=()=>{if(!o.ready)return;const C=l0.d.c,k=sc.o?sc.o[2]/(R0[2]-R0[0]):1;gl.uniform1f(u.t,o.t);gl.uniform1f(u.on,o.on*o.up);if(sc.B)gl.uniform1f(u.old,o.age=age());
  for(const p of tx){const w=p.W/p.z,h=p.H/p.z,x=p.x-R0[0],y=p.y-R0[1];gl.viewport(p.l,p.t,p.W,p.H);gl.uniform4f(u.q,x/H0,y/H0,w/H0,h/H0);gl.uniform4f(u.o,(sc.o?sc.o[0]:0)+x*k,(sc.o?sc.o[1]:0)+y*k,w*k,h*k);gl.uniform4f(u.g,(p.x-C[0])/(C[2]-C[0]),(p.y-C[1])/(C[3]-C[1]),w/(C[2]-C[0]),h/(C[3]-C[1]));gl.uniform2f(u.m,...p.m);
   p.q.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+(i>2?i+2:i));gl.bindTexture(X,t)});gl.drawArrays(gl.TRIANGLES,0,3)}};
 o.off=()=>el.classList.contains('off');o.seen=()=>tx.map(p=>[p.x,p.y,p.x+p.W/p.z,p.y+p.H/p.z]);o.turn=()=>{if(sc.B&&o.ready&&o.age!==age())o.draw()};
 o.step=dt=>{o.t+=dt;if(sc.B)now+=Math.max(-dt/1.4,Math.min(dt/1.4,goal()-now));o.up=Math.min(1,o.up+dt/.9);o.draw()};
 const io=new IntersectionObserver(e=>o.visible=e[e.length-1].isIntersecting,{rootMargin:'80px'});io.observe(el);SWAYS.push(o);
 o.dispose=()=>{halt();io.disconnect();SWAYS.splice(SWAYS.indexOf(o),1);o.ready=false;o.gone=true;el.classList.remove('ready');cv.remove();const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()};return o}
