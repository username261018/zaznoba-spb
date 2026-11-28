/* Зазноба · motion engine: word rise, fade-up groups, photo curtains, drawn lines, lit paragraph, final panel, cursor spot/tilt. Static layouts only. */
(function(){
  var d=document, W=window, html=d.documentElement;
  if(!html.classList.contains('m-on')) { html.classList.add('m-ready'); return; }

  /* word split for headings */
  d.querySelectorAll('[data-split]').forEach(function(h){
    var step=h.tagName==='H1'?70:60, n=0;
    (function walk(node){
      [].slice.call(node.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var parts=c.textContent.split(/([ \t\n]+)/), frag=d.createDocumentFragment();
          parts.forEach(function(p){
            if(!p) return;
            if(/^[ \t\n]+$/.test(p)){ frag.appendChild(d.createTextNode(p)); return; }
            var w=d.createElement('span'); w.className='w';
            var i=d.createElement('span'); i.className='wi'; i.style.transitionDelay=(n++*step)+'ms'; i.textContent=p;
            w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag,c);
        } else if(c.nodeType===1 && !c.classList.contains('w')) walk(c);
      });
    })(h);
  });

  /* stagger index from parent groups */
  d.querySelectorAll('[data-stagger]').forEach(function(g){
    [].slice.call(g.children).forEach(function(c,i){ c.style.setProperty('--i',i); if(!c.hasAttribute('data-rv')) c.setAttribute('data-rv',''); });
  });

  var items=[].slice.call(d.querySelectorAll('[data-rv],[data-split],[data-line],.cur,.mk'));
  function show(el){
    if(el.classList.contains('in')) return;
    el.classList.add('in');
    if(el.classList.contains('mk')) marks(el);
    if(el.classList.contains('cur')){
      setTimeout(function(){ el.classList.add('done'); },1500);
    }
  }
  /* captions assemble from marks: real text stays in .sr, noise only in the aria-hidden twin */
  var NOISE='+·×/|:-';
  function marks(el){
    var v=el.querySelector('.mk-v'); if(!v) return; var fin=v.textContent, t0=performance.now(), dur=700;
    (function step(now){ var k=Math.min(1,(now-t0)/dur), n=Math.floor(fin.length*k), out='';
      for(var i=0;i<fin.length;i++){ out+= i<n||fin[i]===' ' ? fin[i] : NOISE[(i+Math.floor(now/60))%NOISE.length]; }
      v.textContent=out; if(k<1) requestAnimationFrame(step); else v.textContent=fin; })(t0);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){
      var el=e.target;
      if(el.hasAttribute('data-after')){ setTimeout(function(){ show(el); },200); } else show(el);
      io.unobserve(el);
    }});
  },{rootMargin:'0px 0px -8% 0px',threshold:0.01});
  items.forEach(function(el){ io.observe(el); });

  function sweep(){ var H=W.innerHeight; items.forEach(function(el){ if(!el.classList.contains('in') && el.getBoundingClientRect().top<H) show(el); }); }

  /* lit paragraph */
  var glow=d.querySelector('[data-glow]'), gw=[];
  if(glow){
    var t=glow.textContent.trim().split(/\s+/); glow.setAttribute('aria-label',glow.textContent.trim()); glow.textContent='';
    t.forEach(function(x,i){ var s=d.createElement('span'); s.className='gw'; s.setAttribute('aria-hidden','true'); s.textContent=x; glow.appendChild(s); if(i<t.length-1) glow.appendChild(d.createTextNode(' ')); gw.push(s); });
    glow.classList.add('glow-on');
  }

  var panel=d.querySelector('[data-panel]'), ticking=false;
  function fx(){
    ticking=false; var H=W.innerHeight;
    if(panel){ var r=panel.getBoundingClientRect(); var k=Math.max(0,Math.min(1,(r.top-H*0.4)/(H*0.6))); var mx=W.innerWidth<700?18:48; panel.style.setProperty('--fx',(mx*k).toFixed(1)+'px'); }
    if(gw.length){ var g=glow.getBoundingClientRect(); var p=Math.max(0,Math.min(1,(H*0.9-g.top)/(H*0.45))); var lit=Math.round(p*gw.length);
      gw.forEach(function(s,i){ s.classList.toggle('lit',i<lit); }); }
  }
  function onScroll(){ if(!ticking){ ticking=true; requestAnimationFrame(function(){ fx(); sweep(); }); } }
  W.addEventListener('scroll',onScroll,{passive:true});
  W.addEventListener('resize',onScroll);
  W.addEventListener('hashchange',function(){ setTimeout(sweep,60); });
  W.addEventListener('beforeprint',function(){ items.forEach(show); gw.forEach(function(s){ s.classList.add('lit'); }); });
  W.addEventListener('load',sweep);

  /* cursor: light spot + tilt, fine pointer only */
  if(W.matchMedia('(hover:hover) and (pointer:fine)').matches){
    var spot=d.querySelector('.spot'), tilt=d.querySelectorAll('[data-tilt]'), mx=0,my=0,raf=0;
    d.addEventListener('pointermove',function(e){ mx=e.clientX; my=e.clientY; if(!raf) raf=requestAnimationFrame(frame); });
    function frame(){ raf=0; if(spot) spot.style.transform='translate('+(mx-300)+'px,'+(my-300)+'px)';
      tilt.forEach(function(t){ var r=t.getBoundingClientRect(); if(r.bottom<0||r.top>W.innerHeight) return;
        var x=(mx-(r.left+r.width/2))/W.innerWidth, y=(my-(r.top+r.height/2))/W.innerHeight;
        t.style.setProperty('--tx',(x*8).toFixed(2)+'deg'); t.style.setProperty('--ty',(-y*8).toFixed(2)+'deg'); }); }
  }

  setTimeout(function(){ html.classList.add('m-ready'); sweep(); fx(); },300);
})();
