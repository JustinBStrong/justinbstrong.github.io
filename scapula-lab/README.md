# Scapula Lab

An interactive guide to serratus anterior and shoulder blade movement. Visit [Scapula Lab](https://justinbstrong.github.io/scapula-lab/) on GitHub Pages. From this directory, run `python3 -m http.server 4173 --bind 127.0.0.1` to preview it locally. No build is required. The interface always uses a light theme.

## Camera controls

- Choose **Rotate** or **Pan**, then drag with a mouse or one finger. Shift-drag temporarily switches modes.
- Scroll or pinch at the point you want to enlarge. Use two fingers together to pan on a touchscreen. Double-click or double-tap a landmark to center it and zoom in.
- The slider and − / + buttons zoom toward the scapula and serratus from a preset. After you reposition the camera they zoom around the area you chose. **Reset** restores the opening view.
- With the model focused, P and R select the drag mode, + and − adjust zoom, and 0 resets the view. Space toggles playback and the left and right arrow keys scrub the movement.

Use `node tools/camera-test.mjs` (Node 22.15 or later) to test camera math. To build an offline copy, run `python3 tools/offline.py` and open the resulting `Scapula-Lab.html` in a browser with WebGL. External video and study links still need a network connection.

## Evidence and limits

- Form guide uses authored examples for four drills. The exercise links in the guide lead to real Physitrack demonstrations. The examples isolate shoulder motion and omit the head, legs, hands and soft tissue. The opposite side is mirrored for the bilateral exercises. The body moves toward the wall during the slide, with a fixed forearm contact plane. During the plus, the wrist stays fixed while the thorax moves away from the handles. These joint configurations and timings have not been clinically validated. This is an educational tool. It cannot assess anyone’s form, diagnose a shoulder condition or measure muscle activity.
- Study means for the press and plus are normalized surface EMG from [13 participants](https://pmc.ncbi.nlm.nih.gov/articles/PMC4968519/). Color is a qualitative phase cue. The wall slide, punch and hug do not supply measured per-frame muscle data. See the in-app sources for the limits of each exercise comparison.
- Arm raises pair kinematics and simulated activation from the same time samples for a single participant. The right shoulder model has three serratus and four trapezius paths. Visible paths follow the model’s wrapped lines of action. These are simplified representations of large muscles. A nonzero estimate is not a clinical target.
- Anatomy is a separate static atlas. It retains the original spatial relationship of the chosen meshes. It represents a different person from the arm-raise data.

## Updating the assets

The checked-in data is sufficient to run the app. For numerical checks, use Python 3.11 with NumPy and SciPy and run `python tools/verify.py`. The checks cover dimensions, orientations, anatomical landmark trends, wrist constraints, forearm clearance, activation bounds and trial timing. Clinical assessment would require external review.

### OpenSim

The exporter uses Python 3.11, opensim 4.6, numpy 2.4.6 and scipy 1.17.1. Clone [rmr-solver](https://github.com/ComputationalBiomechanicsLab/rmr-solver) into `tools/rmr-solver` or set `RMR_PATH` to its checkout. Run `python tools/export.py` followed by `python tools/verify.py`.

- `tools/build.py` reads the CMC model and the corresponding states. It triangulates and scales the VTP meshes, then samples the wrapped muscle paths at 24 equal arc-length intervals.
- `tools/plan.py` prescribes joint motion for the drills and solves position constraints numerically, including the acromioclavicular joint. It does not solve for activation. The wall slide uses a portion of the published forward raise to guide blade movement.
- `tools/export.py` checks coordinate limits and joint constraints, then writes the poses, muscle paths and trial data. Arm raises use the authors’ CMC output sampled at approximately 25 frames per second. The UI interpolates between samples. The exercise pacing and instructional phases are authored separately in `lessons.js`.

The model and published data are adaptations of Belli et al. (2023), licensed CC BY 4.0. See [the included notice](assets/LICENSE_data.txt), [publication](https://pmc.ncbi.nlm.nih.gov/articles/PMC10688910/) and [original thoracoscapular model](https://pmc.ncbi.nlm.nih.gov/articles/PMC6856649/).

### Detailed anatomy

BodyParts3D © The Database Center for Life Science. Adapted from Kevin Mattheus Moerman’s STL conversion under CC BY-SA 2.1 Japan. See [attribution](assets/LICENSE_geometry.md), [license](assets/LICENSE_content) and [per-mesh sources](assets/asset-manifest.json).

Generate a separate working copy by running `python tools/atlas/fetch_meshes.py`, `python tools/atlas/convert.py` and `python tools/atlas/validate.py` in sequence. Dependencies include trimesh 5.2.6, fast_simplification 0.2.0, rtree 1.4.1, NumPy and SciPy. Review the resulting geometry and quality checks before replacing anatomy.glb, asset-manifest.json and geometry-validation.json in assets. The validation samples are one-way distances for selected meshes.

### Runtime

Three.js 0.180.0 and the accompanying loaders and controls use the [MIT license](vendor/THREE-LICENSE.txt). DM Sans is included under the [SIL Open Font License](assets/OFL.txt). No third-party scripts or fonts are loaded at runtime.
