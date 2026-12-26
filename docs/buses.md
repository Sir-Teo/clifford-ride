# Clifford and city buses

Both procedural models retain their existing colours, plates and destination text. The [312 sign is historical](shiguanglu.md#bus-312). Neither bus identifies a specific vehicle in service.

[Guangzhou’s passenger rules, article 3](https://jtj.gz.gov.cn/gkmlpt/content/5/5560/post_5560084.html) describe front boarding and rear alighting on ordinary routes, with exceptions for BRT. The game depicts a right-hand kerb layout with the boarding door ahead of the steer axle and the exit between axles. The estate shuttle shares this illustrative layout. The [GZ6102B2EV listing](https://ctwiki.top/index.php?title=GZ6102B2EV) gives a local size comparison of 10.50 × 2.55 × 3.27 m. The existing model is 10.60 × 2.50 × 3.26 m excluding mirrors.

Both models use the same two instanced draws per livery as before. The wheel openings and recessed wheels are geometry. [The tyres and hubs roll](wheels.md) while the arch linings stay fixed. The door leaves, seats, vents and lighting use the existing 2048 × 1024 atlas. The painted doors remain closed. Running lights follow the traffic lighting control, and braking adds a separate red signal per instance.

## Render checks

With the game server on port 8791 and Playwright installed, run the following commands from the project root. Set `RIDE_URL` to use another server. The PNG output path is optional.

```sh
CHROMIUM_PATH=/usr/bin/chromium node tests/buses.cjs /tmp/buses.png
CHROMIUM_PATH=/usr/bin/chromium node tests/brake-lamps.cjs
```

The first check renders the kerb side by day and the driver's side by night, plus both ends in each condition. It samples wheel, tyre, door, body, window and lamp colours. A 22.5° rotation of the wheel assembly changes both bolt patterns while leaving the body fixed. The second compares braking with a neighbouring instance and checks for unintended changes at the front.
