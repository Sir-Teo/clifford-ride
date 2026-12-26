# Clifford Hospital · 一号楼 north entrance and east wall

The [hospital's 2024 visitor guide](https://www.clifford-hospital.org/news/index_13197.html)
and [site diagram](https://www.clifford-hospital.org/vancheerfile/Images/2024/7/20240729114128103.jpg)
place No. 1 west of No. 2, with its curved public entrance facing north.
The [2017 environmental filing, printed page 3](https://gdee.gd.gov.cn/attachment/0/359/359231/2953868.pdf#page=8)
describes a 19-storey, 78 m tower and four-storey, 20 m wings.
The renderer uses the existing campus signatures and elevation profiles for
records 920 and 921. It keeps both footprint rings, terrain and mapped drive.
Changes are confined to the north and east elevations.

## Photographic interpretation

* The [two-tower view](https://www.clifford-hospital.org/vancheerfile/images/2022/7/2022070100089599.jpg)
  shows cream walls, a high blue-green segmental fanlight between capped
  piers, repeated arched openings, dark ward windows and a stepped roofline.
  The render follows the chords of the podium, then the shallower curve of
  the tower. A raised centre and red coping frame the bilingual name.
* The [wide exterior](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220628235722242.jpg)
  shows smaller square punched windows at the ends. Its apparent retouching
  limits its usefulness for measuring individual openings.
* The [night approach to No. 2](https://www.clifford-hospital.org/vancheerfile/images/2022/6/20220629230512112.jpg)
  shows the turquoise emblem and vertical illuminated characters on the
  older tower on the right. The arched return below is modelled along the
  long east wall of No. 1. The exact bay count and corridor connections
  are uncertain. This addition leaves the space between the buildings open.

The canopy span, lighting, glazing divisions, stone courses, door leaves,
logo artwork and sign sizes are visual estimates. In particular the
driveway passes about 0.3–0.4 m from the curved wall. The entrance uses a
shallow threshold and a canopy across the drive with two supports on the
garden side. The prominent steps photographed at No. 2 are specific to
that entrance. No trees or parked vehicles from the current export fall
inside the No. 1 canopy clearance mask.

## Checks

Run `node --test tests/hospital-west.test.mjs` to check fixture placement,
road clearance, lighting seeds, orientation of the public lettering and the
fallback for missing campus records. A north view from (−378, 18, −767)
faces the entrance at (−377.7, 24, −746). An oblique view from
(−277, 17, −752) toward (−326, 41, −730) shows the east return and tower sign.
