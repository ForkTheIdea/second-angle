// Second Angle • shared recipe model for the browser and Node.
(function (root) {
  'use strict';
  const controls = {
    zoom: ['Digital zoom',1,3,.01,1], shake: ['Handheld',0,100,1,0],
    x: ['Frame left / right',0,100,1,50], y: ['Frame up / down',0,100,1,50],
    brightness: ['Exposure',-30,30,1,0], contrast: ['Contrast',50,180,1,100],
    saturation: ['Saturation',0,200,1,100], warmth: ['Warmth',-100,100,1,0],
    noise: ['Grain',0,100,1,0], vignette: ['Edge shade',0,100,1,0],
    sharpness: ['Sharpness',0,100,1,0]
  };
  // zoom, shake, vertical center, exposure, contrast, saturation, warmth, grain, shading, detail
  const table = {
    'Natural':         [1.04,13,50, 0,107,112,  2,10, 9,23],
    'Pro Clean':       [1.00, 0,50, 0,100,100,  0, 0, 0,24],
    'Ultra Raw':       [1.02, 6,50, 1,103,104,  0, 6, 4,32],
    'Paparazzi Flash': [1.23,62,44,-4,154,114, 13,39,56,78],
    'Nightclub Phone': [1.31,78,42,-8,145,158,-30,53,62,57],
    'Golden Hour':     [1.06,16,47, 3,110,125, 48, 6,16,16],
    '35mm Punch':      [1.10,38,48, 1,131,139, 22,36,34,57],
    'Vivid':           [1.04,15,50, 3,119,151,  7, 0, 8,62],
    'Cinematic':       [1.08, 7,48,-3,124, 83,  9,12,38,35],
    'Cool Ambient':    [1.03,11,49,-1,106, 76,-29,16,26,21],
    'Retro':           [1.08,35,49, 4, 85, 74, -9,48,29, 9],
    'Retro Raw':       [1.03,18,50, 2, 92, 95, -5,24,12,20],
    'Minimal Dream':   [1.03,13,50, 4, 89, 88,  8,12,19, 7],
    'Editorial Lens':  [1.08,17,48, 0,123,109,  8,15,22,52],
    'Red Room Flash':  [1.14,49,46,-5,142,165, 85,26,53,61],
    'Black Void':      [1.05,10,48,-7,137, 77, -5,15,72,41],
    'Noir':            [1.04,20,50,-1,143,  0,  0,28,51,48],
    'Clean Noir':      [1.03, 5,50,-1,121, 29,  0, 7,26,42],
    'Noir Retro':      [1.06,24,50, 1,125, 19,-11,47,42,32],
    'Mono Punch':      [1.18,46,45,-3,161,  0,  0,35,59,71]
  };
  const names=Object.keys(table);
  const defaults=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v[4]]));
  const options={aspect:['source','9:16','16:9','1:1','4:5'],fps:[30,24,60],speed:[1,.75,.5,.25,1.5,2]};
  function preset(name) {
    if(!names.includes(name)) throw Error('Unknown preset. Choose one from the list.');
    const [zoom,shake,y,brightness,contrast,saturation,warmth,noise,vignette,sharpness]=table[name];
    return {...defaults,name,zoom,shake,y,brightness,contrast,saturation,warmth,noise,vignette,sharpness};
  }
  function read(input) {
    if(!input || typeof input!=='object' || Array.isArray(input)) throw Error('Choose a Second Angle recipe.');
    const s=['Original','Custom'].includes(input.name)?{...defaults,name:input.name}:preset(input.name);
    for(const [key,[label,min,max,step]] of Object.entries(controls)) {
      const n=input[key]??s[key];
      if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max) throw Error('Check '+label+' ('+min+' to '+max+').');
      s[key]=Number((Math.round(n/step)*step).toFixed(2));
    }
    for(const [k,allowed] of Object.entries(options)) {
      s[k]=input[k]??allowed[0];
      if(!allowed.includes(s[k])) throw Error('Unsupported '+k+'.');
    }
    return s;
  }
  function size(w,h,aspect,max=Infinity) {
    const [a,b]=aspect==='source'?[w,h]:aspect.split(':').map(Number);
    const unit=Math.min(w/a,h/b,max/Math.max(a,b));
    return [a,b].map(dim=>Math.max(2,Math.floor((dim*unit+1e-6)/2)*2));
  }
  // Frequencies are in radians per second of output. The same timestamp always matches.
  const waves=[[.56,3.7,0],[.28,8.9,1.4],[.12,17.4,.7],[.04,31,2.1]];
  function motion(t,shake) {
    return .024*shake/100*waves.reduce((v,[a,f,p])=>v+a*Math.sin(f*t+p),0);
  }
  function margin(w,h,shake) {
    return 1+.024*shake/100*Math.max(w/h,h/w);
  }
  const api={controls,options,names,preset,read,size,motion,margin,waves};
  if(typeof module==='object') module.exports=api;
  else root.Camera=api;
})(globalThis);
