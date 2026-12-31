// Shared water bounds and block centres for the stand and map.
export const X=345.8,Z=-261,w=25,d=50,lanes=8,pitch=2.5;
// The Open Day photo and the overhead view both show eight T marks.
// From the south deck the block numbers decrease towards the stand.
export const laneX=i=>X+(w-pitch*lanes)/2+(i+.5)*pitch;

// The two interior stair strips in the CA flight (01:39.7) meet the
// water-side rail. Leave a level walk behind the last seating row.
export const front=375,back=386,north=-257,south=-216,seatRows=15,seatRise=.37,step=.69;
export const aisles=[-247.5,-225.5],half=.7;
export const banks=[[north,aisles[0]-half],[aisles[0]+half,aisles[1]-half],[aisles[1]+half,south]];
const clamp=t=>Math.max(0,Math.min(t,1));
const gap=z=>Math.min(Math.abs(z-aisles[0]),Math.abs(z-aisles[1]));
const top=seatRows*seatRise;

// The deck is much longer than the usual 18 m label radius. Identify
// its three walks by the water, stand and wing, including the far turns.
export function poolStop(x,z){
  if(x<342.2||x>389||z< -268.5||z> -204.32)return;
  if(x<=front-2.8)return 'pool';
  return z<=south?'stand':'poolwing';
}

export function standLift(x,z){
  if(x<front-1.5*step||x>back||z<north||z>south)return 0;
  const a=gap(z),i=(x-front)/step;
  // Each seat is two stair treads high. Interpolate between tread
  // centres along each aisle, then ease sideways onto the flat row.
  const n=Math.max(0,Math.min(seatRows,i+.75));
  const stair=n*seatRise+.046*clamp((i+1.5)/2);
  const row=i<0?0:Math.min(seatRows,Math.floor(i)+1)*seatRise+.046;
  return row+(stair-row)*clamp((half+.035-a)/.36);
}

// The camera can pass above a seat or the low pool rail. Stop just
// short of the concrete and keep the side and rear guards opaque.
export function standCamera(x,z,eye,base){
  if(x<front-.56||x>back+.2||z<north-.2||z>south+.2)return;
  const side=z<north+.33||z>south-.33;
  const foot=x<front?0:Math.min(seatRows,1+Math.floor((x-front)/step))*seatRise;
  const rail=x>back-.51?top+1.12:side?foot+1.32:
    x<front+.16&&gap(z)>half-.18?1.16:foot+.21;
  return eye>base+rail+.13;
}

export function standPitch(x,z,h){
  if(x<front-1.8||x>back||z<north||z>south)return 0;
  const s=Math.sin(h);
  return clamp((x-front+1.8)/3.2)*s*(s<0?.355:.26*clamp((back-x)/2.6));
}

// The pool wall ends short of the north walk and the east steps.
// The theatre's rear edge joins the angled Administration wall.
export const poolWalls=[[342.2,-265.7,0,3.41,18],[342.2,-204.32,3.52,0,10]];
export const theatreBack=x=>x<=361?-184:-185-(x-361)*6/19;
export const theatreLeft=345.65,theatreRight=378.65,theatreFront=-194;
