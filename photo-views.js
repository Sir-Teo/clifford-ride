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

// Northern street photographs. Each observation has a nearby bicycle
// start so exiting a doorway view never lands in glass or on the divider.
export const northViews={
  '#outergate':['Main gate · Arrival','祈福大道 · 正门外','#maingate'],
  '#innergate':['Main gate · Garden side','祈福大道 · 正门内','#maingate'],
  '#exitb':['Shiguanglu · Station steps','市广路站 · B口台阶','#metrob'],
  '#boarding':['Terminal · Front doors','祈福交通中心 · 正门','#terminal'],
  '#trafficbridge':['Terminal · Gallery','祈福交通中心 · 连廊','#terminal'],
  '#southhotel':['Hotel · South doorway','祈福酒店 · 南门','#office'],
  '#leaf':['Group Centre · Fountain','祈福集团中心 · 喷泉','#office'],
  '#officelink':['Yingfu Road · Footbridge','迎福路 · 天桥','#office'],
  '#convention':['Convention centre','祈福会展中心','#office'],
  '#clubnorth':['Club · North windows','祈福水上世界 · 北侧','#office'],
  '#clubwest':['Club · Fountain entrance','祈福水上世界 · 西侧喷泉','#office'],
  '#clubclock':['Club · Clock entrance','祈福水上世界 · 钟楼入口','#club']
};

export function northLook(hash,ground,metroSite){
  // Derive the orbit pivot from the standing eye and viewing angle, so
  // the steeply graded pavement doesn't set the camera's eye height.
  function standing(x,z,y,yaw,p,d,fov,minHorizontalFov){
    const u=x-Math.sin(yaw)*Math.cos(p)*d,v=z-Math.cos(yaw)*Math.cos(p)*d;
    return {x:u,z:v,focus:y-ground(u,v)-Math.sin(p)*d,yaw,p,d,fov,minHorizontalFov};
  }
  switch(hash){
    case '#outergate':return standing(-151.1,-560.9,ground(-151.1,-560.9)+2.26,-2.785,-.139,33,54,84);
    case '#innergate':return standing(-131.6,-502.3,ground(-131.6,-502.3)+2.03,.262,-.133,28,62,87);
    case '#southhotel':return standing(740.2,-903.9,ground(740.2,-903.9)+2.12,.461,-.254,14,64,78);
    case '#clubnorth':return standing(650.4,-905.1,ground(650.4,-905.1)+2.38,-2.575,-.186,22,62,76);
    case '#clubwest':return standing(652,-906,ground(652,-906)+2.42,158.5*Math.PI/180,-5*Math.PI/180,21,52,78);
    case '#exitb':{
      const b=metroSite?.portals.find(p=>p.ref==='B');
      if(!b)return;
      return standing(...b.point(-3.129,8.19),ground(...b.front)+1.54,b.angle-.1927,-.24856,8,65,80);
    }
  }
}
