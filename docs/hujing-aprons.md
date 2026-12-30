# 湖景居 · Balconies and roof edges

Look up from [湖景十二街](../index.html?quality=compact#survey/84/511.2/4/17/71/1.66). On either side of the shared stair the balcony steps forward, then turns back to meet the bedroom window. At [balcony height](../index.html?quality=compact#survey/83/511/0/28/63/7.5) the railings, laundry and glazing should face the street on both steps. The narrow side walls should stay pale.

## Street and roof references

* The [May 2017 Baidu panorama](https://map.baidu.com/@12616658.06,2610803.1,19z#panoid=09004800011705030935327229B&panotype=street&heading=270&pitch=12) and its [upper tile](https://mapsv0.bdimg.com/?qt=pdata&pos=0_1&z=3&sid=09004800011705030935327229B&from=PC) show a bright, square bedroom surround, dark glazing and a deep balcony with a white front below its railing.
* The [street photograph](https://image5.kfangcdn.com/prod/garden/a54ed7fc25fc4f5c95a3b3766c5c5d47.jpg-f800x600w) shows how the sills project. In the [oblique view](https://image3.kfangcdn.com/prod/garden/74972f56b9a1430784d933d96bfa9300.jpg-f800x600w), the edges have darkened and the canopy ends against taller white corners.
* The [rooftop photograph](https://image1.kfangcdn.com/prod/garden/0d4a67ceea084a69bcd4d64439ff98ac.jpg-f800x600w) shows red tile strips with pale edges above the balconies and a much deeper flat terrace behind. Compare [compact](../index.html?quality=compact#survey/98/511/11/-18/60/18.63) and [full detail](../index.html?quality=full#survey/98/511/11/-18/60/18.63) from the same angle.

## What is estimated

The full model uses a 1.88 m tiled slope in plan, a 0.64 m drop, pale folded ends and a [lined underside above the doors](../index.html?quality=full#survey/95/506/45/15/74/10.9). The [slight fall on each window ledge](../index.html?quality=full#survey/91/507/14/-8/67/10.2), weathering and exact dimensions are estimates. In compact mode the slope spans 1.32 m from the bedroom wall to the outer balcony line. This lets the stepped fronts and the flat roof share the existing 28 vertices. The balcony patterns use the shared window sheet, so individual possessions are illustrative.

The [estate boundary check](../tests/compact-frontages.test.mjs) covers every footprint vertex in both modes. Of the 366 shared-stair sections, 286 face 湖景一街 through 湖景十九街 and the remaining 80 use the same plan on six streets farther north within 湖景居. The nine separate roofs north of 湖景二十六街 use a different plan. For the row counts and street alignment see [Lake View](hujing-evidence.md).

## Bedroom window surrounds

[Look along the ledges on 十二街](../index.html?quality=full#survey/91/507/14/-8/67/10.2). The [May 2017 upper tile](https://mapsv0.bdimg.com/?qt=pdata&pos=0_1&z=3&sid=09004800011705030935327229B&from=PC) shows a pale square frame around recessed dark glazing. The [full model](../hujing-block.js) now uses the wall's tile finish on the front of each jamb. Each return follows the same coordinates as the head, sill and glazing, keeping their edges together even where the street runs at an angle. The 122 mm width, tile size and depth are estimates.

Only three faces per jamb are exposed. Omitting the buried back and ends saves 35,136 source triangles across 2,928 windows. The [block test](../tests/hujing-block.test.mjs) counts 1,033,482 triangles across the 366 sections and checks the front and both returns on each jamb. The compact profile keeps its own window sheet. The [grove and court walk](../tests/estate-hujing.cjs) covered 3,917.18 m on desktop Chromium and touch WebKit with no WebGL errors.
