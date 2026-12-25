// 달리기 게임: 헛소문 괴물을 피해 세 갈래 복도를 달린다. 정답 문을 지나면 자란다.
{
const $=s=>document.querySelector(s),box=$('#run'),cv=$('#cv'),g=cv.getContext('2d'),sheet=$('#sheet');
const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
// [문제, 정답, 오답, 오답, 설명]
const ONE=[['키와 몸무게가 급격하게 늘어나는 현상은?','성장 급등','2차 성징','개인차'],
 ['여자의 성장 급등이 시작되는 때는?','10세 전후','15세 전후','18세 전후'],
 ['남자의 성장 급등이 시작되는 때는?','12세 전후','7세 전후','17세 전후'],
 ['몸에 남녀의 특징이 나타나는 현상은?','2차 성징','성장 급등','개인차']];
const THREE=[['2차 성징을 일으키는 것은?','성호르몬','소화 효소','비타민'],
 ['자라는 때와 속도가 사람마다 다른 것은?','성장의 개인차','성장 급등','2차 성징'],
 ['성장의 개인차에 영향을 주는 것은?','유전과 영양','혈액형','태어난 요일'],
 ['자신의 신체에 대한 느낌이나 태도는?','신체상','2차 성징','성장 급등'],
 ['목소리가 갈라질 때 도움이 되는 것은?','물 자주 마시기','크게 소리 지르기','계속 노래하기'],
 ['“나만 안 커.” 친구에게 해 줄 말은?','늦게 클 수도 있어','평생 작을 거야','우유만 마시면 돼']];
const BIN=['남자에게','공통으로','여자에게'];
const TWO=[['수염이 난다',0],['목소리가 굵어진다',0],['어깨가 넓어지고 근육이 발달한다',0],['첫 사정을 경험한다',0],['여드름이 난다',1],['음모가 난다',1],['겨드랑이에 털이 난다',1],['생식 기관이 발달한다',1],['유방이 발달한다',2],['월경을 시작한다',2],['골반이 넓어진다',2],['피하 지방이 발달한다',2]];
const quiz=q=>{const a=mix(q.slice(1));return{q:q[0],a,ok:a.indexOf(q[1]),key:q[0]+' '+q[1]}};
const card=c=>({q:c[0],a:BIN,ok:c[1],key:c[0]+': '+BIN[c[1]]});
function deck(){const t=[0,1,2].flatMap(k=>mix(TWO.filter(c=>c[1]===k)).slice(0,k===1?2:3));
  return[...mix(ONE).map(q=>({...quiz(q),st:0})),...mix(t).map(c=>({...card(c),st:1})),...mix(THREE).slice(0,4).map(q=>({...quiz(q),st:2}))]}
const ONEC={id:'',skin:'hall',mon:'헛소문 괴물',title:'헛소문 괴물을 피해 달려라!',goal:'만 15세 도착!',boost:'성장 급등!',gc:['#1b627c','#4a4f63','#a34a12'],stages:['성장 급등 복도','사물함 복도','헛소문 복도'],deck,tag:r=>'만 '+(10+Math.round(r.grow*5))+'세',note:'실제로 자라는 때와 속도는 사람마다 달라요.',grow:1};
let C=ONEC;
// 다른 차시 설정: 문제 배열을 세 구간으로 나눈다
const make=(n,c)=>({...ONEC,id:'-'+n,done:n,skin:c.skin,mon:c.mon,title:c.name,goal:c.goal,boost:c.boost,gc:c.gc||ONEC.gc,stages:c.stages,note:c.note,how:c.how,obs:c.obs,grow:0,tag:r=>`${Math.min(r.i+1,r.list.length)}/${r.list.length}`,
  deck:()=>mix(c.deck).map((q,i,a)=>{const z=Array.isArray(q)?quiz(q):{...q,key:q.q+' → '+q.a[q.ok]};return{...z,st:Math.min(2,Math.floor(i/a.length*3))}})});
const PAL=[['#ffc64a','#f3ae22','#c98338','#b8742a','#fff0c4'],['#3f8aa3','#2a748e','#5d6f86','#4e6078','#cfe9ef'],['#e2743a','#c95d26','#7a4a5e','#6a3d51','#ffd9b0']];
const LW=2.3,ZP=6,EDGE=LW*1.5+.5,TALL=6.4,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem('g1-'+k);localStorage.setItem('g1-'+k,v)}catch{return null}};
let W=0,H=0,F=1,CH=5,HY=0,R=null,raf=0,last=0,look=st('run-look')||'long',lv=1,sound=st('run-sound')!=='0';

function size(){const d=Math.min(devicePixelRatio||1,2);W=box.clientWidth;H=box.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  F=Math.min(W,H*.82)/(EDGE*2-.3)*ZP;HY=H*.35;CH=(H*(H<520?.9:.83)-HY)*ZP/F}
const P=(x,y,z)=>{const s=F/z;return[W/2+(x-R.cam)*s,HY+(CH-y)*s,s]};

// 소리
let ac,mg,beat=0;
function tone(f,t,type='square',v=.05,to){if(!sound||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+t)}
const sfx={star:()=>tone(1050,.09,'triangle',.06,1500),jump:()=>tone(300,.18,'triangle',.08,720),move:()=>tone(420,.06,'triangle',.04),
  ok:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.16,'square',.045),i*65)),bad:()=>tone(210,.4,'sawtooth',.07,70),hit:()=>tone(150,.25,'square',.08,50)};
const BASS=[110,110,165,110,131,131,196,147];

function start(){try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}
  R={pos:0,cam:0,lane:1,x:0,y:0,vy:0,t:0,list:lv===2?[...C.deck(),...C.deck()]:C.deck(),i:-1,items:[],bits:[],score:0,combo:0,best:0,danger:0,dv:0,safe:0,dash:0,shake:0,right:0,total:0,miss:[],hold:0,stage:-1,falls:0,grow:0,run:true,over:false,squash:0};
  R.n0=R.list.length;sheet.hidden=true;size();next(2.2);last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
const speed=()=>(15+6*Math.min(1,R.i/R.n0))*[.7,1,1.15][lv]*(R.dash>0?1.4:1);
// 다음 문제와 그 앞의 장애물, 별을 깐다
function next(extra=0){
  R.i++;const q=R.list[R.i];if(!q)return finish();
  if(q.st!==R.stage){R.stage=q.st;pop(C.stages[q.st]);extra+=1}
  const v=speed()/(R.dash>0?1.4:1),T=(6.6-1.2*R.i/R.n0)*[1.3,1,.88][lv]+extra,L=v*T+(R.dash>0?v*.8:0),z0=R.pos+ZP;
  R.gate={k:'gate',z:z0+L,q};R.items.push(R.gate);
  const rows=lv===2&&R.i>3?[.24,.42,.58,.74]:R.i<2||lv===0?[.42,.68]:[.3,.5,.7];let free=1;
  rows.forEach(f=>{const z=z0+L*f,l=mix([0,1,2]),n=R.i<1||(lv===0&&R.i<8)?1:R.i<5?1+(Math.random()<.5):2;
    l.slice(0,n).forEach((x,j)=>R.items.push({k:Math.random()<.5?'low':'tall',v:Math.floor(Math.random()*2),l:x,z,vx:0}));
    // 별은 비어 있거나 뛰어넘을 수 있는 길에 놓는다
    free=l[2];for(let j=-2;j<=2;j++)R.items.push({k:'star',l:free,z:z+j*1.9,y:.9})});
  if(Math.random()<.75){const z=z0+L*.86;for(let j=0;j<3;j++)R.items.push({k:'star',l:1,z:z-j*1.9,y:.9})}
  show(q)}
function show(q){$('#q').className='';$('#q').textContent=(!C.id&&q.st===1?'누구에게? ':'')+q.q;$('#chips').innerHTML=q.a.map((x,k)=>`<i style="background:${C.gc[k]}">${x}</i>`).join('');chip()}
const chip=()=>document.querySelectorAll('#chips i').forEach((e,k)=>e.classList.toggle('on',k===R.lane));
function pop(t){const p=$('#pop');p.textContent=t;p.classList.remove('go1');void p.offsetWidth;p.classList.add('go1')}
function burst(x,y,z,c,n){for(let i=0;i<n;i++)R.bits.push({x,y,z,vx:(Math.random()-.5)*9,vy:Math.random()*8+2,vz:Math.random()*7,c:c[i%c.length],t:.9})}
function hurt(){R.combo=0;R.danger++;R.safe=1.3;R.shake=calm?0:.4;R.dash=0;if(R.danger>=(lv===0?4:3))caught()}

function pass(e){const q=e.q,ok=R.lane===q.ok,box=$('#q');R.total+=q.again?0:1;
  if(ok){R.combo++;R.best=Math.max(R.best,R.combo);if(!q.again)R.right++;R.score+=100+20*Math.min(5,R.combo-1);R.danger=Math.max(0,R.danger-1);R.grow=Math.min(1,(R.i+1)/R.n0);R.squash=.5;
    burst(R.x,2,ZP,['#ffc64a','#fffdf6','#7fd1b9'],26);sfx.ok();
    if(R.combo%3===0){R.dash=2.6;pop(C.boost)}else pop(R.combo>1?R.combo+'연속!':'정답!')}
  else{if(!R.miss.includes(q.key))R.miss.push(q.key);sfx.bad();burst(R.x,2,ZP,['#6b3fa0','#b8321f'],22);
    if(!q.again){let j=R.i+1;while(R.list[j]&&R.list[j].st===q.st)j++;R.list.splice(Math.min(j,R.i+4),0,{...q,again:true})}
    hurt()}
  const said=!C.id&&q.st===1?`‘${q.q}’는 ${q.a[q.ok]} 나타나요`:`정답은 ${q.a[q.ok]}`;
  if(R.over)return;
  next(ok?0:1.2);if(!R.run)return;
  if(!ok){box.className='bad';box.textContent=said;$('#chips').style.visibility='hidden';R.hold=1.7}}

function step(dt){
  R.t+=dt;R.pos+=speed()*dt;R.safe-=dt;R.dash-=dt;R.shake-=dt;R.squash-=dt;
  if(R.hold>0&&(R.hold-=dt)<=0){$('#chips').style.visibility='';show(R.gate.q)}
  R.x+=((R.lane-1)*LW-R.x)*Math.min(1,dt*15);R.cam+=(R.x*.55-R.cam)*Math.min(1,dt*7);
  if(R.y>0||R.vy>0){R.y+=R.vy*dt;R.vy-=34*dt;if(R.y<=0){R.y=0;R.vy=0;R.squash=.18}}
  R.dv+=(R.danger-R.dv)*Math.min(1,dt*3);
  if(Math.floor(R.t*(R.dash>0?7:5.2))!==beat){beat=Math.floor(R.t*(R.dash>0?7:5.2));tone(BASS[beat%8]*(R.stage===2?1.12:1),.13,'triangle',.05)}
  for(const e of R.items){const d=e.z-R.pos-ZP;
    if(e.done){if(e.fly)e.vx+=dt*16;continue}
    if(e.k==='gate'){if(d<=0){e.done=true;pass(e);if(!R.run)return}continue}
    if(e.k==='star'){if((d<.8&&d>-.6&&e.l===R.lane&&Math.abs((e.l-1)*LW-R.x)<1.2&&R.y<1.9)||(R.dash>0&&d<3&&d>-1)){e.done=e.gone=true;R.score+=10;sfx.star()}continue}
    if(d<.55&&d>-.55&&Math.abs((e.l-1)*LW-R.x)<1.15&&!(e.k==='low'&&R.y>.75)){
      if(R.dash>0){e.done=e.fly=true;R.score+=20;burst((e.l-1)*LW,1,ZP,['#fffdf6','#ffc64a'],8);sfx.hit()}
      else if(R.safe<=0){e.done=e.fly=true;sfx.hit();burst(R.x,1,ZP,['#fff'],10);pop('쿵!');hurt();if(!R.run)return}}}
  R.items=R.items.filter(e=>!e.gone&&e.z-R.pos>1.2);
  R.bits=R.bits.filter(b=>{b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vy-=18*dt;return b.t>0&&b.z>1});
  $('#sc').textContent=R.score;$('#ag').textContent=C.tag(R)}
function loop(t){const dt=Math.min(.045,last?(t-last)/1000:0);last=t;if(R.run)step(dt);if(!box.hidden)draw();if(R.run)raf=requestAnimationFrame(loop)}

const quad=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.fill()};
const rr=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fill()};
function draw(){
  const p=PAL[Math.max(0,R.stage)],N=1.6,FZ=95,E=EDGE;g.save();
  if(R.shake>0)g.translate((Math.random()-.5)*16*R.shake*2,(Math.random()-.5)*14*R.shake*2);
  if(C.skin==='town')town(N,FZ,E);else{
  g.fillStyle=p[4];g.fillRect(-20,-20,W+40,H+40);
  // 벽, 천장, 바닥
  quad(p[0],P(-E,0,N),P(-E,TALL,N),P(-E,TALL,FZ),P(-E,0,FZ));quad(p[0],P(E,0,N),P(E,TALL,N),P(E,TALL,FZ),P(E,0,FZ));
  quad(p[1],P(-E,0,N),P(-E,1.5,N),P(-E,1.5,FZ),P(-E,0,FZ));quad(p[1],P(E,0,N),P(E,1.5,N),P(E,1.5,FZ),P(E,0,FZ));
  quad(p[2],P(-E,0,N),P(E,0,N),P(E,0,FZ),P(-E,0,FZ));
  const o=R.pos%8;
  for(let z=88-o;z>-8;z-=8){const a=Math.max(N,z),b=Math.max(N,z+4);if(b>a)quad(p[3],P(-E,0,a),P(E,0,a),P(E,0,b),P(-E,0,b));
    const c=Math.max(N,z+1),d=Math.max(N,z+6);if(d<=c)continue;
    if(R.stage===1){for(let k=0;k<3;k++){const m=Math.max(N,z+k*2.4),n=Math.max(N,z+k*2.4+2.1);if(n>m)for(const s of[-1,1]){quad(k%2?'#f0a35e':'#ffc64a',P(s*E,.2,m),P(s*E,4.6,m),P(s*E,4.6,n),P(s*E,.2,n));const u=Math.max(N,z+k*2.4+.5),w=Math.max(N,z+k*2.4+1.6);if(w>u)quad('#17324a88',P(s*E,3.7,u),P(s*E,4,u),P(s*E,4,w),P(s*E,3.7,w))}}}
    else{quad('#fffdf6',P(-E,2.1,c),P(-E,5.3,c),P(-E,5.3,d),P(-E,2.1,d));const c2=Math.max(N,z+1.3),d2=Math.max(N,z+5.7);if(d2>c2)quad(R.stage===2?'#ffb26b':'#9fd8ea',P(-E,2.35,c2),P(-E,5.05,c2),P(-E,5.05,d2),P(-E,2.35,d2));
      quad(R.stage===2?'#4a4f63':'#1b627c',P(E,0,c),P(E,4.4,c),P(E,4.4,d),P(E,0,d));const e1=Math.max(N,z+2),e2=Math.max(N,z+5);if(e2>e1)quad('#fff0c4',P(E,2.6,e1),P(E,3.8,e1),P(E,3.8,e2),P(E,2.6,e2))}}
  }
  g.strokeStyle='#fffdf699';for(const x of[-.5,.5]){const a=P(x*LW,0,N),b=P(x*LW,0,FZ);g.lineWidth=3;g.setLineDash([]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  let me=false;
  for(const e of[...R.items].sort((a,b)=>b.z-a.z)){const z=e.z-R.pos;if(z<ZP-.3&&!me){me=true;hero()}if(z>1.6&&z<FZ)item(e,z)}
  if(!me)hero();
  for(const b of R.bits){const q=P(b.x,b.y,Math.max(1.5,b.z));g.globalAlpha=Math.min(1,b.t*2);g.fillStyle=b.c;g.fillRect(q[0],q[1],q[2]*.2,q[2]*.2)}g.globalAlpha=1;
  if(R.dash>0&&!calm){g.strokeStyle='#ffffffb0';g.lineWidth=4;for(let i=0;i<22;i++){const a=i/22*6.283+R.t*3,r=Math.max(W,H)*(.36+.2*((i*7+R.t*40|0)%5)/5);g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H*.5+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*r*1.5,H*.5+Math.sin(a)*r*1.5);g.stroke()}}
  g.restore();monster()}
// 바깥 거리: 하늘, 길, 높이가 다른 건물과 가로수
function town(N,FZ,E){const s=Math.max(0,R.stage),sky=['#9fd8ea','#ffd982','#c9b8e8'][s];g.fillStyle=sky;g.fillRect(-20,-20,W+40,H+40);quad('#8fbf72',[-20,HY],[W+20,HY],[W+20,H+20],[-20,H+20]);
  quad('#5d6f86',P(-E,0,N),P(E,0,N),P(E,0,FZ),P(-E,0,FZ));const o=R.pos%8,b=Math.floor(R.pos/8);
  for(let i=11;i>=-1;i--){const z=i*8-o+4,a=Math.max(N,z),d=Math.max(N,z+7);if(d<=a)continue;const w=Math.max(N,z+4);if(w>a)quad('#66798f',P(-E,0,a),P(E,0,a),P(E,0,w),P(-E,0,w));
    for(const q of[-1,1]){const h=(((b+i)*7+(q>0?3:0))%5+5)%5,t=3.6+h*1.1,c=['#e2743a','#1b627c','#ffc64a','#7a4a5e','#12664f'][h],x=q*(E+.9);quad('#fff0c4',P(q*E,0,a),P(x,0,a),P(x,0,d),P(q*E,0,d));
      quad(c,P(x,0,a),P(x,t,a),P(x+q*9,t,a),P(x+q*9,0,a));quad(c,P(x,0,a),P(x,t,a),P(x,t,d),P(x,0,d));quad('#17324a22',P(x,0,a),P(x,t,a),P(x,t,d),P(x,0,d));
      for(let k=0;k<2;k++)for(let y=1.1;y<t-.9;y+=1.5){const m=Math.max(N,z+.9+k*3),n=Math.max(N,z+2.7+k*3);if(n>m)quad('#fff8e2',P(x,y,m),P(x,y+.9,m),P(x,y+.9,n),P(x,y,n))}
      if(z>N){const f=P(q*(E+.45),0,z);quad('#8f5519',[f[0]-f[2]*.09,f[1]],[f[0]+f[2]*.09,f[1]],[f[0]+f[2]*.06,f[1]-f[2]*1.7],[f[0]-f[2]*.06,f[1]-f[2]*1.7]);g.fillStyle='#3d8a56';g.beginPath();g.arc(f[0],f[1]-f[2]*2.2,f[2]*.75,0,7);g.fill()}}}}
function item(e,z){
  const x=(e.k==='gate'?0:(e.l-1)*LW)+(e.vx||0)*(e.l===0?-1:1),[X,Y,s]=P(x,(e.vx||0)*1.2,z);g.globalAlpha=Math.min(1,(95-z)/14);
  if(e.k==='star'){const y=Y-s*(e.y+.12*Math.sin(R.t*6+e.z)),r=s*.36,w=Math.abs(Math.cos(R.t*4+e.z))*.7+.3;g.fillStyle='#fff3a8';g.strokeStyle='#17324a';g.lineWidth=Math.max(1,s*.05);g.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.5708,q=i%2?r*.48:r;g.lineTo(X+Math.cos(a)*q*w,y+Math.sin(a)*q)}g.closePath();g.fill();g.stroke()}
  else if(e.k==='gate')gate(e,z,s);
  else{g.fillStyle='#17324a44';g.beginPath();g.ellipse(X,Y,s*.95,s*.2,0,0,7);g.fill();
    if(e.k==='low'&&C.obs==='kick'){// 쓰러진 킥보드
        rr(X-s*.95,Y-s*.42,s*1.5,s*.17,s*.08,'#12664f');g.strokeStyle='#17324a';g.lineWidth=Math.max(1,s*.12);g.lineCap='round';g.beginPath();g.moveTo(X+s*.5,Y-s*.34);g.lineTo(X+s*.92,Y-s*.8);g.moveTo(X+s*.72,Y-s*.95);g.lineTo(X+s*1.08,Y-s*.62);g.stroke();for(const k of[-.85,.5]){g.fillStyle='#17324a';g.beginPath();g.arc(X+k*s,Y-s*.24,s*.23,0,7);g.fill();g.fillStyle='#fffdf6';g.beginPath();g.arc(X+k*s,Y-s*.24,s*.09,0,7);g.fill()}}
    else if(e.k==='low'){if(e.v){// 책가방 더미
        rr(X-s*.85,Y-s*.72,s*.9,s*.72,s*.2,'#b8321f');rr(X-s*.68,Y-s*.4,s*.56,s*.3,s*.08,'#e46a50');rr(X-s*.02,Y-s*.66,s*.88,s*.66,s*.2,'#12664f');rr(X+s*.14,Y-s*.36,s*.56,s*.26,s*.08,'#3e9a80')}
      else{// 뜀틀 막대
        rr(X-s*.9,Y-s*.75,s*.16,s*.75,s*.04,'#17324a');rr(X+s*.74,Y-s*.75,s*.16,s*.75,s*.04,'#17324a');for(let i=0;i<6;i++){g.fillStyle=i%2?'#fffdf6':'#b8321f';g.fillRect(X-s*.95+i*s*.317,Y-s*.8,s*.32,s*.3)}}}
    else if(C.skin==='town'){// 공사 가림판
      rr(X-s*.92,Y-s*2.5,s*1.84,s*1.5,s*.1,'#fffdf6');for(let i=0;i<4;i++)quad('#e2743a',[X-s*.86+i*s*.44,Y-s*1.06],[X-s*.62+i*s*.44,Y-s*1.06],[X-s*.5+i*s*.44,Y-s*2.44],[X-s*.74+i*s*.44,Y-s*2.44]);for(const k of[-.7,.6])rr(X+k*s,Y-s*1.02,s*.12,s*1.02,0,'#38434f');for(const k of[-.6,.6]){g.fillStyle=Math.sin(R.t*9+k*4)>0?'#ff5a3c':'#7c1f12';g.beginPath();g.arc(X+k*s,Y-s*2.62,s*.15,0,7);g.fill()}}
    else if(e.v){// 청소 수레
      rr(X-s*.85,Y-s*2.1,s*1.7,s*1.8,s*.12,'#fffdf6');rr(X-s*.85,Y-s*1.25,s*1.7,s*.95,s*.1,'#2f6fb0');rr(X-s*.62,Y-s*2.9,s*.13,s*1.1,s*.05,'#8f5519');rr(X-s*.86,Y-s*3.05,s*.6,s*.34,s*.08,'#ffc64a');g.fillStyle='#17324a';for(const k of[-.55,.55]){g.beginPath();g.arc(X+k*s,Y-s*.17,s*.18,0,7);g.fill()}}
    else{// 쌓인 책상
      for(const h of[0,1.3]){rr(X-s*.9,Y-s*(h+1.25),s*1.8,s*.24,s*.05,'#e0a45c');rr(X-s*.8,Y-s*(h+1.03),s*1.6,s*.3,s*.03,'#a86a2b');rr(X-s*.78,Y-s*(h+1),s*.13,s*1,0,'#38434f');rr(X+s*.65,Y-s*(h+1),s*.13,s*1,0,'#38434f')}}}
  g.globalAlpha=1}

function gate(e,z,s){const q=e.q;for(let k=0;k<3;k++){const [X,Y]=P((k-1)*LW,0,z),w=s*LW*.95,h=s*3.9,t=s*1.35;
    g.globalAlpha*=z<ZP?.35:1;g.fillStyle='#ffffff40';g.fillRect(X-w/2,Y-h,w,h);
    rr(X-w/2,Y-h,s*.18,h,0,C.gc[k]);rr(X+w/2-s*.18,Y-h,s*.18,h,0,C.gc[k]);rr(X-w/2,Y-h-t*.3,w,t,s*.15,C.gc[k]);
    if(s>9){const a=q.a[k].split(' '),L=a.length<2?a:a.length===2?a:[a.slice(0,Math.ceil(a.length/2)).join(' '),a.slice(Math.ceil(a.length/2)).join(' ')];
      let f=s*(L.length>1?.52:.62);g.font=`400 ${f}px 'Do Hyeon','Malgun Gothic',sans-serif`;const m=Math.max(...L.map(v=>g.measureText(v).width));if(m>w*.86){f*=w*.86/m;g.font=`400 ${f}px 'Do Hyeon','Malgun Gothic',sans-serif`}
      g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';L.forEach((v,i)=>g.fillText(v,X,Y-h+t*.2+(i-(L.length-1)/2)*f*1.05))}}}
// 뒤에서 본 주인공. 정답을 맞힐수록 키가 자란다
function hero(){
  if(R.safe>0&&R.safe<1.2&&Math.floor(R.t*14)%2)return;
  const [X,Y0,s]=P(R.x,R.y,ZP),fl=P(R.x,0,ZP)[1],hgt=s*(2.15+.95*(C.grow?R.grow:.45)),sq=R.squash>0?1+.09*Math.sin(R.squash*22):1,u=hgt/10,air=R.y>0,w=air?1.2:Math.sin(R.t*(R.dash>0?24:17)),lean=((R.lane-1)*LW-R.x)*.13,bob=air?0:Math.abs(w)*u*.35,Y=Y0;
  g.fillStyle='#17324a55';g.beginPath();g.ellipse(X,fl,s*.62*(1-R.y*.12),s*.16,0,0,7);g.fill();
  if(R.dash>0){g.fillStyle='#fff3a880';g.beginPath();g.ellipse(X,Y-hgt*.5,s*1.05,hgt*.66,0,0,7);g.fill()}
  g.save();g.translate(X,Y-bob);g.rotate(lean);g.scale(1/sq,sq);const line=(c,l,...a)=>{g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();a.forEach((q,i)=>i?g.lineTo(q[0]*u,q[1]*u):g.moveTo(q[0]*u,q[1]*u));g.stroke()};
  const sh=look==='long'?'#d9641c':'#1b627c',hr=look==='long'?'#3b2418':'#20222b';
  for(const k of[-1,1]){const l=Math.max(0,k*w);line('#38434f',u*1.15,[k*.72,-4.3],[k*.85,-2.3-l*.5],[k*.8,-.6-l*1.7]);line('#fffdf6',u*1.05,[k*.8,-.45-l*1.7],[k*.95,-.4-l*1.7])}
  for(const k of[-1,1]){const l=-k*w;line(sh,u*.95,[k*1.5,-6.9],[k*2.25,-5.7-l*.4]);line('#f2c39c',u*.75,[k*2.25,-5.7-l*.4],[k*(air?2.9:1.9),(air?-7.4:-4.9)-l*1.1])}
  rr(-1.65*u,-7.5*u,3.3*u,3.7*u,u*.8,sh);rr(-1.3*u,-7.3*u,2.6*u,2.9*u,u*.7,'#ffc64a');rr(-.9*u,-5.9*u,1.8*u,1.1*u,u*.3,'#f3ae22');rr(-.35*u,-7.7*u,.7*u,.5*u,u*.2,'#17324a');
  rr(-.45*u,-8*u,.9*u,.8*u,0,'#d99b72');g.fillStyle='#f2c39c';for(const k of[-1,1]){g.beginPath();g.arc(k*1.35*u,-8.75*u,.32*u,0,7);g.fill()}
  g.fillStyle=hr;g.beginPath();g.arc(0,-8.95*u,1.42*u,0,7);g.fill();
  if(look==='long'){g.strokeStyle=hr;g.lineWidth=u*.95;g.beginPath();g.moveTo(0,-9.3*u);g.quadraticCurveTo(w*.9*u,-8*u,w*1.5*u,-6.3*u);g.stroke();rr(-.5*u,-9.7*u,u,.45*u,u*.2,'#b8321f')}
  else{rr(-1.05*u,-8.5*u,2.1*u,.9*u,u*.3,hr)}
  g.restore()}
// 헛소문 괴물: 부딪히거나 틀리면 아래에서 다가온다
function monster(){const a=R.dv;if(a<.05)return;const h=H*(.05+.06*a),y=H-h,t=R.t*3;g.fillStyle='#4b2a78';g.beginPath();g.moveTo(-10,H+10);for(let i=0;i<=12;i++){const x=W*i/12;g.quadraticCurveTo(x-W/24,y-h*.35-Math.sin(t+i*1.7)*h*.18,x,y+h*.12+Math.sin(t*1.3+i)*h*.1)}g.lineTo(W+10,H+10);g.fill();
  const r=Math.min(26,h*.3);for(const k of[-1,1]){const x=W/2+k*Math.min(W*.33,210);g.fillStyle='#fff';g.beginPath();g.ellipse(x,y+h*.38,r*1.2,r,0,0,7);g.fill();g.fillStyle='#b8321f';g.beginPath();g.arc(x-k*r*.35,y+h*.3,r*.45,0,7);g.fill();g.strokeStyle='#2c1549';g.lineWidth=r*.4;g.beginPath();g.moveTo(x-k*r*1.2,y+h*.25-r*.4);g.lineTo(x+k*r*1.3,y+h*.25-r*1.3);g.stroke()}
  if(a>1.4){g.strokeStyle=`rgba(184,50,31,${.35+.3*Math.sin(R.t*9)})`;g.lineWidth=12;g.strokeRect(0,0,W,H)}}

function paper(h){sheet.innerHTML='<div>'+h+'</div>';sheet.hidden=false;$('#jump').hidden=true;const t=sheet.querySelector('h2');t.tabIndex=-1;t.focus({preventScroll:true});sheet.scrollTop=0}
function resume(){sheet.hidden=true;$('#jump').hidden=false;R.run=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
const rb=l=>'run-best'+C.id+(l===1?'':'-'+l);
function intro(){box.hidden=false;R={pos:0,cam:0,lane:1,x:0,y:0,t:0,items:[],bits:[],dv:0,danger:0,safe:0,dash:0,shake:0,squash:0,grow:0,stage:0,run:false,over:true};size();draw();$('#hud').hidden=true;
  paper(`<h2>${C.title}</h2><ul class="how"><li><b>옆으로 이동:</b> 화면 왼쪽·오른쪽 누르기, 밀기 또는 ← →</li><li><b>점프:</b> 점프 단추, 위로 밀기 또는 ↑</li><li>${C.how||'정답이 적힌 문으로 달려 들어가요.'+(C.grow?' 키가 자라요!':'')}</li><li>세 번 이어 맞히면 ‘${C.boost.replace('!','')}’ 힘으로 다 뚫고 달려요. ${C.mon}에게 잡히지 마세요!</li></ul>
  <div class="pick" id="lk"><button data-v="long">긴 머리</button><button data-v="short">짧은 머리</button></div>${LV.html((C.done||1)+'a')}<button class="go" id="r1">달리기 시작</button><button id="r0">${C.id?'돌아가기':'처음 화면으로'}</button>`);
  const mark=()=>{sheet.querySelectorAll('#lk button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===look));draw()};mark();
  LV.bind(sheet,(C.done||1)+'a',[0,1,2].map(k=>['느리게 달리고 장애물이 적어요. 네 번 부딪혀야 잡혀요.','기본 빠르기예요. 세 번 부딪히면 잡혀요.','더 빠르고 장애물이 많아요. 문제도 두 배로 나와요.'][k]+(+st(rb(k))?` 최고 점수 ${st(rb(k))}점`:'')),v=>lv=v);
  $('#lk').onclick=e=>{const v=e.target.dataset.v;if(v){look=v;st('run-look',v);mark()}};
  $('#r1').onclick=()=>{$('#hud').hidden=false;$('#jump').hidden=false;$('#chips').style.visibility='';start()};$('#r0').onclick=leave}
function leave(){R&&(R.run=false);cancelAnimationFrame(raf);box.hidden=true;C.exit?C.exit():$('#toRun')?.focus()}
function caught(){R.run=false;R.falls++;const q=R.gate.done?R.gate.q:null;
  paper(`<h2>${C.mon}에게 잡혔어요!</h2>${q?`<div class="back"><b>기억해요</b><p>${!C.id&&q.st===1?`‘${q.q}’는 ${q.a[q.ok]} 나타나요.`:`${q.q} ${q.a[q.ok]}`}</p></div>`:'<p>장애물은 옆으로 피하거나, 낮으면 뛰어넘어요.</p>'}<button class="go" id="r1">이어서 달리기</button><button id="r0">그만하기</button>`);
  $('#r1').onclick=()=>{R.danger=0;R.dv=0;R.safe=2;R.over=false;R.items=R.items.filter(e=>e.k==='gate'||e.z-R.pos>ZP+14);if(R.gate.done)next(1);resume()};$('#r0').onclick=intro}
function finish(){R.run=false;R.over=true;const bk=rb(lv),old=+st(bk)||0;if(R.score>old)st(bk,R.score);sfx.ok();LV.pass((C.done||1)+'a',lv);
  paper(`<h2>${R.score>old&&old?'최고 기록!':C.goal}</h2><p class="big score">${R.score}<span style="font-size:.45em">점</span></p><p>${R.total}문제 가운데 ${R.right}개를 한 번에 맞혔고, 가장 길게 ${R.best}번 이어 맞혔어요.</p>
  ${R.miss.length?`<div class="back"><b>다시 볼 내용</b><ul>${R.miss.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}<p>${C.note}</p>${LV.up(lv)}<button ${lv<2?'':'class="go"'} id="r1">다시 달리기</button><button id="r0">${C.id?'돌아가기':'처음 화면으로'}</button>`);
  if(lv<2)$('#up').onclick=()=>{LV.set((C.done||1)+'a',++lv);$('#jump').hidden=false;start()};$('#r1').onclick=intro;$('#r0').onclick=leave}
function pause(){if(!R||!R.run)return;R.run=false;paper('<h2>잠깐 멈췄어요</h2><button class="go" id="r1">이어서 달리기</button><button id="r0">그만하기</button>');$('#r1').onclick=resume;$('#r0').onclick=intro}
const move=d=>{if(!R?.run)return;const l=Math.max(0,Math.min(2,R.lane+d));if(l!==R.lane){R.lane=l;chip();sfx.move()}},jump=()=>{if(R?.run&&R.y<=0){R.vy=11.5;R.y=.01;sfx.jump()}};
let pt=null;
cv.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY,id:e.pointerId}});
cv.addEventListener('pointermove',e=>{if(!pt||pt.id!==e.pointerId||pt.used)return;const x=e.clientX-pt.x,y=e.clientY-pt.y;if(Math.max(Math.abs(x),Math.abs(y))<26)return;pt.used=true;Math.abs(x)>Math.abs(y)?move(Math.sign(x)):y<0&&jump()});
addEventListener('pointerup',e=>{if(pt&&pt.id===e.pointerId&&!pt.used&&e.target===cv)move(e.clientX<W/2?-1:1);pt=null});addEventListener('pointercancel',()=>pt=null);
$('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});$('#jump').onclick=e=>{if(!e.detail)jump()};
addEventListener('keydown',e=>{if(box.hidden)return;const k=e.key;if(k==='Escape'||k==='p')return pause();if(!R?.run||e.repeat)return;if(k==='ArrowLeft'||k==='a')move(-1);else if(k==='ArrowRight'||k==='d')move(1);else if(k==='ArrowUp'||k==='w'||k===' ')jump();else return;e.preventDefault()});
$('#pz').onclick=pause;const mute=()=>{$('#snd').textContent=sound?'소리 켬':'소리 끔';$('#snd').setAttribute('aria-pressed',sound)};mute();$('#snd').onclick=()=>{sound=!sound;st('run-sound',sound?'1':'0');mute();$('#snd').blur()};
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
new ResizeObserver(()=>{if(!box.hidden&&R){size();draw()}}).observe(box);
window.closeRun=leave;window.openRun=(n,c,exit)=>{C=c?{...make(n,c),exit}:ONEC;intro()};/*T*/
}
