// The cue for each phase stays paired with its corresponding pose.
export const exercises={
 plus:{
  name:'Push-up plus',sub:'On handles · Sessions 3 & 7',short:'Sessions 3 & 7',duration:8,
  prompts:['Press through the handles to straighten your arms.','Hold the elbows still. Look at the gap between the blades.','Keep the elbows straight. Push the handles away until your upper back widens.','Keep your elbows straight as the blades glide back along the ribs.'],
  svg:'<circle cx="33" cy="10" r="3.6"/><path d="m4 29 6-9 16-6 1 15m-5 0h10M3 33h33M14 19l-4 10"/>',
  phases:[
   ['Press',0,.14,'Push through the handles','Start near the top of the push-up. Keep your head in line with your trunk as your elbows straighten. Serratus is already working here.','Finishing the rep as soon as the elbows straighten. That skips the extra shoulder-blade reach.'],
   ['Arms straight',.29,.34,'Pause at straight elbows','Your hands stay put. Choose Above, then switch between Arms straight and Plus. Watch how the inner edges of the blades move away from the spine.','Bending and straightening the elbows again. Keep the elbow angle steady for the plus.'],
   ['Plus',.39,.625,'Spread the blades','Keep pushing the handles away. Your chest rises a little as both blades glide apart around the ribs. Serratus helps the inner edges stay close to the chest wall.','Dropping your head or curling your whole spine to get extra height. Think of widening your upper back.'],
   ['Return',.72,.87,'Let the blades glide back','Let your chest settle slightly between your shoulders with the elbows still straight. Serratus can keep working as it lengthens to control the return.','Letting the chest drop abruptly or squeezing the blades hard together.']
  ],
  keys:[[0,0],[.32,.5],[.38,.5],[.61,1],[.72,1],[.93,.5],[1,.5]],
  demo:'scapular-push-up-plus',variant:'Physitrack · Floor version of the straight-arm plus. Your program uses handles.',
  fact:'In one study, serratus activity rose during the plus. Upper and lower trapezius activity fell, but both stayed active.',
  extra:'Average surface EMG in 13 men, relative to each muscle’s maximum isometric test. The study used different hand positions and supports.',
  source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4968519/',sourceName:'See the phase comparison',
  focus:'Follow the blade’s inner edge as the chest rises.'
 },
 wall:{
  name:'Wall slide',sub:'With lift-off · Sessions 2 & 5',short:'Sessions 2 & 5',duration:9,
  prompts:['Face the wall. Press your forearms lightly against it.','Slide up. Watch the lower tips turn outward as the sockets turn up.','Let the tops of the blades tip back. Lift the forearms slightly with your ribs steady.','Touch the wall again, then slide down with control.'],
  svg:'<circle cx="14" cy="12" r="4"/><path d="M14 19v15m-4 1h9M14 21l13-8 2-9m6-2v35M14 21l14-1v-8"/>',
  phases:[
   ['Set up',0,.04,'Press lightly into the wall','Face the wall with your forearms supported and your elbows bent. Keep your ribs over your pelvis. Use just enough pressure to keep contact.','Starting with the blades squeezed back. Give them room to move around the ribs.'],
   ['Slide',.12,.375,'Let the lower tips turn out','Slide up with light forearm pressure. Serratus and trapezius work together to turn the sockets upward. Watch the gold dots move away from the spine.','Pulling your shoulders down throughout the slide. Some elevation is normal as the arms rise.'],
   ['Lift off',.48,.585,'Lift a little, without leaning','Keep the lower tips close to the ribs as the upper edges tilt back. Lift the forearms just clear of the wall. Select Right to see the gap.','Lifting your chest or arching your low back to create the gap. Keep the lift small.'],
   ['Return',.65,.81,'Touch down, then slide','Bring the forearms back to the wall first. Let the blades follow the arms down while keeping the movement smooth.','Pulling the blades together or letting the arms drop away from the wall.']
  ],
  keys:[[0,0],[.1,0],[.46,100/112],[.49,100/112],[.58,1],[.65,1],[.73,100/112],[.98,0],[1,0]],
  demo:'ghjt-flexion-wall-slides---lift-off',variant:'Physitrack · Forearm slide with a small lift-off at the top.',
  fact:'Serratus works with the trapezius to turn the blade upward. Electrical activity in serratus increased as the arm rose in a wall-slide study.',
  extra:'Researchers sampled 90°, 120° and 140° in 20 healthy people. The study did not measure the extra lift-off. The angles describe the research setup.',
  source:'https://pubmed.ncbi.nlm.nih.gov/17193867/',sourceName:'Read the wall-slide study'
 },
 punch:{
  name:'Cable punch',sub:'Final reach · Sessions 3 & 5',short:'Sessions 3 & 5',duration:6,
  prompts:['Reach forward at shoulder height. Keep your chest facing ahead.','Keep your elbow straight. Let the blade glide around your ribs for the last inch.','Bring the blade back smoothly without pinching it toward the spine.'],
  svg:'<circle cx="10" cy="8" r="4"/><path d="M10 15v18m-5 2h10M10 17h22m-3-3h7v6h-7zM5 15v10"/>',
  phases:[
   ['Set up',0,.06,'Start with the arm long','Stand square with your arm reaching forward near shoulder height. Start from a comfortable blade position. This view isolates the final part of the punch.','Pulling the shoulder blade back hard before you reach.'],
   ['Reach',.17,.51,'Reach from the blade','Keep your elbow straight and reach a little farther. Serratus draws the blade around the ribs, carrying the arm forward. Watch the gold dot from above.','Turning your chest, leaning forward, or reaching by straightening a bent elbow. The change should be small.'],
   ['Return',.61,.82,'Bring the shoulder back','Let the blade return slowly along the ribs. Keep your arm long and your chest facing forward.','Overdoing the return by forcefully pinching the blade toward your spine.']
  ],
  keys:[[0,0],[.15,0],[.47,1],[.61,1],[.95,0],[1,0]],
  demo:'single-arm-serratus-punch-in-standing',variant:'Physitrack · Unloaded version of the reach. The animation omits cable resistance.',
  fact:'Serratus helps draw the shoulder blade forward around the chest. With the elbow already straight, the extra reach is easier to see.',
  extra:'Surface EMG showed serratus recruitment during a serratus punch in 20 healthy participants. The study does not give an activation curve for your cable setup.',
  source:'https://pubmed.ncbi.nlm.nih.gov/10569366/',sourceName:'Read the exercise comparison'
 },
 hug:{
  name:'Dynamic hug',sub:'Press-around · Session 7',short:'Session 7',duration:7,
  prompts:['Keep the elbows soft. Start with your arms open and your trunk still.','Sweep the arms around as if hugging a large ball.','Reach around the ribs with both blades. Keep your chest steady.','Let your blades glide back as you slowly reopen your arms.'],
  svg:'<circle cx="20" cy="8" r="4"/><path d="M20 14v21M12 35h16M19 16C1 13 0 25 15 25m6-9c18-3 19 9 4 9M15 23v4m10-4v4"/>',
  phases:[
   ['Open',0,.065,'Begin with space across the chest','Start with the arms open below shoulder height, elbows slightly bent. Keep your trunk still. The blades can move a little toward the spine.','Forcing the shoulder blades back and holding them there.'],
   ['Arc forward',.13,.33,'Sweep both arms forward','Picture your arms curving around a large ball. Keep a soft bend at the elbows while your shoulder blades move around the chest.','Turning the movement into elbow straightening or letting the shoulders bunch toward your ears.'],
   ['Reach',.4,.535,'Finish by wrapping around','As the arms come together, let serratus carry the blades around the sides of your ribs. Keep your chest steady. Watch the last bit of movement from above.','Trying to touch the hands by rounding your whole back. Look for movement along the side of the ribs.'],
   ['Return',.62,.81,'Reopen smoothly','Reverse the arc. Allow the shoulder blades to follow the arms back toward the spine.','Losing control as the arms open or pulling them behind your body.']
  ],
  keys:[[0,0],[.12,0],[.52,1],[.62,1],[.96,0],[1,0]],
  demo:'resisted-dynamic-hug',variant:'Physitrack · Resisted band version. The 3D view shows the arm path without equipment.',
  fact:'The chest muscles bring the upper arms together while serratus helps carry the blades forward. Watch both actions from above.',
  extra:'Researchers recorded middle serratus activity during dynamic hugs. The evidence supports recruitment during the exercise, without specifying an on/off point.',
  source:'https://pubmed.ncbi.nlm.nih.gov/10569366/',sourceName:'Read the exercise comparison'
 }
}
export const studies={
 flx:{name:'Forward raise',short:'Shoulder flexion',svg:'<circle cx="10" cy="10" r="4"/><path d="M10 16v18m-5 1h10M10 19 33 4M10 19l22 3"/>',text:'As the arm moves forward and up, follow the bottom of the blade around the chest. The clavicle and blade move together. Compare this free raise with the supported wall slide.'},
 abd:{name:'Side raise',short:'Shoulder abduction',svg:'<circle cx="18" cy="10" r="4"/><path d="M18 17v17m-5 1h10M7 28l11-10h18M18 18 31 3"/>',text:'Watch from behind as the blade turns the shoulder socket upward. Compare the middle and lower serratus paths on the way up and down. Their estimated activity changes at different times.'}
}
export function position(keys,t){
 for(let i=1;i<keys.length;i++){
  const [a,x]=keys[i-1], [b,y]=keys[i]
  if(t<=b){const u=(t-a)/(b-a);return x+(y-x)*(u*u*(3-2*u))}
 }
 return keys.at(-1)[1]
}
