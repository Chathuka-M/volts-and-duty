/* Volts & Duty — labs: switching basics (F) */
"use strict";
const LABS = [];

/* F1 Buck converter */
LABS.push({
  id:"buck", code:"F1", area:"F", topic:"DC-DC", title:"The Buck Converter: Duty Cycle Sets the Voltage",
  summary:"Chop a DC voltage with a switch, smooth it with an inductor and capacitor, and get a lower DC voltage out.",
  learn:"why Vout = D × Vin, what switching frequency really changes, and when the converter falls into DCM.",
  tags:"step-down ripple inductor capacitor ccm dcm",
  lede:"A buck converter turns a switch on for a fraction D of every period. The inductor and capacitor average those pulses, so the output sits at D × V<sub>in</sub>.",
  params:[
    {id:"vin",label:"Input voltage V<sub>in</sub>",min:5,max:100,step:1,val:48,unit:"V",dp:0},
    {id:"d",label:"Duty cycle D",min:0.05,max:0.95,step:0.01,val:0.5,dp:2},
    {id:"fs",label:"Switching frequency f<sub>s</sub>",min:10,max:300,step:5,val:50,unit:"kHz",dp:0},
    {id:"l",label:"Inductance L",min:10,max:500,step:5,val:100,unit:"µH",dp:0},
    {id:"c",label:"Output capacitance C",min:2,max:200,step:1,val:22,unit:"µF",dp:0},
    {id:"r",label:"Load resistance R",min:1,max:100,step:0.5,val:5,unit:"Ω",dp:1}
  ],
  compute(p){
    const fs=p.fs*1e3, L=p.l*1e-6, C=p.c*1e-6, V=p.d*p.vin, I=V/p.r, T=1/fs;
    const dI=(p.vin-V)*p.d/(L*fs), dV=dI/(8*C*fs), ccm=I>dI/2;
    const Lcrit=(1-p.d)*p.r/(2*fs);
    const imax=I+dI/2, imin=I-dI/2, N=3, pts=[], gate=[];
    for(let k=0;k<N;k++){ const t0=k*T*1e6, ton=p.d*T*1e6;
      gate.push([t0,0],[t0,1],[t0+ton,1],[t0+ton,0]);
      if(ccm) pts.push([t0,imin],[t0+ton,imax]);
      else { const ipk=(p.vin-V)*p.d*T/L; const tf=ipk*L/V*1e6; pts.push([t0,0],[t0+ton,ipk],[Math.min(t0+ton+tf,t0+T*1e6),0],[t0+T*1e6,0]); } }
    gate.push([N*T*1e6,0]); if(ccm) pts.push([N*T*1e6,imin]);
    const tx=ticks(0,N*T*1e6,3), ytop=niceMax(Math.max(ccm?imax:(p.vin-V)*p.d*T/L,0.5)*1.15);
    const Vreal = ccm ? V : null;
    const dl=[]; for(let d=0.02;d<=0.981;d+=0.02) dl.push([d,d*p.vin]);
    return {
      kpis:[
        {l:"Output voltage",v:fmt(V,1)+" V",s:ccm?"V = D × V<sub>in</sub>":"DCM: really higher than D × V<sub>in</sub>",c:ccm?"":"warn"},
        {l:"Load current",v:fmt(I,2)+" A",s:"I = V / R"},
        {l:"Inductor ripple",v:fmt(dI,2)+" A",s:"peak-to-peak, ΔI<sub>L</sub>"},
        {l:"Output ripple",v:fmt(dV*1000,0)+" mV",s:"peak-to-peak, ΔV"},
        {l:"Mode",v:ccm?"CCM":"DCM",c:ccm?"good":"warn",s:ccm?`current never reaches zero (L > ${fmt(Lcrit*1e6,0)} µH)`:`L below ${fmt(Lcrit*1e6,0)} µH for this load`}
      ],
      panels:[
        panel("Watch it switch", chart({id:"g",h:150,x0:0,x1:N*T*1e6,y0:-0.2,y1:1.3,xt:tx,yt:[0,1],xl:"time (µs)",yl:"gate",xfmt:v=>fmt(v,1),series:[{pts:gate,color:"var(--accent)",w:2.4}],label:"gate signal"})+
          chart({id:"i",x0:0,x1:N*T*1e6,y0:0,y1:ytop,xt:tx,yt:ticks(0,ytop,4),xl:"time (µs)",yl:"inductor current (A)",xfmt:v=>fmt(v,1),hlines:[{y:I,color:"var(--cyan)"}],series:[{pts,color:"var(--cyan)",w:2.6}],label:"inductor current"}),
          {legend:legend([["var(--accent)","switch on"],["var(--cyan)","inductor current"],["var(--cyan)","average = load current","dashed"]]),cap:"While the switch is on the inductor sees V<sub>in</sub> − V and its current ramps up; while off it sees −V and ramps down. The two slopes balance when V = D × V<sub>in</sub>."}),
        panel("Output voltage against duty cycle", chart({id:"d",x0:0,x1:1,y0:0,y1:niceMax(p.vin),xt:ticks(0,1,5),yt:ticks(0,niceMax(p.vin),4),xl:"duty cycle D",yl:"V_out (V)",series:[{pts:dl,color:"var(--aF)",w:2.6}],dots:[{x:p.d,y:V,color:"var(--aF)"}],vlines:[p.d]}),
          {cap:"A straight line: the buck converter's gain is just D. Frequency, L and C are not in it (as long as the converter stays in CCM)."})
      ]};
  },
  calc:[["Output voltage (CCM)","V = D · V_in"],["Inductor ripple","ΔI_L = (V_in − V) · D / (L · f_s)"],["Output ripple","ΔV = ΔI_L / (8 · C · f_s)"],["CCM boundary","L_crit = (1 − D) · R / (2 · f_s)"],["Volt-second balance","(V_in − V) · D·T = V · (1 − D)·T"]],
  assume:"Ideal switch and diode, no losses, small-ripple approximation. Ripples are peak-to-peak.",
  tour:[
    {title:"Pulses that average to DC",text:["The switch is on for a fraction D of each period and off for the rest. The inductor and capacitor average those pulses."],
     set:{d:0.25},predict:{q:"With V<sub>in</sub> = 48 V and D = 0.25, what is the output voltage?",opts:["12 V","24 V","36 V"],ans:0,why:" V = D × V<sub>in</sub> = 0.25 × 48 = 12 V. The output is just the average of the switched voltage."}},
    {title:"Frequency doesn't set the voltage",text:["Switching frequency is how often the switch turns on, not how long. Watch the output voltage tile as frequency changes."],
     set:{fs:50},predict:{q:"Double f<sub>s</sub> from 50 to 100 kHz. What happens to the output voltage?",opts:["It doubles","It stays the same","It halves"],ans:1,why:" D is unchanged, so V stays at 24 V. What changes is the ripple: it halves, because each ramp lasts half as long."},reveal:{fs:100}},
    {title:"Where the ripple is worst",text:["The ripple formula has a D(1 − D) shape hidden in it, because V = D × V<sub>in</sub>."],
     predict:{q:"Keeping V<sub>in</sub>, L and f<sub>s</sub> fixed, at which duty cycle is the inductor ripple largest?",opts:["D = 0.25","D = 0.5","D = 0.9"],ans:1,why:" ΔI<sub>L</sub> = V<sub>in</sub>·D(1 − D)/(L·f<sub>s</sub>) peaks at D = 0.5. Design the inductor for the worst case."},reveal:{d:0.5}},
    {title:"Light load and DCM",text:["At light load the average current is small. If the ripple is bigger than twice the average, the current would have to go negative, but the diode won't let it."],
     set:{r:5},predict:{q:"Raise the load resistance to 60 Ω (a light load). What happens?",opts:["Nothing: still V = D × V<sub>in</sub>","The current hits zero each cycle (DCM) and V = D × V<sub>in</sub> no longer holds","The switch overheats"],ans:1,why:" The inductor current falls to zero and stays there for part of the cycle: discontinuous conduction mode. The simple gain formula stops applying, and the controller has to correct the voltage."},reveal:{r:60}}
  ]
});

/* F2 Boost converter */
LABS.push({
  id:"boost", code:"F2", area:"F", topic:"DC-DC", title:"The Boost Converter: Stepping Voltage Up",
  summary:"Store energy in an inductor while the switch is on, then dump it on top of the input when it turns off.",
  learn:"why Vout = Vin / (1 − D), why the input current is larger than the output current, and why real boosts can't reach huge gains.",
  tags:"step-up gain input current inductor resistance",
  lede:"A boost converter shorts its inductor across the input to charge it, then releases that energy in series with the input. The output rises to V<sub>in</sub> / (1 − D).",
  params:[
    {id:"vin",label:"Input voltage V<sub>in</sub>",min:5,max:60,step:1,val:24,unit:"V",dp:0},
    {id:"d",label:"Duty cycle D",min:0.05,max:0.95,step:0.01,val:0.5,dp:2},
    {id:"r",label:"Load resistance R",min:5,max:200,step:1,val:50,unit:"Ω",dp:0},
    {id:"rl",label:"Inductor resistance R<sub>L</sub>",min:0,max:1000,step:10,val:150,unit:"mΩ",dp:0,help:"A real inductor's winding resistance. Set to 0 for the ideal case."},
    {id:"fs",label:"Switching frequency f<sub>s</sub>",min:10,max:300,step:5,val:100,unit:"kHz",dp:0},
    {id:"l",label:"Inductance L",min:10,max:500,step:5,val:100,unit:"µH",dp:0}
  ],
  compute(p){
    const rl=p.rl/1000, Mi=1/(1-p.d), Mr=Mi/(1+rl/(p.r*(1-p.d)**2)), V=Mr*p.vin, Io=V/p.r, Iin=Io/(1-p.d);
    const eff = (V*Io)/(p.vin*Iin)*100, dI=p.vin*p.d/(p.l*1e-6*p.fs*1e3);
    const ideal=[], real=[]; let peak=0, dpk=0;
    for(let d=0;d<=0.975;d+=0.005){ const m=1/(1-d), mr=m/(1+rl/(p.r*(1-d)**2)); ideal.push([d,m]); real.push([d,mr]); if(mr>peak){peak=mr;dpk=d;} }
    const ymax=12;
    return {
      kpis:[
        {l:"Output voltage",v:fmt(V,1)+" V",s:`ideal ${fmt(Mi*p.vin,1)} V = V<sub>in</sub>/(1 − D)`},
        {l:"Input current",v:fmt(Iin,2)+" A",s:"= average inductor current"},
        {l:"Output current",v:fmt(Io,2)+" A",s:"= (1 − D) × I<sub>in</sub>"},
        {l:"Efficiency",v:fmt(eff,1)+" %",c:eff>90?"good":eff>75?"warn":"bad",s:"loss only in R<sub>L</sub> here"},
        {l:"Inductor ripple",v:fmt(dI,2)+" A",s:"peak-to-peak"}
      ],
      panels:[
        panel("Gain against duty cycle", chart({id:"m",x0:0,x1:1,y0:0,y1:ymax,xt:ticks(0,1,5),yt:[0,2,4,6,8,10,12],xl:"duty cycle D",yl:"V_out / V_in",
          series:[{pts:ideal,color:"var(--dim)",w:1.8,dash:"5 4"},{pts:real,color:"var(--aF)",w:2.8}],dots:[{x:p.d,y:Mr,color:"var(--aF)"},...(rl>0?[{x:dpk,y:peak,color:"var(--amber)",r:4}]:[])],vlines:[p.d]}),
          {legend:legend([["var(--dim)","ideal 1/(1 − D)","dashed"],["var(--aF)","with inductor resistance"]]),cap:rl>0?`The ideal curve shoots to infinity as D → 1. With R<sub>L</sub> the real gain peaks at about ${fmt(peak,1)}× (D ≈ ${fmt(dpk,2)}) and then collapses: past that point more duty only adds loss.`:"With no losses the gain grows without limit as D → 1. Add some inductor resistance to see what really happens."}),
        panel("Currents in and out", chart({id:"c",h:200,x0:0,x1:3,y0:0,y1:niceMax(Iin+dI/2)*1.05,xt:[0,1,2,3],yt:ticks(0,niceMax(Iin+dI/2)*1.05,4),xl:"switching periods",yl:"current (A)",
          series:[{pts:[0,1,2].flatMap(k=>[[k,Iin-dI/2],[k+p.d,Iin+dI/2]]).concat([[3,Iin-dI/2]]),color:"var(--cyan)",w:2.4},{pts:[[0,Io],[3,Io]],color:"var(--amber)",w:2,dash:"6 4"}],hlines:[{y:Iin,color:"var(--cyan)"}]}),
          {legend:legend([["var(--cyan)","inductor = input current"],["var(--amber)","output (load) current","dashed"]]),cap:"Power in ≈ power out, so if the voltage goes up by 1/(1 − D) the current must come down by the same factor. The input side carries the big current."})
      ]};
  },
  calc:[["Ideal gain","V / V_in = 1 / (1 − D)"],["With inductor resistance","V / V_in = [1/(1 − D)] / [1 + R_L / (R·(1 − D)²)]"],["Input current","I_in = I_L = I_o / (1 − D)"],["Inductor ripple","ΔI_L = V_in · D / (L · f_s)"],["Efficiency","η = V·I_o / (V_in·I_in)"]],
  assume:"Ideal switch and diode; the only loss modelled is the inductor's resistance R_L. CCM assumed.",
  tour:[
    {title:"Charge, then release",text:["With the switch on, the inductor is connected straight across the input and its current builds up. When the switch opens, the inductor's voltage adds on top of V<sub>in</sub>."],
     set:{rl:0},predict:{q:"V<sub>in</sub> = 24 V and D = 0.5. What is the ideal output voltage?",opts:["12 V","24 V","48 V"],ans:2,why:" V = 24/(1 − 0.5) = 48 V. Half the time charging, half releasing, doubles the voltage."}},
    {title:"More current in than out",text:["Energy is conserved, so a higher output voltage has to be paid for with current on the input side."],
     set:{rl:0},predict:{q:"The load draws about 1 A at 48 V. Roughly how much current does the 24 V input supply?",opts:["0.5 A","1 A","2 A"],ans:2,why:" P = 48 W both sides, so I<sub>in</sub> ≈ 48/24 = 2 A. That's I<sub>o</sub>/(1 − D), and it all flows through the inductor and switch."}},
    {title:"Why real boosts stop at about 5×",text:["The ideal formula promises 10× at D = 0.9. Real inductors have resistance, and the inductor current I<sub>o</sub>/(1 − D) grows very fast near D = 1."],
     set:{rl:500,d:0.5},predict:{q:"With 500 mΩ in the inductor, push D from 0.5 to 0.95. What does the output do?",opts:["Climbs to about 10× V<sub>in</sub>","Climbs a bit, then the gain falls and efficiency collapses","Stays at 2×"],ans:1,why:" The real curve peaks and turns over. Here it peaks near 5× around D = 0.9, then falls: at D = 0.95 the I²R loss in the inductor eats the gain. That's why big step-ups use transformers (flyback, LLC) instead."},reveal:{d:0.95}}
  ]
});

/* F3 Losses & junction temperature */
LABS.push({
  id:"losses", code:"F3", area:"F", topic:"Devices", title:"Switch Losses and Junction Temperature",
  summary:"Every switch loses power when conducting and when switching. That heat has to get out through a thermal resistance chain.",
  learn:"conduction vs switching loss, why higher frequency costs heat, and how to size a heat sink for a safe junction temperature.",
  tags:"mosfet igbt rds on thermal resistance heat sink tj conduction switching",
  lede:"A real MOSFET loses I²·R<sub>ds(on)</sub> while on and a little energy at every turn-on and turn-off. The heat flows from the junction to the air through a chain of thermal resistances.",
  params:[
    {id:"i",label:"RMS current",min:1,max:60,step:1,val:20,unit:"A",dp:0},
    {id:"rds",label:"R<sub>ds(on)</sub>",min:2,max:100,step:1,val:25,unit:"mΩ",dp:0},
    {id:"e",label:"Switching energy E<sub>on</sub> + E<sub>off</sub>",min:20,max:1500,step:10,val:300,unit:"µJ",dp:0},
    {id:"fs",label:"Switching frequency f<sub>s</sub>",min:5,max:200,step:5,val:50,unit:"kHz",dp:0},
    {id:"ta",label:"Ambient temperature T<sub>a</sub>",min:0,max:70,step:1,val:40,unit:"°C",dp:0},
    {id:"rsa",label:"Heat sink Rθ<sub>sa</sub>",min:0.2,max:8,step:0.1,val:2,unit:"°C/W",dp:1}
  ],
  compute(p){
    const Rjc=0.5, Rcs=0.3, Tmax=150;
    const Pc=p.i*p.i*p.rds/1000, Ps=p.e*1e-6*p.fs*1e3, P=Pc+Ps;
    const Ts=p.ta+P*p.rsa, Tc=Ts+P*Rcs, Tj=Tc+P*Rjc, need=(Tmax-p.ta)/P-Rjc-Rcs;
    const fmax=200, lc=[],ls=[],lt=[]; for(let f=0;f<=fmax;f+=5){ lc.push([f,Pc]); ls.push([f,p.e*1e-3*f]); lt.push([f,Pc+p.e*1e-3*f]); }
    const ymax=niceMax(Pc+p.e*1e-3*fmax);
    const temps=[["Ambient",p.ta],["Sink",Ts],["Case",Tc],["Junction",Tj]];
    const tmaxPlot=niceMax(Math.max(Tj,Tmax)*1.08);
    return {
      kpis:[
        {l:"Conduction loss",v:fmt(Pc,1)+" W",s:"I² × R<sub>ds(on)</sub>"},
        {l:"Switching loss",v:fmt(Ps,1)+" W",s:"(E<sub>on</sub> + E<sub>off</sub>) × f<sub>s</sub>"},
        {l:"Total loss",v:fmt(P,1)+" W",s:""},
        {l:"Junction temperature",v:fmt(Tj,0)+" °C",c:Tj>Tmax?"bad":Tj>Tmax-25?"warn":"good",s:`limit ${Tmax} °C`},
        {l:"Largest heat sink Rθ<sub>sa</sub>",v:need>0?fmt(need,2)+" °C/W":"impossible",s:"for T<sub>j</sub> = 150 °C"}
      ],
      panels:[
        panel("Loss against switching frequency", chart({id:"l",x0:0,x1:fmax,y0:0,y1:ymax,xt:ticks(0,fmax,4),yt:ticks(0,ymax,4),xl:"switching frequency (kHz)",yl:"loss (W)",
          series:[{pts:lc,color:"var(--cyan)",dash:"6 4"},{pts:ls,color:"var(--amber)",dash:"2 4"},{pts:lt,color:"var(--fg)",w:2.6}],vlines:[p.fs],dots:[{x:p.fs,y:P}]}),
          {legend:legend([["var(--cyan)","conduction","dashed"],["var(--amber)","switching","dotted"],["var(--fg)","total"]]),cap:"Conduction loss doesn't care about frequency. Switching loss grows in a straight line with it. Higher f<sub>s</sub> shrinks L and C, but it heats the switch."}),
        panel("Temperature along the heat path", chart({id:"t",h:220,x0:-0.5,x1:3.5,y0:0,y1:tmaxPlot,xt:[],yt:ticks(0,tmaxPlot,4),yl:"temperature (°C)",
          bars:temps.map(([n,t],i)=>({x:i,y:t,color:i===3?(Tj>Tmax?"var(--red)":"var(--aF)"):"var(--surface3)",w:70})),hlines:[{y:Tmax,color:"var(--red)"}],
          labels:temps.map(([n,t],i)=>({x:i,y:Math.min(t,tmaxPlot*0.95)+tmaxPlot*0.02,t:`${n} ${fmt(t,0)}°`,a:"middle",color:"var(--muted)"}))}),
          {legend:legend([["var(--red)","T<sub>j,max</sub> = 150 °C","dashed"]]),cap:"Each thermal resistance adds a temperature step of P × Rθ. Rθ<sub>jc</sub> = 0.5 and Rθ<sub>cs</sub> = 0.3 °C/W are fixed here; the heat sink is the one you choose."})
      ]};
  },
  calc:[["Conduction loss","P_cond = I_rms² · R_ds(on)"],["Switching loss","P_sw = (E_on + E_off) · f_s"],["Junction temperature","T_j = T_a + P · (Rθ_jc + Rθ_cs + Rθ_sa)"],["Heat sink needed","Rθ_sa ≤ (T_j,max − T_a) / P − Rθ_jc − Rθ_cs"]],
  assume:"Steady state; R_ds(on) taken at the hot junction temperature; Rθ_jc = 0.5 °C/W, Rθ_cs = 0.3 °C/W.",
  tour:[
    {title:"Two kinds of loss",text:["Conduction loss is the I²R heat while the switch carries current. Switching loss is the energy burnt during each transition."],
     predict:{q:"Double the switching frequency from 50 to 100 kHz. What happens to the conduction loss?",opts:["It doubles","It stays the same","It halves"],ans:1,why:" Conduction loss depends on current and R<sub>ds(on)</sub> only. Switching loss is the one that doubles (15 W → 30 W)."},reveal:{fs:100}},
    {title:"Current counts twice",text:["Conduction loss goes with the square of the current."],
     predict:{q:"Double the current from 20 A to 40 A. Conduction loss goes from 10 W to…",opts:["20 W","40 W","80 W"],ans:1,why:" (2I)² = 4 I², so 10 W becomes 40 W. Paralleling two switches halves each one's current and cuts the conduction loss in half overall."},reveal:{i:40}},
    {title:"The heat sink sets the temperature",text:["Each part of the heat path adds a temperature step of P × Rθ. The heat sink is usually the biggest step."],
     predict:{q:"Total loss is 25 W. Swap the 2 °C/W heat sink for a 4 °C/W one. How much hotter is the junction?",opts:["25 °C","50 °C","100 °C"],ans:1,why:" ΔT = P × ΔRθ = 25 × 2 = 50 °C. The junction goes from 110 °C to 160 °C, over the 150 °C limit."},reveal:{rsa:4}}
  ]
});

/* F4 Buck-boost and flyback */
LABS.push({
  id:"flyback", code:"F4", area:"F", topic:"Isolated DC-DC", title:"Buck-Boost and Flyback: Up, Down and Isolated",
  summary:"Store energy in an inductor, then release it to the output: the output can be above or below the input, and a coupled inductor adds isolation.",
  learn:"the D/(1 − D) gain, how a turns ratio turns a buck-boost into a flyback, and why the switch sees more than the input voltage.",
  tags:"inverting buck-boost flyback transformer turns ratio isolation switch stress leakage",
  lede:"The buck-boost stores energy while the switch is on and delivers it while off, so its output can be smaller or larger than the input. Split the inductor into two coupled windings and you get the flyback, the workhorse of chargers and auxiliary supplies.",
  params:[
    {id:"d",label:"Duty cycle D",min:0.05,max:0.85,step:0.01,val:0.4,dp:2},
    {id:"vin",label:"Input voltage V<sub>in</sub>",min:12,max:400,step:2,val:300,unit:"V",dp:0},
    {id:"n",label:"Turns ratio N<sub>p</sub>/N<sub>s</sub>",min:1,max:30,step:0.5,val:15,dp:1},
    {id:"vd",label:"Diode drop V<sub>D</sub>",min:0,max:2,step:0.1,val:1,unit:"V",dp:1},
    {id:"lk",label:"Leakage spike (% of V<sub>in</sub>)",min:0,max:60,step:5,val:35,unit:"%",dp:0}
  ],
  compute(p){
    const M=p.d/(1-p.d), vbb=M*p.vin, vfb=p.vin*M/p.n - 0*p.vd, vr=p.n*(vfb+p.vd), vds=p.vin+vr+p.lk/100*p.vin;
    const pts=[]; for(let d=0.02;d<=0.9;d+=0.01) pts.push([d,d/(1-d)]);
    const rating=[600,650,800,900,1200,1700].find(r=>r>=vds)||">1700";
    return {
      kpis:[
        {l:"Buck-boost output",v:"−"+fmt(vbb,1)+" V",s:"V = −D/(1 − D) × V<sub>in</sub> (inverted)"},
        {l:"Gain |M|",v:fmt(M,2)+"×",s:p.d<0.495?"step-down":p.d>0.505?"step-up":"equal to input"},
        {l:"Flyback output",v:fmt(vfb,1)+" V",s:"(N<sub>s</sub>/N<sub>p</sub>) × D/(1 − D) × V<sub>in</sub>"},
        {l:"Reflected voltage",v:fmt(vr,0)+" V",s:"N<sub>p</sub>/N<sub>s</sub> × (V<sub>o</sub> + V<sub>D</sub>)"},
        {l:"Switch stress",v:fmt(vds,0)+" V",c:vds>800?"warn":"",s:`pick a ${rating} V MOSFET`}
      ],
      panels:[
        panel("Gain against duty cycle", chart({id:"g",x0:0,x1:0.9,y0:0,y1:6,xt:[0,0.2,0.4,0.6,0.8],yt:[0,1,2,3,4,5,6],xl:"duty cycle D",yl:"|V_out / V_in|",
          series:[{pts,color:"var(--aF)",w:2.8}],hlines:[{y:1}],vlines:[{x:0.5},{x:p.d,color:"var(--aF)"}],dots:[{x:p.d,y:Math.min(M,6),color:"var(--aF)"}],bands:[{x0:0,x1:0.5,color:"var(--cyan)",op:.06},{x0:0.5,x1:0.9,color:"var(--amber)",op:.06}],
          labels:[{x:0.05,y:5.4,t:"step-down",color:"var(--cyan)"},{x:0.55,y:5.4,t:"step-up",color:"var(--amber)"}]}),{cap:"Below D = 0.5 the output is smaller than the input; above it, larger. The flyback divides this curve by the turns ratio."}),
        panel("What the switch has to block", chart({id:"s",h:200,x0:-0.5,x1:3.5,y0:0,y1:niceMax(vds*1.1),xt:[],yt:ticks(0,niceMax(vds*1.1),4),yl:"volts",
          bars:[{x:0,y:p.vin,color:"var(--surface3)",w:80},{x:1,y:vr,color:"var(--cyan)",w:80},{x:2,y:p.lk/100*p.vin,color:"var(--amber)",w:80},{x:3,y:vds,color:"var(--aF)",w:80}],
          labels:[["Input",p.vin],["Reflected",vr],["Leakage spike",p.lk/100*p.vin],["Total",vds]].map(([t,v],i)=>({x:i,y:v+niceMax(vds*1.1)*0.03,t:`${t} ${fmt(v,0)} V`,a:"middle",color:"var(--muted)"}))}),
          {cap:"When the switch turns off it holds off the input, plus the output reflected back through the transformer, plus a spike from the transformer's leakage inductance. A clamp (snubber) keeps that spike in check."})
      ]};
  },
  calc:[["Buck-boost gain (CCM)","V_o / V_in = −D / (1 − D)"],["Flyback gain (CCM)","V_o / V_in = (N_s/N_p) · D / (1 − D)"],["Reflected voltage","V_R = (N_p/N_s) · (V_o + V_D)"],["Switch stress","V_DS,max = V_in,max + V_R + V_leak"]],
  assume:"Continuous conduction; ideal transformer apart from the leakage spike, given here as a share of the input voltage. The flyback output ignores the diode drop.",
  tour:[
    {title:"Up or down from one circuit",text:["The buck-boost's gain is D/(1 − D). At D = 0.5 it's exactly 1."],
     predict:{q:"Which duty cycle makes the buck-boost output twice the input?",opts:["D = 0.33","D = 0.5","D = 0.67"],ans:2,why:" 0.67/(1 − 0.67) ≈ 2. Below 0.5 the output is smaller than the input; above it, bigger. (Its output is also inverted.)"},reveal:{d:0.67}},
    {title:"A transformer adds isolation and range",text:["The flyback replaces the inductor with two coupled windings. The turns ratio scales the gain, so a 300 V input can make 12 V at a sensible duty cycle."],
     set:{vin:300,n:15},predict:{q:"300 V in, N<sub>p</sub>/N<sub>s</sub> = 15. Roughly what duty cycle gives 12 V out?",opts:["About 0.04","About 0.4","About 0.9"],ans:1,why:" (1/15) × D/(1 − D) × 300 = 12 → D/(1 − D) = 0.6 → D ≈ 0.375. Without the transformer you'd need D ≈ 0.04, which is too short to control well."},reveal:{d:0.38}},
    {title:"The switch sees more than the input",text:["When the switch opens, the secondary's voltage is reflected back onto the primary, and the leakage inductance adds a spike."],
     set:{vin:450,n:15,d:0.286},predict:{q:"V<sub>in,max</sub> = 450 V, reflected voltage ≈ 195 V, leakage spike 35% of 450 V. Which MOSFET rating is the cheapest safe choice?",opts:["600 V","900 V","1200 V"],ans:1,why:" 450 + 195 + 158 ≈ 803 V. 800 V is too tight, so 900 V is the cheapest standard rating with margin."}}
  ]
});
