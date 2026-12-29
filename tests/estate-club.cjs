// Walk around both sides of the waiting shelter and bridge island,
// visit the B1 frontage and turn onto the existing clock forecourt.
require('./check-walk.cjs')({start:[628,-818,0],min:94,max:95,limit:.06,path:[
  [628,-828,true],[628,-834.86],[632.58,-834.86,true],[632.58,-827.8],
  [632.58,-821,true],[632.58,-816],[628,-816],[628,-813.28],
  [623.67,-813.28],[623.67,-828.78,true],[628,-828.78],[628,-813],
  [629.5,-808.7,true],[632,-808.7]
]}).catch(e=>{console.error(e);process.exitCode=1});
