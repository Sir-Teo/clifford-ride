# Rain at street level

Stop under the trees during a shower to hear individual taps over a soft wash of water. As you ride, a finer, brighter spray rises with speed. The taps suggest drops falling from foliage throughout the neighbourhood. They share the weather control and do not depend on the location of individual trees.

[Guangzhou’s emergency plan, section 2.2](https://www.gz.gov.cn/gkmlpt/content/9/9758/post_9758695.html) reports a mean of 1,751.5 mm of precipitation per year in Panyu from 1991 to 2020. About 80% of the city’s annual precipitation falls from April through September. The plan describes localised, concentrated rainfall in the earlier part of that season. The game’s shower is an illustration. Its intensity controls the mix and has no calibration in millimetres per hour.

In [an interview about rain sound design](https://www.asoundeffect.com/alan-wake-2-game-audio/), Remedy’s audio team describes giving leaves and asphalt different impact sounds. [Clifford Ride](../rain-sound.js) synthesizes its own textures in Web Audio. It uses no recordings, music or network requests.

## How it works

The game calls `update(intensity, speed)` each frame with intensity from 0 to 1 and speed in metres per second. The first five wet updates spread out the work of preparing three stereo buffers. The road wash uses filtered noise. Two groups of short noise bursts have distinct resonances and decays. Each strike lands at a different stereo position, with tails wrapping around the ends of the buffers.

The three loops last about 2.37, 4.10 and 7.07 seconds at their original playback rates. Only the fine spray changes pace with speed. The other two layers keep their own timing. Three looping sources and three gains serve the whole scene. The buffers occupy 1.65 MiB of sample data at 16 kHz and stay available between showers. Zero intensity fades and stops the sources within half a second.

## Verification

With the [local server and Chromium configured](city-methods.md#running-the-checks), run `node tests/rain-sound.cjs`. The test renders sixteen seconds of isolated effects through an OfflineAudioContext. It checks the dry start, progressive initialization, stereo differences, light and full rain levels, faster riding, fade to silence, reuse of the buffers, and muting at the supplied destination.

The rendered stereo RMS was about 0.001 for a quarter-strength shower, 0.0037 at full strength while stopped, and 0.0041 while riding at 9 m/s. These digital levels leave room for the bell and [nearby traffic](traffic-sound.md).
