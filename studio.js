'use strict';
const $=id=>document.getElementById(id), C=Camera;
const video=$('video'),canvas=$('screen'),paint=createRenderer(canvas);
let s=C.read({name:'Paparazzi Flash'}),mode='split',photo=null,sourceURL,downloadURL;
let ready=false,busy=false,from=0,to=0,job=null,graph=null,sourceID=0;
const demoURL='demo.mp4';
let clips=[],selected=0,adding=false;
const say=msg=>{$('status').textContent=msg};
const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
const current=()=>photo?0:video.currentTime;
const tips={
  Natural:'A small crop and gentle motion leave room for a friend’s reaction at the edge of the frame.',
  '35mm Punch':'Watch the edges. A slightly tighter crop and a moving horizon pull you closer to the action.',
  'Mono Punch':'Try half speed here. Notice how the motion feels when the color drops away.',
  'Nightclub Phone':'Cooler shadows, heavier grain and a restless frame suggest a phone in low light.',
  'Paparazzi Flash':'Crisp detail and deep shadows give the impression of direct flash.'
};
function view(m) {
  mode=m;
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  $('compare').hidden=m!=='split'||busy;
  draw();
}
function values(){
  $('preset').value=s.name;
  $('look').textContent=s.name;guide();
  for(const k in C.controls){
    $(k).value=s[k];
    $(k+'Value').textContent=k==='zoom'?s[k].toFixed(2)+'×':s[k];
  }
  for(const k in C.options) $(k).value=s[k];
  video.playbackRate=s.speed;
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preset===s.name));
  $('tip').textContent=tips[s.name]||'Turn Handheld down to zero, then bring it back slowly. When does it start to feel like someone was there?';
  resize();timeline();draw();
}
function choose(name) {
  s=C.read({name,aspect:s.aspect,speed:s.speed,fps:s.fps});
  if(mode==='source') view('edit');
  values();
}
function resize(){
  if(!ready) return;
  const w=photo?photo.naturalWidth:video.videoWidth,h=photo?photo.naturalHeight:video.videoHeight;
  const max=busy?(photo?4096:1920):1100;
  const [cw,ch]=C.size(w,h,s.aspect,max);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  $('stage').style.width='min(100%, '+(Math.min(innerHeight*.61,745)*cw/ch)+'px)';
  const [ew,eh]=C.size(w,h,s.aspect,photo?4096:1920);
  $('meta').textContent=w+' × '+h+'  →  '+ew+' × '+eh+(photo?' JPG':' · '+s.fps+' fps target');
}
function timeline(){
  $('time').textContent=clock(current());
  $('seek').value=current();
  $('in').textContent=clock(from);$('out').textContent=clock(to);
  if(clips[selected]&&ready){clips[selected].from=from;clips[selected].to=to}
  $('length').textContent=((to-from)/s.speed).toFixed(2)+'s export';
}
function draw(){
  if(!ready||(!photo&&video.readyState<2)) return;
  try{
    const split=busy||mode==='edit'?0:mode==='source'?1:Number($('split').value)/100;
    paint(photo||video,s,photo?0:Math.max(0,current()-from)/s.speed,split);
    timeline();
  }catch(err) {
    if(busy) abort('The render stopped. Try the local FFmpeg renderer.');
    else {
      say('Cannot preview this source. Open the video directly using Open clip.');
      video.pause();ready=false;$('export').disabled=true;
    }
  }
}
let frame;
function tick(){
  if(!ready||photo||video.paused) return;
  if(current()>=to){
    if(busy) {finish();return}
    video.currentTime=from;
  }
  draw();frame=requestAnimationFrame(tick);
}
async function play(){
  if(!ready||photo) return;
  if(current()>=to||current()<from) video.currentTime=from;
  try{await video.play()} catch(e) {
    if(busy) abort('Playback failed. Try H.264 MP4.');
    else say('Tap play to start the clip.');
  }
}
video.onplay=()=>{$('play').textContent='Ⅱ';cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)};
video.onpause=()=>{$('play').textContent='▶';cancelAnimationFrame(frame)};
video.onseeked=draw;
video.onended=()=>{if(busy) finish();else if(ready&&!photo) {video.currentTime=from;play()}};
$('play').onclick=()=>video.paused?play():video.pause();
$('seek').oninput=()=>{video.pause();video.currentTime=Number($('seek').value);timeline()};
$('setIn').onclick=()=>{if(current()<to-.1){from=current();timeline();draw()}else say('Choose an in point before the out point.')};
$('setOut').onclick=()=>{if(current()>from+.1){to=current();timeline()}else say('Choose an out point after the in point.')};
$('clear').onclick=()=>{from=0;to=video.duration;timeline();draw()};
function syncMute(muted) {
  if(graph) {graph.monitor.gain.value=muted?0:1;video.muted=false}
  else video.muted=muted;
  $('sound').textContent=muted?'Unmute':'Mute';
}
$('sound').onclick=async()=>{
  if(graph) await graph.context.resume();
  syncMute($('sound').textContent==='Mute');
};
function lock(value) {
  busy=value;
  document.querySelectorAll('main button, main input, main select, #open, #export').forEach(b=>b.disabled=value);
  $('guide').hidden=value||!$('hud').checked;
  $('cancel').hidden=!value;$('export').hidden=value;
  $('export').disabled=value||!ready;
  $('snapshot').disabled=value||!ready;
  $('compare').hidden=value||mode!=='split';
  for(const id of ['fps','speed','audio','shake']) $(id).disabled=value||!!photo;
  resize();
}
function clearDownload(){
  if(downloadURL) URL.revokeObjectURL(downloadURL);
  $('save').hidden=true;
}
function download(blob,name){
  clearDownload();
  downloadURL=URL.createObjectURL(blob);
  const a=$('save');a.href=downloadURL;a.download=name;a.hidden=false;a.click();
}
function openMedia(file){
  if(busy||!file) return;
  const id=++sourceID;
  video.pause();ready=false;clearDownload();photo=null;from=to=0;
  video.onerror=null;video.onloadeddata=null;
  video.removeAttribute('src');video.load();
  if(sourceURL) URL.revokeObjectURL(sourceURL);
  sourceURL=typeof file==='string'?null:URL.createObjectURL(file);
  $('filename').textContent=file.name||'Sample clip';$('meta').textContent='';
  $('empty').hidden=false;$('stage').hidden=true;$('transport').hidden=true;
  $('export').disabled=true;$('snapshot').disabled=true;say('Opening clip…');
  function failure(){
    if(id!==sourceID) return;
    if(busy) abort('Decode error during export.');
    ready=false;$('empty').hidden=false;$('stage').hidden=true;$('export').disabled=true;
    say('Could not decode that file. Try an H.264 MP4, a JPEG, or a PNG.');
  }
  function loaded(){
    if(id!==sourceID) return;
    if(!photo&&(!video.videoWidth||!Number.isFinite(video.duration)||video.duration<=0)) {failure();return}
    ready=true;
    from=clips[selected]?.from||0;
    to=photo?0:(clips[selected]?.to||video.duration);
    if(from) video.currentTime=from;
    $('seek').max=to;$('duration').textContent=clock(to);
    $('empty').hidden=true;$('stage').hidden=false;$('transport').hidden=!!photo;
    $('export').textContent=photo?'Export '+$('still').value+' ↓':clips.length>1?'Join & export ↓':'Export video ↓';
    $('audio').parentElement.hidden=!!photo;
    lock(false);
    say(typeof file==='string'?'Two-second demo · Drag the split or choose Edit to see the full look.':'Drag the split to compare. Only the edited picture goes into your export.');
    values();
    if(!photo&&ready&&!matchMedia('(prefers-reduced-motion: reduce)').matches) play();
  }
  if(file.type?.startsWith('image/')||/\.(png|jpe?g|webp)$/i.test(file.name||'')) {
    photo=new Image();photo.onload=loaded;photo.onerror=failure;photo.src=sourceURL;
  }else{
    syncMute(true);video.onloadeddata=loaded;video.onerror=failure;
    video.src=sourceURL||file;video.load();
  }
}
$('open').onclick=$('empty').onclick=()=>{adding=false;$('file').click()};
$('append').onclick=()=>{adding=true;$('file').click()};
$('file').onchange=e=>{ingest([...e.target.files],adding);e.target.value=''};
window.ondragover=e=>e.preventDefault();
window.ondrop=e=>{e.preventDefault();ingest([...e.dataTransfer.files],false)};
window.onresize=()=>{if(!busy){resize();draw()}};
$('split').oninput=e=>{$('stage').style.setProperty('--split',e.target.value+'%');draw()};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>view(b.dataset.mode));
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>choose(b.dataset.preset));
for(const name of ['Original',...C.names,'Custom']) $('preset').add(new Option(name,name));
$('preset').onchange=e=>choose(e.target.value);
$('random').onclick=()=>{
  const pick=(low,high)=>Math.round(low+(high-low)*Math.random());
  s=C.read({...s,name:'Custom',brightness:pick(-13,10),warmth:pick(-60,80),contrast:pick(90,170),
    saturation:pick(0,190),noise:pick(6,56),vignette:pick(10,68),sharpness:pick(18,78)});
  if(mode==='source') view('edit');
  values();
};
$('reset').onclick=()=>{s=C.read({name:'Original'});values();say('The picture is reset. Your trim is unchanged.')};
for(const k in C.options) $(k).onchange=e=>{
  s[k]=k==='aspect'?e.target.value:Number(e.target.value);values();
};
Object.entries(C.controls).forEach(([key,[label,min,max,step]],index)=>{
  const row=document.createElement('label');
  row.innerHTML=label+'<input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><output id="'+key+'Value"></output>';
  $(index<4?'motion':'grade').append(row);
  $(key).oninput=e=>{
    s[key]=Number(e.target.value);guide();
    $(key+'Value').textContent=key==='zoom'?s[key].toFixed(2)+'×':s[key];
    if(mode==='source') view('edit');
    draw();
  };
});
$('store').onclick=()=>{
  download(new Blob([JSON.stringify(s,null,2)+'\n'],{type:'application/json'}),'second-angle.json');
  say('Saved the settings without media or trim points.');
};
$('load').onclick=()=>$('recipe').click();
$('recipe').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file) return;
  try{
    if(file.size>16384) throw Error();
    const next=C.read(JSON.parse(await file.text()));
    if(!busy){s=next;values();say('Recipe loaded.')}
  }catch{say('Choose a valid Second Angle JSON recipe.')}
};
$('share').onclick=async()=>{
  const settings=encodeURIComponent(JSON.stringify(s));
  const text=location.protocol==='file:'?JSON.stringify(s):location.href.split('#')[0]+'#look='+settings;
  try{await navigator.clipboard.writeText(text);say(location.protocol==='file:'?'Copied the JSON recipe.':'Look link copied. Only settings are shared.')}
  catch{window.prompt('Copy the look',text)}
};

function restore(task) {
  if(task!==job) return;
  job=null;
  task.release?.();
  task.context?.close();
  task.stream?.getTracks().forEach(t=>t.stop());
  if(task.destination&&!task.reel) graph.node.disconnect(task.destination);
  lock(false);
  if(!photo) {
    syncMute(task.muted);
    if(ready) video.currentTime=task.position;
  }
  draw();
}
function abort(message) {
  const task=job;
  if(!task) return;
  video.pause();
  if(task.recorder&&task.recorder.state!=='inactive') task.recorder.stop();
  restore(task);say(message);
}
function finish(){
  video.pause();
  if(job?.recorder&&job.recorder.state!=='inactive') job.recorder.stop();
}
$('cancel').onclick=()=>abort('Export canceled. Your edits are here.');
document.onvisibilitychange=()=>{
  if(busy&&document.hidden&&!photo) abort('Export interrupted. Keep this tab visible while recording.');
};
function seekToStart(){
  if(video.currentTime===from&&!video.seeking) return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const onseek=()=>{clearTimeout(timer);resolve()};
    const timer=setTimeout(()=>{video.removeEventListener('seeked',onseek);reject(Error('Could not seek to the cut.'))},8000);
    video.addEventListener('seeked',onseek,{once:true});
    video.currentTime=from;
  });
}
async function addAudio(task){
  if(!graph){
    const context=new AudioContext();
    const node=context.createMediaElementSource(video);
    const monitor=context.createGain();
    node.connect(monitor).connect(context.destination);
    graph={context,node,monitor};
  }
  syncMute(true);
  await graph.context.resume();
  if(task!==job) return;
  task.destination=graph.context.createMediaStreamDestination();
  graph.node.connect(task.destination);
  task.stream.addTrack(task.destination.stream.getAudioTracks()[0]);
}
$('export').onclick=async()=>{
  if(!ready||busy) return;
  video.pause();clearDownload();
  const task=job={position:current(),muted:$('sound').textContent==='Unmute'};
  lock(true);
  const stem='second-angle-'+s.name.toLowerCase().replaceAll(' ','-');
  try{
    if(photo) {
      draw();
      canvas.toBlob(blob=>{
        if(task!==job) return;
        restore(task);
        if(!blob) return say('Image export failed.');
        download(blob,stem+'.'+$('still').value.toLowerCase());say('Saved the edited photo.');
      },stillType(),.96);
      return;
    }
    if(!window.MediaRecorder||!canvas.captureStream) throw Error('Recording unavailable. Use the FFmpeg renderer in the repo.');
    say('Preparing the cut…');
    task.stream=canvas.captureStream(s.fps);
    task.reel=clips.length>1;
    if(task.reel){
      if($('audio').checked&&clips.some(c=>typeof c.file!=='string')){
        task.context=new AudioContext();
        task.destination=task.context.createMediaStreamDestination();
        task.stream.addTrack(task.destination.stream.getAudioTracks()[0]);
        await task.context.resume();
      }
    }else if($('audio').checked&&sourceURL) await addAudio(task);
    if(task!==job) return;
    if(!task.reel) await seekToStart();
    if(task!==job) return;
    if(!task.reel) draw();
    if(task!==job) return;
    const candidates=task.destination?['video/mp4;codecs=avc1.42E028,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm']:['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm'];
    const mimeType=candidates.find(type=>MediaRecorder.isTypeSupported(type));
    if(!mimeType) throw Error('No video encoder. Use the FFmpeg renderer in the repo.');
    const recorder=task.recorder=new MediaRecorder(task.stream,{mimeType,videoBitsPerSecond:Number($('quality').value)*1000000});
    const parts=[];
    recorder.ondataavailable=e=>{if(e.data.size) parts.push(e.data)};
    recorder.onerror=()=>{if(job===task) abort('Encoding failed. Try the FFmpeg renderer.')};
    recorder.onstop=()=>{
      if(job!==task) return;
      const type=recorder.mimeType||mimeType;
      const blob=new Blob(parts,{type});
      restore(task);
      if(!blob.size) return say('Empty recording. Use the FFmpeg renderer.');
      const ext=type.includes('mp4')?'mp4':'webm';
      download(blob,stem+'.'+ext);
      say(ext.toUpperCase()+' ready. The split line and labels stay in the editor.');
    };
    if(task.reel){await playSequence(task);return}
    recorder.start(1000);draw();
    say('Exporting in real time. Keep this tab visible.');
    await play();
  }catch(e){if(job===task) abort(e.message+' Try the local renderer if needed.')}
};
if(location.protocol==='file:') $('share').textContent='Copy recipe';
if(location.hash.startsWith('#look=')){
  try {s=C.read(JSON.parse(decodeURIComponent(location.hash.slice(6))))}
  catch {say('Invalid look link. Open a clip and choose another preset.')}
}
$('transport').hidden=true;$('snapshot').disabled=true;
values();
if(demoURL&&location.protocol!=='file:'){
  $('demo').hidden=false;
  $('demo').onclick=()=>ingest([demoURL],false);
  ingest([demoURL],false);
}

function guide(){
  $('lens').textContent=s.zoom.toFixed(2)+'× · '+s.fps+' FPS';
}
$('hud').onchange=()=>{$('guide').hidden=!$('hud').checked};
document.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{
  s.zoom=Number(b.dataset.zoom);view('edit');values();
});
canvas.onclick=e=>{
  if(!ready||busy||mode!=='edit') return;
  const box=canvas.getBoundingClientRect();
  s.x=Math.round(100*(e.clientX-box.left)/box.width);
  s.y=Math.round(100*(e.clientY-box.top)/box.height);
  values();
};
function stillType(){return $('still').value==='PNG'?'image/png':'image/jpeg'}
$('still').onchange=()=>{if(photo) $('export').textContent='Export '+$('still').value+' ↓'};
$('snapshot').onclick=()=>{
  if(!ready||busy) return;
  if(photo) return $('export').click();
  video.pause();
  const off=document.createElement('canvas');
  [off.width,off.height]=C.size(video.videoWidth,video.videoHeight,s.aspect,4096);
  paintToStill(off);
  const ext=$('still').value.toLowerCase();
  off.toBlob(blob=>{if(blob) download(blob,'second-angle-frame.'+ext)},stillType(),.96);
};
function paintToStill(off){
  const ctx=off.getContext('2d');
  const ratio=Math.min(video.videoWidth/off.width,video.videoHeight/off.height)/s.zoom;
  const w=ratio*off.width,h=ratio*off.height,t=Math.max(0,current()-from)/s.speed;
  const scale=C.margin(off.width,off.height,s.shake);
  ctx.translate(off.width/2,off.height/2);ctx.rotate(C.motion(t,s.shake));ctx.scale(scale,scale);
  ctx.drawImage(video,(video.videoWidth-w)*s.x/100,(video.videoHeight-h)*s.y/100,w,h,
    -off.width/2,-off.height/2,off.width,off.height);
  gradeCPU(ctx,off.width,off.height,s,t);
}
function ingest(files,append){
  if(!files.length||busy) return;
  const next=(append?clips:[]).concat(files.map(file=>({file})));
  if(next.length>20) return say('A sequence holds up to 20 clips.');
  if(next.length>1&&next.some(c=>c.file.type?.startsWith('image/')||/\.(png|jpe?g|webp)$/i.test(c.file.name||'')))
    return say('Choose videos for a sequence. Open still images one at a time.');
  clips=next;
  selectClip(append?selected:0);
}
function selectClip(index){
  selected=index;
  const file=clips[index].file;
  $('reel').hidden=(typeof file==='string'&&clips.length===1)||file.type?.startsWith('image/')||false;
  $('clips').replaceChildren();
  clips.forEach(({file},i)=>{
    const cell=document.createElement('span');
    function add(label,hint,action){
      const b=document.createElement('button');b.textContent=label;b.title=hint;
      b.setAttribute('aria-label',hint);b.onclick=action;cell.append(b);return b;
    }
    const title=(i+1)+' · '+(file.name||'Sample');
    add(title,title,()=>selectClip(i)).setAttribute('aria-pressed',i===index);
    if(i>0) add('←','Move clip '+(i+1)+' earlier',()=>{
      [clips[i-1],clips[i]]=[clips[i],clips[i-1]];selectClip(i-1);
    });
    if(clips.length>1) add('×','Remove clip '+(i+1),()=>{
      clips.splice(i,1);selectClip(Math.min(i,clips.length-1));
    });
    $('clips').append(cell);
  });
  openMedia(file);
}
// Pause between files so decoder startup time never becomes a gap in the reel.
async function playSequence(task){
  for(const [index,clip] of clips.entries()){
    if(task!==job) return;
    say('Exporting clip '+(index+1)+' of '+clips.length+'. Keep this tab open.');
    await new Promise((resolve,reject)=>{
      const v=document.createElement('video');
      v.playsInline=true;v.muted=!task.destination;v.preload='auto';
      const url=typeof clip.file==='string'?clip.file:URL.createObjectURL(clip.file);
      let raf,node,done=false;
      if(task.destination){
        node=task.context.createMediaElementSource(v);node.connect(task.destination);
      }
      const timer=setTimeout(()=>end(Error('Could not open clip '+(index+1))),15000);
      function end(error){
        if(done) return;
        done=true;clearTimeout(timer);cancelAnimationFrame(raf);
        if(task.recorder.state==='recording'&&index<clips.length-1) task.recorder.pause();
        v.pause();node?.disconnect();
        v.removeAttribute('src');v.load();
        if(typeof clip.file!=='string') URL.revokeObjectURL(url);
        task.release=null;
        if(error) reject(error);else resolve();
      }
      task.release=()=>end();
      const start=clip.from||0;
      function step(){
        if(done) return;
        if(v.ended||v.currentTime>=(clip.to||v.duration)) return end();
        try{paint(v,s,Math.max(0,v.currentTime-start)/s.speed,0)}
        catch(err){return end(err)}
        raf=requestAnimationFrame(step);
      }
      async function begin(){
        if(task!==job||done) return;
        try{
          v.playbackRate=s.speed;
          await v.play();
          if(task!==job||done) return;
          clearTimeout(timer);
          if(task.recorder.state==='inactive') task.recorder.start(1000);
          else task.recorder.resume();
          step();
        }catch(err){end(err)}
      }
      v.onloadeddata=()=>{
        if(!v.videoWidth||!Number.isFinite(v.duration)) return end(Error('Choose compatible videos.'));
        if(start>0){v.addEventListener('seeked',begin,{once:true});v.currentTime=start}
        else begin();
      };
      v.onended=()=>end();
      v.onerror=()=>end(Error('Cannot decode clip '+(index+1)+'.'));
      v.src=url;
    });
  }
  if(task===job) finish();
}
