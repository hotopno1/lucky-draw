// 난이도: 게임마다 쉬움(0) 보통(1) 어려움(2). 깬 단계는 이 기기에만 남는다
{
const st=(k,v)=>{try{if(v===undefined)return localStorage.getItem('g1-'+k);localStorage.setItem('g1-'+k,v)}catch{return null}};
const N=['쉬움','보통','어려움'];
window.LV={N,
 get:id=>{const v=st('lv-'+id);return v===null||v===undefined?1:+v},set:(id,v)=>st('lv-'+id,v),
 done:id=>{const s=st('ok-'+id)||'';return[0,1,2].filter(k=>s.includes(k)||(k===1&&st('done-'+id)))},
 pass:(id,v)=>{const s=st('ok-'+id)||'';if(!s.includes(v))st('ok-'+id,s+v)},
 best:(n,v)=>v===1?'best-'+n:'best-'+n+'-'+v,
 label:id=>{const d=LV.done(id);return d.length===3?' 모든 단계 완료':d.length?' '+d.map(k=>N[k]).join('·')+' 완료':''},
 html:id=>`<div class="pick lv" role="group" aria-label="난이도">${N.map((x,k)=>`<button data-lv="${k}">${x}${LV.done(id).includes(k)?'<small>완료</small>':''}</button>`).join('')}</div><p class="lvd" aria-live="polite"></p>`,
 bind:(root,id,say,cb)=>{const mark=()=>{const v=LV.get(id);root.querySelectorAll('.lv button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lv===v));root.querySelector('.lvd').textContent=say[v];cb?.(v)};root.querySelector('.lv').addEventListener('click',e=>{const b=e.target.closest('button');if(b){LV.set(id,b.dataset.lv);mark()}});mark()},
 up:(v,ok=true)=>ok&&v<2?`<button class="go" id="up">${N[v+1]} 단계 도전하기</button>`:''};
}
