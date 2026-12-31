const checkWalk=require('./check-walk.cjs');
const start=[84.457,813.627,0];
const path=[
  // Opposite gates 346 and 360 on 湖景二街.
  [84.457,809.4],[84.457,807.63,true],[84.457,813.627],
  [84.6,818.9],[84.6,820.74,true],[84.6,813.627,true,['Hujing 2nd Street']],
  // Follow 湖景路 around the hatched corner, outside the trees.
  [101.8,813.61],[111.81,813.605],[111.81,841.9],[112.3,846.284],[109.7,846.285],[104.3,844.09],
  // Three shorter stairs off the raised north pavement of 湖景一街.
  [101.8,844.095],[101.8,842.205,true],[101.8,844.095],
  [84.6,844.11],[84.6,842.22,true],[84.6,844.11],
  [67.4,844.12],[67.4,842.23,true],[67.4,844.12,true,['Hujing 1st Street']]
];
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:142.7,max:142.9,limit:.17})
  .catch(e=>{console.error(e);process.exitCode=1});
