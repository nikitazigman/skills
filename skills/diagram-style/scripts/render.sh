#!/bin/bash
# Render one diagram in light and dark: render.sh path/to/diagram.mmd
# Writes diagram.light.png and diagram.dark.png next to the input.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
mmdc="$here/mmdc.sh -q -s 2"
in="$1"; base="${in%.mmd}"
$mmdc -t default -b white   -i "$in" -o "$base.light.png"
$mmdc -t dark    -b '#1e1e1e' -i "$in" -o "$base.dark.png"
echo "rendered $base.light.png $base.dark.png"
