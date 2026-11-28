/* menu + map on click (independent of motion) */
(function(){
  var d=document, b=d.querySelector('.burger'), m=d.getElementById('menu');
  if(b&&m){
    function set(o){ m.classList.toggle('open',o); b.setAttribute('aria-expanded',o?'true':'false'); d.documentElement.classList.toggle('menu-open',o); }
    b.addEventListener('click',function(){ set(!m.classList.contains('open')); });
    m.addEventListener('click',function(e){ if(e.target.closest('a')) set(false); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape') set(false); });
  }
  d.querySelectorAll('[data-map]').forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault(); var box=a.closest('.map'); if(!box) return;
      var f=d.createElement('iframe'); f.src=a.getAttribute('data-map'); f.title='Зазноба на карте'; f.loading='lazy'; f.setAttribute('allowfullscreen','');
      box.innerHTML=''; box.appendChild(f); box.classList.add('loaded');
    });
  });
})();
