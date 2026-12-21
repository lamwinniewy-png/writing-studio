/* 雲端同步：把各單元進度存到小日記伺服器（qqdiary.vercel.app），換裝置也能繼續。
   只同步 ws_uN_vN 進度；密碼只用來換取一個只可讀寫進度的鎖匙。 */
(function(){
  var BASE=window.SYNC_URL||'https://qqdiary.vercel.app';
  var ls;try{ls=window.localStorage;ls.setItem('_s','1');ls.removeItem('_s')}catch(e){return}
  var TK='ws_sync_tok',META='ws_sync_meta',RX=/^ws_u\d{1,2}_v\d$/;
  var P=Storage.prototype,oSet=P.setItem,oRem=P.removeItem,oGet=P.getItem;
  var applying=false,timer=null,busy=false,again=false,state='off',chip=null,booting=true,boot={};

  function gm(){try{return JSON.parse(oGet.call(ls,META))||{}}catch(e){return {}}}
  function sm(m){oSet.call(ls,META,JSON.stringify(m))}
  function tok(){return oGet.call(ls,TK)}
  function cur(k){try{return JSON.parse(oGet.call(ls,k))}catch(e){return null}}
  function score(d){if(!d||typeof d!=='object')return 0;return Object.keys(d.done||{}).length*100000+JSON.stringify(d).length}

  P.setItem=function(k,v){var mine=this===ls&&!applying&&RX.test(k),old=mine?oGet.call(this,k):null;oSet.call(this,k,v);if(mine&&old!==String(v))mark(k)};
  P.removeItem=function(k){oRem.call(this,k);if(this===ls&&!applying&&RX.test(k))mark(k)};
  function mark(k){if(booting){boot[k]=1;return}var m=gm();m[k]=m[k]||{rev:0};m[k].dirty=1;sm(m);if(tok()){status('wait');clearTimeout(timer);timer=setTimeout(push,1500)}}

  function api(path,opt){opt=opt||{};opt.headers=Object.assign({'Content-Type':'application/json'},opt.headers||{});
    return fetch(BASE+path,opt).then(function(r){if(r.status===401){oRem.call(ls,TK);status('off');throw new Error('auth')}
      if(!r.ok)throw new Error('http');return r.json()})}

  function push(keepalive){
    if(!tok()){status('off');return Promise.resolve()}
    if(busy){again=true;return Promise.resolve()}
    var m=gm(),items={},n=0;
    for(var k in m)if(m[k].dirty&&RX.test(k)){items[k]=cur(k);n++}
    if(!n){status('ok');return Promise.resolve()}
    busy=true;status('wait');
    return api('/api/studio',{method:'POST',headers:{'X-Token':tok()},body:JSON.stringify({items:items}),keepalive:!!keepalive})
      .then(function(o){var m=gm();for(var k in o.revs){m[k]=m[k]||{};m[k].rev=o.revs[k];
          if(JSON.stringify(items[k])===JSON.stringify(cur(k)))delete m[k].dirty}
        sm(m);status('ok')})
      .catch(function(e){if(e.message!=='auth')status('err')})
      .then(function(){busy=false;if(again){again=false;push()}});
  }

  function pageKeys(){var u=location.pathname.match(/u(\d+)\.html$/);return u?['ws_u'+u[1]+'_v1']:null}

  function pull(){
    if(!tok()){endBoot();status('off');return Promise.resolve()}
    status('wait');
    return api('/api/studio',{headers:{'X-Token':tok()}}).then(function(o){
      var units=o.units||{},m=gm(),changed=[];
      for(var k in units){if(!RX.test(k))continue;var u=units[k],l=m[k];
        if(!l||!l.rev){ // 這部機第一次同步：保留進度較多的一份
          var mine=cur(k);
          if(mine&&score(mine)>score(u.data)){m[k]={rev:u.rev,dirty:1};continue}
          l={rev:0};
        }
        if(u.rev>(l.rev||0)){
          if(l.dirty){m[k].rev=u.rev;continue} // 本機有未上載的新改動，以本機為準
          applying=true;try{if(u.data===null)oRem.call(ls,k);else oSet.call(ls,k,JSON.stringify(u.data))}finally{applying=false}
          m[k]={rev:u.rev};changed.push(k);
        }
      }
      for(var i=0;i<ls.length;i++){var key=ls.key(i);if(RX.test(key)&&!units[key]&&!m[key])m[key]={rev:0,dirty:1}}
      for(var b in boot)if(!m[b]||(units[b]&&m[b].rev===units[b].rev&&JSON.stringify(units[b].data)!==JSON.stringify(cur(b)))){m[b]=m[b]||{rev:0};m[b].dirty=1}
      boot={};booting=false;
      sm(m);
      var pk=pageKeys(),need=changed.length&&(!pk||changed.some(function(k){return pk.indexOf(k)>=0}));
      if(need){location.reload();return}
      return push();
    }).catch(function(e){endBoot();if(e.message!=='auth')status('err')});
  }
  function endBoot(){if(!booting)return;booting=false;var m=gm();for(var b in boot){m[b]=m[b]||{rev:0};m[b].dirty=1}boot={};sm(m)}

  /* ---------- 介面 ---------- */
  var TXT={off:'連接雲端',wait:'儲存中…',ok:'已存到雲端',err:'未能連線'};
  var CLOUD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.5 4.5 0 0 0 7 18z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  function status(s){state=s;if(!chip)return;chip.className='sync s-'+s;chip.querySelector('span').textContent=TXT[s];
    chip.setAttribute('aria-label',s==='off'?'連接雲端，換裝置也能繼續':TXT[s])}
  function css(){var st=document.createElement('style');st.textContent=
    '.sync{display:inline-flex;align-items:center;gap:5px;font-size:14px;padding:2px 12px 2px 9px;border-radius:99px;background:var(--sky-l);color:var(--sky-d);white-space:nowrap}'+
    '.topr{flex-wrap:wrap}.top .unit,.top .allu{white-space:nowrap}'+
    '.sync svg{width:18px;height:18px}.sync.s-ok{background:var(--mint-l);color:var(--mint-d)}.sync.s-off{background:var(--butter-l);color:var(--butter-d)}.sync.s-err{background:var(--pink-l);color:var(--pink-d)}'+
    '.syncbg{position:fixed;inset:0;background:rgba(94,61,53,.35);display:flex;align-items:center;justify-content:center;z-index:99;padding:18px}'+
    '.syncbox{background:#fff;border-radius:var(--r-lg);border:4px solid var(--pink-l);box-shadow:var(--shadow);max-width:380px;width:100%;padding:22px;text-align:center}'+
    '.syncbox h2{font-family:var(--f-display);color:var(--pink-d);font-size:26px;margin-bottom:6px}.syncbox p{font-size:16px;color:var(--ink-2)}'+
    '.syncbox input{font:inherit;font-size:28px;letter-spacing:12px;text-align:center;width:170px;margin:14px auto 6px;display:block;border:3px solid var(--line);border-radius:16px;padding:6px 0 6px 12px;color:var(--ink)}'+
    '.syncbox input:focus{outline:none;border-color:var(--pink)}'+
    '.syncbox .row{display:flex;gap:10px;justify-content:center;margin-top:12px}.syncbox button{padding:8px 20px;border-radius:99px;font-size:17px;background:var(--pink-l);color:var(--pink-d)}'+
    '.syncbox button.go{background:var(--pink);color:#fff}.syncbox .msg{min-height:24px;color:var(--pink-d);font-size:15px}'+
    '@media (max-width:560px){.sync span{display:none}.sync{padding:4px 7px}.sync.s-off span{display:inline}.sync.s-off{padding:2px 12px 2px 9px}}';
    document.head.appendChild(st)}
  function modal(){
    var bg=document.createElement('div');bg.className='syncbg';
    bg.innerHTML='<div class="syncbox" role="dialog" aria-modal="true" aria-labelledby="syh"><h2 id="syh">連接雲端</h2><p>輸入小日記的密碼，各單元的進度就會自動存到雲端。換了 iPad 或電腦，也能接着做。</p>'+
      '<input type="password" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="密碼"><div class="msg"></div>'+
      '<div class="row"><button type="button" class="no">稍後</button><button type="button" class="go">連接</button></div></div>';
    document.body.appendChild(bg);var inp=bg.querySelector('input'),msg=bg.querySelector('.msg');inp.focus();
    function close(){bg.remove()}
    function go(){var pin=inp.value.trim();if(!pin){msg.textContent='請輸入密碼';return}msg.textContent='連接中…';
      fetch(BASE+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:pin,scope:'studio'})})
        .then(function(r){return r.json().then(function(o){return [r.status,o]})})
        .then(function(a){if(a[1].token){oSet.call(ls,TK,a[1].token);close();pull()}else msg.textContent=a[1].error||'密碼不對'})
        .catch(function(){msg.textContent='未能連線，請稍後再試'})}
    bg.querySelector('.go').onclick=go;bg.querySelector('.no').onclick=close;
    inp.onkeydown=function(e){if(e.key==='Enter')go()};bg.onclick=function(e){if(e.target===bg)close()};
  }
  function mount(){
    css();chip=document.createElement('button');chip.type='button';chip.innerHTML=CLOUD+'<span></span>';
    chip.setAttribute('data-testid','sync-chip');
    chip.onclick=function(){if(state==='off')modal();else if(state==='err')pull();else push()};
    var host=document.querySelector('.top .topr')||document.querySelector('.top .top-in');
    if(host){var u=host.querySelector('.unit');if(host.classList.contains('topr'))host.insertBefore(chip,host.firstChild);
      else{var w=document.createElement('span');w.className='topr';if(u)host.insertBefore(w,u);else host.appendChild(w);w.appendChild(chip);if(u)w.appendChild(u)}}
    status(state);
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  pull();
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){clearTimeout(timer);push(true)}else pull()});
  window.addEventListener('online',function(){pull()});
  window.wsSync={pull:pull,push:push,connect:modal};
})();
