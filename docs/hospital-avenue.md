# 二号楼 from 祈福大道

Follow the northbound lanes out of the main gate roundabout. Across the palms, the long white wall with six pairs of recessed windows belongs to the [hospital’s second building](hospital.md). For a closer look, ride up the service lane from (−181, −644). Both quality settings use the same wing profile, planted divider and garage approaches.

## Evidence

* [Baidu, 27 December 2022, across the avenue](https://map.baidu.com/@12616385,2612100,19z#panoid=09004800122212271219286016P&panotype=street&heading=270&pitch=15&l=19&tn=B_NORMAL_MAP) shows the six paired ward stacks, a slim strip of glass and blank north end, pale projecting courses and a shallow strip of red roof above the arches. The [roundabout view](https://map.baidu.com/@12616394,2612018,19z#panoid=09004800122212271217276056P&panotype=street&heading=311&pitch=17&l=19&tn=B_NORMAL_MAP) confirms the angular return on the south. The wall uses the existing outline of record 919 and the 99.9 m height from the [hospital plans](hospital.md#what-the-plans-establish).
* [Baidu, 4 November 2019, unloading lane](https://map.baidu.com/@12616334,2612088,19z#panoid=09004800121911041619596018V&panotype=street&heading=270&pitch=4&l=19&tn=B_NORMAL_MAP) shows the pair of drives, the adjacent grilles and shrubs, black lower trim, dark mullions and blue glazing. The [north opening](https://map.baidu.com/@12616334,2612100,19z#panoid=09004800121911041619442688V&panotype=street&heading=270&pitch=3&l=19&tn=B_NORMAL_MAP) and [south corner](https://map.baidu.com/@12616334,2612054,19z#panoid=09004800121911041620057448V&panotype=street&heading=316&pitch=11&l=19&tn=B_NORMAL_MAP) show the yellow and black kerbs and shallow curved window heads.
* The avenue view shows squat palms over red foliage behind a low clipped hedge. [Esri World Imagery, avenue](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227755/427180) and the [approach to the junction](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/227753/427180) help identify breaks in the planted strip. The two older side walks remain open for pedestrians.

The [model](../hospital-avenue.js) estimates bay widths, glass tint, trim, tree spacing and lighting. The two roughly six-metre entrances line up with the fourth and sixth glazed bays, near z = −678 and −695 in game metres. Kerb cuts, paving and parked cars use the same centres. The bike can cross either apron and stop at the portal. The images do not give a reliable internal route.

Run `node --test tests/hospital-avenue.test.mjs` for ward spacing, glass, mesh budgets, parking clearance, apron levels and planting. Street comparisons use (−136, −683) facing west and (−181, −686) facing 302°.

## Driving the east service lane

[Look north along 610](../index.html#survey/-180/-647/0/-8/68/1.7) or [look back from the north bend](../index.html#survey/-184/-739/184/-12/65/2.1). Seven Baidu cameras from 4 November 2019 trace the side lane.

* At the [north bend](https://mapsv0.bdimg.com/?qt=pdata&pos=2_6&z=4&sid=09004800121911041619197958V&from=PC), a straight arrow points along the service drive. In the [next view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041619365118V&from=PC) a painted arrow points back toward the bend. [The line beside the box truck](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041619387708V&from=PC) passes a circular lid and the rectangular inlet at the kerb.
* At the [garage apron](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041619596018V&from=PC) the black and yellow blocks continue alongside a white arrow. Farther south the [coach stop](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800121911041620035228V&from=PC), [adjacent inlet](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041620057448V&from=PC) and [end of the bend](https://mapsv0.bdimg.com/?qt=pdata&pos=2_2&z=4&sid=09004800121911041620080218V&from=PC) show the same colour sequence.

In local metres the camera beside the truck is near (−185.45, −706.94) and the garage view near (−183.84, −678.13). These converted positions differ by several metres from the game centreline, so the two bends and garage mouths anchor the fit. The repetition of the 76 painted blocks, six lids, five inlets, dashes and arrow positions is estimated. The west side retains the game’s angled spaces. The images show service vehicles there and do not establish current parking permissions. The geometry adds 502 triangles per profile and reuses existing materials.

Run `node tests/road610-drive.cjs` against the source server. The two cars at the south bend and two by the north turn each have a reachable door. At the northernmost bay, reverse with left lock, stop and pull west along the lane. All four cars stopped aligned on 610 and let the player out after travelling 8.38–10.05 m from the stall in desktop Chromium and touch WebKit, with passing traffic paused.

### Median hedge cost

The planted divider on 祈福大道 keeps every change of slope. Adjacent strips share a face only where both edges climb at the same rate and the crossfall is unchanged. Texture coordinates still follow distance along the road. This reduces the divider from 1,050 to 600 triangles. The lane markings and median together add 52 triangles over the earlier site.

Four 1032 × 632 Chromium comparisons, including refreshed shadows, submitted 492–798 fewer triangles per frame with no change in draw calls. At (−181, −681) looking north, submissions fell from 2,395,031 to 2,394,233 at 432 calls. [The southward view](../index.html#survey/-145/-775/185/-9/66/1.85) matched pixel for pixel. The other three frames had small shading differences, with normalized root mean square error at most 0.000129.
