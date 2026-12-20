(function(){
 var U=[
  {href:'u1.html',img:'img/w1_open.webp',no:'第1單元',t:'五感觀察室',d:'用眼睛、耳朵、鼻子、舌頭和皮膚，寫出有畫面的句子。',key:'ws_u1_v1',stamp:'img/w1_stamp.webp',sn:'五感小達人'},
  {href:'u2.html',img:'img/w2_open.webp',no:'第2單元',t:'句子變變變',d:'揮一揮五支魔法棒，把短短的句子變長、變生動。',key:'ws_u2_v1',stamp:'img/w2_stamp.webp',sn:'句子魔法師'},
  {href:'u3.html',img:'img/w3_open.webp',no:'第3單元',t:'聲音魔法',d:'打開五個聲音寶盒，把聽到的聲音寫進句子。',key:'ws_u3_v1',stamp:'img/w3_stamp.webp',sn:'聲音魔法師'},
  {href:'u4.html',img:'img/w4_open.webp',no:'第4單元',t:'靜態與動態',d:'像拍照片寫靜態，像拍影片寫動態，讓畫面活起來。',key:'ws_u4_v1',stamp:'img/w4_stamp.webp',sn:'動靜小導演'},
  {href:'u5.html',img:'img/w5_open.webp',no:'第5單元',t:'移步換景地圖',d:'拿着地圖一站一站走，先寫走到哪裏，再寫看見甚麼。',key:'ws_u5_v1',stamp:'img/w5_stamp.webp',sn:'移步小導遊'},
  {href:'u6.html',img:'img/w6_open.webp',no:'第6單元',t:'定點描寫',d:'站定在一個地方，由近到遠慢慢看，一個方向寫一句。',key:'ws_u6_v1',stamp:'img/w6_stamp.webp',sn:'定點小畫家'},
  {href:'u7.html',img:'img/w7_open.webp',no:'第7單元',t:'開頭結尾百寶箱',d:'打開百寶箱，用時地、提問、對話開頭，用感受和希望結尾。',key:'ws_u7_v1',stamp:'img/w7_stamp.webp',sn:'百寶箱小作家'},
  {href:'u8.html',img:'img/w8_open.webp',no:'第8單元',t:'段落小橋',d:'在句子和段落之間搭一道小橋，讓文章讀起來順暢。',key:'ws_u8_v1',stamp:'img/w8_stamp.webp',sn:'搭橋小工程師'},
  {href:'u9.html',img:'img/w9_open.webp',no:'第9單元',t:'故事山',d:'開始、經過、難題、解決、結局，一起爬一座故事山。',key:'ws_u9_v1',stamp:'img/w9_stamp.webp',sn:'故事山登山家'},
  {href:'u10.html',img:'img/w10_open.webp',no:'第10單元',t:'人物放大鏡',d:'用放大鏡看人物：外貌、動作、神態、語言、心理，把人寫活。',key:'ws_u10_v1',stamp:'img/w10_stamp.webp',sn:'人物放大師'}
 ];
 var store=null;try{store=window.localStorage}catch(e){}
 function st(k){try{return JSON.parse(store.getItem(k))||{}}catch(e){return {}}}
 function stars(n){var h='';for(var i=0;i<3;i++)h+='<svg class="'+(i<n?'on':'')+'"><use href="#star"/></svg>';return '<span class="stars">'+h+'</span>'}
 document.getElementById('units').innerHTML=U.map(function(u){var s=st(u.key),d=s.done?Object.keys(s.done).length:0;
  return '<a class="ucard" href="'+u.href+'"><img src="'+u.img+'" alt=""><div class="ub"><small>'+u.no+'</small><b>'+u.t+'</b><p>'+u.d+'</p>'+
  '<div class="st">'+(s.stamp?'<img src="'+u.stamp+'" alt="">已獲「'+u.sn+'」印章 '+stars(s.stars||0):'完成 '+d+' / 9 步')+'</div>'+
  '<span class="btn pri go">'+(d?'繼續':'開始')+'</span></div></a>'}).join('');
})();
