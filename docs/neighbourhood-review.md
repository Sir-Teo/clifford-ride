# Neighbourhood layout review

[Start at the courtyard](https://teozeng.dev/clifford-ride/#garden) or [play the tour](https://teozeng.dev/clifford-ride/tour.html). The 3D scene is an interpretation of the neighbourhood across several dates. The map export stays intact, so it is possible to distinguish recorded addresses from estimates.

## Overhead comparison

[Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) was inspected at neighbourhood and street scales. The game uses metres east and south from its OpenStreetMap origin. [The plan renderer](../tools/layout_overview.py) places the corrected model on a north-up XYZ grid. It reads local data only. It never downloads or embeds the reference image. Roof outlines, tree centres and road centre lines have different tolerances. A leaning tower in aerial photography can put a roof well away from its ground-floor position.

Run these commands from the project root with Python, Pillow and Node.

```sh
python3 -B tools/layout_overview.py district.png
python3 -B tools/layout_overview.py xueyuan.png --tiles 17 106795 56938 3 4 --scale 2
python3 -B tools/layout_overview.py garden.png --tiles 18 213592 113878 2 6 --no-zones
```

Use the main roundabout, the lake and island, the east side of the sports field, and the two ends of 学院路 to check orientation before comparing an individual roof. The tree symbols indicate coverage. They omit some ornamental planting and do not encode the full crown size.

| Area | What changed | Remaining uncertainty |
|---|---|---|
| [绿怡花园](garden-lane.md) | Replaced 49 generic terrace outlines with 136 modelled roofs in 25 rows. The southern seven rows have four wide roofs each. | A roof can cover several households. Only the featured entrance is labelled. |
| [Clifford School](school-garage.md) | Opened two courts in the southwest building, raised the pitch over the garage and separated the ramps on 学院路. | The garage openings use relative map offsets. The actual curb edges may differ. |
| C区 | Adjusted 84 of the 640 roof choices and kept their existing plots. | Roof colours do not establish construction dates or household boundaries. |
| [活力花园二期](huoli-layout.md) | Added two residential towers and a lower northern annex. | Heights are estimated. The exact outlines at ground level remain unknown. |

Newer buildings and roads may be missing from older imagery. In particular, building work around the metro and the streets outside the estate still need independent checks. The comparison did not establish a surveyed boundary for 绿怡花园18街2号.

## Video reference index

These links point to public YouTube chapters or listings. The indexed descriptions helped identify which parts of the estate to compare. Direct playback was unavailable during the review. The timestamps are from the publishers, and no measurements were taken from unverified frames.

| Reference | Useful sections |
|---|---|
| [Clifford Estates neighbourhood guide](https://www.youtube.com/watch?v=s570IXP_jMo&t=310s) | School and education, 05:10 |
| [祈福醫院](https://www.youtube.com/watch?v=Pa2zZhglWUs&t=638s) | Neighbourhood aerial, 10:38 · [site model, 18:45](https://www.youtube.com/watch?v=Pa2zZhglWUs&t=1125s) · [covered walkway, 39:21](https://www.youtube.com/watch?v=Pa2zZhglWUs&t=2361s) |
| [Care residence](https://www.youtube.com/watch?v=OdzwH3zsPG0&t=226s) | Aerial, 03:46 · [building, 11:24](https://www.youtube.com/watch?v=OdzwH3zsPG0&t=684s) |
| [祈福繽紛世界](https://www.youtube.com/watch?v=hzVJu-kRDCA&t=589s) | Plaza walk, 09:49 · [main gate, 22:03](https://www.youtube.com/watch?v=hzVJu-kRDCA&t=1323s) |
| Residential areas | [活力花園](https://www.youtube.com/watch?v=KOthmOSCPDY) · [青怡居](https://www.youtube.com/watch?v=KLUIBBCgL94) · [dock and streets](https://www.youtube.com/watch?v=NRebb22j5o8) |

The film uses the 3D models and a new instrumental soundtrack. The public links and reference photographs are separate from the rendered footage.
