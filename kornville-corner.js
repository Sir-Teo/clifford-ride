// Last A home between the 5号站 board and the side of the exit.
// See docs/kornville-corner.md for the two readings of the pale frame.
import {gardenPoint} from './kangyi-site.js';
import {border} from './huoli-greens.js';
import {kornvillePanel} from './kangyi-stone.js';
import {broadLeaves} from './kornville-north.js';
import {hydrant} from './lakeview-verges.js';

export function cornerBalcony(a,foot,{box,glass,face,ball,point,trim,sill,iron}){
  const side=(u,y,v,w,h,d,c=trim,m='plain')=>box(a+u,y,v,w,h,d,c,m);
  const left=-4.687,right=-.63,mid=(left+right)/2;
  // A dark enclosed gallery with a band of opaque panels beneath
  // the glazing. The short railing above continues around the end.
  side(.527,2.914,mid,1.082,.246,4.197,sill);
  side(.422,3.16,mid,.856,2.98,4.019,'#484944');
  side(.497,6.142,mid,1.109,.158,4.197);
  glass(a+.853,3.919,mid,4.019,2.193,5,2);
  for(let i=0;i<=5;i++){
    const v=left+i*(right-left)/5;
    side(.934,3.133,v,.092,3.016,.061,iron,'metal');
    if(!i)continue;
    side(.895,3.166,v-.406,.073,.68,.751,'#615e56');
  }
  for(const y of [3.131,3.813,5.72,6.063])side(.948,y,mid,.075,.078,4.122,iron,'metal');
  // The blue blind is visible on one pane in the oblique view.
  side(.922,3.954,left+1.217,.035,1.72,.652,'#246068','metal');
  for(const v of [left,mid,right]){
    side(.898,6.3,v,.132,.927,.127,sill);
    side(.898,7.227,v,.166,.065,.152);
  }
  for(const y of [6.558,6.787,7.102])side(.902,y,mid,.046,.037,4.093,iron,'metal');

  // The shallow canopy shades the garden doors and the light A frame.
  const centre=-1.344;
  glass(a,.14,-1.31,3.932,2.287,4,2);
  side(1.186,foot,centre,2.372,-foot+.027,6.47,sill);
  side(1.188,.027,centre,2.432,.061,6.53,'#c7bca5','pave');
  const top=(x,v,h=0)=>[a+x,2.81-.082*x+h,v];
  face([top(0,-4.66),top(0,1.972),top(2.51,1.972),top(2.51,-4.66)],sill,'metal');
  for(let j=0;j<10;j++){
    const v=-4.66+j*.737;
    face([top(0,v),top(2.51,v),top(2.51,v,-.088),top(0,v,-.088)],iron);
    face([top(0,v-.035,.007),top(0,v+.035,.007),top(2.51,v+.035,.007),top(2.51,v-.035,.007)],trim);
  }
  side(2.451,2.478,centre,.111,.157,6.71,sill);
  // Close the gap under the level tiled cap where the sheet slopes.
  side(2.424,2.602,.657,.15,.201,2.51,trim);
  for(const v of [-.592,1.906])
    face([top(.321,v),top(2.472,v),[a+2.472,2.797,v],[a+.321,2.797,v]],trim);
  side(2.219,2.41,centre,.128,.206,6.63,iron,'metal');
  for(const v of [-4.438,1.743]){
    side(2.219,.088,v,.151,2.341,.151,sill);
    side(2.219,2.296,v,.228,.092,.23);
    side(2.219,.089,v,.192,.395,.192,'#8c897c');
  }
  for(const v of [-3.98,1.265]){
    side(2.227,2.205,v,.026,.209,.026,iron,'metal');
    ball('white',...point(a+2.227,2.113,v),.136,'#a93020');
    ball('kyGlobe',...point(a+2.328,2.113,v),.067,'#fff2c6');
    side(2.228,1.853,v,.045,.128,.045,'#ad4931');
  }
  // The seat is largely hidden by the garden rail. Only the pale
  // sloping supports, short top, and darker hanging shapes read well.
  const frame='#dedcce',seat='#7e4437';
  side(1.238,1.939,centre,.083,.077,2.77,frame,'metal');
  for(const sign of [-1,1]){
    const v=centre+1.222*sign;
    for(const s of [-1,1]){
      const leg=(h,d)=>[a+1.238+s*.577*(1.976-h)/1.888+d,h,v];
      face([leg(.088,-.04),leg(.088,.04),leg(1.976,.04),leg(1.976,-.04)],frame,'metal');
      const edge=(h,q)=>[a+1.238+s*.577*(1.976-h)/1.888,h,v+q];
      face([edge(.088,-.035),edge(.088,.035),edge(1.976,.035),edge(1.976,-.035)],frame,'metal');
    }
    side(1.226,.43,v,.954,.061,.051,frame,'metal');
    side(1.244,.56,centre+1.011*sign,.033,1.422,.037,iron,'metal');
    side(1.228,.76,centre+1.001*sign,.626,.054,.047,seat);
    side(1.48,.564,centre+1.001*sign,.047,.22,.047,seat);
  }
  side(1.254,.506,centre,.568,.084,2.086,seat);
  side(1.231,.59,centre,.472,.045,1.952,'#a35d49');
  for(let i=0;i<5;i++)side(.985-i*.018,.619+i*.095,centre,.056,.073,2.07,seat);
}

function grasses({ground,buf,lin}){
  // Pale stripes and long curved tips around the base of the no-entry post.
  const b=buf('white',-502.95,361.49),tones=['#b9bf8d','#6e8058','#d7d7af'].map(c=>lin(c));
  for(let i=0;i<8;i++){
    const x=-501.815-.531*(i%4),z=360.695+.753*(i>>2),y=ground(x,z);
    for(let j=0;j<19;j++){
      const a=3.84*j+.764*i,c=Math.cos(a),s=Math.sin(a),h=.81+.186*Math.sin(9*a);
      const p=(d,t,w)=>[x+d*c+w*s,y+t*h,z+d*s-w*c];
      const blade=(u,v,q,r,w,W)=>{
        const n=Math.hypot(q-u,r-v);
        b.quad(p(u,v,-w),p(u,v,w),p(q,r,W),p(q,r,-W),[(v-r)*c/n,(q-u)/n,(v-r)*s/n],
          [[0,0],[0,1],[1,1],[1,0]],tones[j%3]);
      };
      blade(.072,-.039,.214,1,.023,.034);
      blade(.214,1,.396,.785,.034,.018);
      blade(.396,.785,.507,.403,.018,.002);
    }
  }
}

// May 2017, looking across the one-way apron towards the booth.
// Keep the striped panel inside the plinth and the crown over the grass.
function boothGarden({cyl,box,ground}){
  const y=ground(-502.85,349.04)+.297;
  box('metal',-502.055,y,349.37,.143,.832,.451,'#383936');
  box('white',-501.98,y+.181,349.37,.014,.574,.379,'#e1dabf');
  for(const h of [.318,.572])
    box('metal',-501.97,y+h,349.37,.014,.112,.364,'#993936',0,.438);
  const x=-500.17,z=347.85,h=ground(x,z);
  cyl('plain',x,h-.04,z,.066,1.19,'#76654a',7,.044);
  cyl('hedge',x,h+.935,z,.34,.205,[.58,.69,.45],10,.675);
  cyl('hedge',x,h+1.14,z,.675,.31,[.72,.86,.47],10,.606);
  cyl('hedge',x,h+1.45,z,.606,.228,[.87,.98,.59],10,.323);
}

export function cornerGarden(W){
  const {D,ground,cyl,solid,ball}=W,s=D.kangyi.sites[28];
  if(s?.row!=='A'||D.roads[474]?.[5].slice(-2).join()!=='-5090,3494')return;
  solid(...gardenPoint(s,s.width/2+1.186,-1.344),2.372,6.47,Math.atan2(s.fx,s.fz));
  let x=-504.32,z=381.55;
  for(const [X,Z,n] of [[x,361.86,6],[-508.4,361.38,1],[-512.35,357.68,1],[-526.42,357.79,4]]){
    const dx=(X-x)/n,dz=(Z-z)/n;
    for(let i=0;i<n;i++){
      x+=dx;z+=dz;
      kornvillePanel(W,x,z,dx,dz);
    }
  }
  border(W,[[-503.48,381.62],[-503.48,362.03]],.952,.448);
  border(W,[[-507.67,360.91],[-512.08,357.03],[-526.36,357.16]],.718,.356);
  for(let i=0;i<7;i++)broadLeaves(W,-503.467,380.2-i*2.684,i+21);
  grasses(W);
  hydrant(W,-501.62,363.935,0);
  const u=-507.672,v=360.417,y=ground(u,v);
  cyl('metal',u,y-.128,v,.064,2.628,'#323d38',10);
  cyl('metal',u,y-.086,v,.122,.421,'#252f2e',10,.088);
  cyl('metal',u,y+2.418,v,.081,.138,'#303a36',10,.147);
  ball(W.mats?.kyGlobe?'kyGlobe':'white',u,y+2.716,v,.204,'#f5e1b7');
  solid(u,v,.192,.192);
  boothGarden(W);
}

// Looking west past the exit booth, the pale piers continue on the
// villa side. The apartments have much closer verticals and a clipped
// hedge which turns away from the lane before the footway on 461.
export function laneGardens(W){
  const {box,ground,solid}=W;
  for(let i=1;i<=18;i++)
    kornvillePanel(W,-526.42-3.508*i,357.79+.039*i,-3.508,.039);
  const iron='#4c534d';
  const rail=[[-518.48,346.98],[-518.89,348.39],[-520.14,349.33],[-522,349.69]];
  for(let i=1;i<=18;i++)rail.push([-522-3.678*i,349.69+.031*i]);
  for(let i=0;i<rail.length;i++){
    const [x,z]=rail[i],y=ground(x,z);
    if(i!==1){
      box('white',x,y-.145,z,.285,2.067,.302,'#d7d7c9');
      box('white',x,y+1.916,z,.331,.112,.353,'#e4e4db');
    }
    if(!i)continue;
    const [u,v]=rail[i-1],dx=x-u,dz=z-v,w=Math.hypot(dx,dz);
    const X=x-dx*.5,Z=z-dz*.5,h=ground(X,Z),t=Math.atan2(-dz,dx);
    box('plain',X,h-.233,Z,w,.718,.285,'#818379',t);
    for(const a of [.47,.618,1.774])box('metal',X,h+a,Z,w,.055,.058,iron,t);
    const n=Math.ceil(w/.157);
    for(let j=0;j<n;j++){
      const f=(j+.5)/n;
      box('metal',u+dx*f,h+.47,v+dz*f,.033,1.395,.043,iron,t);
    }
    solid(X,Z,w,.302,t);
  }
  border(W,[[-518.02,346.97],[-518.5,348.7],[-520.03,349.78],[-522,350.14],[-588.2,350.7]],.56,.568);
}

export function laneTrees(){
  return [-522.6,-530.2,-538.3,-543.7,-551.2,-558.6,-565.1,-571.2,-578.7,-585.3].map((x,i)=>({
    x,z:348.48+i*.055,k:0,s:.691+.041*Math.sin(5.5*i),stretch:1.11+.107*Math.cos(i*3),
    azimuth:1.375*i,c:[.93,1.03,.84]
  }));
}
