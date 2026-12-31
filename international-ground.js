// Only the four ground-floor Open Day aisles connect directly to the street map.
// Room order and dimensions are gameplay estimates. See docs/school-open-day.md.
import {frontZ,campusPose,entranceX} from './international-axis.js';
export const hallEnd=[-14.55,27.83],classX=343.15,width=9.6,depth=9.75,doorZ=1.46;
export const lessons=[
  {id:'light',z:frontZ-24.32,no:104,grade:'4A',en:'Light',zh:'光与色彩'},
  {id:'senses',z:frontZ-14.05,no:105,grade:'1',en:'Five senses',zh:'五感科学'},
  {id:'boats',z:frontZ+10.27,depth:9.3,no:106,grade:'2',en:'Boat challenge',zh:'造船挑战'},
  {id:'geometry',z:frontZ+19.94,depth:9.3,no:108,grade:'5B',en:'Geometry & model cars',zh:'几何与模型车'}
];
const frontViews=new Set([104,105,108,407,503]);
export const lessonStart=(d,storey)=>campusPose({
  // Stand far enough into the central aisle for a full chase camera.
  // Face the teaching wall for the lessons led from the front.
  id:String(d.no),en:d.en,zh:d.zh,storey,x:classX+width/2,
  z:d.z+(frontViews.has(d.no)?4.85:1.84),
  h:frontViews.has(d.no)?0:Math.PI
});

export const groundRooms=lessons.map(r=>{
  const door=entranceX+(r.z-frontZ),left=door-doorZ,start=lessonStart(r,0);
  return {...start,door,left,right:left+(r.depth??depth),start:'#showcase/'+start.id,
    en:r.no+' · '+r.en,zh:r.no+' · '+r.zh};
});
