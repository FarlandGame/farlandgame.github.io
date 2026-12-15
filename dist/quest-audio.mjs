// Violet foley. Render short grains into stereo once, so even the avalanche
// of windows needs just one Web Audio source, locked to the scene clock.
const rate=24000, tau=Math.PI*2;
const durations={
  tear:1.82,kraken:1.70,fire:8.5,step:.34,board:.41,gate:1.3,
  mount:1.44,hoof:.31,dismount:1.4,throw:.85,depth:3.9,jump:3.1,key:2,talk:.23,
  dissolve:3.05,shock:1.24,spider:12.57,white:2.52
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
  switch(cue){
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
      break;
    }
    case 'kraken': {
      // The mantle snaps towards the lens at 7.97 s. Build a rough voice
      // out of irregular pulses, with two formants following its open jaw.
      hiss(0,.34,175,970,.35,-.28,.22,.7);
      tone(.02,.29,48,127,.24,.14,.23,.7);
      impact(.25,.94);
      hiss(.25,1.18,1240,207,.29,.32,.042,1.73,1.8);
      hiss(.28,1.26,2660,625,.18,-.29,.11,1.58,2.7);
      for(let u=0,i=0;u<1.27;i++){
        const throat=1.39-.72*u+.17*sin(26*u),pan=sin(u*11)*.24;
        const g=min(1,u*19)*(1-u/1.27)*(.73+.27*rand());
        const t=u+.226;
        tone(t,.049,279*throat,241*throat,.24*g,pan,.001,3);
        tone(t,.027,861*throat,731*throat,.17*g,-pan,.001,3.4);
        tone(t,.097,127*throat,80,.19*g,pan,.001,2.7);
        u+=(1+.12*spread())*(i%2?.86:1.14)/(74*throat);
      }
      // Suction cups break free, sweeping from the right ear to the left.
      for(let i=0;i<14;i++){
        const t=.47+rand()*.81,p=.9-(t-.47)*2.11;
        tone(t,.072,197+rand()*96,886,.087,p,.018,2.6);
        hiss(t+.025,.065,1180,190,.116,p);
      }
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
      for(let i=0;i<4;i++)gravel(6.13+i*.305,.35+(i%2)*.13,.72);
      for(const p of [-.78,.78]){
        hiss(2.98,5.5,126,201,.21,p,.68,.04,.64);
        hiss(3.06,5.35,1420,730,.077,p,.36,0,.46);
      }
      for(let j=0;j<19;j++){
        const t=2.91+4.48*rand(),g=.17+.07*rand();
        hiss(t,1.1,96+rand()*110,431,g,spread(),.42,1,.53);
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
    case 'gate': {
      metal(0,.27,1.19);metal(.131,-.3,.73);
      hiss(.086,1.1,107,361,.194,-.21,.34,.24,1.74);
      for(let t=.162;t<1.058;){
        const u=(t-.162)/.9,s=sin(u*Math.PI);
        const pitch=(193+73*s+11*sin(u*16))*(1+.04*spread());
        const g=(.33+.67*s)*(.61+rand()*.39),pan=.6-.92*u;
        tone(t,.092,pitch,pitch*.94,g*.214,pan,.003,1.51);
        tone(t,.057,pitch*3.074,pitch*3,g*.081,pan,.003,2.27);
        hiss(t,.072,2784,419,.098*g,pan);
        t+=(.062-s*.044)*(.93+rand()*.14);
      }
      metal(1.039,-.24,1.23);tone(1.044,.25,137,46,.37,-.11);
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
    case 'shock':
      impact(0,.73);
      hiss(.08,.87,730,120,.28,-.19,.07,2);
      for(const p of [-1,1]){
        tone(.02,.9,516+17*p,118,.125,.58*p,.036,1.68);
        tone(.06,.53,449,184+p*13,.082,.51*p);
      }
      break;
    case 'spider':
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
      tone(11.46,.7,335,98,.16,-.24,.14,1.7);
      break;
    case 'white':
      impact(0,.72);
      hiss(.04,1.31,635,122,.145,.22,.044,2);
      // The falling pitch stays faint, short, and well below the first hit.
      tone(.102,2.35,2260,1960,.031,.09,.109,.92);
      tone(.17,1.85,2245,2004,.008,-.22,.19,1.05);
      break;
  }
  for(const event of events){
    yield* grain(...event);
    yield;
  }
  // Short asymmetric bounces, DC removal, a soft ceiling and a click-free end.
  let lowL=0,lowR=0;
  for(let i=0;i<length;i++){
    if((i&4095)===0)yield;
    const a=left[i]+(i>=883?right[i-883]*.34:0);
    const b=right[i]+(i>=1321?left[i-1321]*.28:0);
    lowL+=.006*(a-lowL);lowR+=.006*(b-lowR);
    const l=a-lowL,r=b-lowR;
    const gain=.255*min(1,(length-i)/430);
    left[i]=gain*l/sqrt(1+l*l);
    right[i]=gain*r/sqrt(1+r*r);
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
  const queue=['tear','kraken','fire','gate','mount','dismount','throw','depth','jump','key','shock','dissolve','spider','white'];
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
  function warm(){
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
    const voice={src,vol,ac};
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
  return {play,setSound,destroy};
}
