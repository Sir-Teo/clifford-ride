# Matching terrace entrances to garden gates

The [terrace generator](../tools/layout.py) places back-to-back rows between east–west streets. Each candidate has a street-facing wall and may have a porch projecting 1.3 m from it. [Map preparation](../tools/prep.py) retains 3,254 yards for the 3,441 [generated terrace units](footprint-sources.md). The houses, yards and gates are game estimates. The matching process provides no evidence of real entrance locations or street numbers.

[The matcher](../terrace-doors.js) looks for the exact width bounds of a yard, the wall at its exported front coordinate, and an outward normal pointing into the yard. Matching the longest wall would often select a shared side wall. Matching the outermost front edge would put the entrance on the porch. The gate centre must fall along the chosen wall. Missing or ambiguous matches leave the previous placement rule in control.

The game places two gate posts 1.5 m apart, 2.15 m out from the wall. The matcher uses the same yard seed and first random sample as the [gate builder](../landmarks.js). It places the entrance in the bay nearest the gate by shifting the starting column of the four-column facade texture. The door occupies column 1, counting from zero. The existing bay widths stay unchanged.

Run `node --test tests/terrace-doors.test.mjs` from the repository root. The test checks every building against every applicable yard and verifies the matched unit's source. All 3,254 yards have distinct terrace matches, including 1,630 north-facing and 1,624 south-facing. Of these, 2,266 have projecting porches. The mean horizontal distance along the wall between gate centre and selected bay centre is 0.29 m. The largest is just under 1.80 m. These measurements describe the exported game's layout.

## Other changes to the rendered buildings

The first row of each entrance texture used to repeat every four floors. The renderer now reserves that row for ground level and cycles the remaining three rows above it. The same rule places the corresponding sills, security grilles and air conditioners. Walls and projecting rooms are split only where the texture needs to wrap. The [window fittings](window-fittings.md) use the same draw batches as before.

A window mask marks glass independently of room lighting. A 16-bit seed carried in the opaque wall colour's spare alpha channel varies each façade. The room shader combines it with the unwrapped floor and bay numbers to vary the lights, furnishings and curtains. The three panes around a projecting bay share a lighting choice. The same windows stay lit when the camera moves. No household occupancy data was used.

The builder samples the ground along long walls at intervals of at most two metres. It skips a balcony when the middle or outer centre of its slab falls inside a footprint. These two samples catch shared walls but cannot rule out every partial overlap at corners. For flat roofs, the support check tests edges as well as centres so a stair head or shed cannot bridge a narrow notch. Roof accessories and the exact spacing of the doors are still estimates.
