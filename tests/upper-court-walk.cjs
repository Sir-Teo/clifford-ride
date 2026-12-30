const checkWalk=require('./check-walk.cjs');
// Start at the courtyard camera, walk each long court, then cross under the motto.
const start=[308.4,-232.6,0];
const path=[[312.1,-232.6],[312.1,-243.1],[306.28,-243.1],[306.28,-232.6],
  [300.45,-232.6],[300.45,-243.1],[301,-247.64],[311.55,-247.64,true],[308.4,-232.6]];
const length=path.reduce((sum,[x,z],i)=>{
  const [a,b]=path[i-1]||start;
  return sum+Math.hypot(x-a,z-b);
},0);
checkWalk({campus:'upperyard',start,path,min:length-.1,max:length+.1}).catch(e=>{console.error(e);process.exitCode=1});
