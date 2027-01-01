/*! Farland_game / Kabir · portrait plates
 *       _   .    |      .    _
 *      /  .   (  ✦  )   .    \
 *      '    .    |        .   '
 * Shared by the album and the printable editions.
 */
(function (root){
'use strict';
// The character's nine lives are the nine lights around the lens.
// Everything except the photograph is line art. No frames need to be fetched.
const axis = 240;
const position = (step, radius, count=144) => {
  const angle = step * Math.PI * 2 / count;
  return [axis + Math.sin(angle)*radius, axis - Math.cos(angle)*radius]
    .map(n=>Number(n.toFixed(1))).join(' ');
};
const ticks = Array.from({length:144},(_,i)=>
  'M'+position(i,189)+'L'+position(i,i%12===0?199:i%3===0?194:191)
).join('');
const spark = (x,y,scale=1) => '<path fill="currentColor" stroke="none" transform="translate('+x+' '+y+') scale('+scale+')" d="M-10 0Q0 0 0-14Q0 0 10 0Q0 0 0 14Q0 0-10 0"/>';
const lights = [5,17,34,49,57,86,105,122,135].map((i,n)=>{
  const [x,y]=position(i,n%2===0?214:227).split(' ');
  return n%3===0?spark(x,y,[1.05,.7,.84][n/3]):'<circle cx="'+x+'" cy="'+y+'" r="'+(n%2?1.6:2.7)+'"/>';
}).join('');
const lens = `<svg class="lens" aria-hidden="true" viewBox="0 0 480 480" fill="none" stroke="currentColor" stroke-width=".85">
  <circle cx="240" cy="240" r="176" opacity=".78"/>
  <circle cx="240" cy="240" r="183" opacity=".23"/>
  <circle cx="240" cy="240" r="214" opacity=".24" stroke-dasharray="249 27 107 354 113 11 193 19 84 188"/>
  <g class="lens-measure"><path opacity=".62" d="${ticks}"/>
   <path stroke-width="2" stroke-linecap="round" d="M58 240A182 182 0 0 1 130 95 M422 240A182 182 0 0 1 350 385"/>
  </g>
  <g class="lens-cross"><path opacity=".87" stroke-width="1.5" d="M240 34v24M240 422v24M34 240h24M422 240h24"/>
   <path d="M238 40h4M238 440h4M40 238v4M440 238v4"/>
  </g><g fill="currentColor" stroke="none">${lights}</g>
 </svg>`;

// A single stroke for the stem, a second for the extended arms, then the
// connected lower case. Kabir’s stage name is drawn with the same paths at every size.
const mark=`<svg class="kabir-ink" aria-hidden="true" viewBox="0 0 239 109" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
 <path stroke-width="3" d="M18 50C38 36 65 7 54 10C48 12 23 66 18 85"/>
 <path stroke-width="2.7" d="M15 65C47 42 85 7 85 14C86 20 46 42 33 53C49 56 77 82 104 86C118 88 126 85 133 80"/>
 <path stroke-width="3.15" d="M80 46C79 38 59 48 60 62Q63 71 84 43C70 74 95 57 107 33C126-6 109 3 92 65C110 38 126 42 108 60Q97 69 100 57C104 54 120 67 137 43C124 64 133 71 156 40L147 60Q165 36 170 41C169 61 213 29 228 32"/>
 <path stroke-width="4.2" d="M141 33l2-3"/>
 <path stroke-width="1.55" d="M45 90Q107 67 212 66M116 79L192 72"/>
 </svg>`;

// Fine contours pulled through three Bézier bends, like drawn in-betweens.
const strands=Array.from({length:27},(_,i)=>{
  const d=i-13;
  return 'M0 '+(350+d*2)+'C210 '+(385+d*3)+' 256 '+(40+d*8)+' 462 '+(196+d*4)+'S715 '+(415+d*6)+' 914 '+(77+d);
}).join('');
const background=`<svg class="traces" aria-hidden="true" viewBox="0 0 914 502" fill="none" preserveAspectRatio="none">
 <defs><linearGradient id="cv-ray"><stop stop-color="currentColor" stop-opacity="0"/><stop offset=".24" stop-color="currentColor" stop-opacity=".23"/><stop offset=".63" stop-color="currentColor" stop-opacity=".03"/><stop offset=".86" stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 <path stroke="url(#cv-ray)" stroke-width=".86" d="${strands}"/>
</svg>`;
const rule=`<div class="timeline" aria-hidden="true"><i></i><svg role="presentation" viewBox="0 0 154 24" fill="none" stroke="currentColor">
  <path opacity=".38" stroke-dasharray="1 5" stroke-width="5" d="M2 12h50m49 0h51"/>
  <path d="M56 9v6m6-8v10m30-10v10m6-8v6"/>
  ${spark(77,12,.74)}
 </svg><i></i></div>`;
const sheet = '<svg class="cv-sheet" viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="M2 1h9l5 5v13H2zM11 1v5h5M5 10h8M5 14h6"/></svg>';
const composeName=(name,lang)=>{
 const divider=lang==='ja'?'・':' ';
 const at=name.indexOf(divider);
 return at<0?name:name.slice(0,at)+divider+'<span>'+name.slice(at+1)+'</span>';
};

const portrait = {background, composeName, lens, mark, rule, sheet};
if(typeof module==='object'&&module.exports)module.exports=portrait;
else root.FarlandPortrait=portrait;
})(typeof window==='object'?window:globalThis);
