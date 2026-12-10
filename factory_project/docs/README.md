# TYPELESS FATE — CNC Facility Multi-Directory Project

## Directory Structure
- `styles/` — Global HUD, tactical overlay, and responsive touch control CSS (`main.css`)
- `src/core/` — Shared orchestrator state & Web Audio SFX synthesizer
- `src/menu/` — 3D Start Screen & Tactical Inspection mode
- `src/world/materials/` — Procedural factory floor, window grid, and slab builders
- `src/world/facility/` — Storage racks, CNC cells, conveyors, gantry crane, forklifts, mezzanines, MEP ductwork, bay doors, and terminals
- `src/world/second_story/` — 2nd-story command deck & ramp connections
- `src/world/basement/` — Abandoned basement (`Y = -4.5 m`) and Pokémon-style doorway warp portals
- `src/world/desert_town/` — Moonlit desert terrain, Downtown City MegaKit GLTF buildings, streetlamps, and extraction props
- `src/weapons/typeblast/` — TypeBlast rifle mesh, mounted STELLAR reflex optic, and spring-damper viewmodel rig
- `src/entities/enemies/` — Enemy patrol/engage AI, hit-flinch, and impact sparks
- `src/gameplay/` — Player physics, combat/HUD, touch/keyboard input, and main animation loop
- `assets/models/` — Reconstructed OBJ/MTL/GLB/STL facility & optic meshes + MegaKit GLTF/BIN buildings
- `assets/manifests/` — Component JSON manifests
- `assets/previews/` — High-resolution orthographic & interior renders
- `docs/` — Reconstruction reports and architecture notes
- `scripts/` — `build_single_html.py` to bundle `styles/` and `src/` into `dist/TYPELESS_FATE_CNC_Facility.html`
- `dist/` — Self-contained single-file Canvas build
