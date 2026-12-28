# 02 — World and assets

Job: create a scene graph and reusable optimized assets using what already exists. Read only the 02-assets entries in sources.json; Blender and Bob are existing authoring routes. Verify rights, scale, coordinates, materials, collision proxies and GLB integrity; optimize glTF with approved version when necessary. Three.js is a renderer, not a procedural generator by itself. Prefer existing meshes, simple geometry and deterministic seeds. No paid generators by default.
Output: versioned manifest of asset IDs, source/rights, paths, units, byte sizes, bounding boxes, compression and fallback; scene graph and memory/triangle budgets. Gate: assets load locally and meet the agreed budget without external requests. Next: 03.
