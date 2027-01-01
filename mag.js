'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const COL=['#d4452f','#1e57d6','#4a8f3a','#6a6a6a'],quiet=matchMedia('(prefers-reduced-motion:reduce)');
let newV=true,gnV=0,still=quiet.matches,paused=false,T=0,W=0,born=performance.now(),small=false;
const vis=(el,m='60px')=>{const o={on:false};new IntersectionObserver(e=>o.on=e[e.length-1].isIntersecting,{rootMargin:m}).observe(el);return o};
const size=(cv,w,h,mx=2)=>{const d=Math.min(devicePixelRatio||1,mx),W=Math.round(w*d),H=Math.round(h*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineJoin='round';return g};

/* ---------- cover: every line is y(x); it starts flat and takes the shape of a project ---------- */
const NX=282,STEP=3,X0=28.3;
const FIELD=LINES.cover.map(([c,p])=>{const y=new Float32Array(NX);let j=0;for(let i=0;i<NX;i++){const x=Math.min(X0+i*STEP,872.9);while(j<p.length-4&&p[j+2]<x)j+=2;const a=p[j],b=p[j+2];y[i]=mix(p[j+1],p[j+3],b>a?cl((x-a)/(b-a)):0)}return{c,y,b:p[1]}});
const pathLen=p=>{let l=0;for(let i=2;i<p.length;i+=2)l+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);return l};
const mouse={x:-1e4,y:-1e4,a:0};addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
function field(g,ox,sx,sy,shape,t){ // shape: 0 flat, 1 drawn; the change runs across from the left
 for(const c of[0,1,2]){g.strokeStyle=COL[c];g.lineWidth=Math.max(.7,1.13*Math.min(sx,sy));g.beginPath();
  for(const L of FIELD){if(L.c!==c)continue;const by=L.b;for(let i=0;i<NX;i++){const x=Math.min(X0+i*STEP,872.9),n=(x-X0)/845,e=ss(n*.62,n*.62+.38,shape),d=L.y[i]-by;
    const X=ox+x*sx;let k=e*(1+.045*Math.sin(t*.8-n*7.+by*.006));if(mouse.a>.01){const q=(X-mouse.x)/(120*sx),r=(by*sy-mouse.y)/(170*sy);k*=1+.16*mouse.a*Math.exp(-q*q-r*r)}
    const Y=(by+d*k)*sy;i?g.lineTo(X,Y):g.moveTo(X,Y)}}
  g.stroke()}}
function poly(g,p,fx,fy,from=0,to=1,n=p.L||(p.L=pathLen(p))){let l=0,on=false;const A=from*n,B=to*n;g.beginPath();for(let i=0;i<p.length-2;i+=2){const x=p[i],y=p[i+1],u=p[i+2],v=p[i+3],s=Math.hypot(u-x,v-y),a=cl((A-l)/s),b=cl((B-l)/s);if(l+s>A&&l<B){if(!on){g.moveTo(fx(mix(x,u,a)),fy(mix(y,v,a)));on=true}g.lineTo(fx(mix(x,u,b)),fy(mix(y,v,b)))}l+=s}g.stroke()}

// the two long lines were traced with few points: curves are rounded between them, straights stay straight
const rounded=p=>{const n=p.length/2,D=[],o=[];for(let i=0;i<n-1;i++){const x=p[2*i+2]-p[2*i],y=p[2*i+3]-p[2*i+1],l=Math.hypot(x,y)||1;D.push([x/l,y/l,l])}
 const tan=i=>{const a=D[i-1]||D[i],b=D[i]||a;if(a[2]>b[2]*2.5)return a;if(b[2]>a[2]*2.5)return b;const x=a[0]*b[2]+b[0]*a[2],y=a[1]*b[2]+b[1]*a[2],l=Math.hypot(x,y)||1;return[x/l,y/l]};
 for(let i=0;i<n-1;i++){const[ux,uy,l]=D[i],A=tan(i),B=tan(i+1),x=p[2*i],y=p[2*i+1],u=p[2*i+2],v=p[2*i+3],turn=Math.abs(A[0]*uy-A[1]*ux)+Math.abs(B[0]*uy-B[1]*ux),N=turn<.004?1:4;
  for(let j=0;j<N;j++){const t=j/N,a=t*t,b=a*t,h=2*b-3*a+1;o.push(h*x+(b-2*a+t)*l*A[0]+(1-h)*u+(b-a)*l*B[0],h*y+(b-2*a+t)*l*A[1]+(1-h)*v+(b-a)*l*B[1])}}
 o.push(p[2*n-2],p[2*n-1]);return o};LINES.coverMain=rounded(LINES.coverMain);LINES.main=rounded(LINES.main);

/* ---------- contents: each project's line drawing does what the project does ---------- */
const HUB=[452.1,565];
function glyph(g,i,fx,fy,s,t,dr){
 const br=1+.13*Math.sin(t*.9);
 g.save();if(i<2){g.beginPath();i?g.rect(fx(316),fy(318),273*s,394*s):g.rect(fx(28),fy(330),273.4*s,(small?314:363)*s);g.clip()}
 for(const[c,w,o,p,dot]of LINES.con[i]){g.strokeStyle=COL[c];g.lineWidth=Math.max(.5,w*s);g.globalAlpha=o;g.setLineDash([]);
  if(i===0){ // the span breathes: timber up, steel down
   if(p.length<8){poly(g,p,fx,fy,0,dr);continue}const y0=p[1],n=p.length;g.beginPath();const m=Math.floor(n/2*dr);for(let k=0;k<m;k++){const Y=y0+(p[2*k+1]-y0)*br;k?g.lineTo(fx(p[2*k]),fy(Y)):g.moveTo(fx(p[0]),fy(Y))}g.stroke();continue}
  if(i===1&&c===1){ // the glass opens and closes through the day
   const[hx,hy,x,y]=p,up=y<hy?-1:1,op=dr*(.12+.88*(.5-.5*Math.cos(t*.7+(hy>500?1.4:0))));const L=Math.hypot(x-hx,y-hy),a=Math.atan2(x-hx,(y-hy)*up)*op;g.beginPath();g.moveTo(fx(hx),fy(hy));g.lineTo(fx(hx+Math.sin(a)*L),fy(hy+Math.cos(a)*L*up));g.stroke();continue}
  if(i===2){if(dot){g.beginPath();g.arc(fx(p[0]),fy(p[1]),p[2]*s,0,7);g.stroke();continue}
   poly(g,p,fx,fy,1-dr,1);if(c===3&&w>.7&&!still&&dr>.98){const f=(t*.16+p[3]*.0137)%1,r=1-f;g.globalAlpha=ss(0,.12,f)*ss(1,.9,f);g.strokeStyle=COL[1];g.lineWidth=2.2*s;poly(g,p,fx,fy,Math.max(0,r-.1),r)}continue}
  if(i===3&&c!==3){ // rain runs along the bench and into the garden
   g.globalAlpha=o*.34;poly(g,p,fx,fy,0,dr);if(dr>.98){g.globalAlpha=o;g.setLineDash([26*s,20*s]);g.lineDashOffset=-t*34*s*(c===2?.7:1);poly(g,p,fx,fy);g.setLineDash([])}continue}
  poly(g,p,fx,fy,0,dr)}
 g.restore()}

/* ---------- pages 1 and 2 ---------- */
const lines=$('#lines'),lines2=$('#lines2'),turn=$('#cover'),ct=$('#contents'),cvp=$('.cv'),vTurn=vis(cvp),vCt=vis(ct);
const cw=()=>document.documentElement.clientWidth,unit=()=>Math.min(innerWidth/1191,(innerHeight-40)/814);
function drawTurn(){const w=cw(),h=lines.clientHeight,g=size(lines,w,h),t=T,a=(performance.now()-born)/1000,sh=still?1:ss(.25,2.9,a),dr=still?1:ss(0,2.4,a);
 if(small){const sx=(w-18)/873,sy=(h-120)/842;field(g,0,sx,sy,sh,t);g.strokeStyle=COL[1];g.lineWidth=3.2;const y=420.9*sy;g.beginPath();g.moveTo(0,y);g.lineTo((w-23)*dr,y);g.stroke();return}
 const {sx,sy,rx,R}=corner();field(g,0,sx,sy,sh,t);g.strokeStyle=COL[1];g.lineWidth=Math.max(3,3.69*sy);g.save();g.beginPath();g.rect(0,0,rx-R+.5,h);g.clip();poly(g,LINES.coverMain,x=>x*sx,y=>y*sy,0,dr);g.restore()}
// where the line of the cover turns down at the right margin, and where it runs through the four drawings of the contents
// (the scroll bar takes some of the window: pages are cw() wide, while the unit of the layout, like --u in the styles, follows the whole window)
const corner=()=>{const w=cw(),h=lines.clientHeight,un=unit(),sy=Math.min(h/814,innerWidth/1191);return{w,h,sx:w/1191,sy,R:40*un,lx:14*un,rx:w-14*un}};
// one line: down the margin, through each drawing, and out again. On a wide page the four drawings stand side by side; on a phone it folds from one to the next
let ctTop=0;const gls=$$('.gl',ct),SPAN=[[0,351.5],[351.5,563.1],[563.1,914.6],[914.6,1085.1]],MID=[175.7,452,738.8,1046],TOP=[418,322,364,378],BOT=[646,712,706,690];
let CT=null;function ctGeo(){const r0=ct.getBoundingClientRect(),w=document.documentElement.clientWidth,c=corner(),s=small?Math.min(.88,(w-62)/351.5):c.sy;gls.forEach((e,k)=>{e.style.height=small?(BOT[k]-TOP[k])*s+16+'px':''});
 const R=gls.map(e=>e.getBoundingClientRect());return CT={w,h:ct.clientHeight,s,R:small?16:27*c.R/40,xl:small?9:c.lx,xr:small?w-9:c.rx,fx:R.map((q,k)=>small?x=>w/2+(x-MID[k])*s:x=>q.left+(x-28.3-287.2*k)*s),fy:R.map((q,k)=>small?y=>q.top-r0.top+(y-TOP[k])*s:y=>y*s)}}
const mainP=(k,br)=>{const p=LINES.main,o=[];for(let i=0;i<p.length;i+=2)if(p[i]>=SPAN[k][0]&&p[i]<=SPAN[k][1])o.push(p[i],k?p[i+1]:p[1]+(p[i+1]-p[1])*br);return o};
function ctPath(t){const{h,s,R,xl,xr,fx,fy}=CT||ctGeo(),P=[],br=1+.13*Math.sin(t*.9),marks=[],spans=[];let l=0;const go=(x,y)=>{const n=P.length;if(n){const d=Math.hypot(x-P[n-2],y-P[n-1]);if(d<.01)return;l+=d}P.push(x,y)},arc=(cx,cy,a,b,r)=>{for(let i=0;i<=10;i++){const q=mix(a,b,i/10);go(cx+Math.cos(q)*r,cy+Math.sin(q)*r)}},Q=Math.PI/2;
 // the turn off the margin, the run through a drawing, the turn back on to the margin
 const into=(x,y,d)=>{go(x,y-R);marks.push([y-R,l]);arc(x+d*R,y-R,d>0?2*Q:0,Q,R)},out=(x,y,d)=>{arc(x-d*R,y+R,-Q,d>0?0:-2*Q,R);marks.push([y+R,l])},run=(k,d)=>{const m=mainP(k,br),n=m.length/2,q=P.length;let i0=0;
  // in a narrow window two drawings stand so close that their lines overlap: the straight one of the two gives way, so the line never doubles back
  if(!small&&k&&fx[k](m[0])<P[q-2]){if(P[q-2]-P[q-4]>40){l-=Math.hypot(P[q-2]-P[q-4],P[q-1]-P[q-3]);P.length-=2}else i0=1}
  const a=l;for(let i=i0;i<n;i++){const j=d>0?i:n-1-i;go(fx[k](m[2*j]),fy[k](m[2*j+1]))}spans[k]=[a,l]};
 go(small?xr:xl,ctTop);marks.push([ctTop,0]);
 if(small)for(let k=0;k<4;k++){const d=k%2?1:-1,a=d>0?xl:xr,b=d>0?xr:xl;into(a,fy[k](564.66),d);run(k,d);out(b,fy[k](k===3?604.35:564.66),d)}
 else{into(xl,fy[0](564.66),1);for(let k=0;k<4;k++)run(k,1);out(xr,fy[3](604.35),1)}
 go(small?xr:xr,h);marks.push([h,l]);P.L=l;return{P,marks,spans}}
function drawCt(){const o=ln.find(q=>q.ct),{w,h,s,fx,fy}=CT||ctGeo(),g=size(lines2,w,h),{P,spans}=ctPath(still?0:T),n=o.n||1,a=o.a||0,top=scrollY-at_(ct).t;
 for(let k=0;k<4;k++){const[A,B]=spans[k],y0=fy[k](TOP[k]);if(y0>top+innerHeight||fy[k](BOT[k])<top)continue;glyph(g,k,fx[k],fy[k],s,T,still||a>=n?1:ss(A-60,mix(A,B,.95)+(k===1?140:0),a))}
 g.strokeStyle=COL[1];g.lineWidth=Math.max(3,3.69*s);poly(g,P,x=>x,y=>y,0,cl(a/n))}

/* ---------- living plates: made when near, let go when far, so few run at once ---------- */
// movement inside the drawings runs only while its page is close
const hereO=new IntersectionObserver(e=>e.forEach(x=>x.target.classList.toggle('here',x.isIntersecting)),{rootMargin:'260px 0px'});$$('main section').forEach(s=>hereO.observe(s));
const plates=[],hosts=$$('.live').map(el=>({el,o:null,near:false,v:vis(el,'80px 0px')}));hosts.forEach(p=>new IntersectionObserver(e=>p.near=e[e.length-1].isIntersecting,{rootMargin:innerWidth<821?'1300px 0px':'1800px 0px'}).observe(p.el));
function tend(){for(const p of hosts){const el=p.el;if(p.o&&p.o.name&&!p.sw){if(p.o.ready)p.n=0;else if(!p.lost&&performance.now()-p.at>12e3&&(p.n=(p.n||0)+1)<4)p.lost=true}if(p.lost&&p.o&&!document.hidden||!p.near&&p.o){p.lost=false;plates.splice(plates.indexOf(p.o),1);if(EV.o===p.o)EV.o=null;p.o.dispose();p.o=null;return}
  if(p.near&&!p.o&&!p.bad){const n=el.dataset.s,sc=SCENES[n];if(el.dataset.y)sc.pos=+el.dataset.y;let o=null;try{o=(sc.sway?sway:alive)(el,n,{x:+(el.dataset.x||.5)})}catch(x){console.error(x)}if(!o){p.n=(p.n||0)+1;if(p.n>3)p.bad=true;return}p.o=o;p.lost=false;p.sw=!!sc.sway;p.at=performance.now();{const c=el.querySelector('canvas');if(c)c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(p.o===o){p.lost=true;o.ready=false;el.classList.remove('ready')}})}o.el=el;o.on=still?0:1;if(el.dataset.k==='0')o.manual=0;if(el.dataset.k==='m'){o.manual=EV.k;EV.o=o}plates.push(o);return}}}

/* ---------- timetable ---------- */
const TT=[['school','School day','students only, plaza gate shut',1,0],['public','Public day','open through to the courtyard',1,1],['market','Weekend market','both gates open',1,1],['evening','Evening','restaurant only, front gate shut',0,1],['night','Night','both gates shut',0,0],['storm','Storm','both gates half open against the rain',.5,.5]];
// plays by itself; a click holds that state until the page has been left
const cyc=(host,btns,ms,go,stay,first=0,when)=>{const n=btns.length,o={i:first,at:-1,n:0,f:1,held:false,v:when||vis(host,'-25% 0px'),nr:vis(host,'20px 0px')};o.set=(i,by)=>{o.i=i;o.at=W;o.n++;if(by)o.held=true;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));go(i)};btns.forEach((b,i)=>b.onclick=()=>o.set(i,true));
 o.tick=()=>{if(!o.v.on){o.at=-1;if(o.held||o.i!==first){if(!o.nr.on){o.held=false;o.set(first);o.at=-1}}return}if(o.at<0){o.at=W;o.n=0}const d=(ms.call?ms(o.i):ms[o.i%ms.length])*(o.n?1:o.f),p=o.held?1:cl((W-o.at)/d);btns[o.i].style.setProperty('--p',p);if(!o.held&&!paused&&p>=1&&!(stay&&o.i===n-1))o.set((o.i+1)%n)};return o};
const stk=$('.stk'),cells=$('.cells');TT.forEach((s,i)=>{const im=new Image(),hr=document.createElement('div');hr.className='hr';im.alt='';im.loading='lazy';im.decoding='async';im.dataset.v=`${i>2?'td':'t'}_${s[0]}`;im.src=`img/${im.dataset.v}_s.webp`;hr.append(im);stk.append(hr);
 const b=document.createElement('button');b.innerHTML=`<span>${i+1} · ${s[1]}</span><span class="bar${s[3]?' on':''}" style="--v:${s[3]}"><i></i><u>Front gate</u></span><span class="bar${s[4]?' on':''}" style="--v:${s[4]}"><i></i><u>Plaza gate</u></span><small>${s[2]}</small>`;cells.append(b)});
const tt=cyc($('#time'),$$('button',cells),[4.6,4.6,5,6,6,8.5],i=>hour(i));tt.f=.3;let upper=null,under=null,ord=0;
/* the flaps of the glass swing from one hour to the next: they are cut from the drawing of each hour (tf_*), turned on their hinges, and laid over the picture only while they move.
   All in the pixels of the drawing, 2700 by 1419. h: near and far end of the hinge; then the far and near free corner when shut, half open and open */
const FQ={F:{h:[881,1055,960,1080.5],s:[[1003,1196,899,1163.7],[912,1224,801,1189],[896,1163.7,773,1127]],i:3,r:'F'},P:{h:[1400,1114,1513,1085],s:[[1513,1203,1400,1232.7],[1559.4,1201.4,1448.7,1232.7],[1579.4,1161.4,1469.8,1183]],i:4,r:'P'},S:{h:[1613,987,1580.5,1045],s:[[1579.4,1162.5,1612,1106],[1667.4,1138,1700,1080],[1703,1080,1734.4,1020.5]],i:4,r:'P'}};
// where each piece sits on its sheet, and on the drawing
const FR={F:{x:758,y:1036,w:264,h:202,bg:[364,280]},P:{x:1386,y:966,w:364,h:280,bg:[0,0]}},FT={P:[364,0],S:[0,280],F:[628,280]},fcv=document.createElement('canvas');fcv.className='fcv';
const fim={},fget=i=>{const k=TT[i][0];if(!(k in fim)){fim[k]=null;grab(`tf_${k}${small?'_s':''}.webp`).then(m=>fim[k]=m,()=>{})}return fim[k]},FS={F:{u:1,a:1,b:1},P:{u:0,a:0,b:0},S:{u:0,a:0,b:0}};let fl=null;
const fquad=(k,u)=>{const q=FQ[k],A=2*(u-.5)*(u-1),B=-4*u*(u-1),C=2*u*(u-.5),f=j=>q.s[0][j]*A+q.s[1][j]*B+q.s[2][j]*C;return[[q.h[0],q.h[1]],[q.h[2],q.h[3]],[f(0),f(1)],[f(2),f(3)]]};
function swing(a,b){for(const k in FS){const f=FS[k];f.a=f.u;f.b=TT[b][FQ[k].i]}fl={a,b,t:0,m:Object.keys(FS).filter(k=>Math.abs(FS[k].a-FS[k].b)>.01),out:0};if(still||!tt.v.on||!fget(a)||!fget(b)||!fl.m.length){for(const k in FS)FS[k].u=FS[k].b;fl=null}}
const FG={evening:[.0705882,.0705882,1.09375],night:[.1333333,.1294118,.859375]},GC={};function grainOf(k,z){const[c,p,w]=FG[k],l=Math.min(4,Math.max(0,Math.round(-Math.log2(w*z)))),id=k+l;if(GC[id])return GC[id];let N=512,a=10,A=new Float32Array(N*N);const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<A.length;i++)A[i]=r()<p?(90+110*r())/255:c;let e;for(let m=N,q=0;q<=l;m>>=1,q++){e=document.createElement('canvas');e.width=e.height=m;const g=e.getContext('2d'),d=g.createImageData(m,m);for(let i=0;i<m*m;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=155;d.data[i*4+3]=A[i]*255+r()|0}g.putImageData(d,0,0);const B=new Float32Array(m*m/4);for(let y=0;y<m/2;y++)for(let x=0;x<m/2;x++)B[y*m/2+x]=(A[2*y*m+2*x]+A[2*y*m+2*x+1]+A[2*y*m+m+2*x]+A[2*y*m+m+2*x+1])/4;A=B}return GC[id]={e,s:w*(1<<l)/2}}
function drawFlaps(dt){if(!fl)return;fl.t+=dt;const{a,b,m}=fl,w=stk.clientWidth,h=stk.clientHeight,z=Math.max(w/2700,h/1419.5),ox=(w-2700*z)/2,oy=(h-1419.5*z)/2,X=750,Y=960,d=dpx(),L=Math.floor((ox+X*z)*d),U=Math.floor((oy+Y*z)*d),fw_=Math.ceil(1010*z*d)/d,fh_=Math.ceil(290*z*d)/d,g=size(fcv,fw_,fh_,9),A=fim[TT[a][0]],B=fim[TT[b][0]],lit=+getComputedStyle(tims[b]).opacity;
 fcv.style.transform=`translate(${L/d}px,${U/d}px)`;fcv.style.width=fw_+'px';fcv.style.height=fh_+'px';
 const q=cl(fl.t/2.5),e=ss(0,1,q)+.018*Math.sin(cl((q-.72)/.28)*Math.PI*2)*(1-q);if(fl.t>2.5&&lit>.995)fl.out+=dt/.3;fcv.style.opacity=Math.min(cl(fl.t/.16),1-cl(fl.out));
 g.save();g.translate(ox-L/d,oy-U/d);g.scale(z,z);g.imageSmoothingQuality='high';const k_=A.width/892;
 for(const r of new Set(m.map(k=>FQ[k].r))){const R=FR[r];for(const[im,al,op]of[[A,1-lit,'source-over'],[B,lit,'lighter']]){g.globalAlpha=al;g.globalCompositeOperation=op;g.drawImage(im,R.bg[0]*k_,R.bg[1]*k_,R.w*k_,R.h*k_,R.x,R.y,R.w,R.h)}g.globalCompositeOperation='source-over'}
 // the side flap lies behind the front one
 for(const k of['S','P','F'].filter(k=>FS[k]&&(m.includes(k)))){const f=FS[k],u=f.u=mix(f.a,f.b,e),to=fquad(k,u),R=FR[FQ[k].r],c=ss(.3,.7,e),n=3,l=5;
  for(const[im,from,al]of[[A,TT[a][FQ[k].i],1-c],[B,TT[b][FQ[k].i],c]]){if(al<.004)continue;g.globalAlpha=al;const s0=fquad(k,from),src=(s,v)=>{const p=at(s0,s,v);return[(p[0]-R.x+FT[k][0])*k_,(p[1]-R.y+FT[k][1])*k_]},E=s=>mix(-.045,1.045,s),V=v=>mix(-.03,1.045,v);
   for(let i=0;i<n;i++)for(let j=0;j<l;j++){const p=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,y])=>[E(x/n),V(y/l)]);for(const t of[[0,1,2],[0,2,3]])tri(g,im,t.map(x=>src(...p[x])),t.map(x=>at(to,...p[x])),.35/z*.5)}}}
 g.globalAlpha=1;g.globalCompositeOperation='source-atop';g.imageSmoothingEnabled=false;for(const[i,al]of[[a,1-lit],[b,lit]]){const k=TT[i][0];if(!FG[k]||al<.004)continue;const o=grainOf(k,z*d/2),q=g.createPattern(o.e,'repeat');q.setTransform(new DOMMatrix([o.s,0,0,o.s,0,0]));g.globalAlpha=al;g.fillStyle=q;g.fillRect(X,Y,1010,290)}g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=true;
 g.restore();if(fl.out>=1){for(const k of m)FS[k].u=FS[k].b;fl=null;fcv.style.opacity=0}}
const tims=$$('.hr',stk),put=(e,v)=>{e.style.transition='none';e.style.opacity=v;e.offsetWidth;e.style.transition=''};
function hour(i){const m=tims[i],go=()=>{if(tt.i!==i||m===upper)return;air1&&air1.set([0,0,0,2,2,1][i]);if(m===under&&+getComputedStyle(upper).opacity<.97){fl=null;fcv.style.opacity=0;for(const k in FS)FS[k].u=TT[i][FQ[k].i];upper.style.opacity=0;[upper,under]=[under,upper];return}under=upper;upper=m;if(under)swing(tims.indexOf(under),i);m.style.zIndex=++ord;if(under){put(m,0);m.style.opacity=1}else put(m,1);clearTimeout(hour.t);hour.t=setTimeout(()=>tims.forEach(e=>e!==upper&&put(e,0)),3200)};fget(i);fget((i+1)%6);tims[(i+1)%6].firstChild.loading='eager';const e=m.firstChild;e.loading='eager';newV=true;e.decode?e.decode().then(go,go):go()}
let air1=null;tt.set(0);const rainBox=document.createElement('canvas');rainBox.className='rn';rainBox.style.zIndex=9999;fcv.style.zIndex=9998;stk.append(fcv,rainBox);

/* ---------- gate: the camera goes closer to the plaza gate; there the drawn flap swings on its hinge, pushed by its piston ---------- */
const GS=['shut','open','half'],gim=[...GS.flatMap(k=>['g_'+k,'g_'+k+'_b']),'gf_shut','gf_half','g_man'].reduce((o,k)=>{o[k]=null;return o},{}),gate_=()=>{if(gload)return;gload=true;const x=small||VTD.can?'_s':'';Object.keys(gim).forEach(k=>grab(k+(/^g_(?!man)/.test(k)?x:'')+'.webp').then(m=>{gim[k]=m;dirty=true},()=>{}))};
const gcv=$('#gcv'),gs=$('.gs'),gon={on:false};let gload=false;['shut','open','half open'].forEach(s=>{const b=document.createElement('button');b.innerHTML='<span>Gate </span>'+s;gs.append(b)});
// all in the pixels of the drawing, 758 by 843: N near hinge, F far hinge, a angle, l length of each edge of the flap
const GN=[463,453],GF=[406,450],FL={shut:{a:0,l:213,b:2.7,m:172},half:{a:42.7,l:192,b:44.1,m:154.5},open:{a:79.4,l:180,b:84.5,m:148}},TX={shut:[398,443,72,229],half:[400,443,202,163]};let ga={from:0,to:0,t:1};
const gate=cyc($('#fold'),$$('button',gs),i=>[1.5,2.2,6.2][i]+(ga.from===ga.to?0:1.9),i=>{if(i===ga.to)return;ga={from:ga.to,to:i,t:0}},false,0,gon);gate.set(0);
// the three drawn positions give the way of the flap and of the end of the piston at every angle between them
const via=(a,f)=>{const x=[0,42.7,79.4];return['shut','half','open'].reduce((v,k,i)=>v+x.reduce((l,q,j)=>j===i?l:l*(a-q)/(x[i]-q),f(k)),0)},atA=a=>quad(a,via(a,k=>FL[k].l),via(a,k=>FL[k].b),via(a,k=>FL[k].m));
const PA=[320.4,529.6],PE={shut:[413.9,497.5],half:[443.6,484.3],open:[464,457.6]};
// solid where it is seen, in the arch and in front of the wall; dashed where it runs inside the brick
function piston(g,a){const dx=via(a,k=>PE[k][0])-PA[0],dy=via(a,k=>PE[k][1])-PA[1],L=Math.hypot(dx,dy),turn=()=>{g.translate(PA[0],PA[1]);g.rotate(Math.atan2(dy,dx))};
 g.save();g.beginPath();g.moveTo(351.8,600);g.lineTo(351.8,512);g.quadraticCurveTo(353,494.7,366.6,493.8);g.quadraticCurveTo(381.8,494.7,382,514);g.lineTo(382,600);g.rect(406.8,400,300,240);g.clip();turn();g.fillStyle='#1e57d6';g.fillRect(0,-3.05,L,6.1);g.restore();
 g.save();g.beginPath();g.rect(318,480,33.8,80);g.rect(382,440,24.8,120);g.clip();turn();g.strokeStyle='#7390e4';g.lineWidth=.5;g.setLineDash([4.6,3]);g.beginPath();g.moveTo(L,-3.1);g.lineTo(0,-3.1);g.lineTo(0,3.1);g.lineTo(L,3.1);g.stroke();g.restore()}
const quad=(a,l,b,m)=>{const R=Math.PI/180;return[GF,GN,[GN[0]+Math.sin(a*R)*l,GN[1]+Math.cos(a*R)*l],[GF[0]+Math.sin(b*R)*m,GF[1]+Math.cos(b*R)*m]]},at=(q,s,v)=>[mix(mix(q[0][0],q[3][0],v),mix(q[1][0],q[2][0],v),s),mix(mix(q[0][1],q[3][1],v),mix(q[1][1],q[2][1],v),s)];
function tri(g,im,A,B,pad=.35){const[[a,b],[c,d],[e,f]]=A,[[u,v],[p,q],[x,y]]=B,D=a*(d-f)+c*(f-b)+e*(b-d);if(Math.abs(D)<1e-6)return;const k=(m,n,o)=>[(m*(d-f)+n*(f-b)+o*(b-d))/D,(m*(e-c)+n*(a-e)+o*(c-a))/D,(m*(c*f-e*d)+n*(e*b-a*f)+o*(a*d-c*b))/D],[X,Y,Z]=k(u,p,x),[P,Q,S]=k(v,q,y),cx=(u+p+x)/3,cy=(v+q+y)/3,o=(m,n)=>{const l=Math.hypot(m-cx,n-cy)||1;return[m+(m-cx)/l*pad,n+(n-cy)/l*pad]};
 g.save();g.beginPath();g.moveTo(...o(u,v));g.lineTo(...o(p,q));g.lineTo(...o(x,y));g.closePath();g.clip();g.transform(X,P,Y,Q,Z,S);g.drawImage(im,0,0);g.restore()}
// the ink of the drawn flap, moved from the place where it was drawn to where the flap is now
function flap(g,k,to,al){const im=gim['gf_'+k],f=FL[k],from=quad(f.a,f.l,f.b,f.m),[x0,y0,w,h]=TX[k];if(!im||al<=0)return;const sx=im.width/w,sy=im.height/h,src=(s,v)=>{const p=at(from,s,v);return[(p[0]-x0)*sx,(p[1]-y0)*sy]},E=s=>mix(-.09,1.1,s),V=v=>mix(-.0,1.035,v),n=4,m=9;g.globalAlpha=al;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=[E(i/n),V(j/m)],b=[E((i+1)/n),V(j/m)],c=[E((i+1)/n),V((j+1)/m)],d=[E(i/n),V((j+1)/m)];tri(g,im,[src(...a),src(...b),src(...c)],[at(to,...a),at(to,...b),at(to,...c)]);tri(g,im,[src(...a),src(...c),src(...d)],[at(to,...a),at(to,...c),at(to,...d)])}g.globalAlpha=1}
// z, ox, oy: where the drawing sits
const GT={z:1,ox:0,oy:0};
let gkey='';
function drawGate(dt,q,z,ox,oy,rest,d){gon.on=q>.9;gcv.style.visibility=q>.002?'visible':'hidden';gcv.style.opacity=q;ga.t=still?1:Math.min(1,ga.t+dt/1.9);if(q<=.002)return;Object.assign(GT,{z,ox,oy});const w=gcv.clientWidth,h=gcv.clientHeight,u=ga.t,A=GS[ga.from],B=GS[ga.to];
 const key=u>=1?[w,h,z,ox,oy,B,GPn].join():'';if(key&&key===gkey)return;gkey=key;const g=size(gcv,w,h,d);
 // at rest the drawing lies point for point on the screen; on the way there it is that drawing, smaller, over the still picture
 const im=(k,a)=>{if(a<=0)return;const p=GP[k],m=gim[k];g.globalAlpha=a;if(m&&!(p&&rest))g.drawImage(m,0,0,758,843);if(p){if(rest){g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(p.cv,p.a,p.b);g.restore()}else g.drawImage(p.cv,...p.r)}g.globalAlpha=1};
 g.save();g.translate(ox,oy);g.scale(z,z);g.imageSmoothingQuality='high';
 if(u>=1)im('g_'+B,1);else{const e=ss(.06,.94,u),a=mix(FL[A].a,FL[B].a,e),to=atA(a),c=ss(21,26,a);im('g_'+A+'_b',1);im('g_'+B+'_b',e);piston(g,a);flap(g,'shut',to,1-ss(.5,1,c));flap(g,'half',to,ss(0,.5,c));if(gim.g_man)g.drawImage(gim.g_man,390.97,543.4,38.3,89.4);
  if(u<.06)im('g_'+A,1-u/.06);if(u>.94)im('g_'+B,(u-.94)/.06)}
 g.restore()}

/* ---------- evening ---------- */
let air2=null;const EV={k:0,go:0,o:null};const evs=[['Market morning','both gates open'],['Evening','plaza gate open, front gate shut<br>restaurant only'],['Storm','both gates half open against the rain']],evh=$('.ev');evs.forEach(s=>{const b=document.createElement('button');b.innerHTML=`${s[0]}<small>${s[1]}</small>`;evh.append(b)});
const eve=cyc($('#eve'),$$('button',evh),[6,8.5,9],i=>{if(i<2)EV.go=i;$('.sto').classList.toggle('on',i===2);air2&&air2.set([0,2,1][i])},true);eve.f=.4;eve.set(0);

/* ---------- plan folds up into the section ---------- */
const secp=$('#secp'),fold=$('#fold'),ov=$('#ov'),vF=vis(fold);let sec=null,F={},flow=null,secN=vis(fold,'2600px 0px');
const dash='stroke-width="8.504" stroke-dasharray="4.252 2.835" fill="none"',NE='#1e57d6',SW='#0e2a66',UP='#7ea0ec';
const RC={p:NE,c:SW,s:UP},rg=[];
// rt: a piece of a route: class, distance from the start of the route, width, corners, [part of the way, opacity]. It runs one way in x and one in y, so one slanted gradient makes it fade evenly
const rt=(c,o,w,pts,...st)=>{const q=pts.map(([x,y])=>[x-315.35,y-28.35]),a=q[0],b=q[q.length-1],dx=b[0]-a[0],dy=b[1]-a[1],v=(Math.abs(dx)+Math.abs(dy))/((dx?1:0)+(dy?1:0)),i='rg'+rg.length;
 rg.push(`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${a[0]+Math.sign(dx)*v}" y2="${a[1]+Math.sign(dy)*v}">${st.map(([t,o])=>`<stop offset="${t}" stop-color="${RC[c]}" stop-opacity="${o}"/>`).join('')}</linearGradient>`);
 return`<path class="mv" data-c="${c}" data-o="${o}" d="M${q.map(p=>p.join(' ')).join('L')}" stroke="url(#${i})" stroke-width="${w}" stroke-dasharray="0 9999" fill="none"/>`};
// ar: an arrow head, there as soon as its route has come that far
const ar=(c,o,a,...pts)=>`<path class="ah" data-c="${c}" data-o="${o}" d="M${pts.map(([x,y])=>`${x-315.35} ${y-28.35}`).join('L')}Z" fill="${RC[c]}" fill-opacity="${a}"/>`;
const sd=[p=>p,p=>p.map(([x,y])=>[1211.2-x,y])],W8=8.504,W4=4.252;
const svc=rt('s',0,W8,[[605.6,156.65],[605.6,200.8],[500.4,200.8],[500.4,289.948]],[0,.6],[.656,.364],[1,.33])+rt('s',48.4,W8,[[609.852,200.8],[710.8,200.8],[710.8,289.948]],[0,.528],[.568,.364],[1,.33])
 +sd.map(m=>rt('s',236.4,W4,m([[496.148,292.074],[518.474,292.074],[518.474,284.32]]),[0,.33],[1,.33])+ar('s',266.5,.33,...m([[520.6,267.6],[520.6,284.32],[510.96,284.32]]))).join('');
const sch=rt('c',0,W8,[[605.6,667.8],[605.6,612.2],[534.42,612.2]],[0,.6],[1,.513])+rt('c',89.05,W8,[[576.4,607.948],[576.4,335.72]],[0,.541],[1,.354])+rt('c',59.85,W8,[[609.852,612.2],[634.8,612.2],[634.8,335.72]],[0,.559],[1,.354])
 +sd.map(m=>rt('c',336.2,W8,m([[572.148,365.06],[500.4,365.06],[500.4,298.452]]),[0,.377],[1,.282])+rt('c',472.4,W4,m([[496.148,296.326],[522.726,296.326],[522.726,284.32]]),[0,.279],[1,.258])+ar('c',511,.254,...m([[520.6,267.6],[520.6,284.32],[530.24,284.32]]))).join('')
 +rt('c',198.5,W8,[[639.052,502.771],[711.7,502.771],[711.7,456.02]],[0,.462],[1,.388])+rt('c',126.8,W8,[[650.5,585.928],[711.7,585.928],[711.7,632.68]],[0,.526],[1,.46])
 +ar('c',126.8,.513,[534.42,602.56],[517.7,612.2],[534.42,621.84])+ar('c',361.3,.354,[566.76,335.72],[576.4,319],[586.04,335.72])+ar('c',361.3,.354,[625.16,335.72],[634.8,319],[644.44,335.72])+ar('c',317.9,.388,[702.06,456.02],[711.7,439.3],[721.34,456.02])+ar('c',234.7,.46,[702.06,632.68],[711.7,649.4],[721.34,632.68]);
// the town's route is one solid line since 27 December
const pub=rt('p',0,W8,[[821.65,657.8],[821.65,587],[737.352,587],[737.352,562],[643.4,562],[643.4,635.5],[549.72,635.5]],[0,.6],[1,.6])+ar('p',441.2,.6,[549.72,625.86],[533,635.5],[549.72,645.14]);
// section marks, UP and the names of the gates
const mk=(n,x,y)=>`<g transform="translate(${x-315.35} ${y-28.35})"><path d="M-8.58 0H8.58L0 -8.58Z" fill="#1a1a1a"/><circle r="6" fill="#fff" stroke="#1a1a1a" stroke-width=".57"/><text y="3.27" font-size="9" font-weight="500" text-anchor="middle">${n}</text></g>`;
const nam=(t,x,y,z,k=0)=>`<text x="${x-315.35}" y="${y-28.35}" style="font-size:calc(${z}px*var(--tq,1));transform:translateX(calc((1 - var(--tq,1))*${k}px))">${t}</text>`;
// the foot of the plan: north, title and scale bar
const pfoot=`<g class="pft"><g transform="translate(20.56 763.93)"><circle r="17.5" fill="#fff"/><circle r="15.2" fill="none" stroke="#1a1a1a" stroke-width=".8"/><path d="M0 0V-15" stroke="#1a1a1a" stroke-width="1.6" transform="rotate(115)"/></g><g class="ft" fill="#1a1a1a"><text x="50.3" y="757.3" letter-spacing=".05em" style="font-size:calc(9px*var(--tn,1))">GROUND FLOOR PLAN</text>${[0,1,2,3].map(k=>`<rect x="${50.32+52.852*k}" y="762.52" width="52.85" height="2.83" fill="${k%2?'#fff':'#1a1a1a'}" stroke="#1a1a1a" stroke-width=".3"/>`).join('')}${[0,5,10,15,20].map((n,k)=>`<text x="${50.32+52.852*k}" y="766.6" dy=".97em" text-anchor="middle" style="font-size:calc(7px*var(--tn,1))">${n}${k==4?'<tspan dx=".55em">m</tspan>':''}</text>`).join('')}</g></g>`;
const mks=`<g fill="none" stroke="#1a1a1a"><path d="M146.65 511.65H526.65M345.65 497.65H505.65" stroke-width=".71" stroke-dasharray="7.09 2.83"/><path d="M442.15 592.65L437.85 577.55M356.65 689.15L336.25 641.85" stroke-width=".35"/></g><g fill="#1a1a1a"><circle cx="437.85" cy="577.55" r=".9"/><circle cx="336.25" cy="641.85" r=".9"/></g>`+mk('X',456,540)+mk('X',848,540)+mk('Y',655,526)+mk('Y',827,526)+nam('UP',584.2,364.9,9)+nam('UP',611.2,364.9,9)+nam('Plaza gate',755,632.5,11,31)+nam('Front gate',674,722.75,11)+pfoot;
const LV=[['VAULT BASE','+ 10.00',154.5,1100,136],['FIRST FLOOR','+ 6.00',273.45,1100,255],['MEZZANINE','+ 4.00',332.95,1100,299.5,318],['GROUND FLOOR','± 0.00',451.9,1078,474.3,489]],GR=[['A',321.35],['B',470.1],['C',531.95],['D',650.8],['E',767.4],['F',829.2],['G',977.8]];
const wig='M3.31 47.37C3.88 46.06 7.19 42.12 6.62 39.47C6.07 36.84 0 34.22 0 31.59C0 28.94 6.62 26.31 6.62 23.68C6.62 21.06 0 18.43 0 15.78C0 13.15 6.07 10.53 6.62 7.90C7.19 5.25 3.88 1.31 3.31 0';
const fw=(k,c,ox,oy,d,hx,hy,hdp,m='')=>`<g class="fw" data-w="${k}"><path class="mv" transform="translate(${ox} ${oy})" d="${d}" stroke="${c}" ${dash} opacity=".62"/><path transform="${m||`translate(${hx} ${hy})`}" d="${hdp}" fill="${c}" opacity=".62"/></g>`;
ov.innerHTML=`<g id="oP"><defs>${rg.join('')}</defs><g class="sv">${svc}</g><g class="sc">${sch}</g><g class="pb">${pub}</g><g class="mks">${mks}</g></g>
<g id="oX"><line y1="423.6" y2="423.6" stroke="#d4452f" stroke-width="2.6" stroke-dasharray="26 7 4 7"/><g class="xb"><path d="M-15.7 0H15.7L0 -15.7Z" fill="#1a1a1a"/><circle r="11" fill="#fff" stroke="#1a1a1a"/><text text-anchor="middle" y="4" font-size="11">X</text></g><g class="xb"><path d="M-15.7 0H15.7L0 -15.7Z" fill="#1a1a1a"/><circle r="11" fill="#fff" stroke="#1a1a1a"/><text text-anchor="middle" y="4" font-size="11">X</text></g></g>
<g id="oS"><g transform="translate(-315.24 -28.35)"><g class="lb">${GR.map(([n,x])=>`<path d="M${n==='A'?`${x+2.6} 53.4v4.6l-2.6 5.5`:`${x} 52`}V466.9" fill="none" stroke="#1a1a1a" stroke-width=".35" opacity=".6" stroke-dasharray="12 3 1.5 3"/><circle cx="${x+(n==='A'?2.6:0)}" cy="44.6" r="7" fill="#fff" stroke="#1a1a1a" stroke-width=".5"/><text x="${x+(n==='A'?2.6:0)}" y="47.8" font-size="9" text-anchor="middle">${n}</text>`).join('')}
${LV.map(([a,b,y,x,ty,m=y])=>{const e=x-12,q=m<y?[e-20.25,8]:m>y?[e-16,6]:[e,0],L='stroke="#1a1a1a" stroke-width=".35" fill="none"';return`<path d="M315.4 ${y}H${q[0]}" ${L} opacity=".6" stroke-dasharray="9 3"/>${q[1]?`<path d="M${q[0]} ${y}L${q[0]+q[1]} ${m}H${e}" ${L}/>`:''}<text x="${x}" y="${ty+3}" font-size="9">${a}</text><text x="${x}" y="${ty+14}" font-size="9">${b}</text><g transform="translate(${e+4.5} ${m})"><circle r="4.5" fill="#fff" stroke="#1a1a1a" stroke-width=".5"/><path d="M0 0V-4.5A4.5 4.5 0 0 1 4.5 0ZM0 0V4.5A4.5 4.5 0 0 1 -4.5 0Z" fill="#1a1a1a"/></g>`}).join('')}
<text x="327.4" y="489.4" font-size="9" letter-spacing=".3">SECTION X-X, RESTAURANT AND COURTYARD</text><rect x="558.3" y="480.9" width="148.8" height="2.8" fill="#1a1a1a"/><rect x="707.1" y="480.9" width="148.7" height="2.8" fill="#fff" stroke="#1a1a1a" stroke-width=".4"/><text x="556" y="491.4" font-size="7">0</text><text x="705" y="491.4" font-size="7">5</text><text x="851" y="491.4" font-size="7">10 m</text></g></g>
<g transform="translate(0 0)" class="fls">${fw('sw',SW,316.789-315.24,63.014-28.35,'M 0 11.99 C 17.75 10.02 69.86 0.95 106.60 0.15 C 143.30 -0.64 188.71 1.72 220.30 7.25 C 251.90 12.79 270.85 27.40 296.11 33.30 C 321.37 39.24 346.65 45.95 371.91 42.78 C 397.17 39.61 412.18 20.52 447.72 14.36 C 483.25 8.19 538.54 6.62 585.11 5.82 C 631.69 5.05 685.81 7.02 727.25 9.62 C 768.72 12.22 806.40 17.21 824.15 19.18',1142.362-315.24,73.692-28.35,'M 17.91 10.88 L 0 18.02 L 2.01 0 Z')}
<clipPath id="wl"><path clip-rule="evenodd" d="M-400 -200H1500V900H-400ZM653.16 363.65h16.5v44h-16.5Z"/></clipPath><g clip-path="url(#wl)">${fw('sw',SW,641.329-315.24,414.564-28.35,'M 0 23.74 C 9.47 22.17 36.33 17.43 56.85 14.26 C 77.37 11.09 102.66 7.15 123.18 4.79 C 143.70 2.42 157.14 0.36 180.03 0.05 C 202.92 -0.26 232.15 0.85 260.57 2.90 C 289.00 4.96 322.97 9.35 350.59 12.38 C 378.22 15.37 400.34 18.51 426.40 20.88 C 452.46 23.25 487.61 25.25 501.03 26.22',1143.379-315.24,431.806-28.35,'M 17.63 10.26 L 0 18.08 L 1.30 0 Z')}
${fw('ne',NE,716.657-315.24,130.394-28.35,'M 437.07 238 C 394.99 246 330.00 279.99 272.66 272.76 C 214.52 267.87 214.52 267.87 186.17 265.03 C 163.50 262.77 163.59 262.75 128.06 259.37 C 98.30 256.53 98.30 256.53 84.13 252.28 C 67.12 245.19 65.70 243.77 40.87 227.96 C 26.65 213.34 16.78 184.92 10.07 159.26 C 3.36 133.60 1.39 104.77 0.59 73.98 C -0.19 43.18 -0.19 16.58 0.59 0',0,0,'M 19.21 15.13 L 0 16.61 L 7.28 0 Z',`matrix(0.989 0.149 -0.149 0.989 ${711.129-315.24} ${110.551-28.35})`)}</g>
${fw('up',UP,653.174-315.24,148.299-28.35,'M 16.58 241.62 C 15.41 229.78 11.44 195.04 9.47 170.56 C 7.50 146.07 6.30 123.18 4.73 94.75 C 3.16 66.32 0.79 15.78 0 0',644.329-315.24,135.56-28.35,'M 8.19 0 L 18.11 16.52 L 0 17.43 Z')}
<g class="fw" data-w="ev">${[[633.3,389.9],[654.6,392.3],[675.9,389.9],[1082.8,354.3],[1111.3,356.7],[1139.7,356.7]].map(([x,y])=>`<g transform="translate(${x-315.24} ${y-28.35})" opacity=".6"><path class="ew" d="${wig}" stroke="#6a6a6a" stroke-width="2.835" stroke-dasharray="1.417 1.417" fill="none"/><path d="M3.3 -9.6L7.3 0H-.7Z" fill="#6a6a6a"/></g>`).join('')}</g></g></g>`;
// routes grow along their length, then the dashes keep walking
const grow=$$('#oP .mv').map(p=>({p,c:p.dataset.c,o:+p.dataset.o,L:p.getTotalLength()})),heads=$$('#oP .ah').map(p=>({p,c:p.dataset.c,o:+p.dataset.o})),RL={p:441.2,c:511,s:266.5};
// the dashes of the first n points of a piece, f = where in the pattern it begins
const dl=(n,f)=>{const a=[];let s=-f;while(s<n){const y=Math.min(s+4.252,n);a.push(Math.max(0,y-Math.max(s,0)).toFixed(2));s+=7.087;a.push(s<n?(s-Math.max(y,0)).toFixed(2):9999)}return a.join(' ')||'0 9999'};
const oP=$('#oP'),oX=$('#oX'),oS=$('#oS'),xl=$('line',oX),xb=$$('.xb',oX),lb=$('.lb',oS),fls=$('.fls',oS);
$$('.fl button').forEach(b=>{b.setAttribute('aria-pressed',false);b.onclick=()=>{flow=flow===b.dataset.w?null:b.dataset.w;$('.fl').classList.toggle('one',!!flow);$$('.fl button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w===flow));$$('.fw').forEach(f=>f.style.opacity=!flow||f.dataset.w===flow?1:.1)}});$$('.fw').forEach(f=>f.style.transition='opacity .3s');
// gw: the move from X-X to the gate. Once the page has come far enough it runs by itself: closer, X-X clears, the gate comes up in the same place
let gw=0,gT=0;const sch_=$('canvas',secp);
function drawFold(P,dt){const p=Math.min(1,P/.66),G=foldG(),{w,h,d,z0,z1}=G;gT=gim.g_shut&&P>(gT?.715:.745)?1:0;gw=still?gT:cl(gw+cl(gT-gw,-dt/1.5,dt/1.5));if(!gw&&!gate.held&&gate.i){gate.set(0);ga={from:0,to:0,t:1}}
 const gz=gw*gw*gw*(gw*(gw*6-15)+10),gq=ss(.5,.8,gw);sch_.style.opacity=1-ss(.62,.86,gw);secp.classList.add('go');secp.classList.toggle('nb',p>.25);if(P>.1)gate_();if(sec)sec.fit(w,h,d);
 const o0=G.o0,pn=small?ss(.82,.985,p):0,cx=small?mix(330,846.85-w/2/z1,pn):423.4,o1=[G.o1[0]+Math.round((w/2-cx*z1-G.o1[0])*d)/d,0];
 const zq=ss(.24,.42,p),z_=Math.exp(mix(Math.log(z0),Math.log(z1),zq)),k=(z_-z0)/(z1-z0),ox1=mix(o0[0],o1[0],k),oy1=mix(o0[1],o1[1],k);
 // then the camera goes on to the plaza gate, where the drawing of line Y-Y comes up, its flap, post and wall lying on those of X-X
 const gs_=1.42/2352*846.85,gx=(2092-463*1.42)/2352*846.85,gy=(829-453*1.42)/2352*846.85,{gzz,cgx,cgy}=G,z2=gzz/gs_,o2=[w/2-(gx+cgx*gs_)*z2,h/2-(gy+cgy*gs_)*z2],z=gz?Math.exp(mix(Math.log(z_),Math.log(z2),gz)):z_,kk=gz?(z-z_)/(z2-z_):0,ox=mix(ox1,o2[0],kk),oy=mix(oy1,o2[1],kk);
 if(gw===1)drawGate(dt,gq,gzz,w/2-cgx*gzz,h/2-cgy*gzz,true,d);else drawGate(dt,gq,z*gs_,ox+gx*z,oy+gy*z,false,d);
 const f=cl((p-.43)/.2),fe=f*f*(3-2*f),th=fe*Math.PI/2,ip=ss(.05,1,fe)/709,rev=cl((p-.65)/.15),life=still?0:ss(.8,.86,p);
 // someone who jumps in here before the drawing is ready sees the section as a plain picture in its place
 if(!secp.classList.contains('ready')){const ns=p>.63&&gw<.35;secp.classList.toggle('ns',ns);secp.style.backgroundSize=ns?`${846.85*z1}px auto`:small?`${847*PK*z0}px auto`:'';secp.style.backgroundPosition=ns?`${o1[0]}px 0`:small?`${G.o0[0]+PX*z0}px ${G.o0[1]+(HY-511.65*PK)*z0}px`:''}
 F={z,ox,oy,th,ip:Math.max(ip,1e-6),rev,life,t:T,cutp:ss(.36,.42,p),poche:ss(.0,.1,fe)};if(sec&&gq<1)sec.draw(F);
 const pa=1-ss(.25,.31,p),q=PK*z;oP.setAttribute('transform',`translate(${ox+PX*z} ${oy+(HY-511.65*PK)*z}) scale(${q})`);oP.style.opacity=pa;oP.style.display=pa?'':'none';
 const gs1=ss(-.03,.05,p),gp=ss(.075,.155,p),cd=still?0:T*9,gl={p:gp,c:gs1,s:gs1};grow.forEach(({p:e,c,o,L})=>{const n=gl[c]*RL[c]-o+.01;if(c=='p'){e.style.strokeDasharray=n<=0?'0 9999':n<L?n.toFixed(2)+' 9999':'none';e.style.strokeDashoffset=0;return}const f=((o-cd)%7.087+7.087)%7.087;if(n<L){e.style.strokeDasharray=n>0?dl(n,f):'0 9999';e.style.strokeDashoffset=0}else{e.style.strokeDasharray='4.252 2.835';e.style.strokeDashoffset=f}});
 // while the town walks in, the other two routes step back for a moment
 const bk_=1-.5*Math.sin(Math.PI*gp);$('.sv',oP).style.opacity=bk_;$('.sc',oP).style.opacity=bk_;heads.forEach(({p:e,c,o})=>e.style.opacity=gl[c]*RL[c]+.02>o?1:0);
 // the names keep the size of the book on the plan, but never get larger than the text beside it or too small to read
 oP.style.setProperty('--tq',(Math.max(9.2,Math.min(parseFloat(getComputedStyle(fold).fontSize)||15,11*q))/(11*q)).toFixed(3));const tn=Math.max(1,8.6/(9*q));oP.style.setProperty('--tn',tn.toFixed(3));
 // a phone does not show the whole height of the plan: its north, title and scale bar move up into the picture
 $('.pft',oP).setAttribute('transform',`translate(0 ${small?Math.min(0,(h-o0[1])/(PK*z0)-HY/PK+511.65-770-9*tn).toFixed(1):0})`);
 const xa=ss(.25,.4,p),xo=(1-ss(.62,.68,p))*ss(.24,.26,p);oX.setAttribute('transform',`translate(${ox} ${oy}) scale(${z})`);oX.style.opacity=xo;const xs=PX+140.65*PK,xe=PX+532.65*PK,xx=mix(xs,xe,xa);xl.setAttribute('x1',xs);xl.setAttribute('x2',xx);xl.setAttribute('stroke-width',2.4/z);const r=1/z;xb[0].setAttribute('transform',`translate(${xs} ${HY}) scale(${r})`);xb[1].setAttribute('transform',`translate(${xx} ${HY}) scale(${r})`);
 const la=ss(.8,.86,p)*(1-ss(0,.3,gw));oS.setAttribute('transform',`translate(${ox} ${oy}) scale(${z})`);oS.style.display=la?'':'none';lb.style.opacity=la;fls.style.opacity=ss(.84,.89,p);
 if(la&&!still){$$('.mv',fls).forEach(e=>e.style.strokeDashoffset=-(T*11)%7.087);$$('.ew',fls).forEach(e=>e.style.strokeDashoffset=-(T*4)%2.834)}
 const fl=$('.fl');fl.classList.toggle('on',p>.84&&!gT);if(!small)fl.style.top=secp.offsetTop+oy1+464.3*z1+10+'px';else fl.style.top='';const s=gT?3:p<.27?0:p<.74?1:2;$$('.st',fold).forEach((e,i)=>e.classList.toggle('on',i===s));}

/* ---------- back cover ---------- */
const back=$('#back'),end=$('#end'),vE=vis(end);
function drawBack(){const w=cw(),h=back.clientHeight,p=cl(1-(at_(end).t-scrollY)/innerHeight),sx=small?(w-18)/873:w/1191,sy=(small?h-150:h)/(small?842:814),g=size(back,w,h);field(g,0,sx,sy,still?0:1-ss(.35,.98,p),T);}
const endY=()=>{const h=back.clientHeight;return 420.9*(small?h-150:h)/(small?842:814)};

/* ---------- rain on paper ---------- */
const drops=[...Array(260)].map((_,i)=>({x:(i*.61803)%1,y:(i*.7548)%1,z:.45+((i*.5698)%1)*.55,w:i%3})),rings=[...Array(46)].map((_,i)=>({s:(i*.381)%1,p:.7+((i*.27)%1)*.7}));
function drawRain(cv,a,o){const w=cv.clientWidth,h=cv.clientHeight,g=size(cv,w,h);if(a<.01)return;const n=Math.min(drops.length,Math.round(w*h/(o.d||2600)));g.lineCap='round';
 if(!o.only)for(const k of[0,1,2]){g.strokeStyle=o.c[k];g.globalAlpha=a*[.62,.5,.4][k];g.lineWidth=[1.3,1,.8][k]*(o.k||1);g.beginPath();for(let i=0;i<n;i++){const d=drops[i];if(d.w!==k)continue;const L=(26+30*d.z)*(o.k||1),v=h*(1.15+.7*d.z),H=h+L*2,y=(d.y*H+T*v)%H-L,x=((d.x*1.12+Math.floor((d.y*H+T*v)/H)*.137)%1.12-.03)*w,st=o.stop?o.stop(x/w)*h:h+L,y1=Math.min(y+L,st);if(y>=st)continue;g.moveTo(x-(y)*.0,y);g.lineTo(x-(y1-y)*.09,y1)}g.stroke()}
 if(o.rings){g.strokeStyle=o.c[0];for(const[i,r]of rings.entries()){const f=T*r.p+r.s*9,c=Math.floor(f),u=f-c,x=((i*.618+c*.733)%1)*w,y=(.12+.86*((i*.755+c*.419)%1))*h;g.globalAlpha=a*.6*(1-u);g.lineWidth=1;g.beginPath();g.ellipse(x,y,2+u*13,1+u*6,0,0,7);g.stroke()}}g.globalAlpha=1}

// one sheet of rain in front of the whole page, the pictures included; it lands on the foot of the page, on roofs, and on wet ground.
// The graphics card draws it: each drop is one thin strip, worked out here and handed over in one go, so a large screen costs no more than a small one
const sheet=document.createElement('canvas');sheet.id='rain';sheet.setAttribute('aria-hidden','true');document.body.append(sheet);
let RG=null;const RB=new Float32Array(6*7*3200);let rn=0;
function rainGl(){const gl=sheet.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false});if(!gl)return null;const sh=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);return o},p=gl.createProgram();
 gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;attribute vec3 b;attribute vec2 c;uniform vec2 r;varying vec3 q;varying vec2 k;void main(){q=b;k=c;gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);}'));
 // b.z above 0: a strip, half as wide as b.z; below 0: a ring, whose line is as thick as -b.z
 gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 q;varying vec2 k;void main(){float o=q.z>0.?clamp(q.z+.5-abs(q.x),0.,1.):1.-smoothstep(0.,-q.z,abs(length(q.xy)-.8));o*=k.x;gl_FragColor=vec4(mix(vec3(.115,.14,.18),vec3(.93,.95,.965),k.y)*o,o);}'));
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,RB.byteLength,gl.DYNAMIC_DRAW);
 [['a',2,0],['b',3,8],['c',2,20]].forEach(([n,z,o])=>{const l=gl.getAttribLocation(p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,z,gl.FLOAT,false,28,o)});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return{gl,r:gl.getUniformLocation(p,'r')}}
sheet.addEventListener('webglcontextlost',e=>{e.preventDefault();RG=null});sheet.addEventListener('webglcontextrestored',()=>{RG=rainGl()});RG=rainGl();
const rv_=(x,y,p,q,z,a,l)=>{RB[rn++]=x;RB[rn++]=y;RB[rn++]=p;RB[rn++]=q;RB[rn++]=z;RB[rn++]=a;RB[rn++]=l},room=()=>rn<RB.length-42;
// a strip from one point to the other, w wide, a and b: how strong it is at each end
function strip(x,y,u,v,w,a,b,l){if(!room())return;const L=Math.hypot(u-x,v-y)||1,h=w/2,e=h+.75,nx=-(v-y)/L*e,ny=(u-x)/L*e;rv_(x+nx,y+ny,e,0,h,a,l);rv_(x-nx,y-ny,-e,0,h,a,l);rv_(u+nx,v+ny,e,0,h,b,l);rv_(u+nx,v+ny,e,0,h,b,l);rv_(x-nx,y-ny,-e,0,h,a,l);rv_(u-nx,v-ny,-e,0,h,b,l)}
function ring(x,y,r,f,a){if(!room())return;const X=r*1.25,Y=r*f*1.25,t=-Math.min(.6,1.5/(r*Math.sqrt(f))),c=(i,j)=>rv_(x+i*X,y+j*Y,i*1.25,j*1.25,t,a,1);c(-1,-1);c(1,-1);c(-1,1);c(-1,1);c(1,-1);c(1,1)}
// where drops open rings on the wet ground of a picture, in parts of the picture
const WET={"hero":[0.304,0.802,0.888,0.803,0.757,0.806,0.807,0.809,0.399,0.81,0.62,0.811,0.242,0.811,0.956,0.812,0.92,0.814,0.362,0.816,0.997,0.816,0.862,0.818,0.279,0.819,0.181,0.827,0.508,0.828,0.981,0.832,0.601,0.836,0.044,0.836,0.458,0.837,0.27,0.839,0.772,0.84,0.118,0.84,0.359,0.841,0.941,0.843,0.398,0.845,0.155,0.845,0.68,0.846,0.325,0.846,0.893,0.848,0.041,0.851,0.59,0.853,0.234,0.855,0.433,0.857,0.795,0.859,0.645,0.859,0.17,0.861,0.755,0.865,0.384,0.865,0.927,0.866,0.276,0.866,0.96,0.869,0.58,0.869,0.032,0.87,0.491,0.871,0.337,0.872,0.103,0.874,0.614,0.874,0.142,0.876,0.888,0.876,0.241,0.878,0.416,0.882,0.075,0.883,0.798,0.884,0.838,0.886,0.207,0.889,0.171,0.89,0.012,0.89,0.348,0.892,0.312,0.893,0.394,0.894,0.877,0.895,0.063,0.899,0.113,0.901,0.27,0.903,0.934,0.905,0.148,0.905,0.212,0.906,0.08,0.914,0.971,0.916,0.293,0.917,0.377,0.918,0.794,0.919,0.243,0.921,0.43,0.921,0.192,0.921,0.338,0.922,0.149,0.923,0.85,0.923,0.914,0.926,0.082,0.93,0.986,0.933,0.041,0.935,0.301,0.936,0.946,0.941,0.888,0.944,0.233,0.946,0.014,0.949,0.129,0.95,0.338,0.951,0.093,0.952,0.045,0.955,0.289,0.956,0.204,0.956,0.843,0.959,0.952,0.961,0.771,0.963,0.245,0.964,0.287,0.972,0.185,0.974,0.119,0.975,0.322,0.985,0.907,0.986,0.862,0.986,0.022,0.988,0.064,0.99,0.959,0.994,0.129,0.995,0.242,0.996,0.203,0.998,0.279,0.999],"storm":[0.854,0.752,0.894,0.758,0.448,0.776,0.345,0.777,0.569,0.782,0.408,0.783,0.312,0.783,0.466,0.789,0.343,0.793,0.285,0.794,0.445,0.801,0.474,0.809,0.407,0.81,0.273,0.813,0.364,0.815,0.307,0.816,0.441,0.817,0.397,0.824,0.486,0.829,0.538,0.83,0.321,0.832,0.438,0.834,0.272,0.834,0.372,0.835,0.299,0.844,0.411,0.845,0.351,0.847,0.499,0.851,0.382,0.853,0.457,0.854,0.277,0.857,0.2,0.86,0.328,0.86,0.414,0.862,0.381,0.87,0.494,0.87,0.454,0.87,0.332,0.876,0.26,0.878,0.296,0.883,0.437,0.885,0.471,0.885,0.197,0.886,0.357,0.888,0.506,0.888,0.404,0.893,0.325,0.895,0.464,0.901,0.27,0.901,0.112,0.904,0.376,0.911,0.414,0.911,0.321,0.914,0.286,0.916,0.508,0.92,0.449,0.92,0.418,0.927,0.349,0.927,0.27,0.93,0.311,0.935,0.446,0.937,0.377,0.938,0.499,0.943,0.343,0.943,0.277,0.946,0.414,0.951,0.46,0.952,0.303,0.957,0.338,0.958,0.375,0.964,0.436,0.964,0.474,0.968,0.282,0.97,0.349,0.973,0.316,0.976,0.387,0.982,0.294,0.989,0.455,0.992,0.419,0.993,0.34,0.996],"drop":[0.722,0.826,0.954,0.83,0.797,0.836,0.653,0.841,0.75,0.843,0.618,0.843,0.924,0.847,0.682,0.856,0.726,0.862,0.778,0.864,0.626,0.867,0.938,0.87,0.681,0.875,0.79,0.887,0.66,0.891,0.702,0.895,0.746,0.898,0.786,0.902,0.949,0.904,0.66,0.911,0.716,0.922,0.95,0.925,0.778,0.929,0.578,0.931,0.678,0.932,0.646,0.938,0.952,0.944,0.758,0.947,0.7,0.949,0.896,0.956,0.655,0.956,0.552,0.959,0.856,0.966,0.936,0.966,0.762,0.967,0.808,0.968,0.69,0.976,0.602,0.977,0.835,0.978,0.551,0.979,0.892,0.982,0.648,0.986,0.792,0.989,0.576,0.989,0.927,0.993,0.704,0.998],"bus":[0.55,0.744,0.654,0.744,0.774,0.747,0.73,0.756,0.559,0.762,0.77,0.763,0.592,0.771,0.932,0.777,0.854,0.777,0.702,0.777,0.738,0.779,0.788,0.782,0.651,0.788,0.814,0.792,0.916,0.795,0.772,0.798,0.636,0.801,0.864,0.803,0.984,0.806,0.746,0.809,0.806,0.811,0.666,0.811,0.906,0.812,0.955,0.823,0.6,0.827,0.832,0.833,0.653,0.834,0.975,0.835,0.866,0.839,0.574,0.839,0.702,0.856,0.844,0.859,0.806,0.861,0.767,0.867,0.918,0.887,0.773,0.89,0.874,0.891,0.84,0.891,0.956,0.894,0.701,0.902,0.991,0.913,0.94,0.914,0.908,0.922,0.764,0.925,0.982,0.933,0.994,0.947,0.791,0.947,0.851,0.948,0.716,0.959,0.884,0.965,0.962,0.965,0.968,0.987,0.85,0.99]},WH={hero:.62,storm:.62,drop:.68,bus:.6};
const heavy=[...Array(1500)].map((_,i)=>({x:(i*.61803)%1,y:(i*.7548)%1,z:(i*.5698)%1,r:(i*.4142)%1}));let shown=false;
// wherever it rains in a picture it rains over the whole page. r: the line, in parts of the picture, where its roof keeps the rain off; ia, z, p: how the picture is cropped
const ROOF={in:{r:[0,0,1,0],dry:1},hero:{ia:2070/1920,z:1,p:[.6,.8],r:[0,.513,.285,.546,.536,.584]},drop:{r:[0,0,.36,0,.462,.235,.472,.365,.68,.245,.712,.2,.742,.26,.785,.5,.792,.8,1,.88]},bus:{r:[0,0,.519,0,.521,.452,.953,.47,.956,.78,1,.82]},
 canopy:{r:[0,.785,.043,.785,.045,.325,.07,.325,.072,.75,.098,.75,.1,.07,.132,.056,.4,.077,.45,.095,.62,.134,.623,.72,.665,.775,.7,.815,1,.815]},stop:{r:[0,.047,.45,.07,.52,.09,.733,.128,.737,.785,.75,.8,.8,.82,1,.815]}},
 RP=($('#p3 .pl').dataset.rain='hero',$('#p2 .pl').dataset.rain='in',$$('[data-rain]')).map(e=>({e,...ROOF[e.dataset.rain]}));
const line_=(r,u)=>{for(let i=2;i<r.length;i+=2)if(u<=r[i])return u<r[i-2]?null:mix(r[i-1],r[i+1],(u-r[i-2])/(r[i]-r[i-2]||1));return null};
const seen=(e,h,k=.12)=>{const q=at_(e),t=q.t-scrollY;return Math.min(h,t+q.h)-Math.max(0,t)>Math.min(h*k,q.h*.3)};
// the gate, half open: dry behind the wall, under the canopy and under the flap; else the drops reach the paving, some nearer, some further
const gateRain=()=>gT&&gw>.75&&gate.i===2&&(ga.t>.35||still);
function gateDry(x,r){const X=(x-GT.ox)/GT.z;return GT.oy+GT.z*(X<284?-2e3:X<499?mix(372,250,(X-284)/215):X<593&&FL.half?mix(491,591,(X-499)/94):668-r*r*120)}
const eveS=$('#eve .sto');let stO=-1;
const LU={"hero":"ssssssssssttttttttttttttttttttttttttttttssssssssssstttttttttttttttttttttttttttttssssssssssssttttttttttttttttttttttttttttttssssssssstttttttttttttttuuuuuuuttttttttttsssssssstttttttttttttuuuuuuuuuuuttttttttsssssssstttttttttuuuuuuuuuuuuuuuuuuuusrrrrsssssstttttttuuuuuuuuuuuuuuuuuuuuuumllnoqrssssttttttuuuuuuuuuuuuuuuuuuuuuuuiggghkorstttttttttuuuuuuuuuuuuuuuuuuuuuuffeddfjnqstttttttttuuuutttttttttttttttuueefeddfinrttttttttttttttttttttttttttttttcdeeccdflrtuuuttttttttttttttttttttttttttabbbbbcfkqtuuuuutttttttttttttttttttttsssaaaaaabfkqtuuuuuuttttttttttttttttsssrqpocbbba9acipttuuttttttttttttttuttsrqponmlkedba999aflprsttttttttttttttssrqpnmlkjjiibba9999adhlprttttttttttssrqponmlkjihhggg99aaaabceinqtttttttssrrponmlkjjihhgggggh99bbbbdefinsttttssrqponmlkjjiiihhhhhhhhh9abbbbccdhnstsrqqponmllkkkjjiiiiiihhhhhhabbbbbbcdhnpqpoonmmllllkkkkjjiiihhhhhhhhccbccccdefijkllllllmmlllkkjjjiiiiiiijjjjgfedeeeeddeefgghijkklllllkkkkkkkkkkkkkkjihgfggggfffffggghhijklmmmllkkkkkjkkjjiiilljijkjjjjjjjkkjjkkklmnnmljjihhgggggfffgnnllnnmmmmmmmllkkkkkkkkkjiggfeeddcdcccddmmllnnmllllkiiggghhhhhhhhgfeddcdcccbbbccjjjkllkjijigdcbbbcccdeefeeeecbbddddcbbbciiijkjihhhgecbaaabbabdeeddeebabcddddbcccgggghhgggggedcbbccbacdcbaaccaaaa99abaaabeedccdeeffgfeeddddddeeca99abba9877789989ddca9accddedddcccdddefecaabcbba98889a999bba999a9999abbaaabbcdeedcdeeeddcbaaaaa99aaa99999888899aabbcccccbcdeeeeeeeeeedcbbccba9999988899abbcdeedcbbddedddddeeedddddcba99999899aabbcdeffeeeeeeeeeddcccbaabcccba998999aabcccddeffffeeeffffeeddba999acbbaa99aaaabbccddeeffffedeeeeefggfdcba99ccbbaa99999abcdeefffggfeeeeeeeffgfffedccdcbba998899abcdefgggffffeeeeefffeeefeeee","drop":"aaa9dnttrpkfcbdfghgffffffeffdcccdddc977899a9dmstsqmhdbcegggggffffffedccdeeca87896789bhorssqkgcbdfgghhgfffffecaabeec8777766679bfkorrojfbbefhiihggggfda779dda86655a866789cglopmhcbdfghhhggffec8668bb975333gd866679cdgklhebbefggggfeddb8669ba864223ifa7667acbbdfeecaceffffecccb8669a9753223eca8889accbaabcdbbdffffecccb865776432223bba9acdddcbbaabcbaceffffeedca65554221223gecbcehigdccbccccabeffggfedcb75432111223nkfdegikjgecceededbdfggfecbbb84322112222olfdehjkkifccfgfhgeefffdba9aa75333223344ljecfjmmljhedegghifeeecb998887765556778affddfjmnmligfddefgedcba99988989999abbabcbbcddefhjkjhhfcbbccbbaa99a99a9abbaceedddaabbaaabdefggeb9aabbbba9abbbba9bcbcefeddcbaaaa9abbbcddbaaabcddbabdedcbabdcdeedddfecaaa99a9aabcbbbbdfgdabcegedbaceeddddddgfdba99aa99aabccddeggdbcdeedcbbceeddddeeeeca9999989abccdeedfgedddcccbbbcddddeeeeddba999999abcbbceedfgfecbbbbccccdeeeeeeeedbaaa999abbbaabcccdddcbaaaabbcdeeeffffglhdbbbcccccbbbbbcdedddcba9999aceeddfgffgomiffgijjhgedccccdffefedcba99acedbbbccdemlihjnprrpolifdcccdeeddccbaabceeca99889aiighlprtttrpmjhfdccdddcccbbbdfgfca988888ihfgkopqrqpnmlljhfedddeeeddefghfc9877988jjggiklmmlkkllmlkjifdcdfgggggggfc8767888ijgfgghiigghhhiijjigcabeghgfeddec9888888ggeeeddeeddeedeefhhfb9aceedddccfca999988ffeeedccdddddddddfgebabceedcccceca999a99gffghfdcdddbdefddfgecdeeggecdcabbbaabb99ddegigddefdbdggefggefhgghgecdb989aaabb9899adfgffghfbdhihiiggijihfdbbc96579aabb99569beggfhjhdfjkklkhilmljgdbbb754689accaa457adfgefiighkmmnljlnnmljfcbb9777999cdba347bcdcachkjkmnnnlklnnljhfcbccbaa988acba34699877bhkklmnnmlklmlhfedcbbccbca889aa9235776558eijklllkjiijifefecaabccb9888999235896457cghjjjjjhggihfegfc99bccb9888998","bus":"ddddddddeefffed96559iswwwwwxxxwwwwwwwwwwdddddddddeefffd9656aluwxxxxxxxwwwwwwwwwwddddeddddeefffd9557fqwxxxxxxxwwwwwwwwwwwdddeeeeeeeeeffc855aktxxxxxxxxwwwwwwwwwwwddddeeeeeeeeffc756epwxxxxxxxwwwwwwwwwwwwddddeeeeeeeefea659jtxxxxxxxxwwwwwwwwwwwwdddddeeeeeeeec856dovxxxxxxxwwwwwwwwwwwwwdddddddddeeeda758iswxxxxxxxwwwwwwwwvvvvvdddddddddeeed966cnvxxxxxxxxwwwwwvvvvuuuuddcdddddddedb869hrwwwwwwwwwwwwwvuuttttttddcddddddddca77cmuwwwwwwwwwwwwvuttttttttddcddddddddca78gqvvvvvvvvvvwwvvuttttssttdcbccccdddeda8bltvvvvvvvvvvvvvutttssssstcbabbbccdeeeb9fpuvvvvvvvvvvvvvutssssssssca9aa9bcdefeccksuvvuuuuuvvvvvvutssssssssca9988acdefffhpuvvvuutttuuuvvvusssssssssdca989acdefghmsuuuvuttttttuuvutsssssssssfeb98aabdefgkorssstsrqqqqrrsssrrqrrrrrsshgeb9989defgknmmnoonmllllmmmmnmmmmnnoprsiihfb889defhlmlmnnnlkkkkkkkkjkkjijklnprrijjifbbcdefhmpprssrqppppppppppomlmnnopqqhijjgfggffginqrtuuutsssssrsssrqpnoonnnnnjjjjhgiihhijorrtttttssrrrqqqqponmmmlllkkkllkihijjklloqqssssrrqqqqppoonmlkkkkjjjjmmnmkjklmnnnpqpqrqqqpppppponnnmllllkkkllmmlkiijklmmlnononnmnnnnoomlllkllkkkighiijigedfffiijjlmlkkjijkllmljjjihijihfcaaccecbaabcdhjkklkiijjijjkllljjjihhhfca87799ca8989cfjlllkhefjllllllllkkkjjigc8666677ba9bbcfikllkhcabfjllkjjjjihiigfd96555433ddeghhjkllljfb99bfikkjijjhghhfeda7555322jjkklklllllkgb889bfijjkkjhhhhhgeca877543mmmmlllmmmllje9778adfhjjjhhijjigecba9876mmmmlllmmmmmlid87779acfhhhhjkligedca9998mmmmlllllmmmmkhb877889cfggghjjhfeedb9999mmlllkkllmmmmlje977788aceffghggfeeedcbaammlllklllllmmlkhc9878899abceggffeeeeedddmmlllllllllmmmmkhda8888888acfhgeddeeeefemmmmmmlllllmmnnmliea8777778adghgeefedefennmmmmlllllmmnnnmlhc87777789cfhhgfgeeeff","storm":"bcddbbbcfhmqrssrrrrrrssssstttttttttttsss9abcbaabdhmqsssrrrrrsssssstttttttttttsss889aaa99bhnqssssrrrssssssstttttttttttsssb9889988agmqrssrrssssssssttttttttttttsssgea9a988afkorrrrrssssssstttttttttttttsssnkgffdb99chmqrrrrsssstttttttutttttttssssspmlkigdabgmqrrrrssstttttttuuuttttttsssrrqomkjkhdbfmqrrrrssstttuuuuuuutttttssrrqnnmkhimlgcdjprrssssstttuuuuuuutttttsrqppgggeehllidchorsssssttttttttuttttttssrpppcccachkkiedhorsssssttttttttttttttsssqonocdcbchjigddhmprssstttttttttttttssssqmiijddeeeghgedehlorsssssssssssssssssssrpjffgeddeffgggfgkoqssssssssssssssssssrrrpkijjfeefhhhhjkjnrsrqopqrrrrrrrrsrrrrrrrqommlfghhiiikonklopnifhmpppqrrrrrrrrrrrrqpnljhikkigimqohfhjgb89ejjjmpqqrrrrrqqqqqqnljmmmnjginolebcdb8779cbbfjkloppqqqqqqqpnjiqponkilnnkd9aa98878988accdhiknopqqqqpmigrqpmkknnmjc999999888888999bbdghkmnoppmjhrrpmilnljhc999999989999a9999abbdehjlnmkirrqnjlnjgfb9889999899abbaaa9999aacdfjlkirrqojlnieda988899889abbaaba99a9aaaacinonrrrojkmieda988888889aaaabcb9999aaaachoqqqqqnijlhdca888888889bbabcdb9999999abhnpqooolfgkhdca989aa999acdcddcba9999999bgmoollljeeihecaa99bcbb99cedcbaaaa99aaa9bejklkkjheeiifcba99ccbb99bccca99aa99aaaabdfgglkkhdcghfdcbaaccbcbaaaaba99aa9aaaaabdeedmmkhdbdeedccccdddddccbabbbbaaaaabbabdeedmlkifdddddddccdeddddedccddcbbbbbbbbcdeeekkjihgedcccbaabbbbbcdddeffdcbbbbcccddeeeiihhgfdcbbba8899999acddffgfecbbbdeeeeeeeeeeddddccba877888888acdeffffddcccdeffffgbbcccdfeca8767777778abceeeffeeedcbceffghdeffdegeba8666777778abdeefggffffecbbdegihhhgdegeca876676678aabeeefhhgghhgecaacegiihgdefecb876676679bbdfffgiihhiiihea9abbhhgfddeecb97677789acdefffhjjiiijiigc9999hggecdedcb9777799abcefffgijjiiijjihc9999"},lum=(o,X,M)=>{const c=o[4],i=Math.floor(((X-o[0])/(o[1]-o[0])*c.sx+c.cx)*40),j=Math.floor(((M-o[2])/(o[3]-o[2])*c.sy+c.cy)*40);return 1-cl((parseInt(LU[o[5]][Math.max(0,Math.min(39,j))*40+Math.max(0,Math.min(39,i))],36)/35-.44)/.06)};
function pageRain(a){if(a<.004){if(shown){sheet.style.display='none';shown=false}return}if(!RG)return;if(!shown){sheet.style.display='block';shown=true}
 const w=document.documentElement.clientWidth,h=sheet.clientHeight,d=Math.min(devicePixelRatio||1,small?2:1.5),cw=Math.round(w*d),ch=Math.round(h*d);if(sheet.width!==cw||sheet.height!==ch){sheet.width=cw;sheet.height=ch}
 const n=Math.round(Math.min(small?230:760,w*h/2700*(small?1:1.25))),dry=[],dk=[],lit=[];rn=0;
 const crop=(q,ia,k,p)=>{const ba=q.w/q.h,sx=k*(ba>ia?1:ba/ia),sy=k*(ba>ia?ia/ba:1);return{sx,sy,cx:(1-sx)*(p?p[0]:.5),cy:(1-sy)*(p?p[1]:.5)}};
 // rings that open where drops meet the wet ground; further away they are smaller and flatter
 const wet=(key,q,c,top,al)=>{const P=WET[key],hz=WH[key],m=q.w/c.sx;for(let i=0;i<P.length;i+=2){const x=q.l+(P[i]-c.cx)/c.sx*q.w,y=top+(P[i+1]-c.cy)/c.sy*q.h;if(y<Math.max(0,top)||y>Math.min(h,top+q.h)-2||x<q.l||x>q.l+q.w)continue;
  const s=heavy[i].r,u=(T*(.62+.4*s)+s*7)%1.5;if(u>1)continue;const g=(P[i+1]-hz)/(1-hz);ring(x,y,Math.max(1.5,m*.017*g*(.25+Math.sqrt(u))*(.7+.6*heavy[i].z)),.30+.12*g,al*a*.36*(1-u)*Math.min(1,u*9))}};
 for(const p of RP){const q=at_(p.e),top=q.t-scrollY;if(top>h||top+q.h<0)continue;const c=crop(q,p.ia||q.w/q.h,p.z||1,p.p);if(!p.dry&&p.e.dataset.rain!=='canopy'&&p.e.dataset.rain!=='stop')lit.push([q.l,q.l+q.w,top,top+q.h,c,p.e.dataset.rain]);if(WET[p.e.dataset.rain])wet(p.e.dataset.rain,q,c,top,1);
  dry.push({l:q.l,w:q.w,b:top+q.h,at:x=>{const v=line_(p.r,(x-q.l)/q.w*c.sx+c.cx);return v==null?null:top+Math.max(0,(v-c.cy)/c.sy)*q.h}})}
 if(!eveS.classList.contains('on'))stO=-1;else{if(stO<0)stO=T;const q=at_(eveS),top=q.t-scrollY;if(top<h&&top+q.h>0){const c=crop(q,2070/1920,1,[.5,.8]);lit.push([q.l,q.l+q.w,top,top+q.h,c,'storm']);wet('storm',q,c,top,still?1:ss(1,3,T-stO))}}
 if(gT&&vF.on){const q=at_(secp),f=at_(fold),y=f.t-scrollY,e=y+f.h-innerHeight,o=y>0?y:e<0?e:0;dry.push({l:q.l,w:q.w,b:o+gcv.clientHeight+(small?0:9),at:(x,r)=>Math.max(o,o+gateDry(x-q.l,r))})}
 // light strokes where the page is dark and in the pictures, dark strokes where the page is light
 const R=(e,d)=>{const q=at_(e),f=Math.min(h*.32,340)*.5;dk.push([q.t-scrollY+(d?-f:f),q.t+q.h-scrollY+(d?f:-f)])};R(deep,1);if(air1.s===2)R(m1);if(air2.s===2)R(m2);
 // four depths: the nearest drops are long and quick, the furthest are fine, short and slower
 const Z=[1,.74,.5,.32],AL=[.62,.46,.34,.24],LW=[1.5,1.2,.95,.8];
 for(let i=0;i<n;i++){const k=i%4,o=heavy[i],z=Z[k],L=(34+34*o.z)*z*(small?.75:1),v=(820+440*o.z)*z,H=h+L*2,q=o.y*H+T*v-scrollY*.22*z,c=Math.floor(q/H),y=q-c*H-L,x=(((o.x+c*.137)%1+1)%1)*(w+90),X=x-y*.085,M=y+L*.5;
  let l=0;for(const[p,r]of dk)if(M>p&&M<r)l=1;for(const o of lit)if(X>o[0]&&X<o[1]&&M>o[2]&&M<o[3])l=lum(o,X,M);let e=Math.min(y+L,h),go=y<h,s=y;
  for(const D of dry){if(X<D.l||X>D.l+D.w||y>D.b)continue;const st=D.at(X,o.r);if(st==null||e<=st)continue;if(s<st)e=st-k*2;else if(e<=D.b){go=false;const u=(y-st)/(v*.13);if(st>1&&u<1&&k<3){const g=9*z*u,X1=x-st*.085,Y1=st-k*2-g*.75+g*u*.8,al=.7*a*(1-u);for(const f of[-1,1])strip(X1+f*g,Y1,X1+f*(g+2.4*z),Y1-1.6*z,1,al,al,l)}}else s=D.b}
  if(!go||e<=s)continue;const al=AL[k]*a;strip(x-s*.085,s,x-e*.085,e,LW[k],al*.25,al,l)}
 const gl=RG.gl;gl.viewport(0,0,cw,ch);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(RG.r,w,h);if(rn){gl.bufferSubData(gl.ARRAY_BUFFER,0,RB.subarray(0,rn));gl.drawArrays(gl.TRIANGLES,0,rn/7)}}

/* ---------- hinge and piston: the piston pushes the flap through its opening positions and pulls it back ---------- */
const hg=$('#hg'),hgc=$$('[data-h]',hg).map(e=>({e,k:e.dataset.h,v:vis(e,'120px 0px')})),hgp=['.lp','.lf','.lc','.dp','.df'].map(s=>$(s,hg)),hgv=vis(hg,'160px 0px');let hgt=0,hga=-1,hgz=1;
// how far open, in degrees: open in 4.4 s, stay, close in 4.4 s, stay
const hgA=t=>{t%=11.2;return 80*(ss(0,4.4,t)-ss(5.8,10.2,t))},HGP=p=>[315.35+p[0]/6.127451,429.45+p[1]/6.127451].map(v=>v.toFixed(2)),HGC={m:[1500,1029.41,1500],ha:[360.513,1597.274,257.353],hh:[1423.057,606.972,257.353],hp:[0,0,171.568]};
function drawHinge(all){const a=(still?0:hgA(hgt))*Math.PI/180;if(a===hga&&!all)return;hga=a;const c=Math.cos(a),s=Math.sin(a),e=HE(c,s),E=HP(...e),cx=E[0]-48.77,cy=E[1]+12.74;
 for(const o of hgc){if(!o.v.on&&!all)continue;if(all||!o.w){[o.w,o.h]=cssW(o.e.parentNode);if(!o.w)continue}
  const m=o.k==='m',q=HGC[o.k],k=Math.min(dpx()*hgz,Math.sqrt((small?9e6:16.5e6)/(o.w*o.h))),W=Math.round(o.w*k),H=Math.round(o.h*k),cv=o.e,g=cv.getContext('2d'),z=o.w*k/(2*q[2]);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cv.style.width=W/k+'px';cv.style.height=H/k+'px'}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(z,0,0,z,o.w*k/2-(o.k==='hp'?cx:q[0])*z,o.h*k/2-(o.k==='hp'?cy:q[1])*z);hingeScene(g,a,{k:o.k,u:m?1.470588:q[2]/500})}
 // the names stay where they are; their lines follow the parts that move
 const l=Math.hypot(...e.map((v,i)=>v-HT[i])),p=HGP(HP(...HT.map((v,i)=>v+(e[i]-v)/l*1098))),f=HGP(HP(16*c+1932*s,1932*c-16*s,1236)),q=HGP([cx,cy]);
 hgp[0].setAttribute('d',`M${p}L520.6 774H530`);hgp[1].setAttribute('d',`M${f}L637.5 774H648`);[[2,q],[3,p],[4,f]].forEach(([i,v])=>{hgp[i].setAttribute('cx',v[0]);hgp[i].setAttribute('cy',v[1])})}

/* ---------- road plan: a bar goes over the drawing, and the new road fades in behind it. It runs by itself until someone takes the bar ---------- */
const ba=$('#ba'),bab=$('.box',ba),bwp=$('.wp',ba),baf=$('.af',ba),bbt=$$('[data-b]',ba),rv=vis(ba,'0px');let bx=0,bm={a:0,b:0,t:1},bs=-1;
const road=cyc(ba,bbt,i=>[1,4.4][i]+(bm.a===bm.b?0:2.6),i=>{bm={a:bx,b:i,t:0}});road.set(0);
function drawRoad(dt){if(bm.t<1){bm.t=still?1:Math.min(1,bm.t+dt/2.6);bx=mix(bm.a,bm.b,ss(0,1,bm.t))}if(bx===bs)return;bs=bx;const m=`linear-gradient(90deg,#000 ${(bx*112-12).toFixed(2)}%,transparent ${(bx*112).toFixed(2)}%)`;baf.style.webkitMaskImage=m;baf.style.maskImage=m;bwp.style.left=(bx*100).toFixed(2)+'%';bwp.setAttribute('aria-valuenow',Math.round(bx*100))}
{let d=null,skip=false;const go=x=>{road.held=true;bm.t=1;bx=cl(x);road.i=bx>.5?1:0;bbt.forEach((b,i)=>b.setAttribute('aria-pressed',i===road.i))},to=e=>{const r=bab.getBoundingClientRect();go((e.clientX-r.left-d.o)/r.width)};
 bab.addEventListener('pointerdown',e=>{if(e.button||d)return;skip=false;const r=bab.getBoundingClientRect(),on=e.target===bwp;d={x:e.clientX,y:e.clientY,id:e.pointerId,on:false,o:on?e.clientX-r.left-bx*r.width:0}});
 bab.addEventListener('pointermove',e=>{if(!d||d.id!==e.pointerId)return;if(!d.on){const u=Math.abs(e.clientX-d.x);if(u<5||u<Math.abs(e.clientY-d.y))return;d.on=true;bab.setPointerCapture(d.id)}to(e)});
 const end=e=>{if(!d||d.id!==e.pointerId)return;skip=d.on;d=null};bab.addEventListener('pointerup',end);bab.addEventListener('pointercancel',end);
 bab.addEventListener('click',e=>{if(skip||e.target===bwp){skip=false;e.stopPropagation();e.preventDefault()}},true);
 bwp.addEventListener('keydown',e=>{const s={ArrowLeft:-.05,ArrowRight:.05,Home:-1,End:1}[e.key];if(!s)return;e.preventDefault();go(bx+s)})}

/* ---------- small things that answer the scroll ---------- */
const spy=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');spy.unobserve(x.target)}}),{rootMargin:'0px 0px -45% 0px'});
/* ---------- zoom stories: the camera goes into the drawing, and details grow out of it ---------- */
const walk=$('.walkto'),wp=$('.rt0',walk),wpw=$('.rw0',walk),wl=wp.getTotalLength(),hs=$$('circle',walk);
const ZM=$$('.zm').map(el=>({el,v:vis(el),pin:$('.pin',el),vw:$('.vw',el),sheet:$('.sheet',el),A:+$('.sheet',el).dataset.a,st:$$('.st',el).map(e=>({e,d:e.dataset.c.split(',').map(Number),ph:e.dataset.ph?.split(',').map(Number),u:'u'in e.dataset})),lead:$('.lead',el),id:el.id,i:0,dm:el.classList.contains('dm'),
 pops:$$('.pop',el).map(e=>({e,i:+e.dataset.i,f:e.dataset.from.split(',').map(Number),d:e.dataset.to.split(',').map(Number),ph:e.dataset.ph?.split(',').map(Number),sh:'sheet'in e.dataset}))}));
ZM.forEach(o=>o.pops.forEach(p=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<path class="bk"/><circle class="dc"/><path/>';o.lead.append(g);p.g=g;p.bk=g.firstChild;p.dc=p.bk.nextSibling;p.ln=g.lastChild}));
function camZ(o,s,W,H){const[x,y,w,h]=small&&s.ph||s.d,pad=small?1:.985,z=Math.min(W/(w*o.A),H/h)*pad;let ox=W/2-(x+w/2)*o.A*z,oy=H/2-(y+h/2)*z;if(!s.u&&!(small&&s.ph)){const sw=o.A*z;ox=sw>=W?cl(ox,W-sw,0):(W-sw)/2;oy=z>=H?cl(oy,H-z,0):(H-z)/2}const k=devicePixelRatio||1;return[z,Math.round(ox*k)/k,Math.round(oy*k)/k]}
// one move for each step, run by the browser itself: a fast scroll passes through, a slow one watches it
function setZ(o,now){if(!o.sheet.isConnected||o.sheet.parentNode!==o.vw)return;const n=o.st.length,W=o.vw.clientWidth,H=o.vw.clientHeight,b=camZ(o,o.st[0],W,H),i=o.i,[z,ox,oy]=camZ(o,o.st[i],W,H),S=o.sheet.style,k=q=>Math.min(1,Math.pow(b[0]/q,.8));
 if(now){o.el.classList.add('now');S.width=o.A*b[0]+'px';S.height=b[0]+'px';for(const p of o.pops){p.t=small&&p.ph||p.d;const[pz,px,py]=camZ(o,o.st[p.i],W,H),fx=px+p.f[0]*o.A*pz,fy=py+p.f[1]*pz,fr=p.f[2]*o.A*pz,x=p.sh?px+p.t[0]*o.A*pz:p.t[0]*W,y=p.sh?py+p.t[1]*pz:p.t[1]*H,c=p.sh?p.t[2]*o.A*pz:Math.min(p.t[2]*Math.min(W,H),W*.36),E=p.e.style;
   E.left=x-c+'px';E.top=y-c+'px';E.width=E.height=2*c+'px';E.setProperty('--from',`translate(${fx-fr-x+c}px,${fy-fr-y+c}px) scale(${fr/c})`);E.setProperty('--k',k(pz));p.dc.setAttribute('cx',fx);p.dc.setAttribute('cy',fy);p.dc.setAttribute('r',fr);p.bk.setAttribute('d',small&&p.ph?`M-2 ${y-c*1.17-14}H${W+2}V${H+2}H-2z`:'');
   // two tangents tie the detail to the place it comes from
   const D=Math.hypot(x-fx,y-fy),th=Math.atan2(y-fy,x-fx),be=Math.acos((fr-c)/D);p.ln.setAttribute('d',D>Math.abs(c-fr)+4?[1,-1].map(m=>{const v=th+m*be;return`M${fx+Math.cos(v)*fr} ${fy+Math.sin(v)*fr}L${x+Math.cos(v)*c} ${y+Math.sin(v)*c}`}).join(''):'');}}
 S.transform=`translate(${ox}px,${oy}px) scale(${z/b[0]})`;S.setProperty('--k',k(z).toFixed(3));S.opacity=o.dm&&!small&&o.pops.some(p=>p.i===i)?.33:1;o.z=z;o.sheet.dataset.i=i;
 o.st.forEach((q,j)=>q.e.classList.toggle('on',j===i));for(const p of o.pops){p.e.classList.toggle('on',p.i===i);p.g.classList.toggle('on',p.i===i)}
 stepV(o);
 if(now){if(o===bz&&bv)fitB();o.el.offsetWidth;o.el.classList.remove('now')}}
function stepZ(o,dt){const q=at_(o.el),n=o.st.length,i=Math.min(n-1,Math.floor(cl((scrollY-q.t)/(q.h-o.pin.clientHeight))*n));if(i!==o.i){o.i=i;setZ(o)}if(o.id==='walk')drawWalk(o,dt);if(o===bz&&bv){bv.step(dt,o.i,still||bt);bt=0}}
// the bench: its dust is made when the page comes near and let go when it is far
const bz=ZM.find(o=>o.id==='bench'),bn=vis(bz.el,'1800px 0px'),fitB=()=>bv.fit();let bv=null,bt=1;
function tendB(){if(bn.on&&bv===null){try{bv=benchView($('.dust',bz.el))||false}catch(x){console.error(x);bv=false}if(bv)fitB()}else if(!bn.on&&bv){bv.dispose();bv=null}}
// the walk draws itself as far as the step it belongs to; full screen, all the way to the train
let wq=0,wv=0;function drawWalk(o,dt){const big=!o.vw.contains(o.sheet),to=big?1:[.1,.6,1][o.i],v=846.85/(big?o.sheet.clientWidth:o.A*o.z);if(still)wq=to;if(wq===to&&Math.abs(v-wv)<1e-4)return;wq=Math.abs(to-wq)<.001?to:wq+(to-wq)*Math.min(1,dt*2.1);wv=Math.abs(v-wv)<.002?v:mix(wv||v,v,Math.min(1,dt*4));wp.style.strokeWidth=4.4*wv;wpw.style.strokeWidth=7.4*wv;wp.style.strokeDasharray=`${wq*wl} ${wl+9}`;const c=wp.getPointAtLength(wq*wl);hs.forEach((e,j)=>{e.setAttribute('cx',c.x);e.setAttribute('cy',c.y);e.setAttribute('r',(j?6.5:14)*wv);e.style.strokeWidth=1.6*wv;e.style.opacity=wq<.998?1:0})}

/* ---------- sharp drawings: in each place stands a still picture, until the browser has drawn the lines themselves at the size at which they stand on this screen.
   VL: every canvas that may be needed. e: what tells how near it is, geo: its size on the screen and the part of the drawing in it, h: where it goes ---------- */
const VL=[],dpx=()=>devicePixelRatio||1,CAP=()=>small?12e6:18e6;const moveV=()=>{newV=true;gnV++;if(PZ.length)pinch()};
const cssW=e=>{const c=getComputedStyle(e);return[parseFloat(c.width)||0,parseFloat(c.height)||0]};
// a drawing that fills its place
const fitV=(d,e)=>{const[w,h]=cssW(e);if(w<8||h<8)return null;let k=dpx();const[x0,y0,x1,y1]=d.c,W0=w*k,H0=h*k;if(W0*H0>CAP())k*=Math.sqrt(CAP()/(W0*H0));const W=Math.round(w*k),H=Math.round(h*k),z=Math.max(w*k/(x1-x0),h*k/(y1-y0)),e_=k===dpx();return{W,H,z,x:(x0+x1)/2-w*k/z/2,y:(y0+y1)/2-h*k/z/2,css:{left:0,top:0,width:e_?W/k+'px':'100%',height:e_?H/k+'px':'100%'}}};
// a drawing in a zoom story, as the camera sees it from one of the steps: the canvas covers what is in view, pixel for pixel.
// It has its true size and lies in the enlarged sheet with the enlargement taken back (t: place, that scale, points for each pixel): a box in a scaled sheet would be rounded to whole points before the scaling, and the lines would go soft
const atV=(x,y,s,k,W,H)=>({left:0,top:0,width:W/k+'px',height:H/k+'px',transformOrigin:'0 0',transform:`translate(${x}px,${y}px) scale(${s})`});
const seeV=(d,o,j)=>{const W=o.vw.clientWidth,H=o.vw.clientHeight;if(!W||!H)return null;const k=dpx(),b=camZ(o,o.st[0],W,H)[0],[z,ox,oy]=camZ(o,o.st[j],W,H),r=o.vw.getBoundingClientRect(),p=o.pin.getBoundingClientRect(),vx=Math.round(r.left*k),vy=Math.round((r.top-p.top)*k),s=b/z,[x0,y0,x1]=d.c,X=vx+Math.round(ox*k),Y=vy+Math.round(oy*k),
 a0=Math.max(vx,X),a1=Math.min(vx+Math.ceil(W*k),X+Math.ceil(o.A*z*k-.01)),b0=Math.max(vy,Y),b1=Math.min(vy+Math.ceil(H*k),Y+Math.ceil(z*k-.01)),q=o.A*z*k/(x1-x0);if(a1-a0<4||b1-b0<4)return null;
 const t=[(a0-X)/k*s,(b0-Y)/k*s,s,k];return{W:a1-a0,H:b1-b0,z:q,x:x0+(a0-X)/q,y:y0+(b0-Y)/q,t,css:atV(...t,a1-a0,b1-b0)}};
// a drawing that covers only a part of the sheet it lies on (s: the whole sheet, in the same units) gets a canvas of that part
const onV=(d,f)=>{if(!d.s)return f(d);const g=f({c:d.s});return g&&partV(g,d.c)};
// a sheet of a zoom story can hold several drawings, one on top of the other; data-st: for how many steps of the camera this one is needed
$$('main img[data-v]').forEach(im=>{const d=VD[im.dataset.v],h=im.parentNode;if(!d)return;const o=ZM.find(o=>o.sheet===h||h.classList.contains('lay')&&o.sheet===h.parentNode),l={d,im,e:o?o.vw:h,h,cls:o?'vf':'',story:o,geo:()=>o&&o.sheet.parentNode===o.vw?null:onV(d,q=>fitV(q,h))};VL.push(l);
 if(o){const same=(s,j)=>{for(let i=0;i<j;i++)if(camZ(o,o.st[i],1600,900).join()===camZ(o,s,1600,900).join())return i;return j},
  L=l.L=o.st.slice(0,+im.dataset.st||99).map((s,j)=>({d,im,o,j,to:same(s,j),e:o.vw,h,cls:j?'vz':'v0',far:j?.2:0,geo(){return o.sheet.parentNode!==o.vw||this.to!==j?null:onV(d,q=>seeV(q,o,j))}}));L.forEach(q=>q.L=L);(o.vz=o.vz||[]).push(L);VL.push(...L)}});
tims.forEach((e,i)=>{const l=VL.find(l=>l.h===e);if(l)l.turn=()=>(i-tt.i+6)%6});
const stepV=o=>(o.vz||[]).forEach(L=>{const t=L[Math.min(o.i,L.length-1)].to;L.forEach(l=>{l.on=l.j===t;if(l.cv){l.cv.classList.toggle('on',l.on);l.cv.classList.toggle('kp',t>0&&!l.on)}})});ZM.forEach(stepV);
const offV=c=>{c.replaceWith();c.width=c.height=0};
function dropV(l){if(l.job){l.job.stop();l.job=null}if(l.cv){offV(l.cv);l.cv=null;l.im.classList.remove(l.o?'gz':'gone')}l.k=''}
function showV(l,cv,g){const old=l.cv;cv.className='vc '+l.cls+(l.on?' on':'')+(old?'':' new');Object.assign(cv.style,g.css);
 if(old)old.after(cv);else if(l.o){const n=l.L.filter(q=>q.cv&&q.j<l.j).pop();(n?n.cv:l.im).after(cv)}else l.im.after(cv); // deeper steps lie above
 l.cv=cv;if(!l.d.p&&!l.j)l.im.classList.add(l.o?'gz':'gone');if(old)offV(old);else requestAnimationFrame(()=>requestAnimationFrame(()=>cv.classList.toggle('new',false)))}
function tendV(){newV=false;if(!VTD.can)return;const h=innerHeight,near=h*(small?2:2.6);tendF(h);restF();for(const s of SWAYS)s.tend();if(bv)bv.fit();
 for(const l of VL){const full=lbo&&lbo.b.contains(l.h),v=full?0:away(l.e,h);l.v=v+(l.far?h*l.far+(l.o&&Math.abs(l.j-l.o.i)*h*.2):0)+(l.turn?l.turn()*h*.12:0)+(lbo&&!full?h*9:0);
  if(v>h*(small?4:6)&&!full){if(l.cv||l.job)dropV(l);l.gn=-1;continue}if(v>near&&!l.cv&&!l.job)continue;
  if(l.gn!==gnV){l.gn=gnV;const g=l.g=l.geo(),k=g?[g.W,g.H,g.z.toFixed(5),g.x.toFixed(2),g.y.toFixed(2)].join():'';if(k!==l.k){if(!g){dropV(l);continue}if(l.job)l.job.stop();l.k=k;l.job=null;if(l.cv&&!l.o)l.cv.style.width=l.cv.style.height='100%';l.want=true}}
  if(l.want&&l.g){l.want=false;const g=l.g,r=full?()=>{const b=l.h.getBoundingClientRect(),q=g.H/b.height;return[-b.top*q,(h-b.top)*q]}:null,j=l.job=VTD.draw(l.d,g.x,g.y,g.z,g.W,g.H,{prio:()=>l.v,rows:r&&r(),first:r&&(cv=>{if(l.job===j)showV(l,cv,g)})});j.p.then(cv=>{if(l.job!==j)return;l.job=null;if(l.cv!==cv)showV(l,cv,g)},()=>{if(l.job===j)l.job=null})}}}
/* the plan that folds up into the section, and the gate: drawn for the places where the camera comes to rest.
   foldG: where these places are. GP: the gate drawings, each with its place on the screen at rest (a, b) and on the drawing (r) */
const foldG=()=>{const w=secp.clientWidth,h=secp.clientHeight,d=Math.min(dpx(),Math.sqrt((small?6e6:9e6)/(w*h||1))),zp=Math.min(w/847,h/785.2),zs=small?Math.min(zp*1.35,Math.max(zp,h/733)):zp,z0=zs/PK,z1=small?h/464.3:Math.min(w/846.85,(h-104)/464.3),cx0=PX+(small?Math.min(423.5,(w/2-15)/zs):423.5)*PK,cy0=HY+(392.6-511.65)*PK;
 return{w,h,d,z0,z1,o0:[w/2-cx0*z0,h/2-cy0*z0],o1:[w/2-(small?330:423.4)*z1,0],gzz:small?Math.max(w/400,h/440):Math.max(w/610,h/500),cgx:small?455:440,cgy:small?466:470}};
const GP={},FJ=[],GJ=[];let GPn=0,fkey='',fv=0;
// d_: drawing, L,U,SW,SH: where it lies in points of the screen, box: the part that is wanted
const partF=(d_,L,U,SW,SH,box)=>{const c=d_.c,a=Math.floor(Math.max(L,box[0])),b=Math.floor(Math.max(U,box[1])),W=Math.ceil(Math.min(L+SW,box[2]))-a,H=Math.ceil(Math.min(U+SH,box[3]))-b,z=SW/(c[2]-c[0]);return{a,b,W,H,z,x:c[0]+(a-L)/z,y:c[1]+(b-U)/z,m:[SW/W,SH/H,(L-a)/W,(U-b)/H]}};
// on its way from the plan to the line X-X the camera follows the scroll bar: where it stops, the part in view is drawn for that very place
let fqk='',fqt=0,fqz=0,fqJ=null;
function restF(){if(!sec||!F.z)return;const G=foldG(),{w,h,d,z0,z1}=G,z=F.z,k=!F.th&&!gw&&fv<=0&&z>z0*1.00001&&z<z1*.99999?[z,F.ox,F.oy,w,h,d].join():'';
 if(k!==fqk){fqk=k;fqt=performance.now();if(fqJ){fqJ();fqJ=null}if(fqz&&(!k||Math.abs(Math.log(z/fqz))>.12)){fqz=0;sec.drop('Q')}return}
 if(!k||fqJ||fqz===z||performance.now()-fqt<170)return;
 const q=partF(VD.plan,(F.ox+PX*z)*d,(F.oy+(HY-511.65*PK)*z)*d,847*PK*z*d,785.2*PK*z*d,[0,0,Math.round(w*d),Math.round(h*d)]);if(q.W<2||q.H<2)return;
 const t=sec.strips('Q',q.W,q.H,q.m),j=VTD.draw(VD.plan,q.x,q.y,q.z,q.W,q.H,{prio:()=>-5,each:(b,y)=>t.put(b,y)}),stop=fqJ=()=>{j.stop();t.stop()};
 j.p.then(()=>{if(fqJ!==stop)return;fqJ=null;t.done();fqz=z;dirty=true},()=>{t.stop();if(fqJ===stop)fqJ=null})}
function tendF(H){if(!sec&&!gload)return;fv=away(fold,H);const G=foldG(),{w,h,d,z0,z1,o0,o1}=G,key=[w,h,d,small].join()+(sec?'s':'')+(gload?'g':'');if(w<8||key===fkey)return;fkey=key;
 const part=partF,all=[-1e9,-1e9,1e9,1e9];
 while(FJ.length)FJ.pop()();while(GJ.length)GJ.pop()();
 if(sec)[['P','plan',d,z0,o0,all,0],['S','section',d,z1,o1,all,1],['R','plan',d,z1,o1,[-.4*w*d,-.35*h*d,1.4*w*d,h*d],2],['K','section',2*d,z1,o1,null,3]].forEach(([n,v,k,z,o,box,o_])=>{const pl=v==='plan',L=(o[0]+(pl?PX*z:0))*k,U=(o[1]+(pl?(HY-511.65*PK)*z:0))*k,SW=(pl?847*PK:846.85)*z*k,SH=(pl?785.2*PK:464.3)*z*k,q=part(VD[v],L,U,SW,SH,box||[L+.342*SW,U+.575*SH,L+.498*SW,U+.81*SH]);if(q.W<2||q.H<2||q.W>8192||q.H>8192)return;
  const t=sec.strips(n,q.W,q.H,q.m),j=VTD.draw(VD[v],q.x,q.y,q.z,q.W,q.H,{prio:()=>fv+o_*200,each:(b,y)=>t.put(b,y)});j.p.then(()=>t.done(),()=>t.stop());FJ.push(()=>{j.stop();t.stop()})});
 if(gload){const k=G.gzz*d,L=(w/2-G.cgx*G.gzz)*d,U=(h/2-G.cgy*G.gzz)*d,W=Math.round(w*d),H=Math.round(h*d);['g_shut','g_shut_b','g_open_b','g_open','g_half_b','g_half'].forEach((n,i)=>{const m=i?0:.42,q=part({c:[-535.1,-2.2,3057,3394.4]},L,U,891.5*k,843*k,[Math.max(-m*W,L+132.9*k),-m*H,W*(1+m),H*(1+m)]);
  const j=VTD.draw(VD[n],q.x,q.y,q.z,q.W,q.H,{prio:()=>fv+(i?700+i*100:150)});j.p.then(cv=>{GP[n]={cv,a:q.a,b:q.b,r:[(q.a-L)/k,(q.b-U)/k,q.W/k,q.H/k]};GPn++;dirty=true},()=>{});GJ.push(j.stop)})}}
/* two fingers on a phone, or a trackpad: once they rest, the part in view is drawn again at the size that it has under the glass.
   PZ: the pieces that lie there now. seenV: every sharp drawing in view, with the place of its corner (x,y in units) and its size (z: points of the window for each unit) */
const vv=window.visualViewport,PZ=[];let pzt=0;
const foldAt=()=>{if(!F.z||fv>0)return null;const G=foldG(),{w,h}=G,near=(a,b)=>Math.abs(a/b-1)<1e-5;
 if(gw===1){if(ga.t<1)return null;const c=VD.g_shut.c,z=G.gzz*891.5/(3057+535.1);return{d:VD['g_'+['shut','open','half'][gate.i]],z,L:w/2-G.cgx*G.gzz,U:h/2-G.cgy*G.gzz,c}}
 if(gw)return null;if(!F.th&&!F.cutp)return{d:VD.plan,z:847*PK*F.z/(VD.plan.c[2]-VD.plan.c[0]),L:F.ox+PX*F.z,U:F.oy+(HY-511.65*PK)*F.z,c:VD.plan.c};
 if(F.rev>=1&&near(F.z,G.z1))return{d:VD.section,z:846.85*F.z/(VD.section.c[2]-VD.section.c[0]),L:F.ox,U:F.oy,c:VD.section.c};return null};
const seenV=()=>{const o=[],full=lbo&&lbo.b;for(const l of VL){if(!l.cv||!l.g||(l.o&&!l.on)||(full?!full.contains(l.h):l.v>0)||(l.h.className.includes('lay')&&getComputedStyle(l.h).opacity==='0'))continue;const r=l.cv.getBoundingClientRect();if(r.width<4)continue;const k=l.cv.width/r.width,z=l.g.z/k,R=l.h.getBoundingClientRect(),s=R.width/l.h.offsetWidth;
  o.push({id:l,d:l.d,z,x:l.g.x-r.left/z,y:l.g.y-r.top/z,r:[r.left,r.top,r.right,r.bottom],put(cv,a,b,w,h){cv.className='vc';Object.assign(cv.style,{left:(a-R.left)/s+'px',top:(b-R.top)/s+'px',width:w/s+'px',height:h/s+'px'});l.cv.after(cv)}})}
 const f=full?null:foldAt();if(f){const r=secp.getBoundingClientRect(),z=f.z,c=f.c,L=r.left+f.L,U=r.top+f.U;o.push({id:'fold',key:[f.L,f.U,z].join(),d:f.d,z,x:c[0]-L/z,y:c[1]-U/z,r:[Math.max(r.left,L),Math.max(r.top,U),Math.min(r.right,L+(c[2]-c[0])*z),Math.min(r.bottom,U+(c[3]-c[1])*z)],put(cv,a,b,w,h){cv.className='vc';Object.assign(cv.style,{left:a-r.left-secp.clientLeft+'px',top:b-r.top-secp.clientTop+'px',width:w+'px',height:h+'px'});ov.before(cv)}})}
 return o};
const dropP=q=>{for(let i=PZ.length;i--;)if(!q||PZ[i]===q){const p=PZ.splice(i,1)[0];if(p.job)p.job.stop();if(p.cv)offV(p.cv)}};
function pinV(){const s=vv.scale,hz=s<1.04?1:s;if(hz!==hgz){hgz=hz;hga=-1}if(s<1.04||!VTD.can){dropP();return}const L=vv.offsetLeft,U=vv.offsetTop,W=vv.width,H=vv.height,k=Math.min(dpx()*s,Math.sqrt((small?5.5e6:16e6)/(W*H*1.5))),live=new Set();
 for(const e of seenV()){live.add(e.id);const cut=m=>[Math.max(e.r[0],L-m*W),Math.max(e.r[1],U-m*H),Math.min(e.r[2],L+W+m*W),Math.min(e.r[3],U+H+m*H)],n=cut(0);if(n[2]-n[0]<2||n[3]-n[1]<2){live.delete(e.id);continue}
  const u=q=>[e.x+q[0]/e.z,e.y+q[1]/e.z,e.x+q[2]/e.z,e.y+q[3]/e.z],have=PZ.find(p=>p.id===e.id&&p.d===e.d),v=u(n);if(have&&Math.abs(have.k/(k*e.z)-1)<.03&&have.u[0]<=v[0]+.01&&have.u[1]<=v[1]+.01&&have.u[2]>=v[2]-.01&&have.u[3]>=v[3]-.01)continue;
  const b=cut(.11),w=Math.round((b[2]-b[0])*k),h=Math.round((b[3]-b[1])*k),p={id:e.id,d:e.d,key:e.key,k:k*e.z,u:u(b)};PZ.filter(q=>q.id===e.id&&!q.cv).forEach(dropP);PZ.push(p);
  p.job=VTD.draw(e.d,p.u[0],p.u[1],k*e.z,w,h,{prio:()=>-10});p.job.p.then(cv=>{p.job=null;const f=e.id==='fold'&&foldAt();if(!PZ.includes(p)||(e.id==='fold'?!f||[f.L,f.U,f.z].join()!==e.key:!e.id.cv)){dropP(p);return offV(cv)}e.put(cv,b[0],b[1],w/k,h/k);p.cv=cv;PZ.filter(q=>q!==p&&q.id===e.id&&q.cv).forEach(dropP)},()=>dropP(p))}
 PZ.filter(p=>!live.has(p.id)).forEach(dropP)}
const pinch=()=>{clearTimeout(pzt);pzt=setTimeout(pinV,vv.scale<1.04?0:150)};if(vv&&VTD.can){vv.addEventListener('resize',pinch);vv.addEventListener('scroll',pinch)}
// the page went on under the fingers: a piece that no longer fits goes, and a new one follows when all is at rest
const pinF=()=>{if(!PZ.length)return;const p=PZ.find(p=>p.id==='fold');if(p){const f=foldAt();if(!f||[f.L,f.U,f.z].join()!==p.key||f.d!==p.d){dropP(p);pinch()}}};
// a browser that cannot do this gets the large still pictures
const plainV=()=>$$('main img[data-v]').forEach(im=>{im.src='img/'+im.dataset.v+'.webp'});if(!VTD.can)plainV();VTD.fails.push(plainV,()=>{sec&&sec.plain();fcv.dataset.p=1;['shut','open','half'].forEach(k=>['','_b'].forEach(e=>grab('g_'+k+e+(small?'_s':'')+'.webp').then(m=>{gim['g_'+k+e]=m;dirty=true},()=>{})))});

/* ---------- the blue line: from the contents down through every page ---------- */
const NS='http://www.w3.org/2000/svg',ln=[];let LS=0,LT=0,maxY=0;
$$('[data-l]').forEach(el=>{const sv=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');sv.setAttribute('class','ln');sv.setAttribute('aria-hidden','true');sv.append(p);el.append(sv);ln.push({el,p})});
[[ct,{ct:true}],[cvp,{desk:true,cv:true}],[cvp,{cover:true}]].forEach(([el,k])=>{const sv=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');sv.setAttribute('class','ln');sv.setAttribute('aria-hidden','true');sv.append(p);el.append(sv);ln.unshift({el,p,...k})});ct.dataset.x='L';cvp.dataset.x='R';
// where everything sits is measured once, not while the page scrolls
const spots=new Map(),at_=e=>{let q=spots.get(e);if(!q){const o=ZM.find(o=>o.el.contains(e)),r=(o?o.el:e).getBoundingClientRect();spots.set(e,q={t:r.top+scrollY,l:r.left,w:r.width,h:r.height})}return q};
const BT=$$('.bt').map(e=>({e,el:e.parentNode,i:$$('i',e),s:$('s',e),q:-1}));
function layLine(){const w=document.documentElement.clientWidth,cs=getComputedStyle(document.documentElement),un=small?1:unit(),m=small?18:28*un,g=small?12:14*un;
 const X=o=>{if(o.ct)return small?w-m/2:m/2;const l=o.el.dataset.l||o.el.dataset.x;if(l==='L')return m/2;if(l==='R'||o.cover)return w-m/2;if(small)return l==='C'?w-m/2:m/2;if(l==='C')return $('.c3',o.el).getBoundingClientRect().left;const f=$('.plate,.pl,.tt,.vw,.dr',o.el).getBoundingClientRect();return f.left-g*.9};
 const off=scrollY;let y0=0,tot=0;
 const A=ln.filter(o=>{const u=o.cover?small:o.desk?!small:true;if(!u){o.n=0;o.p.setAttribute('d','')}return u});A.forEach((o,i)=>{
  const r=o.el.getBoundingClientRect(),H=r.height,x=X(o),nx=A[i+1],xn=nx?X(nx):x;o.top=r.top+off;let d,len=0,s=y0;const seg=[];
  if(o.cover){const h=lines.clientHeight,sy=(h-120)/842,ye=420.9*sy;d=`M${w-24} ${ye}H${x-14}Q${x} ${ye} ${x} ${ye+14}`;s=ye+14;len=24}
  else if(o.cv){const{sy,R,rx}=corner(),ye=564.7*sy;d=`M${rx-R} ${ye}Q${rx} ${ye} ${rx} ${ye+R}`;s=ye+R;len=R*1.623}
  else if(o.ct){ctTop=y0;ctGeo();const{P,marks}=ctPath(0);o.p.setAttribute('d','');o.top=r.top+off;o.n=P.L;o.at=tot;tot+=o.n;o.map=marks;y0=0;return}
  else d=`M${x} ${s}`;
  const base=len;
  if(!nx){const ye=endY(),R=small?14:40*un,xr=w-m/2,L=$$('.co a',o.el).map(e=>e.getBoundingClientRect()),yc=(L[0].top+L.at(-1).bottom)/2-r.top,xe=Math.max(...L.map(q=>q.right))+(small?16:20*un),R2=Math.min(R,(xr-xe)*.6);
   d+=`V${ye-R}Q${x} ${ye} ${x+R} ${ye}H${xr-R}Q${xr} ${ye} ${xr} ${ye+R}V${yc-R2}Q${xr} ${yc} ${xr-R2} ${yc}H${xe}`;const v=ye-R-s,h=xr-x+R*1.246,u=yc-R2-ye-R,z=xr-xe+R2*.623;
   o.map=[[s,0],[ye-R,v],[ye+R,v+h],[yc-R2,v+h+u],[yc,v+h+u+z]];len=v+h+u+z}
  else if(Math.abs(xn-x)<2){d+=`V${H}`;o.map=[[s,base],[H,base+H-s]];len+=H-s;y0=0}
  else{const D=xn-x,sg=Math.sign(D),R=Math.min(Math.abs(D)*.45,small?14:40*un),yb=Math.max(s+R,o.el.classList.contains('sp0')?H*.5:o.cv?H+7*un:H-(small?20:g*1.15));d+=`V${yb-R}Q${x} ${yb} ${x+sg*R} ${yb}H${xn-sg*R}Q${xn} ${yb} ${xn} ${yb+R}`;const v=yb-R-s,h=Math.abs(D)-2*R+R*3.246;o.map=[[s,base],[yb-R,base+v],[yb+R,base+v+h]];len+=v+h;y0=yb+R-H}
  o.p.setAttribute('d',d);o.n=len;o.at=tot;tot+=len});LT=tot;
 // where a title lies: the edge of the picture (cut), the blue line that it comes from (x), and the stretch of the line that pushes it (a to z)
 BT.forEach(b=>{const r=b.el.getBoundingClientRect(),p=$('.pl,.pls .box',b.el).getBoundingClientRect(),x=m/2+(small?1.6:Math.max(3,3.69*un)/2),T=b.e.offsetHeight,Y=p.top+off,S=b.e.style;S.top=p.top-r.top+'px';S.setProperty('--x',x+'px');S.setProperty('--cut',p.left-r.left+'px');S.setProperty('--end',r.right-p.right+'px');b.w=b.i[0].offsetWidth+b.i[0].offsetLeft+4;b.a=lenAt(Y+T*.25);b.z=Math.max(b.a+1,lenAt(Y+T*.25+innerHeight*.4));b.q=-1});drawLine(0,true)}
const lenAt=y=>{let v=0;for(const o of ln){if(!o.n)continue;const t=y-o.top,q=o.map;if(t<q[0][0])break;v=o.at+q[0][1];for(let i=1;i<q.length;i++)if(t>q[i-1][0])v=o.at+mix(q[i-1][1],q[i][1],cl((t-q[i-1][0])/(q[i][0]-q[i-1][0]||1)))}return v};
function drawLine(dt,all){const first=!still&&performance.now()-born<(small?2280:2100)&&scrollY<40,to=first?0:lenAt(scrollY+innerHeight*(scrollY>maxY-4?1.2:.74));if(still||Math.abs(to-LS)>innerHeight*9)LS=to;else LS+=(to-LS)*Math.min(1,dt*5.5);
 for(const o of ln){if(!o.n)continue;const a=cl(LS-o.at,0,o.n);if(all||a!==o.a){const act=a>0&&a<o.n;if(act!==o.act){o.act=act;o.p.parentNode.classList.toggle('act',act)}o.a=a;if(o.ct)continue;o.p.style.strokeDasharray=a>=o.n?'none':`${a} ${o.n+60}`;o.p.style.visibility=a>0?'':'hidden'}}
 for(const b of BT){const q=still?1:cl((LS-b.a)/(b.z-b.a));if(q===b.q)continue;b.q=q;const d=(1-q)**2.2*b.w;b.e.style.visibility=q>0?'':'hidden';b.i.forEach(i=>i.style.transform=d?`translate3d(${-d}px,0,0)`:'');b.s.style.opacity=q}}

/* ---------- mood: sheets of grey and black fade in behind a stretch of the page; nothing else changes colour ---------- */
const root=document.documentElement,foot=$('footer');
function Air(el){const g=$('.air.g',el),k=$('.air.k',el);let s=0,tm=0;const o={el,get s(){return s},set(n){if(n===s)return;const full=+getComputedStyle(k).opacity>.97;clearTimeout(tm);
  if(n===2)tm=setTimeout(()=>put(g,0),3200);else if(s===2&&full)put(g,n);else g.style.opacity=n;k.style.opacity=n===2?1:0;s=n;el.dataset.t=['','g','k'][n]}};return o}
const m1=$('#m1'),m2=$('#m2'),deep=$('.deep');air1=Air(m1);air2=Air(m2);air1.set([0,0,0,2,2,1][tt.i]);let raining=0,fs='',mvd=0;
const nt=$('#eve .nt');let ntk=-1;
function setMood(dt){// while the storm covers the view, the light behind it is already turning to evening
 if(eve.i===2&&eve.at>=0&&W-eve.at>3.4)EV.go=0;
 const y=scrollY,h=innerHeight,b=y+h-46,inn=(e,p,d=0)=>{const q=at_(e),f=Math.min(h*.32,340)*.5;return p>q.t+(d?-f:f)&&p<q.t+q.h-(e===m2?f:f)},s=inn(deep,b,1)?2:inn(m2,b)?air2.s:inn(m1,b)?air1.s:0,k=['','g','k'][s];
 if(k!==fs){fs=k;foot.classList.toggle('quick',performance.now()-mvd<500);foot.dataset.t=k}
 const a=inn(deep,y+h*.85,1)||air2.s===1&&seen(m2,h,.3)||air1.s===1&&seen(m1,h,.3)||gateRain()||RP.some(p=>!p.dry&&p.r.length&&seen(p.e,h,.02))?1:0;raining+=cl(a-raining,-dt/1.1,dt/.5)}

/* ---------- full screen drawings ---------- */
const lbx=$('#lb'),lbi=$('.in',lbx);let lbo=null;
function openBox(b,from){const ph=b.cloneNode(false);b.replaceWith(ph);const a=b.style.aspectRatio.split('/').map(parseFloat);b.style.setProperty('--ar',a[0]/(a[1]||1));lbi.append(b);lbo={b,ph,from};lbx.hidden=false;lbx.classList.remove('big');root.style.overflow='hidden';dirty=true;moveV();$('#lb>button').focus()}
function closeBox(){if(!lbo)return;lbo.ph.replaceWith(lbo.b);lbx.hidden=true;root.style.overflow='';lbo.from.focus({preventScroll:true});lbo=null;dirty=true;ZM.forEach(o=>setZ(o,true));moveV()}
$$('.zb').forEach(z=>z.onclick=()=>lbo||openBox(z.parentNode,z));
$('#lb>button').onclick=e=>{e.stopPropagation();closeBox()};addEventListener('keydown',e=>e.key==='Escape'&&closeBox());
lbi.onclick=e=>{const r=lbo.b.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height,big=lbx.classList.toggle('big');if(big){const q=lbo.b.getBoundingClientRect();lbx.scrollTo(q.left+lbx.scrollLeft+u*q.width-innerWidth/2,q.top+lbx.scrollTop+v*q.height-innerHeight/2)}moveV()};

/* ---------- everything is fetched ahead of the reader, nearest first, so that no picture is seen arriving ---------- */
const heard=e=>new Promise(r=>{if(e.complete&&e.naturalWidth)return r();e.addEventListener('load',r,{once:true});e.addEventListener('error',r,{once:true})}),url_=e=>(e.style.backgroundImage.match(/url\("?([^")]+)/)||[])[1];
const toGet=[...$$('main img[loading]').map(e=>({e,go(){e.loading='eager';return heard(e)}})),...$$('main [style*="background-image"]').map(e=>({e,go(){const m=new Image();m.src=url_(e);return heard(m)}})),
 ...hosts.map(p=>({e:p.el,go:()=>Promise.all(Object.values(SCENES[p.el.dataset.s].tex).map(f=>file(f).catch(()=>{})))})),{e:$('#time'),go:()=>TT.forEach((_,i)=>fget(i))},...(VTD.can?VL.filter(l=>!l.o).map(l=>({e:l.e,go:()=>VTD.fetch(l.d)})):[])],warm=$$('main img[loading]').map(e=>({e,on:false}));let flying=0;
const away=(e,h)=>{const q=at_(e),y=scrollY;return q.t>y+h?q.t-y-h:q.t+q.h<y?(y-q.t-q.h)*2.5:0};
// first what lies within ten screens; then the opening screens of every project, where the links at the foot lead
const doors=['#p1','#p2','#p3','#p4','#work'].map(s=>$(s)),door=(e,h)=>{const t=at_(e).t;let m=1e9;for(const o of doors){const v=t-at_(o).t;if(v>-h*.1&&v<h*2.4)m=Math.min(m,v)}return m<1e9?h*10+m:m};
function fetchAhead(){const h=innerHeight;while(flying<4&&toGet.length){let b=0,d=1e9;toGet.forEach((q,i)=>{let v=away(q.e,h);if(v>h*10)v=door(q.e,h);if(v<d){d=v;b=i}});if(d>=1e9)break;const[q]=toGet.splice(b,1);flying++;Promise.resolve(q.go()).then(()=>{flying--;fetchAhead()})}
 // the next screen and a half is unpacked too, ready to be painted
 for(const q of warm){const v=away(q.e,h);if(!q.on&&v<h*1.6&&q.e.complete&&q.e.naturalWidth){q.on=true;q.e.decode&&q.e.decode().then(()=>q.e.decoding='sync',()=>{})}else if(q.on&&v>h*5){q.on=false;q.e.decoding='async'}}}

/* ---------- running foot and clock ---------- */
/* ---------- Two Lines: what is added to the photos. The blue lines are drawn by the scroll, the plants and the cat are laid on like cut paper, the butterfly and the frog cross from left to right, picture by picture (eight a second) ---------- */
const CG=$$('.clg').map(e=>({e,box:e.parentNode,im:$('img',e.parentNode),k:$('.ik',e),p:0,q:-1,t:0,f:-1,cut:$$('.kcut',e).map(c=>({c,y:+c.dataset.y,ink:'ink'in c.dataset,on:null})),b:$('.kbf',e),g:$('.kfr',e),v:vis(e.parentNode,'0px')}));
// the butterfly: [second, x, y] of the picture; it rests on the trunk, then flies over the reader's head. The frog: its jumps, and a long rest where the gravel begins
const BFP=[[0,-.05,.27],[.8,.0,.36],[1.5,.045,.33],[2.3,.0981,.4388],[6.6,.0981,.4388],[7.3,.155,.37],[8,.215,.36],[8.9,.29,.25],[9.8,.37,.11],[10.7,.46,.045],[11.6,.55,.05],[12.5,.64,.12],[13.4,.73,.07],[14.3,.83,.15],[15.2,.94,.09],[16,1.05,.16]],BFL=21,
 FRP=[[-.05,.95],[.03,.93],[.11,.915],[.19,.90],[.27,.885],[.3483,.8744],[.43,.895],[.515,.91],[.6,.905],[.685,.90],[.77,.91],[.855,.93],[.94,.945],[1.05,.96]];
const cg3=(a,b,c,d,f)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);
const pose=(e,n)=>{if(e.n!==n){e.n=n;e.firstChild.style.transform=`translateX(${-n*100/3}%)`}};
function butterfly(o,t){const P=BFP;t%=BFL;let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const f=cl((t-P[i][0])/(P[i+1][0]-P[i][0])),g=n=>P[Math.max(0,Math.min(P.length-1,n))],rest=i===3,at=k=>rest?P[3][k]:cg3(g(i-1)[k],g(i)[k],g(i+1)[k],g(i+2)[k],f),n=Math.round(t*8),up=rest?0:[-.008,0,.008,0][n%4],tip=rest?0:[-4,2,5,-1,3][n%5];
 pose(o.b,rest?+(n%16===7||n%16===9||n%16===8):[0,1,2,1][n%4]);o.b.style.transform=`translate(${(at(1)*o.W).toFixed(1)}px,${((at(2)+up)*o.H).toFixed(1)}px) translate(-50%,-36.6%) rotate(${tip}deg) scale(${small?1.5:1})`;o.b.style.visibility=t>16?'hidden':'visible'}
// a jump is four pictures: two pushing off, one reaching out, one landed; then it gathers its legs
function frog(o,t){const J=.5,R=.625,L=3.5,n=FRP.length-1,all=n*(J+R)+L+4;t%=all;let i=0,k=0,s=2;for(;i<n;i++){const r=i===5?L:R;if(t<r){s=t<(i===5?L-.25:.25)?2:0;break}t-=r;if(t<J){k=t/J+.25;s=k<.6?1:2;break}t-=J}
 const a=FRP[i],b=FRP[Math.min(n,i+1)],X=mix(a[0],b[0],k),Y=mix(a[1],b[1],k)-.085*4*k*(1-k);
 pose(o.g,s);o.g.style.transform=`translate(${(X*o.W).toFixed(1)}px,${(Y*o.H).toFixed(1)}px) translate(-69.6%,-39.9%) scale(${small?1.5:1})`;o.g.style.visibility=i>=n?'hidden':'visible'}
function collage(dt){for(const o of CG){const big=!!lbo&&lbo.b===o.box;if(!o.ok){if(o.im.complete&&o.im.naturalWidth&&!o.wt){o.wt=1;const f=()=>{o.ok=1;o.e.style.visibility='visible'};o.im.decode().then(f,f)}continue}if(!o.v.on&&!big){if(!o.off){o.off=1;o.t=0;o.f=-1}continue}o.off=0;
  const r=o.box.getBoundingClientRect(),h=innerHeight;o.W=r.width;o.H=r.height;const Y=+o.e.dataset.y*r.height+r.top,to=still||big?1:ss(0,1,(h*.86-Y)/(h*.42));o.p=Math.abs(to-o.p)<.001?to:o.p+(to-o.p)*Math.min(1,dt*9);
  if(o.p!==o.q){o.q=o.p;o.k.style.strokeDashoffset=1-o.p;o.k.style.visibility=o.p>.002?'visible':'hidden'}
  for(const c of o.cut){const y=r.top+c.y*r.height,on=still||big||(c.ink?o.p>.97||c.on&&o.p>.6:y<h*(c.on?1.02:.8));c.c.classList.toggle('know',still||big);if(on!==c.on){c.on=on;c.c.classList.toggle('on',on)}}
  if(!o.b)continue;
  if(still){o.f=-1;butterfly(o,2.5);frog(o,5*1.125+1)}else{if(r.top<h*.7)o.t+=dt;const f=Math.floor(o.t*8);if(f!==o.f||o.w0!==o.W){o.f=f;o.w0=o.W;butterfly(o,f/8);frog(o,f/8)}}}}
const secs=$$('[data-f]'),fol=$('#folio'),nav=$$('nav a');let sy0=-1;
const layout=()=>{small=matchMedia('(max-width:820px),(max-aspect-ratio:1/1)').matches;sy0=-1;hgc.forEach(o=>o.w=0);hga=-1;spots.clear();maxY=root.scrollHeight-innerHeight;$$('.spr>.tx,.wh2>.tx').forEach(e=>e.style.setProperty('--st',Math.min(24-(e.parentNode.matches('.open')?parseFloat(getComputedStyle(e).paddingTop):0),innerHeight-58-e.offsetHeight)+'px'));ZM.forEach(o=>{const k=[o.vw.clientWidth,o.vw.clientHeight,small,devicePixelRatio].join();if(k!==o.lk){o.lk=k;setZ(o,true)}});hosts.forEach(p=>stillFit(p.el));layLine();moveV();dirty=true};let dirty=true,cur=secs[0],rd=0,fc=0,lastS=-1e4,slow=16,Ps=-1,hidden=false;addEventListener('resize',layout);{let w=0,h=0;const m=$('main');new ResizeObserver(()=>{if(m.offsetWidth!==w||m.offsetHeight!==h){w=m.offsetWidth;h=m.offsetHeight;layout()}}).observe(m)}document.fonts&&document.fonts.ready.then(layout);layout();
function onScroll(){const y=scrollY+innerHeight*.5;let c=secs[0];for(const s of secs)if(at_(s).t<y)c=s;const f=String(c===fold&&gT?17:c===turn&&at_(ct).t<y?2:c.dataset.f);if(c!==cur||f!==fol.textContent){cur=c;fol.textContent=f;nav.forEach(a=>{const on=a.dataset.n&&a.dataset.n===c.dataset.n;if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');if(on||!c.dataset.n&&a===nav[1]){const p=a.parentNode;if(p.scrollWidth>p.clientWidth+1)p.scrollTo({left:a.offsetLeft-p.offsetLeft-(p.clientWidth-a.offsetWidth)/2,behavior:still?'auto':'smooth'})}})}}
function foldP(){const q=at_(fold);return cl((scrollY-q.t)/(q.h-innerHeight))};
// a near page is scrolled to; a far one is simply opened
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();const y=t===turn?0:t.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(t).scrollMarginTop)||0);scrollTo({top:y,behavior:still||Math.abs(y-scrollY)>innerHeight*2.5?'instant':'smooth'});history.replaceState(null,'',a.getAttribute('href'));LS=lenAt(y)}));
// of the two pictures of the evening page only the one that is seen is painted; both are while one fades into the other
let stS=-1,stT=-99;const under_=o=>{const s=eve.i===2;if(s!==stS){stS=s;stT=W}return W-stT>5&&(o===EV.o&&s||o.name==='st'&&!s)};
let vy=0,fly=false;
function frame(dt){fc++;const now=performance.now(),mv=scrollY!==sy0;{const q=rd||dt;vy+=((mv&&sy0>=0?Math.min(9e3,Math.abs(scrollY-sy0)/q):0)-vy)*Math.min(1,q*9);const f=vy>(fly?1100:1700);if(f!==fly){fly=f;root.classList.toggle('fly',f)}}if(!paused)W+=rd||dt;if(mv){if(sy0>=0)lastS=mvd=now;sy0=scrollY;onScroll()}const busy=now-lastS<140,rest=now-lastS>220;
 // while the page flies past, moving it is the only job; when it moves at reading speed the drawings carry on at half their rate
 window.BUSY=busy&&!(vF.on&&sec&&!sec.ready);slow+=((rd||dt)*1000-slow)*.05;window.SLOW=slow;const ev=slow>34?3:slow>22?2:1,beat=fc%ev===0;acc+=dt;drawLine(dt);mouse.a+=((still?0:1)-mouse.a)*Math.min(1,dt*2);
 if(vTurn.on&&(dirty||now-born<3200||!busy&&fc%2===0))drawTurn();if(vCt.on&&(small?fc%2===0:!busy||fc%2===0))drawCt();if(vE.on&&(dirty||fc%2===0&&(mv||!still)))drawBack();
 if(vF.on){const P=foldP();if(Ps<0||still)Ps=P;const go=Math.abs(P-Ps)>.0002;Ps=go?Ps+(P-Ps)*Math.min(1,dt*11):P;if(go||dirty||sec&&(sec.fresh||sec.moved)||ga.t<1||gw!==gT||(!busy&&!still&&beat))drawFold(Ps,dt)}else{gon.on=false;Ps=-1}
 for(const o of ZM)if(o.v.on)stepZ(o,dt);if(!bz.v.on)bt=1;
  if(hgv.on){if(!still&&!paused)hgt+=rd||dt;if(dirty||!busy||!fly&&fc%2===0)drawHinge(dirty)}else hgt=0;
 [tt,gate,eve,road].forEach(c=>c.tick());if(rv.on)drawRoad(rd||dt);if(fl)drawFlaps(rd||dt);collage(rd||dt);setMood(rd||dt);pageRain(raining);const r1=air1.s===1&&!still;if(tt.v.on&&!busy&&(r1||rainBox.w>.01)){rainBox.w=cl((rainBox.w||0)+(r1?dt:-dt)/1.6);drawRain(rainBox,rainBox.w,{c:['#26324a','#fff','#1a1a1a'],rings:true,only:true})}
 EV.k+=cl(EV.go-EV.k,-(rd||dt)/2.4,(rd||dt)/2.4);if(still)EV.k=EV.go;if(EV.o)EV.o.manual=EV.k;if(EV.k!==ntk){ntk=EV.k;nt.style.opacity=ntk}rd=0;
 if(!fly){if(!still)for(const o of plates)if(o.visible&&o.ready&&!under_(o))o.step(acc);acc=0}else if(acc>.1)acc=.1;
 if(fc%12===0)fetchAhead();if(fc%4===2||newV)tendV();if(PZ.length)pinF();if(fc%6===0&&(rest||slow<20&&fc%12===0))tend();if(fc%6===3&&(rest||slow<20))tendB();if(rest&&fc%6===0){if(sec&&sec.back){sec=null;secT=false;fkey='';fqk='';fqz=0}if(!sec&&!secT&&now-born>1500&&(secN.on||now-born>6000)){secT=true;try{sec=sectionView($('canvas',secp),small);if(sec&&!VTD.can)sec.plain();newV=true;gate_()}catch(x){console.error(x)}}}dirty=false}
let acc=0,secT=false,last=performance.now(),raf;function loop(n){rd=Math.min(.6,(n-last)/1000);const dt=Math.min(.05,(n-last)/1000);last=n;if(!still)T+=dt;frame(dt);raf=requestAnimationFrame(loop)}raf=requestAnimationFrame(loop);
const hold=$('#hold'),setStill=(v,by)=>{still=v;paused=!!(v&&by);root.classList.toggle('still',v);hold.setAttribute('aria-pressed',v);hold.textContent=v?'Move again':'Hold still';dirty=true;plates.forEach(o=>{o.on=v?0:1;if(o.ready)o.draw()})};hold.onclick=()=>setStill(!still,true);if(still)setStill(true);
$$('a[href^="mailto:"]').forEach(a=>{const t=a.textContent;let k=0;a.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>{a.textContent='Address copied';clearTimeout(k);k=setTimeout(()=>{a.textContent=t},2200)},()=>{})})});
window.__mag={VL,PZ,moveV,ct:()=>ctPath(0),stop(){cancelAnimationFrame(raf)},step(dt,n=1){for(let i=0;i<n;i++){if(!still)T+=dt;frame(dt)}},plates,hosts,tt,gate,eve,road,get bx(){return bx},get dust(){return bv},air1,air2,get sec(){return sec},get tone(){return[air1.s,air2.s,raining]},line(){LS=lenAt(scrollY+innerHeight*.74);drawLine(0,true)},ln,ZM,open:openBox,close:closeBox,age(s){born=performance.now()-s*1000}};
