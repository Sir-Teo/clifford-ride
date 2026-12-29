// Wall extents, excluding hip roofs and entrance canopies. Keep these in
// survey order so the roof ids stay stable across rendering profiles.
export const clinicSite=[-463.7,-690.91,16.5,11.68,0];
export const lakeSites=[[534,833,23,16,.18],[588,790,12,11,-.25],[555,824,9.5,13,.1],
  [437.5,818.5,6,5.5,0],[554.9,485,2.6,4.2,.045],
  [530,512.15,5.5,7.56,0],[530,521.75,5.5,7.56,0]];

export const breezeAnnexSite=[-953.8,234.6,17.8,12.4,0];

// The south track building steps back on the playing-field side.
// Both outlines follow the walls, not the sheet roof overhangs.
export const trackRooms=[
  [[-595.4,54.35],[-584.7,54.35],[-584.7,56.25],[-576.2,56.25],[-576.2,65.6],[-595.4,65.6]],
  [[-526.9,-120.4],[-508.7,-120.4],[-508.7,-114.2],[-526.9,-114.2]]
];

function ring([x,z,w,d,a]){
  const c=Math.cos(a),s=Math.sin(a);
  const point=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  return [point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)];
}
// The route planner may run before the terrain sampler exists.
export function amenityRings({D}){
  return [...(D.hospitalNorth?[clinicSite]:[]),...(D.lakeside?lakeSites:[]),...(D.breeze?[breezeAnnexSite]:[])].map(ring)
    .concat(D.estatesSchool?trackRooms:[]);
}

function roof(site,y,bottom,height){
  return {p:ring(site),lo:y+bottom,top:y+height,floors:1,st:0,name:''};
}
export function amenityRoofs({D,ground}){
  const roofs=[];
  if(D.hospitalNorth)roofs.push(roof(clinicSite,ground(clinicSite[0],clinicSite[1]),-1.51,6.38));
  if(D.lakeside)for(const site of lakeSites){
    const [x,z]=site;
    const y=ground(x,x===437.5?822.35:z);
    if(x===530)roofs.push(roof(site,y,-.65,3.8));
    else if(x===554.9)roofs.push(roof(site,y,-.65,3.45));
    else roofs.push(roof(site,y,x===437.5?-2.85:-1.65,7.22));
  }
  if(D.breeze){
    const [x,z]=breezeAnnexSite;
    roofs.push(roof(breezeAnnexSite,ground(x,z),-4.1,7.38));
  }
  if(D.estatesSchool)for(const [i,p] of trackRooms.entries()){
    const y=ground(...p[0]);
    roofs.push({p,lo:y-.4,top:y+(i?3.08:3.93),floors:1,st:0,name:''});
  }
  return roofs;
}
