# Scooter riders on Clifford streets

## Local evidence

Articles 25 and 26 of the [Guangzhou electric bicycle regulations](https://scjgj.gz.gov.cn/zcfg/dfxfg/content/post_10272230.html) address age, helmet use, where to ride and riding at night. The game uses adult riders, keeps them to the right, lights their lamps and lowers their target speed after dark. The 15 km/h limit in the regulation applies in non-motor lanes. The map lacks reliable lane classifications here. The game's 4.1 m/s night target is a design choice. It applies to ambient scooters only.

The open-face helmets have Y-shaped straps, a dark peak and pale patches on the sides and rear. See [helmet fitting advice](https://scjgj.panjin.gov.cn/2023_11/27_17/content-437487.html) and [the summary of GB 811-2022](https://www.szpsq.gov.cn/gzcy/ywzsk/xfaq/content/post_12411937.html). The patches suggest reflective material. The model does not simulate retroreflection or claim certification.

The [credited Derbi scan](../README.md#credits) stands in for scooter-shaped electric bikes. The precise equipment, rider mix, registration numbers and street encounters are fictional. See the separate notes on [mirrors and plates](scooter-trim.md), [lights](scooter-lamps.md) and [wheels](scooter-wheels.md).

## Contact and motion

Each adult's seated clip is one frame. At load time, the game reconstructs the pose from its packed bone matrices. It estimates joint centres from the vertices influenced by both adjacent bones. A two-segment inverse kinematics solve brings each palm to a grip and each ankle back over the floor. Rotating the shoe about the ankle before measuring its lowest vertex accounts for heels and different sole shapes. The game modifies the seated row in memory and reuses it for both levels of detail and shadows. Walking and other clips retain their original bytes.

| Point | Local measurement on the packed model |
| --- | --- |
| Target palm centre | 274 mm either side of centre, 1,094 mm high, 226 mm forward |
| Footboard | 375 mm high |
| Helmet centre | 116 mm below the top of the head and 119 mm behind its front bound, in avatar coordinates |

The underlying fingers retain the original pose. Hair, loose clothing and chin straps can still intersect. The simple figures shown while the avatar textures load use their original procedural joints.

The rider, helmet, mirrors and scooter share the same pitch and bank. The two axles sample terrain and speed humps independently. Wheel rotation uses actual forward displacement after avoidance and smoothing. Turn lean follows lateral acceleration divided by gravity, smoothed and limited to 0.2 radians. Running and brake lights are emissive surfaces. The body paint mask leaves the seat, wheels and lamp lenses neutral. Paint and registration follow each moving rider when instance slots change.

Parked scooters reuse the [street surface pass](parking-pose.md) with one contact per tyre. The near scan's rear tread is 27 mm higher than its front tread. Correcting this angle in the shared placement also preserves the pose when the distant model appears. The simplified tread profile can still leave a small gap at distance.

## Reproduce the checks

Run the geometry and traffic tests with Node. The browser checks require Playwright and a WebGL 2 browser. Set `CHROMIUM_PATH` to select the executable. Serve the project on port 8791, or set `RIDE_HTML` to a standalone file for the rider assembly check.

```sh
node --test tests/scooter-rider.test.mjs tests/parking-pose.test.mjs
node tests/scooter-riders.cjs /tmp/riders.png
```

The geometry test checks the re-encoded pose of all twelve adults on both scooter bodies. Palm centroids and lowest shoe vertices must reach their targets within 2 mm in model space. This measures the anchors. It does not measure individual finger contact. The browser test renders the procedural rider, the detailed seated figures and the distant model. The optional sheet shows two adults from three angles in fixed lighting.
