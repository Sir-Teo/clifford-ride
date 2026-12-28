// The raised west verge sits behind the silver, black and red cars.
// The east half of 福怡路 gets the approach stripes and the street table.
import {streetArrow} from './fuyi-wayfinding.js';
import {kornvillePanel} from './kangyi-stone.js';
import {border} from './huoli-greens.js';

export function thirdStreet(W){
  streetArrow(W,-500.08,646.63,3,'康怡','KANGYI');

  medianLamp(W,-483.4,633.37);
  // Continue from the last pier by the private I/J gate. The next
  // lane is farther south. Keep the opening behind the red car free.
  for(let i=1;i<=8;i++)kornvillePanel(W,-502.74,610.91+i*4,0,4);
  border(W,[[-502.01,610.96],[-502.01,642.87]],.86,.378);
}

export function medianLamp({V,beam,box,cyl,solid,ground},x,z){
  // The two tiers of thin bars and box fastened to the median pole
  // appear in both directions. One feeder enclosure faces the exit.
  const y=ground(x,z)+.148;
  cyl('metal',x,y,z,.137,.53,'#9e9c89',9);
  cyl('metal',x,y+.48,z,.073,7.39,'#bcbbb0',10);
  const p=(d,h)=>V(x+d,y+h,z);
  for(const s of [-1,1]){
    beam('metal',p(0,7.48),p(s*2.58,8.14),.081,.07,'#cecdbf');
    beam('metal',p(0,6.81),p(s*1.38,7.84),.052,.048,'#999f98');
    box('metal',x+2.56*s,y+8.069,z,.612,.14,.311,'#555b57');
    box('white',x+2.56*s,y+8.052,z,.462,.025,.279,'#f0eee4');
    for(const h of [3.17,3.54])box('metal',x+s*.063,y+h,z,.043,.072,.234,'#68675e');
  }
  box('white',x,y+3.02,z+.209,.414,.633,.283,'#c6c7be');
  box('metal',x,y+3.598,z+.209,.433,.079,.297,'#aaaa9f');
  box('metal',x+.141,y+3.24,z+.358,.037,.12,.018,'#45443c');
  solid(x,z,.296,.296);
}
