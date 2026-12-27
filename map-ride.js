// Source and standalone builds derive the map from the same local data as 3D.
import * as world from './world.js';
import {mapPlaces} from './navigation.js';
import {mapFootprints,layout} from './ride-charts.js';
import {startMap} from './map-screen.js';
import {fetchAsset} from './loading.js';

let data;
try{data=await fetchAsset('./data/world.json',r=>r.json(),45000)}
catch(error){throw Object.assign(error,{rideStage:'map'})}
world.setData(data);
world.prepRoads();
const pins=mapPlaces(world.D,world.roads);
startMap({...world,layout,footprints:mapFootprints(world)},pins);
