// The cabin's simulated desktop. Painted in a 64-unit grid; each SVG owns
// its gradients so desktop, taskbar and Explorer can coexist or be removed.
let serial=0;
const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line=(d,color,width=1)=>path(d,'none',color,width);
const oval=(cx,cy,rx,ry,fill,stroke='none',width=1)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const turn=(a,shape,x=32,y=32)=>`<g transform="rotate(${a} ${x} ${y})">${shape}</g>`;
const fade=(alpha,shape)=>`<g opacity="${alpha}">${shape}</g>`;
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
export function icon(name){
 const prefix='vpc'+(++serial)+'-',defs=[];
 function ramp(colors,axis='0 0 0 1'){
  const id=prefix+defs.length,[x,y,X,Y]=axis.split(' ');
  const tag=axis?'linearGradient':'radialGradient';
  const list=colors.split(' ');
  defs.push(`<${tag} id="${id}"${axis?` x1="${x}" y1="${y}" x2="${X}" y2="${Y}"`:''}>`+
   list.map((code,i)=>{
    const [color,opacity=1]=code.split('/');
    return `<stop offset="${i/(list.length-1)}" stop-color="#${color}" stop-opacity="${opacity}"/>`
   }).join('')+`</${tag}>`);
  return 'url(#'+id+')'
 }
 const under=(x=32,y=57,w=31,h=5)=>oval(x,y,w,h,ramp('021327/.55 021327/.35 021327/0',''));
 const across='0 0 1 0',diag='0 0 1 1';
 let art='';
 if(name==='folder'||name==='run'){
  art=under(30,56,31,6)+
   path('M9 6Q9 3 12 4L29 8Q31 8.5 32 11L33 14 48 17Q50 17.5 50 20L48 51 15 59Q9 60 9 56Z',ramp('fff595 ffc549 f9a725 eb800a'),'#a56710',1.2)+
   line('M10.5 54V6L29 9.8 32 15.5 47 18.5','#ffffbe',1.6)+
   path('M12.5 9 47 16V49L13 56Z',ramp('f8ffff cbd7ea 859bb7',diag),'#a98d63')+
   path('M14 14 17 14 17 9 51 16 49 50 14 57Z',ramp('ffffff eef5ff b8c9dd',diag),'#91a0b4')+
   path('M15 17 19 17 19 13 54 19 50 50 14 57Z','#fff','#a9bcd0')+
   path('M10 56Q13 60 14 53L18 20Q18.5 17.5 21 18L34 19 37 17Q38 16 40 16L56 18.5Q59 19 58 22L51 50Q50 52 48 52.5L15 59Q10 60 10 56Z',ramp('fff9ab ffe47c ffd356 ffb226 f4960d',diag),'#b6760e',1.2)+
   path('M15 56L19.5 20 35 20.5 39 17.5 56.8 20 49 50.5Z',ramp('fffed6 fff28a ffdb57 ffc340',diag))+
   line('M15.5 55.5 19.7 20 35 20.5 39 17.5 56.5 20','#fffee2',1.5)+
   fade(.42,line('M18 54 48 48.5 54 23','#fffe97',1.3));
  if(name==='run')art+=
   oval(47,47,15.5,15.5,ramp('fbffff a9bbca 788e9d'),'#446076')+
   oval(47,47,13.4,13.4,ramp('d5fd72 69be30 219400 066322 7ccc09'),'#236a0d')+
   path('M43 39L55 47 43 55Z','#fff','#215615',1.1)+
   fade(.35,oval(47,41.5,10,6,'#fff'))
 }else if(name==='bin'){
  const metal=ramp('8ea4c1 ffffff c3e4fb 91b3d7 cfe6f4 ffffff 84a1be',across);
  const body='M8 12C8 2 56 2 56 12L50 53C49 62 15 62 14 53Z';
  const tri=path('M20 27L26 17Q28 14 32 15H35Q38 15 40 18L43 23 46 21 44 30 35 28 38 26 32 17 26 30Z',ramp('9cea73 2eac2c 087332',diag),'#056133',.85);
  art=under(32,57,25,6)+
   path(body,ramp('bed6eb/.9 e8f4fc/.57 82acca/.38 79addf/.41 e1f8ff/.7 84accd/.8',across),'#4479a0')+
   oval(32,13,22.7,6.8,ramp('577391/.86 243a64/.65 78c3f5/.55'),'#bad9fa')+
   oval(32,52,17,5,ramp('d3f6ff 76a7cc 679cc0'),'#9cb8cf')+
   path('M15 43L19 39 33 44 42 38 50 42 47 52 36 56 21 54Z',ramp('d6e6ef 8ca0bd 55779c'),'#819ab0')+
   path('M15 44L24 38 30 45 35 44 37 49 45 46 47 50 43 54 26 56 19 52Z','#eef9ff')+
   path('M19 52L25 46 24 38 30 45 26 56ZM37 49L44 46 40 54 30 54Z','#b5cce2')+
   path('M8 12C8 22 56 22 56 12L50 53Q32 65 14 53Z',ramp('bedbf6/.37 ffffff/.65 ffffff/.18 8bcfff/.16 5c9cdb/.23 c6eaff/.68 709dd2/.36',across))+
   line('M12 17L17.5 52M52.5 17L48 48','#e5faff',1.4)+
   line('M15 53C17 60 47 60 49 53',metal,2.5)+
   '<g transform="translate(5 5.7) scale(.84)">'+tri+turn(120,tri)+turn(240,tri)+'</g>'+
   oval(32,12,24,7.7,'none','#516989',3.5)+
   oval(32,12,24,7.7,'none',metal,2.5)+
   line('M10 9.5C14 3 49 2.5 54 9.5M16 18Q32 22 48 18','#f9fdff',1.2)
 }else if(name==='computer'){
  art=under(32,53,32,7)+
   path('M34 11L47 4 61 7 61 48 46 53 34 50Z',ramp('8d9ca6 293341 030613',diag),'#061120',1.4)+
   path('M34 11L47 4 61 7 48 14Z',ramp('d7dfe5 4c5f77',across))+
   path('M48 14L61 7 61 48 48 53Z',ramp('0e111c 3c444c 141922',across),'#0b1421')+
   line('M50 17L59 12M50 20L59 15','#05090c',2)+
   line('M50 18L59 13M50 21L59 16','#889495',.55)+
   oval(54,27,2.2,2.5,'#9dfaff','#37adff')+
   repeat(4,i=>line('M51 '+(40+i*2.5)+'l8 -3','#040817',1))+
   path('M20 41H30L31 50 40 53V56L25 60 11 56V53L20 51Z',ramp('0d121b 6e8597 1a202e 404b55',across),'#050815')+
   path('M11 53L20 51 30 50 40 53 25 57Z',ramp('293241 94a9b9 495564',across))+
   path('M20 42L30 44V52L22 54 20 52Z',ramp('080b14 586772 1b2435',across))+
   path('M2 12Q2 9 6 9L44 13Q47 13 47 16L47 44Q47 46 43 46L5 49Q2 49 2 47Z',ramp('7c94a8 292e37 0a0d15 0d101a',diag),'#060b12',1.4)+
   path('M5 13L43 16V41L5 44Z',ramp('0068b4 089fea 30d3ec 0079c1 083e9e',diag),'#0e1b26')+
   path('M5 38C17 17 24 39 43 22V27C23 40 16 23 5 42Z',ramp('cef984 48c685 98eff2',diag))+
   line('M6 40C18 21 30 39 42.5 23','#c5fff3',1.1)+
   fade(.22,path('M5 13L39 16Q16 19 5 36Z','#fff'))+
   line('M4 46.6L44 43.5','#5a6a7c',1.4)+oval(40,43.8,1.4,.8,'#7cfc42')
 }else if(name==='notes'){
  art=under()+turn(8,
   path('M9 9H53V57H9Z',ramp('46a4ea 107bb7 055085'),'#143955',1.5)+
   path('M10 12H52V53L49 56H10Z',ramp('ffffff a3b9c9'),'#71899b')+
   path('M10 8H52V44L43 53H10Z',ramp('72c0f0 eaf7ff ffffff f2faff'),'#4c7ba4')+
   repeat(7,i=>line('M13 '+(20+i*4.6)+'h'+(i>5?30:36),'#91b4d1',1.1))+
   line('M18 16V52','#f294a0')+
   path('M43 53L42 44H52Z',ramp('ebf8ff 97c0e6',diag),'#7d99b3')+
   repeat(7,i=>oval(14+i*5.5,11.5,1.7,1.8,'#223642')+line('M'+(14+i*5.5)+' 11V6Q'+(14+i*5.5)+' 3 '+(16+i*5.5)+' 5V8','#465667',2.6)+line('M'+(14+i*5.5)+' 10V6','#fff',.9)))+
   turn(37,
    path('M38 10Q38 8 40 8H45Q47 8 47 10V48L42.5 59 38 48Z',ramp('e79518 ffe189 fcd33a ef7500',across),'#9b5616',1.2)+
    path('M38 47L41 49 44 47 47 48 42.5 59Z','#ffdcb4','#87502f',.7)+
    path('M40 54H45L42.5 59Z','#1a2638')+
    path('M38 9Q38 7 40 7H45Q47 7 47 9V14H38Z',ramp('bf4348 fca39e e7444c',across),'#953534')+
    path('M37.5 13H47.5V18H37.5Z',ramp('65798c fcffff 7389a2',across),'#516270'),42,32)
 }else if(name==='game'){
  const lens=ramp('060910 36455c 0e1523 000203',diag);
  art=under(32,59,28,5)+
   path('M7 59V47H14V43H47V46H55V50H58V59Z',ramp('25283b 0a0c16 232a3b',across),'#070818',2)+
   path('M20 43L31 59 41 43Z','#f4fbff')+
   path('M25 46H36L33 50 35 59H27L29 50Z','#ed2349')+
   path('M10 31V14L21 7 52 11V40L43 46H17L13 41V38H10Z',ramp('ffe5ad ffda9f ffa777'),'#431922',2)+
   path('M43 18L52 13V40L43 46Z','#bf644f')+
   path('M6 23V11H12V6H25V3H42V6H51V11H56V30H51V34H46V24H39V17H34V21H23V18H17V23Z',ramp('454a58 0c0b12 212230 0c0c12',diag),'#0a0915',2)+
   path('M8 17V13H14V9H30V12H19V15H14V17ZM34 10H45V13H34Z','#565875')+
   path('M8 25H43L51 23V28L44 30V34H41V37H31V34H28V30H24V34H21V37H11V34H8Z','#030612')+
   path('M10 27H22V33H20V35H12V33H10ZM30 27H42V33H40V35H32V33H30Z',lens)+
   path('M12 32L16 28H20L16 32ZM31 32L35 28H39L35 32Z',ramp('ffffff 78ceee 6398cc'))+
   path('M23 41H32V39H35V42H32V43H23Z','#833e2f')+
   path('M12 52H18V55H12Z','#ed2349')
 }else if(name==='flag'){
  const shades=['a31c0c ff511d ffa34b f3340c c0230a','7bb81e bdea37 85c306 61a608 a3d928','1343b9 1a89ec 4cc8ff 0189f1 0044b9','ea9600 ffd01d f5a500 ffcd0b fffe4f'];
  art=repeat(4,i=>{
   const right=i%2;
   const d=right?'M36 10C43 13 50 16 61 10L55 33C45 38 37 35 30 32Z':'M12 9Q22 3 33 9L27 31Q16 26 6 31Z';
   return `<g transform="translate(${i>=2?'-6 25':'0 0'})">`+
    path(d,ramp(shades[i],across),'#332332',.75)+
    fade(.3,path(d,ramp('ffffff ffffff/.2 000000/.5')))+
    fade(.53,line(right?'M36.6 11.5Q49 18 59.5 11.5':'M12.6 10Q21 5 32 9.7','#fff',1.1))+'</g>'
  })
 }else if(name==='photo'){
  const border=ramp('fff f6f8fc c2d1e5',diag);
  art=under()+
   turn(13,path('M7 8H54V48H7Z',border,'#4c6377')+path('M10 11H51V45H10Z',ramp('458db9 fff3ad a7de65 488b33')))+
   turn(-10,path('M5 15H56V55H5Z',border,'#273f5c',1.2)+
    path('M8 18H53V52H8Z',ramp('212c85 855fd0 ffb8aa c7cbf0'),'#425578')+
    oval(39,28,6.5,6.5,'#fffde9')+
    path('M8 38L19 30 26 36 31 29 44 41 53 36V52H8Z','#7465b3')+
    path('M25 35L31 29 38 35 31 32 30 35 28 33Z','#fef5fc')+
    path('M8 41L17 38 37 45 53 37V52H8Z','#362e74')+
    path('M8 45H53V52H8Z',ramp('f5a0b1 6469c7 586ad0'))+
    line('M33 46H42M36 48H44M29 50H38','#ffdaae')+
    repeat(4,i=>`<g transform="translate(${[13,20,25,49][i]} 52) scale(${[1.22,.94,.62,.85][i]})">`+
     path('M0 -17L4 -10H2L5 -6H3L6 -2H1V0H-1V-2H-6L-3 -6H-5L-2 -10H-4Z','#0e1a46')+'</g>')+
    fade(.18,path('M8 18H53L8 42Z','#fff')))
 }else if(name==='error'){
  const cross='M21 15L32 26 43 15 49 21 38 32 49 43 43 49 32 38 21 49 15 43 26 32 15 21Z';
  art=under(32,58,29,5)+
   oval(32,32,29,29,ramp('ff9680 f12516 d50000 b90000 780408'),'#850606',1.6)+
   oval(32,32,27,27,ramp('ff7566 eb1a15 e30004 ca0000 f7411b ff8761'),'#ffa491')+
   path(cross,ramp('ffffff fffbfd dce7ee'),'#a21313',1.2)+
   fade(.39,oval(32,20,22,13,ramp('ffffff ffffff/.41 ffffff/0')))
 }else if(name==='sound'||name==='mute'){
  const waves='M37 21Q47 32 37 43M44 15Q59 32 44 49M51 9Q72 32 51 55';
  art=path('M3 22H13L29 8V56L13 42H3Z',ramp('fff e3f1ff b6c8e7 fff',diag),'#112344',2.6)+
   line('M13 23V41','#516e96',2)+
   (name==='sound'?line(waves,'#1b2c44',6.2)+line(waves,'#fff',3.8):
    oval(46,38,16,16,ramp('ffab91 ff230d b50914'),'#fff',2)+line('M38 30L54 46M54 30L38 46','#fff',4))
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${art}</svg>`
}
