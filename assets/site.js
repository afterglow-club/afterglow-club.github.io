(function(){
  var gate=document.getElementById('agegate'),KEY='afterglow_18_ok';
  function ok(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
  if(gate&&!ok()){gate.hidden=false;document.body.classList.add('locked');}
  var yes=document.getElementById('ageyes');
  if(yes)yes.addEventListener('click',function(){try{localStorage.setItem(KEY,'1')}catch(e){}gate.hidden=true;document.body.classList.remove('locked');});
  var b=document.getElementById('burger'),n=document.getElementById('nav');
  if(b&&n)b.addEventListener('click',function(){n.classList.toggle('open')});
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
  var rp=document.getElementById('rp');
  if(rp)window.addEventListener('scroll',function(){var h=document.documentElement,t=h.scrollHeight-h.clientHeight;rp.style.width=(t>0?h.scrollTop/t*100:0)+'%'},{passive:true});
  var ax=document.querySelector('.anchor .x');
  if(ax)ax.addEventListener('click',function(){var a=ax.parentNode;a.parentNode.removeChild(a);document.body.style.paddingBottom='0'});
})();
