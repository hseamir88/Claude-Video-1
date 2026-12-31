// All visuals, drawn as a pure function of time: window.renderAt(t). Timings come from timeline.js (narration).
(()=>{
const g = document.getElementById('c').getContext('2d');
const INK='#111318', PAPER='#F4F1E8', RED='#FF3B2F', BLUE='#2447FF', LIME='#C8F31D', AMBER='#FFB800', STEEL='#C9CED8';
const TAU=Math.PI*2, cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,p)=>a+(b-a)*p;
const out=x=>1-Math.pow(1-cl(x),3), io=x=>{x=cl(x);return x*x*(3-2*x)}, back=x=>{x=cl(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const P={red:[RED,'#8E1108'],blue:['#3D6BFF','#0B1F8F'],lime:[LIME,'#5C7300'],amber:[AMBER,'#8A5A00'],ghost:['#8b90a0','#3a3e4a']};

function font(s,w=900){g.font=`${w} ${s}px Inter`}
function txt(s,x,y,size,col,{w=900,al='left',ls=0}={}){font(size,w);g.letterSpacing=ls+'px';g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=col;g.fillText(s,x,y);g.letterSpacing='0px'}
function wrap(s,maxW){const L=[];let c='';for(const w of s.split(' ')){const n=c?c+' '+w:w;if(g.measureText(n).width>maxW&&c){L.push(c);c=w}else c=n}L.push(c);return L}
function rr(x,y,w,h,r,f){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}}
function circ(x,y,r,f){g.beginPath();g.arc(x,y,r,0,TAU);if(f){g.fillStyle=f;g.fill()}}
function pushed(fn){g.save();fn();g.restore()}
function line(x1,y1,x2,y2,c,w=6,dash=[]){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.lineCap='round';g.stroke();g.setLineDash([])}

// ---- generic top, from above ----
function bladeShape(r,n){g.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU,s=TAU/n;
  g.lineTo(Math.cos(a)*r*.74,Math.sin(a)*r*.74);
  g.quadraticCurveTo(Math.cos(a+s*.25)*r*1.08,Math.sin(a+s*.25)*r*1.08,Math.cos(a+s*.62)*r,Math.sin(a+s*.62)*r);
  g.lineTo(Math.cos(a+s*.72)*r*.78,Math.sin(a+s*.72)*r*.78);}g.closePath()}
function top(x,y,r,ang,pal,n=3,blur=0,alpha=1){pushed(()=>{g.globalAlpha*=alpha;g.translate(x,y);
  pushed(()=>{g.globalAlpha*=.3;circ(r*.1,r*.16,r*1.02,'#000')});
  if(blur){pushed(()=>{g.globalAlpha*=.4;circ(0,0,r*.99,pal[0])});for(let i=4;i>0;i--)pushed(()=>{g.globalAlpha*=.16;g.rotate(ang-i*.16);bladeShape(r,n);g.fillStyle=STEEL;g.fill()})}
  g.rotate(ang);bladeShape(r,n);g.fillStyle=STEEL;g.fill();g.lineWidth=r*.035;g.strokeStyle=INK;g.stroke();
  bladeShape(r*.8,n);g.fillStyle=pal[0];g.fill();g.stroke();
  circ(0,0,r*.46,pal[1]);g.stroke();
  for(let i=0;i<n;i++){g.save();g.rotate(i/n*TAU);g.beginPath();g.moveTo(r*.14,-r*.08);g.lineTo(r*.42,-r*.02);g.lineTo(r*.14,r*.1);g.closePath();g.fillStyle=pal[0];g.fill();g.restore()}
  circ(0,0,r*.13,PAPER);
})}
function trail(fn,t,len,col,w){const N=44;for(let i=N;i>0;i--){const a=fn(t-i/N*len),b=fn(t-(i-1)/N*len);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.globalAlpha=(1-i/N)*.8;g.strokeStyle=col;g.lineWidth=w*(1-i/N*.8);g.lineCap='butt';g.stroke()}g.globalAlpha=1}
function spark(x,y,p,col,s=1){if(p<=0||p>=1)return;pushed(()=>{g.translate(x,y);g.globalAlpha=1-p;for(let i=0;i<14;i++){const a=i/14*TAU+((i*37)%10)*.06,l=(90+((i*53)%80))*s,o=out(p);g.beginPath();g.moveTo(Math.cos(a)*l*o*.55,Math.sin(a)*l*o*.55);g.lineTo(Math.cos(a)*l*o,Math.sin(a)*l*o);g.strokeStyle=i%2?col:PAPER;g.lineWidth=9*s*(1-p);g.lineCap='round';g.stroke()}})}

// ---- arena from above. R = bowl radius. Pockets at the bottom: side / XTREME / side ----
const XR=.8;
function arena(cx,cy,R,o={}){pushed(()=>{g.translate(cx,cy);
  rr(-R*1.2,-R*1.14,R*2.4,R*2.5,R*.2,o.shell||'#262A35');
  // pockets
  const pk=[[-.86,.56],[-.27,.54],[.32,.54]];
  pk.forEach(([x,w],i)=>{const on=o.pocket===i;rr(R*x,R*.8,R*w,R*.44,R*.07,on?(i==1?RED:AMBER):'#0A0B0F')});
  circ(0,0,R,o.floor||'#E9E6DC');
  g.lineWidth=R*.05;g.strokeStyle='#0A0B0F';g.beginPath();g.arc(0,0,R,Math.PI*.74,Math.PI*2.26);g.stroke();
  for(const r of [.58,.34])  {g.beginPath();g.arc(0,0,R*r,0,TAU);g.lineWidth=2;g.strokeStyle='rgba(17,19,24,.14)';g.stroke()}
  // X-Line
  const h=o.xline||0;g.beginPath();g.arc(0,0,R*XR,0,TAU);g.lineWidth=R*(.045+.03*h);g.strokeStyle=h?RED:'#9AA0AE';g.stroke();
  // rail teeth
  const k=o.rail||0;g.strokeStyle=k?RED:'#4A5060';g.lineWidth=R*.03;for(let i=0;i<54;i++){const a=Math.PI*.8+i/53*Math.PI*1.4;g.beginPath();g.moveTo(Math.cos(a)*R*.87,Math.sin(a)*R*.87);g.lineTo(Math.cos(a)*R*.935,Math.sin(a)*R*.935);g.stroke()}
  if(o.labels){pk.forEach(([x,w],i)=>txt(i==1?'XTREME':'OVER',R*(x+w/2),R*1.16,R*.085,o.pocket===i?(i==1?PAPER:INK):'#8b90a0',{al:'center',w:800}))}
})}
// movement paths (unit bowl coordinates)
const path={
  stamina:t=>[.05*Math.cos(t*3),.05*Math.sin(t*3)],
  attack:t=>{const a=t*2.1,r=.74*Math.abs(Math.cos(a*2.5))+.04;return[r*Math.cos(a),r*Math.sin(a)]},
  dash:t=>[XR*Math.cos(t*5.2),XR*Math.sin(t*5.2)],
  defense:t=>[.1*Math.cos(t*1.3),.1*Math.sin(t*1.3)],
  balance:t=>{const r=.36+.2*Math.sin(t*1.7);return[r*Math.cos(t*2.4),r*Math.sin(t*2.4)]}};
const at=(f,cx,cy,R)=>t=>{const p=f(t);return[cx+p[0]*R,cy+p[1]*R]};

// ---- top, side view: exploded by e (0 = assembled). hi = highlighted part ----
function sideTop(x,y,s,e,pal,hi=-1,spin=0){pushed(()=>{g.translate(x,y);g.scale(s,s);
  const a=i=>hi<0||hi===i?1:.22; g.lineWidth=4;g.strokeStyle=INK;
  // bit
  pushed(()=>{g.translate(0,58+e*250);g.globalAlpha*=a(2);rr(-34,-20,68,30,5,pal[0]);g.stroke();rr(-52,8,104,22,3,INK);
    for(let i=0;i<7;i++){const u=((i+spin*3)%7+7)%7/7;rr(-50+u*92,8,8,22,1,'#5b6172')}
    g.beginPath();g.moveTo(-30,30);g.lineTo(30,30);g.lineTo(16,56);g.lineTo(-16,56);g.closePath();g.fillStyle=pal[0];g.fill();g.stroke()});
  // ratchet
  pushed(()=>{g.translate(0,12+e*70);g.globalAlpha*=a(1);rr(-72,-20,144,44,8,'#2B303D');g.stroke();for(const q of [-62,-14,34])rr(q,-26,28,40,5,'#6E7688')});
  // blade
  pushed(()=>{g.translate(0,-34-e*110);g.globalAlpha*=a(0);
    g.beginPath();g.moveTo(-205,6);g.lineTo(-178,-20);g.lineTo(178,-20);g.lineTo(205,6);g.lineTo(150,30);g.lineTo(-150,30);g.closePath();g.fillStyle=STEEL;g.fill();g.stroke();
    for(let i=0;i<3;i++){const u=((i/3+spin)%1+1)%1,xx=-190+u*380;pushed(()=>{g.beginPath();g.moveTo(-205,6);g.lineTo(-178,-20);g.lineTo(178,-20);g.lineTo(205,6);g.lineTo(150,30);g.lineTo(-150,30);g.closePath();g.clip();g.fillStyle='#7D8494';g.fillRect(xx,-20,26,50)})}
    g.beginPath();g.moveTo(-130,-20);g.lineTo(-96,-52);g.lineTo(96,-52);g.lineTo(130,-20);g.closePath();g.fillStyle=pal[0];g.fill();g.stroke();rr(-44,-68,88,18,5,pal[1]);g.stroke()});
})}
function launcher(x,y,s,rot,pull,pal,withTop=true){pushed(()=>{g.translate(x,y);g.rotate(rot);g.scale(s,s);
  if(withTop)sideTop(0,62,.62,0,pal);
  g.lineWidth=5;g.strokeStyle=PAPER;
  line(150,-62,190+pull*190,-62,PAPER,8);rr(182+pull*190,-92,34,60,10,RED);
  rr(-120,-128,270,120,26,'#3A4050');rr(-52,-12,104,24,6,'#6E7688');rr(-250,-104,150,70,26,'#262A35');circ(14,-68,34,RED);circ(14,-68,13,INK);
})}

// ---- chrome ----
const T=window.TL,scn=Object.fromEntries(T.scenes.map(s=>[s.id,s]));
const HEAD={parts:['1','KNOW','YOUR TOP'],types:['2','PICK','YOUR TYPE'],arena:['3','USE','THE ARENA'],launch:['4','MASTER','THE LAUNCH'],score:['5','KNOW','THE SCORE'],deck:['+','PRO TIP','DECK OF 3'],drill:['+','DAILY','PRACTICE']};
const THEME={hook:[INK,PAPER,LIME],parts:[PAPER,INK,RED],types:[BLUE,PAPER,LIME],arena:[INK,PAPER,LIME],launch:[BLUE,PAPER,LIME],score:[LIME,INK,INK],deck:[PAPER,INK,RED],drill:[AMBER,INK,INK],outro:[RED,PAPER,PAPER]};
function header(id,t){const h=HEAD[id];if(!h)return;const[bg,fg,ac]=THEME[id],p=out(t/.5);
  pushed(()=>{g.translate(-(1-p)*500,0);rr(70,150,150,216,24,ac);txt(h[0],145,310,150,bg,{al:'center'});});
  pushed(()=>{g.beginPath();g.rect(240,120,840,270);g.clip();txt(h[1],256,248+(1-out((t-.1)/.5))*140,104,fg,{ls:-3});txt(h[2],256,362+(1-out((t-.2)/.5))*150,104,fg,{ls:-3})})}
function caption(sc,t){const id=sc.id;let L=null;for(const l of sc.lines)if(t>=l.t-.08)L=l;if(!L||id==='outro')return;
  const[,fg]=THEME[id],lt=t-L.t+.08;font(52,800);let mw=880,rows=wrap(L.cap,mw);while(rows.length>1&&mw>400){const q=wrap(L.cap,mw-20);if(q.length>rows.length)break;rows=q;mw-=20}const n=L.cap.split(' ').length,k=lt/(L.d*.94)*n;let i=0;
  g.textAlign='left';const y0=1468;
  rows.forEach((r,ri)=>{font(52,800);let x=540-g.measureText(r).width/2;for(const w of r.split(' ')){g.globalAlpha=(i<k?1:.32);txt(w,x,y0+ri*66,52,fg,{w:800});font(52,800);x+=g.measureText(w+' ').width;i++}});g.globalAlpha=1}
function pill(s,x,y,size,bg,fg,p=1){if(p<=0)return;pushed(()=>{g.translate(x,y);g.scale(back(p),back(p));font(size,900);const w=g.measureText(s).width+size*1.1;rr(-w/2,-size*.78,w,size*1.56,size*.4,bg);txt(s,0,size*.36,size,fg,{al:'center'})})}

// ---- scenes: (t = scene time, L = line start times relative to the scene, T = global) ----
const S={
hook(t,L){ const c=L[1]; // two tops circle in, clash on line 2
  const cx=540,cy=900,q=cl((t+.6)/(c+.6)),r=lerp(560,118,q*q),a=t*3.4;
  const post=Math.max(0,t-c),sh=post<.35?Math.sin(post*90)*16*(1-post/.35):0;pushed(()=>{g.translate(sh,-sh*.6);
  for(let i=0;i<4;i++){g.beginPath();g.arc(cx,cy,180+i*150,0,TAU);g.strokeStyle='rgba(244,241,232,.08)';g.lineWidth=6;g.stroke()}
  if(post<=0){const f=s=>u=>{const qq=cl((u+.6)/(c+.6)),rr2=lerp(560,118,qq*qq);return[cx+Math.cos(u*3.4+s)*rr2,cy+Math.sin(u*3.4+s)*rr2]};
    trail(f(0),t,.5,LIME,70);trail(f(Math.PI),t,.5,RED,70);
    const A=f(0)(t),B=f(Math.PI)(t);top(...A,150,t*30,P.lime,3,1);top(...B,150,-t*30,P.red,4,1);
    pill('STILL LOSING?',540,360,84,PAPER,INK,(t-.15)/.35)}
  else{const o=out(post/.6),aa=c*3.4;top(cx+Math.cos(aa)*118*(1-o),lerp(cy+Math.sin(aa)*118,760,o),lerp(150,230,o),t*26,P.lime,3,1);
    if(post<.9){const m=post*1500;top(cx+Math.cos(aa+Math.PI)*118+m*.8,cy-m*.5,150,-t*20,P.red,4,1)}
    spark(cx,cy,post/.7,LIME,3.2);
    pushed(()=>{const p=back((post-.12)/.4);g.translate(540,1150);g.scale(p,p);txt('PLAY LIKE',0,0,150,PAPER,{al:'center',ls:-5});txt('A PRO',0,190,236,LIME,{al:'center',ls:-8})});
    txt('BEYBLADE X  /  5 SKILLS',540,360,50,PAPER,{al:'center',w:800,ls:2})}
  })},
parts(t,L){const e=io((t-L[1]+.6)/.8),hi=t<L[1]-.1?-1:t<L[2]-.1?0:t<L[3]-.1?1:2,y=790;
  sideTop(430,y,1.62,e,P.red,hi,t*1.5);
  const lab=[[L[1],'BLADE',y-245,'Hits'],[L[2],'RATCHET',y+150,'Height'],[L[3],'BIT',y+530,'Movement']];
  lab.forEach(([a,n,yy,d],i)=>{const p=out((t-a)/.4);if(p<=0)return;pushed(()=>{g.globalAlpha=hi===i?1:.45;const x=i==0?800:i==1?600:570;g.translate((1-p)*80,0);
    line(x-40,yy-14,x,yy-14,INK,6);txt(n,x+18,yy,i?64:56,INK,{ls:-1});txt(d,x+18,yy+50,38,RED,{w:800})})});
  if(hi===1){const p=(t-L[2]-1.1)/.4;pushed(()=>{g.globalAlpha=cl(p*2);g.translate(790,y+345);g.scale(back(p),back(p));rr(-230,-105,460,200,28,INK);txt('3-60',0,20,118,PAPER,{al:'center',ls:-3});
      const w=t-L[2]>2.9;txt(w?'60 = 6.0 mm tall':'3 = contact points',0,72,36,w?LIME:AMBER,{al:'center',w:800})})}},
types(t,L){const D=[['ATTACK','attack',P.red,1],['STAMINA','stamina',P.lime,2],['DEFENSE','defense',P.blue,3],['BALANCE','balance',P.amber,4]],pos=[[295,640],[785,640],[295,1130],[785,1130]];
  let cur=0;for(let i=1;i<5;i++)if(t>=L[i]-.1)cur=i;
  D.forEach(([n,f,pal,ix],i)=>{const[x,y]=pos[i],R=172,p=back((t-.2-i*.09)/.5);if(p<=0)return;pushed(()=>{g.translate(x,y);const on=cur===ix,z=p*(on?1.06:1);g.scale(z,z);g.globalAlpha=cur===0||on?1:.42;
    rr(-228,-212,456,460,40,on?LIME:'rgba(255,255,255,.13)');circ(0,-10,R+12,INK);circ(0,-10,R,'#E9E6DC');g.beginPath();g.arc(0,-10,R*XR,0,TAU);g.lineWidth=6;g.strokeStyle='#A8ADB9';g.stroke();
    const al=g.globalAlpha,F=at(path[f],0,-10,R*.95);if(f!=='stamina'&&f!=='defense'){trail(F,t,1.1,pal[0],16);g.globalAlpha=al}
    let[px,py]=F(t);
    if(f==='stamina'||f==='defense'){const k=(t*.9)%1,s=f==='defense';// an opponent runs in and bounces off
      const d=s?lerp(150,78,1-Math.abs(k*2-1)):130,a=s?Math.floor(t*.9)*2.2+.6:t*3.2;top(px+Math.cos(a)*d,py+Math.sin(a)*d,s?32:30,t*24,P.ghost,4,0,(s?1:.75)*al);if(s)spark(px+Math.cos(a)*50,py+Math.sin(a)*50,(k-.5)*2.4,RED,.55);g.globalAlpha=al}
    top(px,py,46,t*(f==='stamina'?34:26),pal,i==0?3:i==1?6:i==2?5:4,1);
    txt(n,0,226,46,on?INK:PAPER,{al:'center',ls:0})})})},
arena(t,L){const cx=540,cy=850,R=400,h=t>=L[1]?1:0,d=t-L[2],bad=t>=L[3]+2.2;
  arena(cx,cy,R,{labels:1,xline:h?.5+.5*Math.sin((t-L[1])*7):0,rail:d>1.6?1:0});
  if(d<0){const F=at(path.stamina,cx,cy,R);top(...F(t),76,t*28,P.lime,6,1)}
  else if(!bad){const f=u=>{const v=u-L[2];if(v<1.5){const p=cl(v/1.5);const a=lerp(-1.2,1.2,p),r=XR*io(p);return[cx+Math.cos(a)*r*R,cy+Math.sin(a)*r*R]}const w=v-1.5,a=1.2+w*4.4+Math.min(w,1)*1.2;return[cx+Math.cos(a)*XR*R,cy+Math.sin(a)*XR*R]};
    trail(f,t,d>1.5?.55:.3,RED,60);top(...f(t),76,t*30,P.red,3,1);
    if(d>1.5)pill('XTREME DASH',540,850,66,RED,PAPER,(d-1.5)/.35)}
  else{const v=t-L[3]-2.2,F=at(path.stamina,cx,cy,R);top(...F(t),76,t*28,P.lime,6,1);
    pushed(()=>{g.beginPath();g.arc(cx,cy,R*.5,0,TAU);g.setLineDash([26,20]);g.lineDashOffset=-t*30;g.lineWidth=10;g.strokeStyle=INK;g.globalAlpha=cl(v*3);g.stroke()});pill('STAY CENTER',540,cy-R*.5,52,INK,LIME,v/.35)}
  if(h&&d<0){pill('X-LINE',540,cy-R*XR,56,INK,PAPER,(t-L[1])/.35)}},
launch(t,L){ // upper: side view; lower: path from above
  const m=t<L[1]-.1?0:t<L[2]-.1?1:t<L[3]-.1?2:t<L[4]-.1?3:4,st=m?L[m]:0,v=t-st,ang=[0,0,.24,.55,0][m];
  const prev=[0,0,0,.24,.55][m],rot=lerp(prev,ang,back((v+.1)/.4)),cyc=m===4?v%1.6:v,rel=m===4?.55:m===3?.8:1.7,pull=out((cyc-rel)/.22)*(m===0?0:1)*(m===4?1-io((cyc-1.2)/.35):1),fly=cyc-rel-.12,launched=m&&fly>0;
  const pal=m===1?P.lime:P.red,fy=790; // bowl profile
  g.beginPath();g.moveTo(90,fy-85);g.quadraticCurveTo(540,fy+95,990,fy-85);g.lineTo(990,fy+60);g.lineTo(90,fy+60);g.closePath();g.fillStyle=INK;g.fill();
  const sy=x=>{const u=(x-90)/900;return (fy-85)+360*u*(1-u)};
  let sx=540,tilt=0;
  if(launched){const w=fly;if(m===1||m===4)sx=540+Math.sin(w*5)*8;else if(m===2)sx=540+Math.sin(Math.min(w,.45)*3.49+Math.max(0,w-.45)*4.2)*300;else{sx=540+Math.sin(w*3)*120;tilt=.42*Math.cos(w*16)}
    const drop=cl(w/.16),y=lerp(637,sy(sx)-71,drop*drop);pushed(()=>{g.translate(sx,y);g.rotate(tilt);sideTop(0,0,.62,0,pal,-1,t*3)});
    if(m===3)spark(sx+Math.sign(tilt)*70,sy(sx),(w*5)%1,AMBER,.7)}
  launcher(540,580,.92,rot,pull,pal,!launched||(m===4&&cyc>1.45));
  if(m===2||m===1){pushed(()=>{g.globalAlpha=cl(v*2);line(230,523,850,523,'rgba(244,241,232,.55)',5,[14,16])})}
  if(m===4)pushed(()=>{const p=cl(v*2);g.globalAlpha=p;line(760,455,930,455,LIME,14);g.beginPath();g.moveTo(925,425);g.lineTo(970,455);g.lineTo(925,485);g.fillStyle=LIME;g.fill()});
  // from above
  const cx=540,cy=1115,R=205;if(m<4&&m>0||m===0){circ(cx,cy,R+14,INK);circ(cx,cy,R,'#E9E6DC');g.beginPath();g.arc(cx,cy,R*XR,0,TAU);g.lineWidth=12;g.strokeStyle=m===2?RED:'#9AA0AE';g.stroke();
    if(launched){const f=m===1?path.stamina:m===2?u=>{const k=out(u*1.6),q=path.attack(u*1.15);return[q[0]*k*1.05,q[1]*k*1.05]}:u=>[.32*Math.sin(u*3)+.05*Math.sin(u*23),.22*Math.cos(u*2.3)];const F=u=>{const p=f(Math.max(0,u));return[cx+p[0]*R,cy+p[1]*R]};
      if(m!==1)trail(F,fly,m===2?1.4:.8,RED,16);top(...F(fly),44,m===3?t*9:t*28,pal,m===1?6:3,m===3?0:1)}
    txt('FROM ABOVE',cx,cy+R+62,30,PAPER,{al:'center',w:800,ls:2})}
  else{const ok=['Grip firm','Pull straight','No jerk'];ok.forEach((s,i)=>{const p=out((v-.25-i*.3)/.35);if(p<=0)return;pushed(()=>{g.globalAlpha=p;g.translate((1-p)*-80,0);rr(200,930+i*130,680,106,26,PAPER);circ(262,983+i*130,30,BLUE);line(249,984+i*130,259,994+i*130,PAPER,7);line(259,994+i*130,277,973+i*130,PAPER,7);txt(s,322,1001+i*130,54,INK,{ls:-1})})})}
  const nm=['','FLAT','ANGLED','TOO MUCH','SMOOTH PULL'][m];if(m&&m<4)pill(nm,m===3?230:210,940,m===3?46:56,m===3?RED:LIME,m===3?PAPER:INK,v/.35)},
score(t,L){const m=[1,2,3,4,5].filter(i=>t>=L[i]-.05).pop()||0,v=m?t-L[m]:t,cx=540,cy=860,R=370;
  if(m===5){const p=back(v/.4);pushed(()=>{g.translate(540,850);g.scale(p,p);txt('4',0,250,760,INK,{al:'center',ls:-20})});txt('POINTS TO WIN',540,1260,76,INK,{al:'center',ls:-1});return}
  const hit=.75,imp=v-hit,pk=m===2?(imp>.25?2:-1):m===4?(imp>.25?1:-1):-1;
  const sh=m>1&&imp>0&&imp<.3?Math.sin(imp*90)*12*(1-imp/.3):0;
  pushed(()=>{g.translate(sh,sh*.5);arena(cx,cy,R,{labels:1,pocket:pk,shell:INK});
   if(m<=1){const slow=m===1?cl((v-.2)/1.2):0;top(cx-120,cy-60,78,t*28,P.red,3,1);top(cx+130,cy+70,78,m===1?24*(v-Math.max(0,v-.2)*.75*slow):t*24,slow<1?P.blue:P.ghost,5,slow<.7?1:0)}
   else{const tx=m===2?.58*R:0,ty=1.0*R,o=[cx+(m===2?60:0),cy+90],a0=[cx-(m===2?330:0),cy-(m===2?200:300)];
    const q=io(v/hit);const A=[lerp(a0[0],o[0]-(m===2?80:0),q),lerp(a0[1],o[1]-(m===2?80:140),q)];
    if(imp<0){trail(u=>{const w=io(u/hit);return[lerp(a0[0],o[0]-(m===2?80:0),w),lerp(a0[1],o[1]-(m===2?80:140),w)]},v,.35,RED,60);top(...o,78,t*24,P.blue,5,1)}
    else if(m===3){for(let i=0;i<3;i++){const an=.4+i*2.1,k=out(imp/.8)*210,x=o[0]+Math.cos(an)*k,y=o[1]+Math.sin(an)*k*.7;if(i===0)top(x,y,78,t*3*(1-cl(imp)),P.blue,5);else pushed(()=>{g.translate(x,y);g.rotate(imp*3*(1-cl(imp)*.5)+i);if(i===1){circ(0,0,40,'#2B303D');for(let j=0;j<3;j++){g.rotate(TAU/3);rr(-14,-52,28,30,5,'#6E7688')}circ(0,0,16,INK)}else{circ(0,0,26,INK);for(let j=0;j<8;j++){g.rotate(TAU/8);rr(-5,-33,10,12,2,INK)}circ(0,0,14,P.blue[0])}})}}
    else{const k=out(imp/.3);top(lerp(o[0],cx+tx,k),lerp(o[1],cy+ty,k),lerp(78,60,k),t*10*(1-cl(imp)),P.blue,5)}
    top(...A,78,t*30,P.red,3,1);spark((A[0]+o[0])/2,(A[1]+o[1])/2,imp/.55,m===4?RED:AMBER,2)}});
  const N=[null,['SPIN FINISH','1'],['OVER FINISH','2'],['BURST FINISH','2'],['XTREME FINISH','3']][m];
  if(N){const p=(v-(m===1?.5:hit))/.35;if(p>0)pushed(()=>{const z=back(p);g.translate(540,cy-300);g.scale(z,z);g.rotate(-.04);const c=m===4?RED:INK;rr(-370,-105,740,200,34,c);g.lineWidth=8;g.strokeStyle=PAPER;g.stroke();txt(N[0],-335,20,58,PAPER,{ls:-1});txt('+'+N[1],340,48,140,m===4?PAPER:LIME,{al:'right',ls:-6})})}},
deck(t,L){const C=[['ATTACK',P.red,3],['STAMINA',P.lime,6],['BALANCE',P.amber,4]],swap=t>=L[1];
  C.forEach(([n,pal,k],i)=>{const p=back((t-.3-i*.18)/.5);if(p<=0)return;const y=560+i*300;pushed(()=>{g.translate(540+(1-p)*700,y);rr(-450,-130,900,260,36,INK);txt(String(i+1),-400,48,130,pal[0]);top(-170,0,96,t*(10+i*2),pal,k,1);txt(n,-30,4,66,PAPER,{ls:-2});
    const q=out((t-L[1]-i*.15)/.3);if(q>0){pushed(()=>{g.globalAlpha=q;txt('Unique parts',-28,56,36,LIME,{w:800})})}
    const z=(t-L[1]-1.9)/.35;if(z>0){pushed(()=>{g.translate(385,0);g.scale(back(z),back(z));rr(-30,-8,60,46,8,AMBER);g.beginPath();g.arc(0,-8,19,Math.PI,0);g.lineWidth=9;g.strokeStyle=AMBER;g.stroke()})}})})},
drill(t,L){const n=i=>cl(Math.floor((t-L[1]-[0,1.05][i])/.09)+1,0,10);
  ['FLAT','ANGLED'].forEach((s,i)=>{const y=480+i*300,p=out((t-.2-i*.12)/.4);pushed(()=>{g.globalAlpha=p;g.translate((1-p)*-120,0);rr(90,y,900,264,36,INK);txt(s,140,y+100,72,PAPER,{ls:-2});txt(n(i)+'/10',940,y+100,72,AMBER,{al:'right',ls:-2});for(let j=0;j<10;j++){const on=j<n(i);circ(170+j*82,y+185,30,on?AMBER:'#343947');if(on){line(158+j*82,186+y,167+j*82,195+y,INK,7);line(167+j*82,195+y,183+j*82,175+y,INK,7)}}})});
  const p=out((t-L[2])/.4);if(p>0)pushed(()=>{g.globalAlpha=p;g.translate(0,(1-p)*80);rr(90,1080,900,250,36,PAPER);txt('Battle log',140,1150,44,INK,{w:800});[['3-60 + Flat','6 wins'],['4-60 + Flat','8 wins']].forEach(([a,b],i)=>{const q=cl((t-L[2]-.6-i*.7)/.3);g.globalAlpha=q;if(i)rr(120,1238,840,72,16,LIME);txt(a,140,1214+i*76,46,INK);txt(b,940,1214+i*76,46,INK,{al:'right'})})})},
outro(t,L){const go=t-L[4];if(go<0){const ix=[1,2,3].filter(i=>t>=L[i]-.05).pop();
  if(!ix)txt('READY?',540,1000,200,PAPER,{al:'center',ls:-6});else{const z=1.35-.35*out((t-L[ix]+.05)*4);pushed(()=>{g.translate(540,900);g.scale(z,z);txt(String(4-ix),0,300,820,PAPER,{al:'center'})})}return}
  const a=out(go/.5),sh=go<.35?Math.sin(go*90)*18*(1-go/.35):0;pushed(()=>{g.translate(sh,sh);
    for(let i=0;i<16;i++)pushed(()=>{g.translate(540,760);g.rotate(i/16*TAU+t*.25);g.beginPath();g.moveTo(0,0);g.lineTo(1600,-120);g.lineTo(1600,120);g.closePath();g.fillStyle='rgba(17,19,24,.13)';g.fill()});
    top(540,lerp(200,760,a),lerp(60,310,a),t*24,P.lime,3,1);spark(540,760,go/.7,PAPER,4.5);
    txt('GO SHOOT!',540,1270,164,PAPER,{al:'center',ls:-6});
    const p=out((go-1)/.4);g.globalAlpha=p;txt('Save this. Then go practice.',540,1370,52,PAPER,{al:'center',w:800});txt('Rules vary by event. Check your organizer’s rulebook.',540,1450,33,PAPER,{al:'center',w:600})})}
};
window.renderAt=function(t){let i=T.scenes.findIndex(s=>t<s.end);if(i<0)i=T.scenes.length-1;const sc=T.scenes[i],lt=t-sc.start,bg=THEME[sc.id][0];
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=bg;g.fillRect(0,0,1080,1920);
  const L=sc.lines.map(l=>l.t-sc.start);
  g.save();S[sc.id](lt,L);g.restore();g.globalAlpha=1;
  if(sc.id!=='hook')header(sc.id,lt);caption(sc,t);
  g.globalAlpha=.22;g.fillStyle=THEME[sc.id][1];g.fillRect(0,1908,1080,12);g.globalAlpha=1;g.fillRect(0,1908,1080*t/T.total,12);
  // spinning-top wipe between scenes: next colour irises out from the arena
  const left=sc.end-t,nx=T.scenes[i+1];if(nx&&left<.28){const p=1-left/.28;circ(540,900,p*p*1300,THEME[nx.id][0]);if(p<.95)top(540,900,60+p*150,t*30,[THEME[nx.id][2],INK],3,1,1-p*p)}
};
window.renderAt(0);
})();
