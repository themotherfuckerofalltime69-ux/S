#!/usr/bin/env python3
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODULES = [
    'src/core/orchestrator.js',
    'src/menu/start_screen.js',
    'src/weapons/typeblast/rifle_data.js',
    'src/core/audio_sfx.js',
    'src/world/materials/textures_and_slabs.js',
    'src/world/facility/storage_and_cnc.js',
    'src/world/facility/conveyor_gantry_forklifts.js',
    'src/world/facility/terminals.js',
    'src/world/facility/mezzanines_and_stairs.js',
    'src/world/facility/mep_and_bay_doors.js',
    'src/world/second_story/upper_command.js',
    'src/world/basement/abandoned_basement.js',
    'src/world/basement/door_warps.js',
    'src/world/desert_town/desert_terrain.js',
    'src/world/desert_town/megakit_buildings.js',
    'src/world/desert_town/town_props_and_zones.js',
    'src/weapons/typeblast/rifle_mesh.js',
    'src/weapons/typeblast/stellar_sight.js',
    'src/weapons/typeblast/viewmodel_rig.js',
    'src/entities/enemies/enemy_ai.js',
    'src/gameplay/combat_and_hud.js',
    'src/gameplay/input_controls.js',
    'src/gameplay/game_loop.js',
]

with open(os.path.join(ROOT, 'index.template.html'), 'r', encoding='utf-8') as f:
    tpl = f.read()
with open(os.path.join(ROOT, 'styles/main.css'), 'r', encoding='utf-8') as f:
    css = f.read()

js_parts = []
for m in MODULES:
    with open(os.path.join(ROOT, m), 'r', encoding='utf-8') as f:
        js_parts.append(f.read())

out_html = tpl.replace('  <!-- STYLES_PLACEHOLDER -->', f'  <style>\n{css}  </style>')
out_html = out_html.replace('  <!-- SCRIPTS_PLACEHOLDER -->', f'  <script>\n{"".join(js_parts)}  </script>')

out_path = os.path.join(ROOT, 'dist/TYPELESS_FATE_CNC_Facility.html')
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(out_html)
print(f"Built {out_path} ({len(out_html)} bytes)")
