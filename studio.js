'use strict';
const el = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const video = document.querySelector('video');
const ctx = canvas.getContext('2d');
const buffer=document.createElement('canvas');
const grain = document.createElement('canvas');
grain.width = grain.height = 192;
const g = grain.getContext('2d');
const tile = g.createImageData(192,192);
for (let i=0; i<tile.data.length; i+=4) {
  tile.data.fill(Math.floor(Math.random()*256),i,i+3);
  tile.data[i+3]=255;
}
g.putImageData(tile,0,0);
const texture = ctx.createPattern(grain,'repeat');
let active=0, media, url, original=false, recording=false;
const inputs = ['Crop','Horizontal','Vertical','Exposure','Texture','Softness','Drift','Light settle'].map((name,i)=>{
  const label=document.createElement('label');
  const input=document.createElement('input');
  const out=document.createElement('output');
  Object.assign(input,{type:'range',min:[0,-100,-100,-30,0,0,0,0][i],max:[55,100,100,30,25,10,100,50][i]});
  input.setAttribute('aria-label',name);
  input.oninput=()=>{out.value=input.value;if(original)compare(false);else paint()};
  label.append(name,input,out);
  el('knobs').append(label);
  return input;
});
function download(blob,name){
  if(!blob) throw Error('Empty export');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download='second-angle-'+name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function card(i){
  return brief(el('moment').value.trim() || 'An ordinary afternoon.',
    el('detail').value.trim() || 'the same surroundings',el('mode').value,i);
}
function update(){
  el('tip').textContent=card(active).tip;
  el('prompt').textContent=card(active).direction;
}
function select(i){
  active=i;
  [...el('choices').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  inputs.forEach((input,j)=>{input.value=looks[i].values[j];input.oninput()});
  update();
}
looks.forEach((a,i)=>{
  const b=document.createElement('button');
  b.textContent=a.title;
  b.onclick=()=>select(i);
  el('choices').append(b);
});
for(const id of ['moment','detail','mode']) el(id).oninput=update;
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
  const target=el(b.dataset.copy);
  try{
    await navigator.clipboard.writeText(target.textContent);
    el('feedback').textContent='Copied.';
  } catch {
    getSelection().selectAllChildren(target);
    el('feedback').textContent='Text selected. Use Copy to finish.';
  }
});
el('save').onclick=()=>download(new Blob([looks.map((a,i)=>
  [a.title,card(i).tip,card(i).direction].join('\n\n')).join('\n\n———\n\n')],{type:'text/plain'}),'looks.txt');

let mark=null;
function setMark(value){
  mark=value;
  el('at').value=mark===null?'No mark':mark.toFixed(2)+' s';
  compare(false);
}
el('mark').onclick=()=>setMark(video.currentTime);
el('clear').onclick=()=>setMark(null);
el('delay').oninput=()=>{
  el('seconds').value=el('delay').value+' s';
  compare(false);
};
function paint(){
  if(!media || (media===video && video.readyState<2)) return;
  const {width:w,height:h}=canvas;
  const [crop,offsetX,offsetY,ev,noise,soft,shake,settle]=inputs.map(x=>Number(x.value));
  const t=media===video?video.currentTime:0;
  if(original){ctx.drawImage(media,0,0,w,h);return}
  ctx.save();
  const exposure=brightness(ev,media===video?settle:0,t);
  const mix=progress(t,mark,Number(el('delay').value));
  const [x,y,width,height]=framing(w,h,t,crop,media===video?shake:0,offsetX*mix,offsetY*mix);
  // Downsample first to soften the fine detail without darkening frame edges.
  if(soft){
    const shrink=1-soft*0.065;
    const sw=Math.max(1,Math.round(w*shrink)), sh=Math.max(1,Math.round(h*shrink));
    if(buffer.width!==sw || buffer.height!==sh){buffer.width=sw; buffer.height=sh}
    buffer.getContext('2d').drawImage(media,0,0,sw,sh);
    ctx.drawImage(buffer,x,y,width,height);
  }else ctx.drawImage(media,x,y,width,height);
  if(exposure){
    ctx.globalAlpha=Math.abs(exposure)/150;
    ctx.fillStyle=exposure>0?'white':'black';
    ctx.fillRect(0,0,w,h);
  }
  ctx.globalCompositeOperation='soft-light';
  ctx.globalAlpha=noise/100;
  ctx.fillStyle=texture;
  ctx.translate(-Math.floor(t*24)*37%192,-Math.floor(t*24)*19%192);
  ctx.fillRect(0,0,w+192,h+192);
  ctx.restore();
}
function tick(){
  paint();
  if(!video.paused && !video.ended) requestAnimationFrame(tick);
}
video.onplay=tick;
video.onseeked=paint;
function compare(state){
  original=state;
  el('compare').setAttribute('aria-pressed',state);
  el('compare').textContent=state?'Show edit':'Original';
  paint();
}
el('compare').onclick=()=>compare(!original);
el('open').onclick=()=>el('file').click();
el('file').onchange=()=>{
  const file=el('file').files[0];
  if(!file)return;
  el('file').value='';
  video.pause();
  video.removeAttribute('src');
  video.load();
  if(url) URL.revokeObjectURL(url);
  media=null;
  el('timing').hidden=true;
  setMark(null);
  canvas.hidden=video.hidden=el('still').disabled=el('clip').disabled=true;
  el('intro').hidden=false;
  el('intro').textContent='Opening…';
  const src=url=URL.createObjectURL(file);
  const movie=file.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(file.name);
  const item=movie?video:new Image();
  item.onerror=()=>{if(url===src) el('intro').textContent='Cannot decode this file. Try JPG or H.264 MP4.'};
  item[movie?'onloadeddata':'onload']=()=>{
    if(url!==src)return;
    media=item;
    const w=movie?item.videoWidth:item.naturalWidth;
    const h=movie?item.videoHeight:item.naturalHeight;
    const ratio=Math.min(1,(movie?1920:4096)/Math.max(w,h));
    canvas.width=Math.max(2,2*Math.round(w*ratio/2));
    canvas.height=Math.max(2,2*Math.round(h*ratio/2));
    el('intro').hidden=true;
    canvas.hidden=el('still').disabled=false;
    el('timing').hidden=video.hidden=inputs[6].disabled=inputs[7].disabled=!movie;
    el('clip').disabled=!movie || !canvas.captureStream || !window.MediaRecorder;
    el('note').textContent=canvas.width+' × '+canvas.height+(movie?' · Play the source below the preview. Clip exports are silent.':' · Ready to save.');
    compare(false);
  };
  item.src=src;
};
el('still').onclick=()=>{
  compare(false);
  canvas.toBlob(blob=>download(blob,(active+1)+'.jpg'),'image/jpeg',0.94);
};
el('clip').onclick=async()=>{
  if(recording)return;
  recording=true;
  const controls=[el('open'),el('edit'),...el('choices').children];
  controls.forEach(x=>x.disabled=true);
  video.controls=false;
  let stream,rec;
  try{
    video.pause();
    video.currentTime=0;
    if(video.seeking) await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Seek failed')),10000);
      video.addEventListener('seeked',()=>{clearTimeout(timeout);resolve()},{once:true});
    });
    compare(false);
    stream=canvas.captureStream(30);
    const mimeType=['video/webm;codecs=vp8','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mimeType) throw Error('No recording codec');
    rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:10000000});
    const parts=[];
    rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    el('note').textContent='Saving silent video in real time. Keep this tab visible.';
    await new Promise((resolve,reject)=>{
      rec.onstop=resolve;
      rec.onerror=video.onerror=reject;
      video.onended=()=>{if(rec.state==='recording')rec.stop()};
      rec.start();
      video.play().catch(reject);
    });
    if(!parts.length)throw Error('Empty recording');
    download(new Blob(parts,{type:mimeType}),(active+1)+(mimeType.includes('mp4')?'.mp4':'.webm'));
    el('note').textContent='Silent clip saved. Use the source for audio.';
  }catch{
    el('note').textContent='Recording failed. Try a shorter clip in desktop Chrome.';
  }finally{
    if(rec?.state==='recording')rec.stop();
    stream?.getTracks().forEach(t=>t.stop());
    video.pause();
    video.onended=video.onerror=null;
    video.controls=true;
    controls.forEach(x=>x.disabled=false);
    recording=false;
  }
};
el('workflow').onclick=()=>{
  const moment=el('moment').value.trim() || 'An ordinary afternoon.';
  const detail=el('detail').value.trim() || 'the same surroundings';
  const lines=[
    looks[active].title,
    '01 / Still image', brief(moment,detail,'Photo',active).direction,
    '02 / Animate the still', 'Eight seconds, one shot. '+brief(moment,detail,'Video',active).motion+' Preserve the original setting and light.',
    '03 / Finish locally', inputs.map(x=>x.getAttribute('aria-label')+' '+x.value).join(' · '),
    mark===null?'No timed reframe':'Action at '+mark.toFixed(2)+' s, delay '+el('delay').value+' s',
    '04 / Compare', 'Toggle Original. Keep only the adjustments that help the phone-camera effect.'
  ];
  download(new Blob([lines.join('\n\n')],{type:'text/plain'}),'workflow.txt');
};
select(0);

function pickExample(a) {
  el('pickA').setAttribute('aria-pressed',String(a));
  el('pickB').setAttribute('aria-pressed',String(!a));
  el('reveal').textContent=a
    ? 'We aimed for A. The flowers crowd the lens and even the parked car stays sharp. Try 0.5× Ultra wide below.'
    : 'B could pass for Portrait mode. We aimed for the candid look in A by moving closer and keeping the parking lot sharp. Try 0.5× Ultra wide below.';
}
el('pickA').onclick=()=>pickExample(true);
el('pickB').onclick=()=>pickExample(false);
