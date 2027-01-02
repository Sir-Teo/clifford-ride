#!/bin/sh
# Build every surface file of the ride. PYTHON needs torch, numpy, pillow.
#   tools/ntc/library.sh SRC4K OUT
set -e
here=$(dirname "$0")
run(){ "${PYTHON:-python3}" "$here/train.py" "$@"; }
run "$1" asphalt_04            "$2/concrete.ntc" --metres 4.04 --relief .005 --minutes ${MIN:-8}
run "$1" clean_asphalt         "$2/asphalt.ntc"  --metres 2.1 --relief .004 --minutes ${MIN:-8}
run "$1" rectangular_paving    "$2/paving.ntc"   --metres 2   --relief .006 --minutes ${MIN:-8}
run "$1" white_plaster_02      "$2/plaster.ntc"  --metres 1   --relief .004 --minutes ${MIN:-8}
run "$1" leafy_grass           "$2/grass.ntc"    --metres 2   --relief .045 --minutes ${MIN:-8}
run "$1" clay_roof_tiles_03    "$2/rooftile.ntc" --metres 2.6 --relief .05  --minutes ${MIN:-8}
run "$1" japanese_camphor_bark "$2/bark.ntc"     --metres 1.8 --relief .02  --minutes ${MIN:-8}
