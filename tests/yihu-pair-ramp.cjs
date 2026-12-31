const start=[347.41,917.63,0],route=[[347.41,915,true],[347.41,913.719,true],[349,913.719],[354.09,913.719,true]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path:[...route,...route.slice(0,-1).reverse(),start.slice(0,2)],min:21,max:22,limit:.16})
