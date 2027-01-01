#!/bin/sh
# Build every surface file of the ride. PYTHON needs torch, numpy, pillow.
#   tools/ntc/library.sh SRC4K SRC8K OUT
set -e
here=$(dirname "$0")
run(){ "${PYTHON:-python3}" "$here/train.py" "$@"; }
run "$2" asphalt_04            "$3/concrete.ntc" --size 8192 --metres 4.04 --relief .005 --minutes ${MIN:-8} --settle 8
run "$1" clean_asphalt         "$3/asphalt.ntc"  --metres 2.1 --relief .004 --minutes ${MIN:-8}
run "$1" rectangular_paving    "$3/paving.ntc"   --metres 2   --relief .006 --minutes ${MIN:-8}
run "$1" white_plaster_02      "$3/plaster.ntc"  --metres 1   --relief .004 --minutes ${MIN:-8}
run "$1" leafy_grass           "$3/grass.ntc"    --metres 2   --relief .045 --minutes ${MIN:-8}
run "$1" clay_roof_tiles_03    "$3/rooftile.ntc" --metres 2.6 --relief .05  --minutes ${MIN:-8}
run "$1" japanese_camphor_bark "$3/bark.ntc"     --metres 1.8 --relief .02  --minutes ${MIN:-8}
