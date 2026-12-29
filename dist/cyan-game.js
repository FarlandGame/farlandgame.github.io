// The text is a storyboard, painted as glyphs. No strings are executed.
(() => {
  'use strict';
  const {min,max,sin,cos,PI}=Math;
  const unit=n=>min(1,max(0,n)), mix=(a,b,t)=>a+(b-a)*t;
  function ease(t){t=unit(t);return t*t*(3-2*t);}
  const source=[
    'const ocean = {',
    '  color: "#09cffc",',
    '  light: "gold",',
    '  depth: 2048,',
    '  current: [2, 4],',
    '  sound: "piano"',
    '};',
    'async function dive(){',
    '  const { light, depth }',
    '    = ocean;',
    '  await sink(depth);',
    '  await ignite(light);',
    '  const gate = await',
    '    find("Farland");',
    '  if (gate.ready) {',
    '    gate.open(ocean);',
    '    return true;',
    '  }',
    '}',
    'dive();'
  ];
  const faults={3:'  depth: null,',13:'    find(404);'};
  const tokens=source.map(line=>line.match(/"[^"]*"|\w+|\W/g).map(word=>{
    const tint=/^(const|true|async|function|await|if|return)$/.test(word)?'#ffaaee':
      /^"/.test(word)?'#88fcca':/^\d/.test(word)?'#ffcd78':
      /^(dive|sink|ignite|find|open)$/.test(word)?'#6deaff':'#daf7ff';
    return {word,tint};
  }));
  const capacity=9;
  const victoryMessage={fa:'هر ۹ خانه سبز شد',en:'All nine secured',ja:'全9個を守った',zh:'9 个菱形全都变绿了',ko:'9개 모두 지켰어요',ru:'Все 9 защищены',es:'Las 9 a salvo'};
  const controls={
    fa:['با کلیدهای بالا و پایین نشونه بگیر و با فاصله حباب بفرست','خانهٔ سبز','خانهٔ قرمز'],
    en:['Aim with the up and down arrows. Press Space to fire bubbles.','green diamonds','red diamonds'],
    es:['Apunta con las flechas arriba y abajo. Lanza burbujas con la barra espaciadora.','rombos verdes','rombos rojos'],
    ru:['Стрелками вверх и вниз выберите цель. Пробел выпускает пузырьки.','зелёных ромбов','красных ромбов'],
    ja:['上下キーで狙い、スペースキーで泡を発射','緑のひし形','赤のひし形'],
    ko:['위아래 방향키로 조준하고 스페이스바로 거품을 쏘세요','초록색 칸','빨간색 칸'],
    zh:['用上下方向键瞄准，按空格键发射气泡','绿色菱形','红色菱形']
  };
  window.createCyanGame=function({c,fx,shatter,screen,labels,reduced,options,setStage,cue,reveal,drawScene,rotate}){
    const run=screen.querySelector('[data-cyan-run]'),message=screen.querySelector('.cyan-message');
    const pad=screen.querySelector('.cyan-aim'),meter=screen.querySelector('.cyan-count');
    const words=controls[screen.lang]||controls.en;
    // The meter only ever shows a single digit in these seven languages.
    const digits=screen.lang==='fa'?'۰۱۲۳۴۵۶۷۸۹':'0123456789';
    pad.setAttribute('aria-label',labels[6]+' · '+words[0]);
    const victory=window.createCyanVictory({c,fx,screen,cue,source,drawScene,rotate,shatter,reduced});
    const school=window.createCyanSchool(c);
    const failure=window.createCyanFailure({c,fx,screen,cue,reduced,reveal,setStage});
    let w,h,font,step,rowH,left,top,rail,span,size,base,offset;
    let last,now,phase,age,spawn,damage,hits,fish,shots,bursts;
    let score,slotPulse,nextSpawn,repeatLine,aimX;
    let rows,job,orb,history,defenseAt,scan,aim,gun,held,cooldown;

    function resize(width,height){
      w=width;h=height;
      failure.resize(w,h);
      victory.resize(w,h);
      top=h*(h<500?.184:.206);
      rowH=h*.614/(source.length-1);
      font=min(34,rowH*.83,w*(w<620?.033:.027));
      c.save();
      c.font=codeFont();
      step=c.measureText('0').width;
      c.restore();
      base=w*(w<620?.083:.102);
      rail=base+step*24+min(w*.064,rowH*3.05);
      span=min(h*.184,w*.166);
      size=min(w*.114,h*.104);
      if(orb){orb.x*=w/(orb.w||w);orb.y*=h/(orb.h||h);orb.w=w;orb.h=h;history=[];}
    }
    function stage(name,label){
      phase=name;age=0;setStage(name);
      message.hidden=!label;
      message.textContent=label||'';
      pad.hidden=name!=='defend';
      if(name==='defend'&&document.activeElement===screen.parentElement)pad.focus({preventScroll:true});
    }
    function reset(){
      failure.reset();
      victory.reset();
      last=now=age=spawn=damage=hits=scan=offset=0;
      defenseAt=null;job=null;phase='';held=false;
      aim=gun=.5;cooldown=-1;
      rows=source.map(()=>({n:0,state:'empty',since:0}));
      fish=[];shots=[];bursts=[];history=[];orb=null;
      score=repeatLine=nextSpawn=0;slotPulse=[];aimX=null;
      delete screen.dataset.balance;
      pad.hidden=message.hidden=run.hidden=true;
      meter.textContent='';
      delete screen.dataset.repelled;
      delete screen.dataset.bites;
    }
    const rowY=i=>top+i*rowH;
    // Spark particles spiral into a seed of light, then follow a soft three-strand wake.
    function moveOrb(x,y){
      orb={x,y,w,h,t:now};
      if(!reduced)history.push(orb);
      history=history.filter(p=>now-p.t<.51);
    }
    function spark(){
      if(!orb)return;
      const {x,y}=orb,t=now,arriving=phase==='light'&&!reduced;
      if(reduced){
        if(job)fx.glow(x,y,font*.85,'#ffe693',.65);
        return;
      }
      const glow=arriving?ease((age-.19)/.88):1;
      const width=min(w*.019,max(5,font*.41)),r=width*(1+.074*sin(t*7))*(1+1.67*(1-ease((t-1.42)/.92)));
      c.save();
      c.globalCompositeOperation='lighter';
      if(arriving&&age<1.6){
        const scale=min(w,h);
        for(let i=0;i<92;i++){
          const p=ease((age-.41*(i%13)/13)/1.07);
          const radius=scale*(.06+.29*((i*7)%29)/29)*(1-p);
          const a=i*2.39996+p*(3+i%4)*.68;
          const cx=x+radius*cos(a),cy=y+radius*sin(a)*.81;
          c.globalAlpha=sin(p*PI)*.91;c.strokeStyle=i%4?'#ffcd55':'#fffad3';
          c.lineWidth=.62+(i%5)*.51;
          c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+radius*.096*sin(a),cy-radius*.079*cos(a));c.stroke();
        }
        const shock=unit((age-.88)/.65);
        if(shock>0)for(let k=0;k<3;k++){
          c.globalAlpha=(1-shock)**2*.52;c.strokeStyle='#ffcb53';c.lineWidth=1.6-k*.55;
          c.beginPath();c.ellipse(x,y,scale*shock*(.29+k*.03),scale*shock*(.17+k*.028),-.33,0,PI*2);c.stroke();
        }
      }
      if(!glow){c.restore();return;}
      c.lineCap='round';
      history=history.filter(p=>now-p.t<.51);
      for(let j=1;j<history.length;j++){
        const a=history[j-1],b=history[j],p=unit(1-(t-b.t)/.51);
        const speed=Math.hypot(b.x-a.x,b.y-a.y);
        if(speed<.08)continue;
        const vx=(a.y-b.y)/speed,vy=(b.x-a.x)/speed;
        for(let strand=-1;strand<=1;strand++){
          const spread=(1-p)*width*1.35*strand;
          const da=spread*sin(a.t*19+strand),db=spread*sin(b.t*19+strand);
          c.strokeStyle=strand?'#ffbe36':'#ffe095';
          c.globalAlpha=(strand?.62:.87)*p*p;
          c.lineWidth=strand?max(.5,p*1.4):max(.65,width*.43*p*p);
          c.beginPath();c.moveTo(a.x+da*vx,a.y+da*vy);c.lineTo(b.x+db*vx,b.y+db*vy);c.stroke();
        }
        c.fillStyle=j%3?'#ffc42d':'#fffbd9';
        c.beginPath();c.arc(a.x+sin(54*a.t)*width*(1-p)*2.1,a.y-(t-a.t)*width*2.5,width*(.06+.11*p),0,PI*2);c.fill();
      }
      fx.glow(x,y,r*7.9,'#ff8b00',.49*glow);
      fx.glow(x,y,r*3.1,'#ffad04',.96*glow);
      c.translate(x,y);c.scale(glow,glow);
      c.globalAlpha=glow;
      for(let j=0;j<3;j++){
        c.rotate(PI/3+sin(t*3)*.21);
        const ray=c.createLinearGradient(-r*3,0,r*3,0);
        ray.addColorStop(0,'#ffed9200');ray.addColorStop(.5,'#fff9c7');ray.addColorStop(1,'#ffce5200');
        c.strokeStyle=ray;c.lineWidth=max(.6,r*.085);
        c.beginPath();c.moveTo(-3*r,0);c.lineTo(3*r,0);c.stroke();
      }
      for(let j=0;j<2;j++){
        const a=t*(j?3.2:-2.7),d=r*(1.07+.22*j);
        c.strokeStyle=j?'#ffd71e':'#ffb700';c.lineWidth=r*.11;
        c.beginPath();c.arc(0,0,d,a,a+3.9);c.stroke();
        c.fillStyle='#fff9bf';c.beginPath();c.arc(d*cos(a),d*sin(a),r*.18,0,PI*2);c.fill();
      }
      c.fillStyle='#fffbc0';c.beginPath();c.arc(0,0,r*.71,0,PI*2);c.fill();
      c.restore();
    }
    function write(i,repair=false,refresh=false){
      rows[i].state='writing';rows[i].n=rows[i].progress=0;
      const travel=reduced||(!i&&phase==='write')?0:phase==='secured'?.11:repair?.32:.22;
      job={i,repair,refresh,x:orb.x/w,y:orb.y/h,start:now,travel};
    }
    function nextLine(){
      // A bite queues just this row. Finish the current stroke before repairing it.
      const damaged=rows.findIndex(r=>r.state==='missing'&&now-r.since>.24);
      if(damaged>=0){write(damaged,true);return;}
      const next=rows.findIndex(r=>r.state==='empty');
      if(next>=0){write(next);return;}
      if(phase!=='defend')return;
      // When the page is full, keep the pen moving over intact, untargeted rows.
      for(let j=0;j<rows.length;j++){
        const i=repeatLine++%rows.length;
        if(rows[i].state==='written'&&!rows[i].target){write(i,false,true);return;}
      }
    }
    function type(){
      const {i,x,y,start,travel,repair}=job;
      const r=rows[i],elapsed=now-start;
      if(elapsed<travel){
        const p=ease(elapsed/travel);
        const arc=sin(PI*p);
        moveOrb(mix(x*w,left,p)-arc*step*.74,mix(y*h,rowY(i),p)-rowH*(repair?2.16:1.04)*arc);return;
      }
      const letters=(elapsed-travel)*(phase==='secured'?98:reduced?78:repair?48:34);
      const n=min(source[i].length,letters+.16*sin(letters*1.54));
      const count=min(source[i].length,Math.floor(n));
      if(count!==r.n&&count%2===1)cue('type',count+i);
      r.n=count;r.progress=n;
      moveOrb(left+(n+.31)*step,rowY(i)-.12*font*sin(n*.96));
      if(count<source[i].length)return;
      r.state=phase==='repair'?'ok':'written';r.since=now;job=null;
      if(repair)cue('fix',i);
      if(phase==='repair'){scan++;stage('execute',labels[7]);}
      else if(i===2&&defenseAt===null){
        defenseAt=nextSpawn=now;stage('defend',labels[6]);screen.dataset.balance=0;
        screen.dataset.repelled=screen.dataset.bites='0';
      }
    }
    const codeFont=()=>'600 '+font+'px Consolas, "Courier New", monospace';
    function ink(opacity=1){
      c.save();c.textBaseline='middle';c.direction='ltr';
      c.font=codeFont();
      for(let i=0;i<rows.length;i++){
        c.globalAlpha=opacity;
        const row=rows[i],y=rowY(i);
        const gnaw=row.target?.chew||0;
        const bad=row.state==='error'||row.state==='missing'||gnaw>.10,good=row.state==='ok';
        const mark=bad?'#ff5d70':good?'#6affb0':row.state==='writing'?'#ffdf67':'#75dbee';
        const pulse=now-row.since;
        if(row.state==='writing'||bad||good&&pulse<.42){
          const g=c.createLinearGradient(left-step*3,0,left+25*step,0);
          g.addColorStop(0,mark+(bad?'46':'25'));g.addColorStop(1,mark+'00');
          c.fillStyle=g;c.fillRect(left-step*3,y-rowH*.47,28*step,rowH*.94);
          c.fillStyle=mark;c.fillRect(left-step*3,y-rowH*.42,max(1.35,font*.077),.84*rowH);
        }
        c.globalAlpha=opacity*(row.state==='empty'?.23:bad||good?.98:.64);
        c.fillStyle=mark;
        c.fillText(good?' ✓':bad?' !':String(i+1).padStart(2,'0'),left-step*2.68,y,2*step);
        c.globalAlpha=opacity;
        if(row.state==='error'){c.fillText(faults[i],left,y);continue;}
        if(row.state==='missing')continue;
        if(gnaw>0){
          chewing(row.target,gnaw);
          continue;
        }
        if(job?.i===i&&job.refresh){
          c.globalAlpha=.27;c.fillStyle='#73d7de';c.fillText(source[i].slice(row.n),left+step*row.n,y);
          c.globalAlpha=opacity;
        }
        let j=0;
        for(const {word,tint} of tokens[i]){
          if(j>=row.n)break;
          c.fillStyle=good?mark:tint;
          if(row.state==='writing'&&!reduced){
            for(let k=0;k<word.length&&j+k<row.n;k++){
              const p=1-ease((row.progress-j-k-1)/3);
              c.fillStyle=p>.20?'#ffdc81':tint;
              c.fillText(word[k],left+(j+k)*step,y-p*font*.27);
            }
          }else c.fillText(word.slice(0,row.n-j),left+j*step,y);
          j+=word.length;
        }
      }
      c.restore();
    }

    // Each chomp takes a group of characters. Their endpoint follows the animated jaw.
    function chewing(f,t){
      const line=source[f.line],split=Math.ceil(line.length*.54);
      const jaw=school.mouth({x:f.x,y:f.y,span,bite:f.bite});
      const y=rowY(f.line);
      c.save();
      for(let j=0;j<line.length;j++){
        const right=j>=split;
        const lag=(right?line.length-1-j:split-1-j)/(right?line.length-split:split);
        const p=unit((t-(right?.035:.51)-lag*.16)/.27);
        if(p>=1||line[j]===' ')continue;
        const a=ease(p),k=sin(p*PI);
        const x0=left+(j+.42)*step;
        const dx=mix(x0,jaw.x,a),dy=mix(y,jaw.y,a)+k*rowH*sin(j*12.7+f.id)*.71;
        c.save();c.translate(dx,dy);c.rotate(k*.87*cos(j*7));c.scale(1-.48*a,1-.48*a);
        c.globalAlpha=1-a*a;c.fillStyle=p>0?'#ffe9a9':t>.32?'#ff8b89':'#d7faff';
        c.fillText(line[j],-step*.42,0);c.restore();
      }
      for(const chomp of [.32,.80]){
        const v=unit((t-chomp)/.20);
        if(!v||v===1)continue;
        c.globalAlpha=1-v;
        for(let i=0;i<14;i++){
          const a=i*2.39+f.id;
          const d=v*span*(.11+.19*(i%5)/5);
          c.fillStyle=['#fff5b0','#ff5f72','#ff985e'][i%3];
          const side=max(1.5,font*.14);
          c.fillRect(jaw.x+d*cos(a),jaw.y+d*sin(a)-side,side,side);
        }
      }
      c.restore();
    }
    function drawFish(f){
      const leaving=f.leave!==undefined;
      const turn=leaving?ease((now-f.leave)/.34):0;
      const speed=leaving?1:.24+.68*ease((f.p-.52)/.31);
      school({x:f.x,y:f.y,span,time:now,id:f.id,turn,bite:f.bite,speed});
      if(leaving)return;
      c.save();
      for(let j=0;j<5;j++){
        const d=(j*.20+now*1.1)%1;
        fx.bubble(f.x+span*(.42+.5*d),f.y+span*(.09*sin(17*j)-d*.2),span*(.021+j*.008),.6*(1-d));
      }
      c.restore();
    }
    function spawnFish(){
      if(now<nextSpawn)return;
      // Do not bite a row that is still being written, or share a target.
      const options=[];
      for(let i=0;i<rows.length;i++){
        const row=rows[i];
        if(row.state!=='written'||row.target||source[i].length<8)continue;
        const space=fish.reduce((n,f)=>f.leave===undefined?min(n,Math.abs(i-f.line)):n,5);
        options.push({i,rank:min(4,space)*1.3+min(5,now-(row.lastTarget??-10))+sin(3.21*spawn+i*5.2)});
      }
      if(!options.length)return;
      const line=options.sort((a,b)=>b.rank-a.rank)[0].i;
      const f={id:spawn++,line,start:now,p:0,bite:0,chew:0,x:w+span*.49,y:rowY(line)};
      rows[line].target=f;rows[line].lastTarget=now;
      fish.push(f);
      nextSpawn=now+(reduced?1.52:1.33)+.09*sin(spawn*1.41);
    }
    function openWater(y){
      const topEdge=w<=620&&h>520?.18:.151;
      return max(h*topEdge+span*.405,min(y,h*.861-span*.374));
    }
    function swim(f){
      if(f.leave!==undefined){
        const d=unit((now-f.leave)/.93);
        f.x=mix(f.origin*w,w+span,ease((d-.11)/.89));
        const start=f.fromY*h;
        const crest=reduced?0:sin(d*PI)*span*(f.id%2?.63:-.58);
        f.y=mix(start,openWater(start+crest),ease(d/.2));return;
      }
      const len=source[f.line].length;
      const duration=(reduced?3.62:2.91)+.11*(f.id%3);
      const p=f.p=unit((now-f.start)/duration);
      const t=f.chew=unit((now-f.start-duration)/.84);
      const endX=left+(len-1)*step+span*.43;
      const glide=p*.84+.16*ease((p-.76)/.24);
      const a=f.id*2.15+p*PI*2.68;
      const bite1=ease((t-.05)/.33),bite2=ease((t-.51)/.36);
      const stepIn=min(step*len*.52,span*.68);
      f.x=mix(w+span*.51,endX,glide)+sin(a)*span*.09*(1-p)
        -stepIn*(.65*bite1+.35*bite2)+sin(t*PI*4)*span*.052;
      const open=t<.5?sin(PI*t*2):sin(PI*(t-.5)*2);
      f.bite=unit(.33*ease((p-.83)/.17)*(1-ease(t/.18))+max(0,open)**1.3);
      const drift=reduced?0:sin(PI*p)*(sin(a)*span*.32+h*.038)+span*.05*sin(now*7+f.id)*(1-p);
      const lane=rowY(f.line)+drift;
      // The school stays between the hint and the diamonds in open water.
      // At the last stroke the jaw still meets the exact line of code.
      f.y=mix(openWater(lane),lane,ease((p-.79)/.21))-span*(.04+f.bite*.077)*ease((p-.71)/.29);
    }
    function resolve(f,hit){
      if(f.leave!==undefined||Math.abs(score)===capacity)return;
      f.leave=now;f.origin=f.x/w;f.fromY=f.y/h;f.popped=hit;
      const row=rows[f.line];row.target=null;
      // A bubble can interrupt a bite. Any missing letters still need restoring.
      if(!hit||f.chew>.12){row.state='missing';row.n=0;row.since=now;}
      if(hit){
        hits++;screen.dataset.repelled=hits;cue('repel',hits%9);
        bursts.push({x:f.origin,y:f.fromY,id:f.id,t:now});
      }else{
        damage++;screen.dataset.bites=damage;cue('bite',f.line);
      }
      // A single signed balance makes mixed red and green slots impossible.
      const before=score;
      score+=hit?1:-1;
      const index=max(Math.abs(score),Math.abs(before))-1;
      slotPulse[index]={t:now,hit,cleared:Math.abs(score)<Math.abs(before)};
      screen.dataset.balance=score;
      meter.textContent=words[score<0?2:1]+' '+digits[Math.abs(score)]+' / '+digits[capacity];
    }
    function shoot(){
      if(phase!=='defend'||now<cooldown||Math.abs(score)===capacity)return;
      const distance=f=>Math.abs(f.y/h-aim)+(aimX===null?0:Math.abs(f.x/w-aimX)*.074);
      const target=fish.filter(f=>f.leave===undefined&&f.x<w+span*.24)
        .sort((a,b)=>distance(a)-distance(b))[0];
      const aligned=target&&Math.abs(target.y/h-aim)<max(.055,span/h*.62);
      if(aligned)aim=target.y/h;
      gun=aim;cooldown=now+.19;
      shots.push({x:rail/w,y:gun,target:aligned?target:null,direction:aligned&&target.x<rail?-1:1});
      cue('shot');
    }
    function point(e){
      if(phase!=='defend'||e.target.closest('button'))return;
      aimX=e.clientX/w;
      aim=max(.16,min(.85,e.clientY/h));
      if(e.type==='pointerdown'){
        if(message.textContent!==labels[6])message.textContent=labels[6];
        held=true;screen.setPointerCapture(e.pointerId);shoot();
      }
    }
    const release=()=>{held=false;};
    screen.addEventListener('pointermove',point,options);
    screen.addEventListener('pointerdown',point,options);
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(ev,release,options);
    window.addEventListener('blur',release,options);
    document.addEventListener('visibilitychange',release,options);
    window.addEventListener('keydown',e=>{
      if(phase!=='defend'||e.ctrlKey||e.altKey||e.metaKey)return;
      const arrow=e.key==='ArrowDown'||e.key==='ArrowUp';
      if(!arrow&&(e.code!=='Space'||e.target.closest?.('button')))return;
      if(document.activeElement!==pad)pad.focus({preventScroll:true});
      if(message.textContent!==words[0])message.textContent=words[0];
      if(e.code==='Space'){e.preventDefault();held=true;shoot();}
      if(arrow){
        e.preventDefault();aimX=null;aim=max(.16,min(.85,aim+(e.key==='ArrowUp'?-1:1)*rowH/h));
      }
    },options);
    window.addEventListener('keyup',e=>{if(e.code==='Space')release();},options);
    function defend(dt){
      spawnFish();
      for(const f of fish)swim(f);
      gun=mix(gun,aim,1-Math.exp(-dt*20));
      if(held)shoot();
      // The launcher follows the pointer along the right margin of the code.
      const railX=rail-size*.34;
      const bar=c.createLinearGradient(0,.18*h,0,.84*h);
      bar.addColorStop(0,'#31c8ff00');bar.addColorStop(.5,'#4de7ff99');bar.addColorStop(1,'#31c8ff00');
      c.fillStyle=bar;c.fillRect(railX,.18*h,1.3,.66*h);
      for(let j=0;j<source.length;j++)c.fillRect(railX-3,rowY(j),7,1);
      c.save();
      const kick=unit((cooldown-now)*5);
      const rise=reduced?1:ease(age/.45);
      if(rise>0){
        c.translate(railX-size*kick*.06,gun*h);c.scale(rise,rise);
        failure.projector(0,0,size,.06,kick,now);
      }
      c.restore();
      for(const s of shots){
        const prior=s.x;
        if(s.target&&s.target.leave===undefined){
          s.y=mix(s.y,s.target.y/h,1-Math.exp(-dt*15));
          s.direction=s.target.x/w<s.x?-1:1;
        }
        s.x+=dt*1.39*s.direction;
        c.save();fx.glow(s.x*w,s.y*h,size*.36,'#37ebff',.72);
        fx.bubble(s.x*w,s.y*h,size*.21,1);
        fx.bubble(s.x*w-s.direction*size*.29,s.y*h+3,size*.073,.65);c.restore();
        for(const f of fish){
          if(f.leave!==undefined||f.x>w+span*.43)continue;
          if(Math.abs(f.y-s.y*h)<span*.31+size*.19&&f.x+span*.41>=min(prior,s.x)*w&&f.x-span*.45<=max(prior,s.x)*w){
            resolve(f,true);s.x=2;break;
          }
        }
      }
      shots=shots.filter(s=>s.x<1.1&&s.x>-.1);
      for(const f of fish){
        if(f.chew>=1&&f.leave===undefined)resolve(f,false);
        if(!f.popped)drawFish(f);
      }
      fish=fish.filter(f=>!f.popped&&(f.leave===undefined||now-f.leave<.93));
      if(Math.abs(score)===capacity){
        held=false;shots=[];
        if(score<0){stage('panic');cue('panic');return;}
        for(const f of fish)rows[f.line].target=null;
        fish=[];stage('secured',victoryMessage[screen.lang]||victoryMessage.en);
      }
    }
    function drawMeter(){
      const gap=min(w*.082,max(21,font*1.62)),side=gap*.44;
      for(let i=0;i<capacity;i++){
        const filled=i<Math.abs(score);
        const pulse=slotPulse[i],p=pulse?unit((now-pulse.t)/.5):1;
        const color=score<0?'#ff3656':'#42ffb2';
        c.save();c.translate(w/2+(i-4)*gap,h*.903);
        if(p<1){
          const bright=pulse.hit?'#53ffcd':'#ff3963';
          fx.glow(0,0,gap*(1.15-p*.83),bright,.72*(1-p));
          if(!reduced){
            c.fillStyle=pulse.cleared?'#ecffff':bright;
            for(let k=0;k<8;k++){
              const d=gap*(.33+.46*p),a=k*PI/4+p;
              c.fillRect(d*cos(a),d*sin(a),3*(1-p),3*(1-p));
            }
          }
        }
        const scale=reduced?1:1+.39*sin(p*PI)*(1-p);
        c.scale(scale,scale);c.rotate(PI*.25);
        c.fillStyle=filled?color:'#002334b8';c.strokeStyle=filled?(score>0?'#c2ffdf':'#ffbec7'):'#aceaff';
        if(filled){c.shadowColor=color;c.shadowBlur=side*.82;}
        c.lineWidth=1.5;
        c.fillRect(-side/2,-side/2,side,side);
        c.strokeRect(-side/2,-side/2,side,side);
        if(filled){
          // A check or dash keeps the balance readable without colour.
          c.rotate(-PI*.25);c.shadowBlur=0;c.strokeStyle='#032236';
          c.lineWidth=max(1.25,side*.14);c.lineCap='round';c.lineJoin='round';
          c.beginPath();c.moveTo(-side*.29,0);
          if(score>0)c.lineTo(-side*.09,side*.20);
          c.lineTo(side*.29,score>0?-side*.22:0);c.stroke();
        }
        c.restore();
      }
    }
    function runCode(){
      if(phase!=='ready-to-run')return;
      run.hidden=true;stage('execute',labels[7]);cue('run');
    }
    run.addEventListener('click',runCode,options);
    function execute(){
      if(age<(reduced?.075:.133))return;
      if(scan===source.length){
        if(age>.42){stage('final');cue('compile');}
        return;
      }
      const r=rows[scan];
      moveOrb(left+step*source[scan].length,rowY(scan));
      if(faults[scan]){
        r.state='error';stage('repair',labels[8]);cue('error',scan);
      }else{
        r.state='ok';r.since=now;cue('type',scan);scan++;age=0;
      }
    }
    function draw(time){
      // Limit simulation catch-up after a stall so a missed frame never skips an attack.
      const dt=min(.10,max(0,time-last));last=time;now+=dt;age+=dt;
      if(!phase){stage('light');cue('spark');}
      const veil=ease(now/.75);
      c.save();
      c.fillStyle='rgba(0,10,28,'+.19*veil+')';c.fillRect(0,0,w,h);
      if(phase==='panic'){
        if(age<1.88){ink();drawMeter();}
        const done=failure.draw(age);
        c.restore();return done?'lost':false;
      }
      if(phase==='ready-to-run'){
        offset=reduced?1:ease(age/.66);
        // Hold here until the visitor explicitly activates the Run code button.
      }
      if(phase==='execute'||phase==='repair')offset=min(1,offset+dt*2);
      left=mix(base,w*.5-10.5*step,offset);
      if(phase==='light'){
        const t=reduced?1:unit(age/3.15);
        const climb=ease((t-.35)/.44),swing=ease((t-.5)/.43);
        const x=mix(.5*w,base,swing)+w*.043*sin(PI*climb);
        const y=mix(.5*h,.121*h,climb)+(top-.121*h)*ease((t-.805)/.195);
        moveOrb(x,y);
        if(t===1){stage('write');nextLine();}
      }else if(phase==='defend'||phase==='write'||phase==='secured'){
        if(!job)nextLine();
        if(job)type();
        if(phase==='secured'&&!job&&age>1.02&&rows.every(r=>r.state==='written')){
          stage('ready-to-run');cue('ready');
          if(reduced){offset=1;left=w*.5-10.5*step;}
          run.hidden=false;run.focus({preventScroll:true});
        }
      }else if(phase==='execute')execute();
      else if(phase==='repair'&&age>.46){
        if(!job)write(scan,true);
        type();
      }
      if(phase==='final'){
        const done=victory.draw(age,{left,top,step,rowH,font});
        c.restore();return done;
      }
      if(phase!=='light')ink(phase==='write'?ease(age/.35):1);
      if(phase==='defend')defend(dt);
      if(phase==='defend'||phase==='secured'||phase==='panic'){
        bursts=bursts.filter(b=>now-b.t<1.15);
        for(const b of bursts){
          if(reduced)fx.glow(b.x*w,b.y*h,span*.4,'#67fede',.38*(1-ease((now-b.t)/.26)));
          else school.pop({x:b.x*w,y:b.y*h,span,time:now-b.t,id:b.id});
        }
        drawMeter();
      }
      if(phase!=='ready-to-run')spark();
      c.restore();
      return false;
    }
    return {resize,reset,draw};
  };
})();
