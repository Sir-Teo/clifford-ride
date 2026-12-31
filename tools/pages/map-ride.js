// The Pages fallback needs neither Three.js nor the 3D building generators.
import {startMap} from '../../map-screen.js';
import {fetchAsset} from '../../loading.js';
import {restoreMap} from '../../map-snapshot.js';
import {unpackMap} from './map-unpack.js';

let data;
try{data=await fetchAsset(new URL('./map.json'+new URL(import.meta.url).search,import.meta.url).href,async r=>unpackMap(await r.json()),45000)}
catch(error){throw Object.assign(error,{rideStage:'map'})}
startMap(restoreMap(data),data.pins);
