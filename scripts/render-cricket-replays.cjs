const { mkdirSync } = require('node:fs');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { resolve } = require('node:path');
const sharp = require('sharp');
const fixtures = require('../src/data/cricketReplays.json');

const fps = 24;
const duration = 13;
const width = 640;
const height = 360;
const pitches = {
  'off-side': { fielder: [[560,116],[480,147]], bounce: [349,156], contact: [347,143] },
  'leg-side': { fielder: [[192,181],[73,152]], bounce: [318,211], contact: [310,134] },
  point: { fielder: [[431,159],[480,202]], bounce: [339,172], contact: [344,144] },
};

const clamp = (value) => Math.max(0, Math.min(1,value));
const lerp = (start,end,t) => start+(end-start)*t;
const point = (from,to,t) => from.map((value,i)=>lerp(value,to[i],clamp(t)));
const smooth = (t) => clamp(t)**2*(3-2*clamp(t));

const crowd = Array.from({length:285},(_,index)=>{
  const row=Math.floor(index/57);
  const x=(index%57)*12+(row%2)*5;
  const y=35+row*7+(index*17%5);
  const color=['#a5a1a6','#586775','#8e9caf','#b8a78d','#526d87','#324d64'][index*13%6];
  return `<circle cx="${x}" cy="${y}" r="${1+index%3*.4}" fill="${color}" opacity=".55"/>`;
}).join('');

const grass = Array.from({length:9},(_,i)=>
  `<path d="M${i*105-240} 360 ${i*42+106} 102h42l${(i+1)*105-42-(i+1)*42-106} 258Z" fill="#b1db7b" opacity=".075"/>`
).join('');

function person({x,y,scale,shirt,shade,motion=0,stance='field',pose=0}) {
  const stride=Math.sin(motion)*5;
  const knee=stance==='keeper'?5:0;
  const bat=stance==='batter'
    ? `<path d="m7-15 7 6" stroke="#eac897" stroke-width="2"/><path d="M14 -9q${6+pose*9} ${-8-pose*11} ${7+pose*12} ${2-pose*22}" stroke="#dfb981" stroke-width="3" stroke-linecap="round"/>`:'';
  const throwing=stance==='bowler'&&pose>0;
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale})">
    <ellipse cx="5" cy="0" rx="13" ry="3.4" fill="#172d25" opacity=".55"/>
    <path d="M-4 -13 -5 -7 ${-6+stride} 0M4 -13 6 -7 ${5-stride} 0" fill="none" stroke="${shade}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M${-7+stride} 0h4m${8-2*stride} 0h4" stroke="#e5e7de" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-7 ${-26+knee}Q0 ${-29+knee} 7 ${-26+knee}L5 -12H-5Z" fill="${shirt}" stroke="${shade}" stroke-width="1"/>
    <path d="M-6 ${-24+knee} -10 ${-19+knee} ${stance==='batter'?2:-7} ${-14+knee}
      M6 ${-24+knee} ${throwing?10:11} ${throwing?-35-pose*6:-18+knee} ${throwing?4:6} ${throwing?-41-pose*3:-13+knee}" stroke="#be885d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cy="${-32+knee}" r="4.5" fill="#a87652"/>
    <path d="M-5 ${-32+knee}q0-7 5-7t5 7l3 1H-6Z" fill="${shade}"/>
    ${bat}
  </g>`;
}

function wickets(x,y,scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#f3ead1" stroke-width="1.5" stroke-linecap="round">
    <path d="M-3 0v-9m3 9v-9m3 9v-9m-7 1h8"/>
  </g>`;
}

function frame(t,key,fixture) {
  const play=pitches[key];
  const receiver=point(...play.fielder,smooth((t-fixture.changeAt)/1.25));
  const run=smooth((t-6.7)/(fixture.ballAt-6.7));
  const swing=smooth((t-9.1)/.22)*(1-smooth((t-9.65)/.35));
  const release=[331,247];
  let ball=null;
  if(t>=fixture.ballAt&&t<fixture.resultAt) {
    if(t<8.85) ball=point(release,play.bounce,(t-fixture.ballAt)/(8.85-fixture.ballAt));
    else if(t<9.2) ball=point(play.bounce,play.contact,(t-8.85)/.35);
    else ball=point(play.contact,receiver,(t-9.2)/(fixture.resultAt-9.2));
  }
  const bowlerPosition=point([308,323],[326,266],run);
  const end=clamp((t-fixture.resultAt)/.55);
  const blue='#397cd5', navy='#194b8f', gold='#eec654', brown='#52723c';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#283e55"/><stop offset="1" stop-color="#192838"/></linearGradient>
      <linearGradient id="turf" x2="0" y2="1"><stop stop-color="#40663e"/><stop offset="1" stop-color="#274934"/></linearGradient>
      <linearGradient id="pitch" x2="1" y2=".5"><stop stop-color="#b8a481"/><stop offset=".55" stop-color="#c9b392"/><stop offset="1" stop-color="#a38f70"/></linearGradient>
      <radialGradient id="vignette"><stop offset=".53" stop-color="#101b25" stop-opacity="0"/><stop offset="1" stop-color="#08141b" stop-opacity=".56"/></radialGradient>
      <pattern id="grass-lines" width="8" height="5" patternUnits="userSpaceOnUse"><path d="M0 2h5m2 2h1" stroke="#d7e9a5" stroke-opacity=".105" stroke-width=".58"/></pattern>
      <pattern id="dirt" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M1 2h4m3 3h3m-7 2h2" stroke="#705739" stroke-opacity=".25" stroke-width=".65"/></pattern>
    </defs>
    <rect width="640" height="115" fill="url(#sky)"/>
    <path d="M0 22Q323-13 640 19v15Q325 10 0 37Z" fill="#263342"/>
    <path d="M0 73Q310 87 640 66v15Q308 113 0 87Z" fill="#1c2e3f"/>
    ${crowd}
    <path d="M0 75Q323 105 640 75v38H0Z" fill="#223747"/>
    <path d="M0 97Q286 116 640 94" fill="none" stroke="#c1c9c3" stroke-width="4" opacity=".5"/>
    <path d="M0 105Q304 123 640 103V360H0Z" fill="url(#turf)"/>
    ${grass}
    <path d="M0 108Q310 123 640 106V360H0Z" fill="url(#grass-lines)"/>
    <path d="M0 242Q109 114 325 119Q560 119 640 247" fill="none" stroke="#dbe3bd" stroke-width="1.2" stroke-dasharray="3 6" opacity=".64"/>
    <path d="M276 326 301 132h38l32 194Z" fill="#a9906d" opacity=".55"/>
    <path d="M286 326 305 139h29l26 187Z" fill="url(#pitch)"/>
    <path d="M286 326 305 139h29l26 187Z" fill="url(#dirt)"/>
    <path d="M290 303h66m-61-24h56m-53-128h42m-36-12h30m-34 0-2 16m37-16 4 16m-43 122-6 29m59-29 4 29" stroke="#f8f1d5" stroke-width="1.7" stroke-opacity=".9" fill="none"/>
    ${person({x:164,y:140,scale:.55,shirt:blue,shade:navy})}
    ${person({x:592,y:203,scale:.7,shirt:blue,shade:navy})}
    ${person({x:82,y:233,scale:.75,shirt:blue,shade:navy})}
    ${person({x:326,y:119,scale:.62,shirt:blue,shade:navy,stance:'keeper'})}
    ${person({x:receiver[0],y:receiver[1],scale:.71,shirt:blue,shade:navy,motion:t>fixture.changeAt&&t<fixture.changeAt+1.25?t*23:0})}
    ${wickets(319,145,.65)}
    ${person({x:309+end*3,y:151,scale:.69,shirt:gold,shade:brown,stance:'batter',pose:swing})}
    ${person({x:376,y:302,scale:.98,shirt:gold,shade:brown,stance:'batter'})}
    ${wickets(324,300,1)}
    ${person({x:311,y:350,scale:1.1,shirt:'#b66066',shade:'#262c39'})}
    ${person({x:bowlerPosition[0],y:bowlerPosition[1],scale:1.05-run*.22,shirt:blue,shade:navy,stance:'bowler',motion:t>6.7&&t<8.4?t*25:0,pose:smooth((t-7.9)/.4)*(1-smooth((t-8.35)/.32))})}
    ${ball?`<circle cx="${ball[0]}" cy="${ball[1]}" r="3" fill="#fff8e4" stroke="#aead95" stroke-width=".6"/>`:''}
    <rect width="640" height="360" fill="url(#vignette)"/>
  </svg>`;
}

async function render(ffmpeg,key,fixture) {
  const output=resolve('public',fixture.video.slice(1));
  const encoder=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-movflags','+faststart',output],{stdio:['pipe','inherit','inherit']});
  const closed=once(encoder,'close');
  for(let i=0;i<duration*fps;i++) {
    const bitmap=await sharp(Buffer.from(frame(i/fps,key,fixture))).png().toBuffer();
    if(!encoder.stdin.write(bitmap)) await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();
  const [exitCode]=await closed;
  if(exitCode!==0) throw new Error(`FFmpeg exited ${exitCode} for ${key}`);
  console.log(output);
}

async function main() {
  const ffmpeg=process.argv[2];
  if(!ffmpeg) throw new Error('Pass an FFmpeg executable path.');
  mkdirSync('public/replays',{recursive:true});
  for(const [key,fixture] of Object.entries(fixtures)) await render(ffmpeg,key,fixture);
}

main().catch(error=>{console.error(error);process.exitCode=1;});
