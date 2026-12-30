// Walk from the mirror turn past the entire north row, then come
// back through the gap beside the palm. Do not reset at the bend.
require('./check-walk.cjs')({
  start:[115.8,68.8,0],bookmark:'bike/115.8/68.8/0',
  path:[[118.18,79.3],[119,82.98,true],[121,82.98],[133,80.96],
    [176,80.93,true],[220.75,80.89],[225,82.9],[235,82.9,true],
    [225,82.9],[220.75,80.89],[176,80.93],[133,80.96],[123.6,82.5],[123.6,76.4,true]],
  min:248,max:251,limit:.17
});
