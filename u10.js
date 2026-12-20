/* 三公仔寫作工作室 · 第10單元 人物放大鏡 */
(function(){
'use strict';
const U=window.U10, $=s=>document.querySelector(s), app=$('#app');
const FACE={susu:'img/f_susu.webp',neko:'img/f_neko.webp',bobo:'img/f_bobo.webp'};
const NAME={susu:'Susu',neko:'Neko',bobo:'Bobo'};
const TK=['look','act','face','say','think'];
const TL={look:'貌',act:'動',face:'情',say:'說',think:'想'};
const STILL=['say','think'],MOVE=['look','act','face'];
const TN={};U.tools.forEach(t=>TN[t.k]=t.n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='ws_u10_v1';let store=null;try{store=window.localStorage;store.setItem('_t','1');store.removeItem('_t')}catch(e){store=null}
function load(){const f={done:{},flip:[],grow:{s:0,p:'a',seen:[]},gq:{},ex1:{},ex2:{},ex3:{},ex3ok:{},write:{topic:0,grade:'p2',lines:['','','',''],open:1},checks:[],stars:0,stamp:false};
  try{const v=store&&JSON.parse(store.getItem(KEY));if(v)return Object.assign(f,v)}catch(e){}return f}
let S=load();
function save(){try{if(store)store.setItem(KEY,JSON.stringify(S))}catch(e){}}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1900)}

/* 標記：{k:文字} */
const MRX=/\{(look|act|face|say|think):([^}]+)\}/g;
const plain=s=>s.replace(MRX,'$2');
function mark(s){let out='',last=0;s.replace(MRX,(m,k,t,off)=>{out+=esc(s.slice(last,off))+`<span class="mk m-${k}"><i>${TL[k]}</i>${esc(t)}</span>`;last=off+m.length;return m});return out+esc(s.slice(last))}

/* audio */
const au=new Audio();let seq=0;
function play(n){return new Promise(r=>{au.onended=au.onerror=()=>r();au.src='audio10/'+n+'.mp3';const p=au.play();if(p&&p.catch)p.catch(()=>r())})}
function stopAudio(){seq++;au.pause();au.onended=null;document.querySelectorAll('.is-now').forEach(e=>e.classList.remove('is-now'))}
async function playSeq(list){stopAudio();const my=seq;for(const [n,el] of list){if(my!==seq)return;if(el)el.classList.add('is-now');await play(n);if(el)el.classList.remove('is-now');if(my!==seq)return;await new Promise(r=>setTimeout(r,250))}}
const cheer=()=>play(Math.random()<.5?'ok1':'ok2'), oops=()=>play('no');
const spk=(n,label='聽')=>`<button class="spk" data-a="${n}" aria-label="${label}"><svg><use href="#spk"/></svg></button>`;
function bindSpk(root=app){root.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();stopAudio();play(b.dataset.a)})}

/* speech-to-text */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
function micBtn(id){return SR?`<button class="mic" data-mic="${id}" aria-label="用說的"><svg><use href="#mic"/></svg><span>講出來</span></button>`:''}
function bindMic(){app.querySelectorAll('[data-mic]').forEach(b=>b.onclick=()=>{
  const ta=document.getElementById(b.dataset.mic);if(!ta)return;
  if(rec){try{rec.stop()}catch(e){}rec=null;return}
  try{rec=new SR();rec.lang='zh-HK';rec.interimResults=false;
    rec.onresult=e=>{const t=e.results[0][0].transcript;ta.value=(ta.value+t).trim();ta.dispatchEvent(new Event('input'))};
    rec.onend=()=>{b.classList.remove('on');rec=null};b.classList.add('on');rec.start();toast('請說話……')}catch(e){toast('這部機未能用語音輸入')}
})}

/* router */
let view={v:'home'};
function go(v){stopAudio();document.body.classList.remove('printing');view=v;render();window.scrollTo(0,0)}
$('#brand').onclick=()=>go({v:'home'});
function render(){if(view.v==='home')return renderHome();renderStep(view.v)}
function stepIdx(id){return U.steps.findIndex(s=>s.id===id)}
function markDone(id){if(!S.done[id]){S.done[id]=true;save()}}
function nDone(){return U.steps.filter(s=>S.done[s.id]).length}
function stars(n,max=3){let h='';for(let i=0;i<max;i++)h+=`<svg class="${i<n?'on':''}"><use href="#star"/></svg>`;return `<span class="stars" aria-label="${n}粒星">${h}</span>`}
function confirmBox(t,ok){const m=$('#modal');m.innerHTML=`<div class="mbox"><p>${esc(t)}</p><div class="row"><button class="btn" id="mc">取消</button><button class="btn pri" id="mo">確定</button></div></div>`;m.hidden=false;$('#mc').onclick=closeModal;$('#mo').onclick=()=>{closeModal();ok()}}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML=''}
function shuffleIdx(n,seed){const a=[...Array(n).keys()];let s=seed*9301+49297;for(let i=n-1;i>0;i--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  if(a.every((v,i)=>v===i)){a.push(a.shift())}return a}

function renderHome(){
  const n=nDone();
  app.innerHTML=`<section class="hero"><img src="img/w10_open.webp" alt="Susu、Neko和Bobo拿着放大鏡"><div class="hero-copy"><span class="eyebrow">小二至小三・第10單元</span><h1>人物放大鏡</h1><p>用放大鏡看人物：外貌、動作、神態、語言、心理，把人寫活。</p>
  <button class="btn pri big" id="start">${n?'繼續學習':'開始學習'}</button></div></section>
  <div class="crew">${[['susu','五感小隊長','帶你仔細觀察人物'],['neko','結構小導遊','教你一格一格寫'],['bobo','心情小偵探','幫你檢查作品']].map(([k,t,d])=>`<div><img src="${FACE[k]}" alt=""><span><b>${NAME[k]}・${t}</b>${d}</span></div>`).join('')}</div>
  <h2 class="sec">學習路線<small>完成 ${n} / ${U.steps.length}</small></h2>
  <div class="path">${U.steps.map((s,i)=>`<button class="pstep ${S.done[s.id]?'is-done':''}" data-go="${s.id}" data-testid="step-${s.id}"><span class="no">${S.done[s.id]?'<svg><use href="#check"/></svg>':i+1}</span><img src="${FACE[s.who]}" alt=""><b>${s.name}</b><small>${s.sub}</small></button>`).join('')}</div>
  <div class="homefoot">
   <div class="stampbox ${S.stamp?'got':''}"><img src="img/w10_stamp.webp" alt="人物放大師印章"><div><b>${S.stamp?'你已獲得「人物放大師」印章':'完成自我檢查，就可以得到「人物放大師」印章'}</b>${S.stamp?`<div class="stars big">${stars(S.stars)}</div>`:''}</div></div>
   <button class="btn" id="prt"><svg><use href="#prn"/></svg>打印A4工作紙</button>
   <button class="btn ghost" id="reset">重新開始</button>
  </div>
  <div class="tip"><b>家長小貼士</b><ol>${U.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ol></div>`;
  $('#start').onclick=()=>go({v:(U.steps.find(s=>!S.done[s.id])||U.steps[0]).id});
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go({v:b.dataset.go}));
  $('#prt').onclick=printModal;
  $('#reset').onclick=()=>{confirmBox('要清除第10單元全部進度，重新開始嗎？',()=>{try{store&&store.removeItem(KEY)}catch(e){}S=load();go({v:'home'})})};
}

function shell(id,inner){
  const i=stepIdx(id),s=U.steps[i],prev=U.steps[i-1],nx=U.steps[i+1];
  app.innerHTML=`<div class="sbar"><button class="ibtn" id="bk" aria-label="返回主頁"><svg><use href="#home"/></svg></button>
   <div class="dots">${U.steps.map((x,k)=>`<button class="d ${k===i?'on':''} ${S.done[x.id]?'ok':''}" data-go="${x.id}" aria-label="${x.name}"></button>`).join('')}</div></div>
   <div class="shead"><img src="${FACE[s.who]}" alt=""><div><small>第 ${i+1} 步・${esc(s.sub)}</small><h1>${esc(s.name)}</h1></div></div>
   <section id="pane">${inner}</section>
   <nav class="snav">${prev?`<button class="btn" data-go="${prev.id}"><svg><use href="#back"/></svg>${prev.name}</button>`:'<span></span>'}
   ${nx?`<button class="btn pri" id="nxt" data-go="${nx.id}">${nx.name}<svg><use href="#next"/></svg></button>`:`<button class="btn pri" data-home="1">回到主頁</button>`}</nav>`;
  $('#bk').onclick=()=>go({v:'home'});
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go({v:b.dataset.go}));
  const h=app.querySelector('[data-home]');if(h)h.onclick=()=>go({v:'home'});
  bindSpk();bindMic();
}
function renderStep(id){({open:stOpen,cards:stCards,grow:stGrow,ex1:stEx1,ex2:stEx2,ex3:stEx3,write:stWrite,model:stModel,check:stCheck})[id]()}
const legend=()=>`<div class="legend">${TK.map(k=>`<span class="m-${k}"><i>${TL[k]}</i>${TN[k]}</span>`).join('')}</div>`;

/* 1 開場 */
function stOpen(){
  shell('open',`<figure class="pic"><img src="img/w10_open.webp" alt="三個公仔拿着放大鏡"></figure>
  <div class="ctrl"><button class="btn pri" id="pall"><svg><use href="#play"/></svg>聽對話</button><button class="btn" id="pst"><svg><use href="#stop"/></svg>停止</button></div>
  <div class="chat">${U.open.map(([w,t],i)=>`<div class="bub ${w}" id="op${i}"><img src="${FACE[w]}" alt=""><div><b>${NAME[w]}</b><p>${esc(t)}</p></div>${spk('op_'+i)}</div>`).join('')}</div>`);
  $('#pall').onclick=()=>playSeq(U.open.map((_,i)=>['op_'+i,$('#op'+i)])).then(()=>markDone('open'));
  $('#pst').onclick=stopAudio;markDone('open');
}

/* 2 放大鏡五格 */
function stCards(){
  const f=new Set(S.flip);
  shell('cards',`<p class="lead">按一下工具卡，把它翻過來。五張卡都看過，就完成這一步。<span class="cnt">已看 <b id="fc">${f.size}</b> / 5</span></p>
  <div class="cards">${U.tools.map((s,i)=>`<div class="card s-${s.k} ${f.has(s.k)?'seen':''}" data-c="${i}" data-testid="card-${s.k}">
   <div class="cin"><button class="cf front" aria-label="翻開${s.n}"><img src="img/${s.img}.webp" alt=""><span class="tag">${TL[s.k]}</span><b>${s.n}<em class="grp">${s.g}</em></b><small>${esc(s.q)}　按我翻轉</small></button>
   <div class="cf back"><div class="bh"><b>${s.n}</b><span class="tag">${esc(s.q)}</span>${spk('cq_'+s.k)}</div>
    <p class="q">${esc(s.tip)}</p>
    <div class="chips">${s.words.map((w,j)=>`<button class="chip" data-a="cw_${s.k}_${j}">${esc(w)}</button>`).join('')}</div>
    <p class="ex"><span>加描寫</span>${esc(s.base)}<br>→ ${mark(s.ex)}${spk('cx_'+s.k)}</p>
    <button class="btn sm turn">翻回去</button></div></div></div>`).join('')}</div>
  <div class="allwand ${f.size===5?'':'hide'}" id="allw"><h3><img src="${FACE.susu}" alt="">五件工具一起用${spk('call')}</h3><p class="vivid lit">${mark(U.cardAll)}</p>${legend()}</div>
  <div class="say susu"><img src="${FACE.susu}" alt=""><p><b>Susu 小提示</b>${esc(U.cardTip)}</p>${spk('ctip')}</div>`);
  app.querySelectorAll('.card').forEach(c=>{const i=+c.dataset.c,s=U.tools[i];
    c.querySelector('.front').onclick=()=>{c.classList.add('flip');c.classList.add('seen');stopAudio();play('ct_'+s.k);
      if(!S.flip.includes(s.k)){S.flip.push(s.k);save();$('#fc').textContent=S.flip.length;if(S.flip.length===5){markDone('cards');$('#allw').classList.remove('hide');setTimeout(()=>{play('cards_done');toast('五件工具都認識了，做得好')},900)}}};
    c.querySelector('.turn').onclick=()=>c.classList.remove('flip');
  });
}

/* 3 放大看一看 */
function stGrow(){
  const G=S.grow,g=U.grow,sj=g.subj[G.s];const modeSeen=new Set(G.seen.map(x=>x.split('_')[1]));const open=modeSeen.size===3;
  const pi=['a','b','c'].indexOf(G.p);
  shell('grow',`<p class="lead">這是一句短句：「${esc(sj.b)}」「很可愛」說不出人物的樣子。先揀一個人物，再用放大鏡看：外貌、動作神態、語言心理，看看人物怎樣活起來。三格都看過，就可以答問題。</p>
  <div class="soundbox cam"><div class="map3" aria-hidden="true">${g.mode.map((m,i)=>`<span class="stop ${i<=pi?'on':''} ${i===pi?'now':''}"><i>${i+1}</i><small>${esc(m.n)}</small></span>`).join('<b class="trail"></b>')}</div>
   <div class="gsent"><p class="vivid lit" id="gs">${mark(sj.s[G.p])}</p><p class="mut">看過的格 <b>${modeSeen.size}</b> / 3${spk('gs_'+G.s+'_'+G.p)}</p></div></div>
  <h3 class="mini">一、揀地方</h3>
  <div class="sndpick">${g.subj.map((x,i)=>`<button class="spick ${G.s===i?'on':''}" data-s="${i}">${esc(x.n)}</button>`).join('')}</div>
  <h3 class="mini">二、放大哪裏</h3>
  <div class="wands w3">${g.mode.map((p,i)=>`<button class="wand s-${['look','act','think'][i]} ${G.p===p.k?'on':''}" data-p="${p.k}" data-testid="pos-${p.k}"><i>${i+1}</i><b>${p.n}</b><small>${esc(p.q)}</small></button>`).join('')}</div>
  ${legend()}
  <div id="gqs" class="${open?'':'hide'}"><h2 class="sub">問一問</h2>
  ${g.q.map((q,i)=>`<div class="qcard" data-q="${i}"><p><b>${i+1}.</b> ${esc(q.q)}${spk('gq_'+i)}</p><div class="opts">${shuffleIdx(q.o.length,i+5).map(j=>`<button class="opt ${S.gq[i]!=null&&j===q.a?'right':''}" data-o="${j}">${esc(q.o[j])}</button>`).join('')}</div></div>`).join('')}
  <div class="say neko ${Object.keys(S.gq).length===3?'':'hide'}" id="gend"><img src="${FACE.neko}" alt=""><p><b>Neko</b>${esc(g.end)}</p>${spk('gend')}</div></div>`);
  const upd=()=>{const k=G.s+'_'+G.p;if(!G.seen.includes(k))G.seen.push(k);save();const y=window.scrollY;stGrow();window.scrollTo(0,y);stopAudio();play('gs_'+k)};
  app.querySelectorAll('.spick').forEach(b=>b.onclick=()=>{G.s=+b.dataset.s;upd()});
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{G.p=b.dataset.p;upd()});
  app.querySelectorAll('#gqs .qcard').forEach(qc=>{const i=+qc.dataset.q,q=g.q[i];
    qc.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;
      if(j===q.a){b.classList.add('right');cheer();S.gq[i]=1;save();if(Object.keys(S.gq).length===3){$('#gend').classList.remove('hide');markDone('grow')}}
      else{b.classList.add('wrong');oops();setTimeout(()=>b.classList.remove('wrong'),700)}})});
}

/* 4 練習一：人物偵探 */
function ex1Done(){return U.ex1.every((_,i)=>S.ex1[i])}
function stEx1(){
  shell('ex1',`<p class="lead">有底線的詞語，寫的是人物的哪一格？按對的一格。全部答對，得一粒星。</p>
  <div class="ex1">${U.ex1.map(([a,m,b,k],i)=>`<div class="qrow ${S.ex1[i]?'done':''}" data-i="${i}"><p><b>${i+1}.</b> ${esc(a)}<u class="${S.ex1[i]?'m-'+k+' got':''}">${esc(m)}</u>${esc(b)}${spk('e1_'+i)}</p>
   <div class="sbtns">${TK.map(t=>`<button class="sb s-${t} ${S.ex1[i]&&t===k?'on':''}" data-k="${t}"><i>${TL[t]}</i>${TN[t]}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="result ${ex1Done()?'':'hide'}" id="r1">${stars(1,1)}<p>全部答對了，你是人物偵探！</p></div>`);
  app.querySelectorAll('.qrow').forEach(r=>{const i=+r.dataset.i,k=U.ex1[i][3];
    r.querySelectorAll('.sb').forEach(b=>b.onclick=()=>{if(S.ex1[i])return;
      if(b.dataset.k===k){S.ex1[i]=1;save();b.classList.add('on');r.classList.add('done');const u=r.querySelector('u');u.classList.add('m-'+k,'got');cheer();
        if(ex1Done()){markDone('ex1');$('#r1').classList.remove('hide');setTimeout(()=>play('ex1_done'),1200)}}
      else{b.classList.add('wrong');oops();setTimeout(()=>b.classList.remove('wrong'),700)}})});
}

/* 5 練習二：看得見嗎 */
function ex2Done(){return U.ex2.every((_,i)=>S.ex2[i])}
function stEx2(){
  shell('ex2',`<div class="say susu dd"><img src="${FACE.susu}" alt=""><p><b>Susu 的小口訣</b>${esc(U.ex2Tip)}</p>${spk('e2tip')}</div>
  <p class="lead">這一句寫的東西，眼睛看得見（外貌、動作、神態），還是要聽和想（語言、心理）？按一按。</p>
  <div class="ex2g">${U.ex2.map(([t,a],i)=>`<div class="ddrow snd ${S.ex2[i]?'done':''}" data-i="${i}"><span class="no">${i+1}</span><p>${esc(t)}${S.ex2[i]?`<em class="sdtag ${a}">${a==='i'?'聽到想到':'看得見'}</em>`:''}</p>
   <div class="ddb">${[['o','看得見・樣子動作表情'],['i','聽到想到・說話心裏話']].map(([v,l])=>`<button class="dbtn wide ${S.ex2[i]&&v===a?'on':''}" data-v="${v}">${l}</button>`).join('')}</div></div>`).join('')}</div>
  <div class="result ${ex2Done()?'':'hide'}" id="r2">${stars(1,1)}<p>全部答對了，你的放大鏡真厲害！</p></div>`);
  app.querySelectorAll('.ddrow').forEach(r=>{const i=+r.dataset.i,a=U.ex2[i][1];
    r.querySelectorAll('.dbtn').forEach(b=>b.onclick=()=>{if(S.ex2[i])return;
      if(b.dataset.v===a){S.ex2[i]=1;save();r.classList.add('done');b.classList.add('on');r.querySelector('p').insertAdjacentHTML('beforeend',`<em class="sdtag ${a}">${a==='i'?'聽到想到':'看得見'}</em>`);stopAudio();play('e2_'+i);
        if(ex2Done()){markDone('ex2');$('#r2').classList.remove('hide');setTimeout(()=>play('ex2_done'),1800)}}
      else{b.classList.add('wrong');oops();setTimeout(()=>b.classList.remove('wrong'),700)}})});
}

/* 6 練習三：句子積木 */
function stEx3(){
  shell('ex3',`<p class="lead">把積木按次序排好，砌成一句有描寫的句子。按積木放上去，再按一下可以拿走。</p>
  <div class="say neko"><img src="${FACE.neko}" alt=""><p><b>Neko 的小提醒</b>${esc(U.ex3Tip)}</p>${spk('e3tip')}</div>
  <div class="blocks">${U.ex3.map((bl,i)=>{const ord=shuffleIdx(bl.length,i+3),pick=S.ex3[i]||[],ok=S.ex3ok[i];
   return `<div class="bq ${ok?'done':''}" data-i="${i}"><div class="bqh"><span class="no">${i+1}</span>${ok?`<span class="okt">砌好了</span>${spk('e3_'+i)}`:''}</div>
   <div class="ans">${pick.length?pick.map(j=>`<button class="blk2 in" data-j="${j}">${esc(bl[j])}</button>`).join(''):'<span class="mut">按下面的積木</span>'}</div>
   ${ok?'':`<div class="pool">${ord.map(j=>`<button class="blk2 ${pick.includes(j)?'used':''}" data-j="${j}" ${pick.includes(j)?'disabled':''}>${esc(bl[j])}</button>`).join('')}</div>
   <div class="sbf"><button class="btn sm ghost clr">清除</button></div>`}</div>`}).join('')}</div>
  <div class="result ${U.ex3.every((_,i)=>S.ex3ok[i])?'':'hide'}" id="r3">${stars(1,1)}<p>五句都砌好了，你是句子建築師！</p></div>`);
  app.querySelectorAll('.bq').forEach(q=>{const i=+q.dataset.i,bl=U.ex3[i];
    const re=()=>{const y=window.scrollY;stEx3();window.scrollTo(0,y)};
    q.querySelectorAll('.pool .blk2').forEach(b=>b.onclick=()=>{const p=S.ex3[i]||(S.ex3[i]=[]);p.push(+b.dataset.j);
      if(p.length===bl.length){const s=p.map(j=>bl[j]).join('');if(s===bl.join('')){S.ex3ok[i]=1;save();re();stopAudio();play('e3_'+i);
          if(U.ex3.every((_,k)=>S.ex3ok[k])){markDone('ex3');setTimeout(()=>play('ex3_done'),2600)}return}
        else{save();re();oops();toast('次序不太對，再試一次');return}}
      save();re()});
    q.querySelectorAll('.ans .blk2').forEach(b=>b.onclick=()=>{if(S.ex3ok[i])return;S.ex3[i]=(S.ex3[i]||[]).filter(j=>j!==+b.dataset.j);save();re()});
    const c=q.querySelector('.clr');if(c)c.onclick=()=>{S.ex3[i]=[];save();re()};
  });
}

/* 偵測人物描寫（大約估計） */
const RX={
 look:/頭髮|短髮|長髮|黑髮|白髮|髮髻|辮子|眼睛|眉毛|鼻子|嘴巴|臉蛋|臉|皮膚|個子|肩膀|鬍子|眼鏡|戴着|穿着|留着|梳着|長着|圓圓的|大大的|小小的|高高的|矮矮的|胖嘟嘟|瘦瘦的/g,
 act:/拿起|拿着|抱着|握着|捧着|拉着|牽着|推|拍手|拍着|揮着|揮手|點頭|搖頭|轉身|蹲下|彎下腰|伸手|踮起|摸|擦|踢|跳|跑|走過來|抬起|低下頭/g,
 face:/笑瞇瞇|微笑|笑着|哈哈大笑|皺着眉|皺眉|瞪大眼睛|紅着臉|嘟着嘴|眼睛一亮|目不轉睛|眼淚|哭|噘嘴|咧嘴|眨眨眼|愁眉苦臉|笑容/g,
 say:/說|問|叫|喊|答|道：|「|」/g,
 think:/心想|心裏|想：|覺得|以為|希望|擔心|害怕|緊張|高興|開心|難過|着急|決定|暗暗|幸福|喜歡/g};
function detect(t){const c=[];TK.forEach(k=>{RX[k].lastIndex=0;let m;while((m=RX[k].exec(t))){c.push([m.index,m.index+m[0].length,k]);if(!m[0].length)RX[k].lastIndex++}});
  c.sort((a,b)=>a[0]-b[0]||(b[1]-b[0])-(a[1]-a[0]));const sp=[];let end=0;c.forEach(x=>{if(x[0]>=end){sp.push(x);end=x[1]}});
  const f={};sp.forEach(([a,b,k])=>{(f[k]||(f[k]=[])).push(t.slice(a,b))});const n=sp.length,kinds=TK.filter(k=>f[k]).length;
  const st=STILL.some(k=>f[k]),mv=MOVE.some(k=>f[k]);
  return {spans:sp,f,n,kinds,st,mv}}
function hlT(t){const {spans}=detect(t);let o='',last=0;spans.forEach(([a,b,k])=>{o+=esc(t.slice(last,a))+`<span class="mk m-${k}"><i>${TL[k]}</i>${esc(t.slice(a,b))}</span>`;last=b});return o+esc(t.slice(last))}
const badges=f=>TK.map(k=>`<span class="tb s-${k} ${f[k]?'on':''}" title="${TN[k]}">${TL[k]}</span>`).join('');

/* 7 我的人物畫像 */
function cnt(t){return (t.match(/[\u3400-\u9fff]/g)||[]).length}
function stWrite(){
  const W=S.write,T=U.topics[W.topic],tg=U.target[W.grade];
  shell('write',`<div class="wtop"><label>題目<select id="topic">${U.topics.map((t,i)=>`<option value="${i}" ${i===W.topic?'selected':''}>${t.t}</option>`).join('')}</select></label>
   <div class="seg" role="group" aria-label="年級"><button class="${W.grade==='p2'?'on':''}" data-g="p2">小二</button><button class="${W.grade==='p3'?'on':''}" data-g="p3">小三</button></div></div>
  <figure class="pic"><img src="img/${T.img}.webp" alt="${esc(T.t)}"></figure>
  <p class="lead">看看圖畫，拿起放大鏡：每一句用一格寫人物，外貌、動作、神態、語言、心理，把四句短句變長。目標：<b>${tg.txt}</b>。寫的時候，下面的圓點會亮起來。</p>
  <div class="grids">${T.base.map((b,i)=>`<div class="grid4 ${i<W.open?'':'locked'}" data-i="${i}"><div class="gh"><span class="gn">${i+1}</span><b>${esc(b)}</b>${spk('wb_'+W.topic+'_'+i)}</div>
   ${i<W.open?`<div class="chips">${T.hint[i].map(w=>`<button class="chip add" data-w="${esc(w)}" data-t="w${i}">${esc(w)}</button>`).join('')}</div>
   <textarea id="w${i}" rows="2" placeholder="把「${esc(b)}」寫得更仔細……">${esc(W.lines[i]||'')}</textarea>
   <div class="sbf"><span class="tbs" id="tb${i}"></span>${micBtn('w'+i)}${i===W.open-1&&i<3?`<button class="btn sm pri nextg">下一句</button>`:''}</div>`:'<p class="gq mut">寫好上一句，就會打開。</p>'}</div>`).join('')}</div>
  <div class="preview"><h3>連成一段</h3><p id="pv"></p><p class="mut" id="kinds"></p></div>
  <div class="ctrl"><button class="btn pri" id="wdone">寫好了，去檢查</button></div>`);
  const upd=i=>{const t=$('#w'+i);if(!t)return;const d=detect(t.value);$('#tb'+i).innerHTML=badges(d.f)+`<em class="${d.n>=tg.n?'ok':''}">${d.n>=tg.n?(d.st&&d.mv?'看得見又聽到想到':d.st?'有聽到想到':'有看得見'):'未有放大'}</em>`};
  const pv=()=>{$('#pv').textContent=W.lines.filter(s=>s.trim()).map(s=>/[。！？][」』]?$/.test(s.trim())?s.trim():s.trim()+'。').join('')||'（寫好的句子會在這裏連成一段）';
    const d=detect(W.lines.join(''));$('#kinds').textContent=`全段：看得見 ${d.mv?'有':'未有'}・聽到想到 ${d.st?'有':'未有'}`+(tg.both?'（目標：兩樣都有）':'')};
  T.base.forEach((_,i)=>{const t=$('#w'+i);if(t){upd(i);t.oninput=()=>{W.lines[i]=t.value;save();upd(i);pv()}}});pv();
  $('#topic').onchange=e=>{const v=+e.target.value;if(W.lines.some(p=>p.trim())){e.target.value=W.topic;confirmBox('換題目會清除已寫的句子，確定嗎？',()=>{W.topic=v;W.lines=['','','',''];W.open=1;save();stWrite()});return}W.topic=v;save();stWrite()};
  app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{W.grade=b.dataset.g;save();stWrite()});
  app.querySelectorAll('.chip.add').forEach(b=>b.onclick=()=>{const t=$('#'+b.dataset.t);let w=b.dataset.w;const p=t.selectionStart!=null?t.selectionStart:t.value.length;t.value=t.value.slice(0,p)+w+t.value.slice(p);t.dispatchEvent(new Event('input'));t.focus()});
  const nx=app.querySelector('.nextg');if(nx)nx.onclick=()=>{const i=W.open-1;if(cnt(W.lines[i]||'')<cnt(T.base[i])+2){toast('先把這一句變長吧');return}W.open++;save();const y=window.scrollY;stWrite();window.scrollTo(0,y);const t=$('#w'+(W.open-1));if(t)t.focus()};
  $('#wdone').onclick=()=>{const n=W.lines.filter(s=>cnt(s)>=4).length;if(n<4){toast('四句都寫好，才去檢查吧');return}markDone('write');go({v:'check'})};
}

/* 8 範文 */
function stModel(){
  shell('model',`<figure class="pic"><img src="img/w10_paint.webp" alt="Neko在畫架前畫畫"></figure>
  <div class="ctrl"><button class="btn pri" id="mall"><svg><use href="#play"/></svg>Neko 讀全文</button><button class="btn" id="mst"><svg><use href="#stop"/></svg>停止</button><button class="btn" id="note"><svg><use href="#lens"/></svg>看短句和旁註</button></div>
  ${legend()}
  <article class="essay" id="es"><h2>愛畫畫的Neko</h2>${U.model.map(([b,t,n],i)=>`<div class="ep"><div><p class="was"><span>短句</span>${esc(b)}</p><p id="mp${i}" class="vivid lit">${mark(t)}</p></div><aside><img src="${FACE.neko}" alt="">${esc(n)}</aside></div>`).join('')}
  <p class="sum">外貌讓人看見他，動作和神態讓他動起來，語言讓人聽見他，心理讓人明白他：五格都用上，人物就活在紙上。</p></article>`);
  $('#mall').onclick=()=>playSeq(U.model.map((_,i)=>['md_'+i,$('#mp'+i)])).then(()=>markDone('model'));
  $('#mst').onclick=stopAudio;$('#note').onclick=()=>{$('#es').classList.toggle('notes');markDone('model')};
}

/* 9 自我檢查 */
function stCheck(){
  const W=S.write,T=U.topics[W.topic],lines=W.lines.map(s=>s.trim()).filter(Boolean);
  if(!lines.length){shell('check',`<div class="empty"><img src="${FACE.bobo}" alt=""><p>你還未寫句子。先去「我的人物畫像」，寫好再回來讓 Bobo 幫你檢查吧。</p><button class="btn pri" data-go="write">去寫句子</button></div>`);return}
  const D=lines.map(detect),all={};D.forEach(d=>Object.keys(d.f).forEach(k=>{(all[k]||(all[k]=[])).push(...d.f[k])}));
  const kinds=TK.filter(k=>all[k]).length,withS=D.filter(d=>d.n>=1).length,tg=U.target[W.grade];
  const st=STILL.some(k=>all[k]),mv=MOVE.some(k=>all[k]);
  const ok=c=>c.k?!!all[c.k]:null;
  shell('check',`<p class="lead">Bobo 已經把放大鏡五格的詞語塗上顏色。看看你用了哪些，再逐項剔選。</p>
  <div class="mine"><h3>${esc(T.t)}</h3>${lines.map((s,i)=>`<div class="cline"><span class="was">${esc(T.base[i]||'')}</span><p>${hlT(s)}</p><span class="tbs">${badges(D[i].f)}<em class="${D[i].n>=1?'ok':''}">${D[i].n} 個描寫</em></span></div>`).join('')}</div>
  <div class="senses5">${TK.map(k=>`<div class="s5 s-${k} ${all[k]?'on':''}"><i>${TL[k]}</i><b>${TN[k]}</b><small>${all[k]?esc([...new Set(all[k])].slice(0,2).join('、')):'未找到'}</small></div>`).join('')}</div>
  <p class="found">Bobo 找到 <b>${withS}</b> / ${lines.length} 句用了放大鏡，看得見的${mv?'有':'未有'}，聽到想到的${st?'有':'未有'}。${withS<lines.length?'試試回去，每句都用放大鏡寫一格吧。':!(st&&mv)?(st?'試試寫人物的樣子、動作或表情。':'試試寫人物說的話，或者心裏想甚麼。'):'看得見的和聽到想到的都有，很好！'}</p>
  <p class="mut ctr">電腦只能大約估計，最後還要你自己讀一讀。</p>
  <h2 class="sub">我的檢查清單</h2>
  <div class="checks">${U.checks.map((c,i)=>{const r=ok(c);return `<label class="ck"><input type="checkbox" data-i="${i}" ${S.checks.includes(i)?'checked':''}><span>${esc(c.t)}</span>${r===null?'':r?'<em>Bobo 也找到了</em>':'<em class="no">Bobo 未找到</em>'}</label>`}).join('')}</div>
  <div class="ctrl"><button class="btn" data-go="write"><svg><use href="#back"/></svg>回去修改</button><button class="btn pri" id="fin" data-testid="finish">完成，拿印章</button></div>`);
  app.querySelectorAll('.ck input').forEach(c=>c.onchange=()=>{const i=+c.dataset.i;S.checks=S.checks.filter(x=>x!==i);if(c.checked)S.checks.push(i);save()});
  $('#fin').onclick=()=>{const st3=withS===lines.length&&st&&mv&&kinds>=3?3:withS>=Math.ceil(lines.length/2)?2:1;S.stars=Math.max(S.stars||0,st3);S.stamp=true;markDone('check');save();stampModal(st3)};
}
function stampModal(st){const m=$('#modal');
  m.innerHTML=`<div class="mbox"><h2>蓋印章</h2><img class="stamp" src="img/w10_stamp.webp" alt="人物放大師印章"><div class="stars big">${stars(st)}</div>
  <p>${st===3?'三粒星，你是人物放大師！':st===2?'兩粒星，很好！下次每句都放大一格，還要寫說話或心理。':'一粒星。回去多寫人物的動作和說話，可以拿更多星星。'}</p>
  <p class="mut">一粒星：用了放大鏡　兩粒星：一半句子有放大　三粒星：每句有放大，看得見和聽到想到都有，用了三種或以上</p>
  <div class="row"><button class="btn" id="mdia" data-testid="to-diary"><svg><use href="#check"/></svg>存入小日記</button><button class="btn" id="mprt"><svg><use href="#prn"/></svg>打印我的作品</button><button class="btn pri" id="mok">好</button></div></div>`;
  m.hidden=false;stopAudio();play('stamp');$('#mok').onclick=()=>{closeModal();go({v:'home'})};$('#mdia').onclick=()=>{if(!window.toDiary||!toDiary(U.topics[S.write.topic].t,S.write.lines.map(s=>s.trim()).filter(Boolean).map(s=>/[。！？][」』]?$/.test(s)?s:s+'。').join(''),U.title))toast('未有作品可以存入');};$('#mprt').onclick=()=>{closeModal();PRT={cards:false,ex12:false,ex3:false,write:false,mine:true,key:false};doPrint()};
}

/* ---------- A4 打印 ---------- */
let PRT={cards:true,ex12:true,ex3:true,write:true,mine:false,key:false};
function printModal(){const m=$('#modal');
  const it=[['cards','放大鏡卡','五格，可剪出來'],['ex12','練習一和練習二','人物偵探、看得見嗎'],['ex3','練習三','句子積木和人物放大'],['write','我的人物畫像','四句短句寫成人物'],['mine','我的作品','把小朋友寫好的句子印出來'],['key','答案頁','給爸爸媽媽核對']];
  m.innerHTML=`<div class="mbox pbox"><h2>打印 A4 工作紙</h2><div class="pchk">${it.map(([k,t,d])=>`<label><input type="checkbox" data-k="${k}" ${PRT[k]?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div>
  <div class="row"><button class="btn" id="pc">取消</button><button class="btn pri" id="pg" data-testid="print-go"><svg><use href="#prn"/></svg>打印</button></div></div>`;
  m.hidden=false;m.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{PRT[c.dataset.k]=c.checked});
  $('#pc').onclick=closeModal;$('#pg').onclick=()=>{if(!Object.values(PRT).some(Boolean)){toast('請最少揀一項');return}closeModal();doPrint()};
}
function buildPrint(){
  const head=sub=>`<header class="ph"><div><span class="ph-st">人物放大鏡</span><span class="ph-sub">${sub}</span></div><div class="ph-r">姓名：<i></i>日期：<i class="d"></i></div></header><div class="pbody">`;
  const foot=`</div><footer class="pf">三公仔寫作工作室・第10單元・人物放大鏡</footer>`;
  const pg=[];const box='<span class="bx"></span>';const pm=s=>s.replace(MRX,'<b class="pmk m-$1">$2</b>');
  if(PRT.cards)pg.push(`<section class="a4p">${head('放大鏡卡')}<h1 class="pt">人物放大鏡五格</h1><div class="pcards">${U.tools.map(s=>`<div class="pcard s-${s.k}"><img src="img/${s.img}.webp" alt=""><div><b>${s.n}（${s.g}）：${esc(s.q)}</b><p class="pq2">${esc(s.tip)}</p><p class="pw2">${s.words.map(esc).join('、')}</p><p class="pe">${esc(s.base)} → ${pm(s.ex)}</p></div></div>`).join('')}</div>${foot}</section>`);
  if(PRT.ex12)pg.push(`<section class="a4p">${head('練習一和練習二')}<h1 class="pt">練習一：人物偵探</h1><p class="pins">有底線的詞語寫的是人物的哪一格？在方格內剔選。</p>
   <table class="ptab"><thead><tr><th></th><th>句子</th>${TK.map(k=>`<th>${TN[k]}</th>`).join('')}</tr></thead><tbody>${U.ex1.map(([a,m,b],i)=>`<tr><td>${i+1}</td><td>${esc(a)}<u>${esc(m)}</u>${esc(b)}</td>${TK.map(()=>`<td class="c">${box}</td>`).join('')}</tr>`).join('')}</tbody></table>
   <h1 class="pt sm">練習二：看得見嗎</h1><p class="pins">${esc(U.ex2Tip)}看得見圈「看」，聽到想到圈「想」。</p>
   <div class="pdd one">${U.ex2.map(([t],i)=>`<p><b>${i+1}.</b> ${esc(t)}　<small class="popt">（看／想）</small></p>`).join('')}</div>${foot}</section>`);
  if(PRT.ex3)pg.push(`<section class="a4p">${head('練習三')}<h1 class="pt">練習三：句子積木</h1><p class="pins">把積木按次序排好，再把句子抄在線上。</p>
   ${U.ex3.map((bl,i)=>`<div class="pbq"><p><b>${i+1}.</b> ${shuffleIdx(bl.length,i+3).map(j=>`<span class="pchip">${esc(bl[j])}</span>`).join('')}</p><div class="lines"><i></i></div></div>`).join('')}
   <h1 class="pt sm">人物放大</h1><p class="pins">想一個你熟悉的人，用放大鏡把短句變長：寫他的樣子、動作、說話或心裏想法。</p>
   ${U.pract.map((s,i)=>`<div class="pbq"><p><b>${i+1}.</b> ${s}　<small>外貌・動作・神態・語言・心理</small></p><div class="lines"><i></i><i></i></div></div>`).join('')}${foot}</section>`);
  if(PRT.write){const T=U.topics[S.write.topic];pg.push(`<section class="a4p">${head('我的人物畫像')}<h1 class="pt">我的人物畫像：${esc(T.t)}</h1><img class="pimg" src="img/${T.img}.webp" alt="">
   <p class="pins">看看圖畫，用放大鏡把短句變長。小二每句寫出一格；小三全段要有看得見的，也有說話或心理。</p>
   ${T.base.map((b,i)=>`<div class="p3 s-${TK[i]}"><b>${i+1}. ${esc(b)}</b>　<small>${T.hint[i].map(esc).join('、')}</small><div class="lines"><i></i><i></i></div></div>`).join('')}${foot}</section>`)}
  if(PRT.mine){const T=U.topics[S.write.topic];const t=S.write.lines.filter(s=>s.trim()).map(s=>/[。！？][」』]?$/.test(s.trim())?s.trim():s.trim()+'。').join('');pg.push(`<section class="a4p mine">${head('我的作品')}<h1 class="pt">${esc(T.t)}</h1><p class="ptxt">${t?hlT(t):'（還未寫句子）'}</p>
   ${S.stamp?`<div class="pstamp"><img src="img/w10_stamp.webp" alt=""><div>${stars(S.stars)}<p>人物放大師</p></div></div>`:''}${foot}</section>`)}
  if(PRT.key)pg.push(`<section class="a4p">${head('答案頁（家長用）')}<h1 class="pt">答案</h1><h3 class="pk">練習一</h3><p class="pkey">${U.ex1.map((q,i)=>`${i+1}. ${TN[q[3]]}`).join('　')}</p>
   <h3 class="pk">練習二</h3><p class="pkey">${U.ex2.map(([t,a],i)=>`${i+1}. ${a==='o'?'看得見（看）':'聽到想到（想）'}`).join('　')}</p>
   <h3 class="pk">練習三</h3><ol class="pkl">${U.ex3.map(bl=>`<li>${esc(bl.join(''))}</li>`).join('')}</ol>
   <h3 class="pk">範文：愛畫畫的Neko</h3><p class="pkey">${U.model.map(m=>esc(plain(m[1]))).join('')}</p>${foot}</section>`);
  return pg.join('');
}
function fitPages(d){d.querySelectorAll('.a4p').forEach(p=>{const b=p.querySelector('.pbody');let k=p.classList.contains('mine')?1.3:1;p.style.setProperty('--k',k);
  while(b.scrollHeight>b.clientHeight+1&&k>0.6){k=Math.round((k-0.03)*100)/100;p.style.setProperty('--k',k)}p.dataset.k=k})}
async function doPrint(){const d=$('#printdoc');d.innerHTML=buildPrint();
  await Promise.all([...d.querySelectorAll('img')].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
  d.classList.add('measure');fitPages(d);d.classList.remove('measure');document.body.classList.add('printing');setTimeout(()=>window.print(),200)}

render();
})();
