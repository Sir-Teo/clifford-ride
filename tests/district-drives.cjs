// Run all ten local checks in one world per browser. For screenshots
// of the starting points run the individual checks separately.
require('./drive-fixture.cjs')('bike/407/-888.05/0',[
  require('./wonderland-queues.cjs'),
  require('./plaza-curve.cjs'),
  require('./haiqing-bays.cjs'),
  require('./west-apron-drive.cjs'),
  require('./hospital-aisle-drive.cjs'),
  require('./qingyi-rings-drive.cjs'),
  require('./road68-drive.cjs'),
  require('./road610-drive.cjs'),
  require('./west22-drive.cjs'),
  require('./avenue-aisle-drive.cjs')
],true,202);
