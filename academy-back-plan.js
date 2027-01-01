// The school boundary on 福荫路. Baidu street views of 2 May 2017 and two
// Esri overheads fix the order of everything here. See docs/school-back.md.
// Nominal x is measured at z 0 and follows the slight skew of the road.
export const skew=z=>.00331*z;
export const northEnd=-290,southEnd=41.76;
export const fenceX=401.9,kerbX=404.6,paveX=409.3,bayLift=.283;
// 3号门 and the double leaf beside the kindergarten.
export const gate={x:401.5,booth:[-147.2,-143.8],pier:-149.42,n:-158.6};
export const nursery={x:401.68,n:-66.9,s:-61.3};
// Left open in front of the demolished frontage south of the planting.
export const terrace={n:4.2,s:25.4,back:400.3,front:404.1,h:.52};
// Outer face of the theatre's upper storeys. One point per white pilaster,
// from the step beside the south stair round to the north annex.
export const drum=[[386.7,-142.7],[388.5,-149.8],[389.25,-159.25],[388.5,-165.4],[387.3,-170.9]];
export const dock={n:-158.7,s:-150.35,back:383.2,h:1.06};
// Ground floor, set back beneath the drum. The dock bites deeper.
export const theatreEdge=[[382,-126],[385.25,-141.6],[387,-146.4],[387.45,-150.35],[383.2,-150.35],
  [383.2,-158.7],[387.55,-158.7],[387,-164.8],[385.9,-170.3],[385,-172]];
export const annex={w:386.2,e:393.7,n:-182,s:-171.4};
export const pumps={w:388.6,e:393.3,n:-115.6,s:-109.4};

const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
// West and east limits of the concrete behind the trees.
export function lane(z){
  if(z<northEnd||z>-56.8)return;
  if(z<-271)return [mix(397.2,393,(z+282)/9),mix(400.2,398.6,(z+282)/9)];
  if(z<-166)return [z>-184.6?394.1:393,398.6];
  if(z<=-136)return [z>-144?385:386.4,399.6];
  if(z<-72)return [z<-106?394.1:393,397.8];
  return [388.3,400.4];
}
export const path={w:394.35,e:395.9,n:-56.8,s:-5.6};
export const inGate=z=>z>gate.n&&z<-147.3;
export const inNursery=z=>z>nursery.n&&z<nursery.s;

export function backLift(x,z){
  if(x<383||x>410||z<northEnd||z>southEnd)return 0;
  const u=x-skew(z);
  if(u>=kerbX&&u<=paveX)return bayLift;
  if(u>=kerbX)return 0;
  if(z>terrace.n&&z<terrace.s&&u>=terrace.back){
    // Three low steps along the east side and a level deck.
    return u<=terrace.front?bayLift+terrace.h:bayLift+terrace.h*(1-(u-terrace.front)/(kerbX-terrace.front));
  }
  const l=lane(z);
  if(inGate(z)||inNursery(z)){
    const e=l[1];
    if(u>=e)return mix(.05,bayLift,(u-e)/(kerbX-e));
  }
  if(l&&x>=l[0]&&x<=Math.max(l[1],0))return .05;
  if(x>=386&&x<=394.2&&z>-190.8&&z<annex.n)return .05;
  if(x>=path.w&&x<=path.e&&z>=path.n&&z<=path.s)return .05;
  if(u>fenceX+.2&&!inGate(z)&&!inNursery(z))return bayLift+.05;
  return 0;
}
// Seeded trees, shrubs and parallel cars that stood on the old lawn.
export function backPlant(t){
  const u=t.x-skew(t.z);
  if(t.z<northEnd||t.z>southEnd-1.2)return false;
  if(t.k===4)return u>409&&u<414.4;
  if(t.k>2||u>409.2)return false;
  if(u>397.2)return true;
  if(t.x<384)return false;
  const l=lane(t.z),r=t.k===2?.9:1.5;
  return !!l&&t.x>l[0]-r||t.z>=-195&&t.z<=-125&&t.x>376||
    t.x>path.w-r&&t.z>-58&&t.z<-4||
    t.x>pumps.w-r&&t.z>pumps.n-r&&t.z<pumps.s+r;
}
