#!/bin/bash
# A picture of scenes at several moments: tools/sheet.sh out.png "Bokeh|LUTs|AgX" 900,1900,2800,3900
# Three names fit on one picture. Several can run at the same time, because each gets its own Chrome profile.
here=$(cd "$(dirname "$0")" && pwd); profile=$(mktemp -d)
names=$(node -p 'encodeURIComponent(process.argv[1])' "$2")
google-chrome-stable --headless --allow-file-access-from-files --user-data-dir="$profile" --hide-scrollbars \
 --window-size=1552,1220 --screenshot="$1" "file://$here/sheet.html?n=$names&t=$3" 2>/dev/null
rm -rf "$profile"
