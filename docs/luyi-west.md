# The western ends of the 绿怡居 rows

Look across the [two seats between Tenth and Eleventh](../index.html#survey/-117.9/-223.6/69/5/76/1.9), [towards the canopy at Ninth](../index.html#survey/-117/-180/56/6/68/2.31) or [along the green screen at Seventh](../index.html#survey/-116/-122/51/9/73/2.35). The west side has a different plan from the [east end walls](luyi-ends.md). The rear corners step back from the avenue on four of the five pairs. Between Seventh and Eighth the step is on the garden side.

The [four pairs around the bend](luyi-lawns.md) continue the survey south of Fifth. The positions and counts below describe the five northern pairs.

## Camera check

The Baidu views below were captured on 3 May 2017. The [northbound camera by Ninth](https://mapsv0.bdimg.com/?qt=sdata&sid=09004800011705030956437539B&from=PC) gives a heading of 359.15° and NorthDir of 270.85°. The join between columns 15 and 0 at level 5 faces the homes to the east. Each pair in the table uses the two original building indices in `data/world.json`. No address is inferred.

| Homes, north to south | What survives the tree cover |
|---|---|
| 785 and 788 | The [window stack](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956520509B&from=PC) stands near the corner with Eleventh. Compare the [screen between both wings](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030956520509B&from=PC) and the [squat two-legged slab](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030945247949B&from=PC) on the Tenth side. |
| 760 and 739 | [From Tenth](https://mapsv0.bdimg.com/?qt=pdata&pos=2_0&z=4&sid=09004800011705030956491749B&from=PC) and [from Ninth](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956457589B&from=PC) the end window is set back behind the garden pier. The latter view shows the grille and ribs of a pale canopy. A [low slab](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030956457589B&from=PC) is visible beyond the car. |
| 720 and 699 | [Opposite awning](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956437539B&from=PC), [lower lights and sill bands](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956424629B&from=PC), [plane of the screen and its cap](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956424629B&from=PC). The wall fills the interval between the two end rooms. |
| 671 and 663 | [Recess and dark opening](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956380139B&from=PC), [garden wall](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956380139B&from=PC) and [turquoise screen](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956351569B&from=PC). The pale condenser on the short return faces the avenue. |
| 582 and 590 | [Short end and wall](https://mapsv0.bdimg.com/?qt=pdata&pos=3_15&z=5&sid=09004800011705030956277369B&from=PC) with [the adjoining wing](https://mapsv0.bdimg.com/?qt=pdata&pos=3_0&z=5&sid=09004800011705030956277369B&from=PC). Two low seats flank the broader lawn, [one by Sixth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_15&z=5&sid=09004800011705030956277369B&from=PC) and [one by Fifth](https://mapsv0.bdimg.com/?qt=pdata&pos=4_0&z=5&sid=09004800011705030956277369B&from=PC). |

## Registration and limits

The [site selector](../luyi-west-plan.js) matches the ordered outlines and opposing entrance directions on each pair. The [end walls](../luyi-west.js) use the actual outer edges, 4.1 to 5.6 m long including the slight tapers. The crowns obscure some upper floors. Window positions there repeat the lower levels. The narrow service recesses carry the same bracket spacing on both sides. The precise number of condensers, glazing colours, growth and seat positions are estimates. The slab seats use the visible two supports. The model represents six, including one partially obscured beneath the trees on the south side of Ninth.

The walls behind the houses reach the two outer corners. The lower returns connect each wing to its own garden pier and leave the original gables, walks and doorways in place. The changes stop within both the residential district and the estate, leaving the avenue, street signs, parking and driving lines unchanged. No inaccessible alley is used as a route.

[The tests](../tests/luyi-west.test.mjs) cover the paired selectors, 40 windows, 10 garden returns, five complete partitions, seats, canopy winding and planting clearances. They check geometry and planting against both polygons, parked vehicles and gates. A local ride covered seven numbered streets, this stretch of the avenue and ten gate approaches in both directions. All 36 directions passed on the first attempt in each graphics mode.
