// West of the school access road, inside the bend of 晋福路.
import {yardEntrance} from './west-yard-drive.js';
import {frontRow,rowClear,rowApron,makeFrontRow} from './west-front-row.js';
import {westFronts,makeWestFronts,makeFrontageGround,frontageItems,frontLift,frontTrees,westDecks} from './west-fronts.js';
import {westWorksPlan,makeWestWorks,westWorksPaved,westWorksMap} from './west-works.js';
import {westYardPlan,makeWestYard,westYardPaved,westYardLift,westYardMap,westYardCars} from './west-yard.js';

const hash=q=>q?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
export function westModel(data){
  if(data.west||hash(data.roads?.[243]?.[5])!==-239541426||
    hash(data.roads?.[20]?.[5])!==-424115899||hash(data.roads?.[474]?.[5])!==-959827168)return data;
  const works=westWorksPlan(data),yard=westYardPlan(data);
  if(!works||!yard)return data;
  const old=[...works.old,...yard.old],plan=[...works.plan,...yard.plan,...westFronts,frontRow];
  return {...data,west:{works,yard,old,plan}};
}
export function westBlocked({x,z}){
  return rowClear(x,z)||westWorksPaved(x,z)||westYardPaved(x,z)||
    (x>=-843&&x<=-805.8&&z>=-112&&z<=75.5)||(x>=-861&&x<=-843&&z>=-87&&z<=-70);
}
export function westLift(x,z,ground){
  if(rowApron(x,z))return .115;
  if(x> -805||x< -1005||z>76||z< -114)return 0;
  return westWorksPaved(x,z)?.075:frontLift(x,z,ground)||westYardLift(x,z,ground);
}
export const westMap={trees:frontTrees,circles:westWorksMap.circles,
  decks:[...westDecks,...westWorksMap.decks,...westYardMap.decks]};
export function makeWest(W){
  makeWestWorks(W);
  makeWestYard(W);
  yardEntrance(W);
  makeWestFronts(W);
  makeFrontageGround(W);
  makeFrontRow(W);
  const palms=[-958,-955.7,-947.4,-944.2].map((x,i)=>({x,z:-65.37,k:1,s:.41+i%2*.067,azimuth:i*2.37}));
  return [...frontageItems(),...westYardCars(),...palms];
}
