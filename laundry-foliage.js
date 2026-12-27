// Outer twigs of the trees nearest the laundry balcony in Photo 3.
// The outer lobes overlap existing instanced crowns. Reuse both
// narrow-leaf sprays in the garden atlas.
export function laundryFoliage(out,x,y,z){
  let seed=318;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(const [u,h,d,rx,ry,rz,n] of [
    [-2.42,-4.32,6.1,2.21,2.31,1.73,139],
    [-1.32,-4.62,6.43,1.92,2.53,1.63,114],
    [-3.72,-5.08,5.43,1.19,2.19,1.28,76],
    [-2.73,-4.68,7.95,1.56,1.98,1.05,95],
    [3.57,-1.69,6.17,1.5,2.66,1.24,131],
    [3.01,-2.66,6.67,1.39,2.47,1.24,114],
    [-2.56,-3.53,7.05,1.38,1.39,1.03,86],
    [-6.64,-6.74,5.12,1.5,1.71,1.52,49],
    [3.71,-2.08,4.86,1.32,2.34,1.01,70]
  ]){
    for(let i=0;i<2*n;i++){
      const a=rand()*6.283,v=rand()*1.56-.56,
        r=Math.sqrt(1-v*v)*(.69+.39*rand()),dx=r*Math.cos(a),dz=r*Math.sin(a);
      const X=x+u+dx*rx,Y=y+h+v*ry,Z=z+d+dz*rz;
      const reach=.4+rand()*.289,gloss=(.24+1.39*rand()**2)*(.89+.72*v);
      for(let j=0;j<2;j++){
        const angle=a+(j-.5)*1.62+.36*rand(),c=Math.cos(angle),s=Math.sin(angle);
        const tilt=.12+1.53*rand(),rise=Math.sin(tilt),spread=Math.cos(tilt);
        const L=reach*(.8+.38*rand()),w=L*(.41+.16*rand());
        const tip=(side,t)=>[X+t*c*spread*L-s*side*w,Y+t*rise*L,Z+t*s*spread*L+c*side*w];
        const col=(rand()*2|0)/2;
        const uv=[[col+.005,.506],[col+.495,.506],[col+.495,.994],[col+.005,.994]];
        const light=gloss*(.51+.62*rand());
        out.quad(tip(-1,0),tip(1,0),tip(1,1),tip(-1,1),[-c*rise,spread,-s*rise],uv,
          [light*.247,light*.317,light*.265],undefined,[.31,.31,1,1]);
      }
    }
  }
}
