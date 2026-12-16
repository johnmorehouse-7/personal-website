"""Convert https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json to SVG paths."""
import json
import sys
from pathlib import Path

atlas = json.loads(Path(sys.argv[1]).read_text())
sx, sy = atlas["transform"]["scale"]
tx, ty = atlas["transform"]["translate"]
arcs = []
for arc in atlas["arcs"]:
    x = y = 0
    points = []
    for dx, dy in arc:
        x += dx
        y += dy
        points.append(f"{x*sx+tx:.1f},{y*sy+ty:.1f}")
    arcs.append(points)

states = {}
for feature in atlas["objects"]["states"]["geometries"]:
    if feature["id"] in ("02","15"):
        continue
    polygons = feature["arcs"]
    if feature["type"] == "Polygon":
        polygons = [polygons]
    paths = []
    for polygon in polygons:
        for ring in polygon:
            pts = []
            for i in ring:
                line = arcs[i] if i >= 0 else arcs[~i][::-1]
                pts.extend(line[1:] if pts else line)
            paths.append("M"+" ".join(pts)+"Z")
    states[feature["id"]] = [feature["properties"]["name"], "".join(paths)]
Path("static/air/states.json").write_text(json.dumps(states))
