// Looking east from 学院路, the opening is between the two lower roofs.
// The line runs south and +v points back out towards the road.
import {planterSprays} from './planter-sprays.js';
import {shoots,fanPalm} from './huoli-greens.js';

export const gardenAxis=[[261.95,-940],[265.18,-906]],gardenHeight=25.31;
export function westGarden(W,span){
  const {block,solid,xy,yaw,L}=span(W,...gardenAxis);
  const h=gardenHeight,mid=L/2,white='#eeece5',ink='#2b3436';
  block(mid,0,h-.61,L,5.86,.61,white);
  for(const side of [-1,1]){
    const v=side*2.89;
    block(mid,v,h-.64,L,.165,.655,white,'white');
    block(mid,v,h-.07,L,.18,.081,'#c7c6bf');
    for(const y of [.05,.18,1.09])
      block(mid,v,h+y,L,.069,.068,ink,'metal');
    const n=Math.ceil(L/(W.compact?.27:.193));
    for(let i=0;i<=n;i++){
      const w=i%7?.022:.064;
      block(L*i/n,v,h+.014,w,w,1.118,ink,'metal');
    }
    for(let i=0;i<=24;i++)block(mid+side*(mid-.05),2.88-i*.24,h,.047,.042,1.12,ink,'metal');
    block(mid+side*(mid-.05),0,h+1.09,.071,5.85,.067,ink,'metal');
    // Ground graded from north to south. The upper garden stays level.
    for(const u of [1.23,mid-5.95,mid+5.95,L-1.24]){
      const v=side*2.34,g=W.ground(...xy(u,v));
      block(u,v,g-.23,.735,.714,h-.37-g,white,'white');
      block(u,v,g+.095,.757,.736,.132,'#c6c5be');
      block(u,v,h-.814,.801,.78,.207,'#dedbd1');
      solid(u,v,.757,.736);
    }
    block(mid+side*5.95,-.02,h-.802,.594,5.07,.198,'#e6e0d6');
    block(mid,side*1.65,h-.76,11.7,.18,.16,'#b8b5ab');
    for(let j=-1;j<=1;j++)
      block(mid+j*3.88,side*1.65,h-.808,1.36,.154,.07,white,'yardLamp');
  }

  const label=(u,v,y,w,H,opts,text='')=>{
    const [x,z]=xy(u,v);
    W.sign?.(text,x,y,z,yaw,w,H,opts);
  };
  block(mid,2.945,h+.134,12.86,.076,.878,'#243d78','white');
  label(mid,2.992,h+.58,12.51,.725,
    {fg:'#e6e8e9',fill:.78,glow:.22,pixelsPerMetre:75},'祈 福 广 场    ·    CLIFFORD SQUARE');
  label(mid,2.983,h-.32,.572,.572,{glow:.16,draw(g,w,h){
    g.fillStyle='#ac322c';g.beginPath();g.arc(w/2,h/2,w*.495,0,2*Math.PI);g.fill();
    g.fillStyle='#f6f6ef';g.beginPath();g.arc(w/2,h/2,w*.426,0,2*Math.PI);g.fill();
    g.fillStyle='#303436';g.textAlign='center';g.font='bold '+w*.34+'px sans-serif';
    g.fillText('4.5m',w*.5,h*.61);
  }});
  for(const u of [mid-5.95,mid+5.95]){
    const g=W.ground(...xy(u,2.34));
    label(u,2.711,g+2.47,.634,.634,{glow:.18,draw(g,w,h){
      g.fillStyle='#fcf9eb';g.beginPath();g.arc(w/2,h/2,w*.5,0,2*Math.PI);g.fill();
      g.fillStyle='#b74239';g.beginPath();g.arc(w/2,h/2,w*.45,0,2*Math.PI);g.fill();
      g.fillStyle='#fcf9eb';g.fillRect(.159*w,.443*h,.682*w,.114*h);
    }});
    block(u,2.709,g+1.452,.47,.031,.61,'#d3d2c2','white');
    block(u,2.733,g+1.94,.47,.014,.12,'#34517b','white');
    for(let j=0;j<5;j++)block(u,2.733,g+1.51+j*.076,.39,.015,.026,'#6c7775','metal');
  }

  // Low white planted edging curves round the north side of the opening.
  for(let i=0;i<7;i++){
    const u=1.63+i*1.335,v=3.54+.39*Math.sin(i*.52),g=W.ground(...xy(u,v));
    block(u,v,g-.31,1.334,1.3,1.062,'#d5d1c4');
    block(u,v,g+.744,1.335,1.35,.069,white);
    block(u,v,g+.812,1.328,1.19,.012,'#524938');
    solid(u,v,1.33,1.3);
    planterSprays(W,xy(u-.71,v),xy(u+.71,v),g+.82,1,.43+.08*Math.sin(i*1.7));
  }

  block(mid,-.71,h,L-1.32,3.28,.39,'#aea997');
  block(mid,-.71,h+.389,L-1.52,3.08,.032,'#635445');
  planterSprays(W,xy(.85,.46),xy(L-.85,.46),h+.417,1,.5);
  for(let i=0;i<15;i++){
    const [x,z]=xy(1.8+i*(L-3.6)/14,-.61+.85*Math.sin(2.4*i));
    const y=h+.411;
    if(i%3===1&&W.cyl){
      fanPalm(W,x,y,z,2.63+.53*Math.cos(i*2.88),i);
    }else{
      const height=1.66+.47*Math.sin(i*3.77);
      W.box('plain',x,y,z,.109,height,.122,'#645643',i*.59);
      shoots(W,x,y+height,z,1.36,i,13);
      shoots(W,x,y+height+.73,z,.91,i+1,11);
    }
  }
}
