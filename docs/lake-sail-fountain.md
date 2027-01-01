# 祈福湖 · the fountain inside the southern gate

From the [paired gate piers opposite road 331](lake-sail-gate.md), continue along the hedge to [the fountain and sails](../index.html#survey/384/846/27/-6/52/1.72). Walk through the crossing and [look back over the rim](../index.html#survey/384/833/130/-2/54/1.81).

## The three views

Baidu's 2 May 2017 series shows a two-tier pale fountain between the entrance and the pointed shelter. Compare the [west bowl](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021557381989B&from=PC) across the [seam](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800121705021557381989B&from=PC), the [central angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021557401509B&from=PC) and the [east angle](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800121705021557426629B&from=PC). The [lower central tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557401509B&from=PC) and [lower east tile](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021557426629B&from=PC) show a scalloped lower lip, turned stem, square brown steps and a low circular surround. No jet is discernible. The basin uses a static dark surface. Its water level, colours and current condition remain uncertain.

The centreline crosses panorama columns near 8.98, 8.21 and 7.6 of 16, west to east. Correcting the camera positions by the offset at the gate gives an approximate position (387 ± 2, 840 ± 3) m. The [model](../lake-sail-fountain.js) uses (388.65, 837.2) in the northeast corner of the crossing. The 5.2 m outer diameter, 2.87 m height and rim profiles are estimates from the relative size of the steps and people. The placement leaves the existing north walk and both side branches open. One tree shifts east from (388.1, 836.9) to (392.4, 836.9).

## Checks

The [focused tests](../tests/lake-sail-fountain.test.mjs) check both profiles, basin contact with sloping ground, bowl sizes, trunk clearance and three travel lines in each direction. A 28-leg out-and-back walk from the gate to the deck via both ends of the cross-path passed in desktop Chromium and compact 390 × 844 WebKit, with a maximum step of 4.6 cm and no WebGL errors.

The original fountain used 1,608 mesh triangles plus four boxes. At the hedge view above in 1032 × 632 Chromium, a forced shadow update added 3,312 triangles in each profile. Calls held at 1,234 compact and 1,517 full.

## Looking up from the cross-path

[Face the upper bowl from the junction](../index.html#survey/384/841.5/47/0/38/1.72). At the right edge of the west tile, a short pale cylinder projects above the bowl, with a wider band beneath it. The centre and east angles place the same upright against the distant roof and dark trees. The flat cap, the two collars and the 29 cm cap diameter are estimates. The model keeps the same overall height.

A shared fan closes the top without the collapsed triangles at the old tip. A twelve-sided foot beneath the lower bowl saves enough faces for the extra mouldings. The stone mesh now has 1,588 triangles plus the four unchanged boxes. From this junction, Chromium and mobile WebKit both drew 20 fewer triangles with draw calls unchanged at 481 and 226 respectively. The minified and gzipped module grew from 907 to 977 bytes. No assets or obstacles changed.

## Bowl profiles from the two paths

[Stand at the crossing](../index.html#survey/384/841.5/47/0/38/1.72) or [look south past the basin](../index.html#survey/384/833/130/-2/54/1.81). Line up the [centre image](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800121705021557401509B&from=PC) with the [tile immediately below](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557401509B&from=PC) and compare the [east view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021557426629B&from=PC). The pale lower lip rises and falls against the trees. The smaller upper lip looks nearly level. A projecting band separates the broad foot from the narrower neck below the large bowl. The eight lower scallops, level upper ring, 5.5 cm reduction in plinth height and exact band profile are estimates. The road views cannot resolve fine carving.

Each stone course shares vertices around its circumference. The normals follow the waves at the lip and change sharply at the mouldings. The fountain mesh drops from 3,170 to 1,566 vertices and from 1,588 to 1,564 triangles. The four plinth boxes remain. The minified module grew by 66 bytes gzipped. Desktop Chromium and touch WebKit each submitted 24 fewer triangles at the crossing with unchanged draw counts. The [172.64 m walk](../tests/lake-sail-fountain.cjs) covers the two edges nearest the basin and the gate to deck route in both directions. The largest height change in either browser was 4.44 cm per tick.

## Square steps at the waterline

The [central view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557401509B&from=PC) shows a light edge above each brown face. In the [east view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800121705021557426629B&from=PC) those lines continue around the corner. The [west view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800121705021557381989B&from=PC) also puts the wider step below the narrower one. The shallow bevels are an interpretation of the projecting edges. The 4 cm and 3.5 cm projections and the colours are estimates.

The [plinth](../lake-sail-fountain.js) now shares the fountain stone material. Its connected surface runs from below the waterline over the two steps to the top under the stem, with no overlapping horizontal faces between boxes. The four submerged bottom edges are the only open edges. This changes the plinth from 48 to 42 triangles and 96 to 84 vertices. The unminified module adds 237 bytes gzipped. No new textures or changes to the basin and walking clearance were needed.
