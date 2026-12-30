// Leave the pavement for the three tiled treads, then return via the same slot.
require('./check-walk.cjs')({
  start:[109.9,44.1,0],bookmark:'bike/109.9/44.1/0',
  path:[[115.4,44.1,true],[115.4,46.9],[118.6,46.9,true],
    [115.4,46.9],[115.4,44.1],[109.9,44.1,true]],min:22,max:24,limit:.18
});
