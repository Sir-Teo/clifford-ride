// The shadow camera sees ±radius in world metres. Three.js measures
// normal bias in metres and depth bias as a fraction of the clip range.
export function fitSunShadow(shadow,radius,far){
  const c=shadow.camera;
  if(c.right===radius&&c.far===far)return;
  c.left=c.bottom=-radius;
  c.right=c.top=radius;
  c.near=1;
  c.far=far;
  c.updateProjectionMatrix();
  // Preserve the contact setting on the bike and near the villas. The
  // small maps need more, or level ground shades itself in long streaks.
  // In the wider views both offsets follow the width of a shadow texel.
  const near=radius<=125,texel=2*radius/shadow.mapSize.x;
  shadow.normalBias=near?(texel>.065?1.3*texel:.045):1.15*texel;
  shadow.bias=near?-.0004:-.52*texel/(c.far-c.near);
}
