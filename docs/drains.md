# Curbside storm drains

On [福祥八街](../index.html#aqu), look at the end of the rubber strip by the parked cars. There is a short iron grate in a light concrete surround. [湖景一街](../index.html#hujing1) has grates alongside the taller kerbs. The round covers lie farther into the lane.

## Evidence and estimates

The [绿怡居 street photograph](https://image1.ljcdn.com/hdic-resblock/6177de24-32e2-421c-afe9-efc76d0a4c2a.jpg) shows two kerbside grilles with transverse openings, a narrow central bar and a grid-patterned circular cover. The [A区 photograph](https://imgwcs2.soufunimg.com/viewimage/house/2019_07/30/40f7409e-82ba-49eb-85b1-b05a6d9295b5/1400x1050.jpg?t=1) also shows a round cover beside parked cars, fallen leaves against a low concrete lip and a dark gutter beside a clipped hedge.

[Guangzhou’s DB4401/T 232–2023, section 8.4](https://scjgj.gz.gov.cn/attachment/7/7460/7460935/9253987.pdf#page=23) describes several inlet types and recommends 25–50 m spacing. [A drainage design in Raoping County, Guangdong](https://www.raoping.gov.cn/czrpswj/attachment/0/519/519252/3813444.pdf#page=42) specifies 750 × 450 mm ductile iron grates. The game borrows that size and adds a 50 mm concrete surround. The locations, bar count, keyholes and 雨水 lettering are illustrative. The references do not identify the exact positions or utilities served.

## Placement and rendering

[The road builder](../world.js) checks each kerb every 39 m on named streets with pavements at least 6.4 m across the roadway and on 4.6–5.5 m residential lanes. The two sides of the residential lanes start 9 m apart. The builder skips bends, junctions, parking cuts, the main gate apron and the separately modelled 18th Street. The general pass stops at 1.2 km from the map centre. On the unnamed west loop it also covers the surveyed section from 倚云居 to [半山会所](club-street.md). Three locations along the east kerb clear the driveways and shuttle bays in both modes. Two more on the west kerb sit between the parking rows near [迎风阁](breeze-street.md). One more on each side sits downhill of the last parking row before the junction with road 14. These last two positions are estimates. Actual counts vary with the selected parking bays.

Each grate follows one road triangle with an 11 mm rendering offset. [The shader](../road-wear.js) resolves the transverse openings, central spine and mortar collar on a single quad in the existing kerb batch. Both modes use this treatment. The round lids use a generated colour and normal map for their raised grid, two lifting slots and stamped centre. These changes leave tyre contact and drainage physics unchanged.

Run `node --test tests/drains.test.mjs` for clearances, triangle counts and the grade under each corner on 学院路. Run `node tests/road-wear.cjs` with the local server to check that the 13 slots and central bar resolve at bicycle scale.
