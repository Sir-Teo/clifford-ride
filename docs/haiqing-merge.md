# Meeting traffic at the south bend of 海晴居

[Look into the junction](../index.html#survey/-638/311/80/-4/70/1.7). In the game the motor lane from 459 turns north onto 458 beside the [yellow boxes](haiqing-corner.md#yellow-markings-on-the-approach-from-459). Southbound vehicles on 458 reach a U-turn here. The continuation into 462 is a pedestrian route. The game retains the existing circulation assumptions. The 2017 photographs do not settle priority.

When two cars started 31 m from the bend at 9 m/s their paths overlapped at 4.25 seconds. They were crossing at an angle, outside the normal queue check. Both vehicles completed the turn on their own with room to spare beside the parked row.

The [merge rule](../haiqing-merge.js) holds traffic on 459 upstream of the crossing while the other vehicle turns. If the arrival from 459 is already too near to stop using the normal braking rate, the southbound driver on 458 waits instead. Once the U-turn is under way, the driver completes it. The stop distances account for the longer nose and tail of a coach. These distances are estimates for the game.

Run `node tests/haiqing-merge.cjs` and `WEBKIT=1 node tests/haiqing-merge.cjs` on a local source server with `RIDE_URL` set. The [replay](../tests/haiqing-merge.cjs) starts cars at 9 m/s and coaches at 7 m/s. It checks four solo runs and 64 paired runs with both update orders and eight arrival timings. Every 50 ms the test compares rotated vehicle bodies and the parked row. Both drivers must reach the northbound lane at least 25 m beyond the junction within 40 seconds.

Full Chromium and compact WebKit each passed 68 runs. The smallest measured separation was 94 cm between moving vehicles and 19 cm beside the parked row. The longest run took 31.4 seconds. A separate 100-pair timing sweep on each browser also cleared the junction without overlap. These checks cover the tested speeds and starting positions.
