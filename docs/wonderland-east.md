# 动感乐园东门 on 福华路

[Look west from the pavement](https://teozeng.dev/clifford-ride/#survey/590/-748/270/9/58/1.76). Five steps lead up between two planted beds. The coffee shop is on the left as you face the red canopy. Walk along the upper terrace behind the directory to reach the café tables on either side.

## Locating the entrance

* On 4 November 2019, the [frontal panorama](https://map.baidu.com/@12617170.42,2612163.54,19z#panoid=09004800121911041013118468V&panotype=street&heading=270&pitch=8&l=19&tn=B_NORMAL_MAP) and [upper sign detail](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=5&sid=09004800121911041013118468V&from=PC) show the rainbow WONDER PARK / 动感乐园 sign, a large E and small vertical characters read as 东门. This entrance faces east, around the corner from the [鸿福路 entrance](../wonderland-dropoff.js).
* [Looking southwest](https://map.baidu.com/@12617169.53,2612175.61,19z#panoid=09004800121911041013096748V&panotype=street&heading=247&pitch=5&l=19&tn=B_NORMAL_MAP) and [looking northwest](https://map.baidu.com/@12617169.55,2612153.52,19z#panoid=09004800121911041013136278V&panotype=street&heading=294&pitch=5&l=19&tn=B_NORMAL_MAP) on the same run show the broad stone steps, striped paving, grey directory and the differing red upper frames. Starbucks has a dark green parasol. HIMAN JUICE has two pink ones.
* The [26 January 2021 angle](https://map.baidu.com/@12617181.97,2612165.73,19z#panoid=09004800122101261337375555A&panotype=street&heading=270&pitch=6&l=19&tn=B_NORMAL_MAP) keeps Starbucks and the large sign but shows a white shop and white umbrellas north of the opening. The game uses the 2019 scene. Dates come from panorama capture metadata.
* [CCB's store list, 50681](https://www.ccb.com/cn/html1/branch/js/subject/17/0824lzf/list_xbk.html) pairs 福华路62号 with 名家五街1、3、7号. The [Luckin listing](https://hk.trip.com/restaurant/china/guangzhou/detail/restaurant-133588003/) gives 4号 at this junction. Neither establishes today's occupants. The [Bilibili walk at 03:01](https://www.bilibili.com/video/BV18R4y1A7tP/?t=181) shows a different part of the street near [美心西饼 at 31号](wonderland-crossing.md). Its route to this threshold is unresolved.

## Café fronts at pavement height

[Face the two shops](../index.html#survey/583.6/-749.1/270/11/63/2.1). In the 4 November 2019 [frontal detail](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800121911041013118468V&from=PC) the juice bar has a yellow disc above a pale menu on horizontal olive boards. Its glazing starts beyond the menu and the brass pulls sit right of centre. Compare the [offset view](https://mapsv0.bdimg.com/?qt=pdata&pos=1_0&z=4&sid=09004800121911041013096748V&from=PC) with the [coffee shop from the south](https://mapsv0.bdimg.com/?qt=pdata&pos=1_7&z=4&sid=09004800121911041013136278V&from=PC). Both round badges precede white lettering. The cup, citrus and menu swatches are original drawings. The panel spacing and pull positions are estimates.

The [2022 walk at 01:10](https://www.bilibili.com/video/BV18R4y1A7tP/?t=70) and [second view at 01:17](https://www.bilibili.com/video/BV18R4y1A7tP/?t=77) show an orange shopping lane and small rides. Neither view ties those retailers to the east entrance. The two historical café positions remain anchored to the panoramas.

The two sign canvases together use 121,400 pixels at close range, down from 132,055. Flush strips above the entrance save 70 triangles while the menu and slats add 66. At the linked view in full Chromium the frame went from 1,441,684 to 1,441,680 triangles with 1,018 calls. Chromium and touch WebKit each completed the 850.94 m approach and return walk and the 51.78 m drive along 福华路.

## Fit and limits

Converting the Baidu projected camera positions to estate metres puts the three 2019 stations near (584.66, −759.12), (585.48, −747.96) and (584.68, −738.69). The opening sits just north of the middle station's westward sightline. The [model](../wonderland-east.js) centres the doorway at Z −749.25 against the existing eastern wall of outline 925. Allow several metres of position error. The 42 cm treads, 16.6 cm rises, side returns, shop widths, interior glimpses and furniture positions are estimates. The back glass closes the doorway at the existing collision boundary.

For a continuous walk, approach from (585, −764), turn west at Z −749.25 and climb to X 571.37. Return to X 576 and walk north and south between Z −764 and −738. Retrace the steps to the lower sidewalk. Desktop Chromium and phone WebKit each passed the round trip in 16 legs with a peak 15.1 cm movement per simulation tick. The [geometry checks](../tests/wonderland-east.test.mjs) cover the step transitions and the 21 scattered plants cleared from the approach.

## Repeating the exterior route

From the repository root with the game running on localhost and Playwright available, run the following checks. Set `CHROMIUM_PATH` if the Chrome executable is outside Playwright's installation. The port below is an example.

```sh
RIDE_URL=http://127.0.0.1:8794/ node tests/estate-park.cjs
RIDE_URL=http://127.0.0.1:8794/ WEBKIT=1 node tests/estate-park.cjs
```

[The check](../tests/estate-park.cjs) reads the mapped Wonder Park photo location on 鸿福路 (477, −607.9), starts there on foot and passes the ticket hump into the south court. It rounds the last stone ball, follows the delivery bays east, turns north beside 福华路, climbs to the east doors, returns to the south court and heads back to 福华路. This is a playable outdoor route in the model. The northeast walk uses the existing verge. Continuous public paving along every metre is unconfirmed.

The first run found a 23 cm footfall behind the Hongfu pavement at X 489.6. The [short return](../wonderland-food-apron.js) now blends into the existing restaurant paving between the stone balls and the scooter divider. Its 1.65 m depth is a fit to game grades. The local slope is inferred.

Both profiles completed 25 legs on a single walker, about 851 m, with peak vertical movement of 15.1 cm per tick. At (590, −698) the test uses Drive to join road 245 and brakes opposite the doorway after about 52 m. The one-way 鸿福路 drop-off runs west, so the driving check starts on 福华路. Traffic and collisions stay enabled. The test uses simulation inputs and a phone-sized WebKit viewport. It does not test physical touch controls or claim that stopping in the traffic lane is permitted.
