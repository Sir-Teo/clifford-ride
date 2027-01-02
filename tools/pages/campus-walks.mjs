import {gateStreet} from '../../dorm-plan.js';
import {groundRooms} from '../../international-ground.js';
// School walk centre lines in estate metres. Reuse named outdoor landings
// and the passages exercised by tests/campus-walk.cjs.
import {rideStart} from '../../ride-starts.js';
import {streetStops} from '../../campus-street.js';
import {campusStops} from '../../campus-grounds.js';

export function campusWalks(){
  const lines=[];
  function link(campus,...points){
    const p=points.map(point=>{
      if(typeof point!=='string')return point;
      const {x,z}=campusStops.find(s=>s.id===point);
      return [x,z];
    });
    const path={campus,p,w:.8,c:8,foot:true,inset:.14};
    lines.push(path);
    return path;
  }
  const street=id=>{
    const {x,z}=streetStops.find(s=>s.id===id);
    return [x,z];
  };
  const eastZebra=[246,-298.8];
  // 学院路, the pedestrian gate and the tiled approach to 小广场.
  link('wicket',street('gatecrossing'),eastZebra,[247.1,-298.8],[247.1,-303.23],'wicket',[258.13,-303.23],[258.13,-307.75]);
  link('gatefive',[239.8,-307.75],'gatefive',[258.13,-307.75],[281,-307.75]);
  // Keep the western shot on the flared paving and pass behind the pots.
  link('graduation',[281,-307.75],[293.25,-307.75],'graduation',[304.5,-303]);
  link('square',[293.25,-307.75],[304.5,-307.75],'square','international');
  link('ascent',[304.5,-307.75],[304.5,-303],'ascent',[306.8,-295],[306.8,-285.25]);
  link('high',[304.5,-307.75],[306.8,-307.75],'high');
  link('high',[306.8,-307.75],[306.8,-295]);
  link('international','international',[304.5,-319.2],[304.5,-323],[304.5,-326.5]);
  link('international',[293.25,-307.75],[293.25,-319.2],[293.25,-323],[304.5,-323],
    [318.48,-323],[334,-323],[334,-319.2],[334,-307.75],[334,-291]);
  link('international',[306.8,-307.75],[318.48,-307.75],[334,-307.75]);
  // Enter the ground-floor gallery, turn into the classroom aisles or
  // descend the short stair to the east court. Leave the lightwell clear.
  const hall=-329.26;
  link('international',[304.5,-326.5],[304.5,hall]);
  const doors=groundRooms.map(r=>[r.door,hall]);
  link('international',doors[0],doors[1],[304.5,hall],doors[2],doors[3],[333.43,hall],
    [333.43,-339.35],[336.96,-339.35]);
  for(const r of groundRooms)link(r.id,[r.door,hall],[r.door,r.z],[r.x,r.z]);
  // Two narrow passages around the display, both tested 20 cm off axis.
  // Stop at the waiting line on the east side of the lift triggers.
  const well=(...p)=>{link('well',...p).w=.4};
  const aisle=-342.67;
  well([304.5,hall],[304.5,-331.68],[304.5,-331.75]);
  well([301.5,-331.75],[304.5,-331.75],[307.5,-331.75]);
  for(const x of [301.5,307.5])well([x,-331.75],[x,-338.7],[x,aisle]);
  well([301.5,-338.7],[304.5,-338.7],[307.5,-338.7]);
  well([304.5,-338.7],[304.5,aisle]);
  well([290.3,-342.21],[290.3,aisle],[290.3,-343.79]);
  well([290.3,aisle],[292.92,aisle],[301.5,aisle],[304.5,aisle],[307.5,aisle],[315.84,aisle],[318.85,aisle]);
  well([292.92,aisle],[292.92,-349.12]);
  well([315.84,aisle],[315.84,-348.85],[318.85,-348.85],[318.85,aisle]);
  link('sports',[254.67,-307.75],[254.67,-373.95],'sports');
  link('coaches',[265,-307.75],[265,-282],'coaches',[262,-276],[262,-225.1]);
  link('west',[262,-225.1],'west',[265,-209.4],[265,-179.15],[270.3,-174.9],[275.4,-169.6]);
  link('arcade',[275.4,-307.75],[275.4,-154.4],[275.4,-152.95],[274.17,-122.21],'arcade');
  link('northgate',[239.8,-179.65],'northgate',[265,-179.15]);
  link('southgate',[239.8,-129.7],'southgate',[274.47,-129.7]);

  // Gate 1, the two teaching wings and the forecourt.
  const gateCorner=[245.9,-154.39];
  link('portico',[240,-154.4],gateCorner,'portico',[252.06,-154.39]);
  link('gate',[252.06,-154.39],[259.35,-153.9],'gate',[264.36,-154.46],[268.08,-154.48],[275.4,-152.95],[277.75,-152.45]);
  link('courtyard',[277.75,-152.45],'courtyard',[307.65,-152.45]);
  link('lower',[307.65,-152.45],'lower',[307.65,-114]);
  link('upperfront',[307.65,-152.45],'upperfront');
  link('lowerfront','upperfront','lowerfront','upper');
  link('upper','upper',[307.65,-201.42]);
  // CA film angles across the lawn, with a return past Administration.
  link('stool','courtyard','stool','lower');
  link('gable','stool','gable','kick');
  link('twinpalms','upperfront','twinpalms','admin');
  link('gable','gable','upperfront');
  link('kick','kick','upper');
  // The model encloses this courtyard. Do not cut through the classroom wall.
  link('upperyard','upperyard',[312.1,-232.6],[312.1,-243.1],[306.28,-243.1],[306.28,-232.6],[300.45,-232.6],[300.45,-243.1],[301,-247.64],[311.55,-247.64],'upperyard');
  link('loweryard',[307.65,-114],[307.65,-91.05],'loweryard');
  link('admin',[307.65,-152.45],'admin',[337.25,-153.28],[340.65,-153.28]);
  link('theatre',[337.25,-153.28],[337.25,-190],[339.2,-190],[339.2,-198.6],'theatre');
  link('pool',[339.2,-198.6],[339.2,-267.45],[373.55,-267.45],[373.55,-208.02],'pool');
  link('poolwing','poolwing',[373.55,-208.02]);
  link('stand',[373.55,-225.5],[385.15,-225.5],[385.15,-247.5],'stand',[373.55,-247.5]);

  // West arcade, dormitories and kindergarten court.
  link('pitches','pitches',[263.5,-90],[274.17,-90]);
  link('skylights','arcade',[274.17,-90],'skylights',[274.17,-53],[274.17,-26.72],[273.29,-23.92],[271.37,-21.12],[269.44,-18.32],[268.56,-15.52],[268.56,-14.56]);
  link('dormpath',[268.56,-14.56],'dormpath',[320.96,-14.56],[320.96,-1.6]);
  link('lightwell',[272.7,-14.56],[272.7,21.53],'lightwell',[291.89,21.53]);
  link('kindergarten',[320.96,-1.6],[352,-1.6],[352,-9.4],[362.45,-9.4],'kindergarten',[362.45,-51.35],[346.5,-51.35],[346.5,-35.1],[362.45,-35.1]);
  link('dorms',[320.96,-1.6],[320.96,21.97],[323.28,21.98],[325,24.89],[325,29.8],[318.25,33.99],[318.25,42.5],'dorms');
  link('eastdorm','dorms','eastdorm');
  link('garden','dorms','garden',[325,55.3],'eastdorm');
  link('gardengate',[325,55.3],'gardengate',[325,71.4]);

  // Courts and ramp to the field above the garage.
  link('sideline',[304.5,-319.2],[336.96,-319.2],[336.96,-339.35],'sideline');
  link('southcourts',[376.8,-339.35],'southcourts');
  link('sports',[254.67,-373.95],[254.67,-400.5],[260.52,-399.03],[337.55,-399.03],[337.55,-396.8],[352.5,-396.8],[352.5,-410],[350.35,-410],[350.35,-426]);
  link('track',[350.35,-426],[262.7,-426],'track');
  link('bleachers','track',[262.7,-491.5],'bleachers');
  link('field','bleachers',[305.5,-491.5],'field');
  link('bend',[284.9,-426],'bend',[329.02,-414.5],[329.02,-426]);
  link('jump',[350.35,-426],'jump');
  // Round the north goal outside its net. Branch off beside the pit
  // to avoid the two boards at the head of the jump runways.
  link('startline',[262.7,-491.5],'startline');
  link('northbend','startline','northbend','skipping');
  link('skipping','field',[295,-538],[295,-550],'skipping');
  link('goal','skipping','goal',[350.75,-534]);
  link('sandpit',[350.75,-534],'sandpit');
  link('jump',[350.75,-534],[350.75,-501],'jump');
  link('midfield',[305.5,-491.5],'midfield','field');
  link('midfield','midfield',[350.75,-501]);
  link('volleyball',[352.5,-410],[367.2,-410],'volleyball');
  link('courts','volleyball',[360.7,-414.4],[360.7,-425],[366,-425],[366,-476.1],[366,-485],'courts');
  link('tents','tents',[366,-476.1]);
  link('tennis','courts',[374,-485],[374,-565.2],'tennis');
  link('garage',[239.8,-425.7],'garage',[250.5,-425.7]);
  // Follow each pavement independently. Bend around Booth 28 and meet
  // the existing Gate 5 zebra on both sides of the carriageway.
  // The northern and garden zebras follow road 192 at stations 10.5
  // and 468.5. Both paths stop short of the fenced villa service lane.
  const west=[232.93,-121.82],east=[245.9,-121.79];
  const zebra=link('xueyuan',west,east);
  zebra.stop=.02;
  zebra.title=['花园斑马线','Garden zebra crossing'];
  link('xueyuan',street('hongfu'),[234.3,-579.81],[246.83,-579.79],[246.77,-506],
    [246.19,-463],[247,-447],[246.3,-425.7],street('sixteen'));
  link('xueyuan',street('hongfu'),street('outbound'),street('canopy'),street('window'),street('parked'),street('booth28'),
    [234.04,-394.66],[234.04,-393],street('recreation'),street('gatecrossing'),street('facade'),west,
    street('verge'),street('luyinan'),[233.9,98],[233.9,125.5],[232.3,133],[232.3,176],street('palms'),[232.45,297.2],[232.22,329.9],[232.2,349]);
  // At 绿怡南路 cross on the ten painted bars and pass inside the camera post.
  // Behind the oval bed, over the zebra and along the brick strip. South
  // of that the slabs run between the palms and the gable.
  const northKerb=[252.4,82.96];
  link('xueyuan',street('sixteen'),eastZebra,street('schoolwall'),street('rail'),gateCorner,street('notices'),east,
    street('crossing'),street('scooters'),[245.57,0],[245.47,56],
    [247.9,66.2],[249.5,69.5],[251.2,73],[253,77],[253.2,80.3],northKerb,[251.45,95.1],
    [251.45,99.75],[248.2,99.75],[247.05,101.6],[247.05,125.6],[245.3,129.5],street('cuihu'),[245,259.3],street('lakeside'),[244.7,349]);
  // Keep the public side of the closed garden gate separate from the
  // dormitory walk. The pavement runs behind the diagonal parking bays.
  const apron=[325,gateStreet.road];
  // Outside the parked cars, and in to the kerb at the two gates.
  link('luyisouth',northKerb,[256.5,84.05],[320,84.05],apron,[331,84.05],[391,84.05],[398.68,82.96],[406,82.75],[408.4,83.38],[411.3,83.38],[415.8,82.96]);
  const gate=link('luyisouth',apron,[325,gateStreet.end]);
  gate.title=gateStreet.label;
  gate.stop=gateStreet.stop;
  // Follow the Hongfu kerb around the corner kiosk. The upper bridge
  // is entered on foot from the west side of the pier in 3D.
  const {x,z}=rideStart('#hongfubridge'),pier=[x,z];
  const stairs=link('hongfu',pier,[351.4,-582.76],[354.28,-582.76]);
  stairs.title=['天桥南梯','South bridge stairs'];
  stairs.stop=.32;
  const left=[396.55,-589.3],right=[406.1,-589.72];
  link('hongfu',[246.83,-579.79],[246.32,-586.74],[251.9,-586.74],[256,-584.89],
    [267.9,-584.96],[276,-584.86],[302.4,-585.25],[346.5,-587],pier,
    [354.1,-588.28],[363.8,-588.28],left).w=.64;
  // Stay across the eleven white bars, outside the garage barriers.
  const drive=link('hongfu',left,right);
  drive.title=['学校北车道斑马线','North garage crossing'];
  drive.stop=.04;
  link('hongfu',right,[407.1,-589.66],[409.38,-589.66],[409.38,-588.05],[408.49,-586.38]).w=.64;
  return lines;
}
