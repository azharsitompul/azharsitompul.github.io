// Section X-X from the Figma drawings. The plan lies down as the floor, the section stands up on the line X-X.
'use strict';
window.HY=423.6;window.PK=2.823;window.PX=-487.2;
function sectionView(cv,small){
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)return null;
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D S,C,M,P;uniform vec2 res,off;uniform float z,th,ip,rev,life,t,cutp,poche;
const vec2 SS=vec2(846.85,464.3),EY=vec2(412.6,256.6);const float HY=423.6,PK=2.823,PX=-487.2;const vec3 BLUE=vec3(.118,.341,.839);
const float asp=1.824,on=1.;
${NOISE+WIND}vec4 smp(vec2 u,out float d){vec3 m=texture(M,u).rgb;d=m.r*.8;vec2 p=u;if(m.b*life>.004)p-=wind(u,m.b*life,.3,.7);return vec4(texture(S,p).rgb,m.g);}
void main(){vec2 q=(v*res-off)/z;float s1=sin(th),c1=cos(th),dy=q.y-EY.y;vec3 col=vec3(1.);
 // floor: the plan
 float dn=c1+dy*ip*s1;if(abs(dn)>1e-4){float s=(HY-q.y)/dn,k=1.+s*s1*ip;if(k>0.){float X=EY.x+k*(q.x-EY.x);vec2 u=vec2((X-PX)/(847.*PK),(511.65-s/PK)/785.2);
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float a=s<0.?1.-cutp:1.;a*=ss(0.,.02,u.y);col=mix(col,texture(P,u).rgb,a);}}}
 // the section on its line
 float ds=s1-dy*ip*c1;if(s1>.02&&ds>.004){float h=(HY-q.y)/ds,k=1.-h*c1*ip;if(k>0.){float X=EY.x+k*(q.x-EY.x);vec2 u=vec2(X/SS.x,(HY-h)/SS.y);
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
   if(rev>0.){float d;vec4 c=smp(u,d);d=c.a>.5?.82:d;float f=rev*.9-d;float a=ss(0.,.006,f);col=mix(col,c.rgb,a);float ln=ss(.012,.0,abs(f))*step(rev,.985);col=mix(col,BLUE,ln*.4);}
   vec4 c=texture(C,u);col=mix(col,c.rgb,c.a*poche);}}}
 o=vec4(col,1.);}`;
const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,FS),u={};gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,f);gl.linkProgram(pr);const pc=gl.getExtension('KHR_parallel_shader_compile');
const an=gl.getExtension('EXT_texture_filter_anisotropic'),o={ready:false,W:2,H:2,d:1};let left=1;const x=small?'_s':'',T=[['P','plan'+x+'.webp'],['S','section'+x+'.webp'],['C','cut'+x+'.webp'],['M','mask.png']];
const done=()=>{if(!--left){o.ready=true;o.fresh=true}};
later(()=>{if(pc&&!gl.getProgramParameter(pr,pc.COMPLETION_STATUS_KHR))return false;if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error('section',gl.getShaderInfoLog(f));return}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const n of['res','off','z','th','ip','rev','life','t','cutp','poche'])u[n]=gl.getUniformLocation(pr,n);T.forEach(([n],i)=>gl.uniform1i(gl.getUniformLocation(pr,n),i));done()});
T.forEach(([n,f],i)=>{left++;grab(f).then(im=>later(()=>{const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);im.close&&im.close();
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(n==='M')gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);else{gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,small?2:8)}
 done()}),()=>{})});
o.fit=(w,h)=>{o.d=Math.min(devicePixelRatio||1,2,2000/w);const W=Math.round(w*o.d),H=Math.round(h*o.d);if(W!==o.W||H!==o.H){o.W=cv.width=W;o.H=cv.height=H}};
o.draw=s=>{if(!o.ready)return;gl.viewport(0,0,o.W,o.H);gl.uniform2f(u.res,o.W,o.H);gl.uniform2f(u.off,s.ox*o.d,s.oy*o.d);gl.uniform1f(u.z,s.z*o.d);for(const n of['th','ip','rev','life','t','cutp','poche'])gl.uniform1f(u[n],s[n]);gl.drawArrays(gl.TRIANGLES,0,3);if(o.fresh){o.fresh=false;cv.parentNode.classList.add('ready')}};
return o}
