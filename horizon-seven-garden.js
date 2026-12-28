// The two low beds on either side of the south garage. The clipped
// yellow-green border and red fitting are beside the stone colonnade.
import {cuiyiHydrant} from './cuiyi-east.js';
import {exitPlan} from './horizon-south-drive.js';
import {sevenFace,sevenDetail} from './horizon-seven.js';
const lime=[.672,.85,.224],leaf=[.247,.415,.107],green=[.207,.381,.176];

export function sevenGarden(W,items){
  const {ground,cyl,box,solid,buf}=W,row=W.D.buildings[1152];
  if(row?.[3]!=='7座'||row[1]!==17)return;
  const p=W.pts(row[4]);
  if(!sevenFace(p,7))return;
  sevenDetail(W,p);
  const shrub=([x,z],s,c)=>items.push({x,z,s,c,k:2,azimuth:x+z});
  // Between the garden path at 7 and the white retaining wall.
  const [x,z]=[1384.82,431.26],y=ground(x,z),red='#ae3830';
  solid(x,z,.147,.147);
  cyl('metal',x,y-.037,z,.059,1.086,red,8);
  cyl('metal',x,y+.923,z,.084,.109,'#872922',8);
  box('metal',x,y+.971,z,.331,.077,.071,red,.334);
  for(let i=0;i<9;i++)shrub([1385.41+.521*i,436.59+.176*i],.762,lime);
  for(let i=0;i<7;i++)shrub([1386.167+.289*i,434.731-.771*i],.77,leaf);
  for(let i=0;i<8;i++)shrub([1387.03+.772*i,426.46+.261*i],.661,green);
  items.push({x:1389.15,z:429.15,k:1,s:.399},{x:1389.82,z:428.37,k:1,s:.314});

  const {p:at}=exitPlan;
  for(let j=0;j<17;j++)shrub(at(-4.826-.084*Math.cos(j),2.174+.716*j),.895,green);
  for(let j=0;j<12;j++)shrub(at(-6.271-.237*Math.sin(j),4.502+.771*j),.808,j<5?leaf:lime);
  // Short whorls of broad leaves below the taller tree canopy.
  const bed=buf('plain',1404,435);
  for(const [x,z,s] of [[1403.96,436.58,.88],[1402.56,438.82,.71],[1405.23,435.08,1.32],
    [1405.816,433.78,1.09],[1407.91,431.78,.925],[1389.562,434.61,.91],[1385.52,432.34,.74]]){
    const Y=ground(x,z);
    for(let i=0;i<11;i++){
      const a=i*2.4+x,dx=Math.cos(a)*s,dz=Math.sin(a)*s;
      const pt=(u,v,h)=>[x+u*dx-v*dz,Y+h*s,z+u*dz+v*dx];
      const h=.367+.048*i;
      const root=pt(0,0,-.046),tip=pt(.709,0,h*.83);
      for(const side of [-1,1]){
        const q=[root,pt(.265,side*.116,h*.723),pt(.558,side*.091,h*.937),tip];
        const n=-side*.426;
        bed.quad(...(side===1?q:q.reverse()),[-n*dz/s,.905,n*dx/s],
          [[0,0],[1,0],[1,1],[0,1]],side<0?[.109,.196,.057]:[.055,.149,.029]);
      }
    }
  }
  cuiyiHydrant(W,1408.54,430.79);
}
