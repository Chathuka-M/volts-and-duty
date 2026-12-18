/* Volts & Duty — labs: inverters, resonant, control (M, R, C) */
"use strict";

/* M1 Single-phase sine PWM */
LABS.push({
  id:"pwm", code:"M1", area:"M", topic:"DC-AC", title:"PWM: Switches That Draw a Sine Wave",
  summary:"Compare a sine reference with a fast triangle: the switch pattern averages out to a sine wave that a filter can clean up.",
  learn:"modulation index, carrier ratio, bipolar vs unipolar switching, and what overmodulation does.",
  tags:"sinusoidal pwm spwm inverter modulation index carrier bipolar unipolar overmodulation full bridge",
  lede:"A full-bridge inverter can only connect its output to +V<sub>dc</sub>, −V<sub>dc</sub> or 0. Comparing a sine reference with a triangle carrier times those connections so that, on average, they trace a sine wave.",
  params:[
    {id:"m",label:"Modulation index m",min:0.1,max:1.4,step:0.01,val:0.8,dp:2,help:"Reference peak ÷ carrier peak."},
    {id:"mf",label:"Carrier ratio m<sub>f</sub> (f<sub>carrier</sub> / 60 Hz)",type:"select",val:"15",opts:[["9","9 (540 Hz)"],["15","15 (900 Hz)"],["21","21 (1.26 kHz)"],["41","41 (2.46 kHz)"]]},
    {id:"mode",label:"Switching scheme",type:"seg",val:"bi",opts:[["bi","Bipolar"],["uni","Unipolar"]]},
    {id:"vdc",label:"DC link V<sub>dc</sub>",min:200,max:500,step:10,val:400,unit:"V",dp:0}
  ],
  compute(p){
    const m=p.m, mf=+p.mf, uni=p.mode==="uni", N=1200, T=1000/60;
    const tri=t=>{ const ph=((t*mf)%1+1)%1; return ph<0.5?1-4*ph:-3+4*ph; };
    const v=t=>{ const r=m*Math.sin(2*Math.PI*t), c=tri(t); return uni?((r>c?1:0)-(-r>c?1:0)):(r>c?1:-1); };
    const ref=[],ref2=[],car=[],out=[],fund=[];
    let a1=0,b1=0,sq=0; const harm=new Array(60).fill(0).map(()=>[0,0]);
    for(let i=0;i<=N;i++){ const t=i/N, x=t*T; ref.push([x,m*Math.sin(2*Math.PI*t)]); ref2.push([x,-m*Math.sin(2*Math.PI*t)]); car.push([x,tri(t)]); out.push([x,v(t)]); }
    const M2=6000; for(let i=0;i<M2;i++){ const t=i/M2, y=v(t); sq+=y*y/M2; for(let h=1;h<60;h++){ harm[h][0]+=2*y*Math.cos(2*Math.PI*h*t)/M2; harm[h][1]+=2*y*Math.sin(2*Math.PI*h*t)/M2; } }
    const amp=harm.map(([a,b])=>Math.hypot(a,b)), V1=amp[1];
    for(let i=0;i<=N;i++){ const t=i/N; fund.push([t*T,V1*Math.sin(2*Math.PI*t)]); }
    const thd=Math.sqrt(Math.max(0,sq-V1*V1/2))/(V1/Math.SQRT2)*100;
    const low=Math.max(...[3,5,7,9,11].filter(h=>h<mf-3).map(h=>amp[h]/V1*100),0);
    const firstH = uni ? 2*mf : mf;
    const bars=amp.slice(1).map((a,i)=>({x:i+1,y:a/V1*100,color:(i+1)===1?"var(--fg)":(i+1)<mf-3?"var(--red)":"var(--aM)",w:5}));
    const xt=[0,4,8,12,16];
    return {
      kpis:[
        {l:"Output fundamental",v:fmt(V1*p.vdc/Math.SQRT2,0)+" V<sub>rms</sub>",s:m<=1?"= m × V<sub>dc</sub> / √2 (linear)":"no longer m × V<sub>dc</sub>/√2",c:m<=1?"":"warn"},
        {l:"Voltage THD",v:fmt(thd,0)+" %",s:"before the filter"},
        {l:"Largest low-order harmonic",v:fmt(low,1)+" %",c:low>3?"bad":"good",s:"3rd–11th, % of fundamental"},
        {l:"First harmonic cluster",v:fmt(firstH*60/1000,2)+" kHz",s:uni?"at 2 × carrier (unipolar)":"at the carrier (bipolar)"},
        {l:"Output levels",v:uni?"+V, 0, −V":"+V, −V",s:uni?"three-level":"two-level"}
      ],
      panels:[
        panel("Reference against carrier", chart({id:"r",h:220,x0:0,x1:T,y0:-1.45,y1:1.45,xt,yt:[-1,0,1],xl:"time (ms), one 60 Hz cycle",yl:"per unit",
          series:[{pts:car,color:"var(--dim)",w:1},{pts:ref,color:"var(--aM)",w:2.6},...(uni?[{pts:ref2,color:"var(--violet)",w:2.2,dash:"5 4"}]:[])],hlines:[{y:1},{y:-1}]}),
          {legend:legend([["var(--dim)","triangle carrier"],["var(--aM)","sine reference"],...(uni?[["var(--violet)","inverted reference (second leg)","dashed"]]:[])]),cap:"The switch turns on whenever the reference is above the carrier. Where the reference is high, the on-pulses are wide."}),
        panel("What the load sees", chart({id:"o",h:220,x0:0,x1:T,y0:-1.35,y1:1.35,xt,yt:[-1,0,1],xl:"time (ms)",yl:"v_out / V_dc",right:{y0:-1.35*p.vdc,y1:1.35*p.vdc,yt:[-p.vdc,0,p.vdc],label:"volts"},
          series:[{pts:out,color:"var(--aM)",w:1.1,op:.8},{pts:fund,color:"var(--fg)",w:2.6}]}),
          {legend:legend([["var(--aM)","switched output"],["var(--fg)","its 60 Hz fundamental"]]),cap:"Pulses, never a sine, but their 60 Hz content is a clean sine whose height is m × V<sub>dc</sub>. An LC filter removes the fast switching part."}),
        panel("Harmonics of the output", chart({id:"h",h:200,x0:0,x1:60,y0:0,y1:100,xt:[1,10,20,30,40,50,59],yt:[0,25,50,75,100],xl:"harmonic order (× 60 Hz)",yl:"% of fundamental",bars}),
          {cap:"The switching harmonics gather around the carrier frequency and its multiples, far from 60 Hz, which is why a small filter works. Red bars are low-order harmonics, which appear with overmodulation."})
      ]};
  },
  calc:[["Modulation index","m = V̂_ref / V̂_carrier"],["Carrier ratio","m_f = f_carrier / f_1"],["Fundamental (linear, m ≤ 1)","V̂_1 = m · V_dc  →  V_1,rms = m · V_dc / √2"],["Bipolar","v_out = +V_dc if ref > carrier, else −V_dc"],["Unipolar","each leg compares ±ref with the carrier; output 0 or ±V_dc, ripple at 2·f_carrier"],["THD","√(V_rms² − V_1,rms²) / V_1,rms"]],
  assume:"Full bridge, ideal switches, harmonics computed numerically from one cycle (up to the 59th).",
  tour:[
    {title:"Pulses that average to a sine",text:["The inverter compares a 60 Hz sine with a fast triangle. Where the sine is above the triangle the output is switched high."],
     predict:{q:"With V<sub>dc</sub> = 400 V and m = 0.8, what is the peak of the 60 Hz output?",opts:["200 V","320 V","400 V"],ans:1,why:" In the linear range the fundamental peak is m × V<sub>dc</sub> = 0.8 × 400 = 320 V, about 226 V rms."}},
    {title:"Bipolar vs unipolar",text:["Bipolar switching jumps straight from +V<sub>dc</sub> to −V<sub>dc</sub>. Unipolar drives the two legs from mirrored references, so the output can also sit at 0."],
     predict:{q:"Switch to unipolar. Where does the first big cluster of switching harmonics move?",opts:["It stays at the carrier frequency","It moves to twice the carrier frequency","It disappears"],ans:1,why:" The carrier-frequency harmonics cancel between the legs, so the first cluster is at 2 × f<sub>carrier</sub>. Same switching, half the filter."},reveal:{mode:"uni"}},
    {title:"Push past m = 1",text:["The triangle has a peak of 1. What happens when the sine reference is taller than that?"],
     predict:{q:"Set m = 1.3. What happens to the output?",opts:["It grows by 30% and stays clean","Pulses drop out near the peaks and low-order harmonics appear","It switches off"],ans:1,why:" Near the peaks the reference never crosses the carrier, so pulses vanish and the output becomes square-ish. The fundamental grows less than 30% and low-order harmonics (3rd, 5th, 7th) appear, which a small filter can't remove. That's overmodulation."},reveal:{m:1.3}},
    {title:"A higher carrier means a smaller filter",text:["The carrier ratio m<sub>f</sub> sets how far the switching harmonics are from 60 Hz."],
     set:{mf:"9"},predict:{q:"Raise m<sub>f</sub> from 9 to 41. Does the fundamental change?",opts:["Yes, it gets larger","No: m sets the size, m<sub>f</sub> only moves the harmonics","Yes, it gets smaller"],ans:1,why:" The harmonics move up to around 41 × 60 Hz ≈ 2.5 kHz, easier to filter, while the fundamental stays m × V<sub>dc</sub>. The price is more switching loss."},reveal:{mf:"41"}}
  ]
});

/* M2 Three-phase PWM, third-harmonic injection and space vectors */
LABS.push({
  id:"svpwm", code:"M2", area:"M", topic:"DC-AC", title:"Three-Phase PWM and Space Vectors",
  summary:"Add a third harmonic to all three references, or think in space vectors, and the same DC link gives 15% more AC voltage.",
  learn:"why sine PWM stops at m = 1, how zero-sequence injection reaches 1.15, and how SVM picks the two nearest switching states.",
  tags:"third harmonic injection thi svm space vector hexagon zero sequence dc link utilisation three phase",
  lede:"A three-phase inverter has eight switching states. Sine PWM uses them inefficiently. Adding a common third harmonic, or choosing states directly with space-vector modulation, lets the output reach 15% higher before it clips.",
  params:[
    {id:"m",label:"Modulation index m",min:0.1,max:1.3,step:0.01,val:0.9,dp:2},
    {id:"mode",label:"Phase reference",type:"seg",val:"thi",opts:[["spwm","Sine only"],["thi","Sine + 3rd harmonic"]]},
    {id:"th",label:"Reference angle θ",min:0,max:359,step:1,val:40,unit:"°",dp:0,help:"Where the voltage vector points right now."}
  ],
  compute(p){
    const m=p.m, thi=p.mode==="thi"; const pts=[], clip=[]; let pk=0;
    for(let k=0;k<=360;k+=2){ const a=k*Math.PI/180, v=m*Math.sin(a)+(thi?m/6*Math.sin(3*a):0); pk=Math.max(pk,Math.abs(v)); pts.push([k,v]); clip.push([k,clamp(v,-1,1)]); }
    const kv=Math.sqrt(3)/2*m, sec=Math.floor((((p.th%360)+360)%360)/60), tp=(p.th-sec*60)*Math.PI/180;
    const d1=kv*Math.sin(Math.PI/3-tp), d2=kv*Math.sin(tp), d0=1-d1-d2;
    const names=["100","110","010","011","001","101"];
    // hexagon SVG
    const cx=150, cy=135, R=105, P=a=>[cx+R*Math.cos(a), cy-R*Math.sin(a)];
    let h=`<svg class="chart" viewBox="0 0 300 270" role="img" aria-label="space vector hexagon">`;
    const vs=[...Array(6)].map((_,i)=>P(i*Math.PI/3));
    h+=`<polygon points="${vs.map(q=>q.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="color-mix(in oklab,var(--aM) 6%,transparent)" stroke="var(--axis)" stroke-width="1.2"/>`;
    h+=`<circle cx="${cx}" cy="${cy}" r="${(R*Math.sqrt(3)/2).toFixed(1)}" fill="none" stroke="var(--aM)" stroke-dasharray="4 4"/><circle cx="${cx}" cy="${cy}" r="${(R*0.75).toFixed(1)}" fill="none" stroke="var(--dim)" stroke-dasharray="2 4"/>`;
    vs.forEach((q,i)=>{ const on=i===sec||i===(sec+1)%6; h+=`<line x1="${cx}" y1="${cy}" x2="${q[0]}" y2="${q[1]}" stroke="${on?"var(--aM)":"var(--grid)"}" stroke-width="${on?2.4:1}"/><circle cx="${q[0]}" cy="${q[1]}" r="4" fill="${on?"var(--aM)":"var(--dim)"}"/><text x="${cx+(R+20)*Math.cos(i*Math.PI/3)}" y="${cy-(R+16)*Math.sin(i*Math.PI/3)+4}" text-anchor="middle">${names[i]}</text>`; });
    h+=`<text x="${cx}" y="${cy+18}" text-anchor="middle">000 / 111</text>`;
    const a=p.th*Math.PI/180, rr=R*kv, ex=cx+rr*Math.cos(a), ey=cy-rr*Math.sin(a);
    h+=`<line x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${d0<0?"var(--red)":"var(--fg)"}" stroke-width="3"/><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="5" fill="${d0<0?"var(--red)":"var(--fg)"}"/></svg>`;
    const vdcS = 2*Math.SQRT2*230*1.1, vdcV=Math.sqrt(3)*Math.SQRT2*230*1.1;
    return {
      kpis:[
        {l:"Peak of phase reference",v:fmt(pk,3),c:pk>1.0005?"bad":"good",s:"must stay ≤ 1 (carrier peak)"},
        {l:"Region",v:pk<=1.0005?"linear":"overmodulation",c:pk<=1.0005?"good":"warn",s:`linear limit m = ${thi?"1.155":"1.00"}`},
        {l:"SVM sector",v:`${sec+1}`,s:`between V${names[sec]} and V${names[(sec+1)%6]}`},
        {l:"Dwell times δ1 · δ2",v:d0>=0?`${fmt(d1,2)} · ${fmt(d2,2)}`:"δ0 < 0",c:d0>=0?"sm":"bad sm",s:d0>=0?`zero state δ0 = ${fmt(d0,2)}`:"out of time: overmodulation"},
        {l:"DC link for 230 V +10%",v:thi?`${fmt(vdcV,0)} V`:`${fmt(vdcS,0)} V`,s:thi?"√3·√2·V<sub>LN,max</sub> (SVM / THI)":"2·√2·V<sub>LN,max</sub> (sine PWM)"}
      ],
      panels:[
        `<div class="pair">`+panel("One phase reference", chart({id:"p",w:380,h:330,padL:44,x0:0,x1:360,y0:-1.45,y1:1.45,xt:[0,90,180,270,360],yt:[-1,0,1],xl:"angle (°)",yl:"per unit of carrier peak",
          series:[{pts:clip,color:"var(--aM)",w:2.6},...(pk>1.0005?[{pts,color:"var(--red)",w:1.4,dash:"3 3"}]:[])],hlines:[{y:1},{y:-1}],vlines:[{x:p.th%360}]}),
          {legend:legend([["var(--aM)","reference the modulator can use"],["var(--red)","clipped part","dashed"]]),cap:thi?"The added third harmonic flattens the top. It's the same in all three phases, so it cancels between lines and the line voltages stay sinusoidal.":"A plain sine clips as soon as m > 1."})
        +panel("Space-vector hexagon", h,{cap:"Each corner is a switching state (which legs are up). SVM builds the turning reference from the two nearest corners plus a zero state. Inside the dashed circle (m ≤ 1.155) it never runs out of time."})+`</div>`
      ]};
  },
  calc:[["Sine PWM linear limit","m ≤ 1"],["Third-harmonic injection","v* = m·sin θ + (m/6)·sin 3θ, linear to m = 2/√3 ≈ 1.155"],["SVM dwell times (sector angle θ')","δ1 = (√3/2)·m·sin(60° − θ'), δ2 = (√3/2)·m·sin θ', δ0 = 1 − δ1 − δ2"],["DC link needed","sine PWM: V_dc ≥ 2√2·V_LN,max;  SVM/THI: V_dc ≥ √3·√2·V_LN,max"]],
  assume:"m is referred to the phase peak, V̂_LN = m·V_dc/2. The 230 V example uses +10% high-line tolerance.",
  tour:[
    {title:"Sine PWM hits a ceiling",text:["Each phase reference must stay inside the carrier's ±1 range. With a plain sine, that means m ≤ 1."],
     set:{mode:"spwm"},predict:{q:"Push m to 1.1 with sine-only references. What happens?",opts:["Nothing, still linear","The reference clips: overmodulation","The DC link voltage rises"],ans:1,why:" The peaks are cut off, pulses drop out and low-order harmonics appear."},reveal:{m:1.1}},
    {title:"Add a common third harmonic",text:["Add the same third harmonic to all three phases. It flattens the peaks, and because it's identical in every phase it cancels in the line-to-line voltage."],
     set:{mode:"thi",m:1.1},predict:{q:"With the third harmonic added, is m = 1.1 still linear?",opts:["Yes","No"],ans:0,why:" The reference peak drops to about 0.95. The limit moves to 2/√3 ≈ 1.155: 15% more voltage from the same DC link."}},
    {title:"The same idea as space vectors",text:["SVM treats the three phases as one rotating vector and builds it from the two nearest switching states."],
     set:{mode:"thi",m:0.9,th:30},predict:{q:"At θ = 30°, the middle of sector 1, how do δ1 and δ2 compare?",opts:["δ1 > δ2","δ1 = δ2","δ1 < δ2"],ans:1,why:" In the middle of a sector the reference is equally close to both corners, so both get equal time."}},
    {title:"What it means for the DC link",text:["For a 230 V (400 V line) grid with +10% tolerance, compare the DC link each method needs."],
     set:{mode:"spwm"},predict:{q:"Sine PWM needs about 715 V. What does SVM need?",opts:["About 715 V","About 620 V","About 400 V"],ans:1,why:" SVM needs only the peak line voltage, √2 × 440 ≈ 620 V. A lower DC link means lower-voltage devices and smaller PV and battery boost ratios."},reveal:{mode:"thi"}}
  ]
});

/* R1 LLC resonant converter */
const llcM=(fn,Ln,Q)=>{ const f2=fn*fn; return Ln*f2/Math.sqrt(((Ln+1)*f2-1)**2+((f2-1)*fn*Ln*Q)**2); };
LABS.push({
  id:"llc", code:"R1", area:"R", topic:"Resonant DC-DC", title:"LLC Resonant Converter: Gain by Frequency",
  summary:"Instead of duty cycle, an LLC changes its output by moving the switching frequency around a resonant tank.",
  learn:"the two resonant frequencies, why gain peaks below resonance, and where the switches get zero-voltage switching.",
  tags:"llc resonant tank fha gain zvs zcs magnetizing inductance quality factor ln q frequency modulation",
  lede:"An LLC converter runs its switches at a fixed 50% duty cycle and controls the output with frequency. Its tank of L<sub>r</sub>, C<sub>r</sub> and L<sub>m</sub> has a gain that rises and falls around resonance.",
  params:[
    {id:"fn",label:"Normalised frequency f<sub>s</sub> / f<sub>r1</sub>",min:0.3,max:2.2,step:0.01,val:1,dp:2},
    {id:"q",label:"Quality factor Q (load)",min:0.1,max:2,step:0.05,val:0.4,dp:2,help:"Higher Q = heavier load."},
    {id:"ln",label:"Inductance ratio L<sub>n</sub> = L<sub>m</sub>/L<sub>r</sub>",min:2,max:10,step:0.5,val:5,dp:1},
    {id:"fr",label:"Series resonance f<sub>r1</sub>",min:50,max:500,step:10,val:100,unit:"kHz",dp:0}
  ],
  compute(p){
    const M=llcM(p.fn,p.ln,p.q), fr2=1/Math.sqrt(1+p.ln);
    const qs=[0.2,0.5,1,p.q].filter((v,i,a)=>a.indexOf(v)===i), cols=["var(--dim)","var(--dim)","var(--dim)","var(--aR)"];
    const curves=qs.map((q,i)=>{ const pts=[]; for(let f=0.25;f<=2.25;f+=0.01) pts.push([f,llcM(f,p.ln,q)]); return {pts,color:q===p.q?"var(--aR)":"var(--dim)",w:q===p.q?2.8:1.2,dash:q===p.q?"":"4 4"}; });
    let pkF=0.3,pkM=0; for(let f=0.25;f<=1;f+=0.002){ const v=llcM(f,p.ln,p.q); if(v>pkM){pkM=v;pkF=f;} }
    const region = p.fn>=1 ? ["Above resonance","ZVS, no ZCS on the diodes","good"] : p.fn>=pkF ? ["Between f<sub>r2</sub> and f<sub>r1</sub>","ZVS and ZCS: the sweet spot","good"] : ["Below the gain peak","capacitive: ZVS lost","bad"];
    return {
      kpis:[
        {l:"Gain M",v:fmt(M,2),s:"V<sub>out</sub> ÷ (n × V<sub>in,bridge</sub>)"},
        {l:"Switching frequency",v:fmt(p.fn*p.fr,0)+" kHz",s:`f<sub>r1</sub> = ${p.fr} kHz`},
        {l:"Second resonance f<sub>r2</sub>",v:fmt(fr2*p.fr,0)+" kHz",s:"f<sub>r1</sub> / √(1 + L<sub>n</sub>)"},
        {l:"Peak gain",v:fmt(pkM,2),s:`at ${fmt(pkF,2)} × f<sub>r1</sub>`},
        {l:"Operating region",v:region[0].includes("Above")?"inductive":region[0].includes("Between")?"inductive":"capacitive",c:region[2],s:region[1]}
      ],
      panels:[
        panel("Gain against frequency", chart({id:"g",x0:0.25,x1:2.25,y0:0,y1:2.5,xt:[0.25,0.5,0.75,1,1.25,1.5,2,2.25].filter(v=>v<=2.25),yt:[0,0.5,1,1.5,2,2.5],xl:"f_s / f_r1",yl:"gain M",
          series:curves,hlines:[{y:1}],vlines:[{x:1},{x:fr2},{x:p.fn,color:"var(--aR)"}],bands:[{x0:0.25,x1:pkF,color:"var(--red)",op:.07}],dots:[{x:p.fn,y:Math.min(M,2.5),color:"var(--aR)"}],
          labels:[{x:1.02,y:2.35,t:"f_r1",color:"var(--muted)"},{x:fr2+0.02,y:2.35,t:"f_r2",color:"var(--muted)"},{x:0.27,y:0.15,t:"capacitive",color:"var(--red)"}]}),
          {legend:legend([["var(--aR)",`Q = ${p.q} (your load)`],["var(--dim)","Q = 0.2, 0.5, 1","dashed"]]),cap:"At f<sub>r1</sub> every curve passes through gain 1, whatever the load. Lower the frequency to boost, raise it to buck. Left of the peak the tank turns capacitive and the switches lose ZVS: the controller must never go there."})
      ]};
  },
  calc:[["Series resonance","f_r1 = 1 / (2π·√(L_r·C_r))"],["Second resonance","f_r2 = 1 / (2π·√((L_r + L_m)·C_r)) = f_r1 / √(1 + L_n)"],["Quality factor","Q = √(L_r/C_r) / R_ac,  R_ac = 8n²R / π²"],["FHA gain","M = L_n·f_n² / √( [(L_n+1)·f_n² − 1]² + [(f_n² − 1)·f_n·L_n·Q]² )"]],
  assume:"First-harmonic approximation (FHA); gain referred to the bridge output, so a half-bridge's extra factor 0.5 and the turns ratio n are left out.",
  tour:[
    {title:"Resonance: gain of exactly 1",text:["At the series resonant frequency f<sub>r1</sub>, L<sub>r</sub> and C<sub>r</sub> cancel, and the tank passes the voltage straight through."],
     predict:{q:"At f<sub>s</sub> = f<sub>r1</sub>, what happens to the gain if the load (Q) changes?",opts:["It rises with load","It stays at 1","It falls with load"],ans:1,why:" All the curves cross at gain 1 at f<sub>r1</sub>. That's why LLCs are designed to sit near resonance at nominal input: it's the most efficient point."}},
    {title:"Boost by slowing down",text:["Below f<sub>r1</sub>, L<sub>m</sub> joins the resonance and the gain rises above 1."],
     set:{fn:1},predict:{q:"Lower f<sub>s</sub> to 0.7 × f<sub>r1</sub>. Does the gain go up or down?",opts:["Up","Down"],ans:0,why:" Gain rises toward the peak near f<sub>r2</sub>. This is how an LLC holds its output when the input voltage sags."},reveal:{fn:0.7}},
    {title:"Heavy load flattens the peak",text:["Q measures load. The heavier the load, the lower and further right the gain peak."],
     set:{fn:0.7},predict:{q:"Raise Q from 0.4 to 1.2 (a heavy load). What happens to the peak gain?",opts:["It rises","It falls","No change"],ans:1,why:" With heavy load the peak shrinks and can fall below the gain you need. Designers pick L<sub>n</sub> and Q so there's enough peak gain at full load and minimum input."},reveal:{q:1.2}},
    {title:"Don't cross the peak",text:["Left of the gain peak, the tank looks capacitive: the current leads the voltage and the switches turn on with voltage across them."],
     set:{q:0.4},predict:{q:"Why must the controller stay to the right of the peak?",opts:["To keep zero-voltage switching","To keep the duty cycle at 50%","To lower the output voltage"],ans:0,why:" In the inductive region the current lags and discharges each switch before it turns on (ZVS). In the capacitive region that fails, losses jump and the control direction flips."},reveal:{fn:0.45}}
  ]
});

/* C1 PID control */
LABS.push({
  id:"pid", code:"C1", area:"C", topic:"Feedback", title:"PID Control: Holding the Output Steady",
  summary:"Proportional, integral and derivative actions each fix a different problem, and each brings its own side effect.",
  learn:"why P alone leaves an error, why I removes it but adds overshoot, how D adds damping, and when a loop goes unstable.",
  tags:"pid proportional integral derivative overshoot steady state error stability rise time settling",
  lede:"A converter's controller compares the output with a set-point and adjusts the duty cycle. Here the plant is three first-order lags, G(s) = 1/((s+1)(0.5s+1)(0.2s+1)), driven by a unit step.",
  params:[
    {id:"kp",label:"Proportional gain k<sub>p</sub>",min:0,max:16,step:0.1,val:4,dp:1},
    {id:"ki",label:"Integral gain k<sub>i</sub>",min:0,max:8,step:0.1,val:0,dp:1},
    {id:"kd",label:"Derivative gain k<sub>d</sub>",min:0,max:3,step:0.05,val:0,dp:2}
  ],
  compute(p){
    const dt=0.002,T=20,N=20; let x1=0,x2=0,x3=0,I=0,df=0,eP=1,ymax=0,unst=false; const pts=[];
    for(let k=0;k*dt<=T;k++){ const e=1-x3; df+=dt*N*((e-eP)/dt-df); eP=e; I+=e*dt;
      const u=p.kp*e+p.ki*I+p.kd*(k===0?0:df); x1+=dt*(u-x1); x2+=dt*(x1-x2)/0.5; x3+=dt*(x2-x3)/0.2;
      if(!isFinite(x3)||Math.abs(x3)>50){unst=true;break;} if(k%10===0) pts.push([k*dt,x3]); ymax=Math.max(ymax,x3); }
    const sw=(a,b)=>{ const w=pts.filter(q=>q[0]>=a&&q[0]<b).map(q=>q[1]); return w.length?Math.max(...w)-Math.min(...w):0; };
    if(!unst){ const s1=sw(T-6,T-3), s2=sw(T-3,T+1); if(s2>0.05 && s2>=s1*0.97) unst=true; }
    const yf=pts[pts.length-1][1], ref=p.ki>0?1:p.kp/(1+p.kp);
    const t10=(pts.find(q=>q[1]>=0.1*ref)||[NaN])[0], t90=(pts.find(q=>q[1]>=0.9*ref)||[NaN])[0];
    let ts=NaN; for(let i=pts.length-1;i>=0;i--){ if(Math.abs(pts[i][1]-ref)>0.02*Math.max(ref,0.01)){ ts=pts[i][0]; break; } }
    const os=ref>0?Math.max(0,(ymax-ref)/ref*100):0;
    return {
      kpis:[
        {l:"Overshoot",v:unst?"–":fmt(os,1)+" %",c:unst?"bad":os>20?"warn":"good",s:"peak above final value"},
        {l:"Rise time",v:unst?"–":fmt(t90-t10,2)+" s",s:"10% → 90%"},
        {l:"Settling time",v:unst?"–":ts>=T-0.3?"> 20 s":fmt(ts,2)+" s",s:"within 2%"},
        {l:"Steady-state error",v:unst?"unstable":fmt(Math.abs(1-yf)*100,1)+" %",c:unst?"bad":Math.abs(1-yf)>0.02?"warn":"good",s:p.ki>0?"integral action → 0":"P only: 1/(1 + k<sub>p</sub>)"}
      ],
      panels:[
        panel("Step response", chart({id:"s",h:300,x0:0,x1:T,y0:-0.2,y1:2,xt:[0,5,10,15,20],yt:[0,0.5,1,1.5,2],xl:"time (s)",yl:"output",
          series:[{pts:[[0,1],[T,1]],color:"var(--dim)",w:1.4,dash:"5 4"},{pts,color:unst?"var(--red)":"var(--aC)",w:2.8}]}),
          {legend:legend([["var(--dim)","set-point","dashed"],[unst?"var(--red)":"var(--aC)","output"]]),cap:unst?"The oscillation grows: the loop is unstable. For this plant, P control alone goes unstable above k<sub>p</sub> ≈ 12.6 (Routh test).":p.ki===0?`P only: the output settles at k<sub>p</sub>/(1 + k<sub>p</sub>) = ${fmt(p.kp/(1+p.kp),3)}, short of the set-point.`:"With integral action the output reaches the set-point exactly; watch overshoot and settling as you change the gains."})
      ]};
  },
  calc:[["P","u = k_p·e,  C(s) = k_p"],["I","u = k_i·∫e dt,  C(s) = k_i / s"],["D","u = k_d·de/dt,  C(s) = k_d·s (filtered, N = 20)"],["Steady-state error, P only","e_ss = 1 / (1 + k_p·G(0)),  G(0) = 1"],["Stability limit, P only","characteristic 0.1s³ + 0.8s² + 1.7s + 1 + k_p = 0 → k_p < 12.6"]],
  assume:"Plant G(s) = 1/((s+1)(0.5s+1)(0.2s+1)); simulated with 2 ms steps.",
  tour:[
    {title:"Proportional: close but not quite",text:["A P controller pushes in proportion to the error. If the error were zero, it would push nothing, so some error must remain."],
     predict:{q:"With k<sub>p</sub> = 4 and no integral action, where does the output settle?",opts:["Exactly at 1","At about 0.8","It never settles"],ans:1,why:" It settles at k<sub>p</sub>/(1 + k<sub>p</sub>) = 0.8: a 20% steady-state error."}},
    {title:"More gain: less error, more overshoot",text:["Raising k<sub>p</sub> shrinks the error but makes the loop more aggressive."],
     predict:{q:"Raise k<sub>p</sub> to 14. What happens?",opts:["Smaller error and faster","The oscillation grows: unstable","No change"],ans:1,why:" For this three-pole plant the limit is k<sub>p</sub> ≈ 12.6. Past it the phase lag reaches 180° at unity gain and the loop oscillates."},reveal:{kp:14}},
    {title:"Integral removes the error",text:["The integral keeps adding up the error, so it keeps pushing until the error is exactly zero."],
     set:{kp:4},predict:{q:"Add k<sub>i</sub> = 2. What happens to the steady-state error?",opts:["It goes to zero","It doubles","Nothing"],ans:0,why:" The integrator only stops changing when e = 0. The price is more overshoot: the integrator has to 'unwind' after the error changes sign."},reveal:{ki:2}},
    {title:"Derivative adds damping",text:["D reacts to how fast the error is changing, braking the output before it overshoots."],
     set:{kp:4,ki:2},predict:{q:"Add k<sub>d</sub> = 1. What happens to the overshoot?",opts:["It increases","It decreases","No change"],ans:1,why:" The derivative term opposes rapid change and adds damping, so the overshoot falls. It has no effect on the final value."},reveal:{kd:1}}
  ]
});
