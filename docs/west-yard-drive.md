# Driving out of the west yard

[Start beside the van](../index.html#bike/-998/-22.42/3.14) near 半山幼儿园. Get in, pull forward about two metres and turn left into the aisle. Pass the last parked car, then steer left and straighten out between the striped posts and the cabinet. Turn left across the painted ridge to head west on road 20.

## Matching the approach

Baidu's [head-on view](https://mapsv0.bdimg.com/?qt=pdata&pos=4_8&z=5&sid=09004800122101261314147345A&from=PC) and [next angle](https://mapsv0.bdimg.com/?qt=pdata&pos=4_7&z=5&sid=09004800122101261314167035A&from=PC) from 26 January 2021 show the gap in the footway, pale paved drive, orange edge on a grey cabinet, two striped posts and a two-sided yellow speed table. The second view places the utilities along the building wall. See [the yard notes](west-yard.md) for the building footprint and service equipment.

The photographs show the arm lowered. In the game it stays raised to keep the yard accessible. The roadside chain is omitted. Neither image establishes current parking rules. Dimensions and positions are estimates fitted to the existing apron and road centreline, with no direct conversion of panorama coordinates to game metres. The ridge is fitted at station 1414.5 m, west of the centre of the drive, between lane markings. The side ramp and treads remain outside the driving surface.

## Checks

The [entrance](../west-yard-drive.js) joins the 0.15 m street surface to the 0.115 m apron. [Geometry tests](../tests/west-yard-drive.test.mjs) check the join and paths from the five spaces. The [speed table checks](../tests/speed-humps.test.mjs) sample the painted surface against both road meshes.

Run `node tests/west-yard-drive.cjs` and `WEBKIT=1 node tests/west-yard-drive.cjs` with the local source server. Each run selects the same van through the keyboard or touch control, drives through the two bends and stops in the westbound lane at (−1005.92, −57.45) before the driver steps out. The scripted steering uses the normal driving simulation at 50 ms intervals with moving traffic paused. The [western loop check](../tests/west-loop-parking.cjs) covers kerbside starts and the Mingdu arcade separately.

## Five starts through the same gate

The [three inner-bay departures](../tests/deep-outer.cjs) and [two at the aisle end](../tests/deep-west.cjs) use the striped-post exit. Earlier test inputs sent some vehicles backwards past the painted end stops, then across the roadside verge. The two east-facing starts deeper inside now pull forward and follow the van route. Both west-facing cars reverse into the aisle. The remaining east-facing car turns towards the posts directly from the first bay. Each approach straightens before the speed table and turns west on road 20. The parked car at (−1003, −52.9) remains beside the exit.
