# Second Angle

**How would this scene feel if a friend had filmed it on their phone?**

Second Angle is a small video editor for that one question. Open a clip, drag the divider across the moving picture and change the feel of the shot. Your footage stays on your device.

**[Download the editor and five looks](https://github.com/ForkTheIdea/second-angle/archive/refs/heads/main.zip)** · [Watch the three-preset comparison](second-angle.mp4)

![The same two seconds, first as shot and then with Paparazzi Flash. The right side crops closer and shifts with a handheld movement.](comparison.gif)

## Try the five looks from the X video

1. Unzip the download and open `index.html` in a recent desktop browser. No install, API key or account is needed.
2. Choose **Open clips**, select the included two-second [demo.mp4](demo.mp4) or your own clip, then choose **Edit**.
3. Choose **Load** and select a JSON file from [looks](looks). The files are numbered in the same order as the video. Compare 01 and 04 on the same paused frame, then press play.
4. Try **Surprise Me** to vary seven image controls. Adjust **Handheld** separately. Choose **Save recipe** to keep your settings or **Export video** to save the result.

We generated the subject using a prompt from our library. The X video replays five selections from ten Surprise Me presses in our original studio. We rendered the settings in Second Angle and added a pointer to show the changes. Load the recipes for those exact settings. New presses are random.

For a separate comparison, open `replay.html` from the unzipped folder. Switch between the original, **35mm Punch**, **Paparazzi Flash** and **Mono Punch**. These three studio renders illustrate how framing and motion change the scene. The editor's versions can vary.

The comparison above pairs the source with a **Paparazzi Flash** render from the included command-line tool. Watch the light above her head and the space around her shoulders as she turns. The right side crops closer, tilts, increases contrast and darkens the corners.

## Give a friend the same two seconds

1. Open a video. Pause, scrub to your moment and press **Set in**. Move forward two seconds and press **Set out**.
2. Pick **Natural**. Use **Split** to compare the original framing with the edit on the same frame. Drag the line all the way across.
3. Try **Nightclub Phone**, then turn **Handheld** down to zero. Bring it back just until you can feel someone holding the phone.
4. In **Edit**, tap **2×** and click toward the person reacting to the moment. Try **½×** for the replay. Play both versions.
5. **Export video** saves the edit without the divider or guides. **Save recipe** makes a tiny JSON file. Send that to a friend and have them load it on different footage. What did they have to change?

Try it on a staged shoot to get a handheld cutaway, on a birthday clip to catch the person behind the cake, or on a polished generated shot to make it fit between two clips from your camera roll.

## Cut a sequence

Open up to 20 videos together, or use **Add clips**. Select a clip to trim it, move it earlier with **←**, or remove it with **×**. Choose a frame, speed and look for the whole sequence. The selected clip sets the output size. **Join & export** plays the cuts in order and saves one file. Use matching source dimensions or choose a fixed frame such as 9:16 for mixed footage.

The sound button controls monitoring. **Keep clip audio** controls the export. The editor reads the audio track in your file and never asks for microphone access. Photos open one at a time. Use **Save frame** on video or export an image as JPG or PNG.

## How it works

- **Framing** starts with the chosen aspect ratio, then a 1–3× crop. The two position sliders move the crop across available pixels.
- **Handheld** combines four small rotations over time. Extra space around the crop keeps the corners covered. Set movement to zero for a locked frame.
- **Color and texture** combine exposure, contrast, saturation, warmth, sharpness, changing grain and edge shading. The 20 looks are editable starting points. Each one takes a different approach to the look and movement of a phone recording.
- **Recipes** contain the look, crop, speed, frame rate and aspect ratio. They leave out files, filenames and trim points. In a hosted copy, **Copy look link** puts the settings in the URL fragment. The offline version copies JSON.

## Export notes

Browser recording runs in real time. Leave the tab visible until the download finishes. MP4 is preferred, with WebM as a fallback. Frame rate is a target, and a busy device can drop frames. The long edge is capped at 1920 pixels for video and 4096 for stills. H.264 MP4 is a good starting point if a MOV or HEVC file won't open. Very slow playback can mute audio in some browsers.

For a controlled H.264 MP4 render of a single clip, use Node.js 20+ and FFmpeg with ffprobe and libx264 on your PATH. No npm packages are needed.

```sh
node render.cjs --list
node render.cjs input.mov take.mp4 "Natural" start=0 end=2
node render.cjs input.mp4 vertical.mp4 "Nightclub Phone" aspect=9:16 zoom=1.2 shake=28
node render.cjs input.mp4 replay.mp4 second-angle.json speed=0.5 fps=30
```

Times are in seconds of the source. The renderer keeps the first audio track when present and adjusts its tempo. Add `audio=off` to omit it. It preserves the cropped resolution with even dimensions, and refuses to overwrite an existing file. The browser and FFmpeg share the same controls and movement model. Their color, sharpening and grain filters can produce slightly different pixels.

## Build your own studio

We build micro-editors around one creative question at a time. AI should amplify your imagination, never replace it.

We started with Midjourney. Once a still could move, we kept asking how to make that shot feel like it belonged beside footage we filmed ourselves. One of our favorite fixes was to crop a little too close and let the camera move.

Over time we connected tools for images, motion, sound and editing. Picture a small ComfyUI graph, except half the connections live in our heads and the rest run on our machines. This is the first piece of that multimedia workflow we’re sharing.

Fork [camera.js](camera.js) to add a look. [preview.js](preview.js) draws frames, [studio.js](studio.js) handles the timeline and recording, and [render.cjs](render.cjs) turns a recipe into FFmpeg filters. Run `node test.cjs` for recipe checks, or `node test.cjs --video` to render every look and verify audio timing, trim and output protection.

[Show us what you connected](https://github.com/ForkTheIdea/second-angle/issues). Tell us the two tools you’re trying to join and the part you still have to do by hand. We’d love to build that next piece with you.

*Fork the Idea · Take an idea. Make it yours.*
