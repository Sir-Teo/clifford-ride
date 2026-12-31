# The two ends of the 学院路 drop-off loop

From the [north booth by 2号门](../index.html#survey/245/-181.6/96/-7/57/1.78), follow 学院路 south past the [main portico](academy-entrance.md) to the [yellow box beside the second booth](../index.html#survey/246/-131/103/-4/67/1.68). [Look back from inside](../index.html#survey/255/-129/312/-4/68/1.61) to see the raised end of the iron gate and the little wheel under it.

Baidu’s street views from 3 May 2017 show the vehicle gates closed. At the north end, the [upper rails](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030930535759B&from=PC) rise towards the centre, where [both leaves meet above small wheels](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030930535759B&from=PC). The south view resolves the [round fitting, blue plate and bronze plaque](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030931033079B&from=PC) and [separate tiled passage beside the booth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030931033079B&from=PC). A [November 2020 profile](https://sz.linstitute.net/archives/1466) credits the school’s 微信公众号 for its images. The [oblique photo](https://oss.linstitute.net/wechatimg/2020/11/qifu.png) shows the black grilles, white end booth and line of columns. Its capture date is unknown.

The [model](../academy-drive-gates.js) swings the leaves inward along the two different kerb angles. This keeps the whole 5.5 m drive and both booth passages open in the game. The south passage guides the less distinct north one. The 2.91 m leaves, pier dimensions, hinges, tile limits and small fittings are estimates. The plates carry no invented wording. Both profiles use the existing paving, white and metal materials. The [clearance checks](../tests/academy-drive-gates.test.mjs) follow the drive, walk both narrow passages and compare wheel contact with the rendered tiles.

## Walking beside the booths

The [south passage](../index.html#survey/249.74/-125.32/90/-29/65/1.44) follows the square paving visible beside the booth in the 2017 street photograph. In the model the north passage crosses changes in ground slope near the last gate wheel. The tile mesh now follows those changes, including the diagonal across the outer border. The slope comes from the game terrain. The photographs do not give surveyed levels.

The [surface check](../tests/academy-drive-gates.test.mjs) compares rendered triangles with the walking height at 27,215 points spaced 4 cm apart. The largest sampled difference fell from 23.8 mm to 3.9 mm. The four strips use 136 triangles instead of 376 with no change to the walkway boundaries, textures or road.

## Looking up from the booth passage

Compare the [left pier](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030930535759B&from=PC) with the [opposite pier in the adjoining tile](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705030930535759B&from=PC). Both widen above the round fitting to support a thin projecting slab. The [lower view of the north booth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030930535759B&from=PC) shows the plain shaft below the disc. The blue plate is visible at the south booth only.

The model estimates the flare at 90 mm per side over a rise of 120 mm, with a further 29 mm overhang. The same profile is inferred at the south drive. The four sloping faces meet the existing shaft and cap. The round fittings omit their concealed rear faces while the moving gate wheels keep both sides.

## Where the two leaves meet

Follow the [raised ends of the north gate](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030930535759B&from=PC) into the [tile directly below](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800011705030930535759B&from=PC). Each [small wheel](../index.html#survey/254.1/-181.8/14/-27/52/1.02) sits one bar in from the join. A short horizontal piece spans the last gap on both leaves. The model interprets it as a guide for the drop bolt. Its height, fork shape and repetition on the south gate are estimates.

The [CA film at 00:02.85–00:03.25](https://www.bilibili.com/video/BV1ft411Q7r5/?t=2) looks past the gable to the palms and flagpole in the [school photograph](https://oss.linstitute.net/wechatimg/2020/11/qifu.png). These views locate the central entrance between the drives. The street tiles supply the hardware detail. The bronze plaque marks now use flat faces, saving twelve triangles across the two drives even with the four new guides.
