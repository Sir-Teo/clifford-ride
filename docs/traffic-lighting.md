# Traffic lighting from the saddle

Take an evening ride on 学院路 and look for oncoming cars. The two pools ahead of the front bumper merge as they reach farther down the road. A car waiting behind another vehicle lights the space between them. When a driver brakes, a short red patch brightens behind the rear bumper. At sunset the effect is weaker. Switching to morning or the overhead map disables it.

## References and scale

- [Shanwei traffic police in Guangdong](https://www.shanwei.gov.cn/gdsw110/hdhd/ywzsk/jj/content/post_1063157.html) describe low beams as short-range lighting, generally within 50 m. [HELLA](https://www.hella.com/techworld/en/technical/automotive-lighting/light-distribution/) illustrates how an asymmetric dipped beam illuminates the right-hand edge of the lane. The game uses soft limits of 34 m on the right and 28 m on the left. These lengths and brightnesses are visual choices.
- [New York’s clustered street lights](https://github.com/mrdoob/slop-newyork/blob/c6426ce6d943a8309edc36e78bcecfc77fe35495/js/street-details.js#L979-L1114) use nearby candidates and a limited set of lights. The [Clifford street shader](../street-lighting.js) already consumes a map of fixed lamp locations. A separate set of four moving vehicles now contributes to the same materials. The next closest vehicle or 90 m, whichever comes first, sets a fade boundary.
- [IIHS tests](https://www.iihs.org/ratings/about-our-tests/headlights) measure how far real lamps light the road at a specified illuminance. The tests here sample rendered pixels to compare directions and conditions. They provide no lux measurements.

## How light reaches the street

[Vehicle lighting](../traffic-lighting.js) reads each packed car's front and rear extents and the lateral positions of its lamp covers, then reuses those measurements for every instance. The bus uses its painted lamp positions and 5.3 m half-length. All coordinates use the game's local metre scale. The beams follow the smoothed heading of the body. Reversing the viewing direction does not reverse the lights.

Each lens has a centre ray. Intersections with nearby car and bus rectangles, parked vehicles and wall segments shorten the corresponding beam. The same 2D queries run on sloping roads. Along a bend, a vehicle can shield one side and leave the other side lit. The game approximates shadows at the centre of each beam. Small obstacles, pedestrians, overhead structures and unindexed walls can still let light through. Red spill is limited to four metres and does not test for obstruction.

The shader adds diffuse light to roads, lane markings, repair patches, kerbs, metal covers, footways and [warning tiles](tactile.md). That keeps the surface colour and texture visible. These pools add no shadow cameras, draw calls or texture samplers. They do add per-fragment work on lit streets. The brake signal comes from [the same timer as the rear lamps](traffic.md).

## Checks

From the repository root, run the first command directly and use the [local server and Chromium setup](city-methods.md#running-the-checks) for the others.

```sh
node --test tests/traffic-lighting.test.mjs
node tests/traffic-lighting.cjs
node tests/street-lighting.cjs
node tests/brake-lamps.cjs
```

The geometry tests cover a perpendicular car, a queue behind a bus, a partial blockage, a parked car across the beam, a wall, a heading reversal and a change of light slots. The WebGL test removes all ambient and fixed lighting. It samples both ends of a vehicle, points to the side and beyond the cutoff, a painted surface, an obstructed road and the same scene at different times of day.

## Light close to the bicycle

The [bicycle beam](../bicycle-light.js) uses a small greyscale projection on the existing spotlight. From a lamp height of 1 m the brightest part falls below the horizontal. At night behind the 312 on 学院路, the lower bumper catches light while the engine grille, rear screen, destination and high stop strip remain legible. Reflector and paint finishes are visual estimates.

Each nearby vehicle can also cast a short amber reflection from its signalling side. The four nearest moving vehicles share the street shader's light slots for underbody shade and four tyre contacts out to 42 m, fading as vehicles leave the set. The contact positions follow each model's wheel measurements. The effect applies to painted lines and paving as well as asphalt. It adds no separate shadow geometry. In dry daylight these contacts skip the lamp ray queries.
