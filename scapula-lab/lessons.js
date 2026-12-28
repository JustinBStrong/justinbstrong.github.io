// Exercise lessons, phase cues, muscle sensation guides, compensation contrasts, and cited evidence.
// Qualitative phase shading (roles) illustrates mechanical contribution (not measured %MVIC EMG),
// except Push-up plus which additionally displays Gioftsos et al. (2016) group surface EMG means.

export const muscleGuide=[
 {
  id:'sa',layer:'sa',name:'Serratus anterior',color:'#e14d30',
  badge:'#1 Primary target',tone:'primary',
  what:'Broad 8–9 rib fan sheet wrapping from the side of your rib cage underneath the shoulder blade to its inner edge. Keeps the blade flush on the ribs, glides it forward (protraction), and drives overhead upward rotation and posterior tilt.',
  feel:'Side of the rib cage just below and slightly in front of your armpit (ribs 5–8), plus the lower corner of the shoulder blade wrapping smoothly outward and staying hugged to the ribs — not pinching toward the spine or hiking into the neck.',
  extra:'Three functional parts: Superior (ribs 1–2: rotation pivot) · Middle (ribs 2–4: protraction) · Inferior (ribs 5–8/9: largest driver of overhead upward rotation & posterior tilt).',
  atlasView:'oblique',
  atlasLayers:{sa:true,blade:true,ribs:true,arm:true,traps:false,rhomb:false,pmin:false,spost:false,near:false,opacity:.88}
 },
 {
  id:'traps',layer:'traps',name:'Trapezius (Lower, Mid & Upper)',color:'#2a72bd',
  badge:'Key partner · Lower & Mid',tone:'partner',
  what:'Three distinct regions. Lower and middle trapezius partner with serratus anterior to upwardly rotate, tilt back, and cleanly retract the blade. Upper trapezius assists elevation, but easily takes over as a shrug when serratus or lower trap lag.',
  feel:'Lower trap: mid-back diagonally between the lower inner blade edge and mid-spine (subtle anchor during overhead reach). Mid trap: straight between the blades on rows. Upper trap (watch out): top of the shoulder into the neck — if this tightens hard early, you are shrugging instead of rotating.',
  atlasView:'back',
  atlasLayers:{sa:true,blade:true,ribs:true,traps:true,arm:false,rhomb:false,pmin:false,spost:false,near:false,opacity:.85}
 },
 {
  id:'pmin',layer:'pmin',name:'Pectoralis minor',color:'#c97b1e',
  badge:'Watch for tightness',tone:'watch',
  what:'Deep anterior chest strap running from ribs 3–5 up to the coracoid process on the front of the scapula. When tight or overactive, it pulls the front of the scapula forward and down — tipping the blade into anterior tilt and lifting the lower corner off the ribs.',
  feel:'Deep in the front of your upper chest just beneath the outer collarbone/front shoulder. Notice if the front of the shoulder rolls forward or feels tight on wall slides, rows, or push-up plus — aim for open space across the front of the chest.',
  atlasView:'front',
  atlasLayers:{sa:true,blade:true,ribs:true,pmin:true,arm:false,traps:false,rhomb:false,spost:false,near:false,opacity:.85}
 },
 {
  id:'rhomb',layer:'rhomb',name:'Rhomboids & levator scapulae',color:'#7c52a8',
  badge:'Antagonists / balance',tone:'balance',
  what:'Attach along the inner border and upper corner of the scapula back to the spine and neck. Both retract and downwardly rotate the blade, directly opposing serratus anterior’s protraction and upward rotation.',
  feel:'Rhomboids: between the inner blade edge and upper-mid spine — should engage smoothly on row pulls and let go when reaching forward. Levator scapulae: upper inner blade corner up into the neck — watch for chronic upper-corner tightness fighting overhead upward rotation.',
  atlasView:'back',
  atlasLayers:{sa:true,blade:true,ribs:true,rhomb:true,arm:false,traps:false,pmin:false,spost:false,near:false,opacity:.85}
 },
 {
  id:'spost',layer:'spost',name:'Serratus posterior (Sup. & Inf.)',color:'#6c7f67',
  badge:'Not a scapula muscle',tone:'ignore',
  what:'Two thin back muscles (C7–T3 → ribs 2–5 and T11–L2 → ribs 9–12) that share the Latin word “serratus” (saw-toothed) solely because of their serrated rib attachments — they never attach to or move the scapula.',
  feel:'You do NOT need to target or try to feel these for scapular dyskinesis. They act on the ribs/spine (rib & proprioceptive role). Only serratus anterior stabilizes and moves the shoulder blade.',
  atlasView:'back',
  atlasLayers:{sa:true,blade:true,ribs:true,spost:true,arm:false,traps:false,rhomb:false,pmin:false,near:false,opacity:.80}
 },
 {
  id:'near',layer:'near',name:'Nearby arm movers (Lats, Pec major, Deltoid)',color:'#bc8580',
  badge:'Context / arm movers',tone:'context',
  what:'Larger superficial muscles that primarily move the upper-arm bone (humerus) rather than directly steering the scapula on the ribs — though tight lats or pec major can restrict overhead reach.',
  feel:'On overhead drills (wall slide, Arnold press), watch for tight lats (outer back below the armpit) pulling your rib cage into a flare or low-back arch instead of letting the scapula finish rotating upward.',
  atlasView:'oblique',
  atlasLayers:{sa:true,blade:true,ribs:true,near:true,arm:true,traps:false,rhomb:false,pmin:false,spost:false,opacity:.82}
 }
]

export const exercises={
 plus:{
  name:'Push-up plus',sub:'On handles · Sessions 3 & 7',short:'Sessions 3 & 7',duration:8,
  workoutAnchor:'push-up-plus',
  prompts:['Press through handles to straighten your arms.','Hold elbows straight. Notice the space between blades.','Push handles away so both blades wrap around the ribs.','Keep elbows straight as blades glide back under control.'],
  compTitle:'Shrug & medial-border winging',
  compNote:'Illustrative contrast (not a diagnosis): instead of protracting smoothly with slight upward rotation and posterior tilt, the shoulders hike toward the ears while the lower corners tip forward and lift off the ribs.',
  compLayers:{sa:true,traps:true,pmin:true,rhomb:false},
  muscles:[
   {layer:'sa',name:'Serratus anterior',badge:'Primary target',tone:'primary',feel:'Feel along the side of your ribs below the armpit (ribs 5–8) wrapping both blades forward and flush as your chest rises.'},
   {layer:'traps',name:'Upper trapezius',badge:'Avoid shrug',tone:'watch',feel:'Top of shoulder toward the neck — keep it quiet during the plus so you widen the upper back rather than hiking up.'},
   {layer:'pmin',name:'Pectoralis minor',badge:'Watch anterior tip',tone:'watch',feel:'Deep front upper chest — avoid rolling the fronts of your shoulders down toward the floor, which tips the lower blade tips off the ribs.'},
   {layer:'rhomb',name:'Rhomboids',badge:'Let glide apart',tone:'balance',feel:'Between spine and inner blade edges — allow them to lengthen smoothly during the plus instead of holding a pinch.'}
  ],
  svg:'<circle cx="33" cy="10" r="3.6"/><path d="m4 29 6-9 16-6 1 15m-5 0h10M3 33h33M14 19l-4 10"/>',
  phases:[
   ['Press',0,.14,'Push through the handles','Start near the lower-mid press. Keep your head aligned with your trunk as the elbows straighten. Serratus anterior is already active here while guiding the blades out of mild retraction.','Stopping the rep as soon as your elbows lock out, which skips the extra scapular reach.',{sa:.58}],
   ['Arms straight',.29,.34,'Pause at straight elbows','Your hands stay fixed on the handles. Switch to Above view and alternate between Arms straight and Plus to see the blades slide around the curved rib cage.','Bending and straightening the elbows again. Keep elbow angle locked for the plus.',{sa:.65}],
   ['Plus',.39,.625,'Spread and wrap the blades','Push the handles away while keeping elbows straight. Your chest rises slightly as serratus draws both blades around the ribs with gentle upward rotation and flush medial borders.','Hiking your shoulders toward your ears, dropping your head, or rounding the whole thoracic spine instead of gliding the blades.',{sa:1}],
   ['Return',.72,.87,'Let the blades glide back','Allow your chest to settle slightly between your shoulders with straight elbows. Serratus continues working eccentrically as it lengthens to keep the inner borders flush.','Dropping abruptly into the shoulders or clamping the blades hard together.',{sa:.62}]
  ],
  compRoles:[{sa:.58},{sa:.65},{sa:.24,uTrap:1,pmin:.95},{sa:.35,uTrap:.65,pmin:.6}],
  keys:[[0,0],[.32,.5],[.38,.5],[.61,1],[.72,1],[.93,.5],[1,.5]],
  demo:'scapular-push-up-plus',variant:'Physitrack · Floor version of the straight-arm plus. Your program uses handles.',
  fact:'In one study, serratus anterior activity rose substantially during the plus phase. Upper and lower trapezius decreased slightly, though both stayed active.',
  extra:'Group surface EMG means in 13 healthy men (%MVIC), averaged across support surfaces and hand positions. The study did not test push-up handles.',
  source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4968519/',sourceName:'Gioftsos et al. (2016) phase study'
 },
 wall:{
  name:'Wall slide',sub:'With lift-off · Sessions 2 & 5',short:'Sessions 2 & 5',duration:9,
  workoutAnchor:'wall-slide',
  prompts:['Face the wall with forearms shoulder-width and light pressure.','Slide up as lower blade tips sweep outward around the ribs.','Keep ribs steady. Tip upper blades back to clear the wall.','Touch the wall first, then slide down with smooth control.'],
  compTitle:'Upper-trap shrug & stalled tilt',
  compNote:'Illustrative contrast (not a diagnosis): shrugging upward and letting elbows flare stalls upward rotation and keeps the blades anteriorly tilted instead of tipping backward on lift-off.',
  compLayers:{sa:true,traps:true,pmin:true,rhomb:false},
  muscles:[
   {layer:'sa',name:'Serratus anterior (lower)',badge:'Primary target',tone:'primary',feel:'Side of ribs under the armpit — feel the lower tips of the blades sweeping outward and forward around the ribs as you slide up.'},
   {layer:'traps',name:'Lower trapezius',badge:'Key partner',tone:'partner',feel:'Mid-back below and inside the shoulder blades — engages strongly during Lift off to tip the top of the blades backward without rib flare.'},
   {layer:'pmin',name:'Pectoralis minor',badge:'Watch tightness',tone:'watch',feel:'Front upper chest — tightness here resists posterior tilt on Lift off and tempts you to arch your low back instead.'},
   {layer:'rhomb',name:'Levator & rhomboids',badge:'Avoid neck hike',tone:'balance',feel:'Upper inner corner into neck — stay relaxed so downward rotators don’t fight upward rotation overhead.'}
  ],
  svg:'<circle cx="14" cy="12" r="4"/><path d="M14 19v15m-4 1h9M14 21l13-8 2-9m6-2v35M14 21l14-1v-8"/>',
  phases:[
   ['Set up',0,.04,'Press lightly into the wall','Face the wall with forearms supported and ribs stacked over your pelvis. Use light pressure into the wall so serratus engages without shrugging.','Starting with the blades squeezed tightly back, which blocks smooth upward glide.',{sa:.48,lTrap:.4}],
   ['Slide',.12,.375,'Turn the lower tips outward','Slide upward with gentle pressure. Lower serratus and trapezius work as a force couple to turn the shoulder sockets upward and start tilting the blades posteriorly.','Pulling your shoulders down hard throughout the slide, or hiking them straight toward your ears.',{sa:.85,lTrap:.85}],
   ['Lift off',.48,.585,'Tip the upper blade back','Keep the lower tips hugged against the ribs as the upper edges tilt posteriorly (watch from Right view). Lift the forearms just clear of the wall without leaning back.','Arching your low back or flaring your ribs to manufacture a gap off the wall.',{sa:1,lTrap:1}],
   ['Return',.65,.81,'Touch down, then slide','Return your forearms to the wall first, then let the blades glide smoothly back down along the ribs as your elbows descend.','Dropping the arms abruptly or jamming the blades together on the way down.',{sa:.62,lTrap:.55}]
  ],
  compRoles:[{sa:.42,uTrap:.5},{sa:.28,uTrap:.95,pmin:.8},{sa:.22,uTrap:1,pmin:.92},{sa:.35,uTrap:.65}],
  keys:[[0,0],[.1,0],[.46,60/72],[.49,60/72],[.58,1],[.65,1],[.73,60/72],[.98,0],[1,0]],
  demo:'ghjt-flexion-wall-slides---lift-off',variant:'Physitrack · Forearm slide with a small lift-off at the top.',
  fact:'Serratus anterior works with trapezius to upwardly rotate and posteriorly tilt the scapula overhead. Surface EMG in serratus increased as the arm rose in a wall-slide study.',
  extra:'Hardwick et al. sampled 90°, 120° and 140° humeral elevation in 20 healthy adults. The study did not measure the extra lift-off; shading here is qualitative role emphasis.',
  source:'https://pubmed.ncbi.nlm.nih.gov/17193867/',sourceName:'Hardwick et al. (2006) wall-slide EMG'
 },
 punch:{
  name:'Cable punch',sub:'Final reach · Sessions 3 & 5',short:'Sessions 3 & 5',duration:6,
  workoutAnchor:'cable-punch',
  prompts:['Reach forward at shoulder height with torso quiet and square.','Keep elbow straight. Glide the blade around ribs for the reach.','Glide the blade back smoothly without pinching to the spine.'],
  compTitle:'Shoulder hike & anterior tip',
  compNote:'Illustrative contrast (not a diagnosis): hiking the shoulder up and tipping the blade anteriorly short-circuits smooth rib-hugging protraction and lets the lower corner wing backward.',
  compLayers:{sa:true,traps:true,pmin:true,rhomb:false},
  muscles:[
   {layer:'sa',name:'Serratus anterior (mid/lower)',badge:'Primary target',tone:'primary',feel:'Side of ribs under the armpit — feel the shoulder blade glide smoothly around your torso to carry the straight arm forward an extra inch or two.'},
   {layer:'traps',name:'Upper trapezius',badge:'Stay quiet',tone:'watch',feel:'Top of shoulder/neck — avoid shrugging to fake forward reach.'},
   {layer:'pmin',name:'Pectoralis minor',badge:'Avoid anterior roll',tone:'watch',feel:'Front of upper chest — reach from the ribs under the blade rather than rolling the front of the shoulder downward.'}
  ],
  svg:'<circle cx="10" cy="8" r="4"/><path d="M10 15v18m-5 2h10M10 17h22m-3-3h7v6h-7zM5 15v10"/>',
  phases:[
   ['Set up',0,.06,'Start with a long arm','Stand square with your arm forward near shoulder height and elbow already straight. Begin from a neutral, broad blade position.','Pinching the blade hard toward the spine before every rep.',{sa:.45}],
   ['Reach',.17,.51,'Punch from the shoulder blade','Keep the elbow straight and reach forward purely by gliding the blade around the ribs. Notice gentle coupled upward rotation keeping the lower tip flush against the thorax.','Rotating your torso, leaning forward, or shrugging your shoulder toward your ear.',{sa:1}],
   ['Return',.61,.82,'Control the return glide','Allow the blade to slide back smoothly along the ribs while keeping your arm long and chest facing forward.','Snapping the blade back into forceful retraction.',{sa:.6}]
  ],
  compRoles:[{sa:.45},{sa:.22,uTrap:1,pmin:.95},{sa:.35,uTrap:.65}],
  keys:[[0,0],[.15,0],[.47,1],[.61,1],[.95,0],[1,0]],
  demo:'single-arm-serratus-punch-in-standing',variant:'Physitrack · Standing unloaded reach. The 3D view omits cable resistance.',
  fact:'With the elbow already straight, scapular protraction is isolated from triceps press motion. Serratus anterior draws the medial border forward and keeps it flush on the chest wall.',
  extra:'Decker et al. measured middle serratus surface EMG during the serratus punch in 20 healthy adults. Shading here is qualitative role emphasis, not a cable EMG curve.',
  source:'https://pubmed.ncbi.nlm.nih.gov/10569366/',sourceName:'Decker et al. (1999) exercise EMG'
 },
 hug:{
  name:'Dynamic hug',sub:'Press-around · Session 7',short:'Session 7',duration:7,
  workoutAnchor:'dynamic-hug',
  prompts:['Start open below shoulder height with elbows softly bent.','Sweep both arms in a wide arc as if hugging a barrel.','Finish by wrapping both blades smoothly around the ribs.','Reopen smoothly as blades glide back along the ribs.'],
  compTitle:'Bunched shoulders & winging',
  compNote:'Illustrative contrast (not a diagnosis): shrugging upward and rolling the shoulders anteriorly during the hug lifts the inferior angles off the ribs instead of wrapping them smoothly around the chest.',
  compLayers:{sa:true,traps:true,pmin:true,rhomb:false},
  muscles:[
   {layer:'sa',name:'Serratus anterior',badge:'Primary target',tone:'primary',feel:'Side of ribs below the armpits — most noticeable in the final third of the arc as both blades wrap forward around the chest wall.'},
   {layer:'traps',name:'Upper trapezius',badge:'Stay quiet',tone:'watch',feel:'Top of shoulders — keep shoulders away from your ears as your hands come together.'},
   {layer:'pmin',name:'Pectoralis minor',badge:'Watch forward slump',tone:'watch',feel:'Front upper chest — don’t cave the chest inward; let the blades slide laterally around a tall rib cage.'},
   {layer:'rhomb',name:'Rhomboids',badge:'Controlled return',tone:'balance',feel:'Between the blades — gently release during the hug, then guide the blades smoothly back on reopen.'}
  ],
  svg:'<circle cx="20" cy="8" r="4"/><path d="M20 14v21M12 35h16M19 16C1 13 0 25 15 25m6-9c18-3 19 9 4 9M15 23v4m10-4v4"/>',
  phases:[
   ['Open',0,.065,'Open across the chest','Begin below shoulder height with a soft elbow bend. Let the blades start in light, comfortable retraction rather than locked back.','Clamping the blades rigidly together before starting the arc.',{sa:.38,rhomb:.62}],
   ['Arc forward',.13,.33,'Sweep around a wide arc','Bring the upper arms forward in a smooth horizontal arc while keeping elbow angle steady. Both blades begin gliding forward around the ribs.','Turning the movement into elbow extension or shrugging toward your ears.',{sa:.78}],
   ['Reach',.4,.535,'Wrap around the ribs','As the hands approach each other, finish with clear scapular protraction and slight upward rotation. Switch to Above view to see the blades wrap cleanly around the thorax.','Curling your thoracic spine forward just to touch the hands together.',{sa:1}],
   ['Return',.62,.81,'Reopen under control','Reverse the arc smoothly, allowing serratus to lengthen under control as the blades glide back toward the spine.','Letting the arms swing behind your torso or losing scapular contact.',{sa:.58,rhomb:.5}]
  ],
  compRoles:[{sa:.38},{sa:.32,uTrap:.8,pmin:.8},{sa:.22,uTrap:1,pmin:.95},{sa:.35,uTrap:.6}],
  keys:[[0,0],[.12,0],[.52,1],[.62,1],[.96,0],[1,0]],
  demo:'resisted-dynamic-hug',variant:'Physitrack · Resisted band version. The 3D view omits band resistance.',
  fact:'Pectoralis major adducts the upper arms horizontally while serratus anterior drives the finishing protraction wrap around the rib cage.',
  extra:'Decker et al. reported strong middle serratus EMG during dynamic hugs in 20 healthy adults. Shading here is qualitative role emphasis.',
  source:'https://pubmed.ncbi.nlm.nih.gov/10569366/',sourceName:'Decker et al. (1999) exercise EMG'
 },
 arnold:{
  name:'Arnold press',sub:'Overhead · Session 5',short:'Session 5',duration:8.5,
  workoutAnchor:'arnold-press',
  prompts:['Start in front rack with the blade broad and flush on ribs.','Rotate open to scapular plane as the socket turns upward.','Press overhead: upward rotation, posterior tilt & true ER.','Lower with control as the blade follows smoothly down.'],
  compTitle:'Shrug & under-rotated overhead',
  compNote:'Illustrative contrast (not a diagnosis): shrugging upward with stalled upward rotation and flat tilt leaves the shoulder socket facing forward/downward and the lower blade angle lagging off the ribs.',
  compLayers:{sa:true,traps:true,pmin:true,rhomb:false},
  muscles:[
   {layer:'sa',name:'Serratus anterior (lower)',badge:'Primary partner',tone:'primary',feel:'Side of ribs under the armpit — drives the lower tip of the blade around and upward so the socket points up overhead without pinching.'},
   {layer:'traps',name:'Lower & upper trapezius',badge:'Key partner',tone:'partner',feel:'Lower trap (mid-back) anchors posterior tilt & external rotation near lockout; upper trap assists smoothly rather than hiking early.'},
   {layer:'pmin',name:'Pectoralis minor',badge:'Watch overhead limit',tone:'watch',feel:'Front upper chest — tightness blocks posterior tilt at lockout and can push you to flare your ribs.'},
   {layer:'rhomb',name:'Rhomboids & levator',badge:'Eccentric return',tone:'balance',feel:'Inner blade to spine/neck — let them lengthen freely on the press; don’t pin the blade down and back.'}
  ],
  svg:'<circle cx="15" cy="9" r="3.8"/><path d="M15 15v19m-5 1h10M15 18l11-2 1-11M15 18l-8 4-1-8"/>',
  phases:[
   ['Front rack',0,.05,'Start broad and flush','Hold the elbow bent in front of the shoulder. Keep the blade resting broadly on the rib cage rather than pinched back or shrugged up.','Pinning the shoulder blade down and back at the bottom, which fights upward rotation as you press.',{sa:.5,lTrap:.4}],
   ['Open & press',.14,.36,'Open to the scapular plane','As the upper arm opens slightly forward of the frontal plane and begins pressing, serratus anterior and trapezius start rotating the glenoid upward.','Swinging the elbow far behind your body or shrugging immediately on initiation.',{sa:.85,lTrap:.82}],
   ['Lockout',.48,.62,'Upward rotation, tilt & ER','Near the top, watch three coupled motions: upward rotation, posterior tilt, and true scapular external rotation — the glenoid turns back toward the frontal plane (not "wrapping forward").','Flaring the ribs or leaning backward to fake overhead range when the scapula stops rotating.',{sa:1,lTrap:1}],
   ['Lower',.72,.88,'Controlled downward return','Guide the arm smoothly back into front rack while serratus and trapezius decelerate the blade’s return along the rib cage.','Letting the shoulder blade dump abruptly downward or wing off the ribs as the weight lowers.',{sa:.62,lTrap:.6}]
  ],
  compRoles:[{sa:.42,uTrap:.45},{sa:.28,uTrap:.95,pmin:.8},{sa:.2,uTrap:1,pmin:.92},{sa:.35,uTrap:.7}],
  keys:[[0,0],[.1,0],[.5,1],[.64,1],[.96,0],[1,0]],
  demo:'single-arm-shoulder-press-rotation%252f-arnold-press',variant:'Physitrack · Single-arm Arnold press. Note: scapular external rotation turns the socket back toward the frontal plane (distinct from protraction / "wrapping forward").',
  fact:'Bone-pin shoulder kinematics show substantial upward rotation and posterior tilt during arm elevation, with scapular external rotation emerging near the top of overhead reach.',
  extra:'Note for your workout program: "wrapping forward around the ribs" describes protraction/internal rotation, whereas scapular external rotation turns the glenoid less anteriorly. Shading is qualitative.',
  source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2841046/',sourceName:'Braman et al. (2009) overhead kinematics'
 },
 row:{
  name:'Cable row',sub:'Glide & retract · Sessions 2 & 4',short:'Sessions 2 & 4',duration:7.5,
  workoutAnchor:'rows',
  prompts:['Start long with blade freely protracted around the ribs.','Draw elbow back as rhomboids & mid-trap glide blade in.','Hold level retraction with quiet ribs and open front shoulder.','Return forward so serratus wraps the blade around the ribs.'],
  compTitle:'Anterior dump & upper-trap shrug',
  compNote:'Illustrative contrast (not a diagnosis): shrugging upward and tipping the blade anteriorly while pulling stops clean medial glide and lifts the lower blade corner backward.',
  compLayers:{sa:true,traps:true,rhomb:true,pmin:true},
  defaultLayers:{sa:true,traps:true,rhomb:true,pmin:false},
  muscles:[
   {layer:'rhomb',name:'Rhomboids (major & minor)',badge:'Primary retractor',tone:'balance',feel:'Between the inner blade border and spine — feel a smooth horizontal glide inward on Pull rather than a hard upward crunch.'},
   {layer:'traps',name:'Middle trapezius',badge:'Key partner',tone:'partner',feel:'Mid-upper back across the blades — pairs with rhomboids to retract level without shrugging into upper trap.'},
   {layer:'sa',name:'Serratus anterior',badge:'Eccentric & return',tone:'primary',feel:'Side of ribs under the armpit — stays active while lengthening on the pull to prevent winging, then wraps the blade smoothly forward on Return.'},
   {layer:'pmin',name:'Pectoralis minor',badge:'Avoid anterior dump',tone:'watch',feel:'Front upper chest — stop the pull before the front of your shoulder tips forward toward the cable.'}
  ],
  svg:'<circle cx="11" cy="9" r="3.8"/><path d="M11 15v19m-5 1h10M11 19l12 3 9-3M34 15v8"/>',
  phases:[
   ['Reach',0,.06,'Begin in free protraction','Let the arm reach forward at mid-rib height so serratus holds the blade broad and flush around the thorax before pulling.','Keeping the shoulder blade permanently locked back before you even begin the pull.',{sa:.88,rhomb:.3,mTrap:.3}],
   ['Pull',.15,.44,'Glide smoothly toward spine','Pull the elbow back along your side. Rhomboids and middle trapezius shorten to retract the blade cleanly along the ribs while serratus lengthens under eccentric control.','Hiking the shoulder toward your ear or rolling the front of the shoulder forward into anterior tilt.',{sa:.42,rhomb:1,mTrap:1}],
   ['Hold',.52,.60,'Level, broad retraction','Briefly hold the blade retracted and level against the rib cage without jamming it downward or arching your torso.','Over-pinching until the front of the shoulder tips forward.',{sa:.4,rhomb:.95,mTrap:.95}],
   ['Return',.68,.88,'Let serratus wrap forward','Extend the arm forward and let serratus anterior guide the blade smoothly back around the rib cage into full protraction.','Letting the weight yank the arm forward with a passive, winging shoulder blade.',{sa:.82,rhomb:.42,mTrap:.4}]
  ],
  compRoles:[{sa:.75,rhomb:.3},{sa:.25,uTrap:1,pmin:.92,rhomb:.45},{sa:.22,uTrap:1,pmin:.95,rhomb:.45},{sa:.32,uTrap:.7,pmin:.65}],
  keys:[[0,0],[.1,0],[.52,1],[.62,1],[.96,0],[1,0]],
  demo:'single-arm-low-row-in-stand',variant:'Physitrack · Single-arm standing row. The 3D view omits cable load to isolate the protraction-to-retraction glide.',
  fact:'Healthy rowing pairs concentric retraction (rhomboids & middle trapezius) with controlled eccentric lengthening of serratus anterior, followed by full protraction on the return.',
  extra:'Tap any muscle below to highlight it in 3D and watch the agonist/antagonist interplay around the medial border. Shading is qualitative role emphasis.',
  source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6849091/',sourceName:'Neumann & Camargo (2019) kinesiology'
 }
}
export const studies={
 flx:{name:'Forward raise',short:'Shoulder flexion',svg:'<circle cx="10" cy="10" r="4"/><path d="M10 16v18m-5 1h10M10 19 33 4M10 19l22 3"/>',text:'Follow the 8-slip serratus fan around the chest as the arm rises, and notice rhomboids and levator scapulae activating during the controlled lowering phase.'},
 abd:{name:'Side raise',short:'Shoulder abduction',svg:'<circle cx="18" cy="10" r="4"/><path d="M18 17v17m-5 1h10M7 28l11-10h18M18 18 31 3"/>',text:'Watch from behind as the scapula turns the glenoid upward. Compare middle vs. lower serratus and notice lower trapezius + rhomboid/levator timing across elevation and return.'}
}
export function position(keys,t){
 for(let i=1;i<keys.length;i++){
  const [a,x]=keys[i-1],[b,y]=keys[i]
  if(t<=b){const u=(t-a)/(b-a);return x+(y-x)*(u*u*(3-2*u))}
 }
 return keys.at(-1)[1]
}
