// Outer twigs of the trees nearest the laundry balcony in Photo 3.
// The outer lobes overlap existing instanced crowns. Reuse both
// narrow-leaf sprays in the garden atlas.
export function laundryFoliage(out,x,y,z){
  let seed=318;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(const [u,h,d,rx,ry,rz,n] of [
    [-2.49,-4.83,7.28,2.21,2.19,1.73,165],
    [-1.14,-5.55,7.61,1.89,2.48,1.63,128],
    [-3.89,-5.61,6.61,1.19,2.13,1.28,81],
    [-2.82,-5.79,8.59,1.56,1.81,1.05,73],
    [3.61,-2.43,6.41,2.32,2.77,1.86,115],
    [2.41,-3.55,7.62,1.77,2.46,1.37,88],
    [-2.62,-4.19,8.23,1.38,1.49,1.03,86],
    [-6.64,-6.91,6.3,1.5,1.71,1.52,76]
  ]){
    for(let i=0;i<n;i++){
      const a=rand()*6.283,v=rand()*1.56-.56,
        r=Math.sqrt(1-v*v)*(.69+.39*rand()),dx=r*Math.cos(a),dz=r*Math.sin(a);
      const X=x+u+dx*rx,Y=y+h+v*ry,Z=z+d+dz*rz;
      const reach=.53+rand()*.31,gloss=(.27+1.35*rand())*(.88+.69*v);
      for(let j=0;j<4;j++){
        const angle=a+(j-1.5)*.98+.36*rand(),c=Math.cos(angle),s=Math.sin(angle);
        const tilt=.12+1.53*rand(),rise=Math.sin(tilt),spread=Math.cos(tilt);
        const L=reach*(.8+.38*rand()),w=L*(.41+.16*rand());
        const tip=(side,t)=>[X+t*c*spread*L-s*side*w,Y+t*rise*L,Z+t*s*spread*L+c*side*w];
        const col=(rand()*2|0)/2;
        const uv=[[col+.005,.506],[col+.495,.506],[col+.495,.994],[col+.005,.994]];
        const light=gloss*(.51+.62*rand());
        out.quad(tip(-1,0),tip(1,0),tip(1,1),tip(-1,1),[-c*rise,spread,-s*rise],uv,
          [light*.268,light*.352,light*.25],undefined,[.31,.31,1,1]);
      }
    }
  }
}
