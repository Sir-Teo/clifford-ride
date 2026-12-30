// Start on the sidewalk, look back at the notice, then go through the
// paired entrance posts and follow the fountain walk to the lake.
require('./check-walk.cjs')({start:[384,864.28,0],bookmark:'sailwalk',
  path:[[376.9,864.28,true],[384,864.28],[384,853,true],[384,838],[384,821],[384,801,true]],
  min:77,max:78,limit:.11}).catch(e=>{console.error(e);process.exitCode=1});
