import {Viewer} from './viewer.js'
import {exercises,studies,position} from './lessons.js'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)]
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
const names=['Mid trapezius','Upper trap · blade','Lower trapezius','Upper trap · clavicle','Lower serratus','Middle serratus','Upper serratus']
const layerNames={sa:['Serratus anterior','#e95232'],blade:['Scapula','#149b89'],traps:['Trapezius','#2464a6'],arm:['Arms & clavicles','#c6a362'],ribs:['Ribs & spine','#ae9e83'],near:['Nearby muscles','#bd8a86']}
let mode='practice',ex='plus',trial='flx',load='01',side='right',running=false,loop=true,t=0,step=-1,token=0,view,active=exercises.plus,phases,last=0,duration,draw=true,ready=false,selected=-1
let config={sa:true,blade:true,traps:false,arm:true,ribs:true,near:false,opacity:1}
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
 $(id).onclick=e=>{const button=e.target.closest('button');if(!button)return
 if(id==='exercises')ex=button.dataset.key;else trial=button.dataset.key
 start()}
}
function showLayerControls(){
 const atlas=mode==='atlas'
 $('layerList').innerHTML=Object.entries(layerNames).filter(([k])=>atlas||k!=='near').map(([k,[label,color]])=>
 '<label class="layer"><i style="--color:'+color+'"></i>'+(k==='sa'&&!atlas?'Serratus paths':k==='traps'&&!atlas?'Trapezius paths':k==='arm'&&!atlas?'Arm & clavicle':label)+'<input data-layer="'+k+'" type="checkbox" '+(config[k]?'checked':'')+'></label>').join('')
 $('opacity').value=100*config.opacity;$('fadeVal').textContent=Math.round(config.opacity*100)+'%';rangeFill($('opacity'))
 view.layers(config);options()
}
function resetLayers(){
 config={sa:true,blade:true,traps:mode==='research',arm:true,ribs:true,near:false,opacity:1}
 showLayerControls()
}
function options(){
 pressed($('labels'),view.markers);pressed($('compare'),view.compare);pressed($('focus'),view.close)
 $('focus').textContent=view.close?'Full view':'Blade close-up'
 $('compare').textContent='Trace blade tip'
 $('compare').title=view.plus?'Gold follows the lower corners of the blades relative to the rib cage. The outline marks the straight-arm position.':'Gold follows the lower corner of the blade relative to the rib cage. The outline marks the starting position.'
 $('traceKey').hidden=!view.compare||mode==='atlas'||!config.blade
 $('traceText').textContent=view.plus?'Blade tips from straight elbows':'Blade tip path from start'
 pressed($('loop'),loop)
 $('loop').title=view.plus?'Loop only the straight-arm plus after the first press':'Repeat movement'
}
function matrix(){
 const rows=[['','Press','Plus'],['Serratus','49.2%','75.9%'],['Upper trap','30.2%','24.1%'],['Lower trap','9.8%','4.1%']]
 return '<div class="matrix" aria-label="Study group mean electrical activity during the press and plus">'+rows.map((row,i)=>row.map((value,j)=>'<span data-col="'+j+'" class="'+(i===0?'h':j===0?(i===1?'sa':''):'number')+'">'+value+'</span>').join('')).join('')+'</div>'
}
function guide(){
 $('program').href='https://justinbstrong.github.io/workout/#'+({plus:'push-up-plus',wall:'wall-slide',punch:'cable-punch',hug:'dynamic-hug'})[ex]
 $('video').href=$('demo').href='https://us.physitrack.com/home-exercise-video/'+active.demo;
 $('video').title=active.variant;$('variant').textContent=active.variant
 $('evidence').innerHTML='<h3>How serratus engages</h3><p>'+active.fact+'</p>'+(ex==='plus'?matrix():'')+'<div class="note" style="margin-top:9px">'+active.extra+'</div><a href="'+active.source+'" target="_blank" rel="noopener">'+active.sourceName+'</a>'
}
function profile(){
 const j=selected===-1?5:selected,data=view.frames
 const col=j>=4?'#b13a22':'#2464a6'
 const points=data.map((fr,i)=>[i*240/(data.length-1),69-fr.a[j]*65].join(',')).join(' ')
 $('profile').innerHTML='<svg viewBox="0 0 240 72" preserveAspectRatio="none"><path d="M0 69H240M0 36.5H240M0 4H240" stroke="#c7d9d8" stroke-width=".75"/><polyline points="'+points+'" stroke="'+col+'" stroke-width="2.4" fill="none"/><line id="cursor" x1="'+240*t+'" x2="'+240*t+'" y1="0" y2="72" stroke="#263e4b"/></svg>'+names[j]+' · full trial'
}
function research(){
 $('bars').innerHTML=[4,5,6,1,3,0,2].map(i=>'<button class="bar" data-index="'+i+'" aria-pressed="false" style="--color:'+(i>=4?'#b13a22':'#2464a6')+'"><output></output>'+names[i]+'<span class="rail"><i></i></span></button>').join('')
 $('insight').innerHTML='<h3>Follow the blade</h3><p>'+studies[trial].text+'</p>'
 profile()
}
function selectPath(j){
 selected=j===selected?-1:j;view.selection=selected;draw=true
 all('.bar').forEach(el=>pressed(el,Number(el.dataset.index)===selected))
 config[j>=4?'sa':'traps']=true;showLayerControls();profile()
}
function phaseAt(){
 let i=phases.findLastIndex(x=>x[1]<=t+1e-6)
 if(i===step&&i>=0)return
 step=i
 all('#steps button').forEach((b,j)=>pressed(b,i===j))
 const [title,,,action,cue,avoid]=phases[i]
 $('phaseName').textContent=title+(mode==='research'?' · '+(load==='01'?'unloaded':'2 kg'):'')
 if(mode==='practice'){
  $('subtitle').textContent=active.prompts[i]
  $('stepTag').textContent='FORM CUE  /  '+(i+1)+' OF '+phases.length
  $('action').textContent=action;$('cue').textContent=cue;$('avoid').textContent=avoid
  all('[data-col]').forEach(el=>el.classList.toggle('hot',+el.dataset.col===(i===0?1:i===2?2:-1)))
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
  phaseAt();const a=view.animate(mode==='practice'?position(active.keys,t):t,step)
  if(mode==='research'){
   for(const bar of all('.bar')){
    const val=a[Number(bar.dataset.index)]
    bar.querySelector('output').textContent=val.toFixed(3)
    bar.querySelector('i').style.width=100*val+'%'
   }
   $('cursor').setAttribute('x1',t*240);$('cursor').setAttribute('x2',t*240)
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
async function start(){
 const seq=++token,atlas=mode==='atlas',lab=mode==='research'
 setPlay(false);ready=false;step=-1;t=0;selected=-1
 $('loading').hidden=false;$('loading').textContent=atlas?'Loading detailed anatomy…':'Preparing movement…'
 for(const attr of ['mode','load','side','key'])all('[data-'+attr+']').forEach(e=>pressed(e,e.dataset[attr]===({mode,load,side,key:lab?trial:ex})[attr]))
 for(const [k,id] of [['practice','guide'],['research','research'],['atlas','atlas']]){
  $(id).hidden=mode!==k;$(k+'Menu').hidden=mode!==k
 }
 $('video').hidden=atlas||lab;$('middle').classList.toggle('lesson',!atlas&&!lab)
 $('compare').hidden=atlas;$('player').hidden=atlas;$('atlasActions').hidden=!atlas;$('atlasLink').hidden=atlas
 active=exercises[ex]
 $('title').textContent=atlas?'Serratus anterior':lab?studies[trial].name:active.name
 $('kicker').textContent=atlas?'BODYParts3D  /  REFERENCE ATLAS'.toUpperCase():lab?'OPENSIM  /  RESEARCH REPLAY':'3D ILLUSTRATION  /  '+active.sub.toUpperCase()
 $('subtitle').textContent=atlas?'Trace the muscle from the ribs to the inner edge of the blade.':lab?'Right shoulder · Activation estimates from one trial':({plus:'Watch the chest rise after the elbows straighten.',punch:'Look for the small reach after the arm is straight.',wall:'Follow the bottom tips as the blades turn upward.',hug:'Watch the blades spread as the arms come together.'})[ex]
 $('method').textContent=atlas?'Static anatomy from a separate adult atlas. Turn off nearby layers to see the muscle underneath.':lab?'Model paths show the lines of pull. The replay uses motion and activation from the same simulation.':'Illustrative shoulder model. Coral lines show serratus paths.'+(ex==='plus'?' Brighter coral during the plus reflects the group comparison.':'')+' Use the linked video for whole-body form.'
 if(!atlas&&!lab)guide()
 try{
  view.side=side;view.compare=!atlas
  view.disposeMotion()
  await view.load(atlas?'anatomy':lab?trial+load:ex)
  if(seq!==token)return
  if(lab){
   const fs=view.frames
   const peak=fs.reduce((pi,f,i)=>f.b[6][1]>fs[pi].b[6][1]?i:pi,0)/(fs.length-1)
   phases=[['Start',0,.01],['Raise',.075,peak*.55],['Top',peak-.06,peak],['Lower',peak+.055,peak+(1-peak)*.56]]
   duration=fs.at(-1).t-fs[0].t
   research()
  }else{phases=active.phases;duration=active.duration}
  $('steps').innerHTML=phases.map(([name],i)=>'<button data-step="'+i+'">'+name+'</button>').join('')
  views();view.defaultCamera();resetLayers();options();ready=true;draw=true
  $('loading').hidden=true
  document.querySelector('.right').scrollTop=0;document.querySelector('.left').scrollTop=0
  if(!atlas){
   phaseAt()
   setPlay(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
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
 $('expand').onclick=()=>{$('middle').classList.toggle('expanded');pressed($('expand'),$('middle').classList.contains('expanded'))}
 all('[data-mode]').forEach(e=>e.onclick=()=>{mode=e.dataset.mode;start()})
 all('[data-load]').forEach(e=>e.onclick=()=>{load=e.dataset.load;start()})
 all('[data-side]').forEach(e=>e.onclick=()=>{side=e.dataset.side;start()})
 $('angles').onclick=e=>{if(e.target.dataset.view)view.view(e.target.dataset.view)}
 $('labels').onclick=()=>{view.markers=!view.markers;view.dirty=true;options()}
 $('compare').onclick=()=>{view.compare=!view.compare;config.blade=true;showLayerControls();options()}
 $('focus').onclick=()=>{view.close=!view.close;view.view(view.viewKey);options()}
 $('layerList').onchange=e=>{config[e.target.dataset.layer]=e.target.checked;view.layers(config);options()}
 $('opacity').oninput=e=>{rangeFill(e.target);config.opacity=e.target.value/100;$('fadeVal').textContent=e.target.value+'%';view.layers(config)}
 $('resetLayers').onclick=resetLayers
 $('reveal').onclick=()=>{
  Object.assign(config,{sa:true,arm:false,blade:false,ribs:true,traps:false,near:false,opacity:.55})
  showLayerControls();view.close=true;view.view('oblique');options()
 }
 $('isolate').onclick=()=>{Object.assign(config,{sa:true,arm:false,blade:false,ribs:false,traps:false,near:false});showLayerControls();view.close=true;view.defaultCamera();options()}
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
 try{view=new Viewer();initCamera();start();requestAnimationFrame(render)}catch(err){guide();fail(err)}
}
init()
