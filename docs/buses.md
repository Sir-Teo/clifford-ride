# Clifford and city buses

The [312 sign is historical](shiguanglu.md#bus-312). Both procedural models retain the game's plates and destination text. Neither identifies a specific vehicle in service.

## The 312 at the west boarding bays

The [Guangzhou 312 route archive](https://ctwiki.top/index.php?title=312) describes seated coaches on the expressway service. [Line7's front and driver's side photograph](https://zswikipic.zbc.wiki/ctwiki/202607/799008e8429c3.jpg/wiki) shows a red nose, white luggage doors with dark seams, a diagonal blue and gold panel, coloured bands above the glass and a gold rear edge. The [kerbside photograph](https://zswikipic.zbc.wiki/ctwiki/202510/a710b33a8ab16.jpg/wiki) from [Clifford Estates Bus Terminal on 26 October 2025](https://ctwiki.top/index.php?title=祈福新邨总站) shows the centre door interrupting the diagonal. Both 288 and 312 used these bays. The terminal view alone does not establish a route number.

The game draws these panels directly on the existing atlas. Their widths fit the game's wheel arches and two wide doors. The seat backs, window stickers, driver, passengers and exact paint colours are illustrative. The estate shuttles keep their hand straps and separate teal and blue liveries. The blue and gold panels share their height with the amber marker lamps, so the shader limits the night glow to the four lamp locations on each side. No photograph is distributed with the game.

## Shared model

[Guangzhou’s passenger rules, article 3](https://jtj.gz.gov.cn/gkmlpt/content/5/5560/post_5560084.html) describe front boarding and rear alighting on ordinary routes, with exceptions for BRT. The game depicts a right-hand kerb layout with the boarding door ahead of the steer axle and the exit between axles. The estate shuttle shares this illustrative layout. The [GZ6102B2EV listing](https://ctwiki.top/index.php?title=GZ6102B2EV) gives a local size comparison of 10.50 × 2.55 × 3.27 m. The existing model is 10.60 × 2.50 × 3.26 m excluding mirrors.

Both models use the same two instanced draws per livery as before. The wheel openings and recessed wheels are geometry. [The tyres and hubs roll](wheels.md) while the arch linings stay fixed. The door leaves, seats, vents and lighting use the existing 2048 × 1024 atlas. The painted doors remain closed. Running lights follow the traffic lighting control, and braking adds a separate red signal per instance.

## Render checks

With the game server on port 8791 and Playwright installed, run the following commands from the project root. Set `RIDE_URL` to use another server. The PNG output path is optional.

```sh
CHROMIUM_PATH=/usr/bin/chromium node tests/buses.cjs /tmp/buses.png
BUS_COMPACT=1 CHROMIUM_PATH=/usr/bin/chromium node tests/buses.cjs /tmp/buses-compact.png
CHROMIUM_PATH=/usr/bin/chromium node tests/brake-lamps.cjs
```

The first two checks render the kerb side by day and the driver's side by night, plus both ends in each condition. They sample wheel, tyre, door, body, window and lamp colours at full and half atlas resolution. On the 312 they also check the four body panels on both sides and compare a lit marker against the gold panel at the same height. A 22.5° rotation of the wheel assembly changes both bolt patterns while leaving the body fixed. The last check compares braking with a neighbouring instance and checks for unintended changes at the front.

The small strip above the rear window now lights with the two main brake lamps. When indicating, the outer lens on that side remains amber. The engine hatch has inset slats, hinges and a handle. Reflectors and round parking sensors sit in the bumper. These fine details represent the vehicle type. The model uses the same plate, signs and overall dimensions as before.
