'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const C=require('./camera.js');
const {render}=require('./render.cjs');
assert.equal(C.names.length,20);
assert.throws(()=>C.read({name:'__proto__'}));
assert.throws(()=>C.read({name:'Natural',speed:0}));
assert.throws(()=>C.read({name:'Natural',zoom:Infinity}));
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const ui=fs.readFileSync(path.join(__dirname,'studio.js'),'utf8');
for(const [,id] of ui.matchAll(/\$\('([a-zA-Z]+)'\)/g)) assert.ok(html.includes('id="'+id+'"'),id);
// Ensure every shared look can be loaded and its seven grades are in range.
const limits=[...ui.matchAll(/(\w+):pick\((-?\d+),(-?\d+)\)/g)];
assert.equal(limits.length,7);
for(let i=1;i<=5;i++) {
  const recipe=JSON.parse(fs.readFileSync(path.join(__dirname,'looks','look-0'+i+'.json'),'utf8'));
  assert.deepEqual(C.read(recipe),recipe);
  for(const [,key,min,max] of limits) assert(recipe[key]>=+min&&recipe[key]<=+max,key);
}
for(const name of C.names) {
  const recipe=C.read({name});
  assert.deepEqual(C.read(JSON.parse(JSON.stringify(recipe))),recipe);
  for(const aspect of C.options.aspect){
    for(const [a,b] of [[1920,1080],[1080,1920],[801,603]]){
      const [w,h]=C.size(a,b,aspect,1280);
      assert.ok(w<=a&&h<=b&&w%2===0&&h%2===0);
      for(let t=0;t<8;t+=.05){
        const rad=C.motion(t,recipe.shake);
        assert.ok(Math.abs(Math.cos(rad))+Math.abs(Math.sin(rad))*Math.max(w/h,h/w)<=C.margin(w,h,recipe.shake)+1e-9);
      }
    }
  }
}
console.log('20 recipes, camera coverage, validation and UI bindings passed.');
if(process.argv.includes('--video')){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'angle-test-'));
  const file=n=>path.join(dir,n+'.mp4');
  const info=f=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f]));
  try{
    execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=size=320x180:rate=30:duration=1',
      '-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-shortest','-c:v','libx264','-c:a','aac',file('input')]);
    for(const name of C.names){
      render([file('input'),file(name),name,'end=0.5']);
      const v=info(file(name)).streams;
      assert.deepEqual(v.map(x=>x.codec_name),['h264','aac']);
      assert.equal(+v[0].nb_frames,15);
    }
    const settings=path.join(dir,'recipe.json');
    fs.writeFileSync(settings,JSON.stringify(C.read({name:'Natural',aspect:'9:16',fps:24,speed:.25})));
    render([file('input'),file('short'),settings,'start=0.25','end=0.75']);
    const cut=info(file('short'));
    assert.equal(cut.streams[0].width,100);
    assert.equal(cut.streams[0].height,180);
    assert.ok(Math.abs(cut.streams[0].duration-2)<.15);
    assert.ok(Math.abs(cut.streams[1].duration-2)<.18);
    assert.throws(()=>render([file('input'),file('short')]),/already exists/);
    render([file('input'),file('mute'),'Noir','audio=off']);
    render([file('mute'),file('silent'),'Pro Clean']);
    assert.equal(info(file('silent')).streams.length,1);
    console.log('MP4, silent input, trim, recipe, speed, audio timing and overwrite checks passed.');
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
