// Violet foley. Render short grains into stereo once, so even the avalanche
// of windows needs just one Web Audio source, locked to the scene clock.
const rate=24000, tau=Math.PI*2;
const durations={
  servo:6.45,infect:5.48,tear:1.99,lunge:1.16,keys:.72,cipher:2.2,prism:2.48,fire:8.5,step:.34,board:.41,
  mount:1.44,hoof:.31,dismount:1.4,throw:.85,depth:3.9,jump:3.1,key:2,talk:.23,
  dissolve:3.05,shock:2.42,spider:15.66
};
const {sin,cos,sqrt,exp,round,min,max,pow}=Math;

function* render(cue,variant){
  const length=round(rate*durations[cue]);
  const events=[],left=new Float32Array(length),right=new Float32Array(length);
  let seed=870307+74173*variant;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const spread=()=>rand()*1.8-.9;

  // Sweep a resonant noise band (q > 0) or a sinusoid (q = 0). Recompute
  // the filter coefficients every 32 samples while the pitch changes.
  function* grain(at,seconds,from,to,volume,pan,attack,decay,q=0){
    const start=round(at*rate),n=min(length-start,round(seconds*rate));
    if(n<=0)return;
    const rise=max(1,round(attack*rate)),fall=max(1,n-rise);
    const slope=pow(to/from,1/n),loss=exp(-decay/fall);
    const L=volume*sqrt(.5-pan*.48),R=volume*sqrt(.5+pan*.48);
    let phase=0,step=tau*from/rate,tail=1;
    let a=0,b=0,k=0,u=0,v=0,y=0,z=0;
    function mix(first,last){
      for(let i=first;i<last;i++){
        if(q){
          if((i&31)===0){
            const alpha=sin(step)/(2*q);
            a=alpha/(1+alpha);b=2*cos(step)/(1+alpha);k=1/sqrt(a);
          }
          const x=rand()*2-1;
          const sample=a*(x-v)+b*y+(2*a-1)*z;
          v=u;u=x;z=y;y=sample;
        }else{
          phase+=step;
          if(phase>tau)phase-=tau;
        }
        step*=slope;
        const env=i<rise?i/rise:tail*(n-i)/fall;
        if(i>=rise)tail*=loss;
        const value=env*(q?k*y:sin(phase));
        left[start+i]+=value*L;
        right[start+i]+=value*R;
      }
    }
    for(let first=0;first<n;first+=4096){
      if(first)yield;
      mix(first,min(n,first+4096));
    }
  }
  const hiss=(t,d,a,b,g,p=0,r=.004,s=3,q=.79)=>events.push([t,d,a,b,g,p,r,s,q]);
  const tone=(t,d,a,b,g,p=0,r=.004,s=3)=>events.push([t,d,a,b,g,p,r,s]);
  function glass(t,f,g,pan,d){
    tone(t,d,f,f*.998,g,pan,.005,3);
    tone(t,d*.44,f*2.028,f*2.011,g*.24,pan,.002,4);
    tone(t+.035,d*.85,f*.993,f,g*.26,-pan,.014,3);
  }
  function impact(t,g){
    tone(t,.74,126,31,.81*g,0,.011,3.4);
    tone(t+.033,1.1,63,39,.48*g,.05,.043,2.9);
    hiss(t,.22,2900,365,.56*g,.12,.003,4.4);
    hiss(t,.78,720,96,.68*g,-.17,.009,4);
    hiss(t+.127,.75,286,50,.29*g,.42,.048,2.9);
  }
  function chime(t,f,g,p){
    glass(t,f,g,p,.22);
    tone(t+.083,.23,f*.749,f*.737,g,p,.009,3);
    tone(t+.086,.18,f*.375,f*.365,g*.74,-p,.005,2);
  }
  function pixels(t,pan){
    for(let j=0;j<19;j++){
      const u=rand();
      const pitch=415*pow(2,rand()*2.55);
      tone(t+u*.34,.025+.092*rand(),pitch,pitch*(.55+rand()),.078*(1-u*.7),
        .63*pan+spread()*.37,.001,4);
    }
  }
  function gravel(t,p,g){
    // Heel, grit rolling under the foot, then the sole twisting off.
    const pitch=.87+.24*rand();
    tone(t,.167,128*pitch,53,.34*g,p,.007,3);
    hiss(t,.16,451*pitch,118,.29*g,p,.009,2);
    for(let i=0;i<17;i++){
      const d=rand();
      hiss(t+.013+.093*d*d,.031+rand()*.046,890+3100*rand(),511,
        (.03+.094*rand())*g*(1-.61*d),p+spread()*.13,.001,3.6);
    }
    hiss(t+.09,.173,420,1268,.114*g,p,.046,2.5);
  }
  function metal(t,p,g){
    for(const [n,v] of [[242,1],[631,.63],[993,.47],[1720,.3],[2862,.16]]){
      tone(t,.243+rand()*.18,n,n*.995,v*.166*g,p,.002,4.2);
    }
    hiss(t,.127,2900,430,.25*g,p,.001,3);
  }
  function arc(t,d,p,g){
    tone(t,d,98,113,.128*g,p,.01,.84);
    hiss(t,d,520,1710,.137*g,p,.023,1.1,1.8);
    for(let i=0;i<d*95;i++){
      const a=t+(i+.41*rand())/95,u=(a-t)/d;
      const f=850+rand()*3114,m=g*(.4+.6*rand())*(1-u*.73);
      hiss(a,.007+.021*rand(),f,f*.44,.218*m,p,.001,4.2);
      if(i%6===0)tone(a,.035,f,f*.21,.122*m,p,.001,4);
    }
  }
  // The throat is a separate source from the Foley. A glottal cycle
  // with alternating pulse widths drives three moving formants. Tiny
  // changes in pressure and pitch break up the periodic vocal buzz.
  function* throat(at,points,level,pan,crush=0){
    const base=round(at*rate),end=min(length-base,round(points.at(-1)[0]*rate));
    const bands=[[255,558,134,1],[836,506,157,.71],[2010,675,353,.44]]
      .map(([hz,range,width,gain])=>({hz,range,r:exp(-Math.PI*width/rate),gain,a:0,b:0,y:0,z:0}));
    let segment=1,phase=.8,rough=1,cycle=0,pressure=1,previous=0,held=0;
    for(let i=0;i<end;i++){
      if(i&&!(i&1023))yield;
      const t=i/rate;
      while(t>points[segment][0])segment++;
      // Time, pitch, jaw opening, air pressure.
      const a=points[segment-1],b=points[segment],v=(t-a[0])/(b[0]-a[0]);
      const pitch=(a[1]+(b[1]-a[1])*v)*(1+.045*sin(t*67)+.03*sin(t*129));
      const jaw=a[2]+(b[2]-a[2])*v,volume=a[3]+(b[3]-a[3])*v;
      phase+=pitch*rough/rate;
      if(phase>=1){
        phase--;rough=1+.14*spread();
        pressure=(.92+spread()*.17)*(++cycle%2?1:.53+.17*sin(37*t));
      }
      const open=phase<.43?phase/.43:phase<.59?(.59-phase)/.16:0;
      const air=pressure*open*open;
      const excitation=(air-previous)*15+spread()*(.13+.48*air);
      previous=air;
      let y=0;
      for(const band of bands){
        if(!(i&31)){
          const f=tau*(band.hz+band.range*jaw)/rate;
          band.a=2*band.r*cos(f);
          band.b=sin(f)*(1-band.r)*band.gain;
        }
        const sample=band.b*excitation+band.a*band.y-band.r*band.r*band.z;
        band.z=band.y;band.y=sample;
        y+=sample;
      }
      // A damaged speaker holds short blocks on the voxel scare.
      if(crush){
        if(i%crush===0)held=round(y*34)/34;
        y=.6*held+.4*y;
      }
      const sample=y*level*volume*(.84+.16*sin(171*t));
      left[base+i]+=sample*(.72-.28*pan);
      right[base+i]+=sample*(.72+.28*pan);
    }
  }
  switch(cue){
    case 'servo': {
      // These marks are on the wallpaper film's clock. Leave the main
      // impact to its soundtrack. Only the mechanism is close to the glass.
      const start=3.10;
      function latch(t,g,p){
        tone(t,.069,401,147,.14*g,p,.001,4);
        hiss(t,.048,1720,582,.147*g,p,.001,3.8,1.35);
        tone(t+.004,.089,899,875,.051*g,p,.001,4);
        hiss(t+.013,.034,3110,928,.083*g,-p,.001,4.7);
      }
      // The short travel of the shutter and the slower turn of the head
      // share a motor. A slipping gear interrupts the last two turns.
      for(const [mark,d,f,p,g] of [
        [3.48,.21,166,.48,1.05],[4.46,.136,219,.33,1.16],
        [6.41,.273,148,-.28,1.42],[6.89,.178,186,.14,1.68]
      ]){
        const t=mark-start;
        latch(t-.031,.56*g,p);
        hiss(t-.055,d,276,775,.063*g,p,.051,1.2,3.7);
        const n=round(d*rate),first=round((t-.066)*rate);
        let phase=0;
        for(let i=0;i<n;i++){
          if(i&&!(i&2047))yield;
          const u=i/n,notch=mark>6?exp(-((u-.59)**2)/.0019):0;
          const speed=(.48+.65*sin(.5*tau*u)-.24*u)*(1-.32*notch);
          phase+=tau*f/rate*speed*(1+.022*sin(phase*.34)+.009*spread());
          const env=min(1,8*u,5*(1-u))*(1-.63*notch)*g;
          const motor=.071*sin(phase)+.04*sin(phase*2)+.023*sin(phase*4.04);
          const gear=.026*sin(phase*6.09+.37*sin(phase))*(.64+.36*cos(phase*.61));
          const sample=env*(motor+gear);
          left[first+i]+=sample*(.69-p*.37);
          right[first+i]+=sample*(.69+p*.37);
        }
        latch(t,g,p);
        latch(t+d-.07,.82*g,p*.72);
        tone(t+d-.065,.21,172,78,.092*g,p,.005,3.7);
      }
      // Faint arcing along exposed contacts. Tiny metallic ticks trail the
      // main discharge, with different energy and direction at each break.
      for(const [mark,d,p,g] of [
        [3.50,.124,.57,.79],[4.45,.096,.31,.84],[5.34,.174,-.34,.73],
        [5.76,.085,.38,1.36],[6.42,.141,-.41,1.18],[6.84,.093,.13,1.31],
        [7.30,.119,-.24,1.23],[7.84,.188,.31,1.66]
      ]){
        const t=mark-start;
        arc(t,d,p,g);
        for(let i=0;i<4;i++){
          const a=t+d*(i*.29+.08*rand()),w=g*(1-.17*i),f=990+rand()*739;
          hiss(a,.015,2311+rand()*605,543,.149*w,p,.0006,4.3);
          tone(a+.002,.058,f,f*.965,.064*w,p+.19*spread(),.001,4.5);
        }
      }
      // Air leaks through a failing valve. Pressure builds while the
      // gaps between the little catches in the rubber diaphragm lengthen.
      const air=7.17-start;
      hiss(air,.46,254,589,.286,-.17,.302,.63,1.7);
      hiss(air+.023,.41,755,1211,.201,.26,.282,.6,1.9);
      hiss(air+.04,.405,1970,865,.108,-.22,.262,.44,.72);
      for(let j=0;j<13;j++){
        const u=j/13,t=air+.407*(.56*u+.44*u*u);
        hiss(t,.045+.023*u,418+81*rand(),172,.088+.123*u,spread()*.3,.006,2.4,2.3);
        tone(t,.036,171-59*u,103-39*u,.061+.046*u,.06,.008,2.9);
      }
      latch(7.617-start,1.3,-.16);
      // Broken jaw. The second row travels a little farther before seating.
      hiss(7.77-start,.202,176,763,.296,-.15,.161,.24,1.39);
      for(const [mark,g,p] of [[7.77,1.13,-.31],[7.918,1.41,.19],[7.973,2.05,-.14],
        [8.013,1.23,.31],[8.156,1.12,.17],[8.229,.51,-.27],[8.362,.76,-.09],[8.424,1.09,.22]]){
        const t=mark-start;
        latch(t,g,p);
        metal(t+.006,p,.62*g);
        tone(t,.137,157,63,.194*g,p,.002,3.6);
        hiss(t+.008,.12,585,202,.109*g,p,.006,3);
      }
      const off=8.44-start;
      glass(off,1352,.065,-.25,.331);
      glass(off+.019,1862,.034,.46,.188);
      hiss(off,.093,2785,690,.141,.07,.001,3.2);
      tone(off+.023,.703,293,46,.094,-.16,.025,1.82);
      tone(off+.04,.543,584,81,.034,.21,.03,2.2);
      hiss(off+.012,.862,526,89,.094,-.07,.037,2.6,2.4);
      latch(off+.352,.44,.22);latch(off+.39,.25,-.17);
      break;
    }
    case 'keys':
      // The soft double clink of a ring of keys.
      for(const [t,f,p,g] of [[0,1344,-.17,.085],[.06,1801,.16,.065],[.081,916,-.21,.059]]){
        glass(t,f,g,p,.47);
        hiss(t,.033,2880,810,g*1.1,p,.001,4);
      }
      tone(.038,.46,293.66,293.63,.042,0,.03,2);
      break;
    case 'infect': {
      // Begins 1.6s into the peel. In the first half, movement behind
      // the glass is more audible than the muffled alert windows.
      hiss(.08,4.96,128,280,.092,.29,3.8,.22,2);
      tone(.91,4.24,49,82,.088,-.21,3.12,.15);
      tone(1.47,3.77,73,78,.065,.31,2.95,.15);
      for(const [i,t] of [1.90,2.81,3.52,4.12,4.61,4.93,5.13].entries()){
        const p=(i%2?-.67:.65)*(1-i*.116);
        const f=584-i*18+(i%3)*15,g=.082+.006*i;
        // The two-note alert sinks in pitch as its copies crowd the centre.
        for(const [lag,w] of [[0,1],[.069,.34]]){
          tone(t+lag,.139,f,f*.996,g*w,lag?-p:p,.008,.78);
          tone(t+.102+lag,.18,f*.742,f*.72,g*w*.72,p,.007,.93);
          tone(t+.1+lag,.216,f*.37,f*.31,g*w*.59,-p,.009,1.71);
        }
        hiss(t,.078,1520,590,.047,p,.001,3);
      }
      for(let i=0;i<29;i++){
        const d=rand(),t=.37+4.94*sqrt(d),p=spread();
        hiss(t,.044+rand()*.05,590+rand()*769,272,.07,p,.003,2.4);
        tone(t,.042,426+rand()*214,152,.052,p);
      }
      hiss(5.28,.162,164,470,.13,-.05,.14,.12);
      break;
    }
    case 'tear': {
      hiss(0,1.5,280,910,.17,.43,.33,0);
      tone(.03,1.66,80,43,.17,.13,.28,1);
      // Paper catches on the edge three times before the last seam gives.
      for(const [t,d,strength] of [[.035,.34,.6],[.5,.51,.76],[1.13,.5,1]]){
        hiss(t,d,650,170,.3*strength,.7-t,.033,.45);
        for(let j=0;j<55;j++){
          const u=rand(),pan=.83-(t+u*d);
          const at=t+d*(.22*u+.78*u*u);
          hiss(at,.014+rand()*.046,980+rand()*3100,435,.25*strength*rand(),pan,.001,3);
          if(j%7===0)tone(at,.07,190+rand()*350,91,.1*strength,pan,.002,5);
        }
      }
      hiss(1.54,.26,2750,89,.55,-.6);
      tone(1.56,.26,173,38,.52,-.32);
      // Dry, brittle friction just inside the first blackout, then silence.
      for(let i=0;i<13;i++){
        const u=i/12,at=1.75+.17*u*u;
        hiss(at,.043,1440+rand()*1800,410,(1-u*.52)*.139,-.44+.66*u,.001,4);
        tone(at,.036,685-301*u,182,.068,.25,.001,4);
      }
      break;
    }
    case 'lunge': {
      // A short inrush after the silence, impact at 7.97s, then a second
      // open-jaw syllable. Ringing stops when the picture cuts at 8.78s.
      hiss(0,.248,121,1720,.315,-.34,.235,.1,1.31);
      tone(.01,.241,42,110,.25,.21,.217,.22);
      impact(.25,.87);
      for(const [t,p,g] of [[.25,-.58,1],[.277,.62,.7],[.296,-.17,.48],[.468,.04,.89],[.49,.29,.45]]){
        tone(t,.093,248,81,.37*g,p,.002,3);
        tone(t,.041,913,397,.115*g,p,.001,4);
        hiss(t,.061,2950,430,.385*g,p,.001,3.8);
      }
      for(const p of [-.6,.6]){
        glass(.26+.016*p,1025+49*p,.084,p,.49);
        glass(.275,1933+20*p,.049,p,.29);
        hiss(.298,.237,1570,386,.127,p,.003,2.7,1.9);
      }
      for(let i=0;i<15;i++){
        const p=spread(),t=.279+.49*rand()**2;
        hiss(t,.032,2910+696*rand(),1136,.118,p,.001,3.9);
        tone(t,.046,1171+rand()*510,567,.053,p,.001,3.7);
      }
      yield* throat(.181,[
        [0,87,.09,0],[.072,151,.91,.46],[.11,222,1,.95],[.198,167,.81,.71],
        [.26,75,.22,.35],[.285,64,.08,0],[.332,71,.12,0],[.406,117,.43,.57],
        [.503,153,.82,.8],[.637,246,1,1],[.691,222,.78,.72],
        [.788,277,1,.98],[.864,244,.91,.96],[.879,219,.91,0]
      ],3.75,.12);
      hiss(.245,.224,801,165,.214,.38,.015,.074,2.1);
      hiss(.531,.527,836,1448,.185,-.33,.285,.13,1.76);
      tone(.531,.533,55,137,.242,0,.448,.13);
      hiss(.684,.381,181,1376,.179,-.07,.343,.1);
      break;
    }
    case 'cipher': {
      // Last heartbeat, violet clockwork, then the vault tumblers release.
      tone(.198,.357,121,48,.362,0,.01,2.68);
      tone(.343,.251,109,66,.228,.18,.006,3);
      pixels(.383,-.31);
      tone(.344,1.78,73,73.42,.162,0,.39,.33);
      tone(.54,1.66,219,220,.093,-.39,.94,.18);
      tone(.77,1.41,331,329.63,.068,.47,.94,.18);
      for(let i=0;i<6;i++){
        const u=i/5,t=.667+.374*(1-(1-u)**1.39);
        const pan=(i%2?1:-1)*(.73-.58*u);
        tone(t,.102,417-i*21,194,.13,pan,.001,3);
        hiss(t,.062,2210,1073,.142,pan,.001,4);
        glass(t+.017,i%2?739.99:493.88,.04+.024*u,pan,.36);
      }
      metal(1.091,-.36,.71);metal(1.151,.18,.88);
      tone(1.158,.76,112,41,.37,.09,.013,2.7);
      hiss(1.16,.94,848,156,.21,.21,.062,1.2);
      for(const p of [-.78,.78])hiss(1.24,.96,283,1750,.079,p,.89,.06,2.8);
      const notes=[293.66,440,493.88,587.33,659.26,880,987.77,1174.66];
      for(let i=0;i<16;i++){
        const u=i/16,t=1.19+.978*(1-(1-u)**1.41);
        const f=notes[(i%4)+(i>>2)];
        glass(t,f,.044+.021*u,sin(i*1.217)*.74,.61);
      }
      break;
    }
    case 'prism': {
      // A small metal latch, then a D add9 that decays into a high shimmer.
      metal(0,-.12,.41);
      tone(.008,.44,140,66,.22,0,.012,2);
      tone(.013,2.29,146.83,146.83,.148,0,.034,1.49);
      tone(.056,2.15,220.38,219.88,.077,.32,.147,1.1);
      for(const [t,n,p] of [[.008,369.99,.23],[.034,587.33,-.36],[.12,880,.42],
        [.242,1318.51,.19],[.397,1174.66,-.28],[.711,739.99,-.48],[.878,880,.32]]){
        glass(t,n,.117,p,2.42-t);
        glass(t+.194,n,.034,-p,1.52-t*.5);
      }
      for(const p of [-.64,.64])hiss(.021,1.36,3720,1360,.038,p,.132,1.74,2.6);
      break;
    }
    case 'fire': {
      // The deflection coil drops out, then a static discharge across the tube.
      tone(0,.64,1134,118,.072,-.1,.04,1.6);
      tone(.09,.5,331,66,.2);
      hiss(.33,.19,3410,495,.26);
      tone(.67,1.21,51,128,.21,0,.88,0);
      tone(.79,1.07,100,544,.073,.13,.74,.23);
      for(let i=0;i<32;i++){
        const d=rand();
        hiss(1.83-d*d*1.07,.025+rand()*.075,3290,479,.19*(1-.72*d),spread()*.33,.001,3);
      }
      glass(1.048,2050,.094,-.32,.24);
      for(const [t,d,p,g] of [[1.31,.54,-.68,1.11],[1.54,.33,.63,1.36],
        [1.73,.15,.26,.91],[2.15,.79,.65,1.46],[2.43,.42,-.52,1.21]])arc(t,d,p,g);
      impact(1.9,1);
      for(let i=0;i<49;i++){
        const u=rand(),f=1370+rand()*2530;
        glass(1.95+u*u*.99,f,.071*(1-.55*u),spread(),.12+rand()*.32);
      }
      // Separate gusts at different depths keep the flame bed moving.
      impact(3.1,.61);
      // A second, brighter fracture as the traveller clears the window.
      hiss(3.45,.35,3860,740,.51,.24,.002,4.4);
      tone(3.458,.29,220,74,.48,.14);
      for(let i=0;i<42;i++){
        const u=rand();
        glass(3.455+.76*u*u,1260+rand()*2560,.117*(1-u*.52),spread()*.77+.15,.336-.17*u);
      }
      hiss(3.5,.91,320,1390,.19,.55,.31,1.15);
      gravel(4.48,.27,1.65);
      tone(4.48,.43,118,46,.5,.11,.009,2.3);
      // Footfalls settle into the same cadence as the controllable walk.
      for(let i=0;i<10;i++){
        const pan=.34-i*.034+(i%2?.09:-.09);
        gravel(5.18+i*.32,pan,.94-.017*i);
      }
      for(const p of [-.78,.78]){
        hiss(2.98,5.5,126,201,.21,p,.68,.04,.64);
        hiss(3.06,5.35,1420,730,.077,p,.36,0,.46);
      }
      for(let j=0;j<19;j++){
        const t=2.91+4.48*rand(),fade=min(1,max(0,(t-4)/3.35));
        const g=(.17+.07*rand())*(1-fade*.48);
        hiss(t,1.1,96+rand()*110,431,g,spread()*(1-.63*fade)-.56*fade,.42,1,.53);
      }
      for(let j=0;j<193;j++){
        const t=3.17+rand()*5.14,pan=spread(),g=(.03+.19*rand())*min(1,8.43-t);
        hiss(t,.02+.09*rand(),490+4100*rand(),525,g,pan,.001,4);
        if(j%4===0)tone(t,.08,360+190*rand(),91,g*.64,pan,.001,5);
      }
      for(const t of [4.72,6.95]){
        hiss(t,.27,1230,141,.46,-.4);
        tone(t,.52,117,58,.37,-.29);
      }
      break;
    }
    case 'step':
      gravel(0,variant%2?.187:-.187,.74);
      break;
    case 'board': {
      const p=variant%2?.221:-.221,k=.87+.21*rand();
      tone(0,.22,134*k,96*k,.36,p,.003,3);
      tone(.002,.138,394*k,308*k,.178,p);
      tone(.003,.08,815*k,720*k,.078,p);
      hiss(.002,.112,950,409,.22,p,.003,4);
      // Bridge beams flex after the board itself has stopped ringing.
      hiss(.055,.34,144,88,.146,-p,.041,1.68,2);
      if(variant===1||variant===2){
        tone(.082,.184,444*k,233*k,.053,p,.044,1.44);
        tone(.127,.165,922*k,501*k,.027,p,.033,1.72);
      }
      break;
    }
    case 'mount': {
      hiss(0,.48,420,1310,.15,-.25,.08,1);
      tone(.035,.19,186,96,.28,-.3);
      glass(.094,1137,.08,-.36,.27);
      // A voiced flutter and an independent whistle fall together into a snort.
      let a=0,b=0;
      for(let i=0;i<rate*1.17;i++){
        if((i&2047)===0)yield;
        const t=i/rate,v=sin(tau*(5.1*t+2.12*t*t));
        const glide=min(t/.17,1)*.46+min(1,.47+(1-t)*.42);
        a+=tau*(295*glide-146*t)*(1+.097*v+.007*spread())/rate;
        b+=tau*(858*glide-385*t)*(1+.047*v)/rate;
        const form=sin(a)+.71*sin(a*2)+.4*sin(a*3)+.21*sin(a*4);
        const env=min(t*9,1)*min(1,(1.17-t)*2.2)*(.69+.31*v);
        const value=env*(form*.078+sin(b)*.071);
        const k=round(.104*rate)+i;
        left[k]+=value*.58;right[k]+=value*.81;
      }
      hiss(.13,1.18,1200,680,.084,.29,.17,.47,2);
      for(let i=0;i<8;i++)hiss(1.01+.04*i,.14,602,274,.12,.21,.011,1.6);
      break;
    }
    case 'hoof': {
      const p=(variant&1) ? .29 : -.29,ratio=.88+.24*rand();
      for(const [t,g,hz] of [[0,1,144],[.063+.021*rand(),.61,194]]){
        tone(t,.19,hz*ratio,63,.37*g,p);
        tone(t,.098,427*ratio,224,.13*g,p,.002,5);
        hiss(t,.061,1480,530,.35*g,p,.001,3.4);
        hiss(t+.012,.175,258,112,.23*g,-p,.011,2);
      }
      hiss(.14,.17,680,260,.088,-p,.026);
      break;
    }
    case 'dismount':
      // Stirrup, sliding leather, the two boots hitting separate patches.
      hiss(.028,.49,1180,281,.14,.21,.14,1.64);
      tone(.088,.219,416,185,.089,.13,.044,1.51);
      metal(.211,.29,.59);
      glass(.249,1231,.082,.37,.35);
      hiss(.34,.72,317,1536,.173,-.36,.35,1.14);
      gravel(.847,-.24,1.14);gravel(1.063,.15,.8);
      break;
    case 'throw':
      hiss(.013,.283,1390,489,.118,-.27,.054,2.11);
      hiss(.208,.598,380,2142,.24,.32,.248,2.1);
      tone(.349,.281,510,154,.055,.17,.082,1.78);
      break;
    case 'depth': {
      // The stone crosses the lip at 0.59 s. Air and reflected impacts
      // lose high frequencies with distance, then come back up the shaft.
      for(const p of [-1,1]){
        hiss(.089,3.73,127,273,.086,p,.912,.22,1.69);
        tone(.212,3.45,79+p,44,.079,p,.78,.5);
      }
      hiss(.573,1.42,1276,127,.135,.19,.126,1.46,1.74);
      tone(.569,1.91,570,84,.061,.15,.18,1.74);
      for(const [t,g,p] of [[.613,.72,.21],[1.48,.38,-.57],[2.31,.21,.43],[3.416,1,0]]){
        for(const [lag,v] of [[0,1],[.107,.45],[.244,.28]]){
          hiss(t+lag,.18,2136*g+340,352,.26*g*v,lag?-p:p,.001,3);
          tone(t+lag,.223,495*g+119,336*g+90,.143*g*v,p);
        }
      }
      tone(3.431,.46,141,48,.33,0,.006,2.16);
      hiss(3.474,.423,326,111,.21,.22,.016,1.32,1.92);
      break;
    }
    case 'jump':
      for(const p of [-1,1]){
        hiss(0,2.83,115,1620,.29,p,2.33,.7,.52);
        hiss(.4,2.46,2100,210,.14,-p,1.74,.5,1.4);
        tone(.05,2.79,176+p*1.5,31,.115,p*.67,2.1,.5);
        tone(.38,2.49,56,316+p*8,.066,p,2.04,.3);
      }
      for(let i=0;i<19;i++){
        const u=i/19;
        hiss(.14+2.46*sqrt(u),.24,232,1470,.136,sin(i*1.23),.08,2,2.5);
      }
      tone(2.44,.62,85,36,.42);
      glass(2.58,783.99,.068,.2,.49);
      break;
    case 'key':
      metal(0,.27,.74);
      // A brief climbing motif with the low register resolving beneath it.
      for(const [t,n,p] of [[.039,293.66,-.33],[.185,440,.28],[.31,554.37,-.09],
        [.498,659.26,.33],[.739,880,-.18],[.843,1174.66,.13]]){
        glass(t,n,.115,p,1.23-t*.18);
        glass(t+.14,n*2,.028,-p,.74);
      }
      tone(.71,1.24,146.83,146.83,.134,-.04,.133,1.39);
      tone(.733,1.18,220,220,.079,.27,.12,1.39);
      break;
    case 'talk':
      glass(.003,[329.63,392,493.88,440][variant],.088,-.1,.214);
      hiss(.007,.063,760,513,.068,.12);
      break;
    case 'dissolve': {
      const notes=[293.66,440,493.88,587.33,659.26,880,987.77,1174.66];
      for(let i=0;i<52;i++){
        const u=rand(),f=notes[(rand()*notes.length)|0]*(u>.54?2:1);
        glass(.025+2.41*u,f,.058*(1-.57*u),spread(),.54+.45*(1-u));
      }
      hiss(.15,2.61,764,3200,.102,.55,1.24,1);
      tone(.04,2.83,146.83,146.83,.123,0,.28,1.5);
      break;
    }
    case 'shock': {
      // The meadow cuts out. The last few packets slow down under an
      // intake of air. The head ratchets into place, then both eyes die.
      for(let j=0;j<4;j++){
        const t=j*.021+j*j*.002;
        tone(t,.018,322-j*42,246-j*38,.133-j*.024,.18,.001,.57);
        hiss(t,.012,1100,346,.092-j*.017,-.2,.001,1.3);
      }
      tone(.01,.432,103,54,.164,0,.255,.58);
      hiss(.038,.375,264,907,.139,-.5,.299,.63,2.1);
      hiss(.074,.332,866,1712,.081,.65,.248,.91,1.8);
      for(const [t,p] of [[.126,-.67],[.231,-.41],[.298,-.2],[.337,.08]]){
        tone(t,.046,724,467,.117,p,.001,3);
        hiss(t,.041,2311,587,.143,p,.001,3.8);
        tone(t+.009,.069,213,122,.109,-p,.002,4);
      }
      for(const p of [-.7,.7]){
        const t=.42+.008*p;
        tone(t,.059,561,78,.172,p,.001,1.5);
        hiss(t,.026,1760,286,.16,p,.001,2);
        // The two sides of the rush converge on the first hit.
        hiss(.631,.223,183,1203+p*200,.285,p,.21,.48,1.46);
        tone(.668,.188,55,147+p*9,.201,p,.176,.51);
      }
      hiss(.776,.083,468,2575,.294,0,.076,.25);
      impact(.86,.79);
      tone(.861,.195,217,55,.352,-.05,.003,2.6);
      yield* throat(.851,[
        [0,79,.16,0],[.033,148,.73,.77],[.087,156,.95,.93],
        [.151,93,.63,.74],[.213,74,.28,.41],[.281,59,.14,0]
      ],4.1,-.12);
      // Small blocks scatter and settle. Keep the stare almost still.
      for(let i=0;i<14;i++){
        const u=rand(),p=spread(),t=.87+.206*u*u;
        tone(t,.047,326+480*rand(),184,.113*(1-u*.68),p,.001,3);
        hiss(t,.035,1848+1542*rand(),496,.156*(1-u*.57),p,.001,3.2);
      }
      hiss(1.116,.245,691,304,.117,.37,.075,1.3,1.63);
      hiss(1.137,.212,1617,781,.065,-.44,.053,.91);
      // A low, rough double under the bitten-off, damaged voice.
      hiss(1.388,.152,183,1456,.236,-.23,.14,.27);
      yield* throat(1.46,[
        [0,69,.13,0],[.069,98,.37,.38],[.099,194,.86,.97],
        [.152,157,1,.92],[.21,134,.94,.81],[.284,95,.65,.94],
        [.31,67,.12,.43],[.339,52,.09,0]
      ],6.6,.13,5);
      yield* throat(1.528,[
        [0,68,.31,0],[.045,89,.63,.91],[.106,84,.8,.86],
        [.182,56,.48,.74],[.247,46,.13,0]
      ],4.57,-.27,3);
      tone(1.532,.324,121,42,.592,.04,.012,2);
      hiss(1.534,.19,911,173,.461,-.11,.005,2.4);
      for(const p of [-.39,.39]){
        const t=1.752+.017*p;
        hiss(t,.073,2710,492,.367,p,.001,3);
        tone(t,.108,388,95,.312,p,.002,3.18);
        hiss(t+.008,.127,507,169,.337,-p,.002,3.7);
      }
      // Replay fragments of the actual snarl as the video signal hangs.
      // Window both edges so even the abrupt gaps are click-free.
      for(let j=0;j<6;j++){
        const dst=round((1.805+.032*j+.0018*j*j)*rate);
        const src=round((1.607+.006*(j%3))*rate);
        const n=round((.026-.002*j)*rate);
        for(let i=0;i<n;i++){
          const gain=(.52-.071*j)*min(1,i/39,(n-1-i)/52);
          left[dst+i]+=right[src+i]*gain;
          right[dst+i]+=left[src+i]*gain;
        }
        yield;
      }
      tone(1.847,.232,88,44,.134,0,.178,.5);
      hiss(2.079,.047,2442,481,.287,.11,.001,4);
      tone(2.08,.089,473,91,.264,.05,.002,3);
      tone(2.091,.163,106,38,.198,-.14,.005,3);
      break;
    }
    case 'spider': {
      // Cursor clicks sweep across the stereo field and gather in the centre.
      for(let i=0;i<136;i++){
        const u=rand(),p=(.52*spread()-.44)*(1-u);
        const t=.19+3.49*sqrt(u);
        hiss(t,.042,2890,730,.19,p,.001,5);
        tone(t,.059,1620-950*u,287,.11,p,.001,4);
      }
      for(let i=0;i<8;i++){
        const p=i%2 ? .69 : -.69,t=2.19+i*.197;
        hiss(t,.321,550,1540,.125,p,.088);
        tone(t+.14,.157,290,82,.15,p);
      }
      tone(.25,5.54,49,98,.158,0,3.26,.5);
      for(const [i,t] of [4.76,5.88,6.86,7.65,8.29,8.79].entries()){
        const p=i%2 ? .61 : -.61;
        chime(t-.54,698.46,.159,p);
        hiss(t-.128,.183,432,2500,.18,-p,.119,1.9);
        hiss(t,.267,2380,525,.34,p,.004,4.6);
        tone(t,.19,215,67,.27,p);
        pixels(t,p);
      }
      for(let i=0;i<31;i++){
        const u=i/31,t=8.99+2.59*(1-(1-u)**1.88),p=spread();
        chime(t,698.46*(1+.04*spread()),.128-.076*u,p);
        hiss(t,.1,1950,240,.15-.087*u,p,.002,4);
      }
      hiss(9.04,2.7,140,1050,.17,-.24,2.45,.8);
      tone(9,2.81,62,119,.185,0,2.33,.45);
      hiss(11.29,.81,320,1250,.19,.5,.38,1.6);

      // Keep the original noise sequence for the clicks and alerts, then
      // cut the whole bus at once as the connection drops.
      for(let i=0;i<22;i++)rand();
      for(const event of events){
        yield* grain(...event);
        yield;
      }
      events.length=0;
      const cut=round(11.36*rate),end=round(11.44*rate);
      for(let i=cut;i<end;i++){
        const gain=((end-i)/(end-cut))**2;
        left[i]*=gain;right[i]*=gain;
      }
      left.fill(0,end);right.fill(0,end);
      tone(11.36,.159,674,202,.109,.04,.002,2.7);
      tone(11.373,.131,330,99,.086,-.11,.002,3);
      hiss(11.361,.138,876,143,.102,.06,.002,2.8);

      // The orb falls from overhead. The air starts high and wide, then
      // narrows into a low whistle as the orb drops into the centre.
      for(const p of [-.74,.74]){
        hiss(11.55,.451,2214+183*p,527,.103,p,.183,.82,3.7);
      }
      tone(11.55,.466,1204,316,.078,-.1,.357,.53);
      tone(11.55,.466,2391,638,.031,.18,.283,.41);
      hiss(11.681,.331,1130,176,.242,.02,.303,.44,1.26);

      // One weighted landing, a lighter rebound and a last tiny tick.
      // The same inharmonic modes ring out at each contact.
      for(const [t,g,p] of [[12.02,1,-.09],[12.285,.41,.14],[12.395,.19,.08]]){
        tone(t,.215,168,54,.471*g*g,p,.004,2.72);
        hiss(t,.106,543,139,.344*g*g,p,.003,2.4);
        hiss(t,.039,2210,526,.288*g,p,.0009,3.9);
        for(const [f,v] of [[419,.176],[978,.127],[1657,.081],[2484,.039]]){
          tone(t,.103+.249*g,f,f*.996,v*g,p,.0017,3.8);
        }
      }

      // Two charging tones converge while the air pulls inward. Leave
      // a short pocket of silence between the charge and the flash.
      for(const p of [-.58,.58]){
        hiss(12.358,.174,151,1086,.156,p,.149,.36,1.32);
        tone(12.374,.158,632+51*p,1735+7*p,.069,p,.138,.36);
      }
      tone(12.404,.129,99,225,.154,0,.115,.38);
      hiss(12.398,.136,619,2112,.152,.04,.118,.41,1.85);

      // A single pulse. The air pop cuts off almost immediately, leaving
      // a muffled low tail and the first thin trace of the aftertone.
      const flash=12.635;
      tone(flash,.341,141,42,.727,0,.006,2.21);
      tone(flash+.027,.414,75,38,.416,.05,.024,1.92);
      tone(flash,.103,312,87,.312,-.11,.002,3.12);
      hiss(flash,.084,2470,406,.464,-.07,.0014,3.85);
      hiss(flash,.239,764,137,.543,.1,.006,2.81);
      hiss(flash+.024,.451,424,65,.248,-.14,.043,1.83,1.36);
      // Keep the entire aftertone in this buffer. A scene change or a slow
      // display frame cannot interrupt its phase or trigger a second hit.
      tone(12.699,2.946,2304,1960,.032,.09,.122,1.02);
      tone(12.741,2.407,2309,2013,.0067,-.19,.162,1.08);
      break;
    }
  }
  for(const event of events){
    yield* grain(...event);
    yield;
  }
  // Short asymmetric bounces, DC removal, a soft ceiling and a click-free end.
  let lowL=0,lowR=0;
  function limit(first,end){
    let dcL=lowL,dcR=lowR;
    for(let i=first;i<end;i++){
      const a=left[i]+(i>=883?right[i-883]*.34:0);
      const b=right[i]+(i>=1321?left[i-1321]*.28:0);
      dcL+=.006*(a-dcL);dcR+=.006*(b-dcR);
      const l=a-dcL,r=b-dcR;
      const gain=.255*min(1,(length-i)/430);
      left[i]=gain*l/sqrt(1+l*l);
      right[i]=gain*r/sqrt(1+r*r);
    }
    lowL=dcL;lowR=dcR;
  }
  for(let i=0;i<length;i+=4096){
    yield;
    limit(i,min(i+4096,length));
  }
  return [left,right];
}

export function makeAudio(context,enabled,reduced){
  const live=new Set(),bank=new Map(),last=new Map();
  const variations={hoof:0,step:0,board:0,talk:0};
  let dead=false,idle=null;
  // The desktop is usually visible well before the first cue. Prepare PCM in
  // small slices, without opening the audio device or blocking the first frame.
  const jobs=new Map(),ready=new Map();
  const queue=['servo','infect','tear','lunge','keys','fire','mount','dismount','throw','depth','jump','key','shock','dissolve','spider'];
  function prepare(name,variant=0,deadline=Infinity){
    const id=name+variant;
    if(ready.has(id)||bank.has(id))return;
    const job=jobs.get(id)||render(name,variant);
    jobs.set(id,job);
    do{
      const state=job.next();
      if(state.done){
        ready.set(id,state.value);jobs.delete(id);return;
      }
    }while(deadline===Infinity||performance.now()<deadline);
  }
  const defer=globalThis.requestIdleCallback
    ? fn=>requestIdleCallback(fn,{timeout:120}) : fn=>setTimeout(fn,36);
  // The two key cues are used by only one hidden path. Start work as soon
  // as the path branches, without increasing the normal desktop footprint.
  let hiddenQueued=false;
  function warm(cue){
    // The choice can also be opened directly, before the earlier sounds.
    if((cue==='shock'||cue==='spider')&&queue.indexOf(cue)>0){
      queue.splice(queue.indexOf(cue),1);queue.unshift(cue);
    }
    if(cue==='cipher'&&!hiddenQueued){
      hiddenQueued=true;
      queue.unshift('cipher','prism');
    }
    if(dead||!enabled||idle!==null||!queue.length)return;
    if(!globalThis.AudioContext&&!globalThis.webkitAudioContext)return;
    idle=defer(()=>{
      idle=null;
      if(dead||!enabled)return;
      const name=queue[0];
      prepare(name,0,performance.now()+3);
      if(ready.has(name+'0')||bank.has(name+'0'))queue.shift();
      warm();
    });
  }
  warm();
  function play(name){
    if(dead||!enabled||globalThis.document?.hidden||!Object.hasOwn(durations,name))return;
    const ac=context?.();
    if(!ac?.createBufferSource||!ac.createBuffer||!ac.createGain||ac.state==='closed')return;
    const elapsed=ac.currentTime-(last.get(name)??-Infinity);
    if(elapsed<(name==='hoof' ? .09 : name==='board'||name==='step' ? .134 : Math.min(.5,durations[name]*.72)))return;
    const variant=Object.hasOwn(variations,name)?variations[name]++%4:0;
    const id=name+variant;
    let buffer=bank.get(id);
    if(!buffer){
      prepare(name,variant);
      const [l,r]=ready.get(id);
      buffer=ac.createBuffer(2,l.length,rate);
      buffer.getChannelData(0).set(l);
      buffer.getChannelData(1).set(r);
      ready.delete(id);bank.set(id,buffer);
    }
    const src=ac.createBufferSource(),vol=ac.createGain();
    src.buffer=buffer;
    vol.gain.value=reduced ? .58 : 1;
    src.connect(vol);vol.connect(ac.destination);
    const voice={name,src,vol,ac};
    live.add(voice);
    src.onended=()=>{live.delete(voice);src.disconnect();vol.disconnect()};
    last.set(name,ac.currentTime);
    src.start(ac.currentTime+.006);
  }
  function setSound(on){
    enabled=on;warm();
    for(const {vol,ac} of live){
      if(ac.state!=='closed')vol.gain.setTargetAtTime(on?(reduced ? .58 : 1):0,ac.currentTime,.009);
    }
  }
  function stop(name){
    for(const voice of live){
      if(voice.name!==name)continue;
      const {src,vol,ac}=voice;
      if(ac.state!=='closed'){
        vol.gain.setTargetAtTime(0,ac.currentTime,.004);
        src.stop(ac.currentTime+.025);
      }
      live.delete(voice);
    }
    last.delete(name);
  }
  function destroy(){
    dead=true;bank.clear();last.clear();jobs.clear();ready.clear();
    if(idle!==null){
      if(globalThis.cancelIdleCallback)cancelIdleCallback(idle);else clearTimeout(idle);
      idle=null;
    }
    for(const {src,vol,ac} of live){
      if(ac.state==='closed')continue;
      vol.gain.setTargetAtTime(0,ac.currentTime,.004);
      src.stop(ac.currentTime+.025);
    }
    live.clear();
  }
  return {warm,play,stop,setSound,destroy};
}
