# 晓峰园 and the climb towards 月明轩

Start at [the crossing](../index.html#survey/-615/849/280/7/66/1.75), look across at [the glazed booth](../index.html#survey/-631/847/176/3/72/1.81) and ride past [the first speed table](../index.html#survey/-665/844/280/3/65/1.8). The five high-rise buildings are covered in [the tower notes](xiaofeng.md).

## Location and evidence

[Gaode](https://www.amap.com/place/B00140I2UQ) and [Fang](https://www.fang.com/xiaoqu/gz-2811513394/) both place 晓峰园 in 祈福新邨. In the game, the complete arc and the new surfaces, parking, planting and terrain cells lie within the estate boundary. The camera sequence follows the curved road past the tower drive. It does not establish an official street name.

| Baidu view from 3 May 2017 | What to look for |
| --- | --- |
| [Facing the white bars](https://map.baidu.com/@12615865.65,2610439.16,19z#panoid=09004800011705031023472839B&panotype=street&heading=273&pitch=-5) and [the drive between the towers](https://map.baidu.com/@12615848.0,2610440.44,19z#panoid=09004800011705031023502469B&panotype=street&heading=177&pitch=-6) | Broken centre marking, zebra immediately downhill of the entrance, rust-coloured paving, clipped planting, blue circular sign, short black and yellow posts. |
| [Looking past a green and white hatchback](https://map.baidu.com/@12615828.94,2610442.73,19z#panoid=09004800011705031023532499B&panotype=street&heading=276&pitch=-7) and [first painted table](https://map.baidu.com/@12615809.07,2610444.73,19z#panoid=09004800011705031023567279B&panotype=street&heading=276&pitch=-16) | Cars face across the road on both sides. A light SUV stands next to the opposed yellow triangles. |
| [Second table](https://map.baidu.com/@12615776.72,2610449.92,19z#panoid=09004800011705031024020729B&panotype=street&heading=287&pitch=-10) and [looking back](https://map.baidu.com/@12615760.68,2610453.12,19z#panoid=09004800011705031024052769B&panotype=street&heading=104&pitch=-7) | A white van on the tower side and white cars opposite identify a different set of triangles. |
| [Third table and bins](https://map.baidu.com/@12615729.09,2610461.8,19z#panoid=09004800011705031024106509B&panotype=street&heading=296&pitch=-10) and [reverse view](https://map.baidu.com/@12615706.88,2610469.46,19z#panoid=09004800011705031024145469B&panotype=street&heading=112&pitch=-7) | Blue and dark bins beside two posts, a grey saloon by the ridge, a small white crossover opposite. |

The [close view of the divider](https://mapsv0.bdimg.com/?qt=pdata&sid=09004800011705031023502469B&pos=2_4&z=4) shows gold 晓峰园 lettering beneath a pale diamond on a dark tablet. A green backing rises from burgundy planting inside the lighter hedge. The [in-game approach](../index.html#survey/-623.33/849/180/0/64/1.76) retains the planted island’s existing collision boundary. The tablet dimensions, typeface and diamond design are approximations. The smaller line remains unreadable and is omitted.

## Geometry and limits

The 12 m terrain grid tilted the entire carriageway near the first tower bank. A least-squares fit on 43 grid heights balances the original profile, changes in gradient, opposite kerb heights and the drive behind the booth. The new surface leaves the earlier tower foundations and 月明轩 hillside lane in place. Elevations are estimates. Over the first 225 m, the maximum cross slope falls from 25.1% to 3.2%. At the steeper edge a two-metre sample fell from 39.9% to 16.4%. The ride still climbs more than 20 m.

The three 7.08 m painted tables are centred at 172.5, 211.5 and 256.5 m along road 20. The white zebra is at 124.1 m. Bike contact follows the raised surfaces. The measured clearance for a walking character requires continuous pavement on both sides, so the game leaves this crossing unoccupied at the driveway. The 40 parked cars, empty spaces, grate positions, foliage and lamp spacing approximate the image sequence. Parked vehicles represent a single visit. The camera positions, curb ends and turning angles were fitted to the road model.

[Tests](../tests/xiaofeng-street.test.mjs) cover the grade, bay corners, through lane, crossing, tables, road joints and the full support of every changed terrain vertex.

## The hydrant by the third table

[Stand at the uphill parking break](../index.html#survey/-737.4/823.7/22/-17/57/1.71). In the May 2017 panorama the [red hydrant](https://mapsv0.bdimg.com/?qt=pdata&pos=4_14&z=5&sid=09004800011705031024106509B&from=PC) stands against the garden path. The [adjacent panel](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705031024106509B&from=PC) shows the blue and charcoal bins facing the road with black pedals below pale marks. The [reverse view](https://mapsv0.bdimg.com/?qt=pdata&pos=2_1&z=4&sid=09004800011705031024145469B&from=PC) places the hydrant behind the grey saloon.

The model reuses the estate hydrant and aligns the bins with the local kerb. The precise setback, hedge length and pedal heights are estimates. The thin temporary links between the striped posts are omitted. Each of the eight posts on this stretch uses a single dark shaft with three yellow bands. This saves 208 triangles across the fixtures after adding the hydrant, clipped hedge and pedals. No texture or sign was added.

## West of the glazed booth

[Face uphill from the road](../index.html#survey/-634/849/166/-12/68/1.73). On 3 May 2017 the [camera opposite the entrance](https://mapsv0.bdimg.com/?qt=pdata&pos=2_5&z=4&sid=09004800011705031023502469B&from=PC) shows a low dark cylinder under a flared cap, between the lamp and the black saloon. In the [next view uphill](https://mapsv0.bdimg.com/?qt=pdata&pos=2_3&z=4&sid=09004800011705031023532499B&from=PC) the same saloon and name tablet establish the side of the drive. The square base is visible above the brick footpath on the lawn. The images do not resolve the purpose of the fixture. Its position at (−633, 854.7), height, cap profile and planted area are estimated.

The [street test](../tests/xiaofeng-street.test.mjs) checks the four corners of the plinth against the sloped paving and verifies the cap and base meet. The eight nearby striped posts now use continuous side bands. The combined fixtures use 28 fewer triangles before culling. In the linked view, the lawn and hood add 180 visible triangles on desktop with no extra draw call and 198 on compact with two extra calls. The [hillside driving test](../tests/hillside-drive.cjs) cleared all ten departures in both profiles, including the five drives past the booth covering 24.38 to 55.82 m.
