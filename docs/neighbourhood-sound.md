# Garden and water sounds

At [千色园](../index.html#parkride), stop between the trees and press **T** to move from birds in the morning through a mix at sunset to insects after dark. At [the lake](../index.html#lakewalk), turn the view along the shore. The sound of water moves across the stereo field as the bank changes sides. Pedalling, rain and leaving the canopy soften the garden sounds.

The [mixer](../neighbourhood-sound.js) uses the trunks in a 17 m radius and the closest point on the mapped water rings, including island edges. Tree cover, distance and time of day control the relative levels. These are illustrative effects. Sound generated the three original non-musical clips for the game. No on-site audio, voices or music are included in these loops.

The browser loads each MP3 when its layer becomes audible. The 27 s morning, 22 s evening and 15 s water tracks have a two-second equal-power overlap cut into each loop. They use the same context as the bell, tyres and traffic. Opening the map fades the layers, **Help** pauses them and the sound switch closes the context. The standalone pack embeds all three clips for offline use.

Run `node --test tests/neighbourhood-sound.test.mjs` for the scene rules. With the local server running, `node tests/neighbourhood-sound.cjs` checks browser decoding, left and right levels, loop lengths and the fade on returning to the map.
