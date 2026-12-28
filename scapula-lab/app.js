import {Viewer} from './viewer.js'
import {exercises,studies,muscleGuide,position} from './lessons.js'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)]
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
const names=[
 'Mid trapezius','Upper trap · blade','Lower trapezius','Upper trap · clavicle',
 'Lower serratus','Middle serratus','Upper serratus',
 'Rhomboid minor','Rhomboid major','Levator scapulae','Pectoralis minor'
]
const barGroups=[
 {title:'Serratus anterior',indices:[4,5,6],color:'#b83a22'},
 {title:'Trapezius',indices:[1,3,0,2],color:'#2464a6'},
 {title:'Scapular stabilizers & antagonists',indices:[8,7,9,10],color:'#6e459a'}
]
const layerNames={
 sa:['Serratus anterior','#e14d30'],
 blade:['Scapula','#179d86'],
 traps:['Trapezius','#2a72bd'],
 rhomb:['Rhomboids & levator','#7c52a8'],
 pmin:['Pectoralis minor','#c97b1e'],
 spost:['Posterior serratus (other)','#6c7f67'],
 arm:['Arms & clavicles','#c6a362'],
 ribs:['Ribs & spine','#ae9e83'],
 near:['Nearby muscles','#bd8a86']
}
const params=new URLSearchParams(location.search)
const isEmbed=params.get('embed')==='1'
if(isEmbed)document.documentElement.classList.add('embed')
const validModes=new Set(['practice','research','atlas'])
const validEx=new Set(Object.keys(exercises))
const validTrials=new Set(Object.keys(studies))
let mode=validModes.has(params.get('mode'))?params.get('mode'):'practice'
let ex=validEx.has(params.get('ex'))?params.get('ex'):'plus'
let variant=params.get('variant')==='comp'?'comp':'good'
let trial=validTrials.has(params.get('trial'))?params.get('trial'):'flx'
let load=params.get('load')==='21'?'21':'01'
let side='right',running=false,loop=true,t=0,step=-1,token=0,view,active=exercises[ex],phases,last=0,duration,draw=true,ready=false,selected=-1,focusedMuscle=null,atlasCard='sa'
let config={sa:true,blade:true,traps:false,rhomb:false,pmin:false,spost:false,arm:true,ribs:true,near:false,solverPaths:false,opacity:1}
function rangeFill(e){e.style.setProperty('--val',100*(e.value-e.min)/(e.max-e.min)+'%')}
function setPlay(on){
 running=on;last=performance.now()
 $('play').setAttribute('aria-label',on?'Pause':'Play')
 $('play').innerHTML='<svg viewBox="0 0 24 24" fill="currentColor">'+(on?'<path d="M5 3h5v18H5zm9 0h5v18h-5z"/>':'<path d="M6 2v20l16-10Z"/>')+'</svg>'
}
function play(){
 if(!ready||mode==='atlas')return
 if(!running&&t>=.999)t=0
 setPlay(!running);draw=true
}
function choose(what){if(!ready)return;setPlay(false);t=what;draw=true}
function menu(id,items){
 $(id).innerHTML=Object.entries(items).map(([k,x])=>'<button class="choice" data-key="'+k+'"><svg viewBox="0 0 40 40" aria-hidden="true">'+x.svg+'</svg><span>'+x.name+'<small>'+x.short+'</small></span></button>').join('')
 $(id).onclick=e=>{
  const button=e.target.closest('button');if(!button)return
  if(id==='exercises'){ex=button.dataset.key;variant='good'}
  else trial=button.dataset.key
  start()
 }
}
function showLayerControls(){
 const atlas=mode==='atlas'
 const entries=Object.entries(layerNames).filter(([k])=>atlas||(k!=='near'&&k!=='spost'))
 $('layerList').innerHTML=entries.map(([k,[label,color]])=>
  '<label class="layer"><i style="--color:'+color+'"></i>'+(k==='arm'&&!atlas?'Arm & clavicle':label)+'<input data-layer="'+k+'" type="checkbox" '+(config[k]?'checked':'')+'></label>'
 ).join('')+(atlas?'':'<label class="layer sublayer"><i style="--color:#b83a22"></i>3 OpenSim paths only<input data-layer="solverPaths" type="checkbox" '+(config.solverPaths?'checked':'')+'></label>')
 $('opacity').value=100*config.opacity;$('fadeVal').textContent=Math.round(config.opacity*100)+'%';rangeFill($('opacity'))
 view.layers(config);options()
}
function resetLayers(){
 const isComp=mode==='practice'&&variant==='comp'
 const defs=mode==='practice'?(isComp?active.compLayers:active.defaultLayers):null
 config={
  sa:true,blade:true,
  traps:mode==='research'||!!defs?.traps,
  rhomb:mode==='research'||!!defs?.rhomb,
  pmin:!!defs?.pmin,
  spost:false,
  arm:true,ribs:true,near:false,solverPaths:false,opacity:1
 }
 showLayerControls()
}
function options(){
 pressed($('labels'),view.markers);pressed($('compare'),view.compare);pressed($('focus'),view.close)
 $('focus').textContent=view.close?'Full view':'Blade close-up'
 $('compare').textContent='Trace blade tip'
 $('compare').title=view.plus?'Trace follows the lower corners of the blades relative to the rib cage. The outline marks the straight-arm position.':'Trace follows the lower corner of the blade relative to the rib cage. The outline marks the starting position.'
 $('traceKey').hidden=!view.compare||mode==='atlas'||!config.blade
 $('traceKey').classList.toggle('comp',mode==='practice'&&variant==='comp')
 $('traceText').textContent=(mode==='practice'&&variant==='comp'?'Compensated tip path':view.plus?'Blade tips from straight elbows':'Blade tip path from start')
 pressed($('loop'),loop)
 $('loop').title=view.plus?'Loop only the straight-arm plus after the first press':'Repeat movement'
 for(const b of all('[data-variant]'))pressed(b,b.dataset.variant===variant)
}
function matrix(){
 const rows=[['','Press','Plus'],['Serratus','49.2%','75.9%'],['Upper trap','30.2%','24.1%'],['Lower trap','9.8%','4.1%']]
 return '<div class="matrix" aria-label="Study group mean electrical activity during the press and plus">'+rows.map((row,i)=>row.map((value,j)=>'<span data-col="'+j+'" class="'+(i===0?'h':j===0?(i===1?'sa':''):'number')+'">'+value+'</span>').join('')).join('')+'</div>'
}
function guide(){
 $('program').href='https://justinbstrong.github.io/workout/#'+active.workoutAnchor
 const fullLink=$('openFull')
 if(fullLink){
  const u=new URL('./index.html',location.href)
  u.searchParams.set('mode',mode)
  if(mode==='practice')u.searchParams.set('ex',ex)
  else if(mode==='research'){u.searchParams.set('trial',trial);u.searchParams.set('load',load)}
  fullLink.href=u.toString()
 }
 $('video').href=$('demo').href='https://us.physitrack.com/home-exercise-video/'+active.demo
 $('video').title=active.variant;$('variant').textContent=active.variant
 const isComp=variant==='comp'
 $('compBanner').hidden=!isComp
 if(isComp){
  $('compTitle').textContent=active.compTitle
  $('compText').textContent=active.compNote
 }
 $('muscleNotes').innerHTML='<h3>Muscles &amp; where to feel it</h3><p class="note" style="margin-bottom:9px">Tap any muscle to show and highlight it in 3D. Sensation cues are general patterns, not personal EMG measurements.</p>'+
  active.muscles.map(m=>'<button class="muscleRow" data-focus="'+m.layer+'" aria-pressed="'+(focusedMuscle===m.layer)+'"><span class="mHead"><i style="--color:'+layerNames[m.layer][1]+'"></i><strong>'+m.name+'</strong><span class="badge '+m.tone+'">'+m.badge+'</span></span><span class="mFeel">'+m.feel+'</span></button>').join('')
 $('evidence').innerHTML='<h3>How serratus engages</h3><p>'+active.fact+'</p>'+(ex==='plus'?matrix():'')+'<div class="note" style="margin-top:9px">'+active.extra+'</div><a href="'+active.source+'" target="_blank" rel="noopener">'+active.sourceName+'</a>'
}
function renderAtlasGuide(){
 $('atlasGuide').innerHTML=muscleGuide.map(m=>'<button class="atlasCard" data-atlas-card="'+m.id+'" aria-pressed="'+(atlasCard===m.id)+'"><span class="mHead"><i style="--color:'+m.color+'"></i><strong>'+m.name+'</strong><span class="badge '+m.tone+'">'+m.badge+'</span></span><span class="mWhat">'+m.what+'</span><span class="mFeel"><strong>Where to feel / watch:</strong> '+m.feel+'</span>'+(m.extra?'<span class="mExtra">'+m.extra+'</span>':'')+'</button>').join('')
}
function focusExerciseMuscle(layer){
 focusedMuscle=focusedMuscle===layer?null:layer
 view.focusCat=focusedMuscle
 if(focusedMuscle)config[focusedMuscle]=true
 showLayerControls()
 all('.muscleRow').forEach(b=>pressed(b,b.dataset.focus===focusedMuscle))
 draw=true
}
function focusAtlasCard(id){
 const item=muscleGuide.find(m=>m.id===id)
 if(!item)return
 atlasCard=id
 Object.assign(config,item.atlasLayers)
 view.focusCat=item.layer
 showLayerControls()
 view.close=false;view.view(item.atlasView);options()
 all('.atlasCard').forEach(b=>pressed(b,b.dataset.atlasCard===id))
}
function muscleColor(j){return j>=4&&j<=6?'#b83a22':j<=3?'#2464a6':j<=9?'#6e459a':'#b86e14'}
function profile(){
 const j=selected===-1?5:selected,data=view.frames
 const col=muscleColor(j)
 const points=data.map((fr,i)=>[i*240/(data.length-1),69-fr.a[j]*65].join(',')).join(' ')
 $('profile').innerHTML='<svg viewBox="0 0 240 72" preserveAspectRatio="none"><path d="M0 69H240M0 36.5H240M0 4H240" stroke="#c7d9d8" stroke-width=".75"/><polyline points="'+points+'" stroke="'+col+'" stroke-width="2.4" fill="none"/><line id="cursor" x1="'+240*t+'" x2="'+240*t+'" y1="0" y2="72" stroke="#263e4b"/></svg>'+names[j]+' · full trial (RMR)'
}
function research(){
 $('bars').innerHTML=barGroups.map(g=>'<div class="barGroup"><div class="barHead">'+g.title+'</div>'+g.indices.map(i=>'<button class="bar" data-index="'+i+'" aria-pressed="false" style="--color:'+muscleColor(i)+'"><output></output>'+names[i]+'<span class="rail"><i></i></span></button>').join('')+'</div>').join('')
 $('insight').innerHTML='<h3>Follow the blade</h3><p>'+studies[trial].text+'</p>'
 profile()
}
function selectPath(j){
 selected=j===selected?-1:j;view.selection=selected;draw=true
 all('.bar').forEach(el=>pressed(el,Number(el.dataset.index)===selected))
 const cat=view.muscleCategory(j)
 config[cat]=true;showLayerControls();profile()
}
function phaseAt(){
 let i=phases.findLastIndex(x=>x[1]<=t+1e-6)
 if(i===step&&i>=0)return
 step=i
 all('#steps button').forEach((b,j)=>pressed(b,i===j))
 const [title,,,action,cue,avoid]=phases[i]
 $('phaseName').textContent=title+(mode==='research'?' · '+(load==='01'?'unloaded':'2 kg'):variant==='comp'?' · compensation':'')
 if(mode==='practice'){
  $('subtitle').textContent=variant==='comp'?active.compTitle+' — compare medial border and shoulder height against proper form.':active.prompts[i]
  $('stepTag').textContent=(variant==='comp'?'PROPER-FORM TARGET':'FORM CUE')+'  /  '+(i+1)+' OF '+phases.length
  $('action').textContent=action;$('cue').textContent=cue;$('avoid').textContent=avoid
  all('[data-col]').forEach(el=>el.classList.toggle('hot',variant==='good'&&+el.dataset.col===(i===0?1:i===2?2:-1)))
 }
}
function render(now){
 if(ready&&mode!=='atlas'&&(running||draw)){
  if(running){
   const dt=Math.max(0,Math.min((now-last)/1000,.06));last=now
   t+=dt/duration*Number($('speed').value)
   if(t>=1){
    if(loop)t=mode==='practice'&&ex==='plus'?.32:0
    else{t=1;setPlay(false)}
   }
  }
  phaseAt()
  const role=mode==='practice'?(variant==='comp'?active.compRoles[step]:active.phases[step][6]):null
  const a=view.animate(mode==='practice'?position(active.keys,t):t,role)
  if(mode==='research'&&a){
   for(const bar of all('.bar')){
    const val=a[Number(bar.dataset.index)]
    bar.querySelector('output').textContent=val.toFixed(3)
    bar.querySelector('i').style.width=Math.min(100,100*val)+'%'
   }
   const cur=$('cursor');if(cur){cur.setAttribute('x1',t*240);cur.setAttribute('x2',t*240)}
  }
  $('progress').value=Math.round(t*1000);rangeFill($('progress'));$('progress').setAttribute('aria-valuetext',phases[step][0]+', '+Math.round(t*100)+' percent of playback')
  draw=false
 }
 if(ready)view.render()
 requestAnimationFrame(render)
}
function views(){
 const map=view.plus?{oblique:'Oblique',back:'Above',side:'Side',end:'Head end'}:{oblique:'Oblique',back:'Back',side:mode==='atlas'&&side==='left'?'Left':'Right',front:'Front',above:'Above'}
 $('angles').innerHTML=Object.entries(map).map(([k,n])=>'<button data-view="'+k+'">'+n+'</button>').join('')
}
async function start(preservePose=false){
 const seq=++token,atlas=mode==='atlas',lab=mode==='research'
 const prevT=preservePose?t:0,prevRunning=preservePose?running:false
 setPlay(false);ready=false;step=-1;t=prevT;selected=-1;focusedMuscle=null
 if(atlas)atlasCard='sa'
 $('loading').hidden=false;$('loading').textContent=atlas?'Loading 97-structure anatomy atlas…':'Preparing movement…'
 for(const attr of ['mode','load','side','key'])all('[data-'+attr+']').forEach(e=>pressed(e,e.dataset[attr]===({mode,load,side,key:lab?trial:ex})[attr]))
 for(const [k,id] of [['practice','guide'],['research','research'],['atlas','atlas']]){
  $(id).hidden=mode!==k;$(k+'Menu').hidden=mode!==k
 }
 $('video').hidden=atlas||lab;$('middle').classList.toggle('lesson',!atlas&&!lab)
 $('variantSwitch').hidden=atlas||lab
 $('compare').hidden=atlas;$('player').hidden=atlas;$('atlasActions').hidden=!atlas;$('atlasLink').hidden=atlas
 active=exercises[ex]
 $('title').textContent=atlas?'Serratus anterior':lab?studies[trial].name:active.name
 $('kicker').textContent=atlas?'BODYPARTS3D  /  97-STRUCTURE REFERENCE ATLAS':lab?'OPENSIM  /  RMR WITH GH STABILITY':'3D ILLUSTRATION  /  '+active.sub.toUpperCase()+(variant==='comp'?' · COMPENSATION':'')
 $('subtitle').textContent=atlas?'Trace the full 8–9 rib sawtooth sheet wrapping beneath the shoulder blade.':lab?'Right shoulder · Belli et al. (2023) RMR-with-GH activation estimates':active.prompts[0]
 $('method').textContent=atlas?'Static adult anatomy (97 BodyParts3D meshes). Toggle posterior serratus, pec minor, or rhomboids/levator to compare.':lab?'8-slip fan spans OpenSim’s 3 serratus wrapping paths. Activations come from Belli et al. (2023) RMR with glenohumeral stability.':'8-slip fan spans OpenSim’s 3 rib-wrapped serratus paths. Use Anatomy for the full static human scan, and the linked video for whole-body form.'
 if(!atlas&&!lab)guide()
 if(atlas)renderAtlasGuide()
 const fullLink=$('openFull')
 if(fullLink){
  const u=new URL('./index.html',location.href)
  u.searchParams.set('mode',mode)
  if(mode==='practice')u.searchParams.set('ex',ex)
  else if(mode==='research'){u.searchParams.set('trial',trial);u.searchParams.set('load',load)}
  fullLink.href=u.toString()
 }
 const assetId=atlas?'anatomy':lab?trial+load:(ex+(variant==='comp'?'_comp':''))
 try{
  view.side=side;view.compare=!atlas
  view.disposeMotion()
  await view.load(assetId,preservePose)
  if(seq!==token)return
  if(lab){
   const fs=view.frames
   const peak=fs.reduce((pi,f,i)=>f.b[6][1]>fs[pi].b[6][1]?i:pi,0)/(fs.length-1)
   phases=[['Start',0,.01],['Raise',.075,peak*.55],['Top',peak-.06,peak],['Lower',peak+.055,peak+(1-peak)*.56]]
   duration=fs.at(-1).t-fs[0].t
   research()
  }else{phases=active.phases;duration=active.duration}
  $('steps').innerHTML=phases.map(([name],i)=>'<button data-step="'+i+'">'+name+'</button>').join('')
  views();if(!preservePose)view.defaultCamera()
  resetLayers();options();ready=true;draw=true
  $('loading').hidden=true
  if(!preservePose){document.querySelector('.right').scrollTop=0;document.querySelector('.left').scrollTop=0}
  if(!atlas){
   phaseAt()
   if(preservePose)setPlay(prevRunning)
   else setPlay(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }
 }catch(err){if(seq===token)fail(err)}
}
function fail(err){
 console.error(err);$('loading').hidden=false
 $('loading').innerHTML='3D view unavailable. Check your connection and WebGL support.<button id="retry">Try again</button>'
 $('retry').onclick=()=>location.reload()
}
function initCamera(){
 const zoom=$('zoom')
 const touch=matchMedia('(pointer: coarse)')
 const setMode=pan=>{
  view.setDragMode(pan)
  pressed($('rotateMode'),!pan)
  pressed($('panMode'),pan)
  $('hint').textContent='Drag to '+(pan?'pan':'rotate')+(touch.matches?' · Pinch to zoom · Double-tap to focus':' · Scroll to zoom · Double-click to focus')
 }
 $('rotateMode').onclick=()=>setMode(false)
 $('panMode').onclick=()=>setMode(true)
 setMode(false)
 touch.addEventListener('change',()=>setMode($('panMode').getAttribute('aria-pressed')==='true'))
 view.onZoom=value=>{
  const percent=Math.round(value*100)+'%'
  zoom.value=Math.log2(value)
  rangeFill(zoom)
  zoom.setAttribute('aria-valuetext',percent)
  $('zoomValue').textContent=percent
  $('zoomOut').disabled=value<=view.controls.minZoom
  $('zoomIn').disabled=value>=view.controls.maxZoom
 }
 view.updateZoom()
 zoom.oninput=()=>view.toolbarZoom(2**Number(zoom.value))
 $('zoomIn').onclick=()=>view.toolbarZoom(view.camera.zoom*1.25)
 $('zoomOut').onclick=()=>view.toolbarZoom(view.camera.zoom/1.25)
 $('resetView').onclick=()=>{view.close=false;view.defaultCamera();options()}
 $('middle').addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
  const key=e.key.toLowerCase()
  const id=({p:'panMode',r:'rotateMode','0':'resetView','+':'zoomIn','=':'zoomIn','-':'zoomOut'})[key]
  if(id){e.preventDefault();$(id).click()}
 })
}
function init(){
 menu('exercises',exercises);menu('trials',studies)
 $('info').onclick=()=>{setPlay(false);$('about').showModal()};$('close').onclick=()=>$('about').close()
 $('about').onclick=e=>{if(e.target===$('about'))$('about').close()}
 $('video').onclick=$('demo').onclick=()=>setPlay(false)
 $('layers').open=window.innerWidth>920
 const mobLayers=$('mobileLayers')
 if(mobLayers){
  mobLayers.onclick=()=>{
   const det=$('layers')
   det.open=!det.open
   pressed(mobLayers,det.open)
   if(det.open)det.scrollIntoView({behavior:'smooth',block:'nearest'})
  }
  $('layers').addEventListener('toggle',()=>pressed(mobLayers,$('layers').open))
 }
 const mobPan=$('mobilePan')
 if(mobPan){
  mobPan.onclick=()=>{
   const isPan=$('panMode').getAttribute('aria-pressed')==='true'
   $(isPan?'rotateMode':'panMode').click()
   pressed(mobPan,!isPan)
   mobPan.textContent=!isPan?'Pan':'Rotate'
  }
 }
 $('mobileReset')?.addEventListener('click',()=>$('resetView').click())
 $('expand').onclick=()=>{$('middle').classList.toggle('expanded');pressed($('expand'),$('middle').classList.contains('expanded'))}
 all('[data-mode]').forEach(e=>e.onclick=()=>{mode=e.dataset.mode;start()})
 all('[data-load]').forEach(e=>e.onclick=()=>{load=e.dataset.load;start()})
 all('[data-side]').forEach(e=>e.onclick=()=>{side=e.dataset.side;start()})
 all('[data-variant]').forEach(e=>e.onclick=()=>{
  if(variant===e.dataset.variant)return
  variant=e.dataset.variant;start(true)
 })
 $('backGood').onclick=()=>{variant='good';start(true)}
 $('angles').onclick=e=>{if(e.target.dataset.view)view.view(e.target.dataset.view)}
 $('labels').onclick=()=>{view.markers=!view.markers;view.dirty=true;options()}
 $('compare').onclick=()=>{view.compare=!view.compare;config.blade=true;showLayerControls();options()}
 $('focus').onclick=()=>{view.close=!view.close;view.view(view.viewKey);options()}
 $('layerList').onchange=e=>{config[e.target.dataset.layer]=e.target.checked;view.layers(config);options()}
 $('opacity').oninput=e=>{rangeFill(e.target);config.opacity=e.target.value/100;$('fadeVal').textContent=e.target.value+'%';view.layers(config)}
 $('resetLayers').onclick=resetLayers
 $('reveal').onclick=()=>{
  Object.assign(config,{sa:true,arm:false,blade:false,ribs:true,traps:false,rhomb:false,pmin:false,spost:false,near:false,opacity:.55})
  showLayerControls();view.close=true;view.view('oblique');options()
 }
 $('isolate').onclick=()=>{Object.assign(config,{sa:true,arm:false,blade:false,ribs:false,traps:false,rhomb:false,pmin:false,spost:false,near:false});view.focusCat='sa';atlasCard='sa';showLayerControls();view.close=true;view.defaultCamera();options();all('.atlasCard').forEach(b=>pressed(b,b.dataset.atlasCard==='sa'))}
 $('muscleNotes').onclick=e=>{const b=e.target.closest('[data-focus]');if(b)focusExerciseMuscle(b.dataset.focus)}
 $('atlasGuide').onclick=e=>{const b=e.target.closest('[data-atlas-card]');if(b)focusAtlasCard(b.dataset.atlasCard)}
 $('atlasLink').onclick=()=>{mode='atlas';start();$('middle').scrollIntoView({block:'nearest'})}
 $('backTo').onclick=()=>{mode='practice';start()}
 $('play').onclick=play
 $('loop').onclick=()=>{loop=!loop;pressed($('loop'),loop)}
 $('progress').oninput=e=>choose(e.target.value/1000)
 $('steps').onclick=e=>{if(e.target.dataset.step)choose(phases[+e.target.dataset.step][2])}
 $('bars').onclick=e=>{const bar=e.target.closest('button');if(bar)selectPath(+bar.dataset.index)}
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('middle').classList.contains('expanded')&&!$('about').open)$('expand').click()
  if($('about').open||/INPUT|SELECT|BUTTON|SUMMARY|A/.test(e.target.tagName))return
  if(e.code==='Space'){e.preventDefault();play()}
  if(mode!=='atlas'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();choose(Math.min(1,Math.max(0,t+(e.key==='ArrowRight'?.012:-.012))))}
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false)})
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||!e.data||typeof e.data!=='object')return
  if(e.data.type==='scapula-lab:select'){
   let changed=false
   if(validModes.has(e.data.mode)&&e.data.mode!==mode){mode=e.data.mode;changed=true}
   if(validEx.has(e.data.ex)&&(e.data.ex!==ex||mode!=='practice')){
    ex=e.data.ex;if(!e.data.mode)mode='practice';variant='good';changed=true
   }
   if(e.data.variant&&['good','comp'].includes(e.data.variant)&&e.data.variant!==variant){variant=e.data.variant;changed=true}
   if(changed)start()
  }else if(e.data.type==='scapula-lab:pause'){setPlay(false)}
  else if(e.data.type==='scapula-lab:play'&&ready&&mode!=='atlas'){setPlay(true)}
 })
 if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})
 }
 try{view=new Viewer();initCamera();start();requestAnimationFrame(render);if(isEmbed)window.parent?.postMessage({type:'scapula-lab:ready'},location.origin)}catch(err){guide();fail(err)}
}
init()
