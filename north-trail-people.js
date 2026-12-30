// 2 May 2017, red-tiled shade between the north pool and the three
// canopies. Walk on the lake side of the posts, inside the low hedge.
export function northTrailPeople(add,circuit){
  for(const [start,top,s] of [[3.25,'#eee9ed',.96],[4.96,'#cb5b7e',.98]])
    add('northTrail',{...circuit(347.9,398.72,7.5,.59,1.04,start),
      eastWest:true,dodge:.18,day:true,dry:true,lift:.129},top,s);
}
