# Walking across the street

At either end of 学院路, look for people approaching the zebra from the pavement. A walker turns towards the opposite kerb and pauses. A bus with its nose already on the stripes can clear the crossing. Approaching traffic with room to stop waits for the walker. Cars, buses, electric scooters and Cruise respond to the same crossing. When you steer manually, you remain responsible for braking.

## References and assumptions

[Article 47 of China's Road Traffic Safety Law](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_79dc72ea621f4a9b8adec327abf5d0e1.html) requires drivers to slow at a pedestrian crossing and stop for a person crossing. Article 62 covers use of marked crossings and traffic lights by pedestrians. A [Guangzhou decision, page 4](https://sfj.gz.gov.cn/attachment/7/7188/7188571/8631540.pdf#page=4) describes pedestrian priority at an unsignalised crossing. The game treats the selected sites as unsignalised and models yielding to a person. It has no signal phasing or blanket approach speed rule for empty crossings.

[Zhu and Yang](https://doi.org/10.1061/9780784482292.027) report a mean of 1.45 m/s for their sample of 940 pedestrians. A [Guangzhou study](https://doi.org/10.1061/9780784413159.452) also describes variation with setting and signals. The game keeps each character's existing preferred walking speed of 0.95–1.45 m/s through the crossing. The locations, behaviour and timing have not been surveyed in Clifford Estates.

[A/B Street](https://a-b-street.github.io/docs/tech/trafficsim/discrete_event/index.html) separates walking on the sidewalk, waiting for permission and crossing. [SUMO](https://sumo.dlr.de/docs/Simulation/Pedestrians.html) represents pedestrian crossings explicitly and models priority at a zebra. Here the same road distance that locates the [paint](zebra-paint.md) also defines the walking line. The [crowd](../life.js) follows that line with the existing gait animation.

## Site selection

[The site check](../crossing-sites.js) accepts **122 of 242 markings across 90 road records**. Both ends on road 192, 学院路, are included. Candidates need a straight approach and continuous pavement. The path extends 1.25 m beyond each kerb, with 2 m of approach pavement checked on either side. The test samples points no more than 25 cm apart. It considers building footprints, adjoining roads, kerb cuts, trees, lamps, parked cars and scooters. The full game and the map-only test give the same count. Individual shrubs, ornamental details and unmapped obstacles can still be present.

Some of the existing walkers start on a clear approach, with only one planned arrival per site at a time. Walkers following the road can also choose a crossing. The game adds no new people or avatar draws. Crowd size remains lower at night. Someone already crossing finishes before being hidden.

## Timing and clearance

[The crossing code](../pedestrian-crossings.js) gives the waiting walker at least 0.7 seconds to turn. While the walker waits, drivers with room to brake aim for 2.55 m from the crossing centre, which leaves roughly 95 cm before the edge of the paint on a straight approach. The estimate uses the vehicle's projected length and width, speed, braking distance and a quarter-second allowance for motion smoothing. A vehicle too close to stop at the start of the wait can continue. The walker waits until the rear has cleared. After eight seconds of blockage the walker continues along the original pavement.

Once the walker steps out, approaches from both directions yield until the walker reaches the opposite pavement. The person then continues along the road. The [following driver](../navigation.js) looks farther ahead when either vehicle is a bus and allows space for both bodies. The original 6 m centre spacing for two cars is unchanged. Brake lights stay on through the last slow part of the approach.

This is a local prediction. It assumes roughly straight approaches and can miss abrupt turns, drivers already committed to a junction or a manual rider accelerating after a walker steps out. The game has no pedestrian collision physics. A person can step aside for the bike. The traffic replay in [the driver comparison](traffic.md) skips crowd updates and cannot measure these interactions.

## Checks

Run the Node tests from the repository root. Use [the browser setup](city-methods.md#running-the-checks) for the tour test.

```sh
node --test tests/crossing-sites.test.mjs tests/pedestrian-crossings.test.mjs tests/zebra-paint.test.mjs
node tests/tour.cjs
```

The tests cover both sides and directions on the pavement, three simulation steps, a bus already on the crossing, a blocked path, scooters, neighbouring lanes and all four car and bus queue pairings. The tour test also places a walker on each of the two 学院路 approaches, checks Cruise and a bus with a following car, and observes the actual brake lamp signal. Use `RIDE_HTML=clifford-offline.html node tests/tour.cjs` for the packaged edition with networking disabled.

In the controlled offline Chromium run at 50 ms per step, Cruise stood still for 5.15 s. The bus spent 8.15 s below 0.05 m/s. Their minimum front clearances from the centre of the crossing were 2.65 m and 2.55 m respectively. The following car kept at least 1.40 m of simulated bumper clearance. Both vehicles and the bike resumed after the pedestrian crossed. Those figures describe the two test approaches and the chosen arrival times.
