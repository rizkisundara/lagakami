/* REFERENCE ONLY: prototype DOM implementation, not production React code. */
/* LAGAKAMI Motion Edition: replay, scroll reveal, responsive parallax, score feedback. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const app=document.querySelector('#app');
 const nav=document.querySelector('.nav');
 let observer=null, raf=0, lastHero=null, introTimer=0;
 const selectors='.sports-line .volley-links a,.section-head,.eventcard,.matchcard,.feature-tile,.cta-panel,.pageintro .wrap,.detailhead,.scoreboard,.bracket-match,.bracket-connector,.formlayout .panel,.detail-main .panel,.success,.team-list .teamrow';
 const seen=new WeakSet();
 function intro(hero){if(!hero||reduced.matches)return;hero.classList.remove('motion-intro');void hero.offsetWidth;hero.classList.add('motion-intro');clearTimeout(introTimer);introTimer=setTimeout(()=>hero.classList.remove('motion-intro'),1950);}
 function setupHero(){const hero=app.querySelector('.photohero');if(!hero||hero===lastHero)return;lastHero=hero;if(!hero.querySelector('.motion-sweep')){const layer=document.createElement('div');layer.className='motion-sweep';layer.setAttribute('aria-hidden','true');hero.insertBefore(layer,hero.querySelector('.hero-inner'));}intro(hero);if(fine.matches){hero.addEventListener('pointermove',e=>{if(reduced.matches||innerWidth<=760)return;const r=hero.getBoundingClientRect();hero.style.setProperty('--px',`${(e.clientX/r.width-.5)*10}px`);hero.style.setProperty('--py',`${((e.clientY-r.top)/r.height-.5)*7}px`);});hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px');});}}
 function scan(){setupHero();if(reduced.matches)return;app.querySelectorAll(selectors).forEach(el=>{if(seen.has(el))return;seen.add(el);const p=el.parentElement;const index=Array.from(p.children).filter(x=>x.matches(selectors)).indexOf(el);el.style.setProperty('--stagger',`${Math.min(Math.max(index,0),4)*75}ms`);if(observer)observer.observe(el);});}
 if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('motion-in');observer.unobserve(entry.target)}}},{threshold:.08,rootMargin:'0px 0px -18px 0px'});
 function scrollUpdate(){raf=0;const max=document.documentElement.scrollHeight-innerHeight;const pct=max>0?Math.min(1,Math.max(0,scrollY/max)):0;nav.classList.toggle('is-scrolled',scrollY>16);nav.style.setProperty('--read-progress',pct);}
 function onScroll(){if(!raf)raf=requestAnimationFrame(scrollUpdate)}
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});
 const change=new MutationObserver(()=>{scan();onScroll()});change.observe(app,{subtree:true,childList:true});
 document.addEventListener('click',e=>{const replay=e.target.closest('[data-replay-motion]');if(replay){if(reduced.matches)return;if(!app.querySelector('.photohero')){location.hash='home';return}document.querySelector('#mobileNav').classList.remove('open');document.querySelector('#menu').setAttribute('aria-expanded','false');window.scrollTo({top:0,behavior:'instant'});intro(app.querySelector('.photohero'));return;}});
 reduced.addEventListener?.('change',()=>{if(reduced.matches){app.querySelectorAll('.motion-in,.motion-intro').forEach(x=>x.classList.remove('motion-in','motion-intro'));}else scan()});
 scan();scrollUpdate();
})();

