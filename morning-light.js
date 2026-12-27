// Approximate position over Panyu on 28 December. East and south are
// positive x and z in the survey. The public panorama IDs suggest 08:20
// and 09:01 CST respectively. The dates and directions are reference
// lighting for these starts, not a live clock or a change to the map.
export function winterSun(minutes){
  const rad=Math.PI/180,lat=22.9652*rad,dec=-23.3*rad;
  const hour=((minutes-720)/4+113.323-120-.4)*rad;
  const east=-Math.cos(dec)*Math.sin(hour);
  const south=Math.sin(lat)*Math.cos(dec)*Math.cos(hour)-Math.cos(lat)*Math.sin(dec);
  return {az:Math.atan2(east,-south)/rad,el:Math.acos(Math.hypot(east,south))/rad};
}
const school=winterSun(8*60+20),shops=winterSun(9*60+1);
export function morningSun(hash){
  if(hash==='#xueyuan'||hash==='#xueyuannorth')return school;
  if(hash==='#fuyi')return shops;
}

// Trace toward the projected sun in the depth buffer at quarter resolution.
// The stratified tap positions break up regular spokes. A tree in front
// of the source cuts rays, while a nearer roof stays dark in the composite.
export const shaftMask=`
uniform vec2 origin;
void main(){
  vec2 stepUV=origin-u;
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float lit=0.;
  for(int i=0;i<20;i++){
    float a=(float(i)+jitter)/20.;
    vec2 q=u+stepUV*a;
    float depth=texture2D(dep,q).r;
    lit+=smoothstep(.999991,1.,depth)*(.4+1.2*a);
  }
  gl_FragColor=vec4(lit*.05,0.,0.,1.);
}`;

// Fade before leaving the viewport. No marching or stale sample from
// the edge of the sky when turning away or zooming in behind a building.
export function sunInFrame(dir,tn,origin){
  if(dir.z>=-.001)return 0;
  origin.set(.5-.5*dir.x/(dir.z*tn.x),.5-.5*dir.y/(dir.z*tn.y));
  const edge=Math.min(origin.x,1-origin.x,origin.y,1-origin.y);
  const f=Math.max(0,Math.min(1,edge*12));
  return f*f*(3-2*f);
}
