const assert=require('node:assert/strict');
const {looks,brief,framing,brightness,progress}=require('./camera.js');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const code=fs.readFileSync('studio.js','utf8');
new Function(code);
for(const [,id] of code.matchAll(/el\('([^']+)'\)/g)) assert(html.includes('id="'+id+'"'),id);
assert.equal(looks.length,6);
for(const mode of ['Photo','Video']){
  const cards=looks.map((a,i)=>brief('A friend laughing','orange ribbon',mode,i));
  assert.equal(new Set(cards.map(c=>c.direction)).size,looks.length);
  for(const c of cards){
    assert(c.direction.includes('orange ribbon') && c.direction.includes('A friend laughing'));
    assert(c.direction.includes('iPhone') && c.tip.length>5);
    assert.equal(!!c.motion,mode==='Video');
    if(mode==='Photo')assert(!/seconds|film |video/i.test(c.direction));
    else assert(c.direction.includes('eight-second'));
  }
}
for(const {values} of looks)assert.equal(values.length,8);
for(const [w,h] of [[1080,1920],[1920,1080],[720,720]]){
  assert.deepEqual(framing(w,h,0,0,0),[0,0,w,h]);
  for(let t=0;t<60;t+=1/30){
    for(const [crop,x,y,,,,drift] of [...looks.map(l=>l.values),[55,100,-100,0,0,0,100],[55,-100,100,0,0,0,100]]){
      const [left,top,cw,ch]=framing(w,h,t,crop,drift,x,y);
      assert(left<=0 && top<=0 && left+cw>=w-1e-8 && top+ch>=h-1e-8);
    }
  }
}
assert(brightness(0,40,0)>brightness(0,40,1));
assert(Math.abs(brightness(0,40,5))<0.001);
assert.equal(progress(1,1,0.5),0);
assert.equal(progress(1.5,1,0.5),0);
assert.equal(progress(2,1,0.5),1);
assert.equal(progress(0,null,0.5),1);
assert(progress(1.6,1,0.5)>0 && progress(1.6,1,0.5)<1);
console.log('Passed 12 prompts, camera settings, control references, exposure settling and frame coverage.');
const readme=fs.readFileSync('README.md','utf8');
const jpg=fs.readFileSync('comparison.jpg');
assert.equal(jpg.readUInt16BE(0),0xffd8);
assert.equal(jpg.readUInt16BE(jpg.length-2),0xffd9);
for(const x of ['A','B']){
  assert(readme.includes('I picked '+x));
  assert(html.includes('id="pick'+x+'"'));
}
assert(html.includes('src="comparison.jpg"') && readme.includes('](comparison.jpg)'));
console.log('A/B example and reveal controls present.');
