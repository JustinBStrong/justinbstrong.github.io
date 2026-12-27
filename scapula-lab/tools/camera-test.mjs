// Exercise the projection math without a browser. Requires Node 22.15 or later.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import {OrthographicCamera, Vector3} from '../vendor/three.module.js'
registerHooks({
 resolve(name,context,next){
  if(name==='three')return {url:new URL('../vendor/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(name,context)
 }
})
const {ModelControls, Viewer} = await import('../viewer.js')
const width=400,height=320,left=10,top=155
const cam=new OrthographicCamera(-.5,.5,.364,-.436,.01,20)
cam.position.set(1,1,2)
const controls=new ModelControls(cam)
Object.assign(controls,{
 zoomToCursor:true,screenSpacePanning:true,minZoom:.5,maxZoom:8,
 domElement:{clientWidth:width,clientHeight:height,getBoundingClientRect:()=>({left,top,width,height})}
})
const project=pt=>{
 cam.updateMatrixWorld()
 const p=pt.clone().project(cam)
 return [left+(1+p.x)*width/2,top+(1-p.y)*height/2]
}
function at(x,y){
 cam.updateMatrixWorld()
 return new Vector3(2*(x-left)/width-1,1-2*(y-top)/height,0).unproject(cam)
}
function check(pt,x,y){
 const [a,b]=project(pt)
 assert(Math.hypot(a-x,b-y)<.01,'Expected '+[x,y]+', got '+[a,b])
}
const start=at(150,265)
const touch=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pageX:x,pageY:y+410})
for(const e of [touch(1,100,265),touch(2,200,265)]){
 controls._addPointer(e)
 controls._trackPointer(e)
 controls._onTouchStart(e)
}
controls._onTouchMove(touch(2,300,265))
assert.equal(cam.zoom,2)
check(start,200,265)
controls._onTouchMove(touch(1,80,285))
check(start,190,275)
console.log('Scrolled pinch, two-finger pan and focal point OK')
const item=at(170,300)
controls._handleMouseWheel({clientX:170,clientY:300,deltaY:-100})
check(item,170,300)
console.log('Pointer zoom OK')
const viewer=Object.create(Viewer.prototype)
Object.assign(viewer,{camera:cam,controls,presetCenter:controls.target.clone(),config:{blade:true,sa:true},landmark:()=>controls.target.clone().add(new Vector3(.12,.06,0))})
const saved=controls.target.clone()
viewer.toolbarZoom(10)
assert.equal(cam.zoom,8)
assert(controls.target.distanceTo(saved)>.1)
viewer.toolbarZoom(1)
assert(controls.target.distanceTo(saved)<.00001)
viewer.presetCenter=null
viewer.toolbarZoom(3)
assert(controls.target.distanceTo(saved)<.00001)
viewer.toolbarZoom(.1)
assert.equal(cam.zoom,.5)
console.log('Button and slider zoom, manual framing and zoom limits OK')
