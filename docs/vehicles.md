# Vehicles

The eight parked and moving car bodies are generic. They carry no maker's badge or name, and every plate is invented.

## What was seen, derived and assumed

| Value | Basis |
| --- | --- |
| Green plates on 33.6 % of vehicles | Observed. 1.516 of 4.516 million vehicles in Guangzhou at the end of 2025, [2025 transport annual report](https://www.gz.gov.cn/attachment/8/8031/8031721/10843055.pdf) |
| Green plates on 12 % of cars in the estate | Observed in 2019–2022 street panoramas, 40 plates. The later city figure is used |
| Saloons 54 %, SUVs and crossovers 36 %, people carriers 7 %, hatchbacks 3 % | Observed. 59 near cars in street panoramas inside the estate, November 2019 to December 2022, labelled by eye |
| White 36 %, black 20 %, silver 10 %, grey 10 %, red 10 %, brown or gold 7 %, blue 5 %, other 2 % | Observed in the same 59 cars. The larger shares are good to about 6 points |
| Which bodies are electric, and that one in sixteen of the others is a plug-in hybrid | Assumed, chosen to meet the city share |
| One taxi in 26 moving cars, its yellow paint and plain roof lamp | Assumed |
| One scooter rider in five with a courier's box | Assumed |
| Body shapes, interiors, wheels and lamps | Drawn for the game. They follow common proportions, not one model |

Only counts came from the panoramas. No picture, plate or person from them is kept in the game. [car-mix.js](../car-mix.js) holds the shares. Bays that follow a film or photograph keep their own body and colour.

Delivery tricycles and vans did not turn up in the counts as a separate class, so none were added.

## Bodies

[tools/cars](../tools/cars) builds `models/cars.json` and its two drawings from side, plan and section curves. Python with numpy, scipy, scikit-image, meshoptimizer and Pillow is needed.

```sh
python tools/cars/build.py
```

The close body has about 11,000 triangles with seats, dashboard, steering wheel, door cards, discs, wipers and a driver. The middle one has about 1,800 and the far one about 480. Only the left half is stored and the loader mirrors it. One drawing holds the surface normals and the other holds the outlines of glass, shut lines, lamps and trim as distances, so an edge stays sharp close up. Panels bend slowly, so the normals are stored at half the size of the outlines. Phones also take the outlines at half size.

[car-paint.js](../car-paint.js) draws them all. Glass is clear on the close body and is a second draw over the cabin. Further away it is dark and opaque. Paint has a base, a metallic flake on two cars in three and a hard clear coat that mirrors the sky and street. Dust gathers along the sills. In the rain it washes off and beads stand on the panels.

| Distance from the focus | Full | Phone |
| --- | --- | --- |
| Close body | 18 m | 9 m |
| Middle body | 46 m | 38 m |
| Far body | 150 m | 150 m, one shape |
| Silhouette | 420 m | 155 m |

The car bands follow the camera every 3 m. Other layers still wait for 14 m. Moving cars switch from the close to the middle body 26 m from the camera, or 14 m on a phone. Their nose dips under braking and the body leans out of a bend, while the wheels stay on the road. Moving cars, the player's car and cars left behind share one draw of the soft contact shade that parked cars have.

Silver covers and windscreen sheets are fitted to the body beneath by [shan-sunshade.js](../shan-sunshade.js), so they follow any change to it.

## Driving one

The player's car uses the same close body. The driver appears when the seat is taken. A door opens along its shut line with the door card attached. Measured seams for the eight bodies are in [car-door.js](../car-door.js) and must follow `tools/cars/bodies.py`.

## Buses

The [bus models](buses.md) keep their painted sides. Both ends now round off into the sides and roof and the screen bows by 5 cm, for 220 more triangles. The estate's shuttles are about 10.5 m long according to [the route's vehicle list](https://buspedia.top/line/t3ikjj), which fits the 10.6 m model.
