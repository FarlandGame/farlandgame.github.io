// Violet foley. Render short grains into stereo once, so even the avalanche
// of windows needs just one Web Audio source, locked to the scene clock.
const rate=24000, tau=Math.PI*2;
const durations={
  breach:.75,strikes:1.12,peel:2.66,passage:5.84,keys:.72,cipher:2.2,prism:2.48,fire:8.5,step:.34,board:.41,
  mount:1.44,hoof:.31,dismount:1.4,throw:.85,depth:3.9,jump:3.1,key:2,talk:.23,
  dissolve:3.05,shock:2.42,spider:15.66
};
const {sin,cos,sqrt,exp,round,min,max,pow}=Math;
// Only the first impact needs to be ready at cold entry. Overlap the
// tails, but keep every sound mark below in absolute film time.
const shotClips=[['breach',0],['strikes',.63],['peel',1.16],['passage',3.62]];

function* render(cue,variant){
  const length=round(rate*durations[cue]);
  const offset=shotClips.find(([name])=>name===cue)?.[1]||0;
  const events=[],left=new Float32Array(length),right=new Float32Array(length);
  let seed=870307+74173*variant;
  const advance=s=>Math.imul(1664525,s)+1013904223>>>0;
  const rand=()=>((seed=advance(seed))/4294967296);
  const spread=()=>rand()*1.8-.9;

  // Sweep a resonant noise band (q > 0) or a sinusoid (q = 0). Recompute
  // the filter coefficients every 32 samples while the pitch changes.
  function* grain(at,seconds,from,to,volume,pan,attack,decay,q=0){
    const start=round((at-offset)*rate),n=min(length-start,round(seconds*rate));
    if(n<=0)return;
    const rise=max(1,round(attack*rate)),fall=max(1,n-rise);
    const slope=pow(to/from,1/n),loss=exp(-decay/fall);
    const L=volume*sqrt(.5-pan*.48),R=volume*sqrt(.5+pan*.48);
    const state={phase:0,step:tau*from/rate,tail:1,a:0,b:0,k:0,u:0,v:0,y:0,z:0};
    function mix(first,last){
      // Keep the hot filter state in locals, spilling only between slices.
      let {phase,step,tail,a,b,k,u,v,y,z}=state,noise=seed;
      for(let i=first;i<last;i++){
        if(q){
          if((i&31)===0){
            const alpha=sin(step)/(2*q);
            a=alpha/(1+alpha);b=2*cos(step)/(1+alpha);k=1/sqrt(a);
          }
          noise=advance(noise);
          const x=noise/2147483648-1;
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
      seed=noise;state.phase=phase;state.step=step;state.tail=tail;
      state.a=a;state.b=b;state.k=k;state.u=u;state.v=v;state.y=y;state.z=z;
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
    case 'keys':
      // The soft double clink of a ring of keys.
      for(const [t,f,p,g] of [[0,1344,-.17,.085],[.06,1801,.16,.065],[.081,916,-.21,.059]]){
        glass(t,f,g,p,.47);
        hiss(t,.033,2880,810,g*1.1,p,.001,4);
      }
      tone(.038,.46,293.66,293.63,.042,0,.03,2);
      break;
    case 'breach':
    case 'strikes': {
      // All marks share the clock of the animated glass. The dry transient
      // follows each strike, while the enclosure resonates closer to centre.
      if(!offset)hiss(0,.35,143,89,.092,.08,.03,.74,1.4);
      const hits=offset
        ? [[.68,.2,.91,142],[1.05,.46,1,184],[1.27,.69,1.13,127]]
        : [[.30,-.24,1,165]];
      for(const [t,p,g,body] of hits){
        hiss(t-.043,.043,1150,5270,.089,-p,.039,.09,2.5);
        hiss(t,.031,4690,1560,.95*g,p,.0006,5);
        hiss(t+.002,.123,1510,218,.76*g,p*.65,.001,3.6);
        tone(t+.002,.149,body*1.58,61,.62*g,p*.32,.002,3.6);
        tone(t+.008,.31,body*.57,39,.41*g,0,.012,3);
        hiss(t+.055,.31,823,124,.25*g,-p,.003,3.1);
        glass(t+.004,1670+rand()*402,.105*g,p,.165);
        for(let j=0;j<(offset?13:7);j++){
          const u=rand(),at=t+.006+.187*u*u,v=.16*g*(1-u*.71);
          const side=p*.65+spread()*.34;
          hiss(at,.014+.022*rand(),2750+rand()*3650,820,v,side,.0006,2.9);
          if(j%4===0)glass(at+.01,2220+1090*rand(),v*.34,side,.102);
        }
      }
      break;
    }
    case 'peel': {
      // Adhesive tears progressively from the upper right toward the left.
      // Individual fibres tighten into a continuous rasp as the sheet lifts.
      for(const [t,d,g] of [[1.16,.38,.60],[1.62,.57,.78],[2.26,.94,1]]){
        const p=.76-(t-1.16)*.85;
        hiss(t,d,103,560,g*.32,p,d*.65,.25,1.45);
        hiss(t+.037,d,1371,264,g*.19,p-.27,d*.48,.5);
        const count=round(64*d);
        for(let i=0;i<count;i++){
          const u=(i+.7*rand())/count,at=t+d*(1.46*u-.46*u*u);
          const pan=.75-(at-1.16)*.76;
          hiss(at,.018+.026*rand(),914+3280*rand(),392,g*(.088+.135*rand()),pan,.001,3);
          if(i%6===0)tone(at,.063,460+175*rand(),81,g*.116,pan,.001,4.4);
        }
      }
      // Two failed alerts, then a shorter train of digitally repeated errors.
      for(const [j,t] of [1.68,2.15,2.56,2.84,3.01,3.13,3.20].entries()){
        const p=(j%2?.55:-.47)*(1-j*.1),d=min(.179,3.33-t);
        tone(t,d,683,671,.114,p,.002,.88);
        tone(t+.053,d*.65,456,450,.107,p,.002,.92);
        hiss(t,.038,1950,521,.099,p,.001,3);
      }
      hiss(3.10,.22,335,2740,.286,-.48,.161,.27);
      hiss(3.23,.21,1440,95,.52,-.61,.001,3.2);
      tone(3.255,.41,157,35,.37,-.17,.002,2.48);
      tone(3.32,.183,563,61,.136,.29,.003,2.68);
      break;
    }
    case 'passage': {
      // A narrow mechanical space. Reflections outlast the first contacts;
      // the balance tilts from the wall slap to dry metal near the listener.
      for(const p of [-.76,.76]){
        hiss(3.62,4.51,131,83,.067,p,.58,.28,2.6);
        tone(3.69,4.41,53+p,54+p,.043,p,.48,.29);
      }
      hiss(3.92,.41,312,879,.108,.19,.23,.15,1.34);
      metal(3.95,.13,.37);
      const contacts=[
        [4.38,.13,.59],[4.79,.095,.46],[5.08,.023,.37],[5.26,-.048,.31],
        [5.96,-.18,.49],[6.57,-.04,.61],[7.13,.08,.76],
        [7.54,.041,.52],[7.87,.01,.35]
      ];
      for(const [t,p,g] of contacts){
        const far=max(0,(7.94-t)/3.7),v=g*(1-.41*far);
        tone(t,.161,186,77,v*.48,p,.001,3.65);
        hiss(t,.083,1281+2342*(1-far),247,v*.66,p,.001,3.4);
        tone(t,.233,439+rand()*12,431,v*.26,p,.001,4);
        tone(t+.006,.135,1326,1310,v*.133,p,.001,3.8);
        // Loosely coupled parts answer the shell after it hits the floor.
        hiss(t+.025,.036,3934,1300,v*.23,p,.001,3.1);
        tone(t+.029,.129,1937,1914,v*.092,p,.001,3.36);
        for(const [delay,side] of [[.065,-.66],[.147,.57]]){
          const a=t+delay*(.8+.33*far),amp=g*(.268*far+.07);
          hiss(a,.228,760,230,amp,side,.008,3.3);
          tone(a,.32,413,410,amp*.31,side,.004,3.58);
        }
      }
      // Ribbed casing on wet tiles. Increase proximity then space out the
      // taps as it settles. Panning follows the shallow S-shaped trajectory.
      hiss(5.218,2.67,151,268,.198,-.09,1.73,.38,1.6);
      hiss(5.424,2.33,410,826,.13,.04,1.61,.53);
      for(let j=0;j<59;j++){
        const u=j/59,at=5.26+2.54*(1-Math.sqrt(1-u));
        const p=-.185*cos((at-5.85)*2.25)*min(1,(7.85-at)*.83);
        const g=(.35+.67*u)*(.65+.35*rand())*min(1,(7.79-at)*2.37);
        tone(at,.071,124+26*rand(),68,g*.168,p,.001,2.91);
        hiss(at,.047,472+365*rand(),135,g*.26,p,.001,2.15);
        if(j%4===1)hiss(at+.013,.035,2418,1403,.12*g,p,.0009,3.3);
      }
      hiss(7.721,.191,526,140,.154,-.028,.057,1.49);
      tone(8.11,.089,1130,1008,.095,.04,.003,2.35);
      hiss(8.113,.038,2041,1126,.109,0,.001,4.5);
      hiss(8.341,.091,315,1661,.16,0,.068,.52);
      tone(8.36,.069,97,132,.15,0,.051,.67);

      // Front glass fails at 8.44. A short broad transient with a low
      // pressure tail opens out into fragments and the closing CRT line.
      impact(8.44,1.24);
      tone(8.445,.69,92,33,.78,0,.005,3.2);
      hiss(8.44,.066,4565,1147,.87,.06,.001,4);
      hiss(8.45,.78,1432,95,.68,.12,.005,2.45);
      for(let i=0;i<44;i++){
        const p=spread(),d=rand(),t=8.445+d*d*.73;
        hiss(t,.055,4282+1386*rand(),730,.246*(1-d*.69),p,.001,3.24);
        glass(t+.003,1190+1930*rand(),.079*(1-d*.73),p,.198);
      }
      tone(9.047,.299,1298,356,.064,.01,.089,.96);
      hiss(9.16,.135,3542,442,.138,0,.002,3.77);
      tone(9.33,.077,332,61,.17,.016,.001,3.6);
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
      for(const [t,g,p] of [[.613,.72,.21],[1.48,.38,-.57],[2.31,.16,.43]]){
        for(const [lag,v] of [[0,1],[.107,.45],[.244,.28]]){
          hiss(t+lag,.18,2136*g+340,352,.26*g*v,lag?-p:p,.001,3);
          tone(t+lag,.223,495*g+119,336*g+90,.143*g*v,p);
        }
      }
      hiss(2.82,1.07,242,65,.078,-.12,.09,1.8,1.92);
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
      const gain=ceiling*min(1,(length-i)/430);
      left[i]=gain*l/sqrt(1+l*l);
      right[i]=gain*r/sqrt(1+r*r);
    }
    lowL=dcL;lowR=dcR;
  }
  // Keep headroom for the simultaneous last impact and first tear.
  const ceiling=(cue==='breach'||cue==='strikes') ? .212 : .255;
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
  const queue=[...shotClips.map(([name])=>name),'keys','fire','mount','dismount','throw','depth','jump','key','shock','dissolve','spider'];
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
  function play(name,age=0){
    if(dead||!enabled||globalThis.document?.hidden||!Object.hasOwn(durations,name))return;
    if(name==='breach'&&last.has('passage'))return;
    const ac=context?.();
    if(!ac?.createBufferSource||!ac.createBuffer||!ac.createGain||ac.state==='closed')return;
    if(name!=='breach')return playClip(ac,name,0);
    // The direct scene shortcut can start while Web Audio is locked or
    // before the desktop's idle pass. Never block the picture waiting for
    // all 9.5 seconds. Use a small time slice, prioritising the first impact.
    const deadline=performance.now()+(age<.7?5:3);
    for(const [clip,start] of shotClips){
      if(last.has(clip)||age>=start+durations[clip])continue;
      const id=clip+'0';
      if(!ready.has(id)&&!bank.has(id)){
        prepare(clip,0,deadline);
        if(!ready.has(id))return;
      }
      if(ac.state==='suspended'||ac.state==='interrupted')continue;
      if(age+.12<start)return;
      playClip(ac,clip,age-start);
    }
  }
  function playClip(ac,name,offset){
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
    const level=reduced ? .58 : 1;
    vol.gain.value=offset>0?0:level;
    if(offset>0)vol.gain.setTargetAtTime(level,ac.currentTime+.006,.001);
    src.connect(vol);vol.connect(ac.destination);
    const voice={name,src,vol,ac};
    live.add(voice);
    src.onended=()=>{live.delete(voice);src.disconnect();vol.disconnect()};
    last.set(name,ac.currentTime);
    src.start(ac.currentTime+.006+max(0,-offset),max(0,offset));
  }
  function setSound(on){
    enabled=on;warm();
    for(const {vol,ac} of live){
      if(ac.state!=='closed')vol.gain.setTargetAtTime(on?(reduced ? .58 : 1):0,ac.currentTime,.009);
    }
  }
  function stop(name){
    if(name==='breach')for(const [clip] of shotClips)if(clip!==name)stop(clip);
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
