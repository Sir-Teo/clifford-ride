// From 翠湖二十三路, thread the angled bays and cross 二十五路.
// Use the narrower shared walk down to 二十六路, returning past
// the eastern pair of wings and the second break in the parking.
const checkWalk=require('./check-walk.cjs');
const start=[299.52,259.45,Math.PI];
const path=[
  [299.52,263.8,true],[299.48,278.64],[299.44,297.34,true],
  [293.83,297.32],[293.77,330.03,true],
  [359.89,330.17],[359.95,313.63,true],[359.96,297.47],
  [355.01,297.46],[355.09,259.59,true],start.slice(0,2)
];
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:273.3,max:273.5,limit:.095})
  .catch(e=>{console.error(e);process.exitCode=1});
