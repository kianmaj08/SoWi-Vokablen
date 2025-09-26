
(function(){
  const d = document, w = window, root = d.documentElement;
  const prefersDark = w.matchMedia && w.matchMedia('(prefers-color-scheme: dark)').matches;
  const themeToggle = d.getElementById('theme-toggle');
  const burger = d.querySelector('.burger');
  const nav = d.getElementById('nav');
  const toTop = d.createElement('button');
  toTop.id = 'to-top'; toTop.className='btn'; toTop.textContent = '↑ Top'; d.body.appendChild(toTop);
  toTop.addEventListener('click', ()=>w.scrollTo({top:0, behavior:'smooth'}));

  // theme
  const saved = localStorage.getItem('theme');
  if(saved){ root.setAttribute('data-theme', saved); }
  else if(prefersDark){ root.setAttribute('data-theme', 'dark'); }
  themeToggle && themeToggle.addEventListener('click', ()=>{
    const curr = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', curr);
    localStorage.setItem('theme', curr);
  });

  // mobile nav
  burger && burger.addEventListener('click', ()=>{
    const expanded = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open');
  });

  // IntersectionObserver for reveal & show to top
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('is-visible'); });
  }, {threshold:.1});
  d.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  w.addEventListener('scroll', ()=>{
    if(w.scrollY > 400) toTop.classList.add('show'); else toTop.classList.remove('show');
  });

  // simple client-side search across topics.json
  async function loadIndex(){
    try{
      const res = await fetch((location.pathname.includes('/themen/')?'../':'') + 'data/topics.json');
      return await res.json();
    }catch(e){ return []; }
  }
  function norm(s){ return (s||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,''); }
  function score(q, text){
    // tiny fuzzy score: contiguous chars and includes
    q = norm(q); text = norm(text);
    if(text.includes(q)) return q.length * 2;
    let p=0, s=0;
    for(const ch of q){ const i = text.indexOf(ch, p); if(i<0) return 0; s += Math.max(1, 3 - (i-p)); p = i+1; }
    return s;
  }
  const input = d.getElementById('global-search');
  if(input){
    let cache = null;
    loadIndex().then(data=> cache = data);
    input.addEventListener('input', ()=>{
      const q = input.value.trim();
      const grid = d.getElementById('card-grid');
      if(grid){
        const cards = [...grid.querySelectorAll('.card')];
        if(!q){
          cards.forEach(c=>c.style.display='');
        }else{
          const terms = q.split(/\s+/);
          cards.forEach(c=>{
            const t = c.getAttribute('data-title') + ' ' + (c.getAttribute('data-tags')||'');
            const ok = terms.every(term=> score(term, t) > 0);
            c.style.display = ok ? '' : 'none';
          });
        }
      }else if(cache){
        // detail pages: build a small overlay of search results
        const results = window.__sowiSafeMap(cache).map(t=>{
          const hay = [t.title, t.summary, t.tags.join(' '), (t.sections.definition||''), ...(t.sections.bullets||[])].join(' ');
          return { slug:t.slug, title:t.title, summary:t.summary, s: score(q, hay) };
        }).filter(r=>r.s>0).sort((a,b)=>b.s-a.s).slice(0,8);
        let panel = d.getElementById('search-panel');
        if(!panel){
          panel = d.createElement('div'); panel.id='search-panel'; panel.className='card';
          panel.style.position='absolute'; panel.style.top='58px'; panel.style.right='12px'; panel.style.minWidth='280px'; panel.style.zIndex='20';
          d.body.appendChild(panel);
        }
        if(!q){ panel.remove(); return; }
        panel.innerHTML = '<div class="card-link"><strong>Suche</strong>'+
          results.map(r=>`<div style="margin-top:6px"><a href="/themen/${r.slug}.html"><b>${r.title}</b><div class="muted">${r.summary}</div></a></div>`).join('')+
          '</div>';
      }
    });
  }

  // Page transition (opacity)
  d.addEventListener('click', (e)=>{
    const a = e.target.closest('a');
    if(a && a.getAttribute('href') && a.origin === location.origin){
      d.body.style.opacity = '0.88';
      setTimeout(()=>{ d.body.style.opacity='1'; }, 200);
    }
  });
})();

// Hardening: tolerate objects without expected fields
;window.__sowiSafeMap = function(arr){
  return (Array.isArray(arr)?arr:[]).map(function(t){
    if(!t || typeof t !== 'object') return {title:'', slug:'', summary:'', tags:[], sections:{}};
    t.title = t.title || t.name || '';
    t.slug = t.slug || '';
    t.summary = t.summary || '';
    t.tags = Array.isArray(t.tags) ? t.tags : [];
    t.sections = t.sections && typeof t.sections==='object' ? t.sections : {};
    t.sections.bullets = Array.isArray(t.sections.bullets)? t.sections.bullets : [];
    t.sections.definition = t.sections.definition || '';
    return t;
  });
};
