// Living images. Each scene is one still picture plus masks; the shader moves only what the masks allow.
'use strict';
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
`;
// wind for trees. A gust front crosses the picture from left to right; crowns lean away from it and spring back, branches follow at their own pace, leaves flutter only while the gust is on them.
// w: how freely this spot moves (trunk 0, crown 1), z: size of a crown against the height of the picture, f: strength of the wind
const WIND=`vec2 wind(vec2 p,float w,float z,float f){if(w<.004)return vec2(0.);vec2 P=p*vec2(asp,1.)/z;float s=t*(.75+.25*f);
 float g=.16+.84*ss(.22,.8,ns(vec2(P.x*.32-s*.42,P.y*.16+s*.05))*.78+ns(vec2(P.x*.8-s*.9,9.3))*.22);
 float a=ns(P*.8+3.)*5.,b=ns(P*3.3+11.)*7.,c=ns(P*3.1+29.)*7.,l=ns(P*13.)*8.,m=ns(P*12.+5.)*8.;
 float lean=g*(.72+.28*sin(s*1.75+a))+.10*sin(s*1.05+a*.7);
 vec2 d=vec2(lean*.036,lean*lean*.009)+vec2(sin(s*3.1+b),.8*cos(s*2.6+c))*(.18+.82*g)*.0062+vec2(sin(s*7.3+l),cos(s*6.4+m))*g*g*.0019;
 return on*w*f*z*d/vec2(asp,1.);}
`;
const HEAD=`precision highp float;varying vec2 v;
uniform sampler2D A,B,M,N;uniform float t,k,on,asp;uniform vec2 cs,co;
`+NOISE+WIND;
// The still picture lies underneath, sharp, at its full size. The canvas on top is clear, and paints only what moves: the crowns of the trees (rects), and the birds.
// z: size of a crown, f: strength of the wind
const TREE=(z,f,two)=>`void main(){vec2 p=v*cs+co;float w=texture2D(M,p).g,a=ss(.02,.09,w)*ss(.004,.03,on);if(a<.004)discard;vec2 q=p-wind(p,w,${z},${f});q=mix(p,q,ss(0.,.06,texture2D(M,q).g));vec3 c=texture2D(A,q).rgb;${two?'if(k>.001)c=mix(c,texture2D(B,q).rgb,k);':''}gl_FragColor=vec4(c*a,a);}`;
// birds. s: span against the height of the picture, y: height in the part of the picture that is seen, d: direction, f: in front of the building, p: place in the row
const flock=l=>l.map(([s,y,d,f,p],i)=>({s,y,d,f,p,i}));
const DAY={body:[.95,.95,.94],top:[.86,.87,.89],low:[.54,.56,.60],a:.92},DUSK={body:[.62,.54,.53],top:[.44,.44,.54],low:[.24,.25,.35],a:.9};
const S2=[[0,0,.381,.5873],[.874,.1498,.126,.4343]],W2=[2070,1920];
const SCENES={
r1:{size:[2048,1899],pos:.62,part:.67,rects:[[.97,.2708,.03,.3808],[.76,.4261,.18,.2309],[0,.4315,.048,.1143]],tex:{A:'v1.webp',M:'m1.png'},fs:TREE('.26','1.'),ink:[DAY],
 birds:flock([[.052,.13,1,0,.30],[.043,.19,1,0,.24],[.047,.09,1,0,.17],[.036,.24,1,0,.36],[.078,.30,1,1,.78],[.030,.06,-1,0,.70],[.034,.10,-1,0,.62],[.064,.20,-1,1,.12]])},
r2:{size:W2,pos:.66,part:.6,rects:S2,tex:{A:'v2.webp',M:'m2.png'},fs:TREE('.42','.85'),ink:[DAY],
 birds:flock([[.060,.10,-1,0,.36],[.036,.15,-1,0,.45],[.055,.07,-1,0,.60],[.033,.21,-1,0,.52],[.082,.27,-1,1,.95],[.040,.17,1,0,.42],[.034,.12,1,0,.33],[.070,.34,1,1,.88]])},
ev:{size:W2,pos:.66,part:.6,rects:S2,tex:{A:'v2.webp',M:'m2.png',B:'v2e.webp'},fs:TREE('.42','.85',1),ink:[DAY,DUSK],
 birds:flock([[.058,.07,-1,0,.36],[.036,.12,-1,0,.46],[.052,.04,-1,0,.60],[.074,.13,-1,1,.92],[.038,.10,1,0,.40],[.062,.17,1,1,.05]])},
st:{size:W2,pos:.66,part:.6,rects:S2,tex:{A:'v2s.webp',M:'m2.png'},fs:TREE('.42','1.6')},
r3:{size:W2,pos:.8,part:.54,rects:[[0,.1412,.34,.3879]],tex:{A:'v3.webp',M:'m3.png'},fs:TREE('.32','1.3')},
dr:{size:[753,493],pos:.5,part:.41,rects:[[.548,0,.452,.3914]],tex:{A:'rdrop.webp',M:'m6.png'},fs:TREE('.42','1.1')},
ct:{size:[2000,2226],pos:.5,part:.74,rects:[[.336,.3073,.404,.4124]],tex:{A:'rcourt.webp',M:'m5.png'},fs:TREE('.26','.9')},
// a candle on the table: its flame and the light around it are never quite still
cd:{size:[2000,2228],pos:.5,rects:[[.62,.66,.32,.27]],tex:{},fs:`void main(){vec2 p=v*cs+co,d=(p-vec2(.7775,.797))*vec2(1.,1.114);float n=ns(vec2(t*2.1,3.))*.6+ns(vec2(t*6.3,9.))*.4,f=(n-.5)*on;
 float g=exp(-dot(d,d)*130.)*.34+exp(-dot(d,d)*2600.)*.5;vec3 c=vec3(1.,.62,.28)*g*max(0.,.42+f*1.5)*on;gl_FragColor=vec4(c,0.);}`},
// the light that falls through the pool on the floor of the gallery: it drifts and swims as if the water above moved. Worked out on the floor itself (F), so it grows calmer and finer with distance; B: the floor without that light
ga:{size:[2000,1648],pos:.5,rects:[[.23,0,.44,.53],[.47,.58,.05,.04],[.74,.34,.26,.31],[0,.65,1,.35]],tex:{A:'rgal.webp',M:'m7.png',B:'gb.webp'},fs:`vec3 pool(vec2 p,float w){float d=max(.62-p.y,.08),s=t*.9;vec2 F=vec2((p.x-.5)*asp,1.)/d,e=vec2(ns(F*3.+vec2(s*.5,s*.2)),ns(F*3.+vec2(23.-s*.3,s*.45)))-.5,g=vec2(ns(F*8.+vec2(7.-s*.8,s*.5)),ns(F*8.+vec2(s*.6,41.+s*.7)))-.5,v=vec2(.024,.010)*d*w*on,o=(e*.052+g*.018)*d*w*on;
 float a=fract(t*.16),b=fract(t*.16+.5),m=abs(a*2.-1.);vec2 P=p+o+v*(a-.5)*2.,Q=p+o+v*(b-.5)*2.;vec3 z=texture2D(A,p).rgb,x=mix(z,texture2D(A,P).rgb,ss(.05,.5,texture2D(M,P).r)),y=mix(z,texture2D(A,Q).rgb,ss(.05,.5,texture2D(M,Q).r)),c=mix(x,y,m*on);return c+(c-vec3(.50,.54,.53))*on*w*(ns(F*2.2+vec2(s*.55,60.-s*.4))-.35)*.9;}
 vec3 wall(vec2 p,float w){float s=t*1.1;vec2 o=vec2(ns(vec2(p.x*26.+s*.3,p.y*20.-s*.5))-.5,ns(vec2(p.x*22.-s*.35,p.y*18.+s*.4))-.5)*vec2(.018,.022)*w*on;vec3 c=mix(texture2D(A,p).rgb,texture2D(A,p+o).rgb,ss(.02,.3,texture2D(M,p+o).b));float l=dot(c,vec3(.333));return c+max(l-.70,0.)*on*w*(ns(vec2(p.x*30.+s*.6,p.y*14.-s*.3))-.45)*1.6;}
 void main(){vec2 p=v*cs+co;vec3 M3=texture2D(M,p).rgb;if(M3.r>.004){gl_FragColor=vec4(pool(p,M3.r),1.);return;}if(M3.b>.004){gl_FragColor=vec4(wall(p,M3.b),1.);return;}float w=M3.g;if(w<.004)discard;float d=max(p.y-.655,.02),s=t*1.25;vec2 F=vec2((p.x-.5)*asp,-1.)/d;
 vec2 o=vec2(ns(F*1.5+vec2(s*.30,s*.11)),ns(F*1.5+vec2(17.-s*.12,s*.27)))*.42+vec2(ns(F*3.7+vec2(5.-s*.42,s*.2)),ns(F*3.7+vec2(s*.24,31.+s*.4)))*.15-.285,q=p+o*vec2(d/asp,d*d)*w*on;
 float g=1.+on*w*(.3+(ns(F*1.1+vec2(40.-s*.34,s*.23))-.5)*1.7);vec3 b=texture2D(B,p).rgb,c=b+(texture2D(A,q).rgb-texture2D(B,q).rgb)*g;float a=ss(.0,.35,w);gl_FragColor=vec4(c*a,a);}`},
// the garden of the bench: the crown moves above, the palms and the large leaves stand in front of everything but the tree. m4: how freely each spot of them moves
r4:{sway:true,tex:{M:'m4.png'},M:'m4.png',A:'r4a',T:'r4p',N:'r4t',B:'r4g',O:'r4u',parts:[[0,106.3,2869.3,262],[2080,106.3,2690,1280],[680,190,990,620],[1125,106.3,1505,310]],h:1855.7,z:.13,f:.8,w:'texture2D(M,G).g',wn:'ss(.068,0.,Q.y)*ss(0.,.02,G.x)*ss(1.,.98,G.x)',zn:.13,fn:.8},
// the garden stands in front of the station: each crown moves from its trunk, the grass from the ground
d4:{sway:true,tex:{},A:'d4b',T:'d4t',N:'d4m',r:[716.67,394.44,2377.78,938.89],o:[258.346,131.449,598.000,196.000],z:0.4935,f:1.1,w:'max(ss(258.,190.,P.y),ss(318.,288.,P.y)*ss(280.,292.,P.y)*.42)'}
};
// A bird is drawn from its joints: shoulder, wrist and tip of both wings, turned in space, five moments of each beat laid over one another as the eye would see them.
const BVS='attribute vec2 a;uniform vec4 box;uniform vec2 res;varying vec2 q;void main(){q=box.xy+a*box.zw;gl_Position=vec4(q/res*2.-1.,0.,1.);gl_Position.y*=-1.;}';
const BFS=`precision highp float;varying vec2 q;uniform sampler2D M;uniform vec2 res,cs,co,bd[2];uniform vec4 J[25],sh[5];uniform vec3 cb,ct,cl;uniform float al,fr,bw;
float quad(vec2 a,vec2 b,vec2 c,vec2 d){float s=sign((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)+(c.x-a.x)*(d.y-a.y)-(c.y-a.y)*(d.x-a.x)),m=-1e3;vec2 P[4];P[0]=a;P[1]=b;P[2]=c;P[3]=d;
 for(int i=0;i<4;i++){vec2 u=P[i],w=i==0?b:i==1?c:i==2?d:a,e=w-u;float l=length(e);if(l>.01)m=max(m,s*((q.x-u.x)*e.y-(q.y-u.y)*e.x)/l);}return clamp(.5-m,0.,1.);}
void main(){vec4 n=vec4(0.),f=vec4(0.);
 for(int i=0;i<5;i++){vec4 a,b,c,d,e;if(i==0){a=J[0];b=J[1];c=J[2];d=J[3];e=J[4];}else if(i==1){a=J[5];b=J[6];c=J[7];d=J[8];e=J[9];}else if(i==2){a=J[10];b=J[11];c=J[12];d=J[13];e=J[14];}else if(i==3){a=J[15];b=J[16];c=J[17];d=J[18];e=J[19];}else{a=J[20];b=J[21];c=J[22];d=J[23];e=J[24];}
  float x=quad(a.xy,b.xy,c.xy,d.xy),y=quad(b.xy,e.xy,e.xy,c.xy)*(1.-x);n+=vec4(mix(cl,ct,sh[i].x)*x+mix(cl,ct,sh[i].y)*y,x+y)*.2;
  x=quad(a.zw,b.zw,c.zw,d.zw);y=quad(b.zw,e.zw,e.zw,c.zw)*(1.-x);f+=vec4(mix(cl,ct,sh[i].z)*x+mix(cl,ct,sh[i].w)*y,x+y)*.2;}
 vec2 u=bd[1]-bd[0],w=q-bd[0];float g=clamp(dot(w,u)/dot(u,u),0.,1.),r=bw*(g<.62?mix(.22,1.,smoothstep(0.,.62,g)):mix(1.,.5,(g-.62)/.38)),o=clamp(r+.5-length(w-u*g),0.,1.);
 float lit=smoothstep(r,-r,(w.y-u.y*g));vec4 B=vec4(cb*(.66+.34*lit),1.)*o,c=f;c=B+c*(1.-B.a);c=n+c*(1.-n.a);
 vec3 m=texture2D(M,q/res*cs+co).rgb;gl_FragColor=c*al*(1.-mix(m.r,m.b,fr));}`;
const N1=(x,s)=>{const h=i=>{const v=Math.sin((i+s*17.3)*127.1)*43758.5453;return v-Math.floor(v)},i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return h(i)*(1-u)+h(i+1)*u};
// where bird b is at moment t, in heights of the picture; w: the part that is seen
function fly_(b,t,w){const L=w.w+.34+b.s*2,u=(t*b.s*(1.75+.3*(b.i%3))+b.p*L),n=Math.floor(u/L),x=u-n*L-.17-b.s,q=(b.i*2.4+n*1.7);
 return{x:w.x+(b.d>0?x:w.w-x),y:w.y+w.h*(b.y+.035*Math.sin(n*4.1+b.i))+b.s*(1.1*Math.sin(x*3.1+q)+.35*Math.sin(x*7.7+q*2.3))+.02*(N1(t*.35,b.i)-.5)}}
function joints(b,t,w,H){const J=new Float32Array(100),S=new Float32Array(20),c=fly_(b,t,w),e=fly_(b,t+.12,w),sp=b.s*H,yaw=(.42+.34*Math.sin(b.i*2.1+t*.13))*(b.i%2?1:-1),cy=Math.cos(yaw),sy=Math.sin(yaw),E=.42+.08*Math.sin(b.i*1.3),ce=Math.cos(E),se=Math.sin(E),pit=Math.atan2(-(e.y-c.y),Math.abs(e.x-c.x)+1e-4)*.75,cp=Math.cos(pit),spn=Math.sin(pit),D=b.d;
 // some beats, then a glide
 const f=(2.5+.9*(b.i*.37%1))*Math.min(1.5,Math.sqrt(.052/b.s)),bk=.13*Math.sin(t*.5+b.i),beat=s=>{const x=(N1(s*.42,b.i+3)-.40)/.22;return Math.min(1,Math.max(.07,x))},px=(x,y,z)=>{const X=x*cy-y*sy,Y=x*sy+y*cy,U=z*ce-Y*se;return[(X*cp-U*spn)*D,-(X*spn+U*cp)]};
 let mx=.3;const k0=beat(t),bob=-.028*k0*Math.cos(t*f*6.2832);
 for(let i=0;i<5;i++){const s=t-i*.005,p=s*f*6.2832+b.i*1.9,k=k0,a=.16+k*(.10+.62*Math.sin(p)),o=a-.20+k*(.10+.52*Math.sin(p-1.05)),fold=1-.16*k*Math.max(0,Math.cos(p-.3));
  for(let j=0;j<2;j++){const g=j?-1:1,A=a+g*bk,O=o+g*bk,wy=.045+Math.cos(A)*.20*fold,wz=.03+Math.sin(A)*.20*fold,ty=wy+Math.cos(O)*.27*fold,tz=wz+Math.sin(O)*.27*fold,P=[[.085,.035,.03],[.125,wy,wz],[-.015,wy,wz],[-.085,.035,.02],[-.045-.05*k,ty,tz]].map(v=>px(v[0],v[1]*g,v[2]));
   P.forEach((v,n)=>{const m=Math.abs(v[0])>Math.abs(v[1])?Math.abs(v[0]):Math.abs(v[1]);if(m>mx)mx=m;J[(i*5+n)*4+j*2]=v[0]*sp;J[(i*5+n)*4+j*2+1]=v[1]*sp});
   // the upper side of a wing is in the light, the under side in its own shade
   const ar=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]),q=v=>{v=.5-v*g*D*26;return v<0?0:v>1?1:v};S[i*4+j*2]=q(ar(P[0],P[1],P[2]));S[i*4+j*2+1]=q(ar(P[1],P[4],P[2]))}}
 return{x:c.x*H,y:(c.y+bob*b.s)*H,J,S,r:mx*sp+3,b0:px(-.215,0,-.005).map(v=>v*sp),b1:px(.215,0,.012).map(v=>v*sp),w:Math.max(.9,sp*.043)}}
// pictures are decoded off the main thread and handed to the graphics card one per frame, more slowly while the page moves
const OPT={premultiplyAlpha:'none',colorSpaceConversion:'none'};let byFetch=true;
const PLATE=new Set(Object.values(SCENES).flatMap(s=>Object.values(s.tex)));
// files of the plates are kept once they are here, so a plate can be made again without waiting
const files={},file=f=>files[f]||(files[f]=fetch('img/'+f).then(r=>{if(!r.ok)throw Error(f);return r.blob()}),files[f].catch(()=>delete files[f]),files[f]);
const grab=async f=>{if(byFetch)try{return await createImageBitmap(await(PLATE.has(f)?file(f):fetch('img/'+f).then(r=>{if(!r.ok)throw 0;return r.blob()})),OPT)}catch(e){byFetch=false}
 const im=new Image();im.decoding='async';await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>{console.error('missing '+f);no(Error(f))};im.src='img/'+f});return new Promise(ok=>later(()=>{createImageBitmap(im,OPT).then(ok,()=>ok(im))}))};
const jobs=[];let jobOn=false,jobN=0;const later=fn=>{jobs.push(fn);if(!jobOn){jobOn=true;requestAnimationFrame(work)}},work=()=>{if(jobs.length&&(!window.BUSY||!(window.SLOW>20)||++jobN%2===0)){const j=jobs.shift();if(j()===false)jobs.push(j)}if(jobs.length)requestAnimationFrame(work);else jobOn=false};
// a picture goes to the graphics card in strips, one a frame, so the page never waits for it. part: how much of its height is needed
function send(gl,unit,im,opt,part,dead,ok){const T=gl.TEXTURE_2D,U=gl.UNSIGNED_BYTE,F=gl.RGBA,tx=gl.createTexture(),w=im.width,h=im.height,H=Math.ceil(h*part),shut=b=>b.close&&b.close(),bind=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,tx);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)};let y=0;
 const next=()=>{if(dead())return shut(im);if(y>=H){shut(im);return ok()}const at=y,n=Math.min(128,H-y);y+=n;createImageBitmap(im,0,at,w,n,opt).then(b=>later(()=>{if(!dead()){bind();gl.texSubImage2D(T,0,0,at,F,U,b)}shut(b);next()}),()=>later(()=>{if(dead())return;bind();gl.texImage2D(T,0,F,F,U,im);ok()}))};
 later(()=>{if(dead())return shut(im);bind();gl.texImage2D(T,0,F,w,h,0,F,U,null);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(T,p,v);next()})}
function alive(el,name,opt={}){
 const sc=SCENES[name],cv=document.createElement('canvas'),ov=sc.over&&document.createElement('canvas');el.append(cv);if(ov)el.append(ov);
 const gl=cv.getContext('webgl',{antialias:false,alpha:!!sc.rects,preserveDrawingBuffer:!!opt.keep});if(!gl)return null;
 const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o},vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,HEAD+sc.fs);
 const link=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);return p},pr=link(vs,fs),bp=sc.birds&&link(sh(gl.VERTEX_SHADER,BVS),sh(gl.FRAGMENT_SHADER,BFS)),bu={};let buf,bbuf;const pc=gl.getExtension('KHR_parallel_shader_compile'),u={};
 const o={name,sc,t:opt.t||0,on:1,up:0,manual:null,visible:false,ready:false,gone:false,W:0,H:0};let left=1;
 const done=()=>{if(!--left&&!o.gone){o.ready=true;o.draw();el.classList.add('ready')}};
 later(()=>{if(o.gone)return;if(pc&&!(gl.getProgramParameter(pr,pc.COMPLETION_STATUS_KHR)&&(!bp||gl.getProgramParameter(bp,pc.COMPLETION_STATUS_KHR))))return false;if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(name,gl.getShaderInfoLog(fs));return}
  if(bp){if(!gl.getProgramParameter(bp,gl.LINK_STATUS))console.error('birds',gl.getProgramInfoLog(bp));gl.useProgram(bp);bbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);for(const n of['box','res','cs','co','bd','J','sh','cb','ct','cl','al','fr','bw'])bu[n]=gl.getUniformLocation(bp,n);gl.uniform1i(gl.getUniformLocation(bp,'M'),Object.keys(sc.tex).indexOf('M'))}
  gl.useProgram(pr);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  for(const n of['t','k','on','asp','cs','co'])u[n]=gl.getUniformLocation(pr,n);Object.keys(sc.tex).forEach((n,i)=>gl.uniform1i(gl.getUniformLocation(pr,n),i));done()});
 Object.entries(sc.tex).forEach(([n,f],i)=>{left++;grab(f).then(im=>send(gl,i,im,OPT,sc.part||1,()=>o.gone,done),()=>{})});
 o.fit=()=>{const r={width:el.clientWidth,height:el.clientHeight},d=Math.min(devicePixelRatio||1,r.width<700?3:2)*(r.width<700?1:+el.dataset.q||1),m=Math.min(1,(sc.cap||(sc.rects?2600:2400))/(r.width*d));o.W=Math.max(2,Math.round(r.width*d*m));o.H=Math.max(2,Math.round(r.height*d*m));cv.width=o.W;cv.height=o.H;if(ov){ov.width=o.W;ov.height=o.H}if(o.ready)o.draw()};
 o.draw=()=>{const[w,h]=sc.size,ia=w/h,ba=o.W/o.H,z=sc.z||1;let sx=1,sy=1;if(ba>ia)sy=ia/ba;else sx=ba/ia;sx*=z;sy*=z;const cx=(1-sx)*(opt.x??.5),cy=(1-sy)*(o.pos??sc.pos),K=o.manual??(sc.k?sc.k(o.t):0);
  gl.viewport(0,0,o.W,o.H);if(bp){gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}gl.uniform1f(u.t,o.t);gl.uniform1f(u.k,o.on||o.manual!=null?K:0);gl.uniform1f(u.on,o.on*o.up);gl.uniform1f(u.asp,ia);gl.uniform2f(u.cs,sx,sy);gl.uniform2f(u.co,cx,cy);
  if(sc.rects){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const b=[];for(const[x,y,w,h]of sc.rects){const X=q=>((q-cx)/sx-.5)*2,Y=q=>(.5-(q-cy)/sy)*2,l=X(x),r=X(x+w),t=Y(y),u=Y(y+h);b.push(l,t,r,t,l,u,l,u,r,t,r,u)}gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,b.length/2)}
  else gl.drawArrays(gl.TRIANGLES,0,3);
  if(bp){gl.useProgram(bp);gl.bindBuffer(gl.ARRAY_BUFFER,bbuf);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const H=o.H/sy,w={x:cx*ia,y:cy,w:sx*ia,h:sy},k=sc.ink[1]?K:0,c=n=>sc.ink[0][n].map((v,i)=>k?v+(sc.ink[1][n][i]-v)*k:v);
   gl.uniform2f(bu.res,o.W,o.H);gl.uniform2f(bu.cs,sx,sy);gl.uniform2f(bu.co,cx,cy);gl.uniform3fv(bu.cb,c('body'));gl.uniform3fv(bu.ct,c('top'));gl.uniform3fv(bu.cl,c('low'));gl.uniform1f(bu.al,.94*(o.on?o.up:1));
   for(const b of sc.birds){const q=joints(b,o.t+40,w,H),X=q.x-w.x*H,Y=q.y-cy*H;if(X<-q.r||X>o.W+q.r||Y>o.H+q.r||Y<-q.r)continue;for(let i=0;i<100;i+=2){q.J[i]+=X;q.J[i+1]+=Y}gl.uniform4f(bu.box,X,Y,q.r,q.r);gl.uniform4fv(bu.J,q.J);gl.uniform4fv(bu.sh,q.S);gl.uniform2fv(bu.bd,[X+q.b0[0],Y+q.b0[1],X+q.b1[0],Y+q.b1[1]]);gl.uniform1f(bu.bw,q.w);gl.uniform1f(bu.fr,b.f);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.disable(gl.BLEND)}
  if(ov){const g=ov.getContext('2d'),q=o.W/(w*sx);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,o.W,o.H);g.setTransform(q,0,0,q,-cx*w*q,-cy*h*q);sc.over(g,o.t,K,o.on)}o.K=K};
 o.step=dt=>{o.t+=dt;o.up=Math.min(1,o.up+dt/.9);o.draw()};
 let rz=0;const ro=new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(o.fit,o.W>2?160:0)}),io=new IntersectionObserver(e=>o.visible=e[e.length-1].isIntersecting,{rootMargin:'80px'});ro.observe(el);io.observe(el);
 o.dispose=()=>{clearTimeout(rz);ro.disconnect();io.disconnect();o.ready=false;o.gone=true;el.classList.remove('ready');cv.remove();if(ov)ov.remove();const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()};o.fit();return o}

// the still picture under a plate is cropped exactly like its first frame, so nothing jumps when the plate takes over
function stillFit(el){const sc=SCENES[el.dataset.s];if(sc.sway)return;const z=1/(sc.z||1)*100,w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;el.style.backgroundSize=w/h>sc.size[0]/sc.size[1]?z.toFixed(3)+'% auto':'auto '+z.toFixed(3)+'%';el.style.backgroundPosition=`${(+(el.dataset.x||.5)*100).toFixed(1)}% ${((el.dataset.y?+el.dataset.y:sc.pos)*100).toFixed(1)}%`}
