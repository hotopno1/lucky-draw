// 난이도: 게임마다 쉬움(0)·보통(1)·어려움(2)을 따로 기억한다
window.LV={N:['쉬움','보통','어려움'],
 mem:{},st(k,v){try{if(v===undefined)return localStorage.getItem('g3-'+k)??this.mem[k]??null;localStorage.setItem('g3-'+k,v)}catch{if(v===undefined)return this.mem[k]??null;this.mem[k]=String(v)}},
 get(id){const v=this.st('lv-'+id);return v===null||v===undefined?1:+v},
 best:(b,l)=>b+(l===1?'':'-'+l),
 done(id,l){this.st('done-'+id,'1');if(l+1>(+this.st('dl-'+id)||0))this.st('dl-'+id,l+1)},
 html:()=>`<div class="lvb" role="group" aria-label="난이도"><b>난이도</b><div class="lv">${LV.N.map((x,i)=>`<button data-lv="${i}">${x}</button>`).join('')}</div><p class="lvd" aria-live="polite"></p></div>`,
 bind(root,id,desc,cb){const m=()=>{const l=LV.get(id);root.querySelectorAll('.lv button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lv===l));root.querySelector('.lvd').textContent=desc[l];cb&&cb(l)};root.querySelector('.lv').onclick=e=>{const v=e.target.dataset.lv;if(v){LV.st('lv-'+id,v);m()}};m()}};
// 액션 게임 틀과 여섯 가지 엔진(fly, sort, slash, maze, shoot, jump)
{
const FONT="'Do Hyeon','Malgun Gothic',sans-serif";
const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const rnd=(a,b)=>a+Math.random()*(b-a),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem('g3-'+k);localStorage.setItem('g3-'+k,v)}catch{return null}};
const quiz=d=>{const a=mix(d.slice(1,4));return{q:d[0],a,ok:a.indexOf(d[1]),key:d[0]+' → '+d[1],ans:d[1]}};
let ac;const tone=(f,t,type='square',v=.05,to)=>{if(st('run-sound')==='0'||!ac)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(a).connect(ac.destination);o.start(n);o.stop(n+t)};
const sfx={ok:()=>[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.15,'square',.045),i*60)),bad:()=>tone(200,.4,'sawtooth',.07,70),star:()=>tone(1050,.08,'triangle',.05,1500),pew:()=>tone(880,.1,'square',.03,220),jump:()=>tone(300,.14,'triangle',.06,620),cut:()=>tone(1400,.09,'sawtooth',.04,300)};
// 글자를 폭에 맞게 줄바꿈해 그린다
const memo=new Map;
function lines(g,s,w,f){const k=s+'|'+(w|0)+'|'+(f|0);if(memo.has(k))return memo.get(k);if(memo.size>500)memo.clear();g.font=`400 ${f}px ${FONT}`;const L=[];let c='';for(const x of s.split(' ')){const t=c?c+' '+x:x;if(c&&g.measureText(t).width>w){L.push(c);c=x}else c=t}L.push(c);const r={L,w:Math.max(...L.map(x=>g.measureText(x).width))};memo.set(k,r);return r}
function pill(g,s,x,y,w,f,bg,fg,o={}){let r=lines(g,s,w-f*1.1,f);while(r.w>w-f*.9&&f>11){f*=.92;r=lines(g,s,w-f*1.1,f)}const bw=o.full?w:r.w+f*1.2,bh=r.L.length*f*1.12+f*.75;
  g.fillStyle=bg;g.beginPath();g.roundRect(x-bw/2,y-bh/2,bw,bh,Math.min(f*.7,bh/2));g.fill();if(o.st){g.strokeStyle=o.st;g.lineWidth=o.lw||3;g.stroke()}
  g.font=`400 ${f}px ${FONT}`;g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';r.L.forEach((t,i)=>g.fillText(t,x,y+(i-(r.L.length-1)/2)*f*1.12+f*.04));return[bw,bh]}
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()};
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,Math.abs(w/2),Math.abs(h/2)));g.fill()};
function face(g,x,y,s,look){circ(g,x,y,s,'#f2c39c');const h=look==='short'?'#20222b':'#3b2418';g.fillStyle=h;g.beginPath();g.arc(x,y-s*.12,s*1.05,Math.PI*1.02,Math.PI*1.98);g.fill();if(look!=='short'){rr(g,x-s*1.08,y-s*.3,s*.42,s*1.4,s*.2,h);rr(g,x+s*.66,y-s*.3,s*.42,s*1.4,s*.2,h)}circ(g,x-s*.35,y+s*.15,s*.12,'#17324a');circ(g,x+s*.35,y+s*.15,s*.12,'#17324a');g.strokeStyle='#17324a';g.lineWidth=s*.11;g.beginPath();g.arc(x,y+s*.36,s*.25,.2,2.9);g.stroke()}
const J=(s,a,b)=>{const c=s.charCodeAt(s.length-1)-44032;return s+(c>=0&&c%28?a:b)};
const ENG={};

window.ENGS=ENG;
window.playArc=function(n,cfg,color,exit){
  const el=document.createElement('section');el.className='arc';el.setAttribute('aria-label',cfg.name);
  el.innerHTML='<canvas></canvas><div class="ahud"><div class="abar"><span><b>0</b>점</span><span class="life"></span><button class="s"></button><button class="p">멈춤</button></div><div class="aq" aria-live="polite"></div></div><div class="apop"></div><div class="sheet" hidden></div>';
  document.body.append(el);const $=s=>el.querySelector(s),cv=$('canvas'),g=cv.getContext('2d'),sheet=$('.sheet'),E=ENG[cfg.e];
  const id=n+'a';let raf=0,last=0,lv=LV.get(id),hold=0;
  const A={cfg,color,look:st('run-look')||'long',bits:[],shake:0,run:false,t:0,W:0,H:0,mix,rnd,quiz,tone,sfx,calm};
  const lives=()=>(E.life||3)+[2,0,(E.life||3)>4?-2:-1][lv];
  const reset=()=>Object.assign(A,{score:0,lv,life:lives(),max:lives(),combo:0,best:0,right:0,total:0,miss:[],bits:[],t:0,falls:0,safe:0});
  function size(){const d=Math.min(devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight;if(!w)return;const oW=A.W,oH=A.H;A.W=w;A.H=h;A.f=lim(Math.min(w,h*.7)/19,15,25);A.top=$('.ahud').offsetHeight+8;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);if(A.on&&(oW!==w||oH!==h))E.size?.(A,oW,oH)}
  const hud=()=>{$('.abar b').textContent=A.score;$('.life').innerHTML=Array.from({length:A.max},(_,i)=>`<i class="${i<A.life?'':'x'}"></i>`).join('');$('.life').setAttribute('aria-label','목숨 '+A.life)};
  const ask=(s,c='')=>{const q=$('.aq');q.className='aq '+c;q.textContent=s;A.top=$('.ahud').offsetHeight+8};
  A.ask=(s,wait)=>{A.said=s;if(!wait&&hold<=0)ask(s)};
  A.tell=(s,c,t=1.7)=>{ask(s,c);hold=t};
  A.pop=t=>{const p=$('.apop');p.textContent=t;p.classList.remove('go1');void p.offsetWidth;p.classList.add('go1')};
  A.burst=(x,y,c,k=18)=>{for(let i=0;i<k;i++)A.bits.push({x,y,vx:rnd(-260,260),vy:rnd(-380,120),r:rnd(3,8),c:c[i%c.length],t:.8})};
  A.good=(x,y,key,pts=100)=>{A.total++;A.right++;A.combo++;A.best=Math.max(A.best,A.combo);A.score+=pts+20*Math.min(5,A.combo-1);A.burst(x,y,['#ffc64a','#fffdf6','#7fd1b9'],22);sfx.ok();if(A.combo>1)A.pop(A.combo+'연속!');else A.pop('좋아!');hud()};
  A.star=(p=10)=>{A.score+=p;sfx.star();hud()};
  A.hurt=(x,y,key,msg,count)=>{if(count)A.total++;if(key&&!A.miss.includes(key))A.miss.push(key);A.combo=0;A.life--;A.shake=calm?0:.4;A.safe=1.6;A.burst(x,y,['#b8321f','#6b3fa0','#fffdf6'],16);sfx.bad();if(msg)A.tell(msg,'bad');hud();if(A.life<=0)setTimeout(()=>A.on&&over(),350),A.run=false};
  A.win=()=>{if(!A.on||A.won)return;A.won=true;A.run=false;setTimeout(end,500);sfx.ok()};
  const paper=h=>{sheet.innerHTML='<div>'+h+'</div>';sheet.hidden=false;const t=sheet.querySelector('h2');t.tabIndex=-1;t.focus({preventScroll:true});sheet.scrollTop=0};
  const on=(s,f)=>sheet.querySelector(s).onclick=f;
  const kill=()=>{A.on=A.run=false;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',kd);removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',vis);el.remove();exit()};A.kill=kill;
  const missed=()=>A.miss.length?`<div class="back"><b>다시 볼 내용</b><ul>${A.miss.slice(0,8).map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'';
  function intro(){A.on=false;A.run=false;
    paper(`<h2>${cfg.name}</h2><p>${cfg.d}</p><ul class="how">${E.how(cfg).map(x=>`<li>${x}</li>`).join('')}</ul>${LV.html()}<p id="bs"></p><button class="go" id="a1">시작</button><button id="a0">돌아가기</button>`);
    LV.bind(sheet,id,E.lv,l=>{lv=l;const b=+st(LV.best('best-'+n,l))||0,p=sheet.querySelector('#bs');p.hidden=!b;p.textContent=`이 기기의 ${LV.N[l]} 최고 점수: ${b}점`;reset();hud()});on('#a1',start);on('#a0',kill)}
  function start(){try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}reset();A.won=false;hold=0;ask('');sheet.hidden=true;hud();size();A.on=true;A.keys={};A.ptr=null;E.init(A);size();go()}
  function go(){sheet.hidden=true;A.run=true;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  function over(){A.falls++;paper(`<h2>앗, 목숨을 모두 썼어요</h2>${missed()}<p>점수가 절반이 되지만 이 자리에서 이어 할 수 있어요.</p><button class="go" id="a1">이어서 하기</button><button id="a0">그만하기</button>`);on('#a1',()=>{A.life=A.max;A.score=Math.floor(A.score/2);A.safe=2.5;hold=0;ask(A.said||'');hud();E.revive?.(A);go()});on('#a0',intro)}
  function end(){if(!A.won)return;const bk=LV.best('best-'+n,lv),o=+st(bk)||0;if(A.score>o)st(bk,A.score);LV.done(id,lv);
    paper(`<h2>${A.score>o&&o?'최고 기록!':cfg.goal||'끝까지 해냈어요!'}</h2><p class="big score">${A.score}<span style="font-size:.45em">점</span></p><p>난이도 ${LV.N[lv]}. ${A.total?`${A.total}번 가운데 ${A.right}번 맞혔고, `:''}가장 길게 ${A.best}번 이어 맞혔어요.</p>${missed()}${cfg.note?`<p>${cfg.note}</p>`:''}<button class="go" id="a1">다시 하기</button><button id="a0">돌아가기</button>`);on('#a1',intro);on('#a0',kill)}
  const pause=()=>{if(!A.run)return;A.run=false;paper('<h2>잠깐 멈췄어요</h2><button class="go" id="a1">이어서 하기</button><button id="a0">그만하기</button>');on('#a1',go);on('#a0',intro)};
  A.step=dt=>{A.t+=dt;A.safe-=dt;A.shake-=dt;if(hold>0&&(hold-=dt)<=0)ask(A.said||'');E.step(A,dt);A.bits=A.bits.filter(b=>{b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=900*dt;return b.t>0})};
  A.paint=()=>{g.save();if(A.shake>0)g.translate(rnd(-9,9)*A.shake*2,rnd(-9,9)*A.shake*2);E.draw(A,g);for(const b of A.bits){g.globalAlpha=Math.min(1,b.t*2);g.fillStyle=b.c;g.fillRect(b.x,b.y,b.r,b.r)}g.restore();g.globalAlpha=1};
  function loop(t){const dt=Math.min(.04,last?(t-last)/1000:0)*[.68,1,1.22][lv];last=t;if(A.run)A.step(dt);if(A.on)A.paint();if(A.run)raf=requestAnimationFrame(loop)}
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{if(!A.run)return;const[x,y]=pos(e);A.ptr={x,y,sx:x,sy:y,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch{}E.down?.(A,x,y)};
  cv.onpointermove=e=>{if(!A.run)return;const[x,y]=pos(e);if(A.ptr&&A.ptr.id===e.pointerId){E.move?.(A,x,y,A.ptr.x,A.ptr.y);A.ptr.x=x;A.ptr.y=y}else if(e.pointerType==='mouse'){E.hover?.(A,x,y)}};
  cv.onpointerup=cv.onpointercancel=e=>{if(A.ptr){E.up?.(A,A.ptr);A.ptr=null}};
  const K={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'d',s:'d',' ':'f',Enter:'f'};
  const kd=e=>{if(e.key==='Escape')return pause();const k=K[e.key]||(/^[1-9]$/.test(e.key)&&e.key);if(!k||!A.run)return;e.preventDefault();if(!A.keys[k])E.key?.(A,k);A.keys[k]=true},ku=e=>{const k=K[e.key];if(k&&A.keys)A.keys[k]=false},vis=()=>document.hidden&&pause();
  addEventListener('keydown',kd);addEventListener('keyup',ku);document.addEventListener('visibilitychange',vis);
  const ro=new ResizeObserver(()=>{size();if(A.on)A.paint()});ro.observe(el);
  const mute=()=>$('.s').textContent=st('run-sound')==='0'?'소리 끔':'소리 켬';mute();$('.s').onclick=()=>{st('run-sound',st('run-sound')==='0'?'1':'0');mute();$('.s').blur()};$('.p').onclick=pause;
  reset();hud();size();g.fillStyle=color;g.fillRect(0,0,A.W,A.H);intro();window.ARC=A;
};

// 1. 비행: 문제마다 하늘길 세 개, 비행체의 높이로 답을 고른다
const LC=['#1b627c','#7a4a5e','#a34a12'];
ENG.fly={lv:['천천히 날고 목숨이 5개예요. 새와 구름이 적어요.','보통 빠르기, 목숨 3개예요.','빠르게 날고 목숨이 2개예요. 새와 구름이 많아요.'],how:()=>['화면을 누른 채 위아래로 움직이면 따라가요. 컴퓨터는 ↑ ↓','오른쪽 끝의 이름표를 읽고, 정답 높이로 날아가요.','새와 번개구름에 부딪히면 목숨이 줄어요.'],
 init(A){A.list=A.mix(A.cfg.deck).map(quiz);A.i=-1;A.y=A.H*.6;A.ty=A.y;A.en=[];A.cl=Array.from({length:9},(_,i)=>({x:Math.random(),y:Math.random(),s:.4+i%3*.35}));this.next(A)},
 next(A,wait){A.i++;const q=A.list[A.i];if(!q)return A.win();A.gate={q,x:null,t:0};A.sp=.4;A.ask(q.q,wait)},
 lane:(A,k)=>{const h=(A.H-A.top-10)/3;return A.top+h*(k+.5)},
 size(A,w,h){if(h){A.y*=A.H/h;A.ty*=A.H/h}A.en=[]},revive(A){A.en=[]},
 down(A,x,y){A.off=A.ty-y;if(Math.abs(A.off)>A.H*.14)A.off=0;A.ty=y+A.off},move(A,x,y){A.ty=y+(A.off||0)},
 step(A,dt){const G=A.gate,X=A.W*.2,p=Math.min(1,A.i/A.list.length),v=A.W*.32+150+90*p,hw=(A.W*.42>230?230:A.W*.42);
  if(A.keys.u)A.ty-=A.H*1.05*dt;if(A.keys.d)A.ty+=A.H*1.05*dt;A.ty=lim(A.ty,A.top+18,A.H-22);const o=A.y;A.y+=(A.ty-A.y)*Math.min(1,dt*11);A.tilt=lim((A.y-o)/dt/900,-.5,.5);
  G.t+=dt;const T=3.6-p*.7;if(G.t<T){G.x=A.W-hw/2-6+Math.max(0,.4-G.t)*600;A.sp-=dt;if(A.sp<=0&&G.t<T-.5){A.sp=(rnd(.75,1.15)-p*.25)*[1.5,1,.72][A.lv];const star=Math.random()<.42;A.en.push({k:star?'s':Math.random()<.6?'b':'c',x:A.W+40,y:rnd(A.top+30,A.H-40),v:star?v*.8:v*rnd(.8,1.15),w:rnd(0,6)})}}
  else{G.x-=v*1.05*dt;if(G.x-hw/2<X&&!G.d){G.d=true;const k=[0,1,2].reduce((b,j)=>Math.abs(this.lane(A,j)-A.y)<Math.abs(this.lane(A,b)-A.y)?j:b,0),q=G.q;if(k===q.ok){A.good(X,A.y,q.key);A.old=G;this.next(A)}else{A.old=G;A.hurt(X,A.y,q.key,'정답은 '+q.ans,1);if(!q.re)A.list.splice(Math.min(A.i+3,A.list.length),0,{...quiz([q.q,q.ans,...q.a.filter(z=>z!==q.ans)]),re:true});this.next(A,true)}}}
  if(A.old){A.old.x-=v*1.05*dt;if(A.old.x<-hw)A.old=null}
  const r=A.f*.75;for(const e of A.en){e.x-=e.v*dt;e.w+=dt*3;if(e.k==='b')e.y+=Math.sin(e.w)*70*dt;const d=Math.hypot(e.x-X,e.y-A.y);if(e.k==='s'?d<r+22:d<r+(e.k==='c'?20:13)){if(e.k==='s'){e.x=-99;A.star()}else if(A.safe<=0){e.x=-99;A.hurt(X,A.y)}}}
  A.en=A.en.filter(e=>e.x>-60)},
 draw(A,g){const{W,H}=A,dr=A.cfg.skin==='drone';g.fillStyle=dr?'#f7bf7a':'#8fd0ea';g.fillRect(-20,-20,W+40,H+40);circ(g,W*.8,H*.3,A.f*2.6,dr?'#fff0c4':'#fff6c9');
  for(const c of A.cl){const x=((c.x*1.4-A.t*.06*c.s)%1.4+1.4)%1.4*W-W*.2,y=A.top+c.y*(H-A.top)*.8,s=A.f*2*c.s;g.globalAlpha=.55;for(const q of[[0,0,1],[1,.2,.8],[-1,.2,.75]])circ(g,x+q[0]*s,y+q[1]*s,s*q[2],'#fffdf6')}g.globalAlpha=1;
  for(let l=0;l<2;l++){g.fillStyle=dr?['#d98f4e','#b56a34'][l]:['#6fb3a0','#3d8a76'][l];g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,H-H*(.09-.035*l)-Math.sin(x*.006+A.t*(.3+l*.5)+l*2)*H*.03);g.lineTo(W+20,H);g.fill()}
  const hw=(W*.42>230?230:W*.42),gate=(G,al)=>{if(G.x===null)return;g.globalAlpha=al;for(let k=0;k<3;k++){const y=ENG.fly.lane(A,k),h=(H-A.top-10)/3;g.fillStyle='#ffffff55';g.fillRect(G.x-hw/2,y-h*.44,hw,h*.88);if(k<2){rr(g,G.x-hw/2-4,y+h*.44,hw+8,h*.12,6,'#fffdf6')}pill(g,G.q.a[k],G.x,y,hw-8,A.f*1.12,LC[k],'#fff',{full:1})}g.globalAlpha=1};
  if(A.old)gate(A.old,.4);if(A.gate&&!A.gate.d)gate(A.gate,1);
  for(const e of A.en){const s=A.f;if(e.k==='s'){g.save();g.translate(e.x,e.y);g.rotate(e.w*.4);g.fillStyle='#ffd23f';g.strokeStyle='#17324a';g.lineWidth=2;g.beginPath();for(let i=0;i<10;i++){const a=i*.6283,q=i%2?s*.42:s*.9;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill();g.stroke();g.restore()}
   else if(e.k==='b'){const f=Math.sin(e.w*5)*s*.7;poly(g,'#17324a',[e.x-s*.4,e.y],[e.x+s*.5,e.y-f-s*.3],[e.x+s*.7,e.y]);poly(g,'#2c4d68',[e.x-s*1.1,e.y+s*.05],[e.x-s*.5,e.y-s*.4],[e.x+s*.9,e.y-s*.1],[e.x+s*1.3,e.y+s*.2],[e.x,e.y+s*.45]);poly(g,'#ffb02e',[e.x-s*1.5,e.y+s*.05],[e.x-s,e.y-s*.12],[e.x-s,e.y+s*.2]);circ(g,e.x-s*.7,e.y-s*.1,s*.1,'#fff')}
   else{for(const q of[[0,-.2,.8],[.8,0,.6],[-.8,0,.6]])circ(g,e.x+q[0]*s,e.y+q[1]*s,s*q[2],'#5a5470');poly(g,'#ffd23f',[e.x+s*.1,e.y+s*.4],[e.x-s*.4,e.y+s*1.2],[e.x,e.y+s*1.1],[e.x-s*.2,e.y+s*1.8],[e.x+s*.5,e.y+s*.9],[e.x+s*.1,e.y+s*.95],[e.x+s*.5,e.y+s*.4])}}
  if(A.safe>0&&Math.floor(A.t*14)%2)return;const s=A.f*1.25;g.save();g.translate(W*.2,A.y);g.rotate(A.tilt||0);
  if(dr){g.strokeStyle='#17324a';g.lineWidth=s*.16;g.beginPath();g.moveTo(-s*1.2,-s*.4);g.lineTo(s*1.2,-s*.4);g.stroke();for(const k of[-1.2,1.2]){g.fillStyle='#ffffffc0';g.beginPath();g.ellipse(k*s,-s*.62,s*.75*Math.abs(Math.cos(A.t*40))+s*.1,s*.1,0,0,7);g.fill()}rr(g,-s*.7,-s*.55,s*1.4,s*.6,s*.25,'#b8321f');circ(g,s*.45,-s*.22,s*.16,'#9fd8ea');rr(g,-s*.42,s*.12,s*.84,s*.62,s*.08,'#ffc64a');g.fillStyle='#a86a2b';g.fillRect(-s*.07,s*.12,s*.14,s*.62)}
  else{poly(g,'#fffdf6',[s*1.5,0],[-s*1.1,-s*.95],[-s*.6,-s*.05]);poly(g,'#cfe0ea',[s*1.5,0],[-s*.6,-s*.05],[-s*.75,s*.7]);poly(g,'#a9c3d2',[s*1.5,0],[-s*.6,-s*.05],[-s*.2,s*.45]);g.strokeStyle='#fff9';g.lineWidth=2;for(const k of[-.6,.4]){g.beginPath();g.moveTo(-s*1.3,k*s);g.lineTo(-s*2.4-Math.sin(A.t*20)*4,k*s);g.stroke()}}g.restore()}};

// 2. 분류: 떨어지는 조각을 통에 보낸다
ENG.sort={lv:['천천히 떨어지고 목숨이 6개예요. 조각이 하나씩 나와요.','보통 빠르기, 목숨 4개예요.','빠르게 떨어지고 목숨이 3개예요. 조각이 셋까지 함께 나와요.'],life:4,how:c=>[`떨어지는 조각을 읽고 알맞은 통을 눌러요. 컴퓨터는 숫자 1~${Math.max(...c.rounds.map(r=>r.bins.length))}`,'누르면 맨 아래 조각이 그 통으로 쏙 들어가요.','빨리 넣을수록 점수가 높아요. 점점 빨라져요!'],
 init(A){A.r=-1;A.boxes=[];this.round(A)},
 round(A){A.r++;const R=A.cfg.rounds[A.r];if(!R)return A.win();A.R=R;A.q=mix(R.it.map(x=>[...x]));A.n0=A.q.length;A.boxes=[];A.gap=.5;A.ask(R.bins.length<3?R.bins.join(' / '):R.bins.join(' · ')+' 가운데 어디?');if(A.r)A.pop('새로운 분류!')},
 bx:(A,k)=>{const n=A.R.bins.length,w=Math.min(A.W,760)/n;return[A.W/2-w*n/2+w*(k+.5),w]},
 send(A,k){if(k>=A.R.bins.length)return;const b=A.boxes.filter(b=>b.to===undefined).sort((a,c)=>c.y-a.y)[0];if(!b)return;b.to=k;sfx.jump()},
 down(A,x){let b=0;A.R.bins.forEach((_,k)=>{if(Math.abs(this.bx(A,k)[0]-x)<Math.abs(this.bx(A,b)[0]-x))b=k});this.send(A,b)},
 key(A,k){if(+k)this.send(A,+k-1);const n=A.R.bins.length;if(k==='l')this.send(A,0);if(k==='r')this.send(A,n-1);if(k==='d'&&n===3)this.send(A,1)},
 size(A){A.boxes.forEach(b=>b.x=A.W/2)},revive(A){A.boxes.forEach(b=>{if(b.to===undefined)A.q.push(b.it)});A.boxes=[];A.gap=.6},
 step(A,dt){const p=1-A.q.length/A.n0,floor=A.H-A.f*4.6,len=floor-A.top;A.gap-=dt;
  if(A.gap<=0&&A.q.length&&A.boxes.filter(b=>b.to===undefined).length<A.lv+1){A.boxes.push({it:A.q.shift(),x:A.W/2,y:A.top-20,w:rnd(0,6)});A.gap=(2.3-p*.9)*[1,1,.8][A.lv]}
  for(const b of A.boxes){b.w+=dt;if(b.to===undefined){b.y+=len/(5.4-p*1.7)*dt;if(b.y>floor){b.dead=1;A.hurt(b.x,floor,b.it[0]+' → '+A.R.bins[b.it[1]],`‘${b.it[0]}’ → ${A.R.bins[b.it[1]]}`,1);this.again(A,b)}}
   else{const x=this.bx(A,b.to)[0];b.x+=(x-b.x)*Math.min(1,dt*13);b.y+=Math.max(900,A.H*1.5)*dt;if(b.y>floor){b.dead=1;b.x=x;const k=b.it[1];if(b.to===k){A.good(x,floor,'',80);A.lit=[k,.4]}else{A.hurt(x,floor,b.it[0]+' → '+A.R.bins[k],`‘${b.it[0]}’ → ${A.R.bins[k]}`,1);this.again(A,b)}}}}
  if(A.lit&&(A.lit[1]-=dt)<0)A.lit=null;A.boxes=A.boxes.filter(b=>!b.dead);if(!A.q.length&&!A.boxes.length&&A.run)this.round(A)},
 again(A,b){if(!b.it[2]){b.it[2]=1;A.q.push(b.it)}},
 draw(A,g){const{W,H,f}=A,h=A.cfg.skin==='heart';g.fillStyle=h?'#ffb9a3':'#b9d7ec';g.fillRect(-20,-20,W+40,H+40);
  g.fillStyle=h?'#f59c83':'#97c0de';for(let i=0;i<8;i++){const y=((i*H/6+A.t*46)%(H*1.33))-H*.16;g.beginPath();g.moveTo(-20,y);g.lineTo(W/2,y+f*2.4);g.lineTo(W+20,y);g.lineTo(W+20,y+f*1.5);g.lineTo(W/2,y+f*3.9);g.lineTo(-20,y+f*1.5);g.fill()}
  const w0=Math.min(W*.8,420);rr(g,W/2-w0/2,-20,w0,H,0,'#ffffff4a');for(const k of[-1,1])rr(g,W/2+k*w0/2-5,-20,10,H,0,'#17324a');
  const C=['#1b627c','#a34a12','#12664f'];A.R.bins.forEach((b,k)=>{const[x,w]=this.bx(A,k),y=H-f*4.2,l=A.lit&&A.lit[0]===k?f*.4:0;rr(g,x-w/2+5,y-l,w-10,f*5.5,f*.6,C[k]);rr(g,x-w/2+14,y-l+f*.45,w-28,f*.55,f*.3,'#17324a');pill(g,b,x,y-l+f*2.3,w-14,f*1.35,C[k],'#fff')});
  const low=A.boxes.filter(b=>b.to===undefined).sort((a,b)=>b.y-a.y)[0];
  for(const b of A.boxes){g.save();g.translate(b.x,b.y);g.rotate(Math.sin(b.w*2.4)*.03);pill(g,b.it[0],0,0,Math.min(W*.74,390),f*1.4,b===low?'#ffc64a':'#fffdf6','#17324a',{st:'#17324a',lw:3});g.restore()}}};

// 3. 베기: 나쁜 말풍선만 가른다
ENG.slash={lv:['천천히 떠오르고 목숨이 7개예요. 말이 하나나 둘씩 나와요.','보통 빠르기, 목숨 5개예요.','빠르게 떠오르고 목숨이 3개예요. 처음부터 여러 말이 섞여 나와요.'],life:5,how:c=>[`${J(c.cut,'이','가')} 보이면 손가락으로 쓱 베어요. 마우스는 누른 채 그어요.`,`${J(c.keep,'은','는')} 베지 말고 그대로 두세요.`,'베어야 할 말을 놓쳐도 목숨이 줄어요.'],
 init(A){const c=A.cfg;A.q=[];const b=mix(c.bad),g=mix(c.good);while(b.length||g.length){const t=(Math.random()*(b.length+g.length)<b.length)?[b.pop(),1]:[g.pop(),0];A.q.push(t)}A.n0=A.q.length;A.bb=[];A.gap=.5;A.trail=[];A.half=[];A.ask(`‘${c.cut}’만 베세요!`)},
 revive(A){A.bb.forEach(b=>A.q.push([b.s,b.bad,b.re]));A.bb=[]},size(A,w){A.bb.forEach(b=>b.x*=A.W/w)},
 down(A,x,y){this.move(A,x,y,x-1,y)},
 move(A,x,y,ox,oy){A.trail.push({x,y,t:.16});for(const b of A.bb){if(b.cut)continue;const w=b.w/2,h=b.h/2;let hit=false;for(let i=0;i<=8;i++){const px=ox+(x-ox)*i/8,py=oy+(y-oy)*i/8;if(Math.abs(px-b.x)<w&&Math.abs(py-b.y)<h){hit=true;break}}if(!hit)continue;b.cut=true;sfx.cut();A.half.push({...b,t:.7,a:Math.atan2(y-oy,x-ox)});if(b.bad)A.good(b.x,b.y,'',80);else A.hurt(b.x,b.y,`${b.s} → ${A.cfg.keep}`,`‘${b.s}’ → ${A.cfg.keep}`,1)}},
 step(A,dt){const p=1-A.q.length/A.n0,max=[p<.5?1:2,p<.25?1:p<.6?2:3,p<.15?2:3][A.lv];A.gap-=dt;
  if(A.gap<=0&&A.q.length&&A.bb.length<max){const[s,bad,re]=A.q.shift(),w=Math.min(A.W*.62,290);let sl=mix([0,1,2]).find(k=>!A.bb.some(b=>b.sl===k));A.bb.push({s,bad,re,sl,t:0,D:6-p*1.3,x0:A.W/2+(sl-1)*Math.max(0,Math.min(A.W*.3,(A.W-w)/2)),x:0,y:A.H+60,w,h:50,dx:rnd(-20,20)});A.gap=1.25-p*.35}
  for(const b of A.bb){b.t+=dt;const u=b.t/b.D,top=A.top+60+b.sl*A.f*2.2;b.y=A.H+60-(A.H+60-top)*(4*u*(1-u))**.8;b.x=b.x0+b.dx*Math.sin(b.t*1.6);if(u>=1){b.cut=true;if(b.bad){A.hurt(b.x,A.H-30,`${b.s} → ${A.cfg.cut}`,`놓쳤어요! ‘${b.s}’ → ${A.cfg.cut}`,1);if(!b.re)A.q.push([b.s,1,1])}else{A.score+=30;A.right++;A.total++;A.star(0)}}}
  A.bb=A.bb.filter(b=>!b.cut);A.trail=A.trail.filter(t=>(t.t-=dt)>0);A.half=A.half.filter(h=>(h.t-=dt)>0);if(!A.q.length&&!A.bb.length&&A.run)A.win()},
 draw(A,g){const{W,H,f}=A,n=A.cfg.skin==='night';g.fillStyle=n?'#e8824a':'#134c61';g.fillRect(-20,-20,W+40,H+40);
  if(n){circ(g,W*.5,H*.42,Math.min(W,H)*.36,'#ffc64a');for(let l=0;l<3;l++){g.fillStyle=['#b9532b','#8a3a26','#56243a'][l];g.beginPath();g.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=16)g.lineTo(x,H*(.72+l*.09)-Math.abs(Math.sin(x*.006*(l+1)+l*2))*H*.09);g.lineTo(W+20,H+20);g.fill()}for(const x of[.08,.9]){g.fillStyle='#56243a';for(let i=0;i<5;i++)g.fillRect(W*x+i%2*3,H*.95-i*H*.1,f*.5,H*.094)}}
  else{g.strokeStyle='#2c7c96';g.lineWidth=2;for(let i=0;i<9;i++){const y=((i*H/8+A.t*30)%H);g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let i=0;i<14;i++){const x=(i*137)%W,y=((i*91-A.t*40*(1+i%3))%H+H)%H;rr(g,x,y,f*(2+i%3),f*1.5,6,'#1b627c')}}
  for(const b of A.bb){const r=pill(g,b.s,b.x,b.y,b.w,f*1.35,'#fffdf6','#17324a',{st:'#17324a',lw:3});b.w=Math.max(r[0],120);b.h=r[1]+10}
  for(const h of A.half)for(const k of[-1,1]){g.save();g.globalAlpha=h.t/.7;const d=(.7-h.t);g.translate(h.x+k*d*90,h.y+d*d*500);g.rotate(k*d*.9);g.beginPath();g.rect(k<0?-W:0,-H,W,H*2);g.clip();pill(g,h.s,0,0,h.w,f*1.35,h.bad?'#ffc64a':'#ffb09c','#17324a',{st:'#17324a'});g.restore()}
  if(A.trail.length>1){g.strokeStyle='#fff';g.lineCap='round';for(let i=1;i<A.trail.length;i++){g.lineWidth=A.trail[i].t*60;g.beginPath();g.moveTo(A.trail[i-1].x,A.trail[i-1].y);g.lineTo(A.trail[i].x,A.trail[i].y);g.stroke()}}}};

// 4. 미로
const DR={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]};
ENG.maze={lv:['느린 술래가 둘, 목숨이 5개예요. 술래를 잡을 시간도 길어요.','술래 셋, 목숨 3개예요.','빠른 술래가 셋, 목숨이 2개예요. 술래를 잡을 시간이 짧아요.'],how:c=>['가고 싶은 쪽으로 화면을 밀면 계속 달려요. 컴퓨터는 화살표 키',`위의 설명에 맞는 이름표를 찾아가요. ${c.ghost}은 피하세요.`,`정답을 찾으면 잠깐 동안 ${c.ghost}을 잡을 수 있어요!`],
 init(A){A.list=mix(A.cfg.deck).map(quiz);A.i=-1;this.build(A);this.next(A)},
 build(A){const aw=A.W-12,ah=A.H-A.top-12,ph=aw<ah;let C=ph?11:lim(Math.floor(aw/(ah/11)/2)*2-1,13,21),R=ph?lim(Math.floor(ah/(aw/11)/2)*2-1+(0),11,17):11;if(R%2===0)R--;if(C%2===0)C--;
  const m=Array.from({length:R},()=>Array(C).fill(1)),S=[[1,1]];m[1][1]=0;while(S.length){const[x,y]=S[S.length-1],o=mix(Object.values(DR)).find(([a,b])=>m[y+b*2]?.[x+a*2]===1);if(!o){S.pop();continue}m[y+o[1]][x+o[0]]=0;m[y+o[1]*2][x+o[0]*2]=0;S.push([x+o[0]*2,y+o[1]*2])}
  for(let y=1;y<R-1;y++)for(let x=1;x<C-1;x++)if(m[y][x]){const h=!m[y][x-1]&&!m[y][x+1]&&m[y-1][x]&&m[y+1][x],v=!m[y-1][x]&&!m[y+1][x]&&m[y][x-1]&&m[y][x+1];if((h||v)&&Math.random()<.34)m[y][x]=0}
  for(let y=1;y<R;y+=2)for(let x=1;x<C;x+=2){const w=Object.values(DR).filter(([a,b])=>m[y+b][x+a]&&x+a>0&&x+a<C-1&&y+b>0&&y+b<R-1),o=Object.values(DR).filter(([a,b])=>!m[y+b][x+a]).length;if(o<2&&w.length){const[a,b]=mix(w)[0];m[y+b][x+a]=0}}
  A.m=m;A.C=C;A.R=R;A.dots=new Set;for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(!m[y][x])A.dots.add(x+','+y);
  const c=[Math.floor(C/4)*2+1,Math.floor(R/4)*2+1];A.home=c;A.me={x:c[0],y:c[1],d:null,p:0};A.want=null;A.gh=[[1,1],[C-2,1],[C-2,R-2]].slice(0,A.lv?3:2).map((p,k)=>({x:p[0],y:p[1],h:p,d:null,p:0,k}));A.fear=0;A.safe=2.5;this.fit(A)},
 fit(A){A.s=Math.min((A.W-12)/A.C,(A.H-A.top-10)/A.R);A.ox=(A.W-A.s*A.C)/2;A.oy=A.top+(A.H-A.top-A.s*A.R)/2},
 size(A,w,h){if((w<h)!==(A.W<A.H)){this.build(A);this.place(A)}this.fit(A)},
 next(A,wait){A.i++;A.qz=A.list[A.i];if(!A.qz)return A.win();A.ask(A.qz.q,wait);this.place(A)},
 place(A){const cells=[];for(let y=1;y<A.R;y+=2)for(let x=1;x<A.C;x+=2)if(Math.abs(x-A.me.x)+Math.abs(y-A.me.y)>4)cells.push([x,y]);const from=[A.me.x+(A.me.d?A.me.d[0]:0),A.me.y+(A.me.d?A.me.d[1]:0)],far=(c,n)=>A.orb.every(o=>Math.abs(o.y-c[1])>=2&&Math.abs(o.x-c[0])+Math.abs(o.y-c[1])>=n);
  // 틀린 이름표가 정답으로 가는 길을 막지 않는 자리를 찾는다
  for(let t=0;t<60;t++){A.orb=[];A.qz.a.forEach((s,k)=>{let c;for(let n=8;n>=0&&!c;n-=2)c=mix(cells).find(c=>far(c,n)&&!A.orb.some(o=>o.x===c[0]&&o.y===c[1]));A.orb.push({x:c[0],y:c[1],s,k})});if(this.reach(A,from))break}},
 reach(A,f){const g=A.orb.find(o=>o.k===A.qz.ok),Q=[f],S=new Set([f+'']);while(Q.length){const[x,y]=Q.shift();if(x===g.x&&y===g.y)return true;for(const d of Object.values(DR)){const n=[x+d[0],y+d[1]];if(this.free(A,x,y,d)&&!S.has(n+'')&&!A.orb.some(o=>o!==g&&o.x===n[0]&&o.y===n[1])){S.add(n+'');Q.push(n)}}}return false},
 down(A,x,y){A.sw=[x,y]},move(A,x,y){if(!A.sw)return;const a=x-A.sw[0],b=y-A.sw[1];if(Math.max(Math.abs(a),Math.abs(b))<20)return;this.turn(A,Math.abs(a)>Math.abs(b)?(a<0?'l':'r'):(b<0?'u':'d'));A.sw=[x,y]},key(A,k){if(DR[k])this.turn(A,k)},
 turn(A,k){A.want=DR[k];const e=A.me;if(e.d&&e.d[0]===-A.want[0]&&e.d[1]===-A.want[1]){e.x+=e.d[0];e.y+=e.d[1];e.p=1-e.p;e.d=A.want}},
 free:(A,x,y,d)=>A.m[y+d[1]]?.[x+d[0]]===0,
 at:e=>[e.x+(e.d?e.d[0]*e.p:0),e.y+(e.d?e.d[1]*e.p:0)],
 step(A,dt){const e=A.me,F=this.free,pr=A.i/A.list.length;let v=6.2*dt;
  while(v>0){if(!e.d){const n=A.want&&F(A,e.x,e.y,A.want)?A.want:null;if(!n)break;e.d=n;e.p=0}const m=Math.min(v,1-e.p);e.p+=m;v-=m;if(e.p>=.9999){e.x+=e.d[0];e.y+=e.d[1];e.p=0;if(A.dots.delete(e.x+','+e.y))A.score+=2;const o=A.orb.find(o=>o.x===e.x&&o.y===e.y);if(o){this.eat(A,o);if(!A.run)return}e.d=A.want&&F(A,e.x,e.y,A.want)?A.want:F(A,e.x,e.y,e.d)?e.d:null}}
  A.fear-=dt;const[mx,my]=this.at(e);
  for(const q of A.gh){if(q.out>0){q.out-=dt;continue}if(!q.d||q.p>=1){if(q.d){q.x+=q.d[0];q.y+=q.d[1]}q.p=0;const o=Object.values(DR).filter(d=>F(A,q.x,q.y,d)&&!(q.d&&d[0]===-q.d[0]&&d[1]===-q.d[1])),L=o.length?o:Object.values(DR).filter(d=>F(A,q.x,q.y,d)),D=d=>Math.hypot(q.x+d[0]-mx,q.y+d[1]-my);q.d=Math.random()<[.62,.45,.3][q.k]?L.sort((a,b)=>(D(a)-D(b))*(A.fear>0?-1:1))[0]:mix(L)[0]}
   q.p+=(A.fear>0?2.4:(3.5+pr*.9)*[.9,1,1.15][A.lv])*dt;const[x,y]=this.at(q);if(Math.hypot(x-mx,y-my)<.65){if(A.fear>0){q.x=q.h[0];q.y=q.h[1];q.d=null;q.p=0;q.out=3;A.score+=50;A.star(0);A.pop('잡았다!')}else if(A.safe<=0){A.hurt(A.ox+(mx+.5)*A.s,A.oy+(my+.5)*A.s);Object.assign(e,{x:A.home[0],y:A.home[1],d:null,p:0});A.want=null;A.safe=2.5;return}}}},
 eat(A,o){const x=A.ox+(o.x+.5)*A.s,y=A.oy+(o.y+.5)*A.s,q=A.qz;if(o.k===q.ok){A.good(x,y,'');A.fear=[6,4.5,3][A.lv];this.next(A)}else{A.orb=A.orb.filter(z=>z!==o);A.miss.includes(q.key)||A.miss.push(q.key);A.hurt(x,y,q.key,`${o.s}, 아니에요. 다시 찾아요!`,1)}},
 draw(A,g){const{W,H,s,ox,oy}=A,c=A.cfg.skin==='cell';g.fillStyle=c?'#f3a7b5':'#9ccfc0';g.fillRect(-20,-20,W+40,H+40);
  for(let y=0;y<A.R;y++)for(let x=0;x<A.C;x++){const X=ox+x*s,Y=oy+y*s;if(!A.m[y][x]){g.fillStyle=c?'#fde3e4':'#fff8e2';g.fillRect(X-.5,Y-.5,s+1,s+1)}}
  for(let y=0;y<A.R;y++)for(let x=0;x<A.C;x++)if(A.m[y][x]){const X=ox+x*s,Y=oy+y*s;if(c){circ(g,X+s/2,Y+s/2,s*.52,'#c2566f');circ(g,X+s*.4,Y+s*.4,s*.16,'#e58c9d')}else{const h=(x*7+y*13)%3;rr(g,X+1,Y+1,s-2,s-2,s*.14,['#1b627c','#a34a12','#4a4f63'][h]);g.fillStyle='#ffffff70';g.fillRect(X+s*.25,Y+s*.25,s*.18,s*.18);g.fillRect(X+s*.57,Y+s*.25,s*.18,s*.18);g.fillRect(X+s*.25,Y+s*.57,s*.18,s*.18)}}
  for(const d of A.dots){const[x,y]=d.split(',');circ(g,ox+(+x+.5)*s,oy+(+y+.5)*s,s*.08,c?'#c2566f':'#a86a2b')}
  for(const o of A.orb)circ(g,ox+(o.x+.5)*s,oy+(o.y+.5)*s,s*(.36+.06*Math.sin(A.t*6)),'#ffc64a');
  for(const q of A.gh){if(q.out>0)continue;const[x,y]=this.at(q),X=ox+(x+.5)*s,Y=oy+(y+.5)*s,r=s*.42,col=A.fear>0?(A.fear<1.3&&Math.floor(A.t*8)%2?'#fffdf6':'#7fb7d6'):['#4b2a78','#6b3fa0','#8a3b6b'][q.k];if(c){g.fillStyle=col;g.beginPath();g.arc(X,Y-r*.1,r,Math.PI,0);g.lineTo(X+r,Y+r);for(let i=1;i<=4;i++)g.lineTo(X+r-i*r/2,Y+(i%2?r*.65:r));g.fill()}else{rr(g,X-r,Y-r*.7,r*2,r*1.6,r*.3,col);g.fillStyle=col;g.fillRect(X-r*.08,Y-r*1.2,r*.16,r*.5);circ(g,X,Y-r*1.2,r*.2,'#ff5a3c')}for(const k of[-1,1]){circ(g,X+k*r*.4,Y-r*.05,r*.27,'#fff');circ(g,X+k*r*.4+(q.d?q.d[0]:0)*r*.1,Y,r*.13,'#17324a')}}
  if(!(A.safe>0&&A.safe<2.4&&Math.floor(A.t*12)%2)){const[x,y]=this.at(A.me),X=ox+(x+.5)*s,Y=oy+(y+.5)*s;if(A.fear>0)circ(g,X,Y,s*.62,'#fff3a8b0');circ(g,X,Y,s*.52,'#17324a');face(g,X,Y,s*.42,A.look)}
  for(const o of A.orb){const X=ox+(o.x+.5)*s,w=Math.max(s*3.4,96);pill(g,o.s,lim(X,ox+w/2,ox+s*A.C-w/2),oy+(o.y+.5)*s-s*.62,w,lim(s*.5,14,20),'#17324a','#fff',{st:'#ffc64a',lw:2})}}};

// 5. 쏘기
ENG.shoot={lv:['말풍선이 천천히 내려오고 목숨이 7개예요.','보통 빠르기, 목숨 5개예요.','말풍선이 빠르게 많이 내려오고 목숨이 3개예요. 마지막 상대도 자주 공격해요.'],how:c=>['화면을 누르면 그 자리로 가서 쏘아요. 누른 채 움직이면 계속 쏘아요. 컴퓨터는 ← → 와 스페이스','고정 관념 말풍선만 쏘고, 모두에게 괜찮은 말은 지나가게 두세요.',`마지막에 ${c.boss}이 나타나요. 정답 방패를 쏘세요!`],life:5,
 init(A){const c=A.cfg;A.q=mix([...c.bad.map(s=>({s,bad:1})),...c.good.map(s=>({s,bad:0}))]);A.n0=A.q.length;A.en=[];A.sh=[];A.x=A.tx=A.W/2;A.cd=0;A.gap=.4;A.boss=null;A.fall=[];A.stars=Array.from({length:60},()=>[Math.random(),Math.random(),Math.random()]);A.ask('고정 관념 말풍선만 쏘세요!')},
 size(A,w){A.x*=A.W/w;A.tx=A.x;A.en.forEach(e=>e.x*=A.W/w)},revive(A){A.en.forEach(e=>e.y<A.H*.5||(e.y=A.H*.3));A.fall=[]},
 fire(A){if(A.cd>0)return;A.cd=.3;A.sh.push({x:A.x,y:A.H-A.f*3.2});sfx.pew()},
 down(A,x){A.tx=x;A.press=1},move(A,x){A.tx=x},up(A){A.press=0},
 step(A,dt){const W=A.W,H=A.H,f=A.f,p=1-A.q.length/A.n0;A.cd-=dt;if(A.keys.l)A.tx=A.x-60;if(A.keys.r)A.tx=A.x+60;const d=lim(A.tx,24,W-24)-A.x;A.x+=lim(d,-dt*W*1.9-6,dt*W*1.9+6);if((A.press&&Math.abs(d)<14)||A.keys.f){this.fire(A);A.one=0}else if(A.press)A.one=1;else if(A.one&&Math.abs(d)<14){this.fire(A);A.one=0}
  
  A.sh.forEach(s=>s.y-=H*1.25*dt);
  if(!A.boss){A.gap-=dt;if(A.q.length&&A.gap<=0&&A.en.length<2+A.lv+(W>700?1:0)){const w=Math.min(W*.47,250),e=A.q.shift();let k=A.side=((A.side??0)+1)%2;A.en.push({...e,w,h:50,x:k?W*.27:W*.73,bx:k?W*.27:W*.73,y:A.top+A.f*1.6,t:rnd(0,6)});A.gap=(1.75-p*.55)*[1.15,1,.8][A.lv]}
   for(const e of A.en){e.t+=dt;e.y+=(H-A.top)/(9.4-p*2.4)*dt;e.x=lim(e.bx+Math.sin(e.t*1.1)*W*.05,e.w/2,W-e.w/2);for(const s of A.sh)if(!s.d&&Math.abs(s.x-e.x)<e.w/2+3&&Math.abs(s.y-e.y)<e.h/2+8){s.d=1;e.d=1;if(e.bad)A.good(e.x,e.y,'',80);else A.hurt(e.x,e.y,e.s+' → 모두에게 괜찮은 말',`‘${e.s}’ → 괜찮은 말`,1);break}
    if(!e.d&&e.y>H-f*3.4){e.d=1;if(e.bad){A.hurt(e.x,e.y,e.s+' → 고정 관념',`놓쳤어요! ‘${e.s}’ → 고정 관념`,1);if(!e.re)A.q.push({s:e.s,bad:1,re:1})}else{A.score+=30;A.right++;A.total++;A.star(0)}}}
   A.en=A.en.filter(e=>!e.d);if(!A.q.length&&!A.en.length&&A.run){A.boss={x:W/2,t:0,i:-1,hit:0,drop:2,intro:1.4};A.pop(A.cfg.boss+'!');A.bq=mix(A.cfg.deck);this.bnext(A)}}
  else{const b=A.boss;b.t+=dt;b.hit-=dt;b.intro-=dt;b.x=W/2+Math.sin(b.t*.8)*W*.16;if(b.intro<0){b.drop-=dt;if(b.drop<=0){b.drop=(1.25-b.i*.12)*[1.5,1,.75][A.lv];A.fall.push({x:b.x+rnd(-60,60),y:A.top+f*6,vx:(A.x-b.x)*.35})}}
   b.lab=b.q.a.map((s,k)=>({k,s,x:W/2+(k-1)*Math.min(W*.325,240)+Math.sin(b.t*1.1)*W*.012,y:A.top+f*9.5}));const w=Math.min(W*.31,225);
   if(b.intro<0)for(const s of A.sh)for(const l of b.lab)if(!s.d&&!b.gone?.includes(l.k)&&Math.abs(s.x-l.x)<w/2&&Math.abs(s.y-l.y)<f*2){s.d=1;if(l.k===b.q.ok){b.hit=.5;A.good(b.x,A.top+f*4,'',200);this.bnext(A)}else{b.gone=[...(b.gone||[]),l.k];A.hurt(l.x,l.y,b.q.key,'막혔다! 다른 방패를 노려요',1)}if(!A.run)return;break}}
  for(const q of A.fall){q.y+=H*.42*dt;q.x+=q.vx*dt;if(!q.d&&A.safe<=0&&Math.abs(q.x-A.x)<f*1.1&&Math.abs(q.y-(H-f*2))<f*1.2){q.d=1;A.hurt(A.x,H-f*2)}}
  A.fall=A.fall.filter(q=>!q.d&&q.y<H+30);A.sh=A.sh.filter(s=>!s.d&&s.y>A.top-20)},
 bnext(A){const b=A.boss;b.i++;b.gone=[];const q=A.bq[b.i];if(!q)return A.win();b.q=quiz(q);A.sh=[];A.ask(q[0])},
 draw(A,g){const{W,H,f}=A;g.fillStyle='#35205c';g.fillRect(-20,-20,W+40,H+40);for(const s of A.stars)circ(g,s[0]*W,((s[1]+A.t*.05*(1+s[2]*2))%1)*H,1+s[2]*1.8,'#d8c8ff');circ(g,W*.86,H*.34,f*3,'#e2743a');circ(g,W*.86-f,H*.34-f*.7,f*.8,'#c95d26');
  for(const e of A.en){const r=pill(g,e.s,e.x,e.y,e.w,f*1.18,'#fffdf6','#17324a',{st:'#ffc64a',lw:3});e.h=r[1];poly(g,'#fffdf6',[e.x-8,e.y+r[1]/2-1],[e.x+8,e.y+r[1]/2-1],[e.x-10,e.y+r[1]/2+11])}
  const b=A.boss;if(b&&b.q){const y=A.top+f*4,r=f*3.4,c=b.hit>0?'#ffb09c':'#b8321f';for(let i=0;i<10;i++){const a=i*.628+b.t*.4;poly(g,'#7c1f12',[b.x+Math.cos(a-.2)*r,y+Math.sin(a-.2)*r],[b.x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35],[b.x+Math.cos(a+.2)*r,y+Math.sin(a+.2)*r])}circ(g,b.x,y,r,c);for(const k of[-1,1]){circ(g,b.x+k*r*.38,y-r*.1,r*.25,'#fff');circ(g,b.x+k*r*.38,y-r*.03,r*.11,'#17324a');g.strokeStyle='#17324a';g.lineWidth=r*.12;g.beginPath();g.moveTo(b.x+k*r*.12,y-r*.28);g.lineTo(b.x+k*r*.68,y-r*.55);g.stroke()}g.beginPath();g.arc(b.x,y+r*.65,r*.3,Math.PI*1.1,Math.PI*1.9);g.stroke();
   const w=Math.min(W*.31,225);(b.lab||[]).forEach(l=>{if(!b.gone.includes(l.k))pill(g,l.s,l.x,l.y,w,f*1.15,'#1b627c','#fff',{full:1,st:'#ffc64a',lw:3})})}
  for(const q of A.fall){circ(g,q.x,q.y,f*.6,'#ff7a4d');circ(g,q.x-f*.15,q.y-f*.15,f*.22,'#ffd9b0')}
  for(const s of A.sh)rr(g,s.x-3,s.y-14,6,24,3,'#ffe27a');
  if(!(A.safe>0&&Math.floor(A.t*14)%2)){const x=A.x,y=H-f*1.9;poly(g,'#ff8a3c',[x-f*.4,y+f*.9],[x,y+f*(1.5+Math.random()*.5)],[x+f*.4,y+f*.9]);poly(g,'#1b627c',[x-f*1.7,y+f*.95],[x-f*.6,y-f*.1],[x+f*.6,y-f*.1],[x+f*1.7,y+f*.95]);rr(g,x-f*.72,y-f*1.5,f*1.44,f*2.5,f*.72,'#fffdf6');circ(g,x,y-f*.45,f*.52,'#9fd8ea');face(g,x,y-f*.4,f*.38,A.look)}}};
ENG.shoot.up=A=>{if(A.press&&Math.abs(A.tx-A.x)>=14)A.one=1;A.press=0};

// 6. 점프: 저절로 뛰고 좌우로 움직인다. 정답 발판만 튼튼하다
ENG.jump={lv:['천천히 뛰고 목숨이 5개예요. 발판이 넓어요.','보통 빠르기, 목숨 3개예요.','빠르게 뛰고 목숨이 2개예요. 발판이 좁고 많이 움직여요.'],how:c=>['주인공은 저절로 뛰어요. 화면을 누른 쪽으로 움직여요. 컴퓨터는 ← →','이름표가 붙은 발판 가운데 정답만 튼튼해요. 틀린 발판은 부서져요.',`아래에서 올라오는 ${c.wave}에 닿지 마세요!`],
 init(A){const d=A.cfg.deck;A.list=(A.cfg.order?d:mix(d)).map(quiz);A.i=-1;A.gp=Math.min(A.H*.15,A.f*6);A.V=Math.sqrt(2*A.gp*13.6*A.gp*1.75);A.G=13.6*A.gp;A.pl=[{x:A.W/2,y:0,w:A.W*2,k:'n'}];A.st=[];A.x=A.W/2;A.y=-10;A.vy=-A.V;A.vx=0;A.cam=0;A.wave=A.H*.42;A.gy=0;A.face=1;this.next(A)},
 next(A,wait){A.i++;const q=A.list[A.i];if(!q)return;A.qz=q;A.ask(q.q,wait);const g=A.gp,W=A.W,F=Math.min(W,620),L=W/2-F/2;let y=A.gy;
  for(let i=0;i<3;i++){y-=g*(1.15);const x=L+rnd(.2,.8)*F;A.pl.push({x,y,w:Math.max(74,F*.24)*[1.3,1,.82][A.lv],k:Math.random()<[.1,.35,.6][A.lv]+A.i*.03?'m':'p',t:rnd(0,6),bx:x});if(Math.random()<.7)A.st.push({x:L+rnd(.12,.88)*F,y:y-g*.6})}
  y-=g*1.15;A.pl.push({x:W/2,y,w:F,k:'n'});y-=g*1.25;const w=F*.31;q.a.forEach((s,k)=>A.pl.push({x:L+F*(k+.5)/3,y,w,k:'q',s,o:k===q.ok,q}));A.gy=y},
 size(A,w,h){const s=A.W/w;A.pl.forEach(p=>{p.x=A.W/2+(p.x-w/2)*Math.min(1,s);if(p.bx)p.bx=p.x;p.w*=Math.min(1,s)});A.x=A.W/2;A.st=[]},
 revive(A){this.save(A)},
 save(A){const b=A.pl.filter(p=>!p.d&&p.k!=='q'&&p.y<A.cam+A.H*.2&&p.y>A.cam-A.H*.3).sort((a,b)=>b.y-a.y)[0];if(b){A.x=lim(b.x,30,A.W-30);A.y=b.y-A.gp*.3}else A.y=A.cam;A.vy=-A.V;A.wave=Math.max(A.wave,A.cam+A.H*.62);A.safe=1.8},
 step(A,dt){const W=A.W,H=A.H,f=A.f;let tx=0;if(A.ptr)tx=lim((A.ptr.x-A.x)/50,-1,1);if(A.keys.l)tx=-1;if(A.keys.r)tx=1;A.vx+=(tx*Math.min(W*1.5,820)-A.vx)*Math.min(1,dt*12);A.x=lim(A.x+A.vx*dt,16,W-16);if(Math.abs(A.vx)>20)A.face=Math.sign(A.vx);
  const oy=A.y;A.vy+=A.G*dt;A.y+=A.vy*dt;
  for(const p of A.pl){if(p.k==='m'){p.t+=dt;p.x=p.bx+Math.sin(p.t*1.3)*Math.min(W,620)*.14}if(p.d){p.y+=(p.v=(p.v||0)+1400*dt)*dt;continue}
   if(A.vy>0&&oy<=p.y+1&&A.y>=p.y&&Math.abs(A.x-p.x)<p.w/2+f*.35){A.y=p.y;A.vy=-A.V;A.sq=.16;
    if(p.k==='q'&&p.q===A.qz&&!p.used){const X=A.x,Y=p.y-A.cam+H*.6;if(p.o){A.pl.forEach(z=>{if(z.k==='q'&&z.q===p.q)z.used=true});A.vy=-A.V*1.32;A.good(X,Y,'');if(A.i>=A.list.length-1){A.win();return}this.next(A)}else{p.d=1;A.vy=60;A.hurt(X,Y,p.q.key,`${p.s}, 아니에요!`,1);if(!A.run)return}}else sfx.jump();break}}
  for(const s of A.st)if(!s.d&&Math.hypot(s.x-A.x,s.y-(A.y-f))<f*1.7){s.d=1;A.star()}
  A.cam=Math.min(A.cam,A.y);const c=A.cam;A.wave=Math.min(A.wave-(A.gp*(.28+.02*A.i)*[.7,1,1.2][A.lv])*dt,c+H*.52);
  if(A.y>A.wave+4&&A.safe<=0){A.hurt(A.x,H*.92,'',A.cfg.wave+'에 닿았어요!');if(A.run)this.save(A)}else if(A.y>A.wave+f*2)this.save(A);
  A.sq-=dt;A.pl=A.pl.filter(p=>p.y<A.cam+H);A.st=A.st.filter(s=>!s.d&&s.y<A.cam+H)},
 draw(A,g){const{W,H,f}=A,Y=y=>y-A.cam+H*.6,p=Math.min(3.99,A.i/A.list.length*4),k=Math.floor(p),life=A.cfg.skin==='life';
  g.fillStyle=(life?['#ffd9b0','#ffe08a','#a9dbe8','#c9b8e8']:['#cfe6a8','#e7c9a0','#a9d3ea','#6f7fd0'])[k];g.fillRect(-20,-20,W+40,H+40);
  const o=A.cam*.25;for(let i=-1;i<6;i++){const y=((i*H*.3-o)%(H*1.5)+H*1.5)%(H*1.5)-H*.2,x=((i*173+900)%100)/100*W;g.globalAlpha=.5;if(life){g.strokeStyle='#fffdf6';g.lineWidth=f*.35;g.beginPath();g.arc(x,y,f*3,0,7);g.stroke();g.beginPath();g.moveTo(x,y);g.lineTo(x,y-f*2);g.moveTo(x,y);g.lineTo(x+f*1.4*Math.cos(A.t*.6+i),y+f*1.4*Math.sin(A.t*.6+i));g.stroke()}
   else if(k===0){for(let j=0;j<4;j++)poly(g,'#7da34f',[x+j*f*1.3,y],[x+j*f*1.3+f*.5,y-f*3],[x+j*f*1.3+f,y])}else if(k===1){rr(g,x,y-f*3,f*4.6,f*4,4,'#a86a4a');rr(g,x+f*3,y-f*6,f*1.1,f*4,3,'#8a5136');circ(g,x+f*3.6,y-f*6.6,f*.9,'#fffdf6')}else if(k===2){rr(g,x,y-f*3,f*5,f*3.4,8,'#1b627c');rr(g,x+f*.4,y-f*2.6,f*4.2,f*2.5,5,'#e3f0f1')}else{circ(g,x,y,f*1.7,'#ffc64a');g.strokeStyle='#fffdf6';g.lineWidth=3;g.beginPath();g.ellipse(x,y,f*3,f*.8,-.3,0,7);g.stroke()}}g.globalAlpha=1;
  for(const s of A.st)circ(g,s.x,Y(s.y),f*.55,'#ffc64a'),circ(g,s.x,Y(s.y),f*.3,'#fff3a8');
  for(const q of A.pl){const y=Y(q.y);if(y<-40||y>H+40)continue;if(q.k==='q'){const h=pill(g,q.s,q.x,y+f*1.15,q.w,f*1.12,q.used?(q.o?'#12664f':'#8b93a0'):'#17324a','#fff',{full:1,st:'#fffdf6',lw:3});q.h=h}else{rr(g,q.x-q.w/2,y,q.w,f*.75,f*.35,q.k==='n'?'#fffdf6':q.k==='m'?'#b8321f':'#12664f');rr(g,q.x-q.w/2,y,q.w,f*.28,f*.14,'#ffffff60')}}
  if(!(A.safe>0&&Math.floor(A.t*14)%2)){const s=f*.95,x=A.x,y=Y(A.y),q=A.sq>0?.86:A.vy<0?1.06:1,sh=A.look==='short'?'#1b627c':'#d9641c',up=A.vy<0;g.save();g.translate(x,y);g.scale(A.face/q,q);g.strokeStyle='#38434f';g.lineWidth=s*.42;g.lineCap='round';for(const j of[-1,1]){g.beginPath();g.moveTo(j*s*.3,-s*1.1);g.lineTo(j*s*(up?.35:.6),-s*(up?.15:.4));g.stroke()}rr(g,-s*.65,-s*2.3,s*1.3,s*1.4,s*.4,sh);g.strokeStyle=sh;g.lineWidth=s*.34;for(const j of[-1,1]){g.beginPath();g.moveTo(j*s*.6,-s*2);g.lineTo(j*s*1.15,-s*(up?2.7:1.6));g.stroke()}face(g,0,-s*3.05,s*.85,A.look);g.restore()}
  const wy=Y(A.wave);g.fillStyle='#4b2a78e6';g.beginPath();g.moveTo(-20,H+20);for(let x=-20;x<=W+20;x+=14)g.lineTo(x,wy+Math.sin(x*.03+A.t*4)*7+Math.sin(x*.011-A.t*2)*8);g.lineTo(W+20,H+20);g.fill();if(wy<H-30)pill(g,A.cfg.wave,W/2,Math.min(H-22,wy+34),220,f,'#4b2a78','#fff')}};
}
