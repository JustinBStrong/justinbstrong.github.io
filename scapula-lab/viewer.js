import * as T from './vendor/three.module.js'
import {OrbitControls} from './vendor/OrbitControls.js'
import {GLTFLoader} from './vendor/GLTFLoader.js'

const $=id=>document.getElementById(id),v=(...a)=>new T.Vector3(...a)
const coral='#e14d30',mint='#179d86',ice='#2a72bd',plum='#7c52a8',amber='#c97b1e',olive='#6c7f67'
const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.62,side:T.DoubleSide,...options})
const arr=async id=>{const res=await fetch('./assets/'+id+'.json');if(!res.ok)throw Error('Unable to load '+id);return res.json()}
function add(parent,geo,m){const mesh=new T.Mesh(geo,m);parent.add(mesh);return mesh}
function boneMaterial(id){return mat(id==='scapula'?'#1ba58e':id==='clavicle'?'#d4b47e':'#d6c4a5')}
function opacity(material,x){
 material.opacity=x
 if(material.transparent!==(x<1)){material.transparent=x<1;material.depthWrite=x>=1;material.needsUpdate=true}
}
const toPose=(object,b,c,f)=>{
 object.position.fromArray(b).lerp(v().fromArray(c),f)
 object.quaternion.fromArray(b,3).slerp(new T.Quaternion().fromArray(c,3),f)
}
// Fusiform muscle-path tube with symmetric tendon tapering at both attachment ends
// (fixes prior one-sided scapula-only taper that inverted trapezius attachments).
function lineMesh(parent,color,radius,scapAtStart=false){
 const radial=8,n=24,pos=new T.BufferAttribute(new Float32Array(n*radial*3),3)
 const geo=new T.BufferGeometry(),ix=[]
 for(let i=0;i<n-1;i++)for(let k=0;k<radial;k++){
  const a=i*radial+k,b=i*radial+(k+1)%radial
  ix.push(a,b,a+radial,b,b+radial,a+radial)
 }
 geo.setAttribute('position',pos);geo.setIndex(ix)
 const mesh=add(parent,geo,mat(color,{emissive:color,emissiveIntensity:.14}))
 mesh.frustumCulled=false
 const points=Array.from({length:n},()=>v())
 mesh.sample=i=>points[i].clone()
 mesh.set=(a,b,t,width=1)=>{
  points.forEach((p,i)=>p.fromArray(a[i]).lerp(v().fromArray(b[i]),t))
  let normal=v(0,1,0)
  for(let i=0;i<n;i++){
   const axis=v().subVectors(points[Math.min(i+1,n-1)],points[Math.max(i-1,0)]).normalize()
   if(i===0&&Math.abs(axis.y)>.98)normal.set(1,0,0)
   const bin=v().crossVectors(axis,normal).normalize();normal.crossVectors(bin,axis).normalize()
   const scapTaper=scapAtStart?(.12+.88*T.MathUtils.smoothstep(i,0,4)):(.12+.88*T.MathUtils.smoothstep(n-1-i,0,4))
   const belly=.18+.82*Math.pow(Math.sin(Math.PI*i/(n-1)),.45)
   const r=radius*width*scapTaper*belly
   for(let k=0;k<radial;k++){
    const theta=2*Math.PI*k/radial
    const p=points[i].clone().addScaledVector(normal,Math.cos(theta)*r).addScaledVector(bin,Math.sin(theta)*r)
    pos.setXYZ(i*radial+k,p.x,p.y,p.z)
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return mesh
}

// Anatomical 8-slip serratus anterior fan interpolated continuously across OpenSim's 3 rib-wrapped
// divisions (Superior=6, Middle=5, Inferior=4) and projected cleanly onto the OpenSim Thorax wrap ellipsoid.
const FAN_SLIPS=[
 {v:0.00,div:6,w:.0078,t:.0026},
 {v:0.14,div:6,w:.0086,t:.0027},
 {v:0.28,div:5,w:.0098,t:.0029},
 {v:0.42,div:5,w:.0106,t:.0030},
 {v:0.56,div:5,w:.0108,t:.0031},
 {v:0.70,div:4,w:.0114,t:.0032},
 {v:0.85,div:4,w:.0116,t:.0032},
 {v:1.00,div:4,w:.0108,t:.0031}
]
function serratusFanGroup(parent,wrap){
 const group=new T.Group();parent.add(group)
 const radial=8,n=24
 const wrapCenter=v(...wrap.translation)
 const wrapQuat=new T.Quaternion().setFromEuler(new T.Euler(...wrap.rotation,'XYZ'))
 const wrapQuatInv=wrapQuat.clone().invert()
 const [ax,ay,az]=wrap.dimensions
 const slips=FAN_SLIPS.map((spec)=>{
  const pos=new T.BufferAttribute(new Float32Array(n*radial*3),3)
  const geo=new T.BufferGeometry(),ix=[]
  for(let i=0;i<n-1;i++)for(let k=0;k<radial;k++){
   const a=i*radial+k,b=i*radial+(k+1)%radial
   ix.push(a,b,a+radial,b,b+radial,a+radial)
  }
  geo.setAttribute('position',pos);geo.setIndex(ix)
  const mesh=add(group,geo,mat(coral,{roughness:.58,emissive:coral,emissiveIntensity:.14}))
  mesh.frustumCulled=false
  const pts=Array.from({length:n},()=>v()),norms=Array.from({length:n},()=>v())
  return {spec,mesh,geo,pos,pts,norms}
 })
 const invTh=new T.Matrix4(),thQuat=new T.Quaternion(),tmp=v(),pS=v(),pM=v(),pI=v(),axis=v(),tan=v(),outN=v(),ell=v()
 const update=(a,b,f,thoraxObj)=>{
  thoraxObj.updateMatrix()
  invTh.copy(thoraxObj.matrix).invert()
  thQuat.copy(thoraxObj.quaternion)
  for(const slip of slips){
   const {v:sv,w:baseW,t:baseT}=slip.spec
   // Quadratic Lagrange interpolation through S(v=0), M(v=0.5), I(v=1)
   const wS=(1-sv)*(1-2*sv),wM=4*sv*(1-sv),wI=sv*(2*sv-1)
   for(let i=0;i<n;i++){
    pS.fromArray(a.p[6][i]).lerp(tmp.fromArray(b.p[6][i]),f)
    pM.fromArray(a.p[5][i]).lerp(tmp.fromArray(b.p[5][i]),f)
    pI.fromArray(a.p[4][i]).lerp(tmp.fromArray(b.p[4][i]),f)
    const pt=slip.pts[i]
    pt.set(
     wS*pS.x+wM*pM.x+wI*pI.x,
     wS*pS.y+wM*pM.y+wI*pI.y,
     wS*pS.z+wM*pM.z+wI*pI.z
    )
    // Project onto Thorax wrap ellipsoid so interpolated slips hug the curved rib cage
    // without clipping ribs or floating far off the anterior chest wall.
    ell.copy(pt).applyMatrix4(invTh).sub(wrapCenter).applyQuaternion(wrapQuatInv)
    const rx=ell.x/ax,ry=ell.y/ay,rz=ell.z/az
    const r=Math.hypot(rx,ry,rz)||1
    if(i>=2&&i<=22&&r<1.022)ell.multiplyScalar(1.022/r)
    else if(i>=17&&r>1.08){
     const blend=(i-16)/7
     ell.multiplyScalar(T.MathUtils.lerp(r,1.06,blend*.62)/r)
    }
    // Outward ellipsoid surface normal in ground space
    outN.set(ell.x/(ax*ax),ell.y/(ay*ay),ell.z/(az*az)).normalize().applyQuaternion(wrapQuat).applyQuaternion(thQuat)
    slip.norms[i].copy(outN)
    // Back to ground space
    pt.copy(ell).applyQuaternion(wrapQuat).add(wrapCenter).applyMatrix4(thoraxObj.matrix)
    // Tuck medial insertion slightly onto the costal (rib-facing) surface so nothing pokes dorsally through the scapula
    if(i<6){
     const tuck=(1-T.MathUtils.smoothstep(i,0,5))*.0032
     pt.addScaledVector(outN,-tuck)
    }
   }
   for(let i=0;i<n;i++){
    axis.subVectors(slip.pts[Math.min(i+1,n-1)],slip.pts[Math.max(i-1,0)]).normalize()
    const nrm=slip.norms[i]
    tan.crossVectors(axis,nrm).normalize()
    // Re-orthogonalize outward normal
    outN.crossVectors(tan,axis).normalize()
    // Continuous sheet in the posterior/mid belly (i=2..14), tapering cleanly into sawtooth digitations on ribs (i=15..23)
    const u=i/(n-1)
    const scapTaper=.35+.65*T.MathUtils.smoothstep(i,0,4)
    const ribDigitation=u>.62?(1-.76*Math.pow((u-.62)/.38,1.35)):1
    const hw=baseW*scapTaper*ribDigitation
    const ht=baseT*(.35+.65*Math.pow(Math.sin(Math.PI*u),.45))*(i<5?.62:1)
    for(let k=0;k<radial;k++){
     const theta=2*Math.PI*k/radial
     const px=slip.pts[i].x+tan.x*Math.cos(theta)*hw+outN.x*Math.sin(theta)*ht
     const py=slip.pts[i].y+tan.y*Math.cos(theta)*hw+outN.y*Math.sin(theta)*ht
     const pz=slip.pts[i].z+tan.z*Math.cos(theta)*hw+outN.z*Math.sin(theta)*ht
     slip.pos.setXYZ(i*radial+k,px,py,pz)
    }
   }
   slip.pos.needsUpdate=true
   slip.geo.computeVertexNormals()
  }
 }
 const sample=(divIdx,i)=>{
  const idx=divIdx===6?0:divIdx===5?3:6
  return slips[idx].pts[i].clone()
 }
 return {group,slips,update,sample}
}

// The pinned Three.js controls use page coordinates for touches but the
// cursor zoom expects viewport coordinates. Keep the pinch centered after a scroll.
export class ModelControls extends OrbitControls {
 _handleTouchMoveDollyPan(event){
  super._handleTouchMoveDollyPan(event)
  this._updateZoomParameters(this._panEnd.x+event.clientX-event.pageX,
                             this._panEnd.y+event.clientY-event.pageY)
 }
 // A wheel notch should make a visible change, without a large jump on a trackpad.
 _getZoomScale(delta){return Math.exp(-Math.min(.25,Math.abs(delta)*.00132))}
}

export class Viewer{
 constructor(){
  this.host=$('viewport')
  this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  this.renderer.setPixelRatio(Math.min(2,devicePixelRatio));this.host.prepend(this.renderer.domElement)
  this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
  this.controls=new ModelControls(this.camera,this.renderer.domElement)
  Object.assign(this.controls,{minZoom:.5,maxZoom:8,zoomToCursor:true,screenSpacePanning:true,rotateSpeed:.51,zoomSpeed:1})
  this.scene.add(new T.HemisphereLight(0xfff7ef,0xa5bdcb,1.15))
  this.scene.add(this.camera)
  for(const [x,y,z,col,intensity] of [[-2,4,3,0xffefdb,2.05],[2,1,-3,0xa6daff,2.1],[4,-1,2,0xffeee2,.54]]){
   const light=new T.DirectionalLight(col,intensity);light.position.set(x,y,z);this.camera.add(light)
  }
  this.controls.addEventListener('change',()=>{
   this.dirty=true
   this.updateZoom()
   if(this.presetRotation&&this.camera.quaternion.angleTo(this.presetRotation)>.001){
    this.presetRotation=null
    document.querySelectorAll('[data-view]').forEach(e=>e.setAttribute('aria-pressed','false'))
   }
  })
  // Direct manipulation always takes priority over the preset zoom target.
  this.controls.addEventListener('start',()=>{this.presetCenter=null})
  this.bindFocusGesture()
  this.root=new T.Group();this.scene.add(this.root)
  this.cache=new Map();this.markers=true;this.compare=false;this.close=false;this.side='right';this.selection=-1;this.focusCat=null
  this.labels=[0,1].map((i)=>{
   const el=document.createElement('div');el.className='pin';el.style.setProperty('--color',i?coral:mint)
   $('pins').append(el);return el
  })
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.host)
 }
 setDragMode(pan){
  this.controls.mouseButtons.LEFT=pan?T.MOUSE.PAN:T.MOUSE.ROTATE
  this.controls.touches.ONE=pan?T.TOUCH.PAN:T.TOUCH.ROTATE
  this.host.classList.toggle('panning',pan)
 }
 updateZoom(){
  const value=this.camera.zoom
  if(this.lastZoom===value)return
  this.lastZoom=value
  this.onZoom?.(value)
 }
 setZoom(value){
  const cam=this.camera
  cam.zoom=T.MathUtils.clamp(value,this.controls.minZoom,this.controls.maxZoom)
  cam.updateProjectionMatrix()
  this.updateZoom()
  this.dirty=true
 }
 toolbarZoom(value){
  this.setZoom(value)
  if(!this.presetCenter)return
  const z=this.camera.zoom
  if(z<=1)this.zoomFocus=null
  if(z>1&&!this.zoomFocus){
   // Anchor once so the animation can keep moving relative to the camera.
   const blade=this.config?.blade&&this.landmark(0)
   const muscle=this.config?.sa&&this.landmark(1)
   this.zoomFocus=blade&&muscle?blade.lerp(muscle,.38):blade||muscle||this.presetCenter
  }
  const target=this.presetCenter.clone()
  if(z>1)target.lerp(this.zoomFocus,1-1/Math.pow(z,1.75))
  this.camera.position.add(target.clone().sub(this.controls.target))
  this.controls.target.copy(target)
  this.controls.update()
 }
 focusAt(x,y){
  if(!this.ready)return
  const r=this.renderer.domElement.getBoundingClientRect(),cam=this.camera
  cam.updateMatrixWorld()
  // Translate in the view plane, preserving the camera angle and orbit distance.
  const point=v((x-r.left)*2/r.width-1,1-(y-r.top)*2/r.height,0).unproject(cam)
  this.setZoom(cam.zoom*2)
  const offset=point.sub(v(0,.09,0).unproject(cam))
  this.controls.target.add(offset)
  cam.position.add(offset)
  this.controls.update()
 }
 bindFocusGesture(){
  const canvas=this.renderer.domElement
  let start=null,tap=null
  canvas.addEventListener('pointerdown',e=>{
   this.host.focus({preventScroll:true})
   if(!e.isPrimary||e.button!==0){start=tap=null;return}
   start={x:e.clientX,y:e.clientY,at:e.timeStamp}
  })
  canvas.addEventListener('pointercancel',()=>{start=tap=null})
  canvas.addEventListener('pointermove',e=>{
   if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)start=tap=null
  })
  canvas.addEventListener('pointerup',e=>{
   if(!start||e.timeStamp-start.at>350){start=tap=null;return}
   if(tap&&start.at-tap.at<360&&Math.hypot(start.x-tap.x,start.y-tap.y)<24){
    this.focusAt(e.clientX,e.clientY)
    tap=null
   }else tap=start
   start=null
  })
 }
 async request(id){
  if(!this.cache.has(id))this.cache.set(id,id==='anatomy'?new GLTFLoader().loadAsync('./assets/anatomy.glb'):arr(id))
  try{return await this.cache.get(id)}catch(err){this.cache.delete(id);throw err}
 }
 async load(id,keepCamera=false){
  this.next=id
  const atlas=id==='anatomy',[geo,frames]=await Promise.all([this.request(atlas?id:'geometry'),atlas?null:this.request(id)])
  if(id!==this.next)return
  if(this.model)this.root.remove(this.model)
  this.id=id;this.baseId=id.replace(/_comp$/,'');this.isComp=id.endsWith('_comp')
  this.frames=frames;this.atlas=atlas
  if(!keepCamera)this.close=false
  this.model=new T.Group();this.root.add(this.model)
  this.plus=this.baseId==='plus';this.research=!!frames?.[0].a;this.selection=-1;this.focusCat=null
  this.root.rotation.set(0,0,this.plus?-Math.PI/2:0)
  this.bones=[];this.paths=[];this.fans=[];this.ghosts=[];this.tracks=[];this.items=[];this.rigs=[]
  if(atlas)this.makeAtlas(geo)
  else this.makeMotion(geo)
  this.ready=true
  if(!keepCamera)this.defaultCamera()
  this.resize()
 }
 makeAtlas(gltf){
  const group=gltf.scene;group.rotation.x=-Math.PI/2;group.position.set(0,-1.24,-.1);group.scale.setScalar(.001)
  this.model.add(group)
  group.traverse(obj=>{
   if(!obj.isMesh)return
   const id=obj.name,name=gltf.parser.json.meshes.find(m=>m.name===id)?.extras?.name
   if(!name)throw Error('Missing structure label for '+id)
   const category=['FMA13395','FMA13396'].includes(id)?'blade':
    ['FMA13398','FMA13399'].includes(id)?'sa':
    /serratus posterior/.test(name)?'spost':
    /pectoralis minor/.test(name)?'pmin':
    /rhomboid|levator scapulae/.test(name)?'rhomb':
    ['FMA23130','FMA23131','FMA13322','FMA13323'].includes(id)?'arm':
    /trapezius/.test(name)?'traps':
    /dorsi|pectoralis major|subscapularis|deltoid/.test(name)?'near':'ribs'
   if(!obj.geometry.attributes.normal)obj.geometry.computeVertexNormals()
   if(!obj.userData.styled){
    const colors={sa:'#dd573a',blade:mint,traps:'#4a85c5',rhomb:plum,pmin:amber,spost:olive,near:'#bb7a70'}
    obj.material=mat(colors[category]||'#dac8a9')
    obj.userData.styled=true
   }
   this.items.push({mesh:obj,category,side:/left/.test(name)?'left':'right'})
  })
 }
 makeMotion(geo){
  const both=this.plus||['wall','hug'].includes(this.baseId)
  if(!this.shapes){
   this.shapes={}
   for(const [key,data] of Object.entries(geo.meshes)){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data.v,3));g.setIndex(data.f);g.computeVertexNormals();g.computeBoundingBox()
    this.shapes[key]=g
   }
  }
  const plusStart=Math.floor((this.frames.length-1)/2)
  for(let i=0;i<(both?2:1);i++){
   const side=new T.Group();this.model.add(side);side.scale.z=i?-1:1
   const rig=geo.bodies.map(()=>new T.Group());side.add(...rig);this.rigs.push(rig)
   for(const [key,{body}] of Object.entries(geo.meshes)){
    if(i&&body==='thorax')continue
    const geometry=this.shapes[key],mesh=add(rig[geo.bodies.indexOf(body)],geometry,boneMaterial(key))
    const category=key==='scapula'?'blade':body==='thorax'?'ribs':'arm'
    this.items.push({mesh,category})
    if(category==='blade'){
     const outline=new T.LineSegments(new T.EdgesGeometry(geometry,32),new T.LineBasicMaterial({color:0x106758,transparent:true,opacity:.24,depthTest:false}))
     side.add(outline);outline.renderOrder=5;this.ghosts.push(outline)
     const track=new T.Group();side.add(track);this.tracks.push(track)
     const pts=[],bottom=geometry.attributes.position
     let tip=v(0,1,0)
     for(let n=0;n<bottom.count;n++)if(bottom.getY(n)<tip.y)tip.fromBufferAttribute(bottom,n)
     const start=this.plus?plusStart:0
     const end=this.research?this.frames.reduce((peak,fr,k)=>fr.b[6][1]>this.frames[peak].b[6][1]?k:peak,0):this.frames.length-1
     for(let k=start;k<=end;k+=1){
      const [tr,,sc]=this.frames[k].b
      pts.push(tip.clone().applyQuaternion(new T.Quaternion().fromArray(sc,3)).add(v().fromArray(sc)).sub(v().fromArray(tr)).applyQuaternion(new T.Quaternion().fromArray(tr,3).invert()))
     }
     const trail=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:this.isComp?'#c84624':'#e38a00',transparent:true,depthTest:false,opacity:.95}))
     trail.renderOrder=7;track.add(trail)
     const dot=add(track,new T.SphereGeometry(.0045,12,8),new T.MeshBasicMaterial({color:this.isComp?'#8f2d14':'#af5f07',transparent:true,depthTest:false}))
     dot.position.copy(pts[0]);dot.renderOrder=8
     const current=add(rig[2],new T.SphereGeometry(.0068,16,10),new T.MeshBasicMaterial({color:this.isComp?'#c84624':'#e38a00',transparent:true,depthTest:false}))
     current.renderOrder=8;current.position.copy(tip)
     track.userData.dot=current
    }
   }
   // 11 OpenSim muscle paths: 0..3 Trapezius, 4..6 Serratus (solver paths), 7..9 Rhomboids & Levator, 10 Pec minor
   const lines=geo.muscles.map((name,j)=>{
    const sa=j>=4&&j<=6,rh=j>=7&&j<=9,pm=j===10
    const col=sa?coral:rh?plum:pm?amber:ice
    const rad=sa?.0048:pm?.0052:rh?.0044:.004
    return lineMesh(side,col,rad,sa)
   })
   this.paths.push(lines)
   this.fans.push(serratusFanGroup(side,geo.wrapThorax))
   if(this.plus){
    const rail=mat('#81a6b0'),dark=mat('#44616d')
    const handle=add(side,new T.CylinderGeometry(.014,.014,.18,20),rail);handle.position.set(.465,-.005,.182)
    for(const y of [-.077,.067]){
     const foot=add(side,new T.BoxGeometry(.069,.026,.082),dark);foot.position.set(.50,y,.182)
    }
   }
  }
  if(this.plus||this.baseId==='wall'){
   const plane=new T.Group();this.model.add(plane)
   plane.rotation.y=Math.PI/2;plane.position.set(this.plus?.537:.296,this.plus?-.09:.11,0)
   const g=new T.PlaneGeometry(.82,this.plus?.68:1)
   add(plane,g,new T.MeshBasicMaterial({side:T.DoubleSide,color:'#82a8bb',transparent:true,opacity:.09,depthWrite:false}))
   const grid=new T.GridHelper(.82,12,0x8cb1bd,0x8cb1bd);grid.scale.z=(this.plus?.68:1)/.82
   grid.rotation.x=Math.PI/2;grid.material.transparent=true;grid.material.opacity=.17;grid.material.depthWrite=false;plane.add(grid)
   const edges=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:'#7397ac',opacity:.3,transparent:true}));plane.add(edges)
  }
 }
 disposeMotion(){
  if(!this.model||this.atlas)return
  this.model.traverse(n=>{if(n.geometry&&!Object.values(this.shapes).includes(n.geometry))n.geometry.dispose();if(n.material)n.material.dispose()})
 }
 muscleCategory(j){return j<=3?'traps':j<=6?'sa':j<=9?'rhomb':'pmin'}
 layers(config){
  this.config=config
  if(!this.ready)return
  for(const {mesh,category,side} of this.items){
   mesh.visible=!!config[category]&&(!this.atlas||category==='ribs'||this.side==='both'||this.side===side)
   opacity(mesh.material,['ribs','blade','arm'].includes(category)?config.opacity:1)
  }
  const showSolver=!!config.solverPaths
  this.paths.forEach(lines=>lines.forEach((m,j)=>{
   const cat=this.muscleCategory(j)
   m.visible=cat==='sa'?(!!config.sa&&showSolver):!!config[cat]
  }))
  this.fans.forEach(fan=>{fan.group.visible=!!config.sa&&!showSolver})
  this.ghosts.forEach(g=>g.visible=this.compare&&config.blade)
  this.tracks.forEach(g=>{g.visible=this.compare&&config.blade;g.userData.dot.visible=g.visible})
  this.dirty=true
 }
 roleWeight(j,role){
  if(!role)return .55
  if(j>=4&&j<=6)return role.sa??.55
  if(j===1||j===3)return role.uTrap??.45
  if(j===0)return role.mTrap??.45
  if(j===2)return role.lTrap??.45
  if(j>=7&&j<=9)return role.rhomb??.45
  if(j===10)return role.pmin??.45
  return .45
 }
 styleMuscle(matObj,baseHex,brightHex,intensity,dimmed){
  const col=new T.Color(baseHex)
  if(intensity>.55)col.lerp(new T.Color(brightHex),Math.min(1,(intensity-.55)*1.7))
  else if(intensity<.45)col.multiplyScalar(.52+intensity*.95)
  if(dimmed)col.multiplyScalar(.36)
  matObj.color.copy(col);matObj.emissive.copy(col)
  matObj.emissiveIntensity=dimmed?.04:.06+Math.max(0,intensity-.2)*.42
 }
 animate(pos,role){
  if(!this.ready||this.atlas)return
  const i=pos*(this.frames.length-1),a=this.frames[Math.floor(i)],b=this.frames[Math.ceil(i)],f=i%1
  const initial=this.frames[this.plus?Math.floor((this.frames.length-1)/2):0]
  const acts=a.a?a.a.map((x,j)=>T.MathUtils.lerp(x,b.a[j],f)):null
  for(let side=0;side<this.rigs.length;side++){
   this.rigs[side].forEach((obj,j)=>toPose(obj,a.b[j],b.b[j],f))
   toPose(this.tracks[side],a.b[0],b.b[0],f)
   const ghost=this.ghosts[side];toPose(ghost,initial.b[2],initial.b[2],0)
   const start=new T.Matrix4().compose(v().fromArray(initial.b[0]),new T.Quaternion().fromArray(initial.b[0],3),v(1,1,1))
   const torso=this.rigs[side][0];torso.updateMatrix();ghost.applyMatrix4(torso.matrix.clone().multiply(start.invert()))
   this.paths[side].forEach((line,j)=>{
    const cat=this.muscleCategory(j)
    const chosen=this.selection===j||(this.focusCat&&cat===this.focusCat)
    const dimmed=(this.selection>=0&&this.selection!==j)||(this.focusCat&&cat!==this.focusCat)
    line.set(a.p[j],b.p[j],f,chosen?1.35:1)
    const sa=j>=4&&j<=6,rh=j>=7&&j<=9,pm=j===10
    const base=sa?coral:rh?plum:pm?amber:ice
    const bright=sa?'#ff8236':rh?'#b56ee8':pm?'#f2a22e':'#5cb3f5'
    const lvl=acts?Math.min(1,.25+acts[j]*2.1):this.roleWeight(j,role)
    this.styleMuscle(line.material,base,bright,chosen?Math.max(.82,lvl):lvl,dimmed)
   })
   const fan=this.fans[side]
   fan.update(a,b,f,torso)
   for(const slip of fan.slips){
    const j=slip.spec.div
    const chosen=this.selection===j||(this.focusCat==='sa')
    const dimmed=(this.selection>=0&&this.selection!==j)||(this.focusCat&&this.focusCat!=='sa')
    const lvl=acts?Math.min(1,.25+acts[j]*2.1):this.roleWeight(j,role)
    this.styleMuscle(slip.mesh.material,coral,'#ff8236',chosen?Math.max(.82,lvl):lvl,dimmed)
   }
  }
  this.dirty=true
  return acts
 }
 defaultCamera(){
  this.view(this.atlas?'oblique':this.baseId==='hug'?'above':this.baseId==='punch'?'side':'oblique')
 }
 view(key){
  if(!this.model)return
  this.viewKey=key
  const plus=this.plus,atlas=this.atlas,sgn=this.side==='left'?-1:1
  const dirs=plus?{oblique:[-1.16,1.74,.58],side:[0,.01,1],back:[0,1,.001],end:[1,.26,.02],front:[0,-1,.01]}:atlas?
   {oblique:[-sgn,.24,-.72],side:[-sgn,.04,0],front:[0,0,1],back:[0,0,-1],above:[-.02*sgn,1,-.01]}:
   {oblique:[-.84,.29,1],side:[0,.025,1],front:[1,0,0],back:[-1,0,0],above:[-.01,1,.001]}
  const dir=v(...(dirs[key]||dirs.oblique)).normalize()
  const bid=this.baseId
  let center=plus?v(key==='oblique'?-.128:-.1,key==='oblique'?-.171:-.158,0):
   bid==='wall'?v(.135,.06,0):
   bid==='hug'?v(.095,-.07,0):
   bid==='punch'?v(key==='above'?.16:.115,-.096,.05):
   bid==='arnold'?v(.01,.05,.12):
   bid==='row'?v(.02,-.10,.09):
   this.research?v(-.018,0,.13):v(0,-.014,0)
  if(this.close)center=plus?v(-.078,.077,this.viewKey==='back'?.122:.103):bid==='wall'?v(.01,-.025,.10):atlas?v(-sgn*.097,.02,-.04):v(-.075,-.042,.106)
  const cam=this.camera
  cam.up.set(0,1,0)
  if(plus&&key==='back')cam.up.set(0,0,-1)
  if(plus&&key==='front')cam.up.set(0,0,1)
  if(key==='above')cam.up.set(atlas?0:-1,0,atlas?-1:0)
  this.controls._quat.setFromUnitVectors(cam.up,v(0,1,0))
  this.controls._quatInverse.copy(this.controls._quat).invert()
  cam.position.copy(center).addScaledVector(dir,2.8);this.controls.target.copy(center)
  this.setZoom(1);this.controls.update();this.resize()
  this.presetRotation=cam.quaternion.clone()
  this.presetCenter=center.clone();this.zoomFocus=null
  document.querySelectorAll('[data-view]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.view===key+''))
 }
 resize(){
  const w=this.host.clientWidth,h=this.host.clientHeight
  if(!w||!h)return
  this.renderer.setSize(w,h,false)
  const camera=this.camera,side=this.viewKey==='side',above=this.viewKey==='above',bid=this.baseId
  let height=this.atlas?.52:this.plus?(this.viewKey==='back'?.50:this.viewKey==='oblique'?.755:.77):
   bid==='punch'?(above?.72:.55):bid==='wall'?.98:bid==='hug'?(above?.705:.64):
   bid==='arnold'?1.08:bid==='row'?.68:1.22
  let width=this.atlas?.58:this.plus?.73:bid==='punch'?.8:bid==='wall'?.69:
   bid==='hug'?(side?.85:1.28):bid==='arnold'?.92:bid==='row'?.84:1.03
  if(this.close){width=.39;height=.39;if(this.plus&&this.viewKey==='back'){height=.265;width=.34}}
  const half=Math.max(height*(w<560?.95:1.1),width*(w<560?.86:1)*h/w)*.5
  Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half*.94,bottom:-half*1.06})
  camera.updateProjectionMatrix();this.dirty=true
 }
 landmark(i){
  const cat=i?(this.focusCat||'sa'):'blade'
  if(this.atlas){
   const sign=this.side==='left'?-1:1
   const obj=this.items.find(x=>x.category===cat&&x.mesh.visible&&(this.side!=='both'||x.side==='right'))
   if(!obj)return null
   if(!obj.point){
    const p=obj.mesh.geometry.attributes.position
    if(cat==='sa'||cat==='blade'){
     const aim=cat==='sa'?v(-sign*135,-84,1193):v(-sign*110,-18,1294)
     let min=Infinity;const test=v()
     for(let j=0;j<p.count;j+=6){
      test.fromBufferAttribute(p,j);const dist=test.distanceToSquared(aim)
      if(dist<min){min=dist;obj.point=test.clone()}
     }
    }else{
     if(!obj.mesh.geometry.boundingBox)obj.mesh.geometry.computeBoundingBox()
     obj.point=obj.mesh.geometry.boundingBox.getCenter(v())
    }
   }
   return obj.mesh.localToWorld(obj.point.clone())
  }
  if(!i)return this.rigs[0][2].localToWorld(v(-.06,-.048,-.052))
  if(cat==='traps')return this.paths[0][1].localToWorld(this.paths[0][1].sample(12))
  if(cat==='rhomb')return this.paths[0][8].localToWorld(this.paths[0][8].sample(12))
  if(cat==='pmin')return this.paths[0][10].localToWorld(this.paths[0][10].sample(12))
  const sel=this.selection>=4&&this.selection<=6?this.selection:4
  if(!this.config?.solverPaths&&this.fans[0]){
   return this.fans[0].group.localToWorld(this.fans[0].sample(sel,15))
  }
  const line=this.paths[0][sel]
  return line.localToWorld(line.sample(16))
 }
 mark(){
  const w=this.host.clientWidth,h=this.host.clientHeight
  const newLines=[]
  let previous
  const catNames={sa:'Serratus anterior',traps:'Trapezius',rhomb:'Rhomboids & levator',pmin:'Pectoralis minor',spost:'Posterior serratus',near:'Nearby movers'}
  const catColors={sa:'#b93821',traps:'#2464a6',rhomb:'#6e459a',pmin:'#b86e14',spost:'#546750',near:'#9b6560'}
  for(let i=0;i<2;i++){
   const el=this.labels[i],category=i?(this.focusCat||'sa'):'blade'
   const pt=this.markers&&this.config?.[category]&&this.landmark(i)
   if(!pt){el.hidden=true;continue}
   pt.project(this.camera)
   const x=(pt.x+1)*w/2,y=(1-pt.y)*h/2
   if(x<0||x>w||y<0||y>h-38){el.hidden=true;continue}
   el.hidden=false
   const label=i?(this.atlas?(catNames[category]||'Serratus anterior'):this.focusCat&&this.focusCat!=='sa'?(catNames[this.focusCat]):this.selection>=4&&this.selection<=6?['Lower serratus','Middle serratus','Upper serratus'][this.selection-4]:this.config?.solverPaths?'Serratus paths (3)':'Serratus anterior'):'Scapula'
   const col=i?(catColors[category]||'#b93821'):'#006d60'
   el.style.setProperty('--color',col)
   if(el.textContent!==label)el.innerHTML='<i></i>'+label
   const ew=el.offsetWidth,eh=el.offsetHeight
   const right=x>w/2
   let ex=right?w-ew-14:14
   let ey=T.MathUtils.clamp(y+(i?32:-55),7,h-eh-53)
   if(Math.abs(ex+ew/2-x)<ew/2+24&&Math.abs(ey+eh/2-y)<eh+12)ey=y<h/2?y+30:y-55
   if(previous&&Math.abs(ey-previous[1])<eh+8&&Math.abs(ex-previous[0])<ew+8)ey=previous[1]+eh+8
   const key=$('traceKey')
   const limit=!key.hidden&&ex<key.offsetLeft+key.offsetWidth+5?key.offsetTop-eh-6:h-eh-51
   ey=T.MathUtils.clamp(ey,4,limit)
   if(previous&&Math.abs(ey-previous[1])<eh+5&&Math.abs(ex-previous[0])<ew+5)
    ey=previous[1]-eh-6
   if(ey<4){el.hidden=true;continue}
   previous=[ex,ey]
   el.style.left=ex+'px';el.style.top=ey+'px'
   const tx=T.MathUtils.clamp(x,ex+4,ex+ew-4),ty=ey+eh/2
   newLines.push('<path d="M'+x+' '+y+' L'+tx+' '+ty+'" stroke="'+col+'" opacity=".85"/><circle cx="'+x+'" cy="'+y+'" r="3.4" fill="'+col+'" stroke="#ffffff"/>')
  }
  $('leaders').innerHTML=newLines.join('')
 }
 render(){
  if(!this.dirty||!this.ready)return
  this.renderer.render(this.scene,this.camera);this.mark();this.dirty=false
 }
}
