// 1차시 헛소문 방어전: 문제를 맞혀 에너지를 모으고 탑을 세워 헛소문을 막는다
{
const {pill,circ,poly,rr,face,mix,rnd,lim,sfx,quiz}=window.ARCH;
const FONT="'Do Hyeon','Malgun Gothic',sans-serif";
window.TOWER1={e:'tower',name:'헛소문 방어전',d:'몸에 대한 헛소문이 몰려와요. 문제를 맞혀 에너지를 모으고, 탑을 세워 만 15세까지 나를 지켜요.',goal:'만 15세까지 지켜 냈어요!',note:'실제로 자라는 때와 속도는 사람마다 달라요. 충분한 영양, 수면, 운동으로 내 몸을 돌봐요. 걱정되면 보건실에서 상담해요.',deck:[
 ['키와 몸무게가 급격하게 늘어나는 현상은?','성장 급등','2차 성징','개인차'],['성장 급등과 관계 깊은 호르몬은?','성장 호르몬','소화 효소','비타민'],
 ['여자의 성장 급등이 시작되는 때는?','10세 전후','15세 전후','18세 전후'],['남자의 성장 급등이 시작되는 때는?','12세 전후','7세 전후','17세 전후'],
 ['몸에 남녀의 특징이 나타나는 현상은?','2차 성징','성장 급등','신체상'],['2차 성징을 일으키는 것은?','성호르몬','백신','비타민'],
 ['자라는 때와 속도가 사람마다 다른 것은?','성장의 개인차','성장 급등','2차 성징'],['성장의 개인차에 영향을 주는 것은?','유전과 영양','혈액형','태어난 요일'],
 ['자신의 신체에 대한 느낌이나 태도는?','신체상','성장 급등','2차 성징'],['긍정적인 신체상을 돕는 행동은?','내 몸을 돌보기','남과 견주기','끼니 거르기'],
 ['수염은 누구에게 나타나는 변화일까?','남자에게','공통으로','여자에게'],['굵어지는 목소리는 누구의 변화일까?','남자에게','공통으로','여자에게'],['넓어지는 어깨와 근육은 누구의 변화일까?','남자에게','공통으로','여자에게'],
 ['여드름은 누구에게 나타나는 변화일까?','공통으로','남자에게','여자에게'],['겨드랑이털은 누구에게 나타나는 변화일까?','공통으로','남자에게','여자에게'],['생식 기관의 발달은 누구의 변화일까?','공통으로','남자에게','여자에게'],
 ['월경은 누구에게 나타나는 변화일까?','여자에게','공통으로','남자에게'],['넓어지는 골반은 누구의 변화일까?','여자에게','공통으로','남자에게'],['유방의 발달은 누구의 변화일까?','여자에게','공통으로','남자에게'],
 ['“나만 안 커.” 친구에게 해 줄 말은?','늦게 클 수도 있어','평생 작을 거야','우유만 마셔'],['목소리가 갈라질 때 도움이 되는 것은?','물 자주 마시기','크게 소리치기','계속 노래하기'],
 ['팔다리만 길어 보이는 까닭은?','부위마다 속도가 달라서','병에 걸려서','운동을 많이 해서'],['친구보다 일찍 자라는 것은?','자연스러운 일','부끄러운 일','고쳐야 할 병'],
 ['성장이 걱정될 때 알맞은 행동은?','보건실에서 상담하기','광고 보고 약 사기','밥 굶기'],['성장 급등은 보통 누가 먼저 시작할까?','여자','남자','모두 같은 날']]};
const TW=[{n:'영양 탑',c:'#e2743a',cost:40,r:2.7,cd:.55,dmg:8,d:'빠르게 쏴요'},{n:'수면 탑',c:'#2f6fb0',cost:50,r:2.5,cd:.9,dmg:5,d:'느리게 해요'},{n:'운동 탑',c:'#12664f',cost:70,r:2.3,cd:1.15,dmg:13,d:'여럿을 때려요'},{n:'상담 탑',c:'#8a3b6b',cost:90,r:4.4,cd:1.5,dmg:36,d:'멀리 세게 쏴요'}];
const RUM=[['우유만 마시면 다 큰대','골고루 먹어야 해요'],['넌 평생 작을걸','자라는 때는 달라요'],['늦으면 이상한 거야','늦어도 자연스러워요'],['여드름은 더러워서 나','호르몬의 영향이에요'],['남들과 비교해 봐','내 속도면 충분해요'],['이 약이면 10cm 커','광고는 확인해요'],['밤새워도 키는 커','잠을 푹 자야 해요']];
const WAVE=[{n:12,k:'a',g:2.3},{n:18,k:'ab',g:1.9},{n:16,k:'aab',g:1.9,boss:1},{n:24,k:'abc',g:1.7},{n:30,k:'abbc',g:1.45},{n:28,k:'abc',g:1.5,boss:1}];
const HP=36,GR=1.72;
const KIND={a:{h:1,v:1.1,s:.42,c:'#6b3fa0',p:2},b:{h:.65,v:1.75,s:.34,c:'#b0417f',p:2},c:{h:2.6,v:.78,s:.55,c:'#3c3f7a',p:4},z:{h:13,v:.62,s:1,c:'#b8321f',p:30}};
const PP=[[.1,-.05],[.1,.2],[.88,.2],[.88,.49],[.12,.49],[.12,.78],[.8,.78],[.8,.9]],PS=[[.3,.345],[.5,.345],[.7,.345],[.3,.635],[.5,.635],[.7,.635],[.5,.07],[.42,.92]];
const LP=[[-.05,.16],[.2,.16],[.2,.86],[.5,.86],[.5,.16],[.8,.16],[.8,.72],[.9,.72]],LS=[[.35,.28],[.35,.5],[.35,.72],[.65,.32],[.65,.54],[.65,.73],[.07,.45],[.93,.36]];
const ico=(g,k,x,y,s)=>{g.lineCap='round';
  if(k===0){circ(g,x-s*.1,y+s*.08,s*.5,'#fffdf6');circ(g,x+s*.2,y+s*.08,s*.45,'#fffdf6');poly(g,'#7fd1b9',[x,y-s*.35],[x+s*.5,y-s*.8],[x+s*.3,y-s*.3])}
  if(k===1){circ(g,x,y,s*.6,'#ffe27a');circ(g,x+s*.28,y-s*.18,s*.52,TW[1].c)}
  if(k===2){rr(g,x-s*.55,y-s*.09,s*1.1,s*.18,2,'#fffdf6');for(const q of[-1,1]){rr(g,x+q*s*.55-s*.13,y-s*.45,s*.26,s*.9,3,'#fffdf6')}}
  if(k===3){rr(g,x-s*.65,y-s*.55,s*1.3,s*.85,s*.25,'#fffdf6');poly(g,'#fffdf6',[x-s*.2,y+s*.25],[x+s*.15,y+s*.25],[x-s*.3,y+s*.7]);for(const q of[-.3,0,.3])circ(g,x+q*s,y-s*.12,s*.09,'#8a3b6b')}};
function fit(g,t,x,y,w,h,f,c,max=2){let L;for(;f>9;f-=.8){g.font=`400 ${f}px ${FONT}`;L=[''];for(const q of t.split(' ')){const n=L[L.length-1]?L[L.length-1]+' '+q:q;if(g.measureText(n).width>w&&L[L.length-1])L.push(q);else L[L.length-1]=n}if(L.length<=max&&L.length*f*1.12<=h&&L.every(q=>g.measureText(q).width<=w))break}
  g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';L.forEach((q,i)=>g.fillText(q,x,y+(i-(L.length-1)/2)*f*1.12))}
window.ENGS.tower={life:5,how:()=>['탑을 고르고 빈 자리(+)를 누르면 탑이 세워져요. 세운 탑을 누르면 강화할 수 있어요.','아래 문제를 맞히면 에너지가 늘어요. 이어 맞히면 더 많이 받아요. 컴퓨터는 숫자 1~3','대왕은 방패가 있어요. 문제를 맞히면 방패가 깨져요!','모두 여섯 물결이에요. 물결을 막을 때마다 한 살씩 자라요.'],
 init(A){Object.assign(A,{en:120,wv:0,on2:false,tw:Array(8).fill(null),mon:[],shot:[],fl:[],buy:0,sel:-1,q:null,qi:0,fb:0,prep:4,spawn:0,left:0,grow:0,msg:''});A.list=mix(A.cfg.deck);this.lay(A);this.newq(A)},
 lay(A){const W=A.W,H=A.H,top=A.top,wide=W>H*1.15;A.wide=wide;if(wide){const pw=lim(W*.34,250,380);A.F={x:0,y:top,w:W-pw,h:H-top};A.P={x:W-pw,y:top,w:pw,h:H-top}}else{const ph=lim(H*.31,196,250);A.F={x:Math.max(0,(W-620)/2),y:top,w:Math.min(W,620),h:H-top-ph};A.P={x:Math.max(0,(W-620)/2),y:H-ph,w:Math.min(W,620),h:ph}}
  const F=A.F;A.u=Math.sqrt(F.w*F.h)/10;const m=([a,b])=>[F.x+a*F.w,F.y+b*F.h];A.path=(wide?LP:PP).map(m);A.slot=(wide?LS:PS).map(m);A.seg=[];let t=0;for(let i=1;i<A.path.length;i++){const d=Math.hypot(A.path[i][0]-A.path[i-1][0],A.path[i][1]-A.path[i-1][1]);A.seg.push(d);t+=d}A.len=t;
  const P=A.P,pd=8,y0=P.y+pd,ih=P.h-pd*2;A.B={shop:[],ans:[]};const s1=wide?Math.min(26,ih*.1):24,s2=wide?ih*.3:ih*.33,s3=wide?ih*.2:ih*.24;A.B.info=[P.x+pd,y0,P.w-pd*2,s1];
  for(let k=0;k<4;k++){const c=wide?2:4,w=(P.w-pd*2-(c-1)*5)/c,h=(s2-(wide?5:0))/(wide?2:1);A.B.shop.push([P.x+pd+(k%c)*(w+5),y0+s1+(k/c|0)*(h+5),w,h])}
  A.B.q=[P.x+pd,y0+s1+s2+3,P.w-pd*2,s3];const ya=y0+s1+s2+s3+6,ha=P.y+P.h-pd-ya;for(let k=0;k<3;k++)A.B.ans.push(wide?[P.x+pd,ya+k*ha/3,P.w-pd*2,ha/3-4]:[P.x+pd+k*(P.w-pd*2+5)/3,ya,(P.w-pd*2-10)/3,ha]);
  const gw=wide?Math.min(F.w*.42,280):Math.min(F.w*.66,280),gh=wide?lim(F.h*.12,34,54):54;A.B.go=wide?[F.x+F.w*.985-gw,F.y+F.h*.985-gh,gw,gh]:[F.x+F.w/2-gw/2,F.y+F.h*.41,gw,gh]},
 size(A){this.lay(A)},revive(A){A.mon=A.mon.filter(m=>m.t<.55||m.k==='z');A.mon.forEach(m=>m.t=Math.min(m.t,.45));A.en+=60},
 at(A,t){let d=lim(t,0,1)*A.len;for(let i=0;i<A.seg.length;i++){if(d<=A.seg[i]){const f=d/A.seg[i],a=A.path[i],b=A.path[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}d-=A.seg[i]}return A.path[A.path.length-1]},
 newq(A){if(A.qi>=A.list.length){A.list=mix(A.cfg.deck);A.qi=0}const d=A.list[A.qi++];A.q={...quiz(d),d};A.pick=-1;A.fb=0},
 say(A,s,x,y,c='#fff'){A.fl.push({s,x,y,t:1.5,c})},
 start(A){if(A.on2)return;const w=WAVE[A.wv];A.on2=true;A.left=w.n+(w.boss?1:0);A.spawn=.3;A.cnt=0;A.sel=-1;A.pop(w.boss?'헛소문 대왕 등장!':(A.wv+1)+'번째 물결');if(A.pick<0&&A.prep<=0)this.newq(A);A.prep=0},
 answer(A,k){if(A.pick>=0||(!A.on2&&A.prep<=0))return;A.pick=k;A.total++;const b=A.B.ans[k],x=b[0]+b[2]/2,y=b[1];if(k===A.q.ok){A.right++;A.combo++;A.best=Math.max(A.best,A.combo);const e=25+5*Math.min(4,A.combo-1);A.en+=e;A.score+=50;A.star(0);sfx.ok();this.say(A,'에너지 +'+e,x,y-8,'#ffe27a');A.fb=1.1;for(const m of A.mon)if(m.k==='z'){m.open=5.5;this.say(A,'방패가 깨졌다!',...this.at(A,m.t),'#ffe27a')}}
  else{A.combo=0;sfx.bad();if(!A.miss.includes(A.q.key))A.miss.push(A.q.key);A.list.splice(Math.min(A.qi+4,A.list.length),0,A.q.d);A.fb=2.8}if(!A.on2)A.prep--},
 key(A,k){if(k>='1'&&k<='3')this.answer(A,+k-1);else if(k==='f'&&!A.on2)this.start(A)},
 down(A,x,y){const I=b=>x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3],B=A.B;for(let k=0;k<3;k++)if(I(B.ans[k]))return this.answer(A,k);
  const T=A.sel>=0?A.tw[A.sel]:null;
  for(let k=0;k<4;k++)if(I(B.shop[k])){if(T){if(k<2)this.grow(A,A.sel);else{A.en+=Math.round(T.paid*.6);A.tw[A.sel]=null;A.sel=-1;sfx.cut()}return}A.buy=k;if(A.sel>=0)this.build(A,A.sel);sfx.jump();return}
  for(let i=0;i<8;i++)if(Math.hypot(x-A.slot[i][0],y-A.slot[i][1])<Math.max(26,A.u*.75)){if(A.tw[i])A.sel=A.sel===i?-1:i;else{A.sel=-1;this.build(A,i)}return}
  if(!A.on2&&I(B.go))return this.start(A);A.sel=-1},
 build(A,i){const k=A.buy,c=TW[k].cost,[x,y]=A.slot[i];if(A.tw[i])return;if(A.en<c){this.say(A,'에너지가 부족해요',x,y-A.u*.6,'#ffb09c');return}A.en-=c;A.tw[i]={k,l:1,cd:0,paid:c,a:0};A.sel=-1;A.burst(x,y,['#fffdf6',TW[k].c],12);sfx.star()},
 cost:T=>Math.round(TW[T.k].cost*1.15*T.l/5)*5,
 grow(A,i){const T=A.tw[i],c=this.cost(T),[x,y]=A.slot[i];if(T.l>=3)return;if(A.en<c){this.say(A,'에너지가 부족해요',x,y-A.u*.6,'#ffb09c');return}A.en-=c;T.paid+=c;T.l++;A.burst(x,y,['#ffe27a'],14);sfx.ok()},
 rng:(A,T)=>(TW[T.k].r+.3*(T.l-1))*A.u,
 hit(A,m,d){if(m.dead)return;if(m.k==='z'&&!(m.open>0))d*=.18;m.hp-=d;m.fl=.09;if(m.hp<=0){m.dead=1;const[x,y]=this.at(A,m.t);A.en+=KIND[m.k].p;A.score+=m.k==='z'?200:10;A.star(0);A.burst(x,y,[KIND[m.k].c,'#fffdf6'],m.k==='z'?40:8);if(m.r)this.say(A,m.r[1],x,y-A.u*.4)}},
 step(A,dt){const u=A.u,w=WAVE[A.wv];
  if(A.pick>=0&&(A.fb-=dt)<=0&&(A.on2||A.prep>0))this.newq(A);
  if(A.on2&&A.left>0&&(A.spawn-=dt)<=0){A.spawn=w.g*rnd(.8,1.2);const last=w.boss&&A.left===1,k=last?'z':w.k[Math.floor(Math.random()*w.k.length)],hp=HP*Math.pow(GR,A.wv)*KIND[k].h;A.mon.push({k,t:0,hp,mx:hp,r:!last&&A.cnt%3===0?RUM[Math.floor(Math.random()*RUM.length)]:null,w:rnd(0,6),slow:0,open:0});A.cnt++;A.left--}
  for(const m of A.mon){m.w+=dt*5;m.slow-=dt;m.open-=dt;m.fl-=dt;m.t+=KIND[m.k].v*(m.slow>0?.55:1)*dt*u/A.len;if(m.t>=1&&!m.dead){m.dead=1;const[x,y]=this.at(A,1);if(m.k==='z')A.life=Math.max(1,A.life-1);A.hurt(x,y);if(!A.run)break}}
  A.mon=A.mon.filter(m=>!m.dead);if(!A.run)return;
  A.tw.forEach((T,i)=>{if(!T)return;T.cd-=dt;if(T.cd>0)return;const[x,y]=A.slot[i],R=this.rng(A,T),D=TW[T.k],near=A.mon.filter(m=>{const p=this.at(A,m.t);return m.t>0&&Math.hypot(p[0]-x,p[1]-y)<R}).sort((a,b)=>b.t-a.t);if(!near.length)return;T.cd=D.cd;const d=D.dmg*Math.pow(1.6,T.l-1);
   if(T.k===1){T.a=.4;near.forEach(m=>{m.slow=1.3;this.hit(A,m,d)})}else if(T.k===2){T.a=.35;near.forEach(m=>this.hit(A,m,d))}else A.shot.push({x,y,m:near[0],d,k:T.k,v:T.k===3?16:12})});
  for(const T of A.tw)if(T)T.a-=dt;
  for(const s of A.shot){const p=this.at(A,s.m.t),a=p[0]-s.x,b=p[1]-s.y,d=Math.hypot(a,b),v=s.v*u*dt;if(s.m.dead||d<v+4){s.x=null;if(!s.m.dead)this.hit(A,s.m,s.d)}else{s.x+=a/d*v;s.y+=b/d*v}}
  A.shot=A.shot.filter(s=>s.x!==null);A.mon=A.mon.filter(m=>!m.dead);A.fl=A.fl.filter(f=>{f.t-=dt;f.y-=dt*22;return f.t>0});
  if(A.on2&&!A.left&&!A.mon.length){A.on2=false;A.wv++;A.score+=100;A.star(0);if(A.wv>=WAVE.length)return A.win();A.en+=15;A.prep=3;A.pop('만 '+(10+Math.min(5,A.wv))+'세가 되었어요!');if(A.pick>=0)this.newq(A)}},
 draw(A,g){const{W,H,F,P,B,u}=A;g.fillStyle='#8fc7a1';g.fillRect(-20,-20,W+40,H+40);g.fillStyle='#82bb95';for(let i=0;i<40;i++){const x=F.x+(i*97%100)/100*F.w,y=F.y+(i*53%100)/100*F.h;g.beginPath();g.ellipse(x,y,u*.35,u*.12,0,0,7);g.fill()}
  g.lineJoin=g.lineCap='round';for(const[c,w]of[['#c98338',1.02],['#f0d9a8',.84]]){g.strokeStyle=c;g.lineWidth=u*w;g.beginPath();A.path.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
  const e=A.path[A.path.length-1],gr=.8+.09*Math.min(5,A.wv),hs=u*.4*gr;rr(g,e[0]-u*.7,e[1]+u*.18,u*1.4,u*.24,u*.12,'#c98338');rr(g,e[0]-hs*.75,e[1]-hs*.5,hs*1.5,hs*1.7,hs*.4,'#1b627c');face(g,e[0],e[1]-hs*1.2,hs,A.look);
  const T0=A.sel>=0?A.tw[A.sel]:null;if(T0){const[x,y]=A.slot[A.sel];g.fillStyle='#ffffff40';g.strokeStyle='#fffdf6';g.lineWidth=2;g.beginPath();g.arc(x,y,this.rng(A,T0),0,7);g.fill();g.stroke()}
  A.slot.forEach(([x,y],i)=>{const T=A.tw[i],r=u*.52;if(!T){circ(g,x,y,r,'#ffffff66');g.strokeStyle=A.en>=TW[A.buy].cost?'#17324a':'#17324a66';g.lineWidth=2.5;g.setLineDash([6,5]);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.setLineDash([]);g.lineWidth=4;g.beginPath();g.moveTo(x-r*.35,y);g.lineTo(x+r*.35,y);g.moveTo(x,y-r*.35);g.lineTo(x,y+r*.35);g.stroke();return}
   if(T.a>0){g.globalAlpha=T.a*1.4;g.strokeStyle=TW[T.k].c;g.lineWidth=u*.13;g.beginPath();g.arc(x,y,this.rng(A,T)*(1-T.a),0,7);g.stroke();g.globalAlpha=1}
   rr(g,x-r,y-r*.1,r*2,r*1.1,r*.3,'#17324a');circ(g,x,y-r*.12,r*.95,TW[T.k].c);ico(g,T.k,x,y-r*.12,r*.72);for(let l=0;l<T.l;l++)circ(g,x+(l-(T.l-1)/2)*r*.5,y+r*.8,r*.16,'#ffc64a')});
  for(const m of A.mon){const K=KIND[m.k],[x,y0]=this.at(A,m.t),r=K.s*u,y=y0-Math.abs(Math.sin(m.w))*r*.2;g.fillStyle='#17324a40';g.beginPath();g.ellipse(x,y0+r*.85,r*.8,r*.22,0,0,7);g.fill();const c=m.fl>0?'#fffdf6':m.slow>0?'#5f8fd0':K.c;for(const q of[[0,0,1],[-.6,.3,.6],[.6,.3,.6]])circ(g,x+q[0]*r,y+q[1]*r,r*q[2],c);for(const q of[-1,1]){circ(g,x+q*r*.35,y-r*.1,r*.24,'#fff');circ(g,x+q*r*.35,y-r*.04,r*.11,'#17324a')}
   if(m.k==='z'){poly(g,'#ffc64a',[x-r*.6,y-r*.8],[x-r*.65,y-r*1.4],[x-r*.25,y-r*1.1],[x,y-r*1.5],[x+r*.25,y-r*1.1],[x+r*.65,y-r*1.4],[x+r*.6,y-r*.8]);if(!(m.open>0)){g.strokeStyle='#9fe0ff';g.lineWidth=4;g.beginPath();g.arc(x,y,r*1.5,0,7);g.stroke()}}
   const bw=Math.max(24,r*2);rr(g,x-bw/2,y0+r*1.05,bw,5,2.5,'#17324a');rr(g,x-bw/2,y0+r*1.05,bw*Math.max(.05,m.hp/m.mx),5,2.5,'#ffc64a');if(m.r)pill(g,m.r[0],lim(x,F.x+72,F.x+F.w-72),y-r*1.75,150,13,'#fffdf6','#17324a',{st:K.c,lw:2})}
  for(const s of A.shot)circ(g,s.x,s.y,s.k===3?u*.17:u*.11,s.k===3?'#ffe27a':'#e2743a');
  for(const f of A.fl){g.globalAlpha=Math.min(1,f.t*2);pill(g,f.s,lim(f.x,95,W-95),Math.max(f.y,A.top+14),190,16,'#17324a',f.c);g.globalAlpha=1}
  if(!A.on2&&!A.won){const b=B.go,w=WAVE[A.wv];rr(g,b[0]-4,b[1]-4,b[2]+8,b[3]+8,20,'#17324a');rr(g,...b,16,'#ffc64a');if(w)fit(g,`${A.wv+1}번째 물결 시작${w.boss?' (대왕!)':''}`,b[0]+b[2]/2,b[1]+b[3]/2,b[2]-16,b[3]-8,25,'#17324a',1)}
  // 조작판
  g.fillStyle='#17324a';if(A.wide)g.fillRect(P.x,A.top-6,P.w+20,H);else g.fillRect(-20,P.y,W+40,P.h+20);
  g.font=`400 19px ${FONT}`;g.textBaseline='middle';g.textAlign='left';g.fillStyle='#ffe27a';g.fillText('에너지 '+A.en,B.info[0]+2,B.info[1]+B.info[3]/2-1);g.textAlign='right';g.fillStyle='#fff';g.fillText(`만 ${10+Math.min(5,A.wv)}세   물결 ${Math.min(6,A.wv+1)}/6`,B.info[0]+B.info[2]-2,B.info[1]+B.info[3]/2-1);
  B.shop.forEach((b,k)=>{const D=TW[k],cx=b[0]+b[2]/2;if(T0){const l=T0.l>=3,c=k<2;if(k%2===0){const n=B.shop[k+1],row=[b[0],b[1],n[0]+n[2]-b[0],b[3]];rr(g,...row,10,c?(l||A.en<this.cost(T0)?'#4a5d70':'#ffc64a'):'#fffdf6');fit(g,c?(l?TW[T0.k].n+' 최고 단계':`${TW[T0.k].n} 강화 (${this.cost(T0)})`):`되팔기 (+${Math.round(T0.paid*.6)})`,row[0]+row[2]/2,row[1]+row[3]/2,row[2]-12,row[3]-4,20,c&&(l||A.en<this.cost(T0))?'#fff':'#17324a')}return}
   const on=A.en>=D.cost;rr(g,...b,10,D.c);if(A.buy===k){g.strokeStyle='#ffe27a';g.lineWidth=4;g.beginPath();g.roundRect(b[0]+2,b[1]+2,b[2]-4,b[3]-4,9);g.stroke()}
   if(A.wide){ico(g,k,b[0]+19,b[1]+b[3]/2,Math.min(12,b[3]*.3));fit(g,`${D.n} ${D.cost}`,b[0]+34+(b[2]-38)/2,b[1]+b[3]*(b[3]>40?.34:.5),b[2]-42,b[3]*.5,17,'#fff',1);if(b[3]>40)fit(g,D.d,b[0]+34+(b[2]-38)/2,b[1]+b[3]*.7,b[2]-42,b[3]*.4,14,'#fff',1)}
   else{const s=b[3]>66;ico(g,k,cx-b[2]*.26,b[1]+b[3]*(s?.27:.3),b[3]*.16);fit(g,''+D.cost,cx+b[2]*.17,b[1]+b[3]*(s?.27:.3),b[2]*.5,b[3]*.4,20,on?'#ffe27a':'#ffffff90',1);fit(g,D.n,cx,b[1]+b[3]*(s?.56:.7),b[2]-8,b[3]*.32,17,'#fff',1);if(s)fit(g,D.d,cx,b[1]+b[3]*.82,b[2]-6,b[3]*.24,13,'#fff',1)}
   if(!on){g.fillStyle='#17324a66';g.beginPath();g.roundRect(...b,10);g.fill()}});
  const can=A.on2||A.prep>0||A.pick>=0,q=B.q;fit(g,can?(A.on2?'':`준비 문제 ${A.prep}개 · `)+A.q.q:'탑을 다 세웠으면 물결을 시작해요!',q[0]+q[2]/2,q[1]+q[3]/2,q[2]-6,q[3]-2,21,'#fff');
  if(can)B.ans.forEach((b,k)=>{const d=A.pick>=0,ok=k===A.q.ok,c=!d?'#fffdf6':ok?'#12664f':k===A.pick?'#b8321f':'#4a5d70';rr(g,...b,11,c);if(d&&ok){g.strokeStyle='#ffe27a';g.lineWidth=3;g.beginPath();g.roundRect(...b,11);g.stroke()}fit(g,A.q.a[k],b[0]+b[2]/2,b[1]+b[3]/2,b[2]-10,b[3]-6,19,d?'#fff':'#17324a')})}};
}
