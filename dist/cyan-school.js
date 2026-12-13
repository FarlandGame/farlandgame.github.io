// Hand drawn indexed sprites. All motion is quantised on the same pixel
// grid as the artwork, including the hinge of the lower jaw.
(() => {
  'use strict';
  const {PI,round,sin,cos,abs,min,max}=Math;
  const palettes=[
    ['#0c1027','#46153d','#8e1b4b','#d02b48','#f54a50','#ff7d60','#ffb17a','#fff3ba','#50fff7','#07a4ce'],
    ['#0a0c2d','#291552','#4c228e','#713acf','#a456ee','#da84ff','#ffb0f2','#fff6fe','#ffdb62','#ff773e'],
    ['#150f23','#512133','#992e27','#da4c16','#f67f16','#ffad25','#ffda54','#fffbb2','#5effbe','#10b888']
  ];
  const head=[
    '             000000000',
    '          000567776665000',
    '        0067755544555556500',
    '      00565444332223444455500',
    '     0654443322433243324444550',
    '    0544443210644321433323444500',
    '   054432110015543214333223445550',
    '  054110000002454321433332234445500',
    ' 05433078888012544321433322233444450',
    ' 043320880080125433214332211223344430',
    '0541030980000015543213322111122233320',
    '0544320990000025543213221111111222210',
    '0333321099900125443212211111222222110',
    ' 02222210000125443212111345556655410',
    '  011111122243333211123445554433210',
    '   0000001112222211123555543322110',
    '           0001111013454443221100',
    '              00000034443211000',
    '                 01223211000',
    '                  001100'
  ];
  const jaw=[
    '00000000000000000',
    '055554443333322210',
    ' 04677666554432210',
    '  034455555432110',
    '   0022333211000',
    '     0000000'
  ];
  const fin=[
    '   0000000',
    ' 006665544000',
    '05544333332110',
    ' 043322111100',
    '  0345543210',
    '   00233210',
    '     00000'
  ];
  const crests=[
    [
      '    00    00    00',
      '   070   060   050',
      '  0650  0650  0540  00',
      ' 065400064400054300050',
      '0654320644320543200540',
      '0543224433224332224320',
      '043321322211222112210',
      '02211111111111111000'
    ],
    [
      '           000000000',
      '        000766666550',
      '      0076655444330',
      '    007655443342230',
      '   065554433432230',
      ' 06545433432322230',
      '054343342232222230',
      '043323222221111110',
      '021112111111100000'
    ],
    [
      '     0000000000',
      '   007766665550',
      ' 0665544433300',
      '065443322200',
      '05433221100',
      '0432221100',
      '03221111000000000000'
    ]
  ];
  const tails=[
    [
      '        00',
      '      0060',
      '    005650',
      '   0544430',
      '  0543330',
      ' 05423210',
      '04322210',
      '0211110',
      '0122210',
      ' 0233320',
      '  0345320',
      '   0344530',
      '    0023450',
      '      00150',
      '        000'
    ],
    [
      '      0000',
      '    0067650',
      '   0555430',
      '  05444320',
      ' 054432110',
      '0433333430',
      '032211110',
      '012223330',
      '021111110',
      ' 023344430',
      '  02233320',
      '   0323440',
      '    0023550',
      '      00660',
      '        00'
    ],
    [
      '        000',
      '      00760',
      '     06550',
      '    06540',
      '   06530',
      '  05420',
      ' 04320',
      '03210',
      ' 02220',
      '  03430',
      '   03540',
      '    03450',
      '     03460',
      '      00660',
      '        000'
    ]
  ];
  const W=48,H=40,N=12;
  function makeFrame(type,frame,open,fast){
    const map=document.createElement('canvas');
    map.width=W;map.height=H;
    const px=map.getContext('2d',{alpha:true}),color=palettes[type];
    const phase=frame*PI*2/N,beat=sin(phase),lift=round(beat);
    const bend=x=>round((fast?5:3)*(x/45)**2*sin(phase-x*.064));
    const dot=(x,y,n)=>{
      px.fillStyle=n==='W'?'#fffeef':color[n];
      px.fillRect(x,y,1,1);
    };
    function stamp(rows,left,top,warp){
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++){
          if(row[i]===' ')continue;
          const [u,v]=warp?warp(i,j):[i,j];
          dot(left+u,top+v,row[i]);
        }
      });
    }
    const crest=crests[type];
    stamp(crest,13,(type===2?11:10)-crest.length,(i,j)=>[i,j+bend(i+13)+round(beat*i/27)]);
    if(type===1){
      // Two trailing threads of light on the violet sailfin.
      for(let j=0;j<2;j++)for(let i=0;i<19;i++)
        dot(23+i,26+j*3+round(3*sin(phase-i*.3)),i===18?7:5);
    }
    stamp(tails[type],34,10,(i,j)=>[i-round(abs(cos(phase))*i*.22),j+bend(i+34)]);
    // The lower teeth follow the moving lip. Upper fangs remain fixed.
    const gape=i=>round((2+open*1.9)*(1-i/17));
    for(let i=0;i<17;i++){
      const end=22+gape(i);
      for(let j=19;j<=end;j++)dot(2+i,j,j===end-1?1:0);
      if(i===3||i===7||i===11){
        dot(2+i,end-1,7);dot(3+i,end-1,'W');
        if(open>0)dot(3+i,end-2,'W');
      }
    }
    stamp(jaw,2,22,(i,j)=>[i,j+gape(i)]);
    stamp(head,1,6,(i,j)=>[i,j+bend(i)]);
    for(let i=0;i<3;i++){
      const tx=4+4*i,ty=i<2?21:22;
      dot(tx,ty,7);dot(tx+1,ty,'W');dot(tx,ty+1,'W');
      if(!i&&open>0)dot(tx,ty+2,'W');
    }
    // Individual scale patterns. A dark chevron cuts through the back of
    // each gold hunter, while the violet species wears two lines of lamps.
    if(type===2){
      for(let j=0;j<3;j++)for(let k=0;k<6-j;k++){
        const x=21+4*j+round(k*.56),y=9+j+k+bend(x-1);
        dot(x,y,1);dot(x+1,y,2);
      }
    }
    for(let i=0;i<5;i++){
      const x=20+i*3,y=18-round(i*.5)+bend(x-1);
      const pulse=(frame+N-i*2)%N;
      dot(x,y+1,1);dot(x+1,y,5);dot(x,y,pulse<3?7:type===1?6:8);
      if(type===1)dot(x+1,y+2,8);
    }
    // A solid upper lid, dark pupil and bright catchlight remain legible
    // even when the sprite is only 56 CSS pixels across.
    dot(9,14,'W');dot(10,14,'W');dot(9,15,7);
    stamp(fin,17,18+lift,(i,j)=>[i-round((1+cos(phase))*i*.09),j+round((i/12)*beat*2)]);
    if(type===1){
      dot(15,9,7);dot(16,8,7);dot(17,7,6);
    }
    return map;
  }
  window.createCyanSchool=c=>{
    const cache=new Map();
    return function drawFish({x,y,span,time,id,turn=0,bite=0,speed=0}){
      if(span<=0)return;
      const type=id%3,frame=Math.floor(time*(18+type*2)+id*5)%N;
      const open=round(min(1,max(0,bite))*3),fast=speed>.55;
      const key=((type*N+frame)*4+open)*2+Number(fast);
      if(!cache.has(key))cache.set(key,makeFrame(type,frame,open,fast));
      const map=cache.get(key);
      const m=c.getTransform(),yaw=cos(PI*turn);
      const width=max(1,round(m.a*span*(.37+.63*abs(yaw))));
      const height=max(1,round(m.d*span*H/W));
      c.save();
      c.setTransform(yaw<0?-1:1,0,0,1,round(m.a*x+m.e),round(m.d*y+m.f));
      c.imageSmoothingEnabled=false;
      c.drawImage(map,-round(width/2),-round(height/2),width,height);
      c.restore();
    };
  };
})();
