/* 三公仔寫作工作室 · 第1單元 五感觀察室 */
(function(){
'use strict';
const U=window.U1, $=s=>document.querySelector(s), app=$('#app');
const FACE={susu:'img/f_susu.webp',neko:'img/f_neko.webp',bobo:'img/f_bobo.webp'};
const NAME={susu:'Susu',neko:'Neko',bobo:'Bobo'};
const SC={see:'視',hear:'聽',smell:'嗅',taste:'味',touch:'觸'};
const SK=['see','hear','smell','taste','touch'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='ws_u1_v1';let store=null;try{store=window.localStorage;store.setItem('_t','1');store.removeItem('_t')}catch(e){store=null}
function load(){const f={done:{},flip:[],cmp:{},ex1:{},ex2:{},ex3:['','','','',''],ex3show:false,write:{topic:U.topics[0],grade:'p2',parts:['','','',''],open:1},checks:[],stars:0,stamp:false};
  try{const v=store&&JSON.parse(store.getItem(KEY));if(v)return Object.assign(f,v)}catch(e){}return f}
let S=load();
function save(){try{if(store)store.setItem(KEY,JSON.stringify(S))}catch(e){}}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1900)}

/* audio */
const au=new Audio();let seq=0;
function play(n){return new Promise(r=>{au.onended=au.onerror=()=>r();au.src='audio/'+n+'.mp3';const p=au.play();if(p&&p.catch)p.catch(()=>r())})}
function stopAudio(){seq++;au.pause();au.onended=null;document.querySelectorAll('.is-now').forEach(e=>e.classList.remove('is-now'))}
async function playSeq(list,mark){stopAudio();const my=seq;for(const [n,el] of list){if(my!==seq)return;if(el)el.classList.add('is-now');await play(n);if(el)el.classList.remove('is-now');if(my!==seq)return;await new Promise(r=>setTimeout(r,250))}}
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

function renderHome(){
  const n=nDone();
  app.innerHTML=`<section class="hero"><img src="img/w1_open.webp" alt="Susu、Neko和Bobo在公園野餐"><div class="hero-copy"><span class="eyebrow">小二至小三・第1單元</span><h1>五感觀察室</h1><p>用眼睛、耳朵、鼻子、舌頭和皮膚，寫出有畫面的句子。</p>
  <button class="btn pri big" id="start">${n?'繼續學習':'開始學習'}</button></div></section>
  <div class="crew">${[['susu','五感小隊長','教你用五感觀察'],['neko','結構小導遊','示範把句子變生動'],['bobo','心情小偵探','幫你檢查作品']].map(([k,t,d])=>`<div><img src="${FACE[k]}" alt=""><span><b>${NAME[k]}・${t}</b>${d}</span></div>`).join('')}</div>
  <h2 class="sec">學習路線<small>完成 ${n} / ${U.steps.length}</small></h2>
  <div class="path">${U.steps.map((s,i)=>`<button class="pstep ${S.done[s.id]?'is-done':''}" data-go="${s.id}" data-testid="step-${s.id}"><span class="no">${S.done[s.id]?'<svg><use href="#check"/></svg>':i+1}</span><img src="${FACE[s.who]}" alt=""><b>${s.name}</b><small>${s.sub}</small></button>`).join('')}</div>
  <div class="homefoot">
   <div class="stampbox ${S.stamp?'got':''}"><img src="img/w1_stamp.webp" alt="五感小達人印章"><div><b>${S.stamp?'你已獲得「五感小達人」印章':'完成自我檢查，就可以得到「五感小達人」印章'}</b>${S.stamp?`<div class="stars big">${stars(S.stars)}</div>`:''}</div></div>
   <button class="btn" id="prt"><svg><use href="#prn"/></svg>打印A4工作紙</button>
   <button class="btn ghost" id="reset">重新開始</button>
  </div>
  <div class="tip"><b>家長小貼士</b><ol>${['吃飯、坐車、行公園時，可以跟孩子玩「五感問答」：「你聽到甚麼？」「你聞到甚麼？」','孩子寫「很好玩」、「很開心」時，可以追問：「好玩在哪裏？你看到甚麼？」','先讓孩子口講，再寫下來，會容易得多。','不用每次五感齊全，三種已經很好。'].map(t=>`<li>${t}</li>`).join('')}</ol></div>`;
  $('#start').onclick=()=>go({v:(U.steps.find(s=>!S.done[s.id])||U.steps[0]).id});
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go({v:b.dataset.go}));
  $('#prt').onclick=printModal;
  $('#reset').onclick=()=>{confirmBox('要清除全部進度，重新開始嗎？',()=>{try{store&&store.removeItem(KEY)}catch(e){}S=load();go({v:'home'})})};
}
function stars(n,max=3){let h='';for(let i=0;i<max;i++)h+=`<svg class="${i<n?'on':''}"><use href="#star"/></svg>`;return `<span class="stars" aria-label="${n}粒星">${h}</span>`}
function confirmBox(t,ok){const m=$('#modal');m.innerHTML=`<div class="mbox"><p>${esc(t)}</p><div class="row"><button class="btn" id="mc">取消</button><button class="btn pri" id="mo">確定</button></div></div>`;m.hidden=false;$('#mc').onclick=closeModal;$('#mo').onclick=()=>{closeModal();ok()}}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML=''}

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
function renderStep(id){({open:stOpen,cards:stCards,compare:stCompare,ex1:stEx1,ex2:stEx2,ex3:stEx3,write:stWrite,model:stModel,check:stCheck})[id]()}

/* 1 開場 */
function stOpen(){
  shell('open',`<figure class="pic"><img src="img/w1_open.webp" alt="三個公仔在公園野餐"></figure>
  <div class="ctrl"><button class="btn pri" id="pall"><svg><use href="#play"/></svg>聽對話</button><button class="btn" id="pst"><svg><use href="#stop"/></svg>停止</button></div>
  <div class="chat">${U.open.map(([w,t],i)=>`<div class="bub ${w}" id="op${i}"><img src="${FACE[w]}" alt=""><div><b>${NAME[w]}</b><p>${esc(t)}</p></div>${spk('op_'+i)}</div>`).join('')}</div>`);
  $('#pall').onclick=()=>playSeq(U.open.map((_,i)=>['op_'+i,$('#op'+i)])).then(()=>markDone('open'));
  $('#pst').onclick=stopAudio;markDone('open');
}

/* 2 五感卡 */
function stCards(){
  const f=new Set(S.flip);
  shell('cards',`<p class="lead">按一下卡，把它翻過來。五張卡都看過，就完成這一步。<span class="cnt">已看 <b id="fc">${f.size}</b> / 5</span></p>
  <div class="cards">${U.senses.map((s,i)=>`<div class="card s-${s.k} ${f.has(s.k)?'seen':''}" data-c="${i}" data-testid="card-${s.k}">
   <div class="cin"><button class="cf front" aria-label="翻開${s.v}"><img src="img/${s.img}.webp" alt=""><span class="tag">${s.n}</span><b>${s.v}</b><small>按我翻轉</small></button>
   <div class="cf back"><div class="bh"><b>${s.v}</b><span class="tag">${s.n}</span>${spk('cq_'+s.k)}</div>
    <p class="q">問自己：${esc(s.q)}</p>
    <div class="chips">${s.words.map((w,j)=>`<button class="chip" data-a="cw_${s.k}_${j}">${esc(w)}</button>`).join('')}</div>
    <p class="ex"><span>例句</span>${esc(s.ex)}${spk('cx_'+s.k)}</p>
    <button class="btn sm turn">翻回去</button></div></div></div>`).join('')}</div>
  <div class="say susu"><img src="${FACE.susu}" alt=""><p><b>Susu 小提示</b>${esc(U.cardTip)}</p>${spk('ctip')}</div>`);
  app.querySelectorAll('.card').forEach(c=>{const i=+c.dataset.c,s=U.senses[i];
    c.querySelector('.front').onclick=()=>{c.classList.add('flip');c.classList.add('seen');stopAudio();play('ct_'+s.k);
      if(!S.flip.includes(s.k)){S.flip.push(s.k);save();$('#fc').textContent=S.flip.length;if(S.flip.length===5){markDone('cards');setTimeout(()=>{play('cards_done');toast('五張卡都看過了，做得好')},900)}}};
    c.querySelector('.turn').onclick=()=>c.classList.remove('flip');
  });
}

/* 3 對照 */
function stCompare(){
  const ans=S.cmp;
  shell('compare',`<p class="lead">同一個題目，Neko 寫了平淡版，Susu 幫他改成生動版。按「放大鏡」看看用了哪些感官。</p>
  <div class="vs"><div class="vbox plain"><h3><img src="${FACE.neko}" alt="">平淡版${spk('plain')}</h3><p>${esc(U.plain)}</p></div>
  <div class="vbox vivid" id="viv"><h3><img src="${FACE.susu}" alt="">生動版${spk('vivid')}</h3><p>${U.vivid.map(([k,t])=>k?`<span class="mk m-${k}"><i>${SC[k]}</i>${esc(t)}</span>`:esc(t)).join('')}</p>
   <button class="btn sm" id="lensb"><svg><use href="#lens"/></svg>放大鏡</button></div></div>
  <div class="legend">${SK.map(k=>`<span class="m-${k}"><i>${SC[k]}</i>${U.senses.find(s=>s.k===k).n}</span>`).join('')}</div>
  <h2 class="sub">問一問</h2>
  ${U.cmpQ.map((q,i)=>`<div class="qcard" data-q="${i}"><p><b>${i+1}.</b> ${esc(q.q)}${spk('cmq_'+i)}</p><div class="opts">${q.o.map((o,j)=>`<button class="opt ${ans[i]!=null&&j===q.a?'right':''}" data-o="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('')}
  <div class="say bobo ${Object.keys(ans).length===3?'':'hide'}" id="cend"><img src="${FACE.bobo}" alt=""><p><b>Bobo</b>${esc(U.cmpEnd)}</p>${spk('cmpend')}</div>`);
  $("#lensb").onclick=()=>{$('#viv').classList.toggle('lit')};
  app.querySelectorAll('.qcard').forEach(qc=>{const i=+qc.dataset.q,q=U.cmpQ[i];
    qc.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;
      if(j===q.a){b.classList.add('right');cheer();S.cmp[i]=1;save();if(Object.keys(S.cmp).length===3){$('#cend').classList.remove('hide');markDone('compare')}}
      else{b.classList.add('wrong');oops();setTimeout(()=>b.classList.remove('wrong'),700)}})});
}

/* 4 練習一 */
function stEx1(){
  shell('ex1',`<p class="lead">這句用了哪一種感官？按下面的圖示。全部答對，得一粒星。</p>
  <div class="ex1">${U.ex1.map(([t,a],i)=>{const got=S.ex1[i]||[];const done=a.every(k=>got.includes(k));
   return `<div class="qrow ${done?'done':''} ${i===10?'chal':''}" data-i="${i}">${i===10?'<span class="badge">挑戰題：要選兩個</span>':''}<p><b>${i+1}.</b> ${esc(t)}${spk('e1_'+i)}</p>
   <div class="sbtns">${SK.map(k=>`<button class="sb s-${k} ${got.includes(k)?'on':''}" data-k="${k}"><i>${SC[k]}</i>${U.senses.find(s=>s.k===k).n}</button>`).join('')}</div></div>`}).join('')}</div>
  <div class="result ${ex1Done()?'':'hide'}" id="r1">${stars(1,1)}<p>全部答對了，你是感官偵探！</p></div>`);
  app.querySelectorAll('.qrow').forEach(r=>{const i=+r.dataset.i,a=U.ex1[i][1];
    r.querySelectorAll('.sb').forEach(b=>b.onclick=()=>{const k=b.dataset.k;const got=S.ex1[i]||(S.ex1[i]=[]);
      if(a.every(x=>got.includes(x)))return;
      if(a.includes(k)){if(!got.includes(k))got.push(k);b.classList.add('on');save();
        if(a.every(x=>got.includes(x))){r.classList.add('done');cheer();if(ex1Done()){markDone('ex1');$('#r1').classList.remove('hide');setTimeout(()=>play('ex1_done'),1200)}}
        else{toast('對了，還有一個')}}
      else{b.classList.add('wrong');oops();setTimeout(()=>b.classList.remove('wrong'),700)}})});
}
function ex1Done(){return U.ex1.every(([t,a],i)=>a.every(k=>(S.ex1[i]||[]).includes(k)))}

/* 5 練習二 */
function stEx2(){
  shell('ex2',`<p class="lead">每句只要加一兩個好詞語，就會變得生動。按對的詞語，看看句子怎樣變。</p>
  <div class="ex2">${U.ex2.map((q,i)=>{const got=S.ex2[i]||[];const done=q.a.every(j=>got.includes(j));
   return `<div class="qcard ex2c ${done?'done':''}" data-i="${i}"><p class="pl"><b>${i+1}.</b> ${esc(q.s)}${spk('e2_'+i)}</p>
   <p class="hint">加甚麼感官：<span>${q.h}</span>${q.a.length>1?'（要選兩個詞語）':''}</p>
   <div class="chips">${q.o.map((o,j)=>`<button class="chip ${got.includes(j)?'on':''}" data-o="${j}">${esc(o)}</button>`).join('')}</div>
   <div class="newsent ${done?'':'hide'}"><span>變生動了</span>${esc(q.r)}${spk('e2r_'+i)}</div>
   <details class="own"><summary>我想自己改寫</summary><textarea id="own${i}" rows="2" placeholder="在這裏寫你的句子">${esc((S.ex2own||{})[i]||'')}</textarea>${micBtn('own'+i)}</details></div>`}).join('')}</div>
  <div class="say neko ${ex2Done()?'':'hide'}" id="r2"><img src="${FACE.neko}" alt=""><p><b>Neko</b>${esc(U.ex2End)}</p>${spk('ex2end')}</div>`);
  app.querySelectorAll('.ex2c').forEach(c=>{const i=+c.dataset.i,q=U.ex2[i];
    c.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;const got=S.ex2[i]||(S.ex2[i]=[]);
      if(q.a.every(x=>got.includes(x)))return;
      if(q.a.includes(j)){if(!got.includes(j))got.push(j);b.classList.add('on');save();
        if(q.a.every(x=>got.includes(x))){c.classList.add('done');c.querySelector('.newsent').classList.remove('hide');stopAudio();play('e2r_'+i);
          if(ex2Done()){markDone('ex2');$('#r2').classList.remove('hide')}}else toast('對了，再選一個')}
      else{b.classList.add('wrong');oops();setTimeout(()=>b.classList.remove('wrong'),700)}});
    const ta=c.querySelector('textarea');ta.oninput=()=>{(S.ex2own||(S.ex2own={}))[i]=ta.value;save()};
  });
}
function ex2Done(){return U.ex2.every((q,i)=>q.a.every(j=>(S.ex2[i]||[]).includes(j)))}

/* 6 練習三 */
function stEx3(){
  shell('ex3',`<figure class="pic"><img src="img/w1_icecream.webp" alt="三個公仔排隊買雪糕"></figure>
  <p class="lead">看看圖畫，想像你也在雪糕車前面。最少完成三格，每格寫一句。可以打字，也可以按「講出來」。</p>
  <div class="ex3">${U.ex3.map((b,i)=>{const s=U.senses.find(x=>x.k===b.k);return `<div class="sbox s-${b.k}"><div class="sbh"><i>${SC[b.k]}</i><b>${s.v}</b></div>
   <textarea id="x3_${i}" rows="2" placeholder="${b.st}……">${esc(S.ex3[i]||'')}</textarea>
   <div class="sbf">${micBtn('x3_'+i)}<button class="btn sm ghost showm" data-i="${i}">看 Susu 示範</button></div>
   <p class="model ${S.ex3show?'':'hide'}" id="m3_${i}"><img src="${FACE.susu}" alt="">${esc(b.m)}${spk('e3m_'+i)}</p></div>`}).join('')}</div>
  <div class="say bobo"><img src="${FACE.bobo}" alt=""><p><b>Bobo 的小提醒</b>${esc(U.ex3Tip)}</p>${spk('ex3tip')}</div>
  <div class="ctrl"><button class="btn pri" id="ck3">我寫好了</button><span class="mut" id="c3"></span></div>`);
  U.ex3.forEach((_,i)=>{const t=$('#x3_'+i);t.oninput=()=>{S.ex3[i]=t.value;save()}});
  app.querySelectorAll('.showm').forEach(b=>b.onclick=()=>{const m=$('#m3_'+b.dataset.i);m.classList.toggle('hide');if(!m.classList.contains('hide')){stopAudio();play('e3m_'+b.dataset.i)}});
  $('#ck3').onclick=()=>{const n=S.ex3.filter(t=>t.trim().length>=4).length;
    if(n>=3){markDone('ex3');cheer();$('#c3').textContent=`你完成了 ${n} 格，做得好。`}else{oops();$('#c3').textContent=`現在完成了 ${n} 格，最少要三格啊。`}};
}

/* 7 寫一段 */
function cnt(t){return (t.match(/[\u3400-\u9fff]/g)||[]).length}
function stWrite(){
  const W=S.write,G=U.grids[W.topic],tg=U.target[W.grade];
  shell('write',`<div class="wtop"><label>題目<select id="topic">${U.topics.map(t=>`<option ${t===W.topic?'selected':''}>${t}</option>`).join('')}</select></label>
   <div class="seg" role="group" aria-label="年級"><button class="${W.grade==='p2'?'on':''}" data-g="p2">小二</button><button class="${W.grade==='p3'?'on':''}" data-g="p3">小三</button></div></div>
  <p class="lead">一格一格寫。寫完一格，按「下一格」。按好詞語，可以把它加進句子。目標：<b>${tg[0]} 至 ${tg[1]} 字</b>。</p>
  <div class="grids">${G.map((g,i)=>`<div class="grid4 ${i<W.open?'':'locked'}" data-i="${i}"><div class="gh"><span class="gn">${i+1}</span><b>${g.t}</b><small>${g.d}</small></div>
   ${i<W.open?`<p class="gq">${esc(g.q)}</p><div class="chips">${g.w.map(w=>`<button class="chip add" data-w="${esc(w)}" data-t="g${i}">${esc(w)}</button>`).join('')}</div>
   <textarea id="g${i}" rows="3" placeholder="在這裏寫……">${esc(W.parts[i]||'')}</textarea><div class="sbf">${micBtn('g'+i)}${i===W.open-1&&i<3?`<button class="btn sm pri nextg">下一格</button>`:''}</div>`:'<p class="gq mut">寫好上一格，就會打開。</p>'}</div>`).join('')}</div>
  <div class="meter"><span>字數：<b id="wc">0</b></span><div class="bar"><i id="wbar"></i></div><span id="wmsg"></span></div>
  <div class="preview"><h3>我的段落</h3><p id="pv"></p></div>
  <div class="ctrl"><button class="btn pri" id="wdone">寫好了，去檢查</button></div>`);
  const upd=()=>{const all=W.parts.join('');const n=cnt(all);$('#wc').textContent=n;$('#wbar').style.width=Math.min(100,n/tg[1]*100)+'%';
    $('#wmsg').textContent=n<tg[0]?`還差 ${tg[0]-n} 字`:n<=tg[1]?'字數剛剛好':'寫得很豐富';$('#pv').textContent=W.parts.filter(Boolean).join('')||'（寫好的句子會在這裏連成一段）'};
  upd();
  $('#topic').onchange=e=>{if(W.parts.some(p=>p.trim())){confirmBox('換題目會清除已寫的內容，確定嗎？',()=>{W.topic=e.target.value;W.parts=['','','',''];W.open=1;save();stWrite()});e.target.value=W.topic;return}W.topic=e.target.value;save();stWrite()};
  app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{W.grade=b.dataset.g;save();stWrite()});
  G.forEach((_,i)=>{const t=$('#g'+i);if(t)t.oninput=()=>{W.parts[i]=t.value;save();upd()}});
  app.querySelectorAll('.chip.add').forEach(b=>b.onclick=()=>{const t=$('#'+b.dataset.t);const p=t.selectionStart!=null?t.selectionStart:t.value.length;t.value=t.value.slice(0,p)+b.dataset.w+t.value.slice(p);t.dispatchEvent(new Event('input'));t.focus()});
  const nx=app.querySelector('.nextg');if(nx)nx.onclick=()=>{const i=W.open-1;if(cnt(W.parts[i]||'')<4){toast('先寫一句吧');return}W.open++;save();const y=window.scrollY;stWrite();window.scrollTo(0,y);const t=$('#g'+(W.open-1));if(t)t.focus({preventScroll:false})};
  $('#wdone').onclick=()=>{const n=cnt(W.parts.join(''));if(n<20){toast('再多寫一點，才去檢查吧');return}markDone('write');go({v:'check'})};
}

/* 8 範文 */
function stModel(){
  shell('model',`<figure class="pic"><img src="img/w1_model.webp" alt="公園野餐和風箏"></figure>
  <div class="ctrl"><button class="btn pri" id="mall"><svg><use href="#play"/></svg>Susu 讀全文</button><button class="btn" id="mst"><svg><use href="#stop"/></svg>停止</button><button class="btn" id="note"><svg><use href="#lens"/></svg>看旁註</button></div>
  <article class="essay" id="es"><h2>星期日的公園</h2>${U.model.map(([t,n],i)=>`<div class="ep"><p id="mp${i}">${hl(t)}</p><aside><img src="${FACE.susu}" alt="">${esc(n)}</aside></div>`).join('')}
  <p class="sum">全文用了：視覺、聽覺、嗅覺、味覺、觸覺，五種感官全部出現。</p></article>`);
  $('#mall').onclick=()=>playSeq(U.model.map((_,i)=>['md_'+i,$('#mp'+i)])).then(()=>markDone('model'));
  $('#mst').onclick=stopAudio;$('#note').onclick=()=>{$('#es').classList.toggle('notes');markDone('model')};
}

/* 五感詞語標示 */
let RX=null;
function lexRx(){if(RX)return RX;const all=[];SK.forEach(k=>U.lex[k].forEach(w=>all.push([w,k])));all.sort((a,b)=>b[0].length-a[0].length);RX={re:new RegExp(all.map(a=>a[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),map:new Map(all)};return RX}
function hl(t){const {re,map}=lexRx();let out='',last=0;t.replace(re,(m,off)=>{out+=esc(t.slice(last,off))+`<span class="h-${map.get(m)}">${esc(m)}</span>`;last=off+m.length;return m});return out+esc(t.slice(last))}
function analyse(t){const {re,map}=lexRx();const f={};(t.match(re)||[]).forEach(m=>{const k=map.get(m);(f[k]||(f[k]=[])).push(m)});
  const sents=t.split(/(?<=[。！？])/).filter(s=>s.trim());const lastS=sents[sents.length-1]||'';
  return {f,n:Object.keys(f).length,ono:/(.)\1|「[^」]{1,6}」/.test(t)&&!!f.hear,colour:!!f.see,mood:U.moods.some(m=>lastS.includes(m))}}

/* 9 自我檢查 */
function stCheck(){
  const txt=S.write.parts.join('').trim();
  if(!txt){shell('check',`<div class="empty"><img src="${FACE.bobo}" alt=""><p>你還未寫段落。先去「寫一段」，寫好再回來讓 Bobo 幫你檢查吧。</p><button class="btn pri" data-go="write">去寫一段</button></div>`);return}
  const A=analyse(txt);const auto=[A.n>=3,A.ono,A.colour,null,A.mood];
  shell('check',`<p class="lead">Bobo 已經把你用到的五感詞語塗上顏色。看看你用了哪些感官，再逐項剔選。</p>
  <div class="mine"><h3>${esc(S.write.topic)}</h3><p>${hl(txt)}</p></div>
  <div class="senses5">${SK.map(k=>`<div class="s5 s-${k} ${A.f[k]?'on':''}"><i>${SC[k]}</i><b>${U.senses.find(s=>s.k===k).n}</b><small>${A.f[k]?esc([...new Set(A.f[k])].slice(0,3).join('、')):'未找到'}</small></div>`).join('')}</div>
  <p class="found">Bobo 找到你用了 <b>${A.n}</b> 種感官。${A.n<3?'試試回去多加一兩種吧。':'很好！'}</p>
  <h2 class="sub">我的檢查清單</h2>
  <div class="checks">${U.checks.map((c,i)=>`<label class="ck"><input type="checkbox" data-i="${i}" ${S.checks.includes(i)?'checked':''}><span>${esc(c)}</span>${auto[i]===true?'<em>Bobo 也找到了</em>':auto[i]===false?'<em class="no">Bobo 未找到</em>':''}</label>`).join('')}</div>
  <div class="ctrl"><button class="btn" data-go="write"><svg><use href="#back"/></svg>回去修改</button><button class="btn pri" id="fin" data-testid="finish">完成，拿印章</button></div>`);
  app.querySelectorAll('.ck input').forEach(c=>c.onchange=()=>{const i=+c.dataset.i;S.checks=S.checks.filter(x=>x!==i);if(c.checked)S.checks.push(i);save()});
  $('#fin').onclick=()=>{const st=A.n>=4&&(A.mood||S.checks.includes(4))?3:A.n>=3?2:1;S.stars=Math.max(S.stars||0,st);S.stamp=true;markDone('check');save();stampModal(st,A.n)};
}
function stampModal(st,n){const m=$('#modal');
  m.innerHTML=`<div class="mbox"><h2>蓋印章</h2><img class="stamp" src="img/w1_stamp.webp" alt="五感小達人印章"><div class="stars big">${stars(st)}</div>
  <p>你用了 ${n} 種感官。${st===3?'三粒星，真厲害！':st===2?'兩粒星，很好！下次試試用四種感官，再加心情結尾。':'一粒星。回去多加兩種感官，可以拿更多星星。'}</p>
  <p class="mut">一粒星：一至兩種感官　兩粒星：三種感官　三粒星：四種或以上，加心情結尾</p>
  <div class="row"><button class="btn" id="mdia" data-testid="to-diary"><svg><use href="#check"/></svg>存入小日記</button><button class="btn" id="mprt"><svg><use href="#prn"/></svg>打印我的作品</button><button class="btn pri" id="mok">好</button></div></div>`;
  m.hidden=false;stopAudio();play('stamp');$('#mok').onclick=()=>{closeModal();go({v:'home'})};$('#mdia').onclick=()=>{if(!window.toDiary||!toDiary(S.write.topic,S.write.parts.join('').trim(),U.title))toast('未有作品可以存入');};$('#mprt').onclick=()=>{closeModal();PRT={cards:false,ex12:false,ex3:false,write:false,mine:true,key:false};doPrint()};
}

/* ---------- A4 打印 ---------- */
let PRT={cards:true,ex12:true,ex3:true,write:true,mine:false,key:false};
function printModal(){const m=$('#modal');
  const it=[['cards','五感卡','五張卡，可剪出來'],['ex12','練習一和練習二','感官偵探、句子變變變'],['ex3','練習三','雪糕車來了五感格子'],['write','寫一段','四格大綱和原稿紙'],['mine','我的作品','把小朋友寫好的段落印出來'],['key','答案頁','給爸爸媽媽核對']];
  m.innerHTML=`<div class="mbox pbox"><h2>打印 A4 工作紙</h2><div class="pchk">${it.map(([k,t,d])=>`<label><input type="checkbox" data-k="${k}" ${PRT[k]?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div>
  <div class="row"><button class="btn" id="pc">取消</button><button class="btn pri" id="pg" data-testid="print-go"><svg><use href="#prn"/></svg>打印</button></div></div>`;
  m.hidden=false;m.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{PRT[c.dataset.k]=c.checked});
  $('#pc').onclick=closeModal;$('#pg').onclick=()=>{if(!Object.values(PRT).some(Boolean)){toast('請最少揀一項');return}closeModal();doPrint()};
}
function buildPrint(){
  const head=sub=>`<header class="ph"><div><span class="ph-st">五感觀察室</span><span class="ph-sub">${sub}</span></div><div class="ph-r">姓名：<i></i>日期：<i class="d"></i></div></header><div class="pbody">`;
  const foot=`</div><footer class="pf">三公仔寫作工作室・第1單元・五感觀察室</footer>`;
  const pg=[];const box='<span class="bx"></span>';
  if(PRT.cards)pg.push(`<section class="a4p">${head('五感卡')}<h1 class="pt">五感卡：五個好幫手</h1><div class="pcards">${U.senses.map(s=>`<div class="pcard s-${s.k}"><img src="img/${s.img}.webp" alt=""><div><b>${s.v}（${s.n}）</b><p class="pq2">${esc(s.q)}</p><p class="pw2">${s.words.map(esc).join('、')}</p><p class="pe">例：${esc(s.ex)}</p></div></div>`).join('')}</div>${foot}</section>`);
  if(PRT.ex12)pg.push(`<section class="a4p">${head('練習一和練習二')}<h1 class="pt">練習一：感官偵探</h1><p class="pins">這句用了哪一種感官？在方格內剔選。（第11題要選兩個）</p>
   <table class="ptab"><thead><tr><th></th><th>句子</th>${SK.map(k=>`<th>${U.senses.find(s=>s.k===k).n}</th>`).join('')}</tr></thead><tbody>${U.ex1.map(([t],i)=>`<tr><td>${i+1}</td><td>${esc(t)}</td>${SK.map(()=>`<td class="c">${box}</td>`).join('')}</tr>`).join('')}</tbody></table>
   <h1 class="pt sm">練習二：句子變變變</h1><p class="pins">圈出合適的詞語，再把句子寫得更生動。</p>
   ${U.ex2.map((q,i)=>`<div class="pex2"><p><b>${i+1}.</b> ${esc(q.s)}　<small>（${q.h}）</small>　${q.o.map(o=>`<span class="pchip">${esc(o)}</span>`).join('')}</p><div class="lines"><i></i></div></div>`).join('')}${foot}</section>`);
  if(PRT.ex3)pg.push(`<section class="a4p">${head('練習三')}<h1 class="pt">練習三：雪糕車來了</h1><img class="pimg" src="img/w1_icecream.webp" alt=""><p class="pins">看看圖畫，最少完成三格，每格寫一句。</p>
   ${U.ex3.map(b=>`<div class="p3 s-${b.k}"><b>${U.senses.find(s=>s.k===b.k).v}</b><div class="lines"><i><span>${b.st}</span></i><i></i></div></div>`).join('')}${foot}</section>`);
  if(PRT.write){const G=U.grids[S.write.topic];pg.push(`<section class="a4p">${head('寫一段')}<h1 class="pt">寫一段：${esc(S.write.topic)}</h1>
   <div class="p4">${G.map((g,i)=>`<div><b>${i+1}. ${g.t}</b><small>${esc(g.q)}</small><span>${g.w.map(esc).join('　')}</span></div>`).join('')}</div>
   <p class="pins">在原稿紙上寫一段。小二 60 至 100 字，小三 100 至 150 字。</p><div class="gridpaper">${'<i></i>'.repeat(150)}</div>${foot}</section>`)}
  if(PRT.mine){const t=S.write.parts.join('').trim();pg.push(`<section class="a4p mine">${head('我的作品')}<h1 class="pt">${esc(S.write.topic)}</h1><p class="ptxt">${t?hl(t):'（還未寫段落）'}</p>
   ${S.stamp?`<div class="pstamp"><img src="img/w1_stamp.webp" alt=""><div>${stars(S.stars)}<p>五感小達人</p></div></div>`:''}${foot}</section>`)}
  if(PRT.key)pg.push(`<section class="a4p">${head('答案頁（家長用）')}<h1 class="pt">答案</h1><h3 class="pk">練習一</h3><p class="pkey">${U.ex1.map(([t,a],i)=>`${i+1}. ${a.map(k=>U.senses.find(s=>s.k===k).n).join('和')}`).join('　')}</p>
   <h3 class="pk">練習二（參考答案）</h3><ol class="pkl">${U.ex2.map(q=>`<li>${esc(q.r)}</li>`).join('')}</ol>
   <h3 class="pk">練習三（Susu 示範）</h3><ol class="pkl">${U.ex3.map(b=>`<li>${esc(b.m)}</li>`).join('')}</ol>
   <h3 class="pk">範文：星期日的公園</h3><p class="pkey">${U.model.map(m=>esc(m[0])).join('')}</p>${foot}</section>`);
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
