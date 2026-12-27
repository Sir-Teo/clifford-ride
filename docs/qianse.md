# 千色园 · The garden west of 绿怡花园

[Look down at the plaza](https://teozeng.dev/clifford-ride/#qianse). The long garden separates 绿怡东路 on the west from the narrow lane along 绿怡花园 on the east. The round paving lies just south of the axis of 绿怡花园十二街. In the [map export](../data/world.json) these are area 135 and roads 580, 626 and 633. The 千色园 place label marks the park near the plaza.

Choose **Places → Qianse Garden** to [ride to the tortoise and rabbit](../index.html#parkride). The photographer confirmed that the figures are in 千色园. The [park walk](park-walk.md) joins the north side of the plaza in compact and full 3D. Its alignment and the exact position of each figure are estimates.

## Locating the centre

Compare the western arc and the group of trees that conceals the eastern edge in three Esri World Imagery Wayback releases. [13192](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/13192/19/227761/427184) shows the centre most clearly. [12718](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/12718/19/227761/427184) shows the fan of paving to the north. [45134](https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/45134/19/227761/427184) confirms the dark crescent and narrow outer walk.

At zoom 19, tile column 427184 and row 227761, the centre falls near pixel (73, 145) from the top left in release 13192. With the [export projection](../tools/prep.py) that is approximately (120, −257) metres. Each pixel covers about 0.27 m. The central ring measures roughly 21 pixels across and the main court roughly 70 pixels. Registration varies between releases by several pixels.

The [plaza](../qianse.js) follows the ground slope. Its central inlay, ring courses and outer walks share edges in the existing paving mesh. The two sides of the [west entrance](../qianse-court.js) are visible from [the north](https://map.baidu.com/@12616638.93,2611635.66,19z#panoid=09004800011705030938327369B&panotype=street&heading=90&pitch=0&l=19&tn=B_NORMAL_MAP) and [the south](https://map.baidu.com/@12616639.78,2611627.75,19z#panoid=09004800011705030938313789B&panotype=street&heading=83&pitch=0&l=19&tn=B_NORMAL_MAP) in the May 2017 Baidu survey. These images resolve the dark western strip into an open arcade with seven round columns, a rain-stained curved parapet, palm clusters and contrasting waste bins. Five tiers of seats curve behind the centre inlay. The small landscape is a new illustration based on the colours and large shapes visible in the distance. The depth of the arc, number of risers, foliage positions and column profiles are estimates. Compare the [game view through the pillars](../index.html#survey/98.7/-259.3/89/0/54/2.42).

The [grove](../qianse-grove.js) leaves the western crescent and stone centre open. The tree heights, hedge profile, warm stone colours, central pattern and shape under the canopy are estimates. The [historical facilities guide](https://holiday.lifeabc.com/joo/index.php?Itemid=24&id=11&lang=zh&option=com_content&view=article) describes attractions throughout 千色園 but gives no reliable present-day positions for them.

Run `node --test tests/qianse*.test.mjs` to check registration, clearances, terrain fit and triangle orientation.
