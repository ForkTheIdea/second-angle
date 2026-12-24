'use strict';

// The first six values affect stills and video. The last two affect only motion.
// Crop %, horizontal bias, vertical bias, exposure, texture, softness, drift, light settling.
const looks = [
  {
    title:'1× Everyday',
    shot:'An unposed iPhone photo from a friend standing a step away. Rear camera at chest height. Put the subject just off center. Let the background stay readable and keep the available light.',
    move:'Hold the phone in one hand. Follow the action a fraction late, correct the framing once, then settle. Keep the same distance.',
    tip:'Start here. If the original already looks handheld, set drift to zero.',
    values:[5,24,-8,0,3,0,18,6]
  },
  {
    title:'0.5× Ultra wide',
    shot:'An iPhone ultra-wide snapshot from very close, slightly below eye level. A hand near the lens looks large. Keep faces near the center. Let the edges stretch gently and show the ceiling or ground.',
    move:'Take one step back to fit more into the frame. Let the edge of a sleeve cross the corner. Keep the lens wide throughout.',
    tip:'Start with a wide source. The prompt sets perspective. A crop cannot add a wider field of view.',
    values:[0,0,0,1,4,1,28,12]
  },
  {
    title:'Front camera',
    shot:'A casual arm’s-length iPhone selfie. A shoulder runs off the edge. Eyeline just below the lens, natural skin texture, soft fine detail and uneven window light.',
    move:'The person holding the phone checks the screen, glances up, and adjusts their wrist. Keep the movement small.',
    tip:'Use a source shot from arm’s length. Leave a little less headroom than you would in a portrait.',
    values:[9,-18,-30,3,4,3,32,8]
  },
  {
    title:'Night flash',
    shot:'A spontaneous iPhone snapshot after dark. Direct on-camera flash catches the nearest face and reflective fabric. Hard shadows behind the subject. Background light falls off quickly.',
    move:'Use a steady phone light throughout. Let exposure dip briefly when something bright enters the frame, then recover. No flashing effects.',
    tip:'Use a source with frontal light. The editor adjusts brightness and texture without inventing shadows.',
    values:[6,22,9,5,8,1,19,28]
  },
  {
    title:'Low light',
    shot:'A handheld iPhone shot in low light. Keep the mixed colors of existing light sources. Preserve dark corners and a little shadow noise. Allow a moving hand to blur slightly.',
    move:'Hold on the subject as a bright object crosses the edge of the frame. Let focus hesitate briefly and exposure settle.',
    tip:'Keep the dark areas dark. Stop increasing texture as soon as the grain draws attention.',
    values:[4,-10,18,-6,11,2,14,20]
  },
  {
    title:'Digital zoom',
    shot:'An iPhone photo taken from the back of a crowd with digital zoom. Slight loss of fine detail, an imperfect crop, one obstruction along the edge. No portrait blur.',
    move:'Begin already zoomed in. Drift a little past the action, correct once and hold. Avoid a continuous push-in.',
    tip:'Pick a detail in the distance. Use the two offset controls to follow it away from the center.',
    values:[38,36,-14,-2,7,4,46,5]
  }
];

function brief(subject,detail,format,index){
  const look=looks[index];
  const video=format==='Video';
  const shot=video ? look.shot.replace(/photo|snapshot|selfie/, 'recording').replace('Direct on-camera flash','A steady phone light') : look.shot;
  return {
    direction:[video?'One continuous eight-second vertical 9:16 iPhone clip.':'A vertical 3:4 iPhone photo.',
      subject,detail?'Keep this detail visible — '+detail+'.':'',shot,video?look.move:'',
      'Natural proportions. No text, camera interface, skin retouching or cinematic color grade.'].filter(Boolean).join(' '),
    motion:video?look.move:'',
    tip:look.tip
  };
}

// Only the chosen crop is available for repositioning. Reserve separate space for drift.
function framing(w,h,t,crop,motion,x=0,y=0){
  const s=motion/100;
  const dx=s*(0.010*Math.sin(2.3*t)+0.003*Math.sin(11*t)+0.002*Math.sin(4.1*t));
  const dy=s*(0.008*Math.cos(3.7*t)+0.002*Math.cos(17*t));
  const margin=0.036*s;
  const scale=1+crop/100+margin;
  return [w*(dx-margin/2-crop*(1+x/100)/200),h*(dy-margin/2-crop*(1+y/100)/200),w*scale,h*scale];
}

function progress(t,mark,delay){
  if(mark===null)return 1;
  const u=Math.min(1,Math.max(0,(t-mark-delay)/0.35));
  return u*u*(3-2*u);
}

function brightness(exposure,settle,t){
  return exposure+settle*0.35*Math.exp(-t*2.4);
}

if(typeof module!=='undefined')module.exports={looks,brief,framing,brightness,progress};
