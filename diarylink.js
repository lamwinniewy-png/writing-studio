/* 存入小日記：把作品帶去 qqdiary.vercel.app（小朋友在那邊輸入密碼後按儲存） */
(function(){
  var DIARY=window.DIARY_URL||'https://qqdiary.vercel.app/';
  function enc(o){var b=new TextEncoder().encode(JSON.stringify(o)),s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  window.toDiary=function(title,body,unit){
    body=String(body||'').trim();if(!body)return false;
    var url=DIARY+'#/import/'+enc({title:String(title||'').slice(0,40),body:body.slice(0,3000),unit:unit||''});
    var w=window.open(url,'_blank');if(!w)location.href=url;return true};
})();
