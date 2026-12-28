# 山泉居 · Riding the garden paths from the map

Start on [the climb above 八街](../index.html#explore/-1308.73/285/4.1), [the stream promenade](../index.html#explore/-1263/163/5.5) or [the tiled circle](../index.html#explore/-1292.88/264/5.7). Choose **2D ride** to cycle over the map, or **3D ride** to start on the paving. Search for **山泉居九街** or **Shanquan 9** to choose between the two signed walks. The east and west suffixes distinguish the two results. They describe the sides of the drive.

## Reading the map

The street numbers follow the ovals on the [east](shan-east.md), [west](shan-west.md) and [southern bend](shan-south.md). At the north, the [rear path](shan-north.md) curves west into the first pair of entrances. The blue sections beside the promenade show the weirs and the white crossing follows the arched footbridge. The garden loop passes the [palm in the star court](shan-star.md), the [grove](shan-grove.md) and the [panel on 八街](shan-eighth.md). Continue up [the wooded climb](shan-ninth.md) to the [low roof](shan-landing.md) and [九街](shan-ninth-street.md).

The 64 map lines total about 1.88 km, including [the rear walk on 三街](shan-third.md). They include all 44 primary approach paths, the two [additional doors](shan-north-doors.md) and the short access to the low building. The approach opposite the footbridge crosses the water and is included among the 18 through walks. The other 46 links are short spurs. Selecting an apartment starts the bike on a nearby through walk, clear of its steps. Curves and widths between surveyed features follow the reconstructed paving and remain estimates. Heights on the map follow the land beneath the bridge and raised paths.

## Checks

The [path generator](../shan-walk-map.js) reads the same rows and bends used by the 3D model. The explorer, the map bike and the handlebar map share the layout. The street signs are searchable in Chinese and English. These additions leave the traffic and fixed-stop route graph unchanged.

The [tests](../tests/shan-walk-map.test.mjs) check widths at 20 cm intervals against both boundaries, every door connection and starts on every through walk. The [mobile explorer test](../tests/explorer.cjs) selects the western 九街 match and checks the actual map-bike coordinates.
