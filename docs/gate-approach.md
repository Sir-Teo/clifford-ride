# Through the gate on 祈福大道

[Ride from the roundabout](https://teozeng.dev/clifford-ride/#maingate). Keep straight past the zebra. The black and yellow strip is about 36 m from the start. The two raised arms frame the inner lanes and the opening between the intermediate pier legs looks through to the parked cars. Both graphics modes share this geometry.

## Street evidence

- Baidu Maps, [4 November 2019, outside the entrance](https://map.baidu.com/@12616366.31,2611944.77,19z#panoid=09004800121911041641193258V&panotype=street&heading=150&pitch=0&l=19&tn=B_NORMAL_MAP). The inner and outer signs both have gold lettering. Two flags stand above the Chinese signs. The dark rectangular metalwork contains round motifs. Look down at the blue notice with two vertical columns, the green indicators, small cameras, blue and white tapered cones and the dark strip with yellow sections. Black and yellow kerb stones surround low, clipped bushes. The road surface extends to the outer bays.
- Baidu Maps, [3 May 2017, looking back from inside the estate](https://map.baidu.com/@12616365.95,2611910.02,19z#panoid=09004800011705030946217759B&panotype=street&heading=28&pitch=0&l=19&tn=B_NORMAL_MAP). Behind the paired legs of a white pier, daylight shows above the continuous dark plinth. The reverse face repeats the circular motif and lettering. The raised planting in front of the tower stops short of a separate red and green median bed. Broad tree crowns screen the low buildings either side of the entrance.
- Baidu Maps, [4 November 2019, roundabout end](https://map.baidu.com/@12616387.92,2611967.24,19z#panoid=09004800121911041641301208V&panotype=street&heading=163&pitch=0&l=19&tn=B_NORMAL_MAP). The island between the camera and the gate narrows towards the tower. A turning area separates the two sets of planting.

## Model and checks

The [approach](../gate-approach.js) retains the [earlier tower proportions](gate-tower.md). The game combines different years. The flag folds are fixed and the red and white arms stay raised to let riders through. The 2019 blue sign is tall and narrow with a down-left arrow. Its wording is illustrative. The adjacent yellow parking panel uses a blue P and marks for the unreadable small print. In the panoramas, the far side of the grille is visible through a muted blue-green strip. The model uses one transparent sheet on each outward face, with estimated tint. The ladder-like brackets above the split piers follow the same photographs.

Look north from the avenue to see the raised median at the near side of the gate. In the May 2017 panorama, palms rise above low red foliage within a curved green border. The model tapers this planting into the existing avenue median. It uses two short palms and keeps the original number of shrubs, with the first 13 rows raised to meet the hedge. Tree positions, foliage, the space between islands, reader dimensions and number of devices are estimates. No source imagery is included.

The 58 × 39 m concrete apron follows the terrain, and the unsigned southbound road still supplies the travel line. The twelve half-metre [rubber units](speed-humps.md) share the game's 5 cm crest and tyre response. A short lateral adjustment guides simulated traffic clear of the west pier. Three generated street lamps move along their existing kerbs so the two near the gate clear the opening and the approach pole clears the roof from the riding start.

Run `node --test tests/gate-*.test.mjs tests/speed-humps.test.mjs tests/street-lighting.test.mjs` to check slab coverage, raised arms, lamp brackets, tree clearances, the travel lines and wheel motion.
