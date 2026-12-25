#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const cp=require('node:child_process');
const C=require('./camera.js');
const help=`Second Angle • render one local clip to H.264 MP4
node render.cjs input.mov output.mp4 "Nightclub Phone" aspect=9:16 shake=34
node render.cjs input.mp4 output.mp4 recipe.json start=2 end=8 speed=0.5
node render.cjs --list
Options: start and end in source seconds, audio=off, crf=16..32, aspect, speed, fps
Camera controls: `+Object.keys(C.controls).join(', ');
function probe(file) {
  const p=cp.spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries',
    'stream=width,height:stream_side_data=rotation:format=duration','-of','json',file],{encoding:'utf8'});
  if(p.error) throw Error('Install ffprobe and ffmpeg and add them to PATH.');
  if(p.status) throw Error(p.stderr.trim()||'Cannot read input.');
  const meta=JSON.parse(p.stdout),v=meta.streams[0];
  if(!v?.width || !v?.height) throw Error('No video track in this file.');
  const rotated=Math.abs(v.side_data_list?.find(d=>d.rotation)?.rotation||0)%180===90;
  return {w:rotated?v.height:v.width,h:rotated?v.width:v.height,duration:Number(meta.format.duration)};
}
function filters(s,w,h) {
  const [W,H]=C.size(w,h,s.aspect);
  const M=C.margin(W,H,s.shake);
  const crop=(dim)=>Math.max(2,Math.floor(dim/s.zoom/2)*2);
  const cw=crop(W),ch=crop(H);
  const vf=['setpts=(PTS-STARTPTS)/'+s.speed,'fps='+s.fps,
    'crop='+cw+':'+ch+':(iw-ow)*'+s.x/100+':(ih-oh)*'+s.y/100,
    'scale='+Math.ceil(W*M/2)*2+':'+Math.ceil(H*M/2)*2+':flags=lanczos','setsar=1'];
  if(s.shake) {
    const wave=C.waves.map(([a,f,p])=>a+'*sin('+f+'*t+'+p+')').join('+');
    vf.push('rotate='+.024*s.shake/100+'*('+wave+'):bilinear=1','crop='+W+':'+H);
  }
  vf.push('eq=contrast='+s.contrast/100+':brightness='+s.brightness/100+':saturation='+s.saturation/100);
  if(s.warmth) vf.push('colorbalance=rm='+s.warmth*.002+':bm='+s.warmth*(-.002));
  if(s.sharpness) vf.push('unsharp=5:5:'+s.sharpness*.014+':3:3:0');
  if(s.vignette) vf.push('vignette=angle='+Math.sqrt(s.vignette/100)*1.08);
  if(s.noise) vf.push('noise=alls='+Math.round(s.noise*.65)+':allf=t+u:all_seed=42');
  vf.push('format=yuv420p');
  return vf.join(',');
}
function render([source,target,recipe='Natural',...overrides]) {
  if(!source||!target||!target.toLowerCase().endsWith('.mp4')) throw Error(help);
  source=path.resolve(source);target=path.resolve(target);
  if(fs.existsSync(target)) throw Error('Output already exists. Choose a new filename.');
  const raw=recipe.endsWith('.json')?JSON.parse(fs.readFileSync(recipe,'utf8')):{name:recipe};
  const {w,h,duration}=probe(source);
  const opts={start:0,end:duration,crf:18,audio:'on'};
  for(const pair of overrides) {
    const [key,val,...rest]=pair.split('=');
    if(!val||rest.length) throw Error('Use key=value.');
    if(Object.hasOwn(opts,key)) opts[key]=key==='audio'?val:Number(val);
    else if(Object.hasOwn(C.controls,key)||Object.hasOwn(C.options,key)) raw[key]=key==='aspect'?val:Number(val);
    else throw Error('Unknown setting '+key);
  }
  const {start,end,crf,audio}=opts;
  if(!Number.isFinite(start)||start<0||!Number.isFinite(end)||end<=start||
    (Number.isFinite(duration)&&end>duration+.05)) throw Error('Check start and end in source seconds.');
  if(!['on','off'].includes(audio)||!(crf>=16&&crf<=32)) throw Error('Check audio or crf.');
  const s=C.read(raw);
  const args=['-v','error','-nostdin','-n','-ss',String(start),'-t',String(end-start),'-i',source,
    '-map','0:v:0','-map_metadata','-1','-map_chapters','-1','-vf',filters(s,w,h),
    '-c:v','libx264','-crf',String(crf),'-preset','fast','-movflags','+faststart'];
  if(audio==='on') args.push('-map','0:a:0?','-af',(s.speed===.25?'atempo=0.5,atempo=0.5':'atempo='+s.speed)+
    ',apad,atrim=duration='+((end-start)/s.speed).toFixed(6),
    '-c:a','aac','-b:a','192k');
  else args.push('-an');
  const p=cp.spawnSync('ffmpeg',[...args,target],{stdio:'inherit'});
  if(p.error||p.status!==0) throw Error('Render failed. Check FFmpeg and the input file.');
  console.log('Saved',path.basename(target),s.name,s.fps+' fps');
}
if(require.main===module) {
  try {
    const argv=process.argv.slice(2);
    if(argv[0]==='--list') console.log(C.names.join('\n'));
    else if(!argv.length||argv[0]==='--help') console.log(help);
    else render(argv);
  } catch(error) {console.error(error.message);process.exitCode=1}
}
module.exports={filters,render,probe};
