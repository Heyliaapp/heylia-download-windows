(function(){
  var root=document.documentElement,b=document.getElementById('theme'),l=b.querySelector('.theme-label');
  function sync(){var d=root.dataset.theme==='dark';l.textContent=d?'Mode jour':'Mode nuit';b.setAttribute('aria-label',d?'Passer au mode jour':'Passer au mode nuit');b.setAttribute('aria-pressed',d)}
  b.addEventListener('click',function(){var t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{sessionStorage.setItem('theme',t)}catch(e){}sync()});
  sync();
})();
