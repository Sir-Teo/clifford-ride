// Direct cuts between the supplied reference viewpoints. These view names
// describe the subjects, avoiding a street attribution for unlocated photos.
import {lakeLook} from './lake-view.js';
import {parkLook} from './park-walk.js';
import {hedgeLook} from './hedge-walk.js';
import {laundryLook} from './laundry-view.js';

export const gardenNames={
  '#garden':['Balcony · 学院路','阳台 · 学院路'],
  '#terrace':['Balcony · Gate','阳台 · 庭院门'],
  '#no2':['Street · No. 2','十八街 · 2号门前'],
  '#pan18':['18th Street · Panorama','十八街 · 全景转拍'],
  '#street18':['Street · Looking west','十八街 · 向西望'],
  '#canopies':['Street · Verandas','十八街 · 对面露台'],
  '#portico':['Courtyard · Entrance','庭院 · 正门']
};

export const photoNames={
  '#lakeview':['Lake and towers','湖畔 · 倚湖湾'],
  '#hedgewalk':['Hedge walk','绿篱小径'],
  '#laundry':['Laundry balconies','晾衣阳台'],
  '#tortoise':['Qianse · Tortoise and rabbit','千色园 · 龟兔竞赛场'],
  '#brickwalk':['Qianse · Brick path','千色园 · 林荫砖径']
};
export const photoLook=(hash,ground)=>lakeLook(hash,ground)||hedgeLook(hash,ground)||
  laundryLook(hash,ground)||parkLook(hash,ground);

export function cloudCover(hash){
  if(hash==='#lakeview'||hash==='#hedgewalk')return 1;
  if(hash==='#tortoise')return .55;
  if(hash==='#brickwalk')return .37;
  return 0;
}

// Daylight differences between the other five photographs. Dense humid
// air is most apparent between the uphill row of cars and its skyline.
// The walk and the clearing are both under the trees, with more sky
// reaching the paving between the two figures. All distances are metres.
export const photoDaylight={
  '#lakeview':{exposure:.97,saturation:.92,lift:[.006,.007,.008]},
  '#hedgewalk':{exposure:1.035,saturation:.93,lift:[.016,.017,.024],haze:.0055},
  '#laundry':{exposure:1.025,saturation:.91,lift:[.007,.011,.016],haze:.00048},
  '#tortoise':{exposure:1.09,saturation:.96,lift:[.011,.016,.024],haze:.0043},
  '#brickwalk':{exposure:1.21,saturation:.87,lift:[.013,.019,.027],haze:.0042}
};
