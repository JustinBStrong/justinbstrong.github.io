import * as T from './vendor/three.module.js'
import {OrbitControls} from './vendor/OrbitControls.js'
import {GLTFLoader} from './vendor/GLTFLoader.js'

const $=id=>document.getElementById(id),v=(...a)=>new T.Vector3(...a)
const coral='#ff8361',mint='#75d6bd',ice='#8cbeeb'
const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.65,side:T.DoubleSide,...options})
const arr=async id=>{const res=await fetch('./assets/'+id+'.json');if(!res.ok)throw Error('Unable to load '+id);return res.json()}
function add(parent,geo,m){const mesh=new T.Mesh(geo,m);parent.add(mesh);return mesh}
function boneMaterial(id){return mat(id==='scapula'?'#55c9a8':id==='clavicle'?'#edd9b8':'#e3dccb')}
function opacity(material,x){
 material.opacity=x
 if(material.transparent!==(x<1)){material.transparent=x<1;material.depthWrite=x>=1;material.needsUpdate=true}
}
const toPose=(object,b,c,f)=>{
 object.position.fromArray(b).lerp(v().fromArray(c),f)
 object.quaternion.fromArray(b,3).slerp(new T.Quaternion().fromArray(c,3),f)
}
function lineMesh(parent,color,radius){
 const radial=8,n=24,pos=new T.BufferAttribute(new Float32Array(n*radial*3),3)
 const geo=new T.BufferGeometry(),ix=[]
 for(let i=0;i<n-1;i++)for(let k=0;k<radial;k++){
  const a=i*radial+k,b=i*radial+(k+1)%radial
  ix.push(a,b,a+radial,b,b+radial,a+radial)
 }
 geo.setAttribute('position',pos);geo.setIndex(ix)
 const mesh=add(parent,geo,mat(color,{emissive:color,emissiveIntensity:.16}))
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
   for(let k=0;k<radial;k++){
    // Narrow the illustrative tube near the origin on the thin scapula.
    const taper=.05+.95*T.MathUtils.smoothstep(i,0,6)
    const theta=2*Math.PI*k/radial,r=radius*width*taper*(.12+.88*Math.pow(Math.sin(Math.PI*i/(n-1)),.42))
    const p=points[i].clone().addScaledVector(normal,Math.cos(theta)*r).addScaledVector(bin,Math.sin(theta)*r)
    pos.setXYZ(i*radial+k,p.x,p.y,p.z)
   }
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 return mesh
}
export class Viewer{
 constructor(){
  this.host=$('viewport')
  this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  this.renderer.setPixelRatio(Math.min(2,devicePixelRatio));this.host.prepend(this.renderer.domElement)
  this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
  this.controls=new OrbitControls(this.camera,this.renderer.domElement)
  Object.assign(this.controls,{minZoom:.48,maxZoom:12,screenSpacePanning:true,rotateSpeed:.69,zoomSpeed:1.13})
  this.scene.add(new T.HemisphereLight(0xfff7ef,0xa5bdcb,1.15))
  this.scene.add(this.camera)
  for(const [x,y,z,col,intensity] of [[-2,4,3,0xffefdb,2.05],[2,1,-3,0xa6daff,2.1],[4,-1,2,0xffeee2,.54]]){
   const light=new T.DirectionalLight(col,intensity);light.position.set(x,y,z);this.camera.add(light)
  }
  this.controls.addEventListener('change',()=>{this.dirty=true})
  this.controls.addEventListener('start',()=>{document.querySelectorAll('[data-view]').forEach(e=>e.setAttribute('aria-pressed','false'))})
  this.root=new T.Group();this.scene.add(this.root)
  this.cache=new Map();this.markers=true;this.compare=false;this.close=false;this.side='right';this.selection=-1
  this.labels=[0,1].map((i)=>{
   const el=document.createElement('div');el.className='pin';el.style.setProperty('--color',i?coral:mint)
   $('pins').append(el);return el
  })
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.host)
 }
 async request(id){
  if(!this.cache.has(id))this.cache.set(id,id==='anatomy'?new GLTFLoader().loadAsync('./assets/anatomy.glb'):arr(id))
  try{return await this.cache.get(id)}catch(err){this.cache.delete(id);throw err}
 }
 async load(id){
  this.next=id
  const atlas=id==='anatomy', [geo,frames]=await Promise.all([this.request(atlas?id:'geometry'),atlas?null:this.request(id)])
  if(id!==this.next)return
  if(this.model)this.root.remove(this.model)
  this.id=id;this.frames=frames;this.atlas=atlas;this.close=false;this.model=new T.Group();this.root.add(this.model)
  this.plus=id==='plus';this.research=!!frames?.[0].a;this.selection=-1
  this.root.rotation.set(0,0,this.plus?-Math.PI/2:0)
  this.bones=[];this.paths=[];this.ghosts=[];this.tracks=[];this.items=[];this.rigs=[]
  if(atlas)this.makeAtlas(geo)
  else this.makeMotion(geo)
  this.ready=true;this.defaultCamera();this.resize()
 }
 makeAtlas(gltf){
  const group=gltf.scene;group.rotation.x=-Math.PI/2;group.position.set(0,-1.24,-.1);group.scale.setScalar(.001)
  this.model.add(group)
  group.traverse(obj=>{
   if(!obj.isMesh)return
   const id=obj.name,name=gltf.parser.json.meshes.find(m=>m.name===id)?.extras?.name
   if(!name)throw Error('Missing structure label for '+id)
   const category=['FMA13395','FMA13396'].includes(id)?'blade':['FMA13398','FMA13399'].includes(id)?'sa':
    ['FMA23130','FMA23131','FMA13322','FMA13323'].includes(id)?'arm':/trapezius/.test(name)?'traps':/dorsi|pectoralis|subscapularis|deltoid/.test(name)?'near':'ribs'
   if(!obj.geometry.attributes.normal)obj.geometry.computeVertexNormals()
   if(!obj.userData.styled){obj.material=mat(({sa:'#e86e54',blade:mint,near:'#be8380',traps:'#98b8db'})[category]||'#e0d8c4');obj.userData.styled=true}
   this.items.push({mesh:obj,category,side:/left/.test(name)?'left':'right'})
  })
 }
 makeMotion(geo){
  const both=this.plus||['wall','hug'].includes(this.id)
  if(!this.shapes){
   this.shapes={}
   for(const [key,data] of Object.entries(geo.meshes)){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data.v,3));g.setIndex(data.f);g.computeVertexNormals();g.computeBoundingBox()
    this.shapes[key]=g
   }
  }
  for(let i=0;i<(both?2:1);i++){
   const side=new T.Group();this.model.add(side);side.scale.z=i?-1:1
   const rig=geo.bodies.map(()=>new T.Group());side.add(...rig);this.rigs.push(rig)
   for(const [key,{body}] of Object.entries(geo.meshes)){
    if(i&&body==='thorax')continue
    const geometry=this.shapes[key],mesh=add(rig[geo.bodies.indexOf(body)],geometry,boneMaterial(key))
    const category=key==='scapula'?'blade':body==='thorax'?'ribs':'arm'
    this.items.push({mesh,category})
    if(category==='blade'){
     const outline=new T.LineSegments(new T.EdgesGeometry(geometry,32),new T.LineBasicMaterial({color:0xc1fff4,transparent:true,opacity:.23,depthTest:false}))
     side.add(outline);outline.renderOrder=5;this.ghosts.push(outline)
     const track=new T.Group();side.add(track);this.tracks.push(track)
     const pts=[],bottom=geometry.attributes.position
     let tip=v(0,1,0)
     for(let n=0;n<bottom.count;n++)if(bottom.getY(n)<tip.y)tip.fromBufferAttribute(bottom,n)
     const start=this.plus?50:0,end=this.research?this.frames.reduce((peak,fr,k)=>fr.b[6][1]>this.frames[peak].b[6][1]?k:peak,0):this.frames.length-1
     for(let k=start;k<=end;k+=1){
      const [tr,,sc]=this.frames[k].b
      pts.push(tip.clone().applyQuaternion(new T.Quaternion().fromArray(sc,3)).add(v().fromArray(sc)).sub(v().fromArray(tr)).applyQuaternion(new T.Quaternion().fromArray(tr,3).invert()))
     }
     const trail=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#ffda8c',transparent:true,depthTest:false,opacity:.95}))
     trail.renderOrder=7;track.add(trail)
     const dot=add(track,new T.SphereGeometry(.0045,12,8),new T.MeshBasicMaterial({color:'#ffdb8c',transparent:true,depthTest:false}))
     dot.position.copy(pts[0]);dot.renderOrder=8
     const current=add(rig[2],new T.SphereGeometry(.0068,16,10),new T.MeshBasicMaterial({color:'#ffda8c',transparent:true,depthTest:false}))
     current.renderOrder=8;current.position.copy(tip)
     track.userData.dot=current
    }
   }
   const lines=geo.muscles.map((name,j)=>lineMesh(side,j>=4?coral:ice,j>=4?.006:.0038))
   this.paths.push(lines)
   if(this.plus){
    const rail=mat('#81a6b0'),dark=mat('#44616d')
    const handle=add(side,new T.CylinderGeometry(.014,.014,.18,20),rail);handle.position.set(.465,-.005,.182)
    for(const y of [-.077,.067]){
     const foot=add(side,new T.BoxGeometry(.069,.026,.082),dark);foot.position.set(.50,y,.182)
    }
   }
  }
  if(this.plus||this.id==='wall'){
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
 layers(config){
  this.config=config
  if(!this.ready)return
  for(const {mesh,category,side} of this.items){
   mesh.visible=config[category]&&(!this.atlas||category==='ribs'||this.side==='both'||this.side===side)
   opacity(mesh.material,['ribs','blade','arm'].includes(category)?config.opacity:1)
  }
  this.paths.forEach(lines=>lines.forEach((m,j)=>m.visible=j>=4?config.sa:config.traps))
  this.ghosts.forEach(g=>g.visible=this.compare&&config.blade)
  this.tracks.forEach(g=>{g.visible=this.compare&&config.blade;g.userData.dot.visible=g.visible})
  this.dirty=true
 }
 animate(pos,phase){
  if(!this.ready||this.atlas)return
  const i=pos*(this.frames.length-1),a=this.frames[Math.floor(i)],b=this.frames[Math.ceil(i)],f=i%1
  const initial=this.frames[this.plus?50:0]
  for(let side=0;side<this.rigs.length;side++){
   this.rigs[side].forEach((obj,j)=>toPose(obj,a.b[j],b.b[j],f))
   toPose(this.tracks[side],a.b[0],b.b[0],f)
   const ghost=this.ghosts[side];toPose(ghost,initial.b[2],initial.b[2],0)
   // Align the reference to the current thorax, so motion of the body
   // against the floor does not look like movement of the blade on the ribs.
   const start=new T.Matrix4().compose(v().fromArray(initial.b[0]),new T.Quaternion().fromArray(initial.b[0],3),v(1,1,1))
   const torso=this.rigs[side][0];torso.updateMatrix();ghost.applyMatrix4(torso.matrix.clone().multiply(start.invert()))
   this.paths[side].forEach((line,j)=>{
    const value=a.a?T.MathUtils.lerp(a.a[j],b.a[j],f):0
    const chosen=this.selection===j,sa=j>=4
    line.set(a.p[j],b.p[j],f,chosen?1.38:1)
    const color=new T.Color(sa?coral:ice)
    if(a.a)color.lerp(new T.Color(sa?'#ffdf90':'#d7f3ff'),Math.min(1,value*1.8))
    if(this.plus&&sa&&phase===0)color.multiplyScalar(.57)
    if(this.selection>=0&&!chosen)color.multiplyScalar(.35)
    line.material.color.copy(color);line.material.emissive.copy(color)
    line.material.emissiveIntensity=a.a?.07+value*.95:this.plus&&phase===2&&sa?.4:.15
   })
  }
  this.dirty=true
  return a.a?.map((x,j)=>T.MathUtils.lerp(x,b.a[j],f))
 }
 defaultCamera(){
  this.view(this.atlas?'oblique':this.id==='hug'?'above':this.id==='punch'?'side':'oblique')
 }
 view(key){
  if(!this.model)return
  this.viewKey=key
  const plus=this.plus,atlas=this.atlas,sgn=this.side==='left'?-1:1
  const dirs=plus?{oblique:[-1.16,1.74,.58],side:[0,.01,1],back:[0,1,.001],end:[1,.26,.02],front:[0,-1,.01]}:atlas?
   {oblique:[-sgn,.24,-.72],side:[-sgn,.04,0],front:[0,0,1],back:[0,0,-1],above:[-.02*sgn,1,-.01]}:
   {oblique:[-.84,.29,1],side:[0,.025,1],front:[1,0,0],back:[-1,0,0],above:[-.01,1,.001]}
  const dir=v(...(dirs[key]||dirs.oblique)).normalize()
  let center=this.plus?v(key==='oblique'?-.128:-.1,key==='oblique'?-.171:-.158,0):this.id==='wall'?v(.135,.06,0):this.id==='hug'?v(.095,-.07,0):this.id==='punch'?v(key==='above'?.16:.115,-.096,.05):this.research?v(-.018,0,.13):v(0,-.014,0)
  if(this.close)center=this.plus?v(-.078,.077,this.viewKey==='back'?.122:.103):this.id==='wall'?v(.01,-.025,.10):this.atlas?v(-sgn*.097,.02,-.04):v(-.09,-.042,.106)
  const cam=this.camera
  cam.up.set(0,1,0)
  if(plus&&key==='back')cam.up.set(0,0,-1)
  if(plus&&key==='front')cam.up.set(0,0,1)
  if(key==='above')cam.up.set(atlas?0:-1,0,atlas?-1:0)
  // OrbitControls caches this axis. Rebase it for overhead views so horizontal
  // drags still orbit the model instead of spinning at a pole.
  this.controls._quat.setFromUnitVectors(cam.up,v(0,1,0))
  this.controls._quatInverse.copy(this.controls._quat).invert()
  cam.position.copy(center).addScaledVector(dir,2.8);this.controls.target.copy(center)
  cam.zoom=1;this.controls.update();this.resize()
  document.querySelectorAll('[data-view]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.view===key+''))
 }
 resize(){
  const w=this.host.clientWidth,h=this.host.clientHeight
  if(!w||!h)return
  this.renderer.setSize(w,h,false)
  const camera=this.camera,side=this.viewKey==='side',above=this.viewKey==='above'
  let height=this.atlas?.51:this.plus?(this.viewKey==='back'?.50:this.viewKey==='oblique'?.755:.77):this.id==='punch'?(above?.72:.55):this.id==='wall'?.97:this.id==='hug'?(above?.705:.64):1.22
  let width=this.atlas?.58:this.plus?.73:this.id==='punch'?.8:this.id==='wall'?.69:this.id==='hug'?(side?.85:1.28):1.03
  if(this.close){width=.39;height=.39;if(this.plus&&this.viewKey==='back'){height=.265;width=.34}}
  const half=Math.max(height*1.1,width*h/w)*.5
  Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half*.91,bottom:-half*1.09})
  camera.updateProjectionMatrix();this.dirty=true
 }
 mark(){
  const w=this.host.clientWidth,h=this.host.clientHeight
  const newLines=[]
  let previous
  for(let i=0;i<2;i++){
   const el=this.labels[i],category=i?'sa':'blade'
   if(!this.markers||!this.config?.[category]){el.hidden=true;continue}
   const sign=this.side==='left'?-1:1
   let pt
   if(this.atlas){
    const obj=this.items.find(x=>x.category===category&&x.mesh.visible&&(this.side!=='both'||x.side==='right'))
    if(!obj){el.hidden=true;continue}
    const p=obj.mesh.geometry.attributes.position,aim=i?v(-sign*135,-84,1193):v(-sign*110,-18,1294)
    let min=Infinity
    const test=v()
    for(let j=0;j<p.count;j+=6){
     test.fromBufferAttribute(p,j);const dist=test.distanceToSquared(aim)
     if(dist<min){min=dist;pt=test.clone()}
    }
    obj.mesh.localToWorld(pt)
   }else if(i){
    const line=this.paths[0][this.selection>=4?this.selection:4]
    pt=line.localToWorld(line.sample(16))
   }else pt=this.rigs[0][2].localToWorld(v(-.06,-.048,-.052))
   pt.project(this.camera)
   const x=(pt.x+1)*w/2,y=(1-pt.y)*h/2
   if(x<0||x>w||y<0||y>h-38){el.hidden=true;continue}
   el.hidden=false
   const label=i?(this.atlas?'Serratus anterior':this.selection>=4?['Lower serratus','Middle serratus','Upper serratus'][this.selection-4]:'Serratus path'):'Scapula'
   if(el.textContent!==label)el.innerHTML='<i></i>'+label
   const ew=el.offsetWidth,eh=el.offsetHeight
   const right=x>w/2
   let ex=right?w-ew-14:14
   let ey=T.MathUtils.clamp(y+(i?32:-55),7,h-eh-53)
   if(ex+ew>w-56&&ey<130)ex-=42
   if(Math.abs(ex+ew/2-x)<ew/2+24&&Math.abs(ey+eh/2-y)<eh+12)ey=y<h/2?y+30:y-55
   if(previous&&Math.abs(ey-previous[1])<eh+8&&Math.abs(ex-previous[0])<ew+8)ey=previous[1]+eh+8
   // Reserve the blade path legend and tool rows even after zooming.
   const key=$('traceKey')
   const limit=!key.hidden&&ex<key.offsetLeft+key.offsetWidth+5?key.offsetTop-eh-6:h-eh-51
   ey=T.MathUtils.clamp(ey,4,limit)
   if(previous&&Math.abs(ey-previous[1])<eh+5&&Math.abs(ex-previous[0])<ew+5)
    ey=previous[1]-eh-6
   if(ey<4){el.hidden=true;continue}
   previous=[ex,ey]
   el.style.left=ex+'px';el.style.top=ey+'px'
   const tx=T.MathUtils.clamp(x,ex+4,ex+ew-4),ty=ey+eh/2,col=i?coral:mint
   newLines.push('<path d="M'+x+' '+y+' L'+tx+' '+ty+'" stroke="'+col+'" opacity=".85"/><circle cx="'+x+'" cy="'+y+'" r="3.4" fill="'+col+'" stroke="#10232d"/>')
  }
  $('leaders').innerHTML=newLines.join('')
 }
 render(){
  if(!this.dirty||!this.ready)return
  this.renderer.render(this.scene,this.camera);this.mark();this.dirty=false
 }
}
