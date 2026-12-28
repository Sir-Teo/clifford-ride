# Twelve homes on the north side of 绿怡南路

[Look north at the striped cover](../index.html#survey/-2.5/89/1/10/57/2.31), [compare the western pair](../index.html#survey/-52/86/4/8/70/2.31) or [look up at the eastern corner](../index.html#survey/82/88/0/8/63/2.1).

## What the cameras show

The six gables on [South Road](luyi-one.md) line up with six glazed stairs. The walls behind them vary from west to east. This table uses zero-based building indices in `data/world.json`. They identify roof outlines, not street addresses. Each link opens part of a Baidu panorama captured on 3 May 2017.

| Homes | Camera evidence | Detail used |
|---|---|---|
| 457 and 460 | [Narrow west end](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030952467759B&from=PC) and [next panel](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705030952467759B&from=PC) | Two narrow balcony stacks flank the stair. Dark handrails cap the white parapets. Washing hangs behind the rails. |
| 481 and 485 | [Top screen](https://mapsv0.bdimg.com/?qt=pdata&pos=2_6&z=5&sid=09004800011705030952521579B&from=PC) and [linen above the blind](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030952521579B&from=PC) | A buff panel fills part of the upper opening. A patterned cloth and two pale towels hang over the lower balcony to the east. |
| 483 and 487 | [Folding screen](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030952534109B&from=PC), [terrace](https://mapsv0.bdimg.com/?qt=pdata&pos=2_7&z=5&sid=09004800011705030952547109B&from=PC), [garden shelter](https://mapsv0.bdimg.com/?qt=pdata&pos=3_7&z=5&sid=09004800011705030952547109B&from=PC) and [striped cover](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800011705030952547109B&from=PC) | Folding bars behind a rail, a pale upper shade and a striped red, blue and white cover under the garden canopy. The stair has a shallow curved band under its cap. |
| 486 and 479 | [East of centre](https://mapsv0.bdimg.com/?qt=pdata&pos=3_9&z=5&sid=09004800011705030952558999B&from=PC) | The long middle front repeats the stair, air conditioner shelves and dark glazing with a projecting window stack at each end. |
| 489 and 494 | [East pair](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030953017309B&from=PC) | The wider end room steps forward. Green curtains and condenser shelves are visible on the eastern side. |
| 495 and 496 | [Terrace ribs](https://mapsv0.bdimg.com/?qt=pdata&pos=2_8&z=5&sid=09004800011705030953053109B&from=PC) and [east return](https://mapsv0.bdimg.com/?qt=pdata&pos=3_8&z=5&sid=09004800011705030953092149B&from=PC) | A light frame rises above the top rail. The [previously fitted corner room](luyi-first-east.md) on 496 remains in place. |

## Fit and uncertainty

The [plan](../luyi-south-plan.js) checks both roof rings and both doors before fitting a pair. The western entrances have a recess about 1.3 to 1.4 m deep. Three pairs in the middle have straight fronts. The eastern two have a deeper step of about 1.8 to 1.9 m. The stair walls now reach into all three recesses. The six stair centres follow the roof joins, about 3 m east of the positions inferred from the cameras.

The [facades](../luyi-south.js) share the pattern of two open balconies and an upper terrace. The visible rails, service windows, air conditioners and curved stair band inform repetitions behind branches and blinds. Heights, balcony depths, the extent of the canopy, colours, placement of individual clothes and fittings in obscured bays are estimates. The model describes the camera sequence. Movable covers and washing can change between visits.

Garden walls previously followed the nearest gate in either of two parallel streets. That put a return wall across the walk to 479, 485, 486, 487, 489, 494 and 495. Each row now uses its own neighbours. The turns behind all six gables clear both gateposts. One continuous garden screen reaches the east corner under the brown blind. No roof, door, road, parking or map position changes.

The [site checks](../tests/luyi-south.test.mjs) compare both graphics modes, verify the roof rings and new facade corners inside the estate and 绿怡居, check panel winding and lighting IDs, and test the full width of each branch against the solid garden walls. A local ride through all six gates, both ways round all twelve turns and along the adjacent roads passed 44 directions in each mode with the parked vehicles present.
