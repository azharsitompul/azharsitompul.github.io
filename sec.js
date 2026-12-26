// Section X-X from the Figma drawings. The plan lies down as the floor, the section stands up on the line X-X.
'use strict';
window.HY=423.6;window.PK=2.823;window.PX=-487.2;
function sectionView(cv,small){
// a clear canvas, though every point of it gets painted: a browser takes a solid one for granted, and leaves what was there before standing under it whenever the graphics card is late with it (smears while scrolling)
const gl=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});if(!gl)return null;
// a graphics card that drops the drawing: the still picture takes its place, and the drawing is set up again
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ready=false;run=false;cv.parentNode.classList.remove('ready')},{once:true});cv.addEventListener('webglcontextrestored',()=>{o.back=true},{once:true});
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
// P: the whole plan, R: the part of it that the camera comes close to, Q: the part in view where the scroll bar stopped on the way there, S: the section, K: its tree at twice the size, C: what is cut, M: depth, sky, wind.
// The four numbers of a picture say where a place of the drawing lies on it. The pictures are drawn for this screen: at rest, a point of the picture is a point of the screen
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D S,C,M,P,R,K,Q;uniform vec4 Sn,Pn,Rn,Kn,Qn;uniform vec2 res,off;uniform float z,th,ip,rev,life,t,cutp,poche;
const vec2 SS=vec2(846.85,464.3),EY=vec2(412.6,256.6);const float HY=423.6,PK=2.823,PX=-487.2;const vec3 BLUE=vec3(.118,.341,.839);
const float asp=1.824,on=1.;
${NOISE+WIND}vec3 tex(sampler2D s,vec4 n,vec2 u,vec2 dx,vec2 dy){return textureGrad(s,u*n.xy+n.zw,dx*n.xy,dy*n.xy).rgb;}
void main(){vec2 q=(v*res-off)/z;float s1=sin(th),c1=cos(th),dy=q.y-EY.y;vec3 col=vec3(1.);
 // floor: the plan
 float dn=c1+dy*ip*s1,sP=(HY-q.y)/(abs(dn)>1e-4?dn:1e-4),kP=1.+sP*s1*ip;vec2 uP=vec2((EY.x+kP*(q.x-EY.x)-PX)/(847.*PK),(511.65-sP/PK)/785.2),aP=dFdx(uP),bP=dFdy(uP);
 if(abs(dn)>1e-4&&kP>0.&&uP.x>0.&&uP.x<1.&&uP.y>0.&&uP.y<1.){float a=sP<0.?1.-cutp:1.;a*=ss(0.,.02,uP.y);vec2 w=uP*Rn.xy+Rn.zw,y=uP*Qn.xy+Qn.zw;
  vec3 c=Qn.x>0.&&y.x>0.&&y.x<1.&&y.y>0.&&y.y<1.?texture(Q,y).rgb:Rn.x>0.&&w.x>.002&&w.x<.998&&w.y>.002&&w.y<.998?tex(R,Rn,uP,aP,bP):tex(P,Pn,uP,aP,bP);col=mix(col,c,a);}
 // the section on its line
 float ds=s1-dy*ip*c1,h=(HY-q.y)/(abs(ds)>1e-4?ds:1e-4),k=1.-h*c1*ip;vec2 u=vec2(EY.x+k*(q.x-EY.x),HY-h)/SS,ax=dFdx(u),ay=dFdy(u);
 if(s1>.02&&ds>.004&&k>0.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec3 m=texture(M,u).rgb;vec2 p=u;vec3 c;
  if(m.b*life>.004){p-=wind(u,m.b*life,.3,.7);
   if(Kn.x>0.){vec2 e=ax*Kn.xy*.25,g=ay*Kn.xy*.25,w=p*Kn.xy+Kn.zw;c=(textureLod(K,w-e-g,0.).rgb+textureLod(K,w+e-g,0.).rgb+textureLod(K,w-e+g,0.).rgb+textureLod(K,w+e+g,0.).rgb)*.25;}
   else c=tex(S,Sn,p,ax,ay);}
  else c=tex(S,Sn,p,ax,ay);
  if(rev>0.){float d=m.g>.5?.82:m.r*.8,f=rev*.9-d,a=ss(0.,.006,f);col=mix(col,c,a);float ln=ss(.012,.0,abs(f))*step(rev,.985);col=mix(col,BLUE,ln*.4*step(m.g,.5));}
  col=mix(col,c,texture(C,u).r*poche);}
 o=vec4(col,1.);}`;
const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,FS),u={};gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,f);gl.linkProgram(pr);const pc=gl.getExtension('KHR_parallel_shader_compile');
const an=gl.getExtension('EXT_texture_filter_anisotropic'),o={ready:false,W:2,H:2,d:1},U={P:0,S:1,C:2,M:3,R:4,K:5,Q:6},N={P:[1,1,0,0],S:[1,1,0,0],R:[0,0,0,0],K:[0,0,0,0],Q:[0,0,0,0]},T={},SPARE=7;let run=false;
const check=()=>{if(!o.ready&&run&&T.P&&T.S&&T.C&&T.M){o.ready=true;o.fresh=true}};
later(()=>{if(pc&&!gl.getProgramParameter(pr,pc.COMPLETION_STATUS_KHR))return false;if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error('section',gl.getShaderInfoLog(f));return}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const n of['res','off','z','th','ip','rev','life','t','cutp','poche','Sn','Pn','Rn','Kn','Qn'])u[n]=gl.getUniformLocation(pr,n);for(const n in U)gl.uniform1i(gl.getUniformLocation(pr,n),U[n]);run=true;check()});
const at=(i,tx)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx)},par=mip=>{const P=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b);P(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);P(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);P(gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(mip){gl.generateMipmap(gl.TEXTURE_2D);P(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,small?2:8)}else P(gl.TEXTURE_MIN_FILTER,gl.LINEAR)};
const px=()=>{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)};
// takes the place of the picture that was there
const hang=(n,tx,m)=>{if(T[n])gl.deleteTexture(T[n]);T[n]=tx;at(U[n],tx);if(m)N[n]=m;o.moved=true;check()};
const file_=(n,f,mip,m)=>grab(f).then(im=>later(()=>{const tx=gl.createTexture();at(SPARE,tx);px();if(n==='C')gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);im.close&&im.close();par(mip);hang(n,tx,m)}),()=>{});
file_('M','mask.png',false);file_('C','cutm.png',true);
// the drawings as pictures, for a browser that cannot draw the lines
o.plain=()=>{const x=small?'_s':'';if(!T.P)file_('P','plan'+x+'.webp',true,[1,1,0,0]);if(!T.S)file_('S','section'+x+'.webp',true,[1,1,0,0])};
// a drawing made for this screen; it comes in strips
o.strips=(n,W,H,m)=>{const tx=gl.createTexture(),mip=n!=='K'&&n!=='Q';at(SPARE,tx);gl.texStorage2D(gl.TEXTURE_2D,mip?Math.floor(Math.log2(Math.max(W,H)))+1:1,gl.RGBA8,W,H);let off=false;
 return{put(b,y){if(off)return;at(SPARE,tx);px();gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,b)},done(){if(off)return;off=true;at(SPARE,tx);par(mip);hang(n,tx,m)},stop(){if(!off){off=true;gl.deleteTexture(tx)}}}};
o.drop=n=>{if(T[n]){gl.deleteTexture(T[n]);T[n]=null}N[n]=[0,0,0,0];o.moved=true};
o.fit=(w,h,d)=>{o.d=d;const W=Math.round(w*d),H=Math.round(h*d);if(W!==o.W||H!==o.H){o.W=cv.width=W;o.H=cv.height=H;cv.style.width=W/d+'px';cv.style.height=H/d+'px'}};
o.draw=s=>{if(!o.ready)return;o.moved=false;gl.viewport(0,0,o.W,o.H);gl.uniform2f(u.res,o.W,o.H);gl.uniform2f(u.off,s.ox*o.d,s.oy*o.d);gl.uniform1f(u.z,s.z*o.d);for(const n of['th','ip','rev','life','t','cutp','poche'])gl.uniform1f(u[n],s[n]);for(const n in N)gl.uniform4f(u[n+'n'],...N[n]);gl.drawArrays(gl.TRIANGLES,0,3);if(o.fresh){o.fresh=false;cv.parentNode.classList.add('ready')}};
return o}
