# Curbside storm drains

Look down along 学院路 or 祈福大道 for short dark grates in pale concrete surrounds. These are rectangular inlets along the edge of the street. The round 雨水 covers remain farther into the lane.

## References and choices

[Guangzhou’s DB4401/T 232–2023, section 8.4](https://scjgj.gz.gov.cn/attachment/7/7460/7460935/9253987.pdf#page=23) describes several inlet types and recommends 25–50 m spacing. [A drainage design in Raoping County, Guangdong](https://www.raoping.gov.cn/czrpswj/attachment/0/519/519252/3813444.pdf#page=42) specifies 750 × 450 mm ductile iron grates. The game borrows that size for each iron frame and adds a 50 mm concrete surround. The bar pattern, colours and locations are illustrative. No survey of Clifford Estates drains was available.

[The road builder](../world.js) checks each side at 39 m intervals on named streets with pavements and a roadway at least 6.4 m wide. It skips bends, junctions, marked parking bays and road ends, so gaps can exceed 50 m. The extra detail stays within 1.2 km of the map centre. The current export produces 941 grates across 20 street names.

The local guidance describes real drainage depressions. In the game the openings are dark strips between crossbars. Each grate follows the slope of one road triangle with an 11 mm rendering offset. This keeps it visible on hills without cutting into the mesh or changing how the bike rides. All 62,106 triangles join existing kerb batches. There are no extra textures, collision surfaces or random choices.

Run `node --test tests/drains.test.mjs` to check the candidates against other streets, the marked parking bays and the geometry budget. The second check compares grate corners with the actual rendered road triangles on 学院路 and checks the area and winding of both sets of bars.
