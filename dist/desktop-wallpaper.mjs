// The sky and the emblem have separate coordinate systems so the light trails
// can still reach the edges on a portrait monitor without stretching the panes.
export function wallpaper(canvas) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height
  const { PI, cos, sin } = Math
  let seed = 766
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  function colors(g, stops) {
    stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col))
    return g
  }
  const linear = (x,y,a,b,...cols) => colors(c.createLinearGradient(x,y,a,b),cols)
  const radial = (x,y,r,...cols) => colors(c.createRadialGradient(x,y,0,x,y,r),cols)
  function fill(col) { c.fillStyle = col; c.fill() }
  function ink(col, width) { c.lineWidth = width; c.strokeStyle = col; c.stroke() }
  function dot(x,y,r,col) {
    c.beginPath(); c.arc(x,y,r,0,2*PI); fill(col)
  }
  function halo(x,y,r,col) {
    dot(x,y,r,radial(x,y,r,col,col.slice(0,7)+'00'))
  }
  function arc(x,y,...p) {
    c.beginPath(); c.moveTo(x,y)
    for(let i=0; i<p.length; i+=6) c.bezierCurveTo(...p.slice(i,i+6))
  }
  function star(x,y,r) {
    halo(x,y,r*1.6,'#efffff8a')
    for(let i=0; i<4; i++){
      const a = i*PI/2
      c.beginPath()
      c.ellipse(x+r*cos(a)*.6,y+r*sin(a)*.6,r*.44,r*.145,a,0,2*PI)
      fill('#ffffffda')
    }
    dot(x,y,r*.13,'#fff')
  }
  function glint(curve,gradient,width) {
    c.save(); arc(...curve)
    for(const [s,a] of [[10,.04],[5,.07],[3,.11],[1.8,.26],[1,.85]]){
      c.globalAlpha = a
      ink(gradient,width*s)
    }
    c.restore()
  }

  c.save()
  c.setTransform(w/1600,0,0,h/1000,0,0)
  c.fillStyle = linear(0,0,0,1000,'#053376','#00459d','#005bca','#0062d6','#0045b0')
  c.fillRect(0,0,1600,1000)
  c.fillStyle = radial(748,649,910,'#18b9ff','#13a9fb','#0083ff','#0054db92','#00237700')
  c.fillRect(0,0,1600,1000)
  halo(454,843,608,'#57feffed')
  halo(868,515,380,'#7edfff4a')
  // Distant oblique shafts and wisps of light.
  arc(231,985,665,618,1182,116,1490,-44,1463,-81,1350,-100,1250,-220)
  fill(linear(903,211,1031,341,'#69e9ff00','#8cedff13','#c7faff05'))
  arc(1655,233,1317,709,536,884,-30,733,304,855,1150,961,1655,233)
  fill(linear(865,580,896,782,'#32f9ff00','#3cf9ff00','#b1ffff16'))
  glint([145,769,746,893,1314,609,1555,351],linear(430,790,1270,558,'#8affff00','#c5ffff3f','#cdffff00'),1.25)
  glint([180,1095,763,963,1168,972,1530,585],linear(780,981,1370,753,'#a7dfff00','#c1edff24','#c2ffff00'),6)
  glint([36,519,418,1172,603,527,1083,54],linear(235,849,1060,177,'#a7ffff00','#d5ffff1a','#a7ffff00'),2)
  // Translucent aurora, lower left.
  arc(-60,106,40,661,347,919,731,685,363,951,100,734,-60,329)
  fill(linear(108,557,386,785,'#81ffff00','#90ffff24','#c4ffff0c'))
  arc(-47,336,245,772,58,1086,957,829,351,990,178,803,-47,554)
  fill(linear(27,396,535,926,'#8dfff300','#1ef4fd32','#61ffff84','#edffff00'))
  arc(-35,794,161,679,526,938,903,872,522,979,150,784,-35,849)
  fill(linear(7,842,840,882,'#04bcc500','#39d6bd55','#91fff331','#d2ffff00'))
  glint([-17,213,57,641,354,927,674,723],linear(0,321,622,824,'#96ffff00','#d2ffff17','#8fffed5d','#7affff00'),2)
  glint([-100,1107,129,568,522,1099,1285,823],linear(0,963,1001,959,'#c0ffff00','#2cff8a88','#e7ffae9c','#ccffff00'),4.5)
  glint([-72,1150,213,495,613,1123,1203,849],linear(98,944,924,858,'#a6ffff00','#e3ffa4','#fbffcc77','#ebffff00'),1.9)
  glint([-29,721,244,615,386,975,728,868],linear(3,721,725,872,'#00ffe511','#abffff82','#ffffff00'),1.2)
  const ribbon = [-89,316,257,627,7,1077,649,982,895,946,1053,828,1200,1103]
  glint(ribbon,linear(0,497,1180,1034,'#cdffff00','#d3ffff42','#ffffff','#c8ffffa0','#ffffff56','#ffffffee'),2.9)
  halo(254,832,184,'#d4fff492')
  halo(259,841,64,'#d3ffff7a')
  halo(263,837,21,'#fcfff9bf')
  const f = Math.min(h/1000,w/1080)
  c.setTransform(f,0,0,f,0,0)
  for(let i=0;i<43;i++){
    const x=(95+random()*395)*w/(1600*f),y=(695+random()*211)*h/(1000*f)
    if(i%13===0) star(x,y,3+random()*5)
    else dot(x,y,.6+random()*1.5,'#eeffff86')
  }

  const s = Math.min(h*.00095,w*.00151)
  c.setTransform(s,0,0,s,w*.54,h*.50)
  // Four cut pieces of backlit silk. The highlights on each are
  // continuous with a single light at the intersection.
  const panes = [
    [-108,-169,-65,-191,-27,-198,22,-154,-10,-16,-61,-59,-98,-50,-139,-29],
    [36,-140,77,-105,109,-108,162,-128,132,10,90,36,57,38,6,4],
    [-144,-7,-100,-29,-67,-34,-15,8,-46,146,-101,104,-132,111,-175,132],
    [1,27,46,62,79,61,126,34,94,176,50,202,9,198,-30,165]
  ]
  const paints = [
    radial(-19,-35,160,'#fff','#ffffdb','#ffdc69','#ff7b37','#fd300a','#cd1609'),
    radial(43,-3,166,'#fff','#fffee6','#ebff9b','#b7f13a','#7fc71d','#448512'),
    radial(-43,21,163,'#fff','#e3ffff','#9af6ff','#2dc6fc','#058bdb','#0357b9'),
    radial(19,42,169,'#fff','#ffffde','#ffff83','#ffed09','#f9d604','#a7b700')
  ]
  panes.forEach((p,i)=>{
    c.save()
    arc(...p.slice(0,8)); c.lineTo(p[8],p[9]); c.bezierCurveTo(...p.slice(10))
    c.closePath()
    fill(paints[i]); ink('#d9ffff70',.85); c.clip()
    if (i===0) {
      // Glass blossom, softly etched into the orange panel.
      for(let k=0;k<9;k++){
        const a = k*PI*2/9
        c.beginPath(); c.ellipse(-89+cos(a)*31,-149+sin(a)*31,39,15,a,0,2*PI)
        fill('#fffcaa28'); ink('#fff0bc46',.85)
      }
      halo(-89,-149,26,'#fffda8ec')
    } else if (i===2) {
      for(let k=0;k<9;k++){
        const x=-145+random()*75, y=68+random()*58, r=random()*19+2
        dot(x,y,r,radial(x,y,r,'#dfffff00','#dfffff09','#dfffff64'))
        c.beginPath(); c.arc(x,y,r,3.6,4.64); ink('#fff8',.9)
      }
    } else if(i===3) {
      for(let k=0;k<255;k++){
        const x = random()*145 - 45, y = 200-random()*27, v = 7+random()*29
        c.beginPath()
        c.moveTo(x-2,y); c.quadraticCurveTo(x+1,y-v*.47,x+random()*10-4,y-v)
        c.lineTo(x+1,y)
        fill(k%2?'#8ab50b47':'#ffff9670')
      }
    }
    c.restore()
  })
  // The optical streak glides across the seam and catches the edge.
  glint([-137,-52,-83,-125,-63,-10,-12,-27],linear(-134,-76,-12,-49,'#ffdab500','#fff8','#ffffff00'),4)
  glint([26,18,77,8,82,-54,152,-2],linear(24,3,152,-1,'#ffffff00','#ffffffd9','#ffffffe2','#ffffff00'),6)
  glint([-172,115,-92,159,-139,9,-45,24],linear(-172,111,-45,22,'#ffffff00','#ffffff95','#ffffff00'),4)
  glint([15,40,43,39,70,112,134,83],linear(15,53,130,83,'#ffffff00','#ffffffaf','#ffffff00'),5)
  for(const [x,y,r] of [[139,-120,9],[125,-106,5.5],[115,-88,3.8]]){
    c.beginPath()
    for(let k=0;k<6;k++) c.lineTo(x+cos(k*PI/3)*r,y+sin(k*PI/3)*r*1.23)
    fill('#ebff9aab'); halo(x,y,r*1.9,'#d2ff956b')
  }
  arc(154,-78,151,-85,144,-103,149,-102,156,-101,156,-94,155,-88,162,-95,168,-99,165,-92,161,-79,152,-74,154,-78)
  fill('#fff')
  halo(154,-88,20,'#fffdcc80')
  for(const p of [[38,201,9],[49,185,4],[5,188,5],[86,174,3],[-117,-153,5],[-167,89,4]]) star(...p)
  c.restore()
}
