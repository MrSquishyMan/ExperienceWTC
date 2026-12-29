# Scanned materials

Made by `tools/materials/scan_import.py` from Poly Haven scans (https://polyhaven.com, CC0: public domain). Powered by Poly Haven.

| files | source | author |
|---|---|---|
| steel_primer_* | Green Metal Rust (recoloured to red-oxide primer) | Rob Tuytel |
| concrete_* | Concrete Wall 006 (calibrated, tie holes filled): the slurry wall | Charlotte Baglioni (photography), Dario Barresi (processing) |
| rock_* | Rock Face 04 | Dimitrios Savva |
| fill_* | Brown Mud Dry | Rob Tuytel |
| filter_stone_* | Gravel Floor 02 | Jenelle van Heerden, Dimitrios Savva |
| concrete_rough_* | Rough Concrete | Dimitrios Savva |
| slab_trowel_* | Brushed Concrete | Dimitrios Savva, Dario Barresi |
| cmu_* | Concrete Block Wall (taken to grey) | Charlotte Baglioni |
| cmu_plain_*, cmu_paint_* | cmu_a with a relief of plain block made by `tools/materials/unreal_scans.py`; the same under paint | as cmu |
| checker_* | checkered floor plate, made by `tools/materials/unreal_scans.py checker` | |
| sfrm_* | sprayed mineral fibre, made by the project's own scripts (page_textures.py, unreal_scans.py) | |

`_a` albedo (sRGB), `_n` normal (OpenGL), `_d` R = ambient occlusion, G = roughness; rows bottom-up. `scans.json`: what the import did.

**The letters** (`assets/page/letters.webp`, `unreal/letters.png`, `data/letters.json`; v2.20.6, `tools/plans/letter_sheet.py`): made from Roboto Bold (Christian Robertson, Google; Apache License 2.0), read from the Unreal Engine install.
