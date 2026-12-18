/* Volts & Duty — labs: energy systems and power quality (E, Q) */
"use strict";

/* E1 Battery pack */
const CHEM={lfp:{n:"LFP (LiFePO₄)",vn:3.2,vmax:3.65,ah:100,whkg:150,c:1},nmc:{n:"NMC",vn:3.7,vmax:4.2,ah:50,whkg:240,c:1},nca:{n:"NCA",vn:3.6,vmax:4.2,ah:5,whkg:260,c:0.7},lto:{n:"LTO",vn:2.4,vmax:2.8,ah:20,whkg:90,c:5},pb:{n:"Lead-acid (per 2 V cell)",vn:2.0,vmax:2.4,ah:200,whkg:40,c:0.3}};
LABS.push({
  id:"battery", code:"E1", area:"E", topic:"Storage", title:"Build a Battery Pack",
  summary:"Cells in series add voltage, cells in parallel add capacity. Pick a chemistry and size a pack.",
  learn:"series vs parallel, C-rate, pack resistance and the constant-current / constant-voltage charge profile.",
  tags:"battery cell series parallel c-rate lfp nmc nca lto lead acid cc cv charging energy kwh",
  lede:"A battery pack is many cells: N<sub>s</sub> in series set the voltage, N<sub>p</sub> in parallel set the capacity. The chemistry decides the cell voltage, the energy per kilogram and how fast it can be charged.",
  params:[
    {id:"chem",label:"Cell chemistry",type:"select",val:"lfp",opts:Object.entries(CHEM).map(([k,c])=>[k,c.n])},
    {id:"ns",label:"Cells in series N<sub>s</sub>",min:1,max:200,step:1,val:16,dp:0},
    {id:"np",label:"Cells in parallel N<sub>p</sub>",min:1,max:40,step:1,val:2,dp:0},
    {id:"ah",label:"Cell capacity",min:1,max:300,step:1,val:100,unit:"Ah",dp:0},
    {id:"rc",label:"Cell resistance",min:0.2,max:50,step:0.1,val:0.5,unit:"mΩ",dp:1},
    {id:"ich",label:"Charge current",min:1,max:400,step:1,val:100,unit:"A",dp:0}
  ],
  onSelect(id,st){ if(id==="chem"){ st.ah=CHEM[st.chem].ah; } },
  compute(p){
    const c=CHEM[p.chem], Q=p.np*p.ah, Vn=p.ns*c.vn, Vmax=p.ns*c.vmax, E=Vn*Q/1000, Rp=p.ns/p.np*p.rc/1000, C=p.ich/Q;
    const tcc=0.8*Q/p.ich, tau=0.25*Q/p.ich, tend=tcc+3*tau, Vlow=Vn-(Vmax-Vn)*1.3, iP=[], vP=[];
    for(let k=0;k<=120;k++){ const t=tend*k/120; let i,v; if(t<=tcc){ i=p.ich; v=Vlow+(Vmax-Vlow)*Math.pow(t/tcc,0.55); } else { i=p.ich*Math.exp(-(t-tcc)/tau); v=Vmax; } iP.push([t,i]); vP.push([t,v]); }
    const vlo=Math.floor(Vlow*0.97), vhi=Math.ceil(Vmax*1.03);
    return {
      kpis:[
        {l:"Nominal voltage",v:fmt(Vn,1)+" V",s:"N<sub>s</sub> × V<sub>cell</sub>"},
        {l:"Capacity",v:fmt(Q,0)+" Ah",s:"N<sub>p</sub> × Q<sub>cell</sub>"},
        {l:"Energy",v:fmt(E,2)+" kWh",s:"V × Q"},
        {l:"C-rate",v:fmt(C,2)+"C",c:C>c.c?"bad":"good",s:`max charge ≈ ${c.c}C for ${c.n.split(" ")[0]}`},
        {l:"Pack resistance",v:fmt(Rp*1000,1)+" mΩ",s:`(N<sub>s</sub>/N<sub>p</sub>) × R<sub>cell</sub> · loss ${fmt(p.ich*p.ich*Rp,0)} W`},
        {l:"Cell mass ≈",v:fmt(E*1000/c.whkg,0)+" kg",s:`at ${c.whkg} Wh/kg`}
      ],
      panels:[
        panel("Charging profile (CC then CV)", chart({id:"c",x0:0,x1:tend,y0:0,y1:p.ich*1.15,xt:ticks(0,tend,4).map(v=>+v.toFixed(2)),yt:ticks(0,niceMax(p.ich),2),xl:"time (h)",yl:"current (A)",
          right:{y0:vlo,y1:vhi,yt:[vlo,Math.round((vlo+vhi)/2),vhi],label:"pack voltage (V)"},series:[{pts:iP,color:"var(--aE)",w:2.8},{pts:vP,color:"var(--fg)",w:2,dash:"6 4",right:true}],vlines:[tcc]}),
          {legend:legend([["var(--aE)","charge current"],["var(--fg)","pack voltage","dashed"]]),cap:"Constant current until the pack reaches its full voltage (dotted line), then constant voltage while the current tapers off. Lithium cells get no float stage; lead-acid does. The curve shape is illustrative."})
      ]};
  },
  calc:[["Pack voltage","V = N_s · V_cell"],["Pack capacity","Q = N_p · Q_cell"],["Energy","E = V · Q"],["C-rate","C = I / Q  (1C empties the pack in 1 hour)"],["Pack resistance","R = (N_s / N_p) · R_cell"]],
  assume:"Typical cell values: LFP 3.2 V nominal / 3.65 V full, NMC 3.7 / 4.2 V, NCA 3.6 / 4.2 V, LTO 2.4 / 2.8 V, lead-acid 2.0 / 2.4 V per cell.",
  tour:[
    {title:"Series adds voltage",text:["A 12 V-class LFP battery is 4 cells in series; a 48 V-class one is 16."],
     predict:{q:"16 LFP cells (3.2 V each) in series. What's the nominal pack voltage?",opts:["3.2 V","48 V","51.2 V"],ans:2,why:" 16 × 3.2 = 51.2 V. That's why '48 V' LFP racks actually sit around 51 V."}},
    {title:"Parallel adds capacity",text:["Parallel strings share the current, so capacity adds and resistance drops."],
     predict:{q:"Go from 2 to 4 cells in parallel. What happens to the pack resistance?",opts:["Doubles","Halves","No change"],ans:1,why:" R = (N<sub>s</sub>/N<sub>p</sub>) × R<sub>cell</sub>: doubling N<sub>p</sub> halves it, and capacity doubles. Same voltage, twice the energy."},reveal:{np:4}},
    {title:"C-rate: how hard you're pushing",text:["C-rate is current divided by capacity. 1C charges a pack in about an hour."],
     set:{np:2,ich:100},predict:{q:"A 200 Ah pack charged at 100 A runs at what C-rate?",opts:["0.5C","1C","2C"],ans:0,why:" 100/200 = 0.5C, roughly two hours. Most lithium cells allow about 1C charging; NCA cells are often limited to 0.7C."}},
    {title:"Chemistry changes everything",text:["Swap chemistries and watch voltage, energy and mass change for the same cell count."],
     set:{chem:"pb",ah:200,ich:100,np:1,ns:24},predict:{q:"24 lead-acid cells at 200 Ah (about 9.6 kWh). Roughly how heavy are the cells compared with LFP?",opts:["About the same","About 4× heavier","Lighter"],ans:1,why:" Lead-acid stores about 40 Wh/kg versus about 150 Wh/kg for LFP, so it's nearly 4× heavier for the same energy."}}
  ]
});

/* E2 PV array & MPPT */
function pvModule(G,T){ const Rs=0.3, Vt=72*1.1*1.380649e-23*(T+273.15)/1.602e-19;
  const Iph=8.87*G/1000*(1+0.00053*(T-25)), Voc=44.8*(1-0.0034*(T-25))+Vt*Math.log(Math.max(G,1)/1000), I0=Iph/(Math.exp(Voc/Vt)-1);
  const pts=[]; let I=Iph, best={v:0,i:0,p:0};
  for(let k=0;k<=200;k++){ const V=Voc*k/200; for(let j=0;j<25;j++){ const e=Math.exp((V+I*Rs)/Vt); I-=(Iph-I0*(e-1)-I)/(-I0*e*Rs/Vt-1); }
    const i=Math.max(0,I); pts.push([V,i]); if(V*i>best.p) best={v:V,i,p:V*i}; }
  return {Voc,Isc:pts[0][1],pts,best}; }
LABS.push({
  id:"pv", code:"E2", area:"E", topic:"Solar", title:"Solar Arrays and Maximum Power Point Tracking",
  summary:"A solar array's power depends on where you operate it. Find the knee of the curve and see how sun and heat move it.",
  learn:"the I–V and P–V curves, why irradiance moves current and temperature moves voltage, and what an MPPT converter does.",
  tags:"pv photovoltaic solar mppt maximum power point iv curve irradiance temperature single diode voc isc string",
  lede:"A solar cell is a current source in parallel with a diode. Its output power is zero at short circuit and at open circuit, with a peak in between: the maximum power point, which the MPPT converter hunts for.",
  params:[
    {id:"g",label:"Irradiance G",min:100,max:1200,step:10,val:1000,unit:"W/m²",dp:0},
    {id:"t",label:"Cell temperature",min:-20,max:80,step:1,val:25,unit:"°C",dp:0},
    {id:"ns",label:"Modules in series",min:1,max:24,step:1,val:12,dp:0},
    {id:"np",label:"Parallel strings",min:1,max:6,step:1,val:2,dp:0},
    {id:"vop",label:"Operating voltage (% of V<sub>oc</sub>)",min:5,max:100,step:1,val:60,unit:"%",dp:0,help:"Where the converter is holding the array. Move it to find the peak by hand."}
  ],
  compute(p){
    const m=pvModule(p.g,p.t), ref=pvModule(1000,25);
    const iP=m.pts.map(([v,i])=>[v*p.ns,i*p.np]), pP=m.pts.map(([v,i])=>[v*p.ns,v*i*p.ns*p.np/1000]);
    const Vmp=m.best.v*p.ns, Imp=m.best.i*p.np, Pmp=m.best.p*p.ns*p.np/1000, Pstc=ref.best.p*p.ns*p.np/1000;
    const k=Math.round(p.vop/100*200), Vop=m.pts[Math.min(k,200)][0]*p.ns, Iop=m.pts[Math.min(k,200)][1]*p.np, Pop=Vop*Iop/1000;
    const X=niceMax(ref.Voc*p.ns*1.18), Iy=niceMax(8.87*1.22*p.np), Py=niceMax(Pstc*1.25);
    return {
      kpis:[
        {l:"Open-circuit voltage",v:fmt(m.Voc*p.ns,0)+" V",s:"falls about 0.34 %/°C"},
        {l:"Short-circuit current",v:fmt(m.Isc*p.np,1)+" A",s:"rises with irradiance"},
        {l:"Maximum power point",v:`${fmt(Vmp,0)} V`,s:`at ${fmt(Imp,1)} A, where dP/dV = 0`},
        {l:"Power at MPP",v:fmt(Pmp,2)+" kW",s:`STC rating ${fmt(Pstc,2)} kW`},
        {l:"Your operating point",v:fmt(Pop,2)+" kW",c:Pop>=0.98*Pmp?"good":Pop>=0.85*Pmp?"warn":"bad",s:`${fmt(Pop/Pmp*100,0)}% of available`}
      ],
      panels:[
        panel("Current and power against voltage", chart({id:"pv",h:290,x0:0,x1:X,y0:0,y1:Iy,xt:ticks(0,X,4),yt:ticks(0,Iy,4),xl:"array voltage (V)",yl:"current (A)",
          right:{y0:0,y1:Py,yt:ticks(0,Py,2),label:"power (kW)"},series:[{pts:iP,color:"var(--aE)",w:2.8},{pts:pP,color:"var(--fg)",w:2.2,dash:"6 4",right:true}],
          vlines:[{x:Vmp},{x:Vop,color:"var(--amber)"}],dots:[{x:Vmp,y:Pmp,right:true,color:"var(--fg)",r:4},{x:Vop,y:Pop,right:true,color:"var(--amber)"}]}),
          {legend:legend([["var(--aE)","current"],["var(--fg)","power","dashed"],["var(--amber)","your operating point"]]),cap:"Hold the array at too low a voltage and you waste current's worth of power; too high and the current collapses. An MPPT algorithm (perturb and observe, incremental conductance) nudges the voltage until dP/dV = 0."})
      ]};
  },
  calc:[["Cell model (single diode, R_s)","I = I_ph − I_0·[exp((V + I·R_s)/V_t) − 1]"],["Photocurrent","I_ph = I_sc,STC · (G / 1000) · [1 + α·(T − 25)]"],["Open-circuit voltage","V_oc ≈ V_oc,STC · [1 + β·(T − 25)] + V_t·ln(G / 1000)"],["Maximum power point","dP/dV = 0"],["Array","V = N_s · V_module,  I = N_p · I_module"]],
  assume:"Module modelled on a typical 72-cell 305 W panel: V_oc 44.8 V, I_sc 8.87 A, β = −0.34 %/°C, α = +0.053 %/°C, R_s = 0.3 Ω, ideality 1.1. STC = 1000 W/m², 25 °C.",
  tour:[
    {title:"Power has a peak",text:["At short circuit the current is high but V = 0; at open circuit V is high but I = 0. Both give zero power."],
     set:{vop:30},predict:{q:"You're holding the array at 30% of V<sub>oc</sub>. Is that near the maximum power?",opts:["Yes","No, the peak is at roughly 80% of V<sub>oc</sub>"],ans:1,why:" The knee of the curve, the MPP, sits at roughly 75–82% of V<sub>oc</sub>. Slide the operating voltage to find it."},reveal:{vop:81}},
    {title:"Sunlight sets the current",text:["Photocurrent is proportional to irradiance."],
     predict:{q:"Irradiance falls from 1000 to 500 W/m² (a cloud). What happens?",opts:["Current halves, voltage barely changes","Voltage halves, current barely changes","Both halve"],ans:0,why:" I<sub>sc</sub> ∝ G, while V<sub>oc</sub> only drops logarithmically. Power roughly halves."},reveal:{g:500}},
    {title:"Heat steals voltage",text:["Silicon's voltage falls about 0.3–0.4% per °C."],
     predict:{q:"Cells heat from 25 °C to 65 °C on a hot roof. Roughly how much power is lost?",opts:["About 1%","About 14%","About 50%"],ans:1,why:" 40 °C × ~0.34%/°C ≈ 14% less voltage, and about that much less power. On the other hand, cold, bright days give the highest voltage, which sets the converter's maximum input rating."},reveal:{t:65}}
  ]
});

/* E3 EV charging */
LABS.push({
  id:"ev", code:"E3", area:"E", topic:"E-mobility", title:"EV Charging: Levels, Power and Time",
  summary:"From a 120 V outlet to a 350 kW fast charger: how charging level sets power, time and where the converter lives.",
  learn:"Level 1, Level 2 and DC fast charging, on-board vs off-board chargers, and why fast charging slows above 80%.",
  tags:"electric vehicle ev charger level 1 level 2 dc fast j1772 ccs on-board off-board soc taper",
  lede:"AC charging feeds the car's own on-board charger. DC fast charging bypasses it: a big off-board PFC + isolated DC-DC stage feeds the battery directly.",
  params:[
    {id:"lvl",label:"Charging method",type:"select",val:"7.68",opts:[["1.44","AC Level 1 · 120 V × 12 A"],["1.92","AC Level 1 · 120 V × 16 A"],["7.68","AC Level 2 · 240 V × 32 A"],["11.52","AC Level 2 · 240 V × 48 A"],["19.2","AC Level 2 · 240 V × 80 A"],["50","DC fast · 50 kW"],["150","DC fast · 150 kW"],["350","DC fast · 350 kW"]]},
    {id:"kwh",label:"Battery capacity",min:20,max:150,step:1,val:75,unit:"kWh",dp:0},
    {id:"s0",label:"Start state of charge",min:0,max:90,step:1,val:20,unit:"%",dp:0},
    {id:"s1",label:"Target state of charge",min:10,max:100,step:1,val:80,unit:"%",dp:0}
  ],
  compute(p){
    const P=+p.lvl, dc=P>=50, eta=0.9, s1=Math.max(p.s1,p.s0+1); let soc=p.s0,t=0; const dt=1/240, pts=[[0,soc]], pw=[];
    while(soc<s1&&t<300){ const w=dc&&soc>80?Math.min(P,P*Math.max(0.12,(100-soc)/20)):P; soc+=w*eta*dt/p.kwh*100; t+=dt; pts.push([t,Math.min(soc,s1)]); pw.push([t,w]); }
    const e=(s1-p.s0)/100*p.kwh, u=t<1?60:1, tm=t*u, X=u===60?Math.max(10,Math.ceil(tm*1.1/10)*10):Math.max(1,Math.ceil(t*1.1));
    return {
      kpis:[
        {l:"Charging power",v:fmt(P,P<10?2:0)+" kW",s:dc?"off-board DC charger":"car's on-board charger"},
        {l:"Energy added",v:fmt(e,1)+" kWh",s:"(SOC<sub>end</sub> − SOC<sub>start</sub>) × capacity"},
        {l:"Time",v:t<1?fmt(t*60,0)+" min":fmt(t,1)+" h",s:"with about 90% efficiency"},
        {l:"Range added ≈",v:fmt(e/0.18,0)+" km",s:"at about 18 kWh/100 km"}
      ],
      panels:[
        panel("State of charge over time", chart({id:"e",x0:0,x1:X,y0:0,y1:100,xt:ticks(0,X,4).map(v=>+v.toFixed(1)),yt:[0,20,40,60,80,100],xl:u===60?"time (min)":"time (h)",yl:"state of charge (%)",
          series:[{pts:pts.map(([x,y])=>[x*u,y]),color:"var(--aE)",w:2.8}],hlines:[{y:80}]}),
          {cap:dc?"A DC fast charger runs at full power until about 80%, then the battery's limits force the current down (the taper is illustrative). That's why trips plan for 10–80%.":"AC charging runs at a nearly constant power set by the on-board charger and the circuit: Level 1 is about 1.4–1.9 kW, Level 2 up to 19.2 kW in North America."}),
        panel("Where the power electronics are", `<table class="calc"><tr><td>AC Level 1 / 2</td><td>grid → cable (EVSE: relay, control pilot) → on-board charger in the car (PFC + isolated DC-DC, 3.7–22 kW) → battery</td></tr><tr><td>DC fast (Level 3)</td><td>grid → off-board charger (AC-DC PFC + isolated DC-DC, 50–350 kW) → cable → battery</td></tr><tr><td>Control pilot</td><td>±12 V, 1 kHz PWM: its duty cycle tells the car the maximum current the station can supply</td></tr></table>`)
      ]};
  },
  calc:[["Charging power (AC)","P = V · I  (e.g. 240 V × 32 A = 7.68 kW)"],["Energy needed","E = (SOC_end − SOC_start) · capacity"],["Time","t ≈ E / (P · η)"],["Range","≈ E / consumption"]],
  assume:"η = 90%; DC taper above 80% SOC is a simple linear model; consumption 18 kWh/100 km.",
  tour:[
    {title:"Level 1 is a trickle",text:["A standard 120 V outlet gives about 1.4 kW."],
     set:{lvl:"1.44"},predict:{q:"Charging 20 → 80% of a 75 kWh pack on Level 1 takes about…",opts:["3 hours","10 hours","35 hours"],ans:2,why:" 45 kWh ÷ (1.44 × 0.9) ≈ 35 hours. Level 1 suits plug-in hybrids and topping up overnight."}},
    {title:"Level 2 is the home standard",text:["A 240 V, 32 A circuit gives 7.68 kW through the car's on-board charger."],
     predict:{q:"Same 20 → 80% on Level 2 (7.68 kW)?",opts:["About 6.5 hours","About 1 hour","About 20 hours"],ans:0,why:" 45 ÷ (7.68 × 0.9) ≈ 6.5 hours: a comfortable overnight charge."}},
    {title:"DC fast charging and the 80% rule",text:["At 150 kW the converter is off-board and feeds the battery directly."],
     set:{lvl:"150",s1:80},predict:{q:"20 → 80% takes about 20 minutes at 150 kW. Is 80 → 100% quicker or slower than that?",opts:["Much quicker","About the same","Slower, despite being only 20%"],ans:2,why:" Above about 80% the battery must reduce current to protect the cells, so the last 20% can take as long as the first 60%."},reveal:{s0:80,s1:100}}
  ]
});

/* Q1 Harmonics and power factor */
const IEEE519=[["< 20",4,5],["20–50",7,8],["50–100",10,12],["100–1000",12,15],["> 1000",15,20]];
LABS.push({
  id:"harmonics", code:"Q1", area:"Q", topic:"Grid", title:"Harmonics and Power Factor",
  summary:"Build a distorted current from its harmonics, then see what it does to true RMS, power factor and the IEEE 519 limits.",
  learn:"THD, why true RMS includes every harmonic, displacement vs distortion power factor, and why rectifiers need PFC.",
  tags:"harmonics thd tdd power factor displacement distortion rms ieee 519 rectifier pfc fourier",
  lede:"Rectifiers and other switching loads draw current in pulses. Any repeating pulse shape is a 60 Hz fundamental plus harmonics at 3×, 5×, 7× 60 Hz… and those harmonics carry current without delivering power.",
  params:[
    {id:"h3",label:"3rd harmonic (% of fundamental)",min:0,max:100,step:1,val:30,unit:"%",dp:0},
    {id:"h5",label:"5th harmonic",min:0,max:100,step:1,val:15,unit:"%",dp:0},
    {id:"h7",label:"7th harmonic",min:0,max:100,step:1,val:8,unit:"%",dp:0},
    {id:"th",label:"Displacement angle θ₁",min:-60,max:60,step:1,val:20,unit:"°",dp:0,help:"Phase shift of the fundamental current from the voltage."},
    {id:"sc",label:"Grid strength I<sub>sc</sub>/I<sub>L</sub> (IEEE 519)",type:"select",val:"1",opts:IEEE519.map(([r],i)=>[String(i),r])}
  ],
  compute(p){
    const h=[p.h3,p.h5,p.h7].map(x=>x/100), th=p.th*Math.PI/180, thd=Math.hypot(...h), irr=Math.sqrt(1+thd*thd), pfd=Math.cos(th), pf=pfd/irr;
    const lim=IEEE519[+p.sc], worst=Math.max(...h)*100, ok=worst<=lim[1]&&thd*100<=lim[2];
    const iP=[],vP=[]; let pk=0; for(let k=0;k<=360;k+=1.5){ const a=k*Math.PI/180; const i=Math.sin(a-th)+h[0]*Math.sin(3*(a-th))+h[1]*Math.sin(5*(a-th))+h[2]*Math.sin(7*(a-th)); pk=Math.max(pk,Math.abs(i)); iP.push([k,i]); vP.push([k,Math.sin(a)]); }
    const yl=Math.max(1.5,Math.ceil(pk*2)/2);
    return {
      kpis:[
        {l:"Current THD",v:fmt(thd*100,1)+" %",s:"√(I₃² + I₅² + I₇²) / I₁"},
        {l:"True RMS ÷ fundamental",v:fmt(irr,3),s:"√(1 + THD²)"},
        {l:"Power factor",v:fmt(pf,3),c:pf>0.95?"good":pf>0.85?"warn":"bad",s:`displacement ${fmt(pfd,3)} × distortion ${fmt(1/irr,3)}`},
        {l:"IEEE 519",v:ok?"passes":"fails",c:ok?"good":"bad",s:`limits: ${lim[1]}% each (h < 11), ${lim[2]}% TDD`},
        {l:"Crest factor",v:fmt(pk/(irr/Math.SQRT2),2),s:"peak ÷ RMS (sine = 1.41)"}
      ],
      panels:[
        panel("Voltage and current over one cycle", chart({id:"w",h:250,x0:0,x1:360,y0:-yl,y1:yl,xt:[0,90,180,270,360],yt:[-yl,0,yl].map(v=>+v.toFixed(1)),xl:"angle (°)",yl:"per unit",
          series:[{pts:vP,color:"var(--dim)",w:1.6,dash:"6 4"},{pts:iP,color:"var(--aQ)",w:2.8}]}),{legend:legend([["var(--dim)","voltage (scaled)","dashed"],["var(--aQ)","current"]])}),
        panel("Harmonic spectrum", chart({id:"s",h:200,x0:0,x1:9,y0:0,y1:100,xt:[1,3,5,7],yt:[0,25,50,75,100],xl:"harmonic order",yl:"% of fundamental",
          bars:[{x:1,y:100,color:"var(--fg)",w:34},{x:3,y:h[0]*100,color:"var(--aQ)",w:34},{x:5,y:h[1]*100,color:"var(--aQ)",w:34},{x:7,y:h[2]*100,color:"var(--aQ)",w:34}],hlines:[{y:lim[1],color:"var(--red)"}]}),
          {legend:legend([["var(--red)",`IEEE 519 limit per harmonic (${lim[1]}%)`,"dashed"]]),cap:"Only the fundamental delivers real power (the voltage here is a pure sine). The harmonics just add RMS current, so cables and transformers heat up for nothing. Active PFC shapes the current into a sine: PF > 0.99, THD < 5%."})
      ]};
  },
  calc:[["Fourier series","i(t) = Σ I_n · sin(nωt − θ_n)"],["True RMS","I_rms = √(Σ I_n,rms²)  (phase angles don't matter)"],["THD","√(Σ_{n≥2} I_n²) / I_1"],["Power factor","PF = P / S = cos θ₁ / √(1 + THD²)"],["TDD (IEEE 519)","√(Σ_{n≥2} I_n²) / I_L,max  (here I_L taken as I_1)"]],
  assume:"Sinusoidal voltage; harmonics in phase with the shifted fundamental. IEEE 519 per-harmonic limit shown for h < 11.",
  tour:[
    {title:"A pure sine has one component",text:["Start with no harmonics: the current is a clean sine, shifted by θ₁."],
     set:{h3:0,h5:0,h7:0,th:0},predict:{q:"With no harmonics and θ₁ = 0, what is the power factor?",opts:["0.9","1.0","0.707"],ans:1,why:" Current in phase with voltage and perfectly sinusoidal: PF = 1. Every amp delivers power."}},
    {title:"Harmonics add RMS, not power",text:["Add a 3rd harmonic. The current gets peaky, and its RMS grows."],
     set:{h3:0,h5:0,h7:0,th:0},predict:{q:"Add a 3rd harmonic of 50%. What happens to the power factor?",opts:["Stays 1.0","Drops to about 0.89","Drops to 0.5"],ans:1,why:" THD = 50%, so PF = 1/√(1 + 0.25) ≈ 0.89, even though the fundamental is perfectly in phase. That's distortion power factor."},reveal:{h3:50}},
    {title:"Grid limits",text:["IEEE 519 limits harmonic currents, tighter for big loads on weak grids."],
     set:{h3:30,h5:15,h7:8,sc:"1"},predict:{q:"This current has 30% third harmonic. Does it pass IEEE 519 on a 20–50 short-circuit-ratio grid (limit 7%)?",opts:["Passes","Fails"],ans:1,why:" 30% is far above 7%. A diode rectifier with a big capacitor typically has 60–100% THD, which is why grid-connected equipment uses active PFC."}}
  ]
});
