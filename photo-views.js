// Direct cuts between the supplied reference viewpoints. These view names
// describe the subjects, avoiding a street attribution for unlocated photos.
import {lakeLook} from './lake-view.js';
import {parkLook} from './park-walk.js';
import {hedgeLook} from './hedge-walk.js';
import {laundryLook} from './laundry-view.js';

export const photoNames={
  '#lakeview':['Lake and towers','湖畔 · 倚湖湾'],
  '#hedgewalk':['Hedge walk','绿篱小径'],
  '#laundry':['Laundry balconies','晾衣阳台'],
  '#tortoise':['Qianse · Tortoise and rabbit','千色园 · 龟兔乐园'],
  '#brickwalk':['Qianse · Brick path','千色园 · 林荫砖径']
};
export const photoLook=(hash,ground)=>lakeLook(hash,ground)||hedgeLook(hash,ground)||
  laundryLook(hash,ground)||parkLook(hash,ground);

export function cloudCover(hash){
  if(hash==='#lakeview'||hash==='#hedgewalk')return 1;
  if(hash==='#tortoise'||hash==='#brickwalk')return .55;
  return 0;
}
