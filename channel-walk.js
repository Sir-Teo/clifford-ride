// 海晴居. Both drives share their concrete edge with people walking
// past perpendicular parking. On 458 use the pavement round the fountain.
import {pavementProfile} from './pavement-profile.js';
const edge={offset:3.42,mix:1,turn:.04};
const fountain=pavementProfile([[183.8,3.42],[190.8,5.04]],.04);
export function channelWalk(i,d,side){
  return i===458&&side>0?fountain(d):edge;
}
