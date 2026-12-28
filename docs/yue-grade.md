# The hills inside 月明轩

The [municipal gazette, page 24](https://www.gz.gov.cn/attachment/7/7816/7816105/10265862.pdf#page=24) includes 月明轩 in 祈福新邨. The [aerial comparison, photographs and ride](yueming-evidence.md) locate the nine curved rows of apartments. Compare the [street entrance](yue-stop.md), the [fountain](https://teozeng.dev/clifford-ride/#survey/-971/651/169/-4/64/1.87) and the [long hillside lane](https://teozeng.dev/clifford-ride/#survey/-749/773.8/293/-6/63/1.76).

## What changed

At the tightest part of the hillside, the 3.8 m wide lane tilted by 1.66 m from side to side. The grid was describing the hillside and adjacent building terraces. The [street photograph at the entrance](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/19/ddc3cb1b-2a2b-41fe-9602-b04c15683841/1400x1050.jpg?t=1) and [pond view](https://imgwcs2.soufunimg.com/viewimage/house/2020_01/19/f7418b65-765d-4234-9d68-06efa57828b4/1400x1050.jpg?t=1) show changes of level between paved and landscaped areas. They do not give measured gradients or cover the full length of the private drive.

The [new elevations](../yue-grade.js) are a fitted estimate. I sampled the running lines and their edges, then adjusted nearby grid heights to reduce lateral tilt, sharp changes along the direction of travel and large steps across building footprints. The approach to the main road constrains the south end. The 12 m triangle grid still limits the detail possible. The fit changes 249 elevations after the earlier [terrace](../yue-site.js) and [perimeter road](../western-grade.js) passes. It leaves the source survey and the road and building outlines intact.

## Measurements in the game

The [grade tests](../tests/yue-grade.test.mjs) take cross sections every 12.5 cm and check two-metre intervals along both edges and the centre. The table shows maximum absolute slopes. All eight drives are inside the estate. The last column is the steepest of the three longitudinal traces.

| Drive | Across before | Across after | Along before | Along after |
| --- | ---: | ---: | ---: | ---: |
| 1107 central drive | 15.1% | 4.3% | 27.5% | 14.3% |
| 1108 fountain | 19.8% | 5.5% | 20.9% | 6.7% |
| 1109 entrance | 7.5% | 5.8% | 19.6% | 5.6% |
| 1110 west footpath | 31.4% | 9.1% | 37.6% | 15.0% |
| 1111 hillside lane | 43.8% | 5.0% | 18.0% | 14.7% |
| 1112 northwest | 18.1% | 2.3% | 12.3% | 10.8% |
| 1113 north | 5.9% | 5.9% | 6.7% | 6.7% |
| 1114 exit | 18.7% | 6.7% | 20.6% | 8.4% |

At all 52 apartment entrances the compact paths and bicycle follow the landings in the detailed geometry. The full models have 371 individual risers. Their number and heights follow the modelled ground. The rider follows a continuous slope across the steps. A separate [compact geometry test](../tests/compact-towers.test.mjs) checks the paths for exposed ground and verifies the door heights.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Terrain source data from Mapzen Terrain Tiles and SRTM.
