// The west entrance follows the existing gable on 5775. Classroom labels
// follow the CIS film and March 2026 programme. Order, spacing and wing assignment are inferred.
export const frontX=338.5,frontZ=-307.75,landing=.09,lintel=2.23;
export const hallEnd=[-14.55,27.83],classX=343.15,width=9.6,depth=9.75,doorZ=1.46;
export const lessons=[
  {id:'light',z:frontZ-10.27,no:104,grade:'4A',en:'Light',zh:'光与色彩'},
  {id:'senses',z:frontZ,no:105,grade:'1',en:'Five senses',zh:'五感科学'},
  {id:'boats',z:frontZ+10.27,depth:9.3,no:106,grade:'2',en:'Boat challenge',zh:'造船挑战'},
  {id:'geometry',z:frontZ+19.94,depth:9.3,no:108,grade:'5B',en:'Geometry & model cars',zh:'几何与模型车'}
];
// Room activities follow the 2026 programme. Placement of the single
// stair and the order along the gallery are inferred within the shell.
export const upperLessons=[
  {id:'recipes',z:frontZ-10.27,no:201,grade:'6',en:'Recipes',zh:'食谱分享'},
  {id:'bridges',z:frontZ,no:204,grade:'3',en:'Bridges',zh:'桥梁结构'},
  {id:'news',z:frontZ+10.27,no:210,grade:'',en:'Student news',zh:'校园新闻'}
];
export const steps={begin:17.4,end:24.6,edge:1.76,rise:3.6,count:22};
export function stairRise(v){
  return steps.rise*Math.max(0,Math.min(1,(v-steps.begin)/(steps.end-steps.begin)));
}

export const studioDoors=[
  {id:'maker',x:340.75,z:frontZ+hallEnd[0]+.18,h:0,inside:true},
  {id:'art',x:340.75,z:frontZ+hallEnd[1]-.18,h:Math.PI,inside:true},
  {id:'drama',x:frontX+.25,z:frontZ+5.68,h:-Math.PI/2,inside:true}
];

// Cut the opening in both renderers without changing the courtyard or
// substituting a new footprint. Preserve the winding of the source wall.
export function internationalDoorWall(batch,a,b,n,bottom,top,base,col,
  coords=[[0,0],[1,0],[1,1],[0,1]],shade){
  if(a[0]!==frontX||b[0]!==frontX||Math.min(a[1],b[1])>=frontZ-1.04||
      Math.max(a[1],b[1])<=frontZ+1.04)return false;
  const d=Math.sign(b[1]-a[1])*1.04,l=frontZ-d,r=frontZ+d,floor=base+landing;
  function face(z,t,y,h){
    if(h>y)batch.quad([frontX,y,z],[frontX,y,t],[frontX,h,t],[frontX,h,z],n,coords,col,undefined,shade);
  }
  face(a[1],l,bottom,top);
  face(r,b[1],bottom,top);
  face(l,r,bottom,Math.min(top,floor));
  face(l,r,Math.max(bottom,floor+lintel),top);
  return true;
}
