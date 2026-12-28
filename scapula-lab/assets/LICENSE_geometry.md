# Anatomy geometry license and attribution

**BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan.**

These GLB geometry files are adaptations of the BodyParts3D 3.0 (20110915) STL derivatives distributed by **Kevin Mattheus Moerman**, downloaded from repository commit `2c83c698788cff57f6317bddcf712e7acfbea7d8`:

https://github.com/Kevin-Mattheus-Moerman/BodyParts3D/tree/2c83c698788cff57f6317bddcf712e7acfbea7d8

They and our geometry adaptations are made available under **Creative Commons Attribution-ShareAlike 2.1 Japan**:

https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en

Legal code: https://creativecommons.org/licenses/by-sa/2.1/jp/legalcode

The supplied upstream `LICENSE_content` is retained alongside these assets. The original BodyParts3D archive currently lists CC BY 4.0 (license page revised February 27, 2025), but the STL derivative repository used here explicitly supplies CC BY-SA 2.1 Japan. This distribution preserves that derivative license.

## Changes made

Selected 97 upper-body structures (adding bilateral pectoralis minor, rhomboid major/minor, levator scapulae, and serratus posterior superior/inferior); welded coincident STL vertices; applied quadric edge collapse simplification where recorded in `asset-manifest.json`; retained original coordinates and dimensions; assigned illustrative colors; and exported indexed GLB files. No anatomical features were invented, added, or repositioned. A bounds-change safeguard retains the original right seventh costal cartilage mesh. The GLBs store positions and indices; renderers should compute smooth vertex normals. Color does not represent measured muscle activation. The three GLBs contain the same atlas geometry organized together or by system; load `anatomy.glb` OR the combination of `bones.glb` and `muscles.glb`, not all three.

The mesh adaptation, per-mesh anatomical metadata, and derivative mesh files carry the same CC BY-SA 2.1 JP license. A separately authored viewer can credit and link this notice without implying endorsement by the source creators.

## Source publication

Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research. 2009;37(Database issue):D782–D785. https://doi.org/10.1093/nar/gkn613

Dataset: https://doi.org/10.18908/lsdba.nbdc00837-000

## Limits

This is an atlas representation of one adult male, not a model of the person using the viewer. The source geometry is intended for anatomical display and is not a validated biomechanical simulation. The serratus surfaces are not fully watertight. Source cartilage meshes contain small disconnected geometry; these were retained rather than silently repaired. Source accuracy, attachments, and clinical movement have not been independently validated. No muscle activation, tension, force, or exercise prescription is encoded in the GLB.
