// Follow the pink apron to the restroom marker and turn back from the first bay.
require('./check-walk.cjs')({start:[501.3,862,Math.PI/2],bookmark:'bike/501.3/862/1.5708',
  path:[[509.4,862,true],[510.3,863.75],[518.47,863,true],[521.5,862.5],
    [518.47,863],[510.3,863.75],[509.4,862],[501.3,862,true]],
  min:42,max:43,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
