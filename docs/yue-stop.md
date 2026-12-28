# 月明轩 bus stop and entrance

[Approach from the south](https://teozeng.dev/clifford-ride/#survey/-968/721/311/-5/66/1.85), [pass the shelter](https://teozeng.dev/clifford-ride/#survey/-978.6/713.9/317/-3/66/1.8) and [turn towards the guardhouse](https://teozeng.dev/clifford-ride/#survey/-998/689/46/4/58/1.85). All three views are inside the estate. The [hillside fit](yue-grade.md) continues through the gate and around the fountain.

## Following the Baidu run

The gate is a useful landmark in the May 2017 sequence. The green canopy, stone sign and narrow splitter also appear in [Fang's gate image](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/19/ddc3cb1b-2a2b-41fe-9602-b04c15683841/1400x1050.jpg?t=1). The Baidu camera directly opposite the splitter projects about 20 m northwest of the mapped junction. The model registers the sequence against the gate and uses relative distances along road 20.

- [The splitter](https://map.baidu.com/@12615435.84,2610622.52,19z#panoid=09004800011705031024569889B&panotype=street&heading=44&pitch=0) carries a 20 disk over a triangular 让 plate. The two planted bands curl around its nose. The edge of the concrete drive extends across the opening.
- [Across the street](https://map.baidu.com/@12615442.01,2610616.06,19z#panoid=09004800011705031024557269B&panotype=street&heading=221&pitch=-6), cars face out from the grass side. A bus occupies the other side. The 20 parked cars in the [new rows](../yue-stop.js) illustrate the spacing and colours. Six older kerbside positions were removed, including the ones over the boarding area and table. The bus in the reference was present at capture time. The game keeps that lane open to its moving fleet.
- [The shelter](https://map.baidu.com/@12615453.33,2610604.13,19z#panoid=09004800011705031024529859B&panotype=street&heading=41&pitch=-3) has a shallow green arch, pale rails, poster cases and clipped planting. Two blue bins and a yellow box stand beside it. [The reverse angle](https://map.baidu.com/@12615461,2610596.47,19z#panoid=09004800011705031024511949B&panotype=street&heading=317&pitch=-8) resolves the two rows of opposing teeth, striped blocks and the little freestanding notice. The small print remains unreadable. The model draws colour fields and short rules.
- [Beyond the markings](https://map.baidu.com/@12615466.99,2610590.71,19z#panoid=09004800011705031024498329B&panotype=street&heading=317&pitch=-9) the zebra spans both lanes. The [crossing logic](pedestrian-crossings.md) checks both ends of the walk. The zebra centre at 503.7 m and the [speed table](speed-humps.md) at 511.5 m are estimated stations from the southeast end of the game road. The table height, exact angles, parking geometry, shelter dimensions and colours are estimates.

[Tests](../tests/yue-stop.test.mjs) check the estate boundary, pedestrian approach, markings, signs, clearances and all 80 tyre positions in each graphics mode.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Reference photographs remain with the publishers.
