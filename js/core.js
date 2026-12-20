/* Volts & Duty — core: helpers, charts, router, pages, guided tours */
"use strict";
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function fmt(v, d=2){
  if(v===null || v===undefined || !isFinite(v)) return "–";
  const a=Math.abs(v);
  if(a>=1e6) return v.toExponential(2);
  return (+v.toFixed(d)).toLocaleString("en-US",{maximumFractionDigits:d});
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- icons (simple line icons) ---------- */
const ICON = {
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  theme:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/></svg>',
  predict:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M4 17h6M18 7h2M14 17h6"/><circle cx="16" cy="7" r="2"/><circle cx="12" cy="17" r="2"/></svg>',
  learn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5h16v12H8l-4 4z"/><path d="M8 9h8M8 13h5"/></svg>',
  F:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h4V7h5v10h4V7h5"/></svg>',
  M:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12c2.5-7 5.5-7 9 0s6.5 7 9 0"/></svg>',
  R:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 18c4 0 5-12 9-12s5 12 9 12"/></svg>',
  C:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 18h3c3 0 3-12 6-12 2 0 3 4 5 4h4"/><path d="M3 10h18" stroke-dasharray="2 3"/></svg>',
  E:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M8 10l-2 2h4l-2 2"/></svg>',
  Q:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M9 20V4M14 20v-7M19 20v-4"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  github:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>'
};
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="url(#lg)"/><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b8bff"/><stop offset="1" stop-color="#36d6c3"/></linearGradient></defs><path d="M6 21h4V11h5v10h3V11h3v10h5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- areas ---------- */
const AREAS = [
  {k:"F", name:"Switching basics", color:"var(--aF)", desc:"Switches, losses and the three basic DC-DC converters: the ideas every other lab builds on."},
  {k:"M", name:"Inverters & modulation", color:"var(--aM)", desc:"How switches that can only be on or off still make a clean sine wave."},
  {k:"R", name:"Resonant & isolated", color:"var(--aR)", desc:"Converters that switch at zero voltage or current, and the transformers that isolate them."},
  {k:"C", name:"Control", color:"var(--aC)", desc:"Feedback loops that hold a converter's output steady while everything else changes."},
  {k:"E", name:"Energy systems", color:"var(--aE)", desc:"Batteries, solar arrays and EV chargers: where power electronics meets energy storage."},
  {k:"Q", name:"Power quality", color:"var(--aQ)", desc:"What switching does to the grid: harmonics, power factor and the limits that apply."}
];
/* Support button: set SUPPORT.url to your Ko-fi or Buy Me a Coffee page to show it */
const SUPPORT = {url:"https://ko-fi.com/voltsandduty", label:"Support Volts & Duty"};
const START = ["buck","boost","losses","pwm","harmonics","pv"];

/* ---------- SVG line chart ---------- */
function chart(o){
  const W=o.w||640, H=o.h||260, L=o.padL||52, R=o.right?54:18, T=14, B=38;
  const pw=W-L-R, ph=H-T-B;
  const X=v=>L+(v-o.x0)/(o.x1-o.x0)*pw, Y=v=>T+(1-(v-o.y0)/(o.y1-o.y0))*ph;
  const Y2=o.right? v=>T+(1-(v-o.right.y0)/(o.right.y1-o.right.y0))*ph : null;
  let g=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label||"chart")}">`;
  (o.yt||[]).forEach(v=>{ g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--grid)"/><text x="${L-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${fmtTick(v)}</text>`; });
  (o.xt||[]).forEach(v=>{ g+=`<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${T}" y2="${T+ph}" stroke="var(--grid)"/><text x="${X(v).toFixed(1)}" y="${T+ph+16}" text-anchor="middle">${o.xfmt?o.xfmt(v):fmtTick(v)}</text>`; });
  if(o.right) (o.right.yt||[]).forEach(v=>{ g+=`<text x="${W-R+8}" y="${(Y2(v)+4).toFixed(1)}">${fmtTick(v)}</text>`; });
  g+=`<line x1="${L}" x2="${W-R}" y1="${T+ph}" y2="${T+ph}" stroke="var(--axis)"/>`;
  if(o.xl) g+=`<text class="axl" x="${L+pw/2}" y="${H-4}" text-anchor="middle">${esc(o.xl)}</text>`;
  if(o.yl) g+=`<text class="axl" x="12" y="${T+ph/2}" transform="rotate(-90 12 ${T+ph/2})" text-anchor="middle">${esc(o.yl)}</text>`;
  if(o.right&&o.right.label) g+=`<text class="axl" x="${W-10}" y="${T+ph/2}" transform="rotate(90 ${W-10} ${T+ph/2})" text-anchor="middle">${esc(o.right.label)}</text>`;
  g+=`<clipPath id="cp${o.id||""}"><rect x="${L}" y="${T-2}" width="${pw}" height="${ph+4}"/></clipPath><g clip-path="url(#cp${o.id||""})">`;
  (o.bands||[]).forEach(b=>{ g+=`<rect x="${X(b.x0)}" y="${T}" width="${Math.max(0,X(b.x1)-X(b.x0))}" height="${ph}" fill="${b.color}" opacity="${b.op||.08}"/>`; });
  (o.hlines||[]).forEach(h=>{ g+=`<line x1="${L}" x2="${W-R}" y1="${Y(h.y)}" y2="${Y(h.y)}" stroke="${h.color||"var(--dim)"}" stroke-dasharray="${h.dash||"4 4"}" stroke-width="1.2"/>`; });
  (o.vlines||[]).forEach(v=>{ const x=typeof v==="object"?v.x:v; g+=`<line x1="${X(x)}" x2="${X(x)}" y1="${T}" y2="${T+ph}" stroke="${v.color||"var(--dim)"}" stroke-dasharray="4 4" stroke-width="1.2"/>`; });
  const path=(pts,yf)=>pts.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+yf(p[1]).toFixed(1)).join("");
  (o.series||[]).forEach(s=>{ if(!s.pts||!s.pts.length) return; g+=`<path d="${path(s.pts,s.right?Y2:Y)}" fill="${s.fill||"none"}" stroke="${s.color}" stroke-width="${s.w||2.2}" ${s.dash?`stroke-dasharray="${s.dash}"`:""} stroke-linejoin="round" stroke-linecap="round" opacity="${s.op||1}"/>`; });
  (o.bars||[]).forEach(b=>{ const bw=b.w||pw/((o.x1-o.x0)*1.6); g+=`<rect x="${(X(b.x)-bw/2).toFixed(1)}" y="${Y(Math.max(b.y,o.y0)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,Y(o.y0)-Y(Math.max(b.y,o.y0))).toFixed(1)}" rx="2" fill="${b.color}"/>`; });
  (o.dots||[]).forEach(d=>{ g+=`<circle cx="${X(d.x)}" cy="${(d.right?Y2:Y)(d.y)}" r="${d.r||5}" fill="${d.color||"var(--fg)"}" stroke="var(--surface)" stroke-width="2"/>`; });
  g+=`</g>`;
  (o.labels||[]).forEach(t=>{ g+=`<text class="lbl" x="${X(t.x)}" y="${Y(t.y)}" fill="${t.color}" style="fill:${t.color}" text-anchor="${t.a||"start"}">${esc(t.t)}</text>`; });
  return g+`</svg>`;
}
function fmtTick(v){ const a=Math.abs(v); return a>=1000? (v/1000).toFixed(a%1000?1:0)+"k" : (Math.round(v*1000)/1000).toString(); }
function ticks(a,b,n=4){ const st=(b-a)/n; return [...Array(n+1)].map((_,i)=>+(a+i*st).toFixed(6)); }
function niceMax(v){ if(v<=0) return 1; const e=Math.pow(10,Math.floor(Math.log10(v))); for(const m of [1,1.5,2,2.5,3,4,5,6,8,10]) if(m*e>=v) return m*e; return 10*e; }
const legend = items => `<div class="legend">${items.map(([c,t,d])=>`<span><i style="border-top-color:${c};${d?`border-top-style:${d}`:""}"></i>${t}</span>`).join("")}</div>`;
const panel = (title, body, opts={}) => `<section class="panel"><div class="panel-h"><span class="panel-t">${title}</span>${opts.legend||""}</div>${body}${opts.cap?`<p class="cap">${opts.cap}</p>`:""}</section>`;

/* ---------- theme ---------- */
function initTheme(){
  let t=null; try{ t=localStorage.getItem("vd-theme"); }catch(e){}
  if(t) document.documentElement.dataset.theme=t;
}
function cycleTheme(){
  const next = document.documentElement.dataset.theme==="light" ? "dark" : "light";
  document.documentElement.dataset.theme=next;
  try{ localStorage.setItem("vd-theme", next); }catch(e){}
}
function toast(msg){ let t=$(".toast"); if(!t){ t=document.createElement("div"); t.className="toast"; document.body.appendChild(t); } t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),1800); }

/* ---------- header / footer ---------- */
function header(crumbs){
  return `<header class="top"><div class="wrap top-in">
    <a class="brand" href="#/">${LOGO}<span>Volts <b>&amp;</b> Duty</span></a>
    ${crumbs?`<nav class="crumbs" aria-label="Breadcrumb">${crumbs}</nav>`:`<nav class="crumbs"><a href="#/labs">Labs</a></nav>`}
    <div class="top-r">
      <a class="ico-btn" href="#/labs" aria-label="Search labs" title="Search labs">${ICON.search}</a>
      <a class="nav-link hide-sm" href="#/about">About</a>
      <a class="pill-btn" href="https://github.com/Chathuka-M/volts-and-duty" target="_blank" rel="noopener" aria-label="Source on GitHub">${ICON.github}<span class="hide-sm">GitHub</span></a>
      <button class="pill-btn" id="themeBtn" type="button" aria-label="Switch light or dark theme">${ICON.theme}<span class="hide-sm">Theme</span></button>
    </div></div></header>`;
}
const footer = () => `<footer class="foot"><div class="wrap foot-in">
  <span>© 2026 Chathuka Madushanka · Volts &amp; Duty · free, open-source learning labs (MIT licence)</span>
  <nav><a href="#/labs">All labs</a><a href="#/about">About</a><a href="https://github.com/Chathuka-M/volts-and-duty" target="_blank" rel="noopener">Source</a></nav></div></footer>`;

/* ---------- home ---------- */
function labCard(l){
  const a=AREAS.find(x=>x.k===l.area);
  return `<a class="modcard" href="#/lab/${l.id}" data-q="${esc((l.code+" "+l.title+" "+l.summary+" "+l.learn+" "+(l.tags||"")).toLowerCase())}">
    <div class="mc-top"><span class="code" style="background:color-mix(in oklab,${a.color} 16%,transparent);color:${a.color}">${l.code}</span><span class="topic">${esc(l.topic)}</span></div>
    <h3>${esc(l.title)}</h3><p class="sum">${esc(l.summary)}</p>
    <p class="goal"><b>You'll learn:</b> ${esc(l.learn)}</p>
    <span class="go">Open lab →</span></a>`;
}
function home(scrollToCat){
  const n=LABS.length;
  document.title="Volts & Duty: Interactive Power Electronics Labs";
  const startCards = START.map((id,i)=>{ const l=LABS.find(x=>x.id===id); return `<a href="#/lab/${id}"><span class="n">${String(i+1).padStart(2,"0")}</span><b>${esc(l.title)}</b><span>${esc(l.topic)}</span></a>`; }).join("");
  const groups = AREAS.map(a=>{ const ls=LABS.filter(l=>l.area===a.k); if(!ls.length) return "";
    return `<section class="group" data-area="${a.k}"><div class="group-head"><span class="gicon" style="background:color-mix(in oklab,${a.color} 16%,transparent);color:${a.color}">${ICON[a.k]}</span><h2>${a.name}</h2></div><p>${a.desc}</p><div class="grid">${ls.map(labCard).join("")}</div></section>`; }).join("");
  const tabs = `<button class="tab on" data-a="all" type="button">All labs <span class="cnt">${n}</span></button>`+AREAS.map(a=>`<button class="tab" data-a="${a.k}" type="button"><span class="sw" style="background:${a.color}"></span>${a.name} <span class="cnt">${LABS.filter(l=>l.area===a.k).length}</span></button>`).join("");
  app.innerHTML = header() + `<main>
  <section class="hero"><div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow"><span class="pulse"></span>${n} interactive labs · free in your browser</p>
      <h1>See how power converters <span class="grad">really</span> switch.</h1>
      <p class="lede">Hands-on labs for power electronics, from your first buck converter to grid inverters, batteries and solar. Drag a slider and the circuit re-solves instantly, with a guided tour that asks you to predict before it shows you.</p>
      <div class="cta"><a class="btn btn-primary" href="#/lab/${START[0]}">Start here: 6 labs in order ${ICON.arrow.replace('<svg','<svg width="16" height="16"')}</a><a class="btn btn-ghost" href="#/labs">Browse all ${n} labs</a></div>
      <div class="facts"><div><b>${n}</b><span>labs</span></div><div><b>${AREAS.length}</b><span>areas</span></div><div><b>$0</b><span>always free</span></div></div>
    </div>
    <div class="hero-viz"><span class="hv-chip"><span class="dot"></span>Buck converter · 100 kHz, slowed down</span><svg id="heroSvg" viewBox="0 0 520 330" role="img" aria-label="Animated buck converter waveforms"></svg>
      <p>The switch only turns on and off, yet the inductor current ramps smoothly and the output stays at D × V<sub>in</sub>. Every lab works like this: the picture moves because the math does.</p></div>
  </div></section>
  <section class="how" aria-labelledby="howH"><h2 id="howH" class="sr-only">How every lab works</h2><div class="wrap how-grid">
    <div class="how-step"><span class="how-ic">${ICON.predict}</span><div><h3><span class="how-n">01</span>Predict</h3><p>Each guided tour asks you to commit to an answer before it shows you what happens.</p></div></div>
    <div class="how-step"><span class="how-ic">${ICON.play}</span><div><h3><span class="how-n">02</span>Play</h3><p>Drag duty cycle, frequency or load and the waveforms re-solve on the spot.</p></div></div>
    <div class="how-step"><span class="how-ic">${ICON.learn}</span><div><h3><span class="how-n">03</span>Understand</h3><p>“How it's calculated” shows every equation behind the picture.</p></div></div>
  </div></section>
  <section class="sec"><div class="wrap"><div class="sec-head"><h2>Start here</h2><p>New to power electronics? Take these six labs in order.</p></div><div class="path">${startCards}</div></div></section>
  <section class="sec" id="catalog"><div class="wrap">
    <div class="sec-head"><h2>Explore the labs</h2><p>${AREAS.length} areas, each in a suggested learning order. Search, pick an area or scroll through them all.</p></div>
    <div class="search-row"><label class="search-field">${ICON.search}<span class="sr-only">Search labs</span><input id="q" type="search" placeholder="Search all ${n} labs by name, code or idea" autocomplete="off"><kbd>/</kbd></label></div>
    <div class="tabs" role="tablist">${tabs}</div>
    <div id="groups">${groups}</div><p class="empty" id="empty" hidden>No lab matches that search.</p>
  </div></section></main>` + footer();
  wireHeader();
  let area="all";
  const apply=()=>{ const q=$("#q").value.trim().toLowerCase(); let shown=0;
    $$(".group").forEach(g=>{ let any=0; const okA = area==="all"||g.dataset.area===area;
      $$(".modcard",g).forEach(c=>{ const ok=okA && (!q||c.dataset.q.includes(q)); c.hidden=!ok; if(ok) any++; });
      g.hidden=!any; shown+=any; });
    $("#empty").hidden=!!shown; };
  $("#q").addEventListener("input",apply);
  $$(".tab").forEach(t=>t.onclick=()=>{ $$(".tab").forEach(x=>x.classList.remove("on")); t.classList.add("on"); area=t.dataset.a; apply(); });
  document.onkeydown=e=>{ if(e.key==="/" && document.activeElement.tagName!=="INPUT"){ e.preventDefault(); $("#q").focus(); } };
  heroAnim();
  if(scrollToCat) setTimeout(()=>{ $("#catalog").scrollIntoView(); $("#q").focus({preventScroll:true}); },30);
  else window.scrollTo(0,0);
}

/* ---------- hero animation: buck converter ---------- */
let heroRAF=0;
function heroAnim(){
  cancelAnimationFrame(heroRAF);
  const svg=$("#heroSvg"); if(!svg) return;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const D=0.42, per=95, W=520, x0=70;
  const rows=[{y:60,h:44,label:"Gate",c:"var(--accent)"},{y:170,h:70,label:"i_L",c:"var(--cyan)"},{y:282,h:34,label:"V_out",c:"var(--amber)"}];
  let t0=performance.now();
  const draw=now=>{
    const sh=reduce?0:((now-t0)/30)%per;
    let g="";
    rows.forEach(r=>{ g+=`<line x1="${x0}" x2="${W-12}" y1="${r.y+r.h/2}" y2="${r.y+r.h/2}" stroke="var(--grid)"/><text x="12" y="${r.y+r.h/2+4}" style="fill:var(--muted);font:600 12px var(--f-body)">${r.label.replace("_L","<tspan font-size='9' dy='3'>L</tspan>").replace("_out","<tspan font-size='9' dy='3'>out</tspan>")}</text>`; });
    let gate="",il="",vo="";
    for(let x=x0; x<=W-12; x+=2){
      const ph=((x-x0+sh)%per)/per, on=ph<D;
      gate+=(x===x0?"M":"L")+x+" "+(on? rows[0].y : rows[0].y+rows[0].h);
      const tri= on? ph/D : 1-(ph-D)/(1-D);
      il+=(x===x0?"M":"L")+x+" "+(rows[1].y+rows[1].h-6-tri*(rows[1].h-12)).toFixed(1);
      vo+=(x===x0?"M":"L")+x+" "+(rows[2].y+rows[2].h/2-2+Math.sin(ph*2*Math.PI-1.2)*2).toFixed(1);
    }
    g+=`<path d="${gate}" fill="none" stroke="${rows[0].c}" stroke-width="2.4" stroke-linejoin="round"/>`;
    g+=`<path d="${il}" fill="none" stroke="${rows[1].c}" stroke-width="2.6"/><line x1="${x0}" x2="${W-12}" y1="${rows[1].y+rows[1].h/2}" y2="${rows[1].y+rows[1].h/2}" stroke="var(--cyan)" stroke-dasharray="5 5" opacity=".55"/>`;
    g+=`<path d="${vo}" fill="none" stroke="${rows[2].c}" stroke-width="2.6"/>`;
    g+=`<text x="${W-14}" y="${rows[0].y-8}" text-anchor="end" style="fill:var(--dim);font:11px var(--f-mono)">D = 0.42</text>`;
    g+=`<text x="${W-14}" y="${rows[1].y-6}" text-anchor="end" style="fill:var(--dim);font:11px var(--f-mono)">ramps up when on, down when off</text>`;
    g+=`<text x="${W-14}" y="${rows[2].y-6}" text-anchor="end" style="fill:var(--dim);font:11px var(--f-mono)">≈ D × V_in, small ripple</text>`;
    svg.innerHTML=g;
    if(!reduce && document.body.contains(svg)) heroRAF=requestAnimationFrame(draw);
  };
  heroRAF=requestAnimationFrame(draw);
}

/* ---------- lab page ---------- */
function encodeState(p){ return Object.entries(p).map(([k,v])=>k+"="+encodeURIComponent(v)).join("&"); }
function labPage(id, query){
  cancelAnimationFrame(heroRAF);
  const lab=LABS.find(l=>l.id===id); if(!lab){ home(); return; }
  const area=AREAS.find(a=>a.k===lab.area);
  document.title=`${lab.title} · Volts & Duty`;
  const def={}; lab.params.forEach(p=>def[p.id]=p.val);
  const st={...def};
  if(query) new URLSearchParams(query).forEach((v,k)=>{ const p=lab.params.find(x=>x.id===k); if(p) st[k]= p.type==="select"||p.type==="seg" ? v : +v; });
  const crumbs=`<a href="#/labs">Labs</a><span class="sep">›</span><a href="#/labs">${area.name}</a><span class="sep">›</span><span class="cur">${esc(lab.title)}</span>`;
  app.innerHTML = header(crumbs) + `<main class="wrap">
    <div class="lab-head"><div><h1>${esc(lab.title)}</h1><p>${lab.lede}</p></div>
      <div class="lab-actions"><button class="btn btn-ghost btn-sm" id="share" type="button">${ICON.link.replace('<svg','<svg width="15" height="15"')} Copy share link</button><button class="btn btn-ghost btn-sm" id="reset" type="button">Reset</button></div></div>
    <div class="lab-grid">
      <aside class="side" aria-label="Controls and guided tour"><div class="side-tabs" role="tablist"><button type="button" data-t="ctl">Controls</button><button type="button" data-t="tour">Guided tour · <span id="tn">1</span>/${lab.tour.length}</button></div><div class="side-body" id="sideBody"></div></aside>
      <div class="main-col"><div class="kpis" id="kpis"></div><div id="panels"></div>
        <section class="panel"><div class="panel-h"><span class="panel-t">How it's calculated</span></div><table class="calc">${lab.calc.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>${lab.assume?`<p class="cap">${lab.assume}</p>`:""}</section>
        ${nextLab(lab)}</div>
    </div></main>` + footer();
  wireHeader(); window.scrollTo(0,0);

  let side = query ? "ctl" : "tour", step=0; const answered={};
  const render=()=>{ const out=lab.compute(st);
    $("#kpis").innerHTML=out.kpis.map(k=>`<div class="kpi"><div class="l">${k.l}</div><div class="v ${k.c||""}">${k.v}</div><div class="s">${k.s||""}</div></div>`).join("");
    $("#panels").innerHTML=out.panels.join("");
    outs();
  };
  const outs=()=>$$(".ctl output[data-for]").forEach(o=>{ const p=lab.params.find(x=>x.id===o.dataset.for); o.textContent=showVal(p,st[p.id]); });
  const showVal=(p,v)=> p.type==="select"? "" : p.fmt? p.fmt(v) : fmt(v, p.dp??2)+(p.unit?" "+p.unit:"");
  const ctlHTML=()=>lab.params.map(p=>{
    if(p.type==="select") return `<div class="ctl"><div class="ctl-h"><label for="c_${p.id}">${p.label}</label></div><select class="sel" id="c_${p.id}" data-id="${p.id}">${p.opts.map(([v,t])=>`<option value="${v}" ${String(st[p.id])===String(v)?"selected":""}>${t}</option>`).join("")}</select>${p.help?`<div class="ctl-help">${p.help}</div>`:""}</div>`;
    if(p.type==="seg") return `<div class="ctl"><div class="ctl-h"><span>${p.label}</span></div><div class="seg" data-id="${p.id}">${p.opts.map(([v,t])=>`<button type="button" data-v="${v}" class="${String(st[p.id])===String(v)?"on":""}">${t}</button>`).join("")}</div>${p.help?`<div class="ctl-help">${p.help}</div>`:""}</div>`;
    return `<div class="ctl"><div class="ctl-h"><label for="c_${p.id}">${p.label}</label><output data-for="${p.id}"></output></div><input type="range" id="c_${p.id}" data-id="${p.id}" min="${p.min}" max="${p.max}" step="${p.step}" value="${st[p.id]}">${p.help?`<div class="ctl-help">${p.help}</div>`:""}</div>`;
  }).join("");
  const wireCtl=root=>{
    $$("input[type=range]",root).forEach(i=>i.oninput=()=>{ st[i.dataset.id]=+i.value; render(); });
    $$("select.sel",root).forEach(s=>s.onchange=()=>{ st[s.dataset.id]=s.value; if(lab.onSelect) lab.onSelect(s.dataset.id, st); drawSide(); render(); });
    $$(".seg",root).forEach(sg=>$$("button",sg).forEach(b=>b.onclick=()=>{ st[sg.dataset.id]=b.dataset.v; $$("button",sg).forEach(x=>x.classList.toggle("on",x===b)); render(); }));
  };
  const drawSide=()=>{
    $$(".side-tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===side));
    $("#tn").textContent=step+1;
    const body=$("#sideBody");
    if(side==="ctl"){ body.innerHTML=ctlHTML()+(lab.ctlNote?`<p class="note">${lab.ctlNote}</p>`:""); wireCtl(body); outs(); return; }
    const s=lab.tour[step], a=answered[step];
    const pr = s.predict ? `<div class="predict"><div class="q">${s.predict.q}</div><div class="opts">${s.predict.opts.map((o,i)=>`<button type="button" data-i="${i}" ${a!==undefined?"disabled":""} class="${a!==undefined? (i===s.predict.ans?"right": i===a?"wrong":"") :""}">${o}</button>`).join("")}</div>${a!==undefined?`<div class="reveal"><span class="tag ${a===s.predict.ans?"ok":"no"}">${a===s.predict.ans?"Right.":a===-1?"Here's what happens.":"Not quite."}</span>${s.predict.why}</div>`:""}</div>`:"";
    body.innerHTML=`<div class="dots">${lab.tour.map((_,i)=>`<button type="button" data-s="${i}" class="${i===step?"on":answered[i]!==undefined?"done":""}" aria-label="Step ${i+1}">${i+1}</button>`).join("")}</div>
      <div class="tour"><h3>${step+1}. ${s.title}</h3>${s.text.map(t=>`<p>${t}</p>`).join("")}${pr}${s.after&&a!==undefined?`<p>${s.after}</p>`:""}</div>
      <div class="tour-nav">${s.predict&&a===undefined?`<button class="skip" type="button" id="skipP">Skip, just show me</button>`:`<span style="margin-right:auto"></span>`}
        <button class="btn btn-ghost btn-sm" type="button" id="prevS" ${step===0?"disabled":""}>Back</button>
        <button class="btn btn-primary btn-sm" type="button" id="nextS">${step===lab.tour.length-1?"Finish":"Next"}</button></div>`;
    $$(".dots button",body).forEach(b=>b.onclick=()=>goStep(+b.dataset.s));
    $$(".opts button",body).forEach(b=>b.onclick=()=>reveal(+b.dataset.i));
    if($("#skipP")) $("#skipP").onclick=()=>reveal(-1);
    $("#prevS").onclick=()=>goStep(step-1);
    $("#nextS").onclick=()=>{ if(step<lab.tour.length-1) goStep(step+1); else { side="ctl"; drawSide(); toast("Tour done. The controls are all yours."); } };
  };
  const reveal=i=>{ answered[step]=i; const s=lab.tour[step]; if(s.reveal) Object.assign(st,s.reveal); render(); drawSide(); };
  const goStep=i=>{ step=clamp(i,0,lab.tour.length-1); const s=lab.tour[step]; Object.assign(st, def, s.set||{}); if(answered[step]!==undefined && s.reveal) Object.assign(st,s.reveal); render(); drawSide(); };
  $$(".side-tabs button").forEach(b=>b.onclick=()=>{ side=b.dataset.t; drawSide(); });
  $("#reset").onclick=()=>{ Object.assign(st,def); drawSide(); render(); toast("Reset to defaults"); };
  $("#share").onclick=()=>{ const url=location.href.split("#")[0]+"#/lab/"+lab.id+"?"+encodeState(st);
    (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>toast("Link copied"),()=>prompt("Copy this link:",url)); };
  if(side==="tour") goStep(0); else { drawSide(); render(); }
}
function nextLab(lab){
  const i=LABS.indexOf(lab), n=LABS[(i+1)%LABS.length];
  return `<a class="modcard" href="#/lab/${n.id}" style="margin-top:4px"><div class="mc-top"><span>Next lab</span></div><h3>${esc(n.title)}</h3><p class="sum">${esc(n.summary)}</p><span class="go">Open lab →</span></a>`;
}

/* ---------- about ---------- */
function about(){
  cancelAnimationFrame(heroRAF);
  document.title="About · Volts & Duty";
  app.innerHTML=header(`<a href="#/labs">Labs</a><span class="sep">›</span><span class="cur">About</span>`)+`<main class="wrap prose">
    <h1>About Volts &amp; Duty</h1>
    <p>Volts &amp; Duty is a free set of interactive labs for learning power electronics. Each lab is one idea (a buck converter, PWM, an LLC tank, a PV array) that you can play with: move a slider and the circuit is solved again in your browser, instantly.</p>
    <h2>Who it's for</h2>
    <p>Students meeting converters for the first time, engineers moving into power electronics from another field, and anyone who wants to see why a duty cycle sets a voltage or why harmonics heat a transformer.</p>
    <h2>How the labs work</h2>
    <ul><li><b>Predict.</b> Each guided tour asks a question before it shows the answer, because guessing first makes the result stick.</li><li><b>Play.</b> The Controls tab gives you every knob.</li><li><b>Understand.</b> “How it's calculated” lists every equation the lab uses, and the assumptions it makes.</li></ul>
    <h2>Accuracy</h2>
    <p>The labs use standard textbook models: ideal switches, small-ripple approximations, first-harmonic analysis for resonant converters and a single-diode model for solar cells. They are for building intuition, not for signing off a design. Where a lab simplifies, it says so.</p>
    <h2>Who made it</h2>
    <p>Built by Chathuka Madushanka, an M.Eng student in Smart Grid Systems &amp; Technologies at BCIT, while studying power electronics, with help from Claude (an AI assistant). The physics, text and code are original and open source under the MIT licence. The format of predict-then-play labs was inspired by interactive engineering sites such as PhasorPlay.</p>
    <p>Found a mistake or have an idea for a lab? Open an issue on <a href="https://github.com/Chathuka-M/volts-and-duty" target="_blank" rel="noopener">GitHub</a>.</p>
  </main>`+footer();
  wireHeader(); window.scrollTo(0,0);
}

function wireHeader(){ const b=$("#themeBtn"); if(b) b.onclick=cycleTheme; supportBtn(); }
function supportBtn(){
  if(!SUPPORT.url) return;
  const open=e=>{ if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1) return; e.preventDefault(); supportModal(); };
  const r=$(".top-r"); if(r && !$(".support-ico",r)){ const i=document.createElement("a"); i.className="ico-btn support-ico"; i.href=SUPPORT.url; i.target="_blank"; i.rel="noopener"; i.setAttribute("aria-label",SUPPORT.label); i.textContent="☕"; i.onclick=open; r.prepend(i); }
  if($(".support")) return;
  const a=document.createElement("a"); a.className="support"; a.href=SUPPORT.url; a.target="_blank"; a.rel="noopener";
  a.innerHTML=`<span class="cup" aria-hidden="true">☕</span><span class="txt">${esc(SUPPORT.label)}</span>`;
  a.title="Volts & Duty is free. If it helped you, you can buy me a coffee."; a.onclick=open; document.body.appendChild(a);
}
function supportModal(){
  let m=$("#supportModal");
  if(!m){
    const embed=SUPPORT.url.replace(/\/?$/,"/")+"?hidefeed=true&widget=true&embed=true&preview=true";
    m=document.createElement("div"); m.id="supportModal"; m.className="sm-back"; m.setAttribute("role","dialog"); m.setAttribute("aria-modal","true"); m.setAttribute("aria-label","Support Volts & Duty");
    m.innerHTML=`<div class="sm-box"><div class="sm-head"><b>☕ Support Volts &amp; Duty</b><button type="button" class="sm-x" aria-label="Close">✕</button></div>
      <iframe src="${esc(embed)}" title="Support Volts &amp; Duty on Ko-fi" loading="lazy"></iframe>
      <p class="sm-foot">Payments are handled securely by Ko-fi and PayPal. Trouble loading? <a href="${esc(SUPPORT.url)}" target="_blank" rel="noopener">Open on Ko-fi</a></p></div>`;
    document.body.appendChild(m);
    const close=()=>{ m.hidden=true; document.body.style.overflow=""; };
    m.addEventListener("click",e=>{ if(e.target===m) close(); });
    $(".sm-x",m).onclick=close;
    document.addEventListener("keydown",e=>{ if(e.key==="Escape" && !m.hidden) close(); });
  }
  m.hidden=false; document.body.style.overflow="hidden"; $(".sm-x",m).focus();
}

/* ---------- router ---------- */
let app;
function route(){
  const h=location.hash.replace(/^#/,"")||"/";
  const [path,query]=h.split("?");
  const parts=path.split("/").filter(Boolean);
  if(parts[0]==="lab" && parts[1]) labPage(parts[1], query);
  else if(parts[0]==="about") about();
  else home(parts[0]==="labs");
}
document.addEventListener("DOMContentLoaded",()=>{ app=$("#app"); initTheme(); route(); });
window.addEventListener("hashchange",route);
