(function(){
  var root=document.documentElement,b=document.getElementById('theme'),l=b.querySelector('.theme-label');
  var en=(root.lang||'').slice(0,2)==='en';function sync(){var d=root.dataset.theme==='dark';l.textContent=d?(en?'Light mode':'Mode jour'):(en?'Dark mode':'Mode nuit');b.setAttribute('aria-label',d?(en?'Switch to light mode':'Passer au mode jour'):(en?'Switch to dark mode':'Passer au mode nuit'));b.setAttribute('aria-pressed',d)}
  b.addEventListener('click',function(){var t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;try{sessionStorage.setItem('theme',t)}catch(e){}sync()});
  sync();
})();
