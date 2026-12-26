'use strict';
{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SIZES=[9,16,36,64];
let src,want=16,cols,rows,P=[],W=0,H=0,B={},dpr=1,ghost=false,drag=null,conf=[],raf=0,secs=0,over=false,edges,busy=0,note=0;

function sample(){ // nümunə şəkil: dəniz, günbatımı, qala
  const c=document.createElement('canvas');c.width=1000;c.height=900;const x=c.getContext('2d');
  const grad=(y0,y1,...s)=>{const q=x.createLinearGradient(0,y0,0,y1);s.forEach((k,i)=>q.addColorStop(i/(s.length-1),k));return q};
  const poly=(f,...p)=>{x.fillStyle=f;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
  const disc=(f,a,b,r)=>{x.fillStyle=f;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
  x.fillStyle=grad(0,560,'#5b3b8c','#e0567a','#ffb35c');x.fillRect(0,0,1000,900);
  disc('#ffd98a55',660,400,170);disc('#ffe9b0',660,400,105);
  x.fillStyle='#fff3';for(const[a,b,w]of[[60,130,220],[130,165,260],[620,110,260],[560,145,190],[800,240,170]]){x.beginPath();x.roundRect(a,b,w,26,13);x.fill()}
  poly('#8a3f78',[0,560],[0,440],[120,380],[230,430],[340,360],[480,470],[600,520],[1000,500],[1000,560]);
  x.fillStyle=grad(540,900,'#f08a6a','#3f7fa8','#12406b');x.fillRect(0,540,1000,360);
  x.fillStyle='#ffe9b0aa';for(let i=0;i<9;i++){const w=210-i*17;x.beginPath();x.roundRect(660-w/2+(i%2?14:-14),560+i*30,w,9,5);x.fill()}
  poly('#fff',[800,600],[800,430],[900,600]);poly('#ffd0c0',[788,600],[788,460],[720,600]);poly('#a8263c',[700,615],[920,615],[880,665],[740,665]);
  poly('#fff',[520,640],[520,560],[566,640]);poly('#2b3f6b',[480,648],[580,648],[562,672],[498,672]);
  poly('#4a2a3f',[0,900],[0,690],[200,650],[420,700],[560,820],[620,900]);
  x.fillStyle='#d99a5b';x.beginPath();x.roundRect(120,250,190,450,14);x.fill();x.fillStyle='#b06f42';x.fillRect(240,262,70,430);
  x.fillStyle='#8c5233';for(let y=290;y<690;y+=34)x.fillRect(120,y,190,7);
  for(let i=0;i<4;i++){x.fillStyle=i>2?'#b06f42':'#d99a5b';x.fillRect(120+i*51,222,36,40)}
  for(const[a,b]of[[165,340],[165,450],[165,560]]){x.fillStyle='#3a1c2c';x.beginPath();x.roundRect(a,b,30,52,15);x.fill()}
  for(const[a,b,r,f]of[[60,760,70,'#2f6b4f'],[400,790,64,'#3f8560'],[330,830,56,'#2f6b4f'],[490,860,48,'#3f8560']])disc(f,a,b,r);
  for(let i=0;i<16;i++)disc(['#ff6f91','#ffd166','#fff'][i%3],30+i*34,800+(i*53)%80,9);
  x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';for(const[a,b]of[[420,210],[490,260],[380,290]]){x.beginPath();x.arc(a-16,b,18,3.5,6);x.arc(a+18,b,18,3.4,5.9);x.stroke()}
  return c;
}
// ---------- Oğru pişik ----------
const cat={s:'sleep',x:0,y:0,t:0,p:null,to:null,then:'',dir:1,pets:0,love:false,rub:0};
let S=100,last=performance.now(),prev=0,hearts=[],eye=[0,0];
const FUR='#ffa94f',DARK='#d9762a',PALE='#fff1dc',LINE='#4a2412';
const homeSpot=()=>[B.x+B.w*.76,B.y-3],mid=p=>{const[a,b]=pos(p);return[a+B.pw/2,b+B.ph/2]};
const act=()=>last=performance.now(),loose=()=>P.filter(p=>!p.ok);
function mood(s){cat.s=s;cat.t=performance.now()}
function go(x,y,then){cat.to=[Math.max(S*.5,Math.min(W-S*.5,x)),Math.max(S,Math.min(H-4,y))];cat.then=then;cat.dir=x<cat.x?-1:1;mood('walk')}
function goHome(then='sleep'){go(...homeSpot(),then)}
function resetCat(){if(cat.p)cat.p.held=false;cat.p=null;cat.love=false;cat.pets=0;hearts=[];[cat.x,cat.y]=homeSpot();mood('sleep');act()}
function relayCat(){if(cat.s==='guard'){const[x,y]=mid(cat.p);cat.x=x;cat.y=y+S*.3}else if(cat.s==='walk'&&!cat.p?.held&&cat.then!=='guard'){cat.p=null;[cat.x,cat.y]=homeSpot();mood('sleep')}else{[cat.x,cat.y]=homeSpot();if(cat.s==='walk')mood(cat.p?.held?'hold':'sleep')}}
function heart(n=1){for(let i=0;i<n;i++)hearts.push({x:cat.x+(Math.random()-.5)*S*.6,y:cat.y-S*.8,t:performance.now()+i*90,r:7+Math.random()*7})}
function toTray(p,from){p.ok=false;p.held=false;const t=B.t;p.u=(t.x+B.m/2+Math.random()*Math.max(0,t.w-B.pw-B.m))/W;p.v=(t.y+B.m/2+Math.random()*Math.max(0,t.h-B.ph-B.m))/H;fly(p,from,520);stat()}
function live(now){
  const dt=Math.min(50,now-(prev||now));prev=now;const idle=now-last,age=now-cat.t;
  if(now<busy){last=now;return}
  if(cat.s==='sleep'||cat.s==='watch'){
    if(over){mood('happy');heart(5);return}
    const L=loose();
    if(L.length===1&&!cat.love&&L[0]!==drag?.p){const p=cat.p=L[0],[x,y]=mid(p);return go(x,y+S*.3,'guard')}
    if(cat.love||drag)return;
    if(cat.s==='sleep'&&idle>5000)mood('watch');
    else if(cat.s==='watch'){
      if(idle<1000)return mood('sleep');
      if(idle>7800){const D=P.filter(p=>p.ok),bat=D.length>1&&Math.random()<.35,A=bat?D:L,p=cat.p=A[Math.random()*A.length|0];if(!p)return;const[x,y]=mid(p);go(x,y+S*.3,bat?'bat':'grab')}}
  }else if(cat.s==='walk'){
    const p=cat.p;if(p&&!p.held&&(p===drag?.p||p.ok!==(cat.then==='bat'))&&cat.then!=='sleep'){cat.p=null;return goHome()}
    const dx=cat.to[0]-cat.x,dy=cat.to[1]-cat.y,d=Math.hypot(dx,dy),v=Math.max(230,W*.4)*dt/1000;
    if(d>v&&!calm){cat.x+=dx/d*v;cat.y+=dy/d*v;return}
    [cat.x,cat.y]=cat.to;
    if(cat.then==='grab'){p.held=true;goHome('hold');say('Pişik parçanı oğurladı! Üstünə bas, qaytarsın.',6000)}
    else{mood(cat.then);if(cat.s==='guard'){cat.pets=0;say('Son parçanın üstündə oturdu. Tumarla, bəlkə qalxar.',9000)}if(cat.s==='sleep'){cat.p=null;last=now}}
  }else if(cat.s==='bat'&&age>650){const p=cat.p;cat.p=null;if(p?.ok){toTray(p,home(p));say('Yığdığını dağıtdı!')}goHome()}
  else if(cat.s==='sulk'&&age>4200){last=now;mood('sleep')}
  else if(cat.s==='purr'&&age>1300){cat.p=null;goHome()}
  else if(cat.s==='happy'&&!over)mood('sleep');
}
const onCat=(x,y)=>Math.hypot((x-cat.x)/(S*.52),(y-cat.y+S*.42)/(S*.55))<1;
function touchCat(){
  if(cat.p?.held){const p=cat.p;cat.p=null;toTray(p,[cat.x-B.pw/2,cat.y-S*.4-B.ph/2]);say('Qaytardı, amma küsdü.');if(cat.s==='walk')goHome('sulk');else mood('sulk')}
  else if(cat.s==='guard'){heart(2);if(++cat.pets>=4){cat.love=true;heart(6);mood('purr');say('Razı qaldı. Son parça sənindir!')}else say(['Hmm...','Bir az da...','Az qalıb...'][cat.pets-1])}
  else if(cat.s==='walk'&&cat.then!=='sleep'&&cat.then!=='sulk'){cat.p=null;goHome();say('Tutuldu!')}
  else if(cat.s==='sulk')say('Hələ küsülüdür.');
  else heart(2);
}
// Rəsm: 100 vahidlik ölçü, sıfır nöqtə ayaqların ortası
const E=(x,y,a,b,f,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const Q=(w,c,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.stroke()};
const T=(f,...p)=>{g.fillStyle=g.strokeStyle=f;g.lineWidth=4;g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();g.stroke()};
function face(x,y,e){
  g.save();g.translate(x,y);
  T(FUR,-26,-8,-23,-32,-6,-19);T(FUR,26,-8,23,-32,6,-19);T('#ff9d9d',-21,-14,-20,-25,-11,-18);T('#ff9d9d',21,-14,20,-25,11,-18);
  E(0,0,29,23,FUR);for(const k of[-8,0,8])Q(4,DARK,k,-21,k*.9,-16,k*.8,-12);
  Q(3.5,DARK,-28,1,-24,1,-20,3);Q(3.5,DARK,28,1,24,1,20,3);E(-6,9,9,7,PALE);E(6,9,9,7,PALE);
  if(e==='shut'){Q(2.6,LINE,-17,-1,-12,4,-7,-1);Q(2.6,LINE,7,-1,12,4,17,-1)}
  else if(e==='joy'){Q(3,LINE,-18,2,-12,-7,-6,2);Q(3,LINE,6,2,12,-7,18,2)}
  else{E(-12,-1,7.5,8,'#fffbe0');E(12,-1,7.5,8,'#fffbe0');E(-12+eye[0]*3,-1+eye[1]*3,4,6,'#1d1410');E(12+eye[0]*3,-1+eye[1]*3,4,6,'#1d1410');E(-13.5+eye[0]*3,-4,1.5,1.5,'#fff');E(10.5+eye[0]*3,-4,1.5,1.5,'#fff');
    if(e==='sly'){Q(5,DARK,-20,-9,-12,-7,-5,-5);Q(5,DARK,20,-9,12,-7,5,-5)}}
  T('#e0566a',-2,5,2,5,0,7);Q(2,LINE,-6,11,-3,14,0,9,3,14,6,11);
  for(const s of[-1,1]){Q(1.3,'#fff',s*16,8,s*26,6,s*36,4);Q(1.3,'#fff',s*16,11,s*26,12,s*35,14)}
  g.restore();
}
function drawCat(now){
  const w=calm?0:now/1000,s=cat.s,k=S/100;
  g.save();g.translate(cat.x,cat.y);g.scale(k,k);
  if(s==='sleep'||s==='watch'){
    const b=Math.sin(w*2)*1.2,sw=Math.sin(w*1.5)*7;
    Q(10,DARK,38,-10,56,-4,50+sw*.3,14,46,26,50+sw,32);
    E(8,-17-b/2,40,18+b,FUR);for(const q of[12,24,36])Q(5,DARK,q,-34+(q-12)*.25-b,q+3,-27,q+1,-20);
    E(-34,-4,10,5,PALE);E(-14,-4,10,5,PALE);face(-24,s==='watch'?-34:-21,s==='watch'?'sly':'shut');
    if(s==='sleep'){g.fillStyle='#fff';for(let i=0;i<3;i++){const q=(w*.45+i/3)%1;g.globalAlpha=1-q;g.font=`900 ${9+q*11}px Nunito,sans-serif`;g.fillText('z',6+q*24,-42-q*26)}g.globalAlpha=1}
  }else if(s==='walk'){
    g.scale(cat.dir,1);const f=w*16;E(0,0,42,5,'#0003');
    for(const[x,o,c]of[[-24,0,DARK],[20,2,DARK],[-16,3.1,FUR],[28,5.1,FUR]])Q(9,c,x,-18,x,-10,x+Math.sin(f+o)*9,-4-Math.max(0,Math.cos(f+o))*5);
    Q(9,DARK,-32,-30,-52,-34,-48+Math.sin(w*8)*4,-60);const b=Math.abs(Math.sin(f))*2;
    E(0,-26-b,37,16,FUR);for(const q of[-20,-8,4])Q(5,DARK,q,-41-b,q+2,-34-b,q,-28-b);
    face(34,-44-b,cat.p?.held?'joy':'sly');mouthPiece(46,-24-b,k);
  }else if(s==='sulk'){
    Q(10,DARK,16,-6,44,-4,46+Math.sin(w*9)*8,-22);T(FUR,-22,-66,-20,-90,-4,-77);T(FUR,22,-66,20,-90,4,-77);
    E(0,-26,29,28,FUR);E(0,-60,27,22,FUR);for(const q of[-76,-66,-46,-35,-24])Q(5,DARK,-10,q,0,q+4,10,q);
  }else{
    const pat=s==='bat'?Math.sin((now-cat.t)/650*Math.PI*3)*22:0,j=s==='happy'||s==='purr'?Math.abs(Math.sin(w*5))*3:0;
    E(0,0,36,5,'#0003');Q(10,DARK,20,-8,46,-6,42+Math.sin(w*3)*6,-32);
    E(0,-24-j/2,28,26,FUR);E(0,-20,16,19,PALE);E(-12,-3,10,6,PALE);if(pat)Q(11,FUR,14,-26,28,-22,32+pat,-4);else E(12,-3,10,6,PALE);
    face(0,-60-j,s==='guard'?(cat.pets>1?'joy':'open'):s==='bat'||s==='hold'?'sly':'joy');mouthPiece(0,-36,k);
  }
  g.restore();
  hearts=hearts.filter(h=>now-h.t<1100);for(const h of hearts){const q=(now-h.t)/1100;if(q<0)continue;g.save();g.translate(h.x,h.y-q*46);g.scale(h.r/10,h.r/10);g.globalAlpha=1-q;g.fillStyle='#ff6f91';g.beginPath();g.moveTo(0,8);g.bezierCurveTo(-16,-4,-7,-14,0,-5);g.bezierCurveTo(7,-14,16,-4,0,8);g.fill();g.restore()}
}
function mouthPiece(x,y,k){const p=cat.p;if(!p?.held)return;const z=Math.min(1,46/Math.max(B.pw,B.ph)*k)/k,a=B.pw+2*B.m,b=B.ph+2*B.m;g.save();g.translate(x,y);g.rotate(.18);g.scale(z,z);g.drawImage(p.up,-a/2,-B.m,a,b);g.restore()}

const rnd=()=>Math.random()<.5?1:-1;
function newEdges(){edges={h:Array.from({length:rows},()=>Array.from({length:cols},rnd)),v:Array.from({length:rows},()=>Array.from({length:cols},rnd))}}
function outline(w,h,s){ // s: yuxarı, sağ, aşağı, sol
  const p=new Path2D(),k=Math.min(w,h),q=[[0,0],[w,0],[w,h],[0,h]];p.moveTo(0,0);
  q.forEach((a,i)=>{const b=q[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),z=s[i];
    if(!z)return p.lineTo(...b);
    const f=(t,y)=>{const d=L/2+(t-.5)*k;const e=t===0?0:t===1?L:d;return[a[0]+dx/L*e+dy/L*y*z*k,a[1]+dy/L*e-dx/L*y*z*k]};
    const c=(...m)=>p.bezierCurveTo(...f(m[0],m[1]),...f(m[2],m[3]),...f(m[4],m[5]));
    c(.2,-.03,.42,-.05,.4,.06);c(.38,.12,.32,.25,.5,.25);c(.68,.25,.62,.12,.6,.06);c(.58,-.05,.8,-.03,1,0)});
  p.closePath();return p;
}
function layout(){
  dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;
  const wide=W>H*1.05,a=src.width/src.height,aw=wide?W*.58-24:W-32,top=(S=Math.max(84,Math.min(130,Math.min(W,H)*.2)))*.74,ah=wide?H-top-34:H*.62-top;
  const bw=Math.min(aw,ah*a),bh=bw/a;
  B={w:bw,h:bh,x:wide?16+(aw-bw)/2:(W-bw)/2,y:wide?top+(H-34-top-bh)/2:top,wide};
  B.t=wide?{x:B.x+bw+14,y:8,w:W-B.x-bw-24,h:H-44}:{x:8,y:B.y+bh+10,w:W-16,h:H-B.y-bh-42};
  B.pw=bw/cols;B.ph=bh/rows;bake();relayCat();wake();
}
function bake(){
  const w=B.pw,h=B.ph,m=Math.min(w,h)*.3+4;B.m=m;
  for(const p of P){
    const{r,c}=p,s=[r?-edges.h[r-1][c]:0,c<cols-1?edges.v[r][c]:0,r<rows-1?edges.h[r][c]:0,c?-edges.v[r][c-1]:0];
    p.path=outline(w,h,s);
    const mk=()=>{const k=document.createElement('canvas');k.width=Math.ceil((w+2*m)*dpr);k.height=Math.ceil((h+2*m)*dpr);const x=k.getContext('2d');x.scale(dpr,dpr);return[k,x]};
    const[k,x]=mk();x.translate(m,m);x.save();x.clip(p.path);x.drawImage(src,-c*w,-r*h,B.w,B.h);
    x.lineWidth=3;x.strokeStyle='#fff6';x.translate(1,1);x.stroke(p.path);x.translate(-2,-2);x.strokeStyle='#0005';x.stroke(p.path);x.restore();
    const[k2,y]=mk();y.shadowColor='#0009';y.shadowBlur=5*dpr;y.shadowOffsetY=2*dpr;y.drawImage(k,0,0,w+2*m,h+2*m);
    p.flat=k;p.up=k2;
  }
}
const home=p=>[B.x+p.c*B.pw,B.y+p.r*B.ph],pos=p=>p.ok?home(p):[p.u*W,p.v*H];
function scatter(list){
  const t=B.t,n=list.length;if(!n)return;
  let k=Math.max(1,Math.min(n,Math.round(Math.sqrt(n*t.w/t.h*B.ph/B.pw)))),l=Math.ceil(n/k);
  const o=[...list].sort(()=>Math.random()-.5);
  o.forEach((p,i)=>{const cw=Math.max(0,t.w-B.pw-B.m),ch=Math.max(0,t.h-B.ph-B.m),j=()=>(Math.random()-.5)*8;
    const x=t.x+B.m/2+(k>1?i%k/(k-1):.5)*cw+j(),y=t.y+B.m/2+(l>1?(i/k|0)/(l-1):.5)*ch+j();
    p.ok=false;p.held=false;p.u=x/W;p.v=y/H});
}
function fly(p,from,d=420,delay=0){if(calm)return;p.a={x:from[0],y:from[1],t0:performance.now()+delay,d}}
function start(placed=0){
  const a=src.width/src.height;cols=Math.max(2,Math.round(Math.sqrt(want*a)));rows=Math.max(2,Math.round(want/cols));
  newEdges();P=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)P.push({r,c,ok:true});
  layout();mix(placed);
}
function mix(placed=0){
  over=false;secs=0;conf=[];$('done').hidden=true;drag=null;
  const keep=new Set([0,1,cols].slice(0,placed)),was=P.map(p=>[p,pos(p)]);
  scatter(P.filter((p,i)=>!keep.has(i)));P.forEach((p,i)=>p.ok=keep.has(i));
  was.forEach(([p,q],i)=>p.ok||fly(p,q,650,450+i*12));
  busy=performance.now()+(calm?0:1100);resetCat();P.sort(()=>Math.random()-.5);stat();say('');wake();
}
function say(t,ms=5000){$('msg').textContent=t;clearTimeout(note);if(t)note=setTimeout(()=>$('msg').textContent='',ms)}
const clock=()=>(secs/60|0)+':'+String(secs%60).padStart(2,'0');
function stat(){$('stat').textContent=P.filter(p=>p.ok).length+'/'+P.length+' · '+clock();$('help').disabled=over}
function lock(p,from){p.ok=true;fly(p,from,180);p.glow=performance.now();try{navigator.vibrate?.(12)}catch{}
  if(P.every(q=>q.ok))win();stat()}
function win(){over=true;$('res').textContent=P.length+' parça, '+clock()+' vaxta';
  if(!calm)for(let i=0;i<120;i++)conf.push({x:B.x+B.w/2,y:B.y+B.h/2,a:Math.random()*7,s:3+Math.random()*9,c:['#ff7a59','#ffe08a','#f3fffd','#ff9fc0'][i%4],r:Math.random()*7,v:0,l:1});
  setTimeout(()=>{if(over){say('');$('done').hidden=false}},calm?0:1100)}
function wake(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(now){
  raf=0;live(now);g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  g.fillStyle=getComputedStyle(document.body).getPropertyValue('color')&&'#0004';g.beginPath();g.roundRect(B.x-7,B.y-6,B.w+14,B.h+12,12);g.fill();
  g.globalAlpha=ghost?.55:.1;g.drawImage(src,B.x,B.y,B.w,B.h);g.globalAlpha=1;
  const put=p=>{let[x,y]=pos(p),mv=false;
    if(p.a){const k=(now-p.a.t0)/p.a.d;if(k>=1)p.a=null;else{const e=k<0?0:1-(1-k)**3;x=p.a.x+(x-p.a.x)*e;y=p.a.y+(y-p.a.y)*e;mv=k>0}}
    const big=p===drag?.p;g.drawImage(p.ok&&!mv?p.flat:p.up,x-B.m-(big?2:0),y-B.m-(big?4:0),B.pw+2*B.m+(big?4:0),B.ph+2*B.m+(big?4:0));
    if(p.glow){const k=(now-p.glow)/500;if(k>1)p.glow=0;else{g.save();g.translate(x,y);g.globalAlpha=(1-k)*.55;g.fillStyle='#fff';g.fill(p.path);g.restore()}}};
  for(const p of P)if(p.ok)put(p);for(const p of P)if(!p.ok&&!p.held)put(p);drawCat(now);
  if(conf.length){conf=conf.filter(c=>c.y<H+20);for(const c of conf){c.v+=.18;c.x+=Math.cos(c.a)*c.s;c.y+=Math.sin(c.a)*c.s+c.v;c.s*=.97;c.r+=.12;g.save();g.translate(c.x,c.y);g.rotate(c.r);g.fillStyle=c.c;g.fillRect(-5,-3,10,6);g.restore()}}
  wake();
}
const at=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
function pick(x,y){
  const L=P.filter(p=>!p.ok&&!p.held);
  for(let i=L.length-1;i>=0;i--){const[a,b]=pos(L[i]);g.setTransform(1,0,0,1,0,0);if(g.isPointInPath(L[i].path,x-a,y-b))return L[i]}
  let best,d=26;for(const p of L){const[a,b]=pos(p),q=Math.hypot(Math.max(a-x,0,x-a-B.pw),Math.max(b-y,0,y-b-B.ph));if(q<d){d=q;best=p}}return best;
}
cv.onpointerdown=e=>{if(over||drag||performance.now()<busy)return;act();const[x,y]=at(e),calmCat=cat.s==='sleep'||cat.s==='watch';let p;
  if(!calmCat&&onCat(x,y)){cat.rub=0;return touchCat()}
  p=pick(x,y);if(!p){if(onCat(x,y))touchCat();return}
 
  const[a,b]=pos(p);p.a=null;P.splice(P.indexOf(p),1);P.push(p);drag={p,dx:x-a,dy:y-b,id:e.pointerId};cv.setPointerCapture(e.pointerId);wake()};
cv.onpointermove=e=>{const[x,y]=at(e),l=Math.hypot(x-cat.x,y-cat.y+S*.6)||1;eye=[(x-cat.x)/l,(y-cat.y+S*.6)/l];
  if(cat.s==='guard'&&onCat(x,y)&&(e.pointerType!=='mouse'||e.buttons)&&(cat.rub+=Math.hypot(e.movementX,e.movementY))>S*1.2){cat.rub=0;touchCat()}
  if(!drag){if(e.pointerType==='mouse')cv.style.cursor=onCat(x,y)?'pointer':pick(x,y)?'grab':'';return}
  if(e.pointerId!==drag.id)return;cv.style.cursor='grabbing';
  drag.p.u=Math.max(-B.pw/2,Math.min(W-B.pw/2,x-drag.dx))/W;drag.p.v=Math.max(-B.ph/2,Math.min(H-B.ph/2,y-drag.dy))/H;wake()};
cv.onpointerup=cv.onpointercancel=e=>{if(!drag||e.pointerId!==drag.id)return;act();const p=drag.p,q=pos(p),h=home(p);drag=null;cv.style.cursor='';
  if(Math.hypot(q[0]-h[0],q[1]-h[1])<Math.max(14,Math.min(B.pw,B.ph)*.33))lock(p,q);wake()};
$('help').onclick=()=>{if(over||performance.now()<busy)return;act();const L=P.filter(p=>!p.ok&&!p.held&&p!==drag?.p);if(!L.length)return say('Parça pişikdədir. Üstünə bas.');if(cat.s==='guard'||(loose().length===1&&!cat.love))return say('Əvvəl pişiyi tumarla.');const p=L[Math.random()*L.length|0],q=pos(p);lock(p,q);fly(p,q,500);wake()};
$('mix').onclick=()=>mix();$('again').onclick=()=>mix();
$('ghost').onclick=()=>{ghost=!ghost;$('ghost').setAttribute('aria-pressed',ghost);wake()};
$('sizes').innerHTML=SIZES.map(n=>`<button id="s${n}" aria-label="${n} parça">${n}</button>`).join('');
const mark=()=>SIZES.forEach(n=>$('s'+n).setAttribute('aria-pressed',n===want));
SIZES.forEach(n=>$('s'+n).onclick=()=>{want=n;mark();start()});
function load(f){
  if(!f)return;const u=URL.createObjectURL(f),i=new Image();
  i.onload=()=>{const a=Math.max(.6,Math.min(1.7,i.width/i.height));let w=i.width,h=i.height;if(w/h>a)w=h*a;else h=w/a;
    const k=Math.min(1,1400/Math.max(w,h)),c=document.createElement('canvas');c.width=w*k;c.height=h*k;
    c.getContext('2d').drawImage(i,(i.width-w)/2,(i.height-h)/2,w,h,0,0,c.width,c.height);URL.revokeObjectURL(u);src=c;start()};
  i.onerror=()=>{URL.revokeObjectURL(u);say('Bu fayl açılmadı. JPG və ya PNG şəkil seç.',7000)};i.src=u;
}
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();load(e.dataTransfer.files[0])});
addEventListener('paste',e=>load([...e.clipboardData.files].find(f=>f.type.startsWith('image/'))));
setInterval(()=>{if(!over&&!document.hidden&&P.length){secs++;stat()}},1000);
src=sample();mark();start(3);
say('Nümunə şəkildir. Yığmağa başla, pişik oyanmasın!',6000);
new ResizeObserver(()=>{if(cv.clientWidth!==W||cv.clientHeight!==H)layout()}).observe($('stage'));
}
