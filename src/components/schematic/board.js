// Draws the board: hiring needs wired to the roles that show them.
// Ported from the standalone schematic. The page now shares the screen with the
// chat, so the wide/narrow layout follows the schematic's own width (a container
// query in schematic.css) instead of the viewport's. The board's data comes in the
// page's language from the JSON block schematic.astro renders.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const {ENCLOSURES:ENC,ROLES:C,NEED_GROUPS:G,NEEDS:T,BOARD_TEXT:L}=JSON.parse($('#schematic-data').textContent);

// Switching language keeps the reader's place: the link carries the current hash.
$$('.ln a[hreflang]').forEach(a=>a.addEventListener('click',()=>{a.href=a.getAttribute('href').split('#')[0]+location.hash}));

const menu=$('#menu'),comps=$('#comps'),svg=$('#wires'),board=$('#board'),needs=$('#needs'),trace=$('#trace'),live=$('#live');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
// schematic.css sets --wide to 0 inside its narrow container query; reading it keeps the wires and the CSS in agreement.
const wide=()=>getComputedStyle(board).getPropertyValue('--wide').trim()!=='0';
let cur='',sig='',hover='';

// Case titles get a highlighter stroke when their case is the URL target (a proof link or a chat citation).
$$('.st>h3,.ms>h3').forEach(h=>{h.innerHTML=`<span class="hlt">${h.innerHTML}</span>`});

menu.innerHTML=G.map((g,gi)=>`<p class="grp">${g}</p>`+T.filter(t=>t.g===gi).map(t=>`<button type="button" role="radio" id="need-${t.id}" data-t="${t.id}" aria-checked="false" tabindex="-1"><span class="lbl">${t.n}</span></button>`).join('')).join('');
comps.insertAdjacentHTML('beforeend',ENC.map(([g,name,note])=>`<div class="encl"><p class="encl-h"><b>${name}</b>${note}</p>`+C.filter(c=>c.g===g).map(c=>`<article class="comp" id="c-${c.id}"><div class="ch"><h3><a href="#${c.a}">${c.t}</a></h3><span class="yr">${c.y}</span></div><p class="role">${c.r}</p><div class="cb"></div></article>`).join('')+'</div>').join(''));

const f=n=>Math.round(n*10)/10;
const hRoute=(x0,y0,xl,x1,y1)=>{const dy=y1-y0;if(Math.abs(dy)<1.5)return `M${x0} ${y0}H${x1}`;const s=dy>0?1:-1,r=f(Math.min(7,Math.abs(dy)/2));return `M${x0} ${y0}H${f(xl-r)}Q${xl} ${y0} ${xl} ${f(y0+s*r)}V${f(y1-s*r)}Q${xl} ${y1} ${f(xl+r)} ${y1}H${x1}`};
const vRoute=(xb,ys,x1,y1)=>{const r=f(Math.min(7,(y1-ys)/2));return `M${xb} ${ys}V${f(y1-r)}Q${xb} ${y1} ${f(xb+r)} ${y1}H${x1}`};

function draw(anim){
  const B=board.getBoundingClientRect();
  const rel=el=>{const r=el.getBoundingClientRect();return{l:r.left-B.left,r:r.right-B.left,t:r.top-B.top,b:r.bottom-B.top}};
  const t0=T.find(t=>t.id===cur);
  const pins=C.map(c=>{const r=rel($('#c-'+c.id));return{id:c.id,x:f(r.l),y:f(r.t+25),on:!!t0.p[c.id]}});
  const W=[],D=[],P=[];
  if(wide()){
    const x0=f(rel(needs).r),gw=Math.min(...pins.map(p=>p.x))-x0,m=Math.min(26,gw/5),step=(gw-2*m)/(T.length-1),join={};
    T.forEach((t,i)=>{
      const b=rel($('#need-'+t.id)),y0=f((b.t+b.b)/2),xl=f(x0+m+i*step),on=t.id===cur,ys=[];
      P.push({x:x0,y:y0,on});
      pins.forEach(p=>{if(!t.p[p.id])return;W.push({t:t.id,on,d:hRoute(x0,y0,xl,p.x,p.y)});ys.push(p.y);(join[p.id]=join[p.id]||[]).push({x:xl,on})});
      const lo=Math.min(y0,...ys),hi=Math.max(y0,...ys);
      [y0,...ys].forEach(y=>{if(y>lo+1&&y<hi-1)D.push({x:xl,y,on})});
    });
    pins.forEach(p=>(join[p.id]||[]).sort((a,b)=>a.x-b.x).slice(1).forEach(j=>D.push({x:j.x,y:p.y,on:j.on})));
  }else{
    const L=rel(trace),xb=f(rel(comps).l+9),ys=f((L.t+L.b)/2);
    P.push({x:xb,y:ys,on:true});
    pins.forEach((p,i)=>{W.push({t:'',on:p.on,d:vRoute(xb,ys,p.x,p.y)});if(i<pins.length-1)D.push({x:xb,y:p.y,on:p.on&&pins.slice(i+1).some(q=>q.on)})});
  }
  const s=cur+'|'+W.map(w=>w.d).join('');
  if(!anim&&s===sig)return;
  sig=s;
  svg.setAttribute('viewBox',`0 0 ${f(B.width)} ${f(B.height)}`);
  const act=W.filter(w=>w.on);
  svg.innerHTML=`<g class="idle">${W.map(w=>`<path data-t="${w.t}"${w.t&&w.t===hover&&!w.on?' class="pv"':''} d="${w.d}"/>`).join('')}</g><g class="hl">${act.map(w=>`<path d="${w.d}"/>`).join('')}</g><g class="ink">${act.map(w=>`<path d="${w.d}"/>`).join('')}</g>`+D.map(d=>`<circle class="dot${d.on?' on':''}" cx="${d.x}" cy="${d.y}" r="2.6"/>`).join('')+P.concat(pins).map(p=>`<circle class="pin${p.on?' on':''}" cx="${p.x}" cy="${p.y}" r="4.5"/>`).join('');
  svg.classList.toggle('anim',!!anim);
  if(anim)$$('.hl path,.ink path',svg).forEach(p=>{const L=p.getTotalLength();p.style.strokeDasharray=`${L}px ${L}px`;p.animate([{strokeDashoffset:`${L}px`},{strokeDashoffset:'0px'}],{duration:L/1.1,easing:'linear'})});
}

function select(id,anim){
  const t=T.find(x=>x.id===id)||T[0];
  cur=t.id;
  $$('button',menu).forEach(b=>{const on=b.dataset.t===cur;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  trace.innerHTML=`<span>${t.n}</span>`;
  let k=0;
  C.forEach(c=>{
    const el=$('#c-'+c.id),p=t.p[c.id];
    el.classList.toggle('live',!!p);el.classList.toggle('dim',!p);if(p)k++;
    $('.cb',el).innerHTML=p?p.map(x=>`<div class="pf"><a class="ph" href="#${x[4]}">${x[0]}</a><p>${x[1]}</p>${x[2]?`<p class="pk"><span class="tag ${x[2]}">${x[3]}</span></p>`:''}</div>`).join(''):`<p class="sum">${c.s}</p>`;
  });
  live.textContent=`${t.n}${L.colon}${k} ${k===1?L.one:L.other}.`;
  draw(anim);
}

function pick(id){
  select(id,!reduce.matches);
  try{if(location.hash.slice(1)!==id)location.hash=id}catch(e){}
  if(!wide()){const r=comps.getBoundingClientRect();if(r.top>innerHeight*.55)comps.scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'})}
}
function setHover(id){if(id===hover)return;hover=id;$$('.idle path',svg).forEach(p=>p.classList.toggle('pv',!!id&&p.dataset.t===id&&id!==cur))}

menu.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b.dataset.t)});
menu.addEventListener('keydown',e=>{
  const bs=$$('button',menu),n=bs.length,i=bs.findIndex(b=>b.dataset.t===cur);let j=-1;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')j=(i+1)%n;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')j=(i-1+n)%n;else if(e.key==='Home')j=0;else if(e.key==='End')j=n-1;
  if(j<0)return;e.preventDefault();bs[j].focus();pick(bs[j].dataset.t);
});
menu.addEventListener('pointerover',e=>{const b=e.target.closest('button');setHover(b?b.dataset.t:'')});
menu.addEventListener('pointerleave',()=>setHover(''));
// The case a link leads to (a proof link here, or a link in the chat) gets the highlighter across its title.
const cite=id=>{$$('.cited').forEach(x=>x.classList.remove('cited'));const el=id&&document.getElementById(id);if(el&&el.matches('article'))el.classList.add('cited')};
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h!==cur&&T.some(t=>t.id===h))select(h,!reduce.matches);cite(h)});

const h0=location.hash.slice(1);
select(T.some(t=>t.id===h0)?h0:'end-to-end',false);
cite(h0);
const ro=new ResizeObserver(()=>draw(false));
[board,comps,needs].forEach(el=>ro.observe(el));
let raf=0;
addEventListener('scroll',()=>{if(raf||!wide())return;raf=requestAnimationFrame(()=>{raf=0;draw(false)})},{passive:true});
let introDone=false;
const intro=()=>{if(introDone)return;introDone=true;requestAnimationFrame(()=>draw(!reduce.matches))};
addEventListener('load',()=>{(document.fonts?document.fonts.ready:Promise.resolve()).then(intro)});
setTimeout(intro,1500);