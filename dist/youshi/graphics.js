'use strict';
const paths = {
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 2.5v5M16.5 2.5v5M3 10.5h18M8 14.5h.2M12 14.5h.2M16 14.5h.2M8 18h.2M12 18h.2"/>',
  phone:'<path d="M7.5 3.2 10 7.6a1.65 1.65 0 0 1-.34 2l-1.42 1.2a14 14 0 0 0 5.12 5.1l1.35-1.5a1.6 1.6 0 0 1 1.98-.3l4.05 2.25c1.01.57.94 1.94.38 2.92-1.14 1.97-2.8 2.92-5.67 1.87C9.48 18.94 5.06 14.4 2.91 8.67 1.88 5.92 2.8 3.77 4.77 2.9c1.04-.5 2.18-.64 2.73.3Z"/>',
  globe:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.3" ry="9.6"/><path d="M2.5 12h19M4.6 6.1Q12 10 19.4 6.1M4.6 17.9Q12 14 19.4 17.9"/>',
  left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
  menu:'<path d="M3 6h18M3 12h18M8 18h13"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
  location:'<path d="M19.5 10c0 5.9-7.5 12-7.5 12S4.5 15.9 4.5 10A7.5 7.5 0 0 1 19.5 10Z"/><circle cx="12" cy="10" r="2.7"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2.4"/><path d="M15.5 5.3V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h.3"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',check:'<path d="m5 12 4.5 4.5L19 7"/>',
  task:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 3.3 3.4L17.6 8"/>',
  license:'<rect x="1.5" y="4.5" width="21" height="15" rx="2.5"/><path d="M4.7 16Q8 11 11.3 16M14 9h5m-5 4h5m-5 3h3"/><circle cx="8" cy="10" r="2"/>',
  time:'<circle cx="12" cy="12" r="9.6"/><path d="M12 6v6l4 2"/>',
  visit:'<path d="M4 3v6a5.5 5.5 0 0 0 11 0V3m-11 0h2m9 0h-2M9.5 14.5V16a5 5 0 0 0 10 0v-3"/><circle cx="19.5" cy="10.5" r="2.3"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M3.5 21a8.5 8 0 0 1 17 0"/>',
  desk:'<rect x="3" y="3.5" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4.5v4M7 8h10M7 12h6"/>',
  pin:'<path d="m2.5 5 6-2.5 7 2.5 6-2.5V19l-6 2.5-7-2.5-6 2.5ZM8.5 2.5V19m7-14v16.5"/>',
  undo:'<path d="M4.5 5v5.5H10M4.5 10A8.3 8.3 0 1 1 6 18"/>'
};
function icon(k,cl=''){
 return '<svg class="icon '+cl+'" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'
}
const lineIcons=[
  '<path d="M52 5C61 24 48 43 31 64C22 75 13 83 21 92C28 101 48 95 48 106"/><path d="M41 92C44 87 54 88 60 92M61 94C78 96 81 80 70 72"/>',
  '<path d="M13 38C15 17 27 6 47 6C68 6 80 22 77 43C74 64 58 70 50 87C46 97 41 105 29 105C20 105 14 98 15 87"/><path d="M62 50C71 12 33 10 26 32C21 48 35 50 42 53M26 37C47 36 57 51 47 66C43 72 35 70 31 77C25 87 16 81 22 73C26 68 29 64 23 59"/>',
  '<path d="M76 102C71 90 70 79 74 68C90 32 68 6 42 6C23 6 13 16 12 30L13 37L4 50Q1 54 11 55L10 61Q10 63 15 63Q9 66 13 69C17 72 11 81 24 80L34 79C42 79 45 90 41 105"/><path d="M19 48Q26 39 45 45C61 49 62 57 61 69V104H52V74C52 66 45 63 38 64Q31 64 22 69Q18 71 18 66Q19 60 34 59Q48 58 52 62Q50 53 34 53L20 55Q15 54 19 48Z"/>'
];
function anatomy(i){return '<svg class="anatomy" aria-hidden="true" viewBox="0 0 85 111" fill="none" stroke="currentColor" stroke-width="'+(i===2?2.45:3.3)+'" stroke-linecap="round" stroke-linejoin="round">'+lineIcons[i]+'</svg>'}
paths.sound='<path d="M2 10v4m4-8v12m4-15v18m4-15v12m4-10v8m4-6v4"/>';
const traces=[
  [1000,1500,230,263,700,'M688 451 C664 474 744 492 737 521 C733 541 705 530 726 559',[[688,451],[737,521],[726,559]]],
  [550,823,0,10,530,'M202 134 C159 102 117 153 139 211 C152 248 185 316 250 309',[[202,134],[139,211],[250,309]]],
  [600,900,20,43,595,'M169 357C158 393 191 407 234 388 C261 377 274 378 286 389',[[169,357],[190,397],[286,389]]]
];
function portrait(i){
  const [w,h,l,t,box,curve,points]=traces[i],ratio=w/box*100;
  const url=['assets/nose.webp','assets/hearing.webp','assets/voice.webp'][i];
  return '<div class="picture pic-'+i+(slide===i?' on':'')+'"><div class="photograph" style="width:'+ratio+'%;left:'+(-l/box*100)+'%;top:'+(-t/box*100*1.35)+'%"><img alt="" src="'+url+'" '+(!i?'fetchpriority="high"':'decoding="async"')+' width="'+w+'" height="'+h+'"><svg viewBox="0 0 '+w+' '+h+'" fill="none"><path pathLength="1" d="'+curve+'" stroke="white" stroke-width="1.45"/>'+points.map(([x,y])=>'<g transform="translate('+x+' '+y+')"><circle r="'+(box/170)+'" fill="white"/><circle class="breathe" r="'+(box/85)+'" fill="none" stroke="white" stroke-width="1"/></g>').join('')+'</svg></div></div>'
}

paths.star='<path d="M10 3c0 6 2 9 8 9-6 0-8 3-8 9 0-6-2-9-8-9 6 0 8-3 8-9Zm9-1v6m-3-3h6m-3 12v4m-2-2h4"/>';
