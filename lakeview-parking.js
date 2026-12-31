// On 湖景路 the kerbside rows pause at each speed table. Keep the
// western turns clear where the side streets run into the through road.
import {paintRect} from './road-markings.js';
const runs=[
  [1,111.8,3],[1,143.4,9],[1,211.7,9],[1,283.7,6],[1,349.1,12],
  [1,449.1,4],[1,536.3,5],[1,581.5,8],[1,649.8,8],[1,716.2,8],[1,777.3,9],
  [-1,155.2,3],[-1,187.4,3],[-1,221.2,3],[-1,252.7,3],[-1,284.1,3],
  [-1,352.6,3],[-1,386.6,3],[-1,419.4,2],[-1,453.6,3],[-1,488.3,2],
  [-1,520.2,3],[-1,555.6,2],[-1,588.6,3],[-1,621.2,3],[-1,653.6,3],
  [-1,687.2,2],[-1,720.2,3],[-1,755.2,3],[-1,787.5,3],[-1,821.1,3]
];
const pitch=6.18;
// The 2017 views show parking on both sides. Leave the west bays
// unoccupied so two vehicles can pass within the 7.6 m carriageway.
export function lakeviewCar(z,parkModel,c){
  const x=117.3+(z-849.3)*1.9/760.1+2.915;
  return {x,z,k:4,s:Math.PI+.0025,parkModel,c};
}

export function lakeviewParking(r,{buf,lin},surface){
  const paint=buf('plain',115,460),col=lin('#e2ddd3').map(v=>v*32768);
  for(const [side,start,n] of runs)for(let i=0;i<=n;i++){
    const z=start+(i-.5)*pitch;
    const d=r.L[1]+(849.3-z)*Math.hypot(1,1.9/760.1),j=paint.nv;
    paintRect(paint,surface,d-.044,d+.044,side<0?-3.79:2.21,side<0?-2.21:3.79);
    for(let k=j;k<paint.nv;k++)paint.C.set(col,k*4);
  }
}

export function lakeviewRow(){
  const cars=[],colour=[[.83,.84,.8],[.021,.032,.053],[.37,.39,.405],[.45,.031,.037],
    [.896,.9,.877],[.036,.045,.054],[.683,.672,.642],[.796,.778,.715]];
  for(const [side,start,n] of runs)if(side>0)for(let i=0;i<n;i++){
    const z=start+i*pitch,j=Math.floor(z*5);
    if(n>3&&(j%5===2||j%9===7))continue;
    cars.push(lakeviewCar(z,[0,1,4,6,3,5,0][j%7],colour[j%colour.length]));
  }
  return cars;
}

// Keep the original instance slots outside this strip. The little
// motorbikes face the wall, leaving a passage past the guard window.
export function lakeviewAccess(items){
  let w=0;
  for(let i=0;i<items.length;i++){
    let item=items[i];
    const {x,z,k}=item;
    // The alternating lamp row places this lamp opposite its 2017 position.
    if(k===3&&x===111.2&&z===150.5)item={...item,x:120.04,z:154.02,s:-Math.PI};
    if(k!==3&&(x>120.8&&x<135&&z>=109&&z<159||
      x>107.45&&x<112&&z>=117&&z<=141.4||
      x>122&&x<125.5&&z>=848&&z<852))continue;
    items[w++]=item;
  }
  items.length=w;
  for(let i=0;i<13;i++){
    const x=110.27+.124*Math.sin(i*4),z=121.89+1.42*i;
    items.push({x,z,k:5,s:-1.28+.2*Math.sin(i*7),c:[[.039,.042,.048],[.31,.02,.025],[.052,.078,.106]][i%3]});
  }
  for(const z of [134.54,135.63,136.72])items.push({x:120.46,z,k:5,s:1.28+.16*Math.cos(z),c:[.035,.057,.104]});
  for(const z of [124.87,131.41,140.16])items.push({x:108.42,z,k:0,s:.94,azimuth:z,crown:1,stretch:1.08});
  for(let i=0;i<12;i++){
    const z=164.5+9.73*i;
    items.push({x:130.69+.32*Math.sin(i*7),z,k:1,s:.77+.11*Math.cos(i*3),azimuth:z,
      lift:3.52,stretch:1.14,c:[.73,.85,.59]});
  }
  items.push(...lakeviewRow());
}
