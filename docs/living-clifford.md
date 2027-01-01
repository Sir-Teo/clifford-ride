# Living Clifford

The estate can run on Guangzhou time. Traffic, buses, parked cars, people, sound and the sun follow the hour, the weekday and the month. The numbers are in [`data/life-week.js`](../data/life-week.js).

Observation is of the place only: counts, shares, timetables, species and weather. No person, number plate or home is identified or copied. The residents and their days are invented. Photographs used for counting are not in the repository.

## How it works

| File | Job |
|---|---|
| `living-clock.js` | Guangzhou time (UTC+8), sunrise, sunset and the sun's position, choice of light |
| `living-plan.js` | Levels for one moment: traffic, riders, walkers, parking, places, buses, clothes, sound, flowers |
| `living-places.js` | Timed groups and the daily rounds of the thirteen invented residents |
| `living-weather.js` | Optional live weather and the usual weather of the month |
| `living-sound.js` | Cicadas by day and frogs by the water at night, both synthesised |
| `bus-stops.js` | Buses pull up at the kerbside shelters for 11 seconds |
| `living.js` | Evaluates the plan every 3 seconds and steers the existing crowd, traffic, parked cars and sky |

The pools do not grow. A quiet hour uses part of the crowd and the traffic. Surplus people and cars leave when they are out of view, and parked cars come and go at least 140 m away. Covered, modelled and roof-deck cars stay.

**Time of day** in the pause menu has a fourth choice, Now in Guangzhou. A first plain visit starts there. Links, photo views and the three fixed lights keep their full parking and traffic. `?time=now`, `?time=morning`, `?time=sunset` and `?time=night` set it from the address. Under a fixed light the timed groups use 07:42, 17:24 or 20:00.

The sun follows its real path by day. It is relit after every 5° and never drops below 14° by day or 8° at sunset, because shadows get too long for the shadow map. The moonlight is fixed.

## Live weather

The switch is off until the visitor turns it on. The game then asks [Open-Meteo](https://open-meteo.com/) for the weather at 22.97 N, 113.33 E, at most once in 15 minutes. That fixed point is the whole request. It carries no cookie or referrer. As with any web request the service sees the visitor's IP address. Its terms say that logs are kept for up to 90 days.

The free service is for non-commercial use, up to 10,000 calls a day, and its data is CC BY 4.0. The menu credits it beside the reading. After a refusal (HTTP 429) the game waits an hour. Without a reading from the last three hours it shows the usual weather for the month and says so.

## Observed

| What | Value | Source, date, sample |
|---|---|---|
| Traffic and people in the street | 9.4 cars, 1.0 motorbikes, 4.0 people, 0.3 buses in a panorama | Baidu street view, 139 panoramas inside the estate, November 2019 to December 2022, 08:00 to 17:00, counted by a detector (YOLOX-S) |
| The same in 2017 | 17.4 cars, 1.1 motorbikes, 2.2 people | 130 panoramas |
| People by hour, 2019 to 2022 | 3.5 at 08, 2.8 at 13, 5.5 at 16 | 17, 27 and 24 panoramas |
| Moving share of cars | about 20 % | 10 panoramas by eye |
| Car colours | white 36 %, black 20 %, silver 10 %, grey 10 %, red 10 %, gold 7 %, blue 5 % | 59 near cars by eye, 2019 to 2022. The larger shares are good to about 6 points |
| Car bodies | saloon 54 %, SUV 36 %, people carrier or van 7 %, hatchback 3 % | same cars |
| Green plates | about 12 % | about 40 near cars with a visible plate colour, same years |
| New-energy share of vehicles | 33.6 %, 1.516 m of 4.516 m | Guangzhou transport report for 2025, [PDF](https://www.gz.gov.cn/attachment/8/8031/8031721/10843055.pdf), 29 May 2026 |
| Electric bikes | 6.512 m registered in Guangzhou, over 1 m in Panyu | same |
| Metro use, rest day to workday | 8.41 m to 9.74 m, 0.86 | same |
| Shuttle buses | most lines 06:00 to 00:40, every 10 minutes | [timetable posted in 2006](https://blog.sina.com.cn/s/blog_4ba48afd010007tx.html) |
| Shuttle lines today | A, C, 1, 2, 3, 5, 6 from 交通中心 | [Buspedia](https://buspedia.top/line/t3ikjj). No newer timetable was found |
| City buses at 祈福新邨总站 | 288 and 番1, 番1 every 9 to 20 minutes | public wikis, 2026 |
| Line 22 at 市广路站 | 06:04 to 23:24, peak headway 4 min 50 s | Chinese Wikipedia and Guangming Online, December 2025 |
| School day | 08:20 or 08:30 to 16:10 | public school listings. No bell table or uniform rule was found |
| Population | 150,000 to 160,000 permanent residents | [Yangcheng Evening News](https://ycpai.ycwb.com), 29 September 2021, from the seventh census |
| Ages in Panyu | under 18 26 %, 18 to 60 59 %, over 60 14 % | Guangzhou Yearbook 2024, table 2-10, 2,433,876 registered residents |
| Climate | monthly low, high, rain and rain days | WMO normals for Guangzhou, 1961 to 1990 |
| Cloud | 50 % in October to 81 % in June | NASA POWER climatology at the estate |
| Frogs | 1,329 timed records within 60 km, most between 19:00 and 22:00 | iNaturalist, read January 2027 |
| Cicadas | 380 records within 60 km, May the busiest month | same |
| Birds | 984 timed records, residents include 红耳鹎, 鹊鸲, 白鹡鸰 and 夜鹭 | same |
| Flowering | 紫荆 656 records, 木棉 54, 凤凰木 67, 鸡蛋花 77, 大花紫薇 36, 簕杜鹃 241 | iNaturalist plants marked in flower within 150 km |

## Derived

- Flower months are divided by all plants recorded in flower that month. November holds a recording event and would dominate otherwise. Only 紫荆 drives the picture today, because it is the one flowering street tree in the game. The other species are data for later trees.
- Bird levels join the monthly records with a dawn peak. The time of a record says more about birdwatchers than birds, so the dawn peak itself is assumed.
- Sunrise and sunset come from NOAA's formula. The tests compare three dates with published tables.
- The number of shuttles near the player follows from line count, headway and 18 km/h. It comes to two at most.
- Weekend traffic is lower in the morning peak and about 0.86 of a workday over the day, the metro ratio.

## Assumed

- The hourly curves of traffic, riders, walkers and parking. No public hourly count exists for the estate. The two traffic peaks are placed in the city's workday [restriction hours](https://www.gz.gov.cn/zwfw/zxfw/jtfw/content/post_9681989.html) for cars from elsewhere, 07:30 to 09:00 and 17:00 to 19:00 since July 2024. The panoramas cover only 08:00 to 18:00.
- The hours of market, morning exercise, square dancing, playground, pool and lake walks. Estate guides mention dancing and walks by the lake, without hours.
- Rain lasts about four hours on a wet day and falls mostly in the afternoon from May to September.
- Crickets, the wait at each stop, city bus hours and the off-peak metro.
- Clothing by temperature: jackets below 19 °C, shorts above 24 °C. The plan offers these as levels for the crowd.

## Cost

Same cameras before and after in the compact version, at the lake plaza, the school gate, 福怡路, 缤纷汇 and the terminal. "After" is Guangzhou time on a Tuesday in November. Before means the fixed light without the timed groups.

| Time | Triangles | Draw calls |
|---|---|---|
| 07:50 | +0.3 % to +14 %, at most 92,000 | -5 to +28 |
| 20:00 | -2 % to +7 %, at most 36,000 | -4 to +1 |

Textures do not change. The morning rise comes from the low sun, which makes more objects cast into view, and from the timed groups. After this measurement the live crowd was cut by 15 % in return. At noon there are fewer walkers, cars and parked cars than under the fixed morning light. The new modules add about 31 KB before compression and no media.

## The residents

Each resident has a short round for weekdays and, for most, another for the weekend. Between places they are at home, at work or in the city and are not drawn. The one being played is left out. Each keeps the figure of their card in the full version. The People page says where each one is now. Rain sends home everyone who has no need to be out.

## Gaps

- No hourly traffic index, recent shuttle timetable, uniform or pool opening hours could be found on open pages. Pages behind a login or captcha were left alone.
- Tencent street view was not sampled.
- In a check of 63 detections by eye, 3 were not cars. Distant people and cars are missed.
- There is no night or rain in the panoramas, and nothing after December 2022.
