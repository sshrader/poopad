(function(){
  // The silly bits: the hero toilet flushes, and a successful launch makes it rain.
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.poopRain=function(){
    if(reduce)return;
    var box=document.createElement('div');box.className='rain';box.setAttribute('aria-hidden','true');
    for(var i=0;i<28;i++){
      var p=document.createElement('img');p.src='/poop.svg';p.alt='';
      var size=26+Math.random()*44;
      p.style.cssText='left:'+(Math.random()*96)+'%;width:'+size+'px;animation-delay:'+(Math.random()*1.4)+'s;animation-duration:'+(1.8+Math.random()*1.4)+'s;--spin:'+(Math.random()*720-360)+'deg';
      box.appendChild(p);
    }
    document.body.appendChild(box);setTimeout(function(){box.remove()},5000);
  };
  var t=document.getElementById('throne');if(!t)return;
  var quips=['It came back. They always come back.','Liquidity: brown and flowing.','Please hold the handle down.','That one needed a second flush.','Now wash your hands.','Whitepaper? This is two-ply.','Your portfolio made that sound too.','Diamond hands. Please use soap.'],at=0,busy=false;
  t.addEventListener('click',function(){
    if(busy)return;busy=true;t.classList.add('flush');
    setTimeout(function(){document.getElementById('quip').textContent=quips[at++%quips.length]},reduce?0:900);
    setTimeout(function(){t.classList.remove('flush');busy=false},reduce?50:1900);
  });
})();
