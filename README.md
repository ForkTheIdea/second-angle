# iPhone Aesthetic

**Which one feels like a friend just texted it to you, A or B?**

![Two generated views of a friend trying to fit a huge bouquet into a car. A is close with a sharp background. B is framed farther back with a soft background.](comparison.jpg)

Both images are generated. Choose first, then tap your answer.

<details>
<summary><strong>I picked A</strong></summary>

We aimed for the casual iPhone look in A. The flowers crowd the lens, the car in the background stays sharp and the building leans into the frame. Think about which detail you noticed first.

**Steal this line for your next prompt**

```text
Hold the phone a step too close. Leave the parked cars in focus and let the edge of the frame cut through the flowers.
```

</details>

<details>
<summary><strong>I picked B</strong></summary>

B could feel like a friend using Portrait mode. The softer background and careful framing draw your eye to her face and the ribbon. We aimed for a quick wide-angle phone snap in A.

**Try changing just the camera direction**

```text
Step back until the whole bouquet fits. Keep the face and the orange ribbon sharp, with a soft background.
```

</details>

## Your turn

Replace the bouquet with something from your own group chat. Keep the subject the same and change only the camera direction. Show both results to a friend. Ask which one they would have sent and what gave it away.

The comparison above illustrates two different generation directions. The local editor lets you test framing, motion and texture on media you bring to it.

## Try the same scene two ways

**Photo · 0.5× ultra-wide**

```text
A friend is laughing while trying to fit a huge bouquet into the back seat
of a small car. Vertical 3:4 iPhone snapshot, 0.5× rear lens. The person
taking it is standing too close. Flowers fill the near corner, one elbow
is cut off and an orange ribbon hangs out of the door. Keep the parked
cars in the background readable. Ordinary daylight, natural skin texture.
```

**Video · 1× rear camera**

Use the same subject and setting. Try this as an eight-second video prompt.

```text
A friend tries to fit a huge bouquet into the back seat of a small car.
One continuous vertical iPhone recording, 1× rear camera, handheld.
Start on the flowers. The car door closes on the orange ribbon. The
person filming notices a beat late, tilts down to the ribbon and holds
there as the door opens again. Available daylight. No cuts or slow motion.
```

Now change just one thing. Have the camera follow the ribbon **before** the door closes. Which version feels rehearsed? Which feels like someone happened to catch it?

### See the timing change on your own clip

Open a clip in the editor. Pick **Digital zoom**, pause the source at the action and set the horizontal and vertical sliders to frame the detail. Click **Mark action**. Play from the start with **Delay** at zero, then again at 0.5 seconds. The crop moves from the center to the selected detail. The delay changes when that move starts.

## Six ways to get the look

| Look | Tell the image or video tool | Try in the local editor |
| --- | --- | --- |
| 1× Everyday | Frame from chest height and leave the background readable. | A slightly off-center crop and a small amount of drift. |
| 0.5× Ultra wide | Put something close to the lens. Keep faces near the middle. | Start wide and keep the crop at zero. |
| Front camera | Let a shoulder run off the edge and the eyes glance toward the screen. | Shift the crop and soften fine detail. |
| Night flash | Light the nearest subject directly and let the background fall away. | Use a source with frontal light. Try a small brightness lift. |
| Low light | Keep competing light colors and let a moving hand blur. | Lower exposure and add a little texture. |
| Digital zoom | Shoot through a crowd. Let a shoulder get in the way. | Crop into a distant detail. Soften it slightly and try more drift. |

## Try it on your own media

Download **Code → Download ZIP**, unzip the folder and open **index.html** in desktop Chrome. Keep both JavaScript files beside it. No account, installation or server required.

1. Choose **Photo** or **Video**. Replace the subject and the detail you want to keep. Switch looks and copy the prompt into your creative tool.
2. Open an image or short clip. Switch between looks and tap **Original** to compare the same frame. Adjust **Crop** before using the horizontal and vertical controls. For clips that already move, try zero drift first.
3. Save a JPG or silent clip. **Save this workflow** keeps your image prompt, motion directions and slider values together in a text file. Pass it to a friend and see how differently they shoot it.

The editor works locally on the media you supply. It can crop, soften, adjust light, add texture and move the frame. Lens perspective, focus changes, the timing of a reaction and the direction of light belong in the source shot or prompt. The looks are creative approximations. The app does not generate media or reproduce Apple’s camera processing.

## How we put it together

We started with Midjourney. Once we had a still we liked, we wanted to see what would happen if we could keep that moment going for another few seconds.

Today a single shot might start as a still, go through a video tool, pick up a few seconds of footage we filmed ourselves and land in a local editor. If you’ve seen a ComfyUI graph, imagine a simpler version where half the connections are still in our heads.

We’re putting those connections on paper and sharing the code. Take one part for your own studio. Try putting it between two tools you already use. If you’re stuck, [tell us what goes in, what comes out and what you wish happened in between](https://github.com/ForkTheIdea/second-angle/issues). We’d love to work on it with you.

## Fork the experiment

Add a look in [camera.js](camera.js). Give it a framing prompt, a motion cue, a practical tip and eight starting values. The values control crop, horizontal and vertical position, exposure, texture, softness, drift and light settling. [studio.js](studio.js) handles local preview and export. Run `node test.cjs` to check the prompts, control references and crop coverage.

Exports retain the source aspect ratio with even-pixel rounding. Photos are limited to 4096 pixels on the long edge and clips to 1920. Video records in real time at up to 30 fps as WebM or MP4 depending on browser support. Keep the tab visible. Use the original soundtrack separately. Ask before sharing someone’s likeness and label imagined scenes.

*Fork the Idea · Take an idea. Make it yours.*
