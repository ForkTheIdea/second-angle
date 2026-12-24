# Second Angle

**The birthday video shows the candles. Who filmed Dad trying to get the cake through the revolving door?**

Give three people three different jobs. Second Angle turns one moment into a set of requests you can send to friends, matching prompts for image or video tools, and three starting points for editing the results. It runs offline in a desktop browser.

## Make a scene in a minute

Download the repository from **Code → Download ZIP**, unzip it and open **index.html** in desktop Chrome. Keep the two JavaScript files beside it. No server, account, API key or install.

1. Write what happens. Pick one detail that should survive every cut, like the crooked blue candle on a slice of pie.
2. Choose **Photo** or **Video**. Try each perspective. Copy the request to a friend, take the prompt to your creative tool, or save all three cards as text.
3. Open a local photo or short clip. Select a perspective to set the crop, exposure, texture and handheld motion. Adjust the sliders and toggle **Original** to compare.
4. Save a JPG or a silent clip. Bring the exports into your usual editor. Try opening on the reaction and delaying the reveal by two seconds.

| Perspective | What to capture | Why it matters |
| --- | --- | --- |
| The witness | The server takes the pie to the wrong table. | Establishes the mistake. |
| The accomplice | Your friend tries to keep a straight face. | Gives the audience somebody to laugh with. |
| The evidence | The blue candle, now on a stranger’s table. | Lands the joke without an explanation. |

## Try another story

**For a teammate** — Ask three people to film the same game. One follows the play, another watches the bench, the third catches the muddy boots in the car. Cut from silence before the kick to the bench erupting.

**For yourself** — Document the last week in your apartment. Shoot the empty room from the doorway, your face when the echo hits and the tiny patch of wall where the height marks used to be.

**For the group chat** — Imagine a reunion in 2046. Agree on one detail that has survived twenty years, like a dented red cooler. Generate each imagined view separately and label the finished piece as fiction.

## How it works

The app writes directions. You supply or generate the media separately. A crop cannot reveal a different camera position. Use a different source for each viewpoint. Prompts suggest portrait framing, while exports preserve the source shape within even-pixel rounding.

The browser draws each frame on a canvas. Photos are limited to 4096 pixels on the long edge and video to 1920. Motion uses a small safety crop. Video records in real time at up to 30 fps as WebM or MP4 depending on browser support. Keep the tab visible. Use short clips and retain the original soundtrack separately. No uploads, analytics or remote scripts. Ask before sharing anyone’s likeness.

## Fork it

Change the three directions and slider defaults in [camera.js](camera.js). The values are crop percentage, exposure adjustment, texture strength and handheld amount. [studio.js](studio.js) handles preview and export. Run `node test.cjs` to check the prompts, control references and framing math.

We started experimenting with Midjourney and kept finding ways to connect separate creative tools. This is the first piece of our multimedia workflow we’re sharing. Show us a shot you’re trying to make and tell us where the process gets stuck.

*Fork the Idea · Take an idea. Make it yours.*
