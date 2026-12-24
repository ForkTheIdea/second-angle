const assert=require('node:assert/strict');
const {angles,brief,framing}=require('./camera.js');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const code=fs.readFileSync('studio.js','utf8');
new Function(code);
for(const [,id] of code.matchAll(/el\('([^']+)'\)/g)) assert(html.includes('id="'+id+'"'),id);
for(const mode of ['Photo','Video']){
  const cards=angles.map((a,i)=>brief('Test moment','blue candle',mode,i));
  assert.equal(new Set(cards.map(c=>c.direction)).size,3);
  for(const c of cards){
    for(const field of [c.direction,c.message]){
      assert(field.includes('blue candle') && field.includes('Test moment'));
      if(mode==='Photo')assert(!/seconds|film |video/i.test(field));
    }
  }
}
for(const [w,h] of [[1080,1920],[1920,1080],[720,720]]){
  assert.deepEqual(framing(w,h,0,0,0),[0,0,w,h]);
  for(let t=0;t<60;t+=1/30)for(const m of [0,9,38,100]){
    const [x,y,cw,ch]=framing(w,h,t,0,m);
    assert(x<=0 && y<=0 && x+cw>=w && y+ch>=h);
  }
}
const moment=html.match(/<textarea[^>]+>([^<]+)/)[1];
const detail=html.match(/id="detail" value="([^"]+)/)[1];
assert(brief(moment,detail,'Video',2).motion.includes('packet'));
assert(!brief(moment,'a matchbook','Video',2).motion.includes('packet'));
console.log('Passed shot cards, control references and crop coverage.');
