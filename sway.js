/* Trees that move in a drawing made of lines. Underneath lies the still drawing; over its trees lies this canvas, point for point at the same place, with the same lines in three sheets:
   A what stands behind the trees, T the trees, N what stands in front of them. r: the part of the drawing that the canvas covers, in units of the drawing; o: the same part in the measure of w,
   which says how freely each spot moves (trunk 0, crown 1); z: size of a crown against the height of that part, f: strength of the wind */
'use strict';
const SWAYS=[];
function sway(el,name){
 const sc=SCENES[name],l=VL.find(l=>l.h===el.parentNode);if(!l||!VTD.can)return null;
 const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return null;el.append(cv);
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);return x},vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D A,T,N;uniform float t,on,asp;uniform vec4 o;uniform vec2 m;
`+NOISE+WIND+`vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
void main(){vec2 P=o.xy+v*o.zw;float w=${sc.w};vec2 q=v-wind(v,w,${sc.z.toFixed(4)},${sc.f.toFixed(2)});gl_FragColor=vec4(over(texture2D(N,v),over(texture2D(T,q*m),texture2D(A,v))).rgb,1.);}`);
 const pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);const u={},X=gl.TEXTURE_2D;let on=false,key='',jobs=[],tx={},m=[1,1];
 const o={name,sc,t:0,on:1,up:0,manual:null,visible:false,ready:false,gone:false,W:0,H:0};
 const start=()=>{if(on)return true;if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(name,gl.getShaderInfoLog(fs));return false}gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  for(const n of['t','on','asp','o','m','A','T','N'])u[n]=gl.getUniformLocation(pr,n);['A','T','N'].forEach((n,i)=>gl.uniform1i(u[n],i));return on=true};
 const halt=()=>{jobs.forEach(j=>j.stop());jobs=[]},SPARE=gl.TEXTURE3;
 // one sheet, in strips
 const sheet=(d,x,y,z,W,H,p)=>{const t=gl.createTexture();gl.activeTexture(SPARE);gl.bindTexture(X,t);gl.texImage2D(X,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(X,a,b);
  const j=VTD.draw(d,x,y,z,W,H,{prio:()=>l.v+p,each(b,y){if(o.gone)return;gl.activeTexture(SPARE);gl.bindTexture(X,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(X,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,b)}});jobs.push(j);return j.p.then(()=>t)};
 // the still drawing has a new size: the sheets are drawn again for it
 const load=()=>{const g=l.g,mine=key,a=Math.round((sc.r[0]-g.x)*g.z),b=Math.round((sc.r[1]-g.y)*g.z),W=Math.round((sc.r[2]-sc.r[0])*g.z),H=Math.round((sc.r[3]-sc.r[1])*g.z);if(W<8||H<8||W>8192)return;const x=g.x+a/g.z,y=g.y+b/g.z,tw=Math.round(W*Math.min(2,4096/W)),k=tw/W,th=Math.round(H*k),px=!g.css.width||String(g.css.width).endsWith('px'),dp=dpx();
  halt();Promise.all([sheet(VD[sc.A],x,y,g.z,W,H,200),sheet(VD[sc.T],x,y,g.z*k,tw,th,210),sheet(VD[sc.N],x,y,g.z,W,H,205)]).then(q=>{if(o.gone||key!==mine)return q.forEach(t=>gl.deleteTexture(t));jobs=[];Object.values(tx).forEach(t=>gl.deleteTexture(t));tx={A:q[0],T:q[1],N:q[2]};q.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(X,t)});m=[1,H*k/th];
   o.W=cv.width=W;o.H=cv.height=H;Object.assign(cv.style,px?{left:a/dp+'px',top:b/dp+'px',width:W/dp+'px',height:H/dp+'px'}:{left:a/g.W*100+'%',top:b/g.H*100+'%',width:W/g.W*100+'%',height:H/g.H*100+'%'});if(!start())return;o.up=0;o.ready=true;o.draw();el.classList.add('ready')},()=>{})};
 o.fit=()=>{};o.tend=()=>{el.classList.toggle('off',PZ.some(p=>p.id===l&&p.cv));if(!l.g||!l.cv||l.job||l.want||l.k===key)return;if(key){const c=l.d.c,f=(v,i)=>v/(c[i+2]-c[i])*100+'%';Object.assign(cv.style,{left:f(sc.r[0]-c[0],0),top:f(sc.r[1]-c[1],1),width:f(sc.r[2]-sc.r[0],0),height:f(sc.r[3]-sc.r[1],1)})}key=l.k;load()};
 o.draw=()=>{if(!o.ready)return;gl.viewport(0,0,o.W,o.H);gl.uniform1f(u.t,o.t);gl.uniform1f(u.on,o.on*o.up);gl.uniform1f(u.asp,o.W/o.H);gl.uniform4f(u.o,...sc.o);gl.uniform2f(u.m,...m);gl.drawArrays(gl.TRIANGLES,0,3)};
 o.step=dt=>{o.t+=dt;o.up=Math.min(1,o.up+dt/.9);o.draw()};
 const io=new IntersectionObserver(e=>o.visible=e[e.length-1].isIntersecting,{rootMargin:'80px'});io.observe(el);SWAYS.push(o);
 o.dispose=()=>{halt();io.disconnect();SWAYS.splice(SWAYS.indexOf(o),1);o.ready=false;o.gone=true;el.classList.remove('ready');cv.remove();const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()};return o}
