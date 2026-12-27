// Bookmarks from the street and building index. Coordinates are local
// metres. Bearings are clockwise from north, elevation is positive up.
const rad=Math.PI/180;
export function surveyLook(hash,ground,box){
  if(!hash.startsWith('#survey/')||hash.length>105)return;
  const fields=hash.slice(8).split('/');
  if(fields.length!==6||fields.some(s=>! /^-?\d+(?:\.\d+)?$/.test(s)))return;
  const [x,z,bearing,tilt,fov,height]=fields.map(Number);
  if(x<box[0]||x>box[1]||z<box[2]||z>box[3]||Math.abs(bearing)>360||
    Math.abs(tilt)>89||fov<27||fov>92||height<1||height>620)return;
  // Use the usual air camera, aiming just ahead of the lens. Its target
  // height is relative to the ground there, even on very steep roads.
  const p=-tilt*rad,yaw=-bearing*rad,d=Math.min(9,height*.92);
  const X=x-d*Math.sin(yaw)*Math.cos(p),Z=z-d*Math.cos(yaw)*Math.cos(p);
  if(X<box[0]||X>box[1]||Z<box[2]||Z>box[3])return;
  return {x:X,z:Z,d,p,yaw,fov,minD:.7,focus:ground(x,z)+height-ground(X,Z)-d*Math.sin(p)};
}

export const surveyHash=pose=>'#survey/'+pose.map(n=>+n.toFixed(3)).join('/');
