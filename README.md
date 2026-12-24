# Second Angle

**“The diner’s gone. We’re still here.”**

That was the line under Panama City in [our last project](https://github.com/ForkTheIdea/map-print-shop). We had a map of the place. Then we wondered what we’d find if we could scroll back through the camera roll from that night.

What if you could make the photo you wish someone had taken?

## Try it right here

Think of a place you used to go with someone. Before you tell them what you remember, ask them one question.

> If I walked in there right now, what’s the first little thing I’d recognize?

Keep their answer. It’s the part a generator couldn’t know.

<details>
<summary><strong>Try our fictional diner example</strong></summary>

We’d put a folded sugar packet under the short leg of the table. Every time somebody pulled it out to sweeten their coffee, the whole table started rocking again.

</details>

### 1. Make the missing photo

Copy this into an image tool. Swap the place and the detail for yours.

```text
An ordinary late-night diner in Panama City. Vertical phone photo taken
from a booth by someone leaning down to see why the table wobbles.
A folded pink sugar packet sits beneath the short chrome table leg.
The edge of a friend’s sneaker is cut off on the left. Fluorescent light
overhead, faint red light from the window. Focus on the tile grout just
behind the packet. Leave the rest of the room incidental.
```

Try it again from across the booth, with a hand reaching down out of frame. Which one would you send your friend? Ask what feels wrong before you tell them what you changed.

### 2. Give it eight seconds

Use the still you chose as the starting frame in an image-to-video tool. Describe only what changes.

```text
One continuous handheld shot. For two seconds nothing happens.
A hand slides the sugar packet out. The table tips slightly and the
phone lifts a beat late to catch the coffee rippling in its cup.
Keep the same booth, light and floor. No cuts or dramatic camera moves.
```

If the cup changes shape or the room shifts, stay on the table leg for the whole shot. You can film a real cup at home and cut to it. That’s a useful place to connect two tools.

### 3. Give your friend the last edit

Send it privately as an imagined recreation. Ask **“What did I get wrong?”** Their correction becomes the next version. If they say it was a matchbook, you’ve got your next prompt.

## How we got here

We started with Midjourney when the new creative tools began showing up. Over time we found ourselves passing a still to a motion tool, cutting in something we filmed ourselves, then taking the result through one last edit.

Picture a small ComfyUI workflow. Some of the connections live on our computers. A lot of them are still in our heads. This is the first one we’re sharing from our multimedia studio.

## Use the offline editor

Download the repository from **Code → Download ZIP**, unzip it and open **index.html** in desktop Chrome. Keep the two JavaScript files beside it. No server, account, API key or install.

1. Write what happens. Pick one detail that should survive every cut, like the crooked blue candle on a slice of pie.
2. Choose **Photo** or **Video**. Try each perspective. Copy the request to a friend, take the prompt to your creative tool, or save all three cards as text.
3. Open a local photo or short clip. Select a perspective to set the crop, exposure, texture and handheld motion. Adjust the sliders and toggle **Original** to compare.
4. Save a JPG or a silent clip. Bring the exports into your usual editor. Try opening on the reaction and delaying the reveal by two seconds.

Choose **The evidence** for the sugar packet. Start with handheld at zero if your clip already moves. Use **Save workflow** to take the still prompt, motion directions and editing settings into another tool.

## Where would you take it?

Make a birthday card from the kitchen where everyone ended up after the party. Rebuild the view from the back seat of your first car. Ask two siblings to recreate the same room independently and put the results side by side.

If you get stuck, [tell us about the shot](https://github.com/ForkTheIdea/second-angle/issues). Which tools are you using? What changes when you pass the shot between them? We’d love to help you expand your studio. Keep personal media private.

## How it works

The app writes directions. You supply or generate the media separately. A crop cannot reveal a different camera position. Use a different source for each viewpoint. Prompts suggest portrait framing, while exports preserve the source shape within even-pixel rounding.

The browser draws each frame on a canvas. Photos are limited to 4096 pixels on the long edge and video to 1920. Motion uses a small safety crop. Video records in real time at up to 30 fps as WebM or MP4 depending on browser support. Keep the tab visible. Use short clips and retain the original soundtrack separately. No uploads, analytics or remote scripts. Ask before sharing anyone’s likeness.

## Fork it

Change the three directions and slider defaults in [camera.js](camera.js). The values are crop percentage, exposure adjustment, texture strength and handheld amount. [studio.js](studio.js) handles preview and export. Run `node test.cjs` to check the prompts, control references and framing math.

*Fork the Idea · Take an idea. Make it yours.*
