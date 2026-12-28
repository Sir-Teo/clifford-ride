# Walking along 福华路 between B区 and C区

[Start at the Sixteenth Street sign](../index.html#survey/599/-48/216/4/48/1.7). The white wall turns from the ironwork into a long pavement, with contrasting drainage slabs at its foot. Follow the [walk between the hedge and the tiles](../index.html#survey/596.5/-18/2/-12/67/1.7), or look across the road at the [covered side terrace](../index.html#survey/602/-24/96/22/50/1.69).

## What the cameras show

The [August 2021 account of the facade work](https://www.sohu.com/a/481060933_121123881) describes the renewal of the main street elevations through B区 and C区. Its close-up shows a blue 祈福福华十六街 plate in front of a white mosaic return, with 福华路 to the left and 福荫路 to the right. Looking south places the plate on the C side. The photos also show a low rectangular hedge around the tree trunks, narrow paving along the wall and a pair of projecting shelves. The finish applies to those street edges. The article gives no completion date for every house.

The Baidu panoramas show earlier conditions in May 2017.

| Reference | Detail carried into the model |
| --- | --- |
| [Looking south from Sixteenth](https://map.baidu.com/@12617186.25,2611401.47,19z#panoid=09004800121705021547021559B&panotype=street&heading=213&pitch=-5) | A small red hydrant stands in front of a green post with a blue arrow and a red-ringed 20. The hedge stops short of the fittings. |
| [Looking east between Sixteenth and Seventeenth](https://map.baidu.com/@12617186.27,2611376.31,19z#panoid=09004800121705021547054929B&panotype=street&heading=90&pitch=12) | The side wall rises to a screened terrace. Dark bars support a shallow projecting roof. Laundry is visible in the open half next to turquoise panels. |
| [South of Seventh](https://map.baidu.com/@12617184.34,2611730.75,19z#panoid=09004800121705021546111569B&panotype=street&heading=284&pitch=17) | Condenser units share a pair of ledges. The stacked windows farther along the gable remain open to the street above the wall. |
| [Ninth to Tenth](https://map.baidu.com/@12617185.25,2611639.52,19z#panoid=09004800121705021546265919B&panotype=street&heading=90&pitch=1) and [south of 绿怡南路](https://map.baidu.com/@12617188.06,2611194.1,19z#panoid=09004800121705021547352979B&panotype=street&heading=89&pitch=1) | Some gardens have a deep green screen. The B houses stop at the open lawn opposite the southern rows. |

[Bilibili's C-line bus preview around 02:32–03:13](https://www.bilibili.com/video/BV17T4y1J7Ze/?t=152) shows the sequence of dashed centre markings, tall white walls, clipped greenery and a transverse yellow and black strip. The low-resolution storyboard helps judge how much of the buildings a passenger sees through the trunks. It does not identify a house number or establish the exact route of the bus in the game.

## The four additional painted tables

| Approach | In-game z in metres | May 2017 panorama |
| --- | ---: | --- |
| Second Street | −511.39 | [Next to the pool](https://map.baidu.com/@12617184.25,2611915.02,19z#panoid=09004800121705021545372289B&panotype=street&heading=180&pitch=-20) |
| North side of Seventh | −385.39 | [Looking back to the north](https://map.baidu.com/@12617183.45,2611768.98,19z#panoid=09004800121705021546032219B&panotype=street&heading=0&pitch=-20) |
| South side of Seventh | −355.39 | [Next to the bus](https://map.baidu.com/@12617184.34,2611737.33,19z#panoid=09004800121705021546097259B&panotype=street&heading=0&pitch=-20) |
| Twelfth Street | −175.4 | [Beside the opening between the rows](https://map.baidu.com/@12617185.32,2611544.34,19z#panoid=09004800121705021546407479B&panotype=street&heading=0&pitch=-20) |

[Approach Seventh from the south](../index.html#survey/602/-344/1/-4/61/1.72). Each crest sits in a complete three-metre road mesh cell between white dashes, away from the bends, street mouths and zebra stripes. The two tyres follow the existing [painted profile](speed-humps.md). A parked car moves along the same kerb at Twelfth.

## Scope and checks

The [court model](../fuhua-courts.js) joins 19 pairs of C house ends and 11 pairs of B ends to the side streets. The first and eleventh C rows fall well short of the carriageway. The 126 tree positions, 29 condensers, stepped wall heights, planting, sign lettering, rail dimensions and table positions are estimates. The two graphics profiles use the same collision segments, gates and walk height. The [clipped hedge](../street-hedge.js) also follows the slopes on [福荫路](fuyin-road.md).

Run `node --test tests/fuhua-courts.test.mjs tests/fuyin-road.test.mjs tests/speed-humps.test.mjs` to check the road clearances, tree and lamp spacing, fitted condensers, walk surfaces and the location of both wheel contacts.
