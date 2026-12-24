'use strict';

const angles = [
  {
    title: 'The witness',
    frame: 'Rear phone camera at chest height, one step behind the group. A nearby shoulder cuts into the lower corner. Keep the background legible.',
    move: 'Hold still until the action starts, then follow it half a beat late. Let exposure settle after the turn.',
    ask: 'Stay a few steps back. Film what happens and keep rolling through the first laugh.',
    values: [4, -2, 3, 18]
  },
  {
    title: 'The accomplice',
    frame: 'Front camera at arm’s length, two faces sharing the edge of the frame. Mixed light, slightly soft fine detail, natural skin texture.',
    move: 'Turn toward the friend beside you. Let a face slip out of frame for a moment before correcting.',
    ask: 'Keep the phone on you and the person next to you. I want your reaction when it happens.',
    values: [9, 5, 5, 38]
  },
  {
    title: 'The evidence',
    frame: 'Close phone snapshot of the small detail left behind. A little digital zoom, ordinary room light, uneven framing, no studio lighting.',
    move: 'Start on the nearby surface. Find the detail and hold it for the last two seconds.',
    ask: 'Find the one object that gives the whole story away. Film it up close and hold for a beat.',
    values: [22, 0, 8, 9]
  }
];

function brief(moment, detail, format, index) {
  const a = angles[index];
  const video = format === 'Video';
  return {
    direction: [video ? 'One uninterrupted eight-second phone video.' : 'A single candid phone photograph.',
      moment, 'Continuity detail — ' + detail, a.frame, video ? a.move : 'Catch an unposed instant.',
      'Vertical 9:16, available light, realistic proportions, no captions or camera overlay.'].join(' '),
    message: [moment, a.ask, 'Look for ' + detail, video ? 'Eight seconds, vertical.' : 'One vertical photo is enough.'].join(' ')
      .replace(video ? /$^/ : /Film what happens and keep rolling through the first laugh\./, 'Catch the first laugh.')
      .replace(video ? /$^/ : /Film it up close and hold for a beat\./, 'Take a close-up.')
  };
}

function framing(w,h,t,crop,motion) {
  const strength = motion / 100;
  const dx = strength * (0.011*Math.sin(2.3*t) + 0.003*Math.sin(11*t));
  const dy = strength * (0.008*Math.cos(3.7*t) + 0.002*Math.cos(17*t));
  const scale = 1 + crop/100 + 0.035*strength;
  return [(1-scale)*w/2+w*dx, (1-scale)*h/2+h*dy, w*scale, h*scale];
}

if (typeof module !== 'undefined') module.exports = {angles,brief,framing};
