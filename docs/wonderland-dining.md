# The restaurant row on 鸿福路

Ride [west from 祈福缤纷世界](../index.html#wonderland) or look [past the restaurant windows towards the school bridge](../index.html#survey/439/-611/303/7/67/1.75). The [row](../wonderland-dining.js) covers seven bays on the south wall, from x = 384.1 m to 434.5 m. It begins just east of the [old 1/2/3 stop](wonderland-food.md#gate-6-and-the-old-stop).

## Walking east from the stop

Five Baidu panoramas taken on 28 December 2022 show the order of the shops. Their names and displays reflect those images. Current occupancy is unknown.

* [串城缘 and the adjoining entrance](https://map.baidu.com/@12616968.19,2612015.6,19z#panoid=09004800122212280843127416P&panotype=street&heading=356&pitch=10&l=19&tn=B_NORMAL_MAP) show a red grid over a dark ribbed sign, two groups of pavement menus and a sloping canopy with two rows of panes. [Look up in the game](../index.html#survey/393/-612/0/17/68/1.75) for teal window fins and the red lip over the entrance.
* [北院](https://map.baidu.com/@12616978.87,2612015.67,19z#panoid=09004800122212280843115226P&panotype=street&heading=10&pitch=7&l=19&tn=B_NORMAL_MAP) has a higher central red section, a round badge beside oversized white lettering and smaller 果木烤鸭 lettering to the right. The [reverse angle](https://map.baidu.com/@12616988.44,2612015.73,19z#panoid=09004800122212280843104906P&panotype=street&heading=342&pitch=7&l=19&tn=B_NORMAL_MAP) shows the two red wings, flower boxes, a blue upper panel and square beds with clipped hedges around the palms. Compare [the two glazed bays and menu stand](../index.html#survey/405/-612/0/19/68/1.75).
* [肉工所 and the adjoining timber front](https://map.baidu.com/@12616998.36,2612015.72,19z#panoid=09004800122212280843094596P&panotype=street&heading=11&pitch=8&l=19&tn=B_NORMAL_MAP) show the green and cream sign, green awning, wood plaques and red lanterns. [The next panorama east](https://map.baidu.com/@12617012.35,2612015.69,19z#panoid=09004800122212280843080846P&panotype=street&heading=348&pitch=6&l=19&tn=B_NORMAL_MAP) places the black pizza fascia beyond the timber. The small black plate reads 砦串. The [neighbourhood directory](https://gz.jiwu.com/loupan/1298256.html) also lists 砦串居酒屋 at the mall. [See the three shopfronts](../index.html#survey/422/-610/0/17/65/1.75).

The Baidu images also show a line of darker stone between the walk and the car queue. The [mall walkthrough on Bilibili at about 01:43](https://www.bilibili.com/video/BV18R4y1A7tP/?t=103) shows contrasting grey borders elsewhere in the arcades. The [promenade](../wonderland-south.js) now continues under the palm beds to the edge of the queue. Its grey inlay and planting follow the existing bend.

## Limits and checks

The wall follows the original mall footprint. The storefronts fit between the existing bus shelter and the eastern approach. Expect several metres of uncertainty in each storefront's position. The earlier [school field photograph](wonderland-front.md#across-the-field-from-clifford-school) still guides the wide turquoise insert. The blue leasing board is abbreviated. The duck and steak badges, menu dishes, interiors and lighting are original illustrations. The pitched roof uses opaque blue-grey panels. The estimated pane count, frame depths and planter dimensions are shared by both graphics modes.

Run `node --test tests/wonderland-south.test.mjs` to check the restaurant order, lettering clearance, menu positions, palm beds and asphalt edge. The complete south frontage emits 41,880 triangles from boxes and quads in that fixture, excluding cylinders, signs and instanced scenery. The previous count was 41,322. Camera links above use 1.75 m above the terrain.

## Two menu readers

[Stand facing the three panels](../index.html#survey/396.8/-616.8/5/-6/62/1.66). On 28 December 2022 the [west camera](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800122212280843127416P&from=PC) shows three illuminated boards between two palm trunks and a dark parked car. The [adjacent frame](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800122212280843127416P&from=PC) separates this opening from the two pairs of smaller menu boards farther west. The [next camera east](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800122212280843115226P&from=PC) puts the same three boards immediately before the red return of 北院. The two [visitors](../menu-readers.js) are an inferred daytime activity. Neither their appearance nor the menu text can be established from these frames.

The straight restaurant strip now carries the same 9.8 cm walking height as the visible paving behind the car queue. The [reader check](../tests/menu-readers.cjs) verifies the sight lines to the centre panel, both standing positions and 281 samples along the aisle. In the linked view, the existing rigs added two draw calls and 4,432 triangles on desktop or 2,298 on compact compared with hiding the two visitors.

The [33.46 m walk](../tests/menu-walk.cjs) starts on the [open aisle](../index.html#bike/384/-617.5/1.5708), turns through a parking gap to approach the readers, and returns to the aisle to continue east. Both Chromium and compact WebKit finished in the same scene with a maximum height change of 4.81 mm per step and no WebGL errors.
