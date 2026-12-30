// Ring fork, both cones, the bollard gap and the service lane to 倚湖路.
const way=[[279.2,860],[279.2,865.98,true],[279.9,874.8],[279.91,877.93,true],
  [280.23,883],[280.91,887],[281.23,891],[281.06,893],[281.29,895.7,true],
  [281.94,903],[282,907],[281.3,914],[281,920,true]];
require('./check-walk.cjs')({start:[279.2,849.7,3.14],bookmark:'bike/279.2/849.7/3.14',
  path:[...way,...way.slice(0,-1).reverse(),[279.2,849.7,true]],min:140,max:143,limit:.15});
