// Bake pedestrian centrelines only. The water, paving and collision
// surfaces stay in the street scene. See docs/lake-recreation.md.
import {pierPoint as P,pierAxis,dockRows} from '../../lake-pier.js';
import {plazaPoint as L} from '../../lake-plaza.js';

export function lakeLinks(){
  const paths=[];
  function link(w,inset,p,zh,en,stop){
    paths.push({c:8,foot:true,shore:true,w,inset,stop,title:zh?[zh,en]:undefined,
      p:p.map(pair=>pair.map(v=>Math.round(v*100)/100))});
  }
  link(2.12,4.8,[[413.55,370.29],[413.55,377.8],[414.56,391],[409,392.7],[397,395],[385.65,395.5],[387.8,402.7],[389.1,407],[393.9,412.7]],
    '北岸观景台','North overlook',.86);
  link(1.5,.75,[[385.65,395.5],[375,395.5],[365,395.6],[359.7,395.05],[355,397.4],[351.85,398.6],[348.96,398.65],[348.96,394.7],[353.4,390.5]],
    '北岸凉亭','North shore shelter',.94);
  link(1.42,0.5,[[348.96,398.65],[344,398.67],[337,396.87],[328,395.79],[320,395.12],[313,394.19],[304,393.39],[295,393.1],[290,394.1],[285,396.23],[281,398.22],[278.86,398.3]],
    '北岸步道','North shore walk');
  link(1.26,0.2,Array.from({length:25},(_,i)=>[268.5+10.36*Math.cos(i*Math.PI/12),398.3+10.36*Math.sin(i*Math.PI/12)]),
    '北岸水池','North shore pool');
  link(1.5,6.8,[[272.93,369.98],[272.92,376.66],[272.43,380.6],[272.21,384.1],[272.06,387.2],[271.94,388.55]],
    '水池入口','Pool entrance');
  link(1.42,1,[[261.17,405.63],[258.5,409.9],[257.45,413],[257.19,416],[257.93,420.5],[259.46,425.1],[259.91,430.2],[259.94,433.2],[260.61,437.1],[260.89,439.85],[260.71,442.04]],
    '林间小径','Grove path');
  link(1.5,6.6,[[545.8,814.67],[548.38,831],[551.79,853.15],[554.18,859.13]],
    '南岸长廊','South shore gallery');

  link(3.6,5,[[237.66,826],[242.17,826],[245.1,825.85],[251,824.9],[261,822.7],[273,823],[282.8,817],[283.79,817.64]],
    '西南入口','Southwest entrance');
  link(3,5,[[279.2,870.13],[279.2,865.58],[279.2,860],[279.2,849.7]],'南岸岔口','South shore fork');

  // Keep both sides of the net accessible from the pavilion.
  link(1.5,1,[[329.71,835.55],[346.1,835.55],[346.1,842.4],[365,842.4],[371.1,841.5],[384,841.5]],
    '沙滩排球场','Sand volleyball');
  link(1.5,1,[[346.1,835.55],[346.1,828.5],[365,828.5],[365,842.4]]);
  link(2,5.5,[[501.3,870],[501.3,862],[501.3,846]],'南岸小广场','South forecourt');

  // Two aisles flank the pool. Only the wide floating docks take walkers.
  const [a,b]=dockRows;
  link(1.5,4,[L(43,0),L(30,0),L(30,-3.5),L(8.5,-3.5),L(8.5,0)],'池畔步道','Poolside walk');
  link(1.5,.5,[L(30,0),L(30,3.5),L(8.5,3.5),L(8.5,0)]);
  link(1.5,.5,[L(8.5,0),P(a,pierAxis),P(b,pierAxis),P(39.65,pierAxis)],'栈桥步道','Boat jetty');
  link(.8,.5,[P(a,17.1),P(a,-23.2)],'游船泊位','Boat slips',.75);
  link(.8,.5,[P(b,17.1),P(b,-17.3)]);
  link(.8,.5,[P(13.3,-23.2),P(21.8,-23.2)]);
  return paths;
}
