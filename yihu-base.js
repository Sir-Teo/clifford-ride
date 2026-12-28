// Ground elevations visible from 环湖南路 and the passages to 倚湖路.
// The lobby wall has its own doors and stairs in both graphics modes.
import {yihuPlan} from './lake-towers.js';
import {wallSeed} from './architecture.js';

const rect=(w,h,x=0,y=0)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const up=[0,1,0];
export function yihuBase({lin,buf,ground,compact},t){
  if(t.floors!==30||!t.lobby)return;
  const {edges}=yihuPlan(t.p);
  const hi=t.lo,sill=hi+.46,head=hi+2.56;
  const jamb=lin('#6c645a'),light=lin('#cbc8bc'),iron=lin('#504f47');
  const beige=lin('#f4e5d4'),shade=lin('#b6aea2');
  const [X,Z]=t.p[0],key=1124+parseInt(t.name);
  const stone=buf('shoreStone',X,Z),Q=buf('plain',X,Z),glass=buf('dquPane',X,Z);
  const bottom=Math.min(...t.p.map(q=>ground(...q)))-.18;
  for(const [i,{x,z,dx,dz,l,front,end,u}] of edges.entries()){
    if(!front&&!end)continue;
    const point=(a,h,d)=>[x+a*dx-dz*d,h,z+a*dz+dx*d];
    const normal=[-dz,0,dx],seed=wallSeed(key,i,0);
    function wall(a,b,h,H,d,c,m=Q,uv,id){
      m.quad(point(a,h,d),point(b,h,d),point(b,H,d),point(a,H,d),normal,
        uv||rect((b-a)*.34,(H-h)*.34,a*.34,h*.34),c,id);
    }
    function shelf(a,b,y,d,D,c){
      Q.quad(point(a,y,D),point(b,y,D),point(b,y,d),point(a,y,d),up,rect(b-a,D-d),c);
    }
    if(end){
      // The broad return is stone up to the change in cladding. Leave
      // the smaller rear slot and its landing untouched at ground level.
      const low=i===t.lobby.edge?hi+3.14:bottom;
      const cap=hi+3.1*(t.lobby.yihuOne||t.lobby.yihuDrive?4:l>8?7:3);
      wall(-.029,l+.029,low,cap,.024,beige,stone);
      wall(0,l,cap-.126,cap,.056,light);
      continue;
    }
    const next=edges[(i+1)%edges.length];
    wall(-.03,l+.03,bottom,hi+3.1,.029,beige,stone);
    wall(0,l,hi-.1,hi+.248,.068,shade,stone);
    wall(0,l,hi+2.71,hi+2.856,.081,light);
    if(l<2.68||Math.abs((next.u+u)*.5)<2.4)continue;

    // The fitted sashes step around the corners. Bars stay within the
    // soffit and repeat across the wider bays on the outer wings.
    const balcony=Math.abs((next.u+u)*.5)>8&&Math.abs((next.u+u)*.5)<15;
    const a=balcony?.33:.48,b=l-a,w=b-a;
    const cells=l>5.4?3:l>4?2:1;
    wall(a-.074,b+.074,sill-.095,head+.092,.048,jamb);
    for(let j=0;j<cells;j++){
      const q=a+j*w/cells,room=wallSeed(seed,j);
      wall(q+.023,q+w/cells-.023,sill,head,.068,[.043,.065,.062],glass,rect(.247,.247,.0015,.0015),room);
      if(!compact||cells===1){
        const mid=q+w/cells*.5;
        wall(mid-.021,mid+.021,sill,head,.083,jamb);
      }
    }
    wall(a,b,head-.435,head-.39,.089,jamb);
    wall(a-.1,b+.1,sill-.156,sill,.203,light);
    shelf(a-.1,b+.1,sill,.036,.203,shade);
    for(const q of [a,b]){
      wall(q-.05,q+.05,sill,head,.118,light);
      if(compact)continue;
      const s=q===a?1:-1,L=q+.046*s;
      const p=[point(L,sill,.064),point(L,sill,.12),point(L,head,.12),point(L,head,.064)];
      if(s>0)p.reverse();
      Q.quad(...p,[dx*s,0,dz*s],rect(.07,head-sill),shade);
    }
    const bars=Math.ceil(w/(compact?.38:.174)),reach=balcony?.463:.24;
    for(let j=0;j<=bars;j++){
      const q=a+w*j/bars;
      wall(q-.018,q+.018,sill-.05,sill+1.055,reach,iron);
    }
    for(const h of [.03,.83,1.055])wall(a-.04,b+.04,sill+h-.038,sill+h+.017,reach+.009,iron);
    for(const q of [a,b]){
      const p=[point(q,sill+1.03,.104),point(q,sill+1.03,reach),
        point(q,sill+1.08,reach),point(q,sill+1.08,.104)];
      if(q===a)p.reverse();
      const s=q===a?1:-1;
      Q.quad(...p,[dx*s,0,dz*s],rect(.5,.05),iron);
    }
    wall(a-.066,b+.066,sill-.115,sill-.006,reach+.032,shade);
    shelf(a-.066,b+.066,sill-.006,.11,reach+.032,light);
  }
}
