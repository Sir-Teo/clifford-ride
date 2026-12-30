// Commercial lanes west of the main approach. One continuous roof trace
// can contain several businesses. Keep these as envelopes, not addresses.
import * as T from './lib/three.module.min.js';
import {westParkPlan,westParkRings} from './west-park-plan.js';

export function westParkRoofs(ground){
  return westParkRings().map(p=>{
    const heights=p.map(([X,Z])=>ground(X,Z));
    return {p,lo:Math.min(...heights)-.6,top:Math.max(...heights)+13.25,
      floors:3,westPark:true,st:4};
  });
}

const finishes=['#ede1c7','#ddc9a7','#cac1ad','#e1d8c7'];
const glass=['#adc4ef','#adc6e0','#9ab1d1','#8ca7bf','#b6cada'];
const tiles=['#514f51','#454648','#525252','#4b4849'];
const cars=[[.72,.75,.76],[.03,.038,.04],[.16,.19,.23],[.65,.62,.56],[.042,.055,.063]];
const uv=(x,y)=>[[0,0],[x,0],[x,y],[0,y]];

// Two 64px repeating details. Use a byte texture directly to avoid a
// separate drawing canvas for each yard or parcel on mobile Safari.
function cladding(paving){
  const bytes=new Uint8Array(64*64*4);
  for(let j=0,k=0;j<64;j++)for(let i=0;i<64;i++){
    const row=j>>3,x=(i+8*(row%2))%16;
    const grain=((i*251+j*61+i*j*31)%19)-9;
    const grass=(i%16-7.5)**2+(j%16-7.5)**2<30;
    // Broken horizontal stone courses on the dark wall above the bays.
    const joint=!x||!(j%8);
    const light=(paving?(grass?84:i%16===0||j%16===0?158:217):
      joint?135:168+((x-i+row*13+128)%25)+(j%2?14:-9))+grain;
    bytes[k++]=light;
    bytes[k++]=light+(paving&&grass?12:0);
    bytes[k++]=light-(paving&&grass?23:0);
    bytes[k++]=255;
  }
  const map=new T.DataTexture(bytes,64,64);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=true;
  map.onUpdate=()=>{map.image.data=null;map.onUpdate=null};
  return new T.MeshStandardMaterial({map,roughness:.92,vertexColors:true,side:T.DoubleSide});
}

// Also used on the permeable paving at the school entrances.
export const westPaver=()=>cladding(true);

// The lower walls and columns are physical. The outer glass envelope
// overhangs the parking strip and is visible on the map one storey up.
export function westPark({ground,buf,lin,box,solid,tops,mats,fits}){
  mats.westBrick=cladding(false);
  mats.westPaver=westPaver();
  const roofs=westParkRoofs(ground),items=[],bays=[];
  for(let i=0;i<westParkPlan.length;i++){
    const [x,z,w,d,yaw]=westParkPlan[i],a=w/2,b=d/2,c=Math.cos(yaw),s=Math.sin(yaw);
    const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v;
    const h=(u,v)=>ground(X(u,v),Z(u,v));
    const block=(u,y,v,W,H,D,color,mat='white')=>box(mat,X(u,v),y,Z(u,v),W,H,D,color,yaw);
    const face=(side,u,l,r,base,height,m,color,U,V)=>{
      const at=(v,y)=>[X(u,v),y,Z(u,v)];
      buf(m,x,z).quad(at(l,base),at(r,base),at(r,base+height),at(l,base+height),
        [side*c,0,-side*s],uv(U,V),lin(color));
    };
    const roof=roofs[i],trim=finishes[i%4],core=w>15?a-5.65:a-.9;
    tops.push(roof);
    solid(x,z,2*core,d-.18,yaw);
    const count=Math.max(3,Math.round(d/8)),bay=d/count;
    // Step each half along the site grade. Leave a level ceiling over
    // every parking bay, including the uphill ends of streets 1017–22.
    for(let group=0;group<2;group++){
      const split=Math.floor(count/2);
      const begin=group?split:0,end=group?count:split;
      const l=-b+bay*begin,r=-b+bay*end,mid=(l+r)*.5;
      const deck=Math.max(h(a,l),h(-a,l),h(a,r),h(-a,r),h(0,mid))+2.96;
      const top=deck+10.29;
      roof.top=Math.max(roof.top,top);
      block(0,roof.lo,mid,core*2,deck-roof.lo,r-l-.02,'#424340','plain');
      block(0,deck,mid,w,.48,r-l,trim,'plain');
      block(0,deck+.48,mid,w-.11,9.47,r-l,tiles[(i+group)%4],'plain');
      block(0,top-.34,mid,w+.28,.34,r-l+.03,trim,'plain');
      block(0,top,mid,w-1,.1,r-l-.9,'#85837b','plain');
      if(i<10){
        // Three banks of dark gridded panels on the long northern roofs.
        const span=(w-2.85)/3;
        for(const step of [-1,0,1]){
          const U=step*(span+.55),v=top+.29;
          const at=(u,q)=>[X(u,q),v,Z(u,q)];
          buf('solarium',x,z).quad(at(U-span/2,l+.8),at(U+span/2,l+.8),
            at(U+span/2,r-.8),at(U-span/2,r-.8),[0,1,0],
            uv(3,Math.ceil((r-l)/3.4)),lin('#657692'));
        }
      }else{
        // Shallow lined reveals mark the dark square light wells.
        block(0,top+.1,mid,6.8,.39,6.8,'#c8c2b2','plain');
        block(0,top+.49,mid,6.35,.03,6.35,'#302f2f','white');
        for(const side of [-1,1]){
          block(3.35*side,top+.48,mid,.19,.24,6.86,trim,'plain');
          block(0,top+.48,mid+side*3.35,6.6,.24,.2,trim,'plain');
        }
      }
      for(const side of [-1,1]){
        const u=side*a;
        const wrap=group?r:l;
        const v=wrap+(group?.018:-.018);
        // The dark spandrel turns the corner beneath the glazed end bay.
        const endPane=(U,y)=>[X(U,v),y,Z(U,v)];
        if(side===1){
          const j=a-.77;
          buf('solarium',x,z).quad(endPane(-j,deck+3.6),endPane(j,deck+3.6),
            endPane(j,top-.45),endPane(-j,top-.45),[(group?1:-1)*s,0,(group?1:-1)*c],
            uv(Math.round((w-1.54)/3.2),2),lin(glass[i%5]));
        }
        for(let k=begin;k<end;k++){
          const L=-b+bay*k,R=L+bay,m=(L+R)/2,q=i*13+k+(side>0?4:0);
          face(side,u,L+.15,R-.15,deck+.48,3.04,'westBrick','#716e6d',7,6);
          face(side,u,L+.21,R-.21,deck+3.58,6.32,'solarium',glass[q%5],2,2);
          // Deep cream mullions separate the office fronts. Carry every
          // second one through the charcoal brick sill to the lintel.
          block(u,deck+.42,L+.14,.35,9.58,.36,trim,'plain');
          if(k===count-1)block(u,deck+.42,R-.14,.35,9.58,.36,trim,'plain');
          block(u,deck+3.47,m,.23,.11,bay-.2,'#222d35','metal');
          // The east wall on 1019 and west wall on 1017 carry mixed
          // condenser banks above the parking. Reuse nearby fittings,
          // whose angle is the outward normal measured from world +Z.
          if(q%3===1&&((i===7&&side<0)||(i===8&&side>0))){
            const pair=k%2!==0,angle=yaw+side*Math.PI/2;
            for(const off of pair?[-.68,.68]:[-1.17,0,1.17]){
              const scale=off===0?1.48:1;
              fits.push([3,X(u,m+off),deck+.56+.35*scale,Z(u,m+off),angle,1,scale,
                off<0?[.74,.76,.74]:[.94,.92,.88]]);
            }
          }else if(q%3===1){
            // Side by side condenser boxes on a projecting steel tray.
            block(u+side*.29,deck+.63,m,.72,.09,2.15,'#4c504c','metal');
            for(const off of [-.48,.48]){
              block(u+side*.26,deck+.72,m+off,.51,1.1,.86,'#c3c0af');
              face(side,u+side*.526,m+off-.34,m+off+.29,deck+.8,.93,'foyer','#8f8880',2,4);
            }
          }
          if(w<=15||q%6===0){
            // Glazed entrance or shutter instead of a parking space.
            const base=h(u,m)-.65,glazed=w<=15?q%2:(Math.floor(q/6)+i)%2;
            block(side*(a+core)*.5,roof.lo,m,a-core,deck-roof.lo,bay-.07,'#514b40','plain');
            solid(X(side*(a+core)*.5,m),Z(side*(a+core)*.5,m),a-core,bay-.07,yaw);
            face(side,u+side*.012,L+.39,R-.39,base,deck-.17-base,'foyer',
              glazed?'#7c8e95':'#7e8486',glazed?4:1,glazed?1:24);
            continue;
          }
          const post=v=>{
            const U=u-side*.56;
            block(U,roof.lo,v,.47,deck-roof.lo,.49,'#a7a497','plain');
            solid(X(U,v),Z(U,v),.47,.49,yaw);
          };
          post(L+.26);
          if(k===count-1)post(R-.26);
          // Follow the ground under the overhang, fading into deep shade
          // towards the rear wall. The same triangles seat the tyres.
          const floor=(U,V)=>[X(U,V),h(U,V)+.055,Z(U,V)];
          const rear=side*core,front=u+side*.96;
          if(q%2===0&&k!==begin){
            const tree=u+side*.82;
            items.push({x:X(tree,L+.24),z:Z(tree,L+.24),k:0,s:.68,azimuth:q*2.27,
              stretch:1.24,c:[.92,.98,.85]});
          }
          const corners=[floor(rear,L),floor(front,L),floor(front,R),floor(rear,R)];
          bays.push({x,z,c,s,rear,span:front-rear,L,bay,y:corners.map(p=>p[1])});
          buf('westPaver',x,z).quad(...corners,
            [0,1,0],uv(8,10),lin('#d4d2bc'),undefined,[.31,.97,.97,.31]);
          const depth=u-side*2.89;
          for(const slot of [-1,1]){
            if((q+slot)%4===0)continue;
            const t=m+slot*1.56;
            items.push({x:X(depth,t),z:Z(depth,t),s:yaw+side*Math.PI/2,
              k:4,parkModel:(q+slot)%5,c:cars[(q*3+slot+5)%5]});
          }
        }
      }
    }
  }
  return {items,lift:parkingLift(bays,ground)};
}

// Buf.quad splits each sloping pad across the rear-left to front-right
// diagonal. Sample those two triangles when a bike enters a free bay.
function parkingLift(bays,ground){
  return (x,z)=>{
    if(x< -1010||x> -640||z< -595||z> -393)return 0;
    for(const b of bays){
      const dx=x-b.x,dz=z-b.z;
      const u=(dx*b.c-dz*b.s-b.rear)/b.span;
      if(u<0||u>1)continue;
      const v=(dx*b.s+dz*b.c-b.L)/b.bay;
      if(v<0||v>1)continue;
      const [a,r,t,l]=b.y;
      const floor=u>=v?a+(r-a)*u+(t-r)*v:a+(t-l)*u+(l-a)*v;
      return floor-ground(x,z);
    }
    return 0;
  };
}

// Most existing trees follow the road paint. Set intersecting trunks on
// the outside of the nearest wall without changing the seeded item order.
export function parkStreetTrees(items,newItems){
  const planted=newItems.filter(t=>t.k===0);
  for(const t of items){
    if(t.k>1||t.x< -1010||t.x> -640||t.z< -595||t.z> -393)continue;
    for(const [x,z,w,d,yaw] of westParkPlan){
      const s=Math.sin(yaw),c=Math.cos(yaw);
      let u=(t.x-x)*c-(t.z-z)*s,v=(t.x-x)*s+(t.z-z)*c;
      const dx=w/2-Math.abs(u),dz=d/2-Math.abs(v);
      if(dx<-.74||dz<-.74)continue;
      if(dx<dz){
        u=Math.sign(u||1)*(w/2+.81);
        // Keep the older trunk distinct from the new trees at bay edges.
        const near=planted.find(q=>Math.hypot(q.x-x-u*c-v*s,q.z-z+u*s-v*c)<1.7);
        if(near){
          const along=(near.x-x)*s+(near.z-z)*c;
          v=along+(along<0?2.4:-2.4);
        }
      }
      else v=Math.sign(v||1)*(d/2+.89);
      t.x=x+u*c+v*s;
      t.z=z-u*s+v*c;
      t.s=Math.min(.69,t.s);
      break;
    }
  }
}
