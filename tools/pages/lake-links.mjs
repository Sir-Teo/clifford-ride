// Bake pedestrian centrelines only. The water, paving and collision
// surfaces stay in the street scene. See docs/lake-recreation.md.
import {northLinks} from '../../lake-north-links.js';
import {southLinks} from '../../lake-south-links.js';
import {dockLinks} from '../../lake-dock-links.js';

export function lakeLinks(){
  const paths=[];
  function link(w,inset,p,zh,en,stop){
    paths.push({c:8,foot:true,shore:true,w,inset,stop,title:zh?[zh,en]:undefined,
      p:p.map(pair=>pair.map(v=>Math.round(v*100)/100))});
  }
  northLinks(link);
  southLinks(link);
  dockLinks(link);
  return paths;
}
