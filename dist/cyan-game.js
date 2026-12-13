// The text is a storyboard, painted as glyphs. No strings are executed.
(() => {
  'use strict';
  const {min,max,sin,cos,PI}=Math;
  const unit=n=>min(1,max(0,n)), mix=(a,b,t)=>a+(b-a)*t;
  function ease(t){t=unit(t);return t*t*(3-2*t);}
  const source=[
    'const sea = {',
    '  light: "gold",',
    '  depth: 2048,',
    '  theme: "cyan",',
    '  waves: true',
    '};',
    'async function go(){',
    '  await dive(sea);',
    '  load("Farland");',
    '  openGate();',
    '}',
    'go();'
  ];
  const faults={3:'  theme: null,',8:'  load(404);'};
  const tokens=source.map(line=>line.match(/"[^"]*"|\w+|\W/g).map(word=>{
    const tint=/^(const|true|async|function|await)$/.test(word)?'#ffaaee':
      /^"/.test(word)?'#88fcca':/^\d/.test(word)?'#ffcd78':
      /^(go|openGate|load|dive)$/.test(word)?'#6deaff':'#daf7ff';
    return {word,tint};
  }));
  const wave=[1,3,0,4,2,7];
  // Small indexed-colour sprites. Tail, fins and jaw are animated independently.
  const body=[
    '           00  00',
    '         003300230',
    '        0344233320',
    '      0002211211000',
    '    00444444333223300',
    '   0445554333223433220',
    '  043344433322344332210',
    ' 03300133433233443211100',
    '0334WW0003332333211122220',
    '044WW0W0343221111122333210',
    ' 033W00033221000011222210',
    '  03333332210333200011100',
    '   WW0W0211034321100000',
    '    W  W01102210005510',
    '         010000455510',
    '        015555553210',
    '       001133221100',
    '          0000000'
  ];
  const jaw=['WW W  W  0','044444555510',' 033355533210','  0011111100'];
  const tail=['      000','    00330','  0034320',' 03343210','03233210','0122210','01333210',' 01333320','  00123420','    001330','      000'];
  const fin=[' 000000','04333210',' 0233210','  011210','    000'];
  const emitter=[
    '   00000','  05WWW50     000',' 05W444450   0W450',
    '05W433344500054430','0543455434WW544330','054353354544543320',
    '054353354522543320','052345542211052210',' 05233322100005510',
    '  0522210     000','   05550','    000'
  ];
  const palettes=[
    ['#180f31','#792155','#d32c60','#ff5366','#ff997e','#ffe7b0'],
    ['#170f3b','#452782','#8a41d1','#bf62ff','#fe9af3','#ffdaef'],
    ['#261632','#9c342d','#de581d','#ff9434','#ffcb47','#fffbb2']
  ];
  function sprite(rows,pal){
    const map=document.createElement('canvas');
    map.width=max(...rows.map(r=>r.length));map.height=rows.length;
    const px=map.getContext('2d');
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v===' ')return;
      px.fillStyle=v==='W'?'#fffeef':pal[v];px.fillRect(x,y,1,1);
    }));
    return map;
  }

  window.createCyanGame=function({c,fx,shatter,screen,labels,reduced,end,options,setStage,cue}){
    const run=screen.querySelector('[data-cyan-run]'), message=screen.querySelector('.cyan-message');
    const school=palettes.map(p=>[body,jaw,tail,fin].map(piece=>sprite(piece,p)));
    const launcher=sprite(emitter,['#051531','#084586','#006cbb','#02a6df','#0fe9f3','#a7fff5']);
    let w,h,font,step,rowH,left,top,rail,span,size,base,offset;
    let last,now,phase,age,spawn,damage,hits,fish,shots,ripples,outcomes;
    let rows,job,orb,history,defenseAt,scan,aim,gun,held,cooldown,popped;

    function resize(width,height){
      w=width;h=height;
      top=h*(h<500?.235:.265);
      rowH=h*.495/(source.length-1);
      font=min(38,rowH*.81,w*(w<620?.038:.0315));
      c.save();
      c.font=codeFont();
      step=c.measureText('0').width;
      c.restore();
      base=w*(w<620?.085:.10);
      rail=base+step*20+min(w*.064,rowH*1.7);
      span=min(rowH*3.1,w*.136);
      size=min(w*.106,rowH*2.1);
      if(orb){orb.x*=w/(orb.w||w);orb.y*=h/(orb.h||h);orb.w=w;orb.h=h;history=[];}
    }
    function stage(name,label){
      phase=name;age=0;setStage(name);
      message.hidden=!label;
      message.textContent=label||'';
    }
    function reset(){
      last=now=age=spawn=damage=hits=scan=offset=0;
      defenseAt=null;job=null;phase='';popped=held=false;
      aim=gun=.5;cooldown=-1;
      rows=source.map(()=>({n:0,state:'empty',since:0}));
      fish=[];shots=[];ripples=[];outcomes=[];history=[];orb=null;
      message.hidden=run.hidden=true;
      delete screen.dataset.repelled;
      delete screen.dataset.bites;
    }
    const rowY=i=>top+i*rowH;
    function moveOrb(x,y){
      orb={x,y,w,h,t:now};
      if(!reduced)history.push(orb);
      history=history.filter(p=>now-p.t<.37);
    }
    function spark(){
      if(!orb)return;
      const {x,y}=orb,r=min(w*.022,max(6,font*.51))*(1+.07*sin(8*now));
      c.save();
      c.globalCompositeOperation='lighter';
      for(let i=1;i<history.length;i++){
        const a=history[i-1],b=history[i],p=1-(now-b.t)/.37;
        c.strokeStyle='#ffae27';c.globalAlpha=.68*p*p;c.lineWidth=max(.5,r*.73*p);
        c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
        c.fillStyle='#ffdb75';
        c.fillRect(a.x+sin(57*a.t)*r*1.4,a.y-(now-a.t)*r*3,2,2);
      }
      fx.glow(x,y,r*6.4,'#ffb300',.84);
      fx.glow(x,y,r*2.5,'#ffbd06',1);
      c.globalAlpha=1;c.fillStyle='#fff9ab';
      c.beginPath();c.arc(x,y,r*.68,0,PI*2);c.fill();
      c.fillRect(x-r*2.4,y-.6,r*4.8,1.2);
      c.restore();
    }
    function write(i,repair=false){
      rows[i].state='writing';rows[i].n=0;
      job={i,repair,x:orb.x/w,y:orb.y/h,start:now,travel:reduced||(!i&&!repair)?0:.235};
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
        moveOrb(mix(x*w,left,p),mix(y*h,rowY(i),p)-rowH*.53*sin(PI*p));return;
      }
      const n=(elapsed-travel)*(reduced?76:repair?34:27);
      const count=min(source[i].length,Math.floor(n));
      if(count!==r.n&&count%2===1)cue('type',count+i);
      r.n=count;
      moveOrb(left+min(n,r.n+.9,source[i].length)*step,rowY(i));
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
          const g=c.createLinearGradient(left-step*3,0,left+21*step,0);
          g.addColorStop(0,mark+(bad?'46':'25'));g.addColorStop(1,mark+'00');
          c.fillStyle=g;c.fillRect(left-step*3,y-rowH*.47,24*step,rowH*.94);
          c.fillStyle=mark;c.fillRect(left-step*3,y-rowH*.42,max(1.35,font*.077),.84*rowH);
        }
        c.globalAlpha=opacity*(row.state==='empty'?.23:bad||good?.98:.64);
        c.fillStyle=mark;
        c.fillText(good?' ✓':bad?' !':String(i+1).padStart(2,'0'),left-step*2.68,y,2*step);
        c.globalAlpha=opacity;
        if(row.state==='error'){c.fillText(faults[i],left,y);continue;}
        if(row.state==='missing'){
          for(let k=0;k<source[i].length;k++){
            c.globalAlpha=1-unit(pulse*3.5);
            c.fillRect(left+k*step-pulse*font*3,y+sin(k*64)*pulse*font*4,step*.56,step*.6);
          }
          c.globalAlpha=1;continue;
        }
        let j=0;
        for(const {word,tint} of tokens[i]){
          if(j>=row.n)break;
          c.fillStyle=good?mark:tint;
          c.fillText(word.slice(0,row.n-j),left+j*step,y);
          j+=word.length;
        }
      }
      c.restore();
    }

    function drawFish(f){
      const [torso,teeth,tailMap,flipper]=school[f.id%3];
      const beat=sin(now*13+f.id*7),turn=unit((now-(f.leave??now))/.25);
      const bite=f.leave===undefined?ease((f.p-.82)/.17):0;
      const scale=span/34;
      c.save();
      c.translate(f.x,f.y);
      c.scale(f.leave===undefined?scale:scale*cos(turn*PI),scale);
      c.rotate(.044*beat);
      c.translate(-16,-9);
      c.imageSmoothingEnabled=false;
      c.drawImage(tailMap,23,5+Math.round(beat*1.5),9+beat*2.7,10);
      c.drawImage(torso,0,0);
      c.drawImage(flipper,13,11+Math.round(beat));
      c.translate(10,14);c.rotate(-.07-.08*beat-.48*bite);
      c.drawImage(teeth,-9,-1);
      c.restore();
      if(f.leave!==undefined)return;
      c.save();
      for(let j=0;j<4;j++){
        const d=(j*.25+now*1.1)%1;
        fx.bubble(f.x+span*(.42+.5*d),f.y+span*(.09*sin(17*j)-d*.2),span*(.025+j*.009),.6*(1-d));
      }
      c.restore();
    }
    function repel(f,hit){
      f.leave=now;f.origin=f.x/w;outcomes[f.id]=hit;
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
      aim=max(.2,min(.8,e.clientY/h));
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
        e.preventDefault();aim=max(.2,min(.8,aim+(e.key==='ArrowUp'?-1:1)*rowH/h));
      }
    },options);
    window.addEventListener('keyup',e=>{if(e.code==='Space')release();},options);
    function defend(dt){
      if(spawn<wave.length&&now-defenseAt>=spawn*1.22&&rows[wave[spawn]].state==='written'){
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
      c.save();c.imageSmoothingEnabled=false;
      const kick=unit((cooldown-now)*5);
      fx.glow(railX,gun*h,size,'#04cfff',.45);
      c.drawImage(launcher,railX-size*(.38+.10*kick),gun*h-size/3,size,size*.667);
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
          const endX=left+(source[f.line].length-1)*step+span*.38;
          f.p=unit((now-f.start)/(3.3-.16*(f.id%3)));
          f.x=mix(w+span*.53,endX,f.p);
          f.y=rowY(f.line)+sin(8*now+f.id)*rowH*.43*(1-f.p);
          if(f.p>=1)repel(f,false);
        }else{
          const d=unit((now-f.leave)/.78);
          f.x=mix(f.origin*w,w+span,ease(d));
          f.y=rowY(f.line)+sin(d*PI)*rowH*1.4;
        }
        drawFish(f);
      }
      for(const b of ripples){
        const age=now-b.t;
        if(b.hit)fx.burst(b.x*w,b.y*h,span*.29,age);
        else fx.glow(b.x*w-span*.36,b.y*h,span,'#ff3344',1-unit(age*3));
      }
      ripples=ripples.filter(r=>now-r.t<.8);
      fish=fish.filter(f=>f.leave===undefined||now-f.leave<.78);
      // One diamond for each attacker, coloured by the outcome.
      for(let i=0;i<wave.length;i++){
        c.save();c.translate(w/2+(i-2.5)*font*1.22,h*.87);c.rotate(.7854);
        const a=font*.51;
        c.strokeStyle='#befaff';c.lineWidth=1.5;
        if(i in outcomes){
          c.fillStyle=outcomes[i]?'#5affca':'#ff7165';c.fillRect(-a/2,-a/2,a,a);
        }else c.strokeRect(-a/2,-a/2,a,a);
        c.restore();
      }
      if(spawn===wave.length&&!fish.length&&rows.every(r=>r.state==='written')){
        held=false;stage('ready-to-run');run.hidden=false;run.focus({preventScroll:true});
      }
    }
    run.addEventListener('click',()=>{
      if(phase!=='ready-to-run')return;
      run.hidden=true;stage('execute',labels[7]);cue('run');
    },options);
    function execute(){
      if(age<(reduced?.09:.18))return;
      if(scan===source.length){
        if(age>.42)stage('final');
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
      if(!phase)stage('light');
      const veil=ease(now/.75);
      c.save();
      c.fillStyle='rgba(0,10,28,'+.48*veil+')';c.fillRect(0,0,w,h);
      if(phase==='ready-to-run')offset=ease(age/.66);
      if(phase==='execute'||phase==='repair')offset=min(1,offset+dt*2);
      left=mix(base,w*.5-9*step,offset);
      if(phase==='light'){
        const t=reduced?1:unit(age/2.2);
        const x=mix(.5*w,base,ease((t-.3)/.49));
        const y=mix(.5*h,.17*h,ease((t-.12)/.5))+(top-.17*h)*ease((t-.77)/.23);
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
        const p=unit(age/(reduced?1.35:2.7));
        if(p<.56)ink(1-ease((p-.27)/.29));
        shatter.final(w*.5,h*.5,p);
        if(!popped&&p>=.56){cue('final');popped=true;}
        end.style.opacity=ease((p-.79)/.21);
        c.restore();
        return p>=1;
      }
      if(phase!=='light')ink();
      if(phase==='defend')defend(dt);
      if(phase!=='ready-to-run')spark();
      c.restore();
      return false;
    }
    return {resize,reset,draw};
  };
})();