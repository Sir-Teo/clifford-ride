# 福临路 between A区 and B区

Four Baidu street panoramas from 2 May 2017 show how the boundaries change from the north bend to the straighter street.

- [Seventh Street corner](https://map.baidu.com/@12617425.01,2611759.26,19z#panoid=09004800121705021623018249B&panotype=street) shows a dark carriage gate beside the glazed wall, three slender evergreens in a red and green bed and an arched upper opening.
- [The bend](https://map.baidu.com/@12617458.62,2611733.71,19z#panoid=09004800121705021725123309B&panotype=street) looks back at those trees. There are flat slab benches on both verges and a [painted table](east-tables.md) near the fork.
- [Ninth Street](https://map.baidu.com/@12617466.3,2611672.97,19z#panoid=09004800121705021725027729B&panotype=street) has a low white balustrade behind a clipped hedge east of 福临路 and higher white screens opposite.
- [Farther south](https://map.baidu.com/@12617467.29,2611460.58,19z#panoid=09004800121705021724346189B&panotype=street) the road runs between tall pale garden walls, with very few breaks outside the side streets. Small square tiles and a continuous narrow hedge are visible.

In both graphics profiles, `fulin-road.js` follows ten blocks on each verge between Eighth and Nineteenth streets. It fills out existing lines of shade trees and steps the wall runs with the local grade. A cutout material gives the four northern east blocks open balusters. Individual rebuilt walls, the exact break between low and high walls, tree dimensions and colours are estimates. The model keeps the wider game pavement through the bend and its present street widths.

Run `node --test tests/fulin-road.test.mjs` to check wall and tree clearance, the rail spans, corner details and compact geometry. Browser comparisons in both modes looked southeast from Seventh Street, northeast by Ninth, south at the raised table and in both directions near Nineteenth. The evening check uses the game's lamp placement. All reference captures here are daylight images.
