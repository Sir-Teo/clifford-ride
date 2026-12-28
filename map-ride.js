// The source and offline map have the same small dependency graph as Pages.
import {startMap} from './map-screen.js';
import {fetchAsset} from './loading.js';
import {restoreMap} from './map-snapshot.js';

let data;
try{data=await fetchAsset('./data/map.json',r=>r.json(),45000)}
catch(error){throw Object.assign(error,{rideStage:'map'})}
startMap(restoreMap(data),data.pins);
