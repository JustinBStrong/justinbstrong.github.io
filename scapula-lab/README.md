# Scapula Lab

Interactive 3D guide to scapulothoracic mechanics and serratus anterior anatomy, built as a static light-theme web app.

## Study modes

- **Form guide** — Six exercises linked to the workout program (**Push-up plus**, **Wall slide with lift-off**, **Cable punch**, **Dynamic hug**, **Arnold press**, and **Cable row**) using coupled multi-DOF OpenSim thoracoscapular kinematics, paired with an illustrative **Proper form vs. Compensation** toggle (contrasting flush rib-hugging glide against upper-trap shrugging, anterior tilt, and medial-border winging) and real Physitrack demonstration links.
- **Arm raises** — Synchronized OpenSim inverse kinematics and published **Rapid Muscle Redundancy (RMR) solver with glenohumeral joint stability** estimates from Belli et al. (2023) across 11 scapulothoracic muscles (serratus anterior lower/middle/upper, trapezius 4 divisions, rhomboid major/minor, levator scapulae, and pectoralis minor) for unloaded and 2 kg flexion/abduction trials.
- **Anatomy** — Static 97-structure **BodyParts3D** adult reference atlas including serratus anterior, serratus posterior superior & inferior (clearly distinguished from serratus anterior), pectoralis minor, rhomboids major & minor, levator scapulae, trapezius, superficial muscles, and upper skeleton.

## Navigation

- Use **Rotate** or **Pan** to choose single-drag behavior, scroll or pinch to zoom around the cursor, or double-click / double-tap a landmark to focus.
- Keyboard shortcuts when the viewer is focused: `R` (rotate), `P` (pan), `+` / `−` (zoom), `0` (reset), `Space` (play/pause), `←` / `→` (scrub).
- Run `node tools/camera-test.mjs` (Node 22.15+) for camera projection tests and `python tools/verify.py` for OpenSim & atlas validation. Run `python3 tools/offline.py` to build a standalone `Scapula-Lab.html`.

## Evidence & limits

- The six Form guide drills and their Compensation contrasts are authored OpenSim kinematics with enforced acromioclavicular joint constraints and thoracic-ellipsoid gliding; they have **not been independently clinically validated**.
- In the animated views, the 8-slip serratus anterior fan sheet is interpolated continuously across OpenSim’s 3 wrapped lines of action (`SerratusAnterior_S`, `_M`, `_I`) and projected onto the OpenSim `Thorax` wrap ellipsoid; toggle *3 OpenSim paths only* in Anatomy layers to inspect the raw solver lines, or switch to **Anatomy** for the static BodyParts3D human scan mesh.
- Push-up plus displays group surface EMG means (%MVIC) from [Gioftsos et al. (2016)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4968519/). Across the other drills and Compensation contrasts, muscle brightness is qualitative mechanical-role shading rather than measured EMG.
- Arm raises use adapted CC BY 4.0 data from [Belli et al. (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10688910/) on the thoracoscapular model of [Seth et al. (2019)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6856649/). See `assets/LICENSE_data.txt`.
- Anatomy meshes are adapted from BodyParts3D © The Database Center for Life Science via Kevin Mattheus Moerman’s STL conversion under CC BY-SA 2.1 Japan. See `assets/LICENSE_geometry.md` and `assets/asset-manifest.json`.
