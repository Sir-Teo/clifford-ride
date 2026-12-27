# 祈福医院 · The red crossing on 钟屏岔道

[Start on the bend](https://teozeng.dev/clifford-ride/#hospitalcrossing) and pedal southeast towards [Clifford Hospital](hospital.md#钟屏岔道-approach). The red zebra crosses the bend just before the flared metal crown. The wheelchair symbol stands near the kerb. The taller post behind it carries a straight arrow, the hospital name in Chinese and English, and a pedestrian symbol. Across the road, three short steel posts mark the entrance to the island.

## Street photographs

Baidu’s [26 January 2021 approach](https://map.baidu.com/@12616334,2612302,19z#panoid=09004800122101261328253305A&panotype=street&heading=142&pitch=-8&l=19&tn=B_NORMAL_MAP) shows the red surface, nine pale bars and a faded transverse line. Turn [towards the hospital](https://map.baidu.com/@12616334,2612302,19z#panoid=09004800122101261328253305A&panotype=street&heading=169&pitch=0&l=19&tn=B_NORMAL_MAP) to see the two blue signs, the white 无障碍通道 plaque and the reddish paving around the verge. [The next panorama](https://map.baidu.com/@12616343,2612296,19z#panoid=09004800122101261328267675A&panotype=street&heading=57&pitch=-17&l=19&tn=B_NORMAL_MAP) shows the gaps between the posts. [Looking back](https://map.baidu.com/@12616352,2612284,19z#panoid=09004800122101261328286985A&panotype=street&heading=316&pitch=-6&l=19&tn=B_NORMAL_MAP) places the hospital wall on the outside of the curve. The signs are drawn in code. The game contains no panorama tiles.

## Position and estimates

The exported two-metre path 801 crosses the six-metre one-way road 321 at (−170.96, −866.11), 28.06 m along the road. The path continues across the divided avenue. The [model](../hospital-crossing.js) fits the bars to the existing carriageway with a 3.6 m crossing length. The surface rises about 18 cm between the near and far edges. Both detail modes follow the road triangles.

The post spacing, paint wear, paving limits, yellow guide and sign sizes are visual estimates. The bollards leave the entire mapped path open. The upstream end of the pavement tapers over 2.4 m to meet the verge. This transition is an estimate. The model retains the existing kerb height. The wheelchair plaque records the photographed sign and does not certify step-free access. Road geometry and routes are unchanged.

Run `node --test tests/hospital-crossing.test.mjs` to check the road and path alignment, paint clearance, signs and bollards.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL.
