# Passing traffic

Listen with headphones near a busy road. As you drag to look right, a car directly ahead moves towards your left ear. An approaching bus has a brighter swish than a departing one. Traffic behind buildings sounds quieter and loses some treble. Opening the map fades out nearby vehicles. Help and Finds suspend the sound with the ride.

## References

- [Panyu District Transport Bureau, 2023 report, p. 10](https://www.panyu.gov.cn/attachment/7/7681/7681162/9915187.pdf#page=10) records 52 battery-electric replacement buses. Both [game buses](buses.md) use an electric sound as a local design choice. The report does not identify the powertrain of either depicted bus.
- [Forum Acusticum 2025](https://dael.euracoustics.org/confs/fa2025/data/articles/000227.pdf#page=1) discusses the speed range where rolling noise becomes the dominant source for cars. Most cars here travel at 6–10 m/s (22–36 km/h) when clear. The tyre band grows with speed and disappears at a stop.
- [NZ Transport Agency research report 703, pp. 31–32](https://nzta.govt.nz/assets/resources/research/reports/703/703-investigation-of-the-external-noise-emitted-from-electric-buses-in-new-zealand.pdf#page=31) illustrates how the spectrum of a particular electric bus changes during a pass. Its [summary](https://nzta.govt.nz/assets/resources/research/reports/703/703-electric-bus-noise-and-road-user-safety-summary.pdf#page=2) compares passes at 10 and 30 km/h. The game uses the general pattern of a quieter drive at low speed and a broad swish alongside. Levels are set using digital amplitude. They have no calibration to sound pressure on a real Panyu street.
- [Epic's City Sample](https://dev.epicgames.com/documentation/unreal-engine/city-sample-project-unreal-engine-demonstration?lang=en-US) describes using filtered noise and tones for passing vehicles in the section on NPC vehicles. This implementation uses the browser's Web Audio API and the game's existing wind noise buffer. No recordings or external audio requests are involved.

## How it works

[Traffic sound](../traffic-sound.js) mixes up to four vehicles within 46 m. Each has an independent start offset into the noise buffer, two filtered noise bands, a quiet motor tone, a low-pass filter and a stereo panner. Each bus and car with a [green plate](plates.md) has a higher drive tone that fades out as the vehicle stops. Other cars keep a quiet low idle. The plate is a visual cue for the mix. It has no effect on driving physics.

The listener moves with the bike. The relative velocity along the line to each vehicle changes the pitch, with 343 m/s as the reference speed of sound. Turning the camera changes the pan independently. Each source has a finite radius to smooth close passes. A [wall intersection](../wall-ray.js) along the direct path lowers the gain and cutoff frequency. This uses the collision walls in plan view. It skips height, reflections, echoes, shielding by parked vehicles and diffraction around corners.

Louder vehicles take priority. A small preference for existing sources keeps cars from trading places in the mix when their levels are close. Each retiring source fades before another car takes over. The browser updates the parameters at most 40 times per second and smooths the changes between updates. Browsers without StereoPannerNode keep the original bicycle effects.

## Verification

Use the [local server and browser setup](city-methods.md#running-the-checks). The WAV path is optional.

```sh
node --test tests/traffic-sound.test.mjs
node tests/traffic-sound.cjs /tmp/clifford-passing.wav
node tests/planner.cjs
```

The stereo test renders the actual graph into an OfflineAudioContext. A sedan passes on the left after three seconds and a bus on the right after 8.7 seconds. The optional WAV isolates the traffic and raises its peak to about −3 dBFS for listening. The assertions use the original levels. They compare left and right channel energy, the same car behind a wall, a queue replacing all four sources, an inactive car and the return to the map. The planner test also checks the running, paused, muted and restored contexts during a ride.
