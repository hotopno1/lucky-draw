// 생각하는 게임: 이야기, 문장 만들기, 사건, 배치, 경매, 설계, 스무고개
{
const mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem('g3-'+k);localStorage.setItem('g3-'+k,v)}catch{return null}};
const T={};
const HAIR={서아:['#3b2418',1,'#8a3b6b'],나래:['#20222b',1,'#12664f'],민재:['#5a3a1e',0,'#a34a12'],나:['#20222b',0,'#ffc64a']};
const who=w=>{const[h,l,c]=HAIR[w]||HAIR.나;return `<svg viewBox="0 0 120 130" aria-hidden="true">${l?`<path d="M28 52q-6 46 4 60h56q10-14 4-60z" fill="${h}"/>`:''}<path d="M10 130q4-38 50-38t50 38z" fill="${c}"/><rect x="50" y="76" width="20" height="24" rx="8" fill="#d99b72"/><circle cx="60" cy="54" r="31" fill="#f2c39c"/><path d="M27 54q-2-37 33-37t33 37q-18-6-27-18-10 14-39 18z" fill="${h}"/><circle cx="49" cy="58" r="3.4" fill="#17324a"/><circle cx="73" cy="58" r="3.4" fill="#17324a"/><path d="M52 71q8 6 17 0" fill="none" stroke="#17324a" stroke-width="3" stroke-linecap="round"/></svg>`};
window.playThk=function(n,cfg,color,exit){
  const el=document.createElement('section');el.className='thk';el.style.setProperty('--c',color);el.setAttribute('aria-label',cfg.name);
  el.innerHTML='<div class="in"><div class="nav"><b></b><button id="tx">나가기</button></div><div class="body" style="display:grid;gap:14px"></div></div>';document.body.append(el);
  const body=el.querySelector('.body'),X={n,el,body,color,score:0,max:0,miss:[],mix};
  const kill=()=>{X.dead=true;el.remove();exit()};X.kill=kill;el.querySelector('#tx').onclick=kill;
  X.set=h=>{body.innerHTML=h;el.scrollTop=0;const t=body.querySelector('h2');if(t){t.tabIndex=-1;t.focus({preventScroll:true})}};
  X.$=s=>body.querySelector(s);X.$$=s=>[...body.querySelectorAll(s)];
  X.meters=(m,v,lo)=>`<div class="mt">${m.map((x,i)=>`<div>${x} ${Math.round(v[i])}<i><u class="${v[i]<lo?'lo':''}" style="width:${Math.max(0,Math.min(100,v[i]))}%"></u></i></div>`).join('')}</div>`;
  const play=c=>{el.querySelector('.nav b').textContent=c.name;X.next=h=>{if(c.then)return play(c.then);st('done-'+n+'t','1');X.finish(h||'')};T[c.e](X,c)};
  X.finish=h=>{X.set(`<div class="pap" style="display:grid;gap:12px"><h2>끝까지 풀었어요!</h2>${X.max?`<p class="big score">${X.score}<span style="font-size:.45em"> / ${X.max}점</span></p>`:''}${h}${X.miss.length?`<div><b>다시 볼 내용</b><ul>${X.miss.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}</div><div class="row"><button id="g1">다시 하기</button><button id="g0">돌아가기</button></div>`);X.$('#g1').onclick=()=>{X.score=X.max=0;X.miss=[];play(cfg)};X.$('#g0').onclick=kill};
  window.THK=X;play(cfg);
};

// 이야기: 고른 길에 따라 결말이 달라진다
T.story=(X,c)=>{let v=c.m.map(()=>50),back=[];const seen=new Set(JSON.parse(st('end-'+X.n)||'[]')),ends=Object.values(c.n).filter(x=>x.end).length;
  const go=k=>{const s=c.n[k];
    if(s.end){seen.add(k);st('end-'+X.n,JSON.stringify([...seen]));st('done-'+X.n+'t','1');X.set(`${X.meters(c.m,v,40)}<div class="pap" style="display:grid;gap:10px"><small>결말 ${seen.size} / ${ends} 발견</small><h2>${s.end}</h2><p style="font-size:19px">${s.x}</p><p><b>생각해 보기</b><br>${c.ask}</p>${c.help?'<p class="src">도움받을 곳: 믿을 만한 어른, 보건실·위클래스, 112, 1366(여성긴급전화), 1388(청소년상담)</p>':''}</div><div class="row"><button id="b1">바로 앞 선택 바꾸기</button><button id="b2">처음부터 다시</button><button id="b3">돌아가기</button></div>`);
      X.$('#b1').onclick=undo;X.$('#b2').onclick=()=>{v=c.m.map(()=>50);back=[];go(c.start)};X.$('#b3').onclick=()=>X.el.querySelector('#tx').click();return}
    const o=X.mix(s.c);X.set(`${X.meters(c.m,v,40)}<div class="scn">${who(s.w)}<div class="pap"><b>${s.w}</b>${s.x}</div></div><h2>어떻게 할까?</h2><div class="opts">${o.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join('')}</div>${back.length?'<div class="row"><button id="b1">앞으로 되돌아가기</button></div>':''}`);
    X.$('.opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=o[b.dataset.i];back.push([k,[...v]]);v=v.map((a,i)=>Math.max(0,Math.min(100,a+x[2][i]*10)));go(x[1])};if(back.length)X.$('#b1').onclick=undo};
  const undo=()=>{const[k,o]=back.pop();v=o;go(k)};go(c.start)};

// 문장 만들기: 칸마다 하나씩 골라 보내 보고 반응을 살핀다
T.build=(X,c)=>{let i=0,tries=0,pick=[];
  const show=()=>{const s=c.sc[i],o=s.o.map(a=>X.mix(a));pick=s.o.map(()=>null);tries=0;
    X.set(`<div class="pap"><small>${i+1} / ${c.sc.length} 장면</small><h2>${s.p}</h2><p>${c.L?c.L[0]:'욱해서 떠오른 말'}: ${s.from}</p></div><p>${c.tip}</p><div class="tri">${o.map((a,k)=>`<section><h3>${k+1}. ${c.slots[k]}</h3>${a.map((x,j)=>`<button data-k="${k}" data-j="${j}" aria-pressed="false">${x[0]}</button>`).join('')}</section>`).join('')}</div><div class="pap"><b>${c.L?c.L[1]:'내가 만든 말'}</b><p id="mine" style="font-size:20px">세 칸에서 하나씩 골라 보세요.</p><div id="re" aria-live="polite"></div></div><div class="row"><button class="go" id="send" disabled>확인하기</button><button class="go" id="nx" hidden>${i<c.sc.length-1?'다음 장면':'마치기'}</button></div>`);
    X.$('.tri').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=+b.dataset.k;pick[k]=o[k][b.dataset.j];X.$$(`[data-k="${k}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b));X.$('#mine').textContent=pick.map((p,j)=>p?p[0]:'___').join(' ');X.$('#send').disabled=pick.some(p=>!p)};
    X.$('#send').onclick=()=>{const t=pick.reduce((a,p)=>a+p[1],0),lv=pick.some(p=>p[1]===0)?0:t===6?2:1;tries++;X.$('#re').innerHTML=`<p style="font-size:20px;margin:10px 0"><b>${c.L?c.L[4-lv]:['어긋났어요','조금 전해졌어요','마음이 전해졌어요'][lv]}</b><br>${s.r[lv]}</p><ul style="margin:0;padding-left:20px">${pick.map((p,k)=>`<li><b>${c.slots[k]}</b> ${p[2]}</li>`).join('')}</ul>${lv<2?'<p style="margin-top:8px">칸을 바꾸어 다시 해 보세요.</p>':''}`;
      if(lv===2){X.max+=3;X.score+=Math.max(1,4-tries);X.$('#send').hidden=true;X.$$('.tri button').forEach(b=>b.disabled=true);X.$('#nx').hidden=false;X.$('#nx').focus()}else X.$('#re').scrollIntoView({block:'nearest'})};
    X.$('#nx').onclick=()=>{i++;i<c.sc.length?show():X.next()}};show()};

// 사건: 장면이나 글을 읽고 단계별로 따져 본다
T.case=(X,c)=>{let i=0,j=0;const show=()=>{const s=c.cs[i],q=s.st[j],a=X.mix(q.a);let first=true;X.max++;
    X.set(`<div class="pap post"><small>${i+1} / ${c.cs.length} 사건${s.st.length>1?`, 질문 ${j+1} / ${s.st.length}`:''}</small><p style="font-size:${s.post?17:''}${s.post?'px':''}">${s.x}</p>${s.post?s.post.map(x=>`<p>${x}</p>`).join(''):''}</div><h2>${q.q}</h2><div class="opts">${a.map(x=>`<button>${x}</button>`).join('')}</div><p class="say" style="color:var(--ink)" aria-live="polite">까닭을 생각하며 골라 보세요.</p><button class="go" id="nx" hidden>${j<s.st.length-1?'다음 질문':i<c.cs.length-1?'다음 사건':'마치기'}</button>`);
    X.$('.opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ok=b.textContent===q.a[0],say=X.$('.say');b.disabled=true;b.className=ok?'right':'wrong';say.style.color='';say.className='say '+(ok?'good':'bad');if(ok){if(first)X.score++;say.textContent=q.y;X.$$('.opts button').forEach(z=>z.disabled=true);X.$('#nx').hidden=false;X.$('#nx').focus()}else{if(first)X.miss.push(`${q.q} → ${q.a[0]}`);first=false;say.textContent='다시 생각해 봐요. 장면에 나온 말과 조건을 한 번 더 읽어 보세요.'}};
    X.$('#nx').onclick=()=>{if(++j>=s.st.length){j=0;i++}i<c.cs.length?show():X.next()}};show()};

// 배치: 카드를 칸에 놓고 '확인'하면 줄마다 맞은 수만 알려 준다
T.place=(X,c)=>{let bi=0;const show=()=>{const B=c.boards[bi],all=X.mix(B.rows.flatMap((r,k)=>r[2].map(t=>({t,k})))),slot=B.rows.map(r=>r[2].map(()=>null)),lock=B.rows.map(()=>false);let sel=null,left=4,fb=B.rows.map(()=>null),msg='',done=false;X.max+=5;
    const wide=B.rows.some(r=>r[2].length>1);
    const draw=()=>{const used=slot.flat(),rest=all.filter(x=>!used.includes(x));X.el.classList.toggle('wide',wide);
      body(`<h2 tabindex="-1">${B.q}</h2><p>${done?B.tip:msg||`카드를 누르고 칸을 누르세요. 확인하면 줄마다 몇 장 맞았는지만 알려 줘요. 남은 확인 ${left}번`}</p>${rest.length?`<div class="cards">${rest.map(x=>`<button data-c="${all.indexOf(x)}" class="${x===sel?'on':''}">${x.t}</button>`).join('')}</div>`:''}<div class="slots">${B.rows.map((r,k)=>`<div class="slot"><b>${r[0]}${r[1]?`<small>${r[1]}</small>`:''}${fb[k]!==null?`<br><em>${lock[k]?'완성!':`${r[2].length}장 가운데 ${fb[k]}장 맞음`}</em>`:''}</b><div class="h">${slot[k].map((x,j)=>`<button data-r="${k}" data-j="${j}" class="${x?(lock[k]?'ok':''):'e'}" ${lock[k]?'disabled':''}>${x?x.t:'여기에 놓기'}</button>`).join('')}</div></div>`).join('')}</div><div class="row">${done?`<button class="go" id="nx">${bi<c.boards.length-1||c.then?'다음으로':'마치기'}</button>`:`<button class="go" id="ck" ${rest.length?'disabled':''}>확인하기</button>`}</div>`)};
    const body=h=>{const t=X.el.scrollTop;X.body.innerHTML=h;X.el.scrollTop=t;
      X.$('.cards')?.addEventListener('click',e=>{const b=e.target.closest('button');if(b){const x=all[b.dataset.c];sel=sel===x?null:x;draw()}});
      X.$('.slots').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;const k=+b.dataset.r,j=+b.dataset.j,o=slot[k][j];if(sel){slot[k][j]=sel;sel=o}else if(o){slot[k][j]=null;sel=o}else{return}fb[k]=null;draw()};
      if(X.$('#ck'))X.$('#ck').onclick=()=>{left--;fb=slot.map((s,k)=>s.filter(x=>x.k===k).length);fb.forEach((n,k)=>lock[k]=n===B.rows[k][2].length);sel=null;
        if(lock.every(Boolean)){done=true;X.score+=left+2;msg=''}else if(left<=0){done=true;X.score+=1;slot.forEach((s,k)=>s.forEach((x,j)=>{if(x.k!==k)X.miss.push(`${x.t} → ${B.rows[x.k][0]}`)}));all.forEach(x=>x.u=0);B.rows.forEach((r,k)=>{slot[k]=all.filter(x=>x.k===k);lock[k]=true;fb[k]=r[2].length})}else msg=`완성된 줄은 굳었어요. 나머지를 바꿔 보세요. 남은 확인 ${left}번`;draw();X.$('h2').focus({preventScroll:true});X.el.scrollTop=0};
      if(X.$('#nx'))X.$('#nx').onclick=()=>{bi++;X.el.classList.remove('wide');bi<c.boards.length?show():X.next()}};
    draw();X.el.scrollTop=0;X.$('h2').focus({preventScroll:true})};show()};

// 경매: 상대 세 명과 값을 부르며 가치관을 산다
T.auction=(X,c)=>{let top=[],money=100,won=[],lost=[],timer=0;
  const start=()=>{X.set(`<h2>먼저, 나에게 가장 필요한 힘 세 가지를 골라요</h2><p>경매에는 여덟 가지가 나와요. 내가 고른 세 가지는 꼭 나와요.</p><div class="msr">${c.v.map((v,i)=>`<button data-i="${i}" aria-pressed="false"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div><div class="row"><button class="go" id="s" disabled>경매장으로</button></div>`);
    X.$('.msr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(top.includes(i))top=top.filter(x=>x!==i);else if(top.length<3)top.push(i);X.$$('.msr button').forEach(x=>x.setAttribute('aria-pressed',top.includes(+x.dataset.i)));X.$('#s').disabled=top.length<3};X.$('#s').onclick=()=>{L=X.mix([...top,...X.mix(c.v.map((_,i)=>i).filter(i=>!top.includes(i))).slice(0,5)]);lot(0)}};
  let L;const lot=k=>{if(k>=L.length)return end();const i=L[k],v=c.v[i];let bid=5,lead=0,over=false;const names=['해솔','다온','지호'],cap=names.map(()=>10+Math.floor(Math.random()*6)*5+(Math.random()<.2?15:0));let msg=`${names[0]}이 5만 원을 불렀어요.`;lead=1;
    const draw=()=>{X.set(`<p>${k+1} / ${L.length}번째 물건, 내 돈 <b>${money}만 원</b></p><div class="pap lot"><small>${top.includes(i)?'내가 고른 힘!':'새로운 힘'}</small><h2>${v[0]}</h2><p>${v[1]}</p><p class="big">${bid}만 원</p><p aria-live="polite">${msg}</p></div><div class="row">${over?`<button class="go" id="nx">다음 물건</button>`:`<button id="p5" ${bid+5>money||lead===0?'disabled':''}>5만 원 더!</button><button id="p15" ${bid+15>money||lead===0?'disabled':''}>15만 원 더!</button><button id="no" ${lead===0?'disabled':''}>이건 양보할래</button>`}</div>${won.length?`<p>내가 산 힘: ${won.map(w=>`${c.v[w[0]][0]}(${w[1]}만)`).join(', ')}</p>`:''}`);
      if(over){X.$('#nx').onclick=()=>lot(k+1);return}
      const up=d=>{bid+=d;lead=0;msg=`내가 ${bid}만 원을 불렀어요. 다른 사람은…`;draw();clearTimeout(timer);timer=setTimeout(()=>{if(X.dead)return;const r=cap.map((q,j)=>[q,j]).filter(q=>q[0]>=bid+5).sort(()=>Math.random()-.5)[0];if(r){bid+=5;lead=r[1]+1;msg=`${names[r[1]]} 쪽에서 ${bid}만 원을 불렀어요!`}else{over=true;money-=bid;won.push([i,bid]);msg='낙찰! 내가 가져왔어요.'}draw()},700)};
      X.$('#p5').onclick=()=>up(5);X.$('#p15').onclick=()=>up(15);X.$('#no').onclick=()=>{over=true;const m=Math.max(bid,...cap);lost.push([i,m]);msg=`${names[lead-1]} 쪽이 가져갔어요.`;draw()}};draw()};
  const end=()=>{const got=won.map(w=>w[0]);X.set(`<h2>경매가 끝났어요</h2><div class="pap" style="display:grid;gap:10px"><p><b>내가 산 힘</b><br>${won.map(w=>`${c.v[w[0]][0]} (${w[1]}만 원)`).join(', ')||'없음'}</p><p><b>처음에 고른 세 가지</b><br>${top.map(i=>c.v[i][0]+(got.includes(i)?' (샀어요)':' (놓쳤어요)')).join(', ')}</p><p>${won.length?`가장 비싸게 산 것은 <b>${c.v[[...won].sort((a,b)=>b[1]-a[1])[0][0]][0]}</b>이에요. 정말 나에게 가장 필요한 힘인가요?`:'돈을 아낀 까닭은 무엇인가요? 끝까지 사고 싶은 것이 없었나요?'}</p><p>놓쳐서 아쉬운 힘와 그 까닭을 친구에게 이야기해 보세요.</p></div><div class="row"><button class="go" id="nx">마치기</button></div>`);X.$('#nx').onclick=()=>X.next()};start()};

// 설계: 예산 안에서 고르고, 시간이 지나며 생기는 일을 겪는다
T.sim=(X,c)=>{let pick=[],tries=0;const all=c.opt.flatMap(g=>g[1].map(o=>({g:g[0],o}))),cost=()=>pick.reduce((a,k)=>a+all.find(x=>x.o[4]===k).o[2],0);
  const plan=()=>{X.set(`<div class="pap"><h2>${tries?'설계를 바꿔 볼까요?':'우리가 풀 문제'}</h2><p>${c.intro}</p></div><p style="font-size:19px"><b id="bd"></b></p><div class="msr">${c.opt.map(g=>`<h3>${g[0]}${c.group?' (하나 고르기)':' (여러 개 고르기)'}</h3>${g[1].map(o=>`<button data-o="${o[4]}" data-g="${g[0]}"><b>${o[0]}</b><small>${o[1]}</small><small><b>${c.unit?o[2]+c.unit:'예산 '+o[2]}</b></small></button>`).join('')}`).join('')}</div><div class="row"><button class="go" id="s">이대로 결정하기</button></div>`);
    const mark=()=>{const m=cost();X.$$('.msr button').forEach(b=>b.setAttribute('aria-pressed',pick.includes(b.dataset.o)));X.$('#bd').textContent=`쓴 예산 ${m} / ${c.budget}${c.unit}${m>c.budget?' (예산을 넘었어요!)':''}`;X.$('#s').disabled=m>c.budget||(c.group?pick.length<c.opt.length:!pick.length)};mark();
    X.$('.msr').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.o;if(pick.includes(k))pick=pick.filter(x=>x!==k);else{if(c.group)pick=pick.filter(x=>all.find(a=>a.o[4]===x).g!==b.dataset.g);pick.push(k)}mark()};X.$('#s').onclick=()=>{tries++;run()}};
  const run=()=>{let v=[...c.base];pick.forEach(k=>all.find(x=>x.o[4]===k).o[3].forEach((d,i)=>v[i]+=d));const cl=()=>v=v.map(x=>Math.max(0,Math.min(100,x)));let i=-1;
    const step=()=>{i++;if(i===0)return ev();if(i<=c.ev.length)return ev()};
    const ev=()=>{if(i>=c.ev.length)return end();const e=c.ev[i],bad=e[1].some(c=>c.split('&').every(x=>x[0]==='!'?!pick.includes(x.slice(1)):pick.includes(x)));(bad?e[3]:e[5]).forEach((d,k)=>v[k]+=d);X.set(`${X.meters(c.m,v,c.need)}<div class="pap" style="display:grid;gap:8px"><small>${bad?'문제가 생겼어요':'잘 넘겼어요'}</small><h2>${e[0]}</h2><p style="font-size:20px">${bad?e[2]:e[4]}</p></div><div class="row"><button class="go" id="nx">다음</button></div>`);X.$('#nx').onclick=()=>{i++;ev()}};i=0;ev();
    const end=()=>{const show=v.map(x=>Math.max(0,Math.min(100,x))),win=v.every(x=>x>=c.need);if(win){X.max=5;X.score=Math.max(2,6-tries);st('done-'+X.n+'t','1')}X.set(`${X.meters(c.m,show,c.need)}<div class="pap" style="display:grid;gap:10px"><h2>${win?'성공!':'아직 아쉬워요'}</h2><p style="font-size:19px">${win?c.win:c.lose}</p><p><b>나의 결정</b><br>${pick.map(k=>all.find(x=>x.o[4]===k).o[0]).join(', ')}</p></div><div class="row">${win?'<button class="go" id="nx">마치기</button>':''}<button id="re">${win?'다른 방법도 해 보기':'설계 바꾸기'}</button></div>`);X.$('#re').onclick=plan;if(win)X.$('#nx').onclick=()=>X.next(`<p>${tries}번 만에 해냈어요. 왜 그렇게 골랐는지 친구에게 설명해 보세요.</p>`)}};plan()};

// 스무고개: 단서를 열고, 아닌 것을 지우며 하나로 좁힌다
T.clue=(X,c)=>{const R=X.mix(c.it).slice(0,6);let i=0;const show=()=>{const it=R[i],cand=X.mix(c.it.map(x=>x[0]));let op=1,out=new Set;X.max+=5;
    const draw=(m='',end)=>{const f=X.el.scrollTop;X.body.innerHTML=`<div class="pap"><small>${i+1} / ${R.length} 문제, 지금 맞히면 ${Math.max(1,6-op-out.size)}점</small><h2>${c.ask}</h2><ol class="clues">${it[1].slice(0,op).map(x=>`<li>${x}</li>`).join('')}</ol></div><p aria-live="polite">${m||'정답이라고 생각하는 카드를 누르세요. 자신이 없으면 단서를 더 열어요.'}</p><div class="cand">${cand.map(n=>`<button data-n="${n}" class="${end&&n===it[0]?'right':out.has(n)?'out':''}" ${end||out.has(n)?'disabled':''}>${n}</button>`).join('')}</div><div class="row">${end?`<button class="go" id="nx">${i<R.length-1?'다음 문제':'마치기'}</button>`:`<button id="mo" ${op>=it[1].length?'disabled':''}>단서 더 열기</button>`}</div>`;X.el.scrollTop=f;
      if(end){X.$('#nx').onclick=()=>{i++;i<R.length?(X.el.scrollTop=0,show()):X.next()};X.$('#nx').focus({preventScroll:true});return}
      X.$('#mo').onclick=()=>{op++;draw()};X.$('.cand').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.n;if(n===it[0]){X.score+=Math.max(1,6-op-out.size);op=it[1].length;draw(`맞아요, ${n}! 모든 단서를 다시 읽어 보세요.`,1)}else{out.add(n);if(out.size===1)X.miss.push(`${it[0]}: ${it[1][it[1].length-1]}`);draw(`‘${n}’ 카드는 아니에요. 단서와 다시 견주어 보세요.`)}}};draw()};show()};
}
