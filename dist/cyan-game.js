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
    '  sound: "violin"',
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
  const wave=[1,4,0,7,3,10];
  window.createCyanGame=function({c,fx,shatter,screen,labels,reduced,options,setStage,cue,reveal,drawScene,rotate}){
    const run=screen.querySelector('[data-cyan-run]'),message=screen.querySelector('.cyan-message');
    const victory=window.createCyanVictory({c,fx,screen,cue,source,drawScene,rotate,shatter,reduced});
    const school=window.createCyanSchool(c);
    const failure=window.createCyanFailure({c,fx,screen,cue,reduced,reveal,setStage});
    let w,h,font,step,rowH,left,top,rail,span,size,base,offset;
    let last,now,phase,age,spawn,damage,hits,fish,shots,ripples,outcomes;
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
    }
    function reset(){
      failure.reset();
      victory.reset();
      last=now=age=spawn=damage=hits=scan=offset=0;
      defenseAt=null;job=null;phase='';held=false;
      aim=gun=.5;cooldown=-1;
      rows=source.map(()=>({n:0,state:'empty',since:0}));
      fish=[];shots=[];ripples=[];outcomes=[];history=[];orb=null;
      message.hidden=run.hidden=true;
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
    function write(i,repair=false){
      rows[i].state='writing';rows[i].n=rows[i].progress=0;
      job={i,repair,x:orb.x/w,y:orb.y/h,start:now,travel:reduced||(!i&&!repair)?0:repair?.37:.22};
    }
    function nextLine(){
      const bitten=rows.findIndex(r=>r.state==='missing');
      if(bitten>=0){
        if(now-rows[bitten].since>.29)write(bitten,true);
        return;
      }
      const next=rows.findIndex(r=>r.state==='empty');
      if(next>=0)write(next);
    }
    function type(){
      const {i,x,y,start,travel,repair}=job;
      const r=rows[i],elapsed=now-start;
      if(elapsed<travel){
        const p=ease(elapsed/travel);
        const arc=sin(PI*p);
        moveOrb(mix(x*w,left,p)-arc*step*.74,mix(y*h,rowY(i),p)-rowH*(repair?2.16:1.04)*arc);return;
      }
      const letters=(elapsed-travel)*(reduced?88:repair?43:32);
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
        defenseAt=now;stage('defend',labels[6]);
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
        const bad=row.state==='error'||row.state==='missing',good=row.state==='ok';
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
        if(row.state==='missing'){
          // Loose glyphs are pulled into the closing jaws from right to left.
          for(let k=0;k<source[i].length;k++){
            const p=unit(pulse*3.2+k/source[i].length*.45);
            c.globalAlpha=1-p*p;
            c.save();
            c.translate(left+step*mix(k,source[i].length-1,ease(p)),y+sin(k*64)*sin(p*PI)*rowH*1.3);
            c.rotate(p*sin(k*8)*3);c.scale(1-p*.45,1-p*.45);
            c.fillText(source[i][k],0,0);c.restore();
          }
          c.globalAlpha=1;continue;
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

    function drawFish(f){
      const leaving=f.leave!==undefined;
      const turn=leaving?ease((now-f.leave)/.34):0;
      const bite=ease((f.p-.76)/.195)*(leaving?1-ease((now-f.leave)/.127):1);
      const speed=leaving?1:.24+.68*ease((f.p-.6)/.32);
      school({x:f.x,y:f.y,span,time:now,id:f.id,turn,bite,speed});
      if(leaving)return;
      c.save();
      for(let j=0;j<4;j++){
        const d=(j*.25+now*1.1)%1;
        fx.bubble(f.x+span*(.42+.5*d),f.y+span*(.09*sin(17*j)-d*.2),span*(.025+j*.009),.6*(1-d));
      }
      c.restore();
    }
    function repel(f,hit){
      f.leave=now;f.origin=f.x/w;f.fromY=f.y/h;outcomes[f.id]=hit;
      if(hit){
        hits++;screen.dataset.repelled=hits;cue('repel',hits);
      }else{
        const r=rows[f.line];r.state='missing';r.n=0;r.since=now;
        damage++;screen.dataset.bites=damage;cue('bite',f.line);
      }
      ripples.push({t:now,x:f.x/w,y:f.y/h,hit});
    }
    function shoot(){
      if(phase!=='defend'||now<cooldown)return;
      const target=fish.filter(f=>f.leave===undefined&&f.y!==undefined)
        .sort((a,b)=>Math.abs(a.y/h-aim)-Math.abs(b.y/h-aim))[0];
      const aligned=target&&Math.abs(target.y/h-aim)<max(.072,span/h*.7);
      if(aligned)aim=target.y/h;
      gun=aim;cooldown=now+.19;
      shots.push({x:rail/w,y:gun,direction:aligned&&target.x<rail?-1:1});cue('shot');
    }
    function point(e){
      if(phase!=='defend'||e.target.closest('button'))return;
      aim=max(.16,min(.85,e.clientY/h));
      if(e.type==='pointerdown'){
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
      if(phase!=='defend'||e.target.closest?.('button'))return;
      if(e.code==='Space'){e.preventDefault();held=true;shoot();}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();aim=max(.16,min(.85,aim+(e.key==='ArrowUp'?-1:1)*rowH/h));
      }
    },options);
    window.addEventListener('keyup',e=>{if(e.code==='Space')release();},options);
    function defend(dt){
      if(spawn<wave.length&&now-defenseAt>=spawn*1.91&&rows[wave[spawn]].state==='written'){
        fish.push({id:spawn,line:wave[spawn],start:now});spawn++;
      }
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
        s.x+=dt*1.12*s.direction;
        c.save();fx.glow(s.x*w,s.y*h,size*.36,'#37ebff',.72);
        fx.bubble(s.x*w,s.y*h,size*.21,1);
        fx.bubble(s.x*w-s.direction*size*.29,s.y*h+3,size*.073,.65);c.restore();
        for(const f of fish){
          if(f.leave!==undefined||f.x===undefined)continue;
          if(Math.abs(f.y-s.y*h)<span*.36+size*.22&&f.x+span*.43>=min(prior,s.x)*w&&f.x-span*.45<=max(prior,s.x)*w){
            repel(f,true);s.x=2;break;
          }
        }
      }
      shots=shots.filter(s=>s.x<1.1&&s.x>-.1);
      for(const f of fish){
        if(f.leave===undefined){
          const endX=left+(source[f.line].length-1)*step+span*.43;
          f.p=unit((now-f.start)/(3.71-.14*(f.id%3)));
          const glide=f.p*.83+.17*ease((f.p-.81)/.19);
          const wave=f.id*2.15+f.p*PI*2.68;
          f.x=mix(w+span*.55,endX,glide)+sin(wave)*span*.09*(1-f.p);
          f.y=rowY(f.line)+sin(PI*f.p)*(sin(wave)*span*.35+h*.04)
            +span*.056*sin(now*7+f.id)*(1-f.p);
          if(f.p>=1)repel(f,false);
        }else{
          const d=unit((now-f.leave)/1.02);
          f.x=mix(f.origin*w,w+span,ease((d-.11)/.89));
          f.y=f.fromY*h+sin(d*PI)*span*(f.id%2?.63:-.58);
        }
        drawFish(f);
      }
      for(const b of ripples){
        const age=now-b.t;
        if(b.hit)fx.burst(b.x*w,b.y*h,span*.29,age);
        else fx.glow(b.x*w-span*.36,b.y*h,span,'#ff3344',1-unit(age*3));
      }
      ripples=ripples.filter(r=>now-r.t<.8);
      fish=fish.filter(f=>f.leave===undefined||now-f.leave<1.02);
      drawDamage();
      if(damage===wave.length){
        held=false;stage('panic');cue('panic');
        return;
      }
      if(spawn===wave.length&&!fish.length&&rows.every(r=>r.state==='written')){
        held=false;stage('ready-to-run');run.hidden=false;run.focus({preventScroll:true});
      }
    }
    function drawDamage(){
      for(let i=0;i<wave.length;i++){
        const gap=min(w*.059,max(18,font*1.57));
        c.save();c.translate(w/2+(i-2.5)*gap,h*.903);c.rotate(.7854);
        const a=gap*.433;
        c.strokeStyle='#befaff';c.lineWidth=1.5;
        if(i in outcomes){
          c.fillStyle=outcomes[i]?'#5affca':'#ff334d';
          c.shadowBlur=a;c.shadowColor=c.fillStyle;c.fillRect(-a/2,-a/2,a,a);
          c.strokeStyle=outcomes[i]?'#adffe6':'#ff949a';c.strokeRect(-a/2,-a/2,a,a);
        }else c.strokeRect(-a/2,-a/2,a,a);
        c.restore();
      }
    }
    run.addEventListener('click',()=>{
      if(phase!=='ready-to-run')return;
      run.hidden=true;stage('execute',labels[7]);cue('run');
    },options);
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
        if(age<1.88){ink();drawDamage();}
        const done=failure.draw(age);
        c.restore();return done?'lost':false;
      }
      if(phase==='ready-to-run')offset=ease(age/.66);
      if(phase==='execute'||phase==='repair')offset=min(1,offset+dt*2);
      left=mix(base,w*.5-10.5*step,offset);
      if(phase==='light'){
        const t=reduced?1:unit(age/3.15);
        const climb=ease((t-.35)/.44),swing=ease((t-.5)/.43);
        const x=mix(.5*w,base,swing)+w*.043*sin(PI*climb);
        const y=mix(.5*h,.121*h,climb)+(top-.121*h)*ease((t-.805)/.195);
        moveOrb(x,y);
        if(t===1){stage('write');nextLine();}
      }else if(phase==='defend'||phase==='write'){
        if(!job)nextLine();
        if(job)type();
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
      if(phase!=='ready-to-run')spark();
      c.restore();
      return false;
    }
    return {resize,reset,draw};
  };
})();