import { createCityLife } from './city-life.js';
import { createCityServices } from './city-services.js';
import { createCityLandmarks } from './city-landmarks.js';
import { createCountryside } from './countryside.js';
import { createCityDistricts } from './city-districts.js';
import { createPoliceSystem } from './police-system.js';
import { createEmergencyServices } from './emergency-services.js';
import { createGameplaySystems } from './gameplay-systems.js';
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
const daySky = new THREE.Color(0x87b9d2);
const nightSky = new THREE.Color(0x101d38);
scene.background = daySky.clone();
scene.fog = new THREE.Fog(daySky.clone(), 65, 230);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const isMobileDevice = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
const renderer = new THREE.WebGLRenderer({antialias:!isMobileDevice});
renderer.setPixelRatio(Math.min(devicePixelRatio,isMobileDevice?1.25:1.75));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.06;
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = true;
renderer.domElement.style.imageRendering='auto';
document.body.appendChild(renderer.domElement);

// Small, seamless procedural surface maps add material detail without external downloads.
function makeSurfaceTexture(kind){
 const size=256,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size);
 const palettes={
  asphalt:[67,72,76],concrete:[145,145,137],stucco:[190,185,171],grass:[93,124,69]
 };
 const base=palettes[kind]||palettes.concrete;
 for(let i=0;i<image.data.length;i+=4){
  const n=(Math.random()-.5)*(kind==='asphalt'?42:kind==='grass'?48:30);
  image.data[i]=Math.max(0,Math.min(255,base[0]+n));
  image.data[i+1]=Math.max(0,Math.min(255,base[1]+n));
  image.data[i+2]=Math.max(0,Math.min(255,base[2]+n));
  image.data[i+3]=255;
 }
 ctx.putImageData(image,0,0);
 if(kind==='asphalt'){
  for(let i=0;i<950;i++){const x=Math.random()*size,y=Math.random()*size,r=.25+Math.random()*1.2;ctx.fillStyle=Math.random()>.5?'#252a2d55':'#c1c5c455';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  for(let i=0;i<5;i++){const x=Math.random()*size,y=Math.random()*size;ctx.strokeStyle='#25282a66';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.random()*18-9,y+Math.random()*12);ctx.stroke();}
 }else if(kind==='grass'){
  for(let i=0;i<1500;i++){const x=Math.random()*size,y=Math.random()*size;ctx.strokeStyle=Math.random()>.5?'#294f2c88':'#d1bd7180';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-1+Math.random()*3,y-2-Math.random()*5);ctx.stroke();}
 }else{
  for(let i=0;i<90;i++){const x=Math.random()*size,y=Math.random()*size;ctx.fillStyle=kind==='stucco'?'#786f6040':'#55554d30';ctx.fillRect(x,y,2+Math.random()*8,.5+Math.random()*2);}
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 return texture;
}
const surfaceMaps={asphalt:makeSurfaceTexture('asphalt'),concrete:makeSurfaceTexture('concrete'),stucco:makeSurfaceTexture('stucco'),grass:makeSurfaceTexture('grass')};
const surfaceMaterials={
 asphalt:new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceMaps.asphalt,roughness:.96}),
 concrete:new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceMaps.concrete,roughness:.94}),
 building:new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceMaps.stucco,roughness:.88}),
 grass:new THREE.MeshStandardMaterial({color:0xffffff,map:surfaceMaps.grass,roughness:1})
};
const sun = new THREE.DirectionalLight(0xffffff,2.0);
sun.position.set(-45,75,35); sun.castShadow=true; sun.shadow.mapSize.set(isMobileDevice?1024:2048,isMobileDevice?1024:2048); sun.shadow.camera.left=-100; sun.shadow.camera.right=100; sun.shadow.camera.top=100; sun.shadow.camera.bottom=-100; sun.shadow.bias=-0.00025; scene.add(sun);
let highGraphics=false;
const graphicsButton=document.getElementById('graphicsButton');
if(graphicsButton){
 graphicsButton.addEventListener('click',()=>{
  highGraphics=!highGraphics;
  const pixelCap=isMobileDevice?(highGraphics?1.7:1.25):(highGraphics?2:1.75);
  renderer.setPixelRatio(Math.min(devicePixelRatio,pixelCap));
  renderer.setSize(innerWidth,innerHeight);
  sun.shadow.map?.dispose();sun.shadow.map=null;
  const shadowSize=highGraphics?2048:(isMobileDevice?1024:2048);
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  renderer.shadowMap.needsUpdate=true;
  graphicsButton.textContent=highGraphics?'HD: ON':'HD: OFF';
  graphicsButton.setAttribute('aria-pressed',String(highGraphics));
  document.getElementById('hint').textContent=highGraphics?'High graphics enabled — may use more battery':'Balanced graphics enabled';
 });
}
const ambient = new THREE.HemisphereLight(0xc6e4ff,0x555d49,1.0); scene.add(ambient);

surfaceMaps.grass.repeat.set(38,38);
surfaceMaps.asphalt.repeat.set(1.2,1.2);
surfaceMaps.concrete.repeat.set(1.5,1.5);
surfaceMaps.stucco.repeat.set(1.25,1.25);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(520,520),surfaceMaterials.grass);
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const buildingPalette=new Set([0x9babb2,0xc5b39b,0x718b9c,0xb7a2a0,0x8d9c82,0x596b78]);
function box(w,h,d,color,x,y,z,parent=scene){
 let material;
 if(color===0x30363b) material=surfaceMaterials.asphalt;
 else if(color===0x9b9d98) material=surfaceMaterials.concrete;
 else if(buildingPalette.has(color)) material=new THREE.MeshStandardMaterial({color,map:surfaceMaps.stucco,roughness:.9});
 else material=new THREE.MeshStandardMaterial({color,roughness:.85});
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
 m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}

// Roads, lane markings and city blocks
for(let i=-100;i<=100;i+=50){
 box(13,.12,220,0x30363b,i,.07,0); box(220,.12,13,0x30363b,0,.075,i);
 for(const side of [-1,1]){
  box(2.1,.22,220,0x9b9d98,i+side*8.05,.12,0);
  box(220,.22,2.1,0x9b9d98,0,.12,i+side*8.05);
  box(.22,.28,220,0xd4d0c4,i+side*6.65,.15,0);
  box(220,.28,.22,0xd4d0c4,0,.15,i+side*6.65);
 }
 for(let p=-100;p<100;p+=12){box(.2,.145,5,0xf2edcf,i,.09,p);box(5,.145,.2,0xf2edcf,p,.09,i);}
}
const buildingColors=[0x9babb2,0xc5b39b,0x718b9c,0xb7a2a0,0x8d9c82,0x596b78];
const buildingColliders = [];
for(let x=-90;x<=90;x+=25) for(let z=-90;z<=90;z+=25){
 if(Math.abs(x%50)<10||Math.abs(z%50)<10) continue;
 if(Math.hypot(x-25,z-25)<16) continue;
 const h=9+Math.random()*25,w=10+Math.random()*5,d=10+Math.random()*5;
 box(w,h,d,buildingColors[Math.floor(Math.random()*buildingColors.length)],x,h/2,z);
 buildingColliders.push({x,z,halfW:w/2,halfD:d/2});
 const glass=new THREE.MeshStandardMaterial({color:0x8ed4e8,metalness:.38,roughness:.22,emissive:0x173746,emissiveIntensity:.16});
 for(let y=3.5;y<h-1.5;y+=4.2){
  for(let side of [-1,1]) for(let wz=-d/2+1.5;wz<d/2-1;wz+=3.2){
   const pane=new THREE.Mesh(new THREE.BoxGeometry(.13,1.65,1.85),glass);pane.position.set(x+side*(w/2+.015),y,z+wz);pane.castShadow=false;scene.add(pane);
  }
  for(let side of [-1,1]) for(let wx=-w/2+1.5;wx<w/2-1;wx+=3.2){
   const pane=new THREE.Mesh(new THREE.BoxGeometry(1.85,1.65,.13),glass);pane.position.set(x+wx,y,z+side*(d/2+.015));pane.castShadow=false;scene.add(pane);
  }
 }
 // Ground-floor entrance, canopy and rooftop utility details.
 const door=new THREE.Mesh(new THREE.BoxGeometry(1.25,2.55,.12),new THREE.MeshStandardMaterial({color:0x26343a,metalness:.35,roughness:.4}));
 door.position.set(x,1.28,z+d/2+.08);scene.add(door);
 const doorGlass=new THREE.Mesh(new THREE.BoxGeometry(.72,1.45,.035),new THREE.MeshStandardMaterial({color:0x6ca8bd,metalness:.25,roughness:.2,emissive:0x102b38,emissiveIntensity:.2}));
 doorGlass.position.set(x,1.55,z+d/2+.16);scene.add(doorGlass);
 const canopy=new THREE.Mesh(new THREE.BoxGeometry(3.2,.16,1.05),new THREE.MeshStandardMaterial({color:0x566b75,metalness:.3,roughness:.5}));
 canopy.position.set(x,2.85,z+d/2+.48);scene.add(canopy);
 const entryLamp=new THREE.PointLight(0xffd59a,.35,7,2);
 entryLamp.position.set(x,3.15,z+d/2+.7);scene.add(entryLamp);
 if(h>20){
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,1.7,12),new THREE.MeshStandardMaterial({color:0x657b83,metalness:.25,roughness:.65}));
  tank.position.set(x+w*.22,h+.85,z-d*.18);scene.add(tank);
  const aerial=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.5,6),new THREE.MeshStandardMaterial({color:0x515b60,metalness:.7}));
  aerial.position.set(x-w*.25,h+1.25,z+d*.18);scene.add(aerial);
 }
}
for(let x=-85;x<=85;x+=25) for(let z=-85;z<=85;z+=25){
 if(Math.abs(x%50)<10||Math.abs(z%50)<10) continue;
 const treeX=x+8,treeZ=z+8;
 if(Math.hypot(treeX-25,treeZ-25)<19) continue;
 if(Math.abs(treeX-Math.round(treeX/50)*50)>13&&Math.abs(treeZ-Math.round(treeZ/50)*50)>13){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.28,.42,3.2,8),new THREE.MeshStandardMaterial({color:0x65452b,roughness:1}));
  trunk.position.set(treeX,1.6,treeZ);trunk.castShadow=true;scene.add(trunk);
 }else continue;
 const leafMaterial=new THREE.MeshStandardMaterial({color:[0x286b43,0x347c4a,0x477e43][Math.floor(Math.random()*3)],roughness:1});
 const crown=new THREE.Mesh(new THREE.SphereGeometry(2.45,14,11),leafMaterial);
 crown.position.set(treeX,4.1,treeZ);crown.scale.set(1,1.12,.95);crown.castShadow=true;scene.add(crown);
 const upper=new THREE.Mesh(new THREE.SphereGeometry(1.65,12,9),leafMaterial);
 upper.position.set(treeX,5.3,treeZ);upper.castShadow=true;scene.add(upper);
}

// Character with articulated limbs for a simple walk cycle.
const player=new THREE.Group(); scene.add(player);
const bodyMat=new THREE.MeshStandardMaterial({color:0x1d344d,roughness:.8});
const skinMat=new THREE.MeshStandardMaterial({color:0xc58f69,roughness:.9});
const trouserMat=new THREE.MeshStandardMaterial({color:0x202a35,roughness:.9});
const torso=new THREE.Mesh(new THREE.BoxGeometry(.82,1.05,.48),bodyMat);
torso.position.y=1.28;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),skinMat);

head.position.y=2.02;head.castShadow=true;player.add(head);
// Character detail pass: hair, eyes, nose, jacket trim, belt and shoe soles.
const hairMat=new THREE.MeshStandardMaterial({color:0x17191b,roughness:1});
const darkMat=new THREE.MeshStandardMaterial({color:0x17212a,roughness:.9});
const trimMat=new THREE.MeshStandardMaterial({color:0x4c91ad,roughness:.8});
const hair=new THREE.Mesh(new THREE.SphereGeometry(.315,14,8,0,Math.PI*2,0,Math.PI*.52),hairMat);
hair.position.set(0,2.13,-.015);player.add(hair);
for(const side of [-1,1]){
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),darkMat);
 eye.position.set(side*.105,2.045,.276);player.add(eye);
}
const nose=new THREE.Mesh(new THREE.BoxGeometry(.075,.09,.09),skinMat);
nose.position.set(0,1.99,.305);player.add(nose);
const jacketFront=new THREE.Mesh(new THREE.BoxGeometry(.12,.78,.035),trimMat);
jacketFront.position.set(0,1.29,.25);player.add(jacketFront);
const belt=new THREE.Mesh(new THREE.BoxGeometry(.84,.12,.5),darkMat);
belt.position.set(0,.88,0);player.add(belt);
const shoeDetails=[];

const armPivots=[],legPivots=[];
for(const side of [-1,1]){
 const arm=new THREE.Group();arm.position.set(side*.51,1.67,0);player.add(arm);
 const upperArm=new THREE.Mesh(new THREE.BoxGeometry(.23,.72,.25),bodyMat);
 upperArm.position.y=-.34;upperArm.castShadow=true;arm.add(upperArm);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),skinMat);
 hand.position.y=-.73;arm.add(hand);armPivots.push(arm);
 const leg=new THREE.Group();leg.position.set(side*.22,.78,0);player.add(leg);
 const thigh=new THREE.Mesh(new THREE.BoxGeometry(.31,.78,.34),trouserMat);
 thigh.position.y=-.38;thigh.castShadow=true;leg.add(thigh);
 const shoe=new THREE.Mesh(new THREE.BoxGeometry(.34,.16,.48),new THREE.MeshStandardMaterial({color:0x111820}));
 shoe.position.set(0,-.78,.08);leg.add(shoe);legPivots.push(leg);
}
let walkCycle=0;

// A physical, walk-in vehicle garage in the city (not just a menu).
const garageLocation=new THREE.Vector3(25,0,25);
const garageGroup=new THREE.Group();scene.add(garageGroup);
box(19,.35,17,0x555e62,25,.18,25,garageGroup);
box(18,.25,16,0x202a30,25,.48,25,garageGroup);
box(18,.55,.5,0x26343b,25,7.1,33,garageGroup);
box(.55,7,16,0x34434a,16,3.8,25,garageGroup);
box(.55,7,16,0x34434a,34,3.8,25,garageGroup);
box(19,.7,17,0x26343b,25,7.5,25,garageGroup);
box(.35,6.4,.45,0x77858b,16.4,3.5,17,garageGroup);
box(.35,6.4,.45,0x77858b,33.6,3.5,17,garageGroup);
box(18,.55,.6,0x34434a,25,6.8,17,garageGroup);
box(10,1.25,.28,0x071923,25,6.15,16.65,garageGroup);
box(8,.12,.08,0x45d9ff,25,6.15,16.45,garageGroup);
const garageSign=new THREE.Mesh(new THREE.BoxGeometry(7.5,1.05,.18),new THREE.MeshStandardMaterial({color:0x102b3a,emissive:0x087da5,emissiveIntensity:.75,metalness:.25,roughness:.35}));
garageSign.position.set(25,8.25,16.55);garageGroup.add(garageSign);
for(const x of [20,30]){
 const lift=box(.22,2.5,.22,0xe0a52b,x,1.45,24,garageGroup);
 box(.28,.16,3.5,0xe0a52b,x,2.7,24,garageGroup);
}
for(const z of [20,29]){
 box(7,.08,.12,0x38b9dc,25,.57,z,garageGroup);
}
for(const x of [20,30]){
 const lamp=new THREE.PointLight(0xb9eaff,2.2,17,2);lamp.position.set(x,6.3,24);garageGroup.add(lamp);
}
const garageMarker=new THREE.Mesh(new THREE.TorusGeometry(2.5,.12,8,32),new THREE.MeshBasicMaterial({color:0x39dfff}));
garageMarker.rotation.x=-Math.PI/2;garageMarker.position.set(25,.72,14);scene.add(garageMarker);
const garageLabel=document.createElement('div');
garageLabel.id='garageWorldLabel';garageLabel.textContent='CITY GARAGE';
document.body.appendChild(garageLabel);

// Vehicle collection and garage
let driving=false,ridingBus=null,yaw=0,speed=0,gameTime=8,jumpVelocity=0;
const vehicleTypes=[
 {name:'Street Sedan',type:'sedan',color:0xc52e32,top:0x9ac6d6,power:7,max:15},
 {name:'City SUV',type:'suv',color:0x276b45,top:0x719b9e,power:6,max:12},
 {name:'Sport Coupe',type:'sport',color:0xe0a52b,top:0x26394b,power:10,max:21},
 {name:'Off-road 4x4',type:'offroad',color:0xaaa99a,top:0x455344,power:8,max:16},
 {name:'Street Motorcycle',type:'motorcycle',color:0xd52d32,top:0x252a30,power:9,max:24}
];
let selectedVehicle=(()=>{try{return THREE.MathUtils.clamp(Number(localStorage.getItem('openCityVehicle')||0),0,4)|0;}catch{return 0;}})(),car=new THREE.Group(),wheels=[],vehicleHeadlights=[],vehicleBrakeLamps=[];
function buildVehicle(spec){
 const group=new THREE.Group(),wheelSet=[],headlights=[],brakeLamps=[];
 if(spec.type==='motorcycle'){
  const rubber=new THREE.MeshStandardMaterial({color:0x111315,roughness:1});
  const metal=new THREE.MeshStandardMaterial({color:0x9ba7ad,metalness:.65,roughness:.35});
  const paint=new THREE.MeshStandardMaterial({color:spec.color,metalness:.25,roughness:.4});
  for(const z of [-1.05,1.05]){
   const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.2,20),rubber);
   wheel.rotation.z=Math.PI/2;wheel.position.set(0,-.12,z);group.add(wheel);wheelSet.push(wheel);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.22,12),metal);
   hub.rotation.z=Math.PI/2;hub.position.set(0,-.12,z);group.add(hub);
  }
  const frame=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,1.35),metal);frame.position.set(0,.28,0);group.add(frame);
  const tank=new THREE.Mesh(new THREE.SphereGeometry(.43,14,10),paint);tank.scale.set(.85,.7,1.15);tank.position.set(0,.58,-.12);group.add(tank);
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.58,.18,.75),new THREE.MeshStandardMaterial({color:0x17191b}));seat.position.set(0,.68,.48);group.add(seat);
  const engine=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.48),metal);engine.position.set(0,.12,.2);group.add(engine);
  const fork=new THREE.Mesh(new THREE.BoxGeometry(.12,.85,.12),metal);fork.position.set(0,.27,-.82);fork.rotation.x=-.22;group.add(fork);
  const handle=new THREE.Mesh(new THREE.BoxGeometry(1.05,.1,.12),metal);handle.position.set(0,.83,-.83);group.add(handle);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.19,12,8),new THREE.MeshBasicMaterial({color:0xfff1bd}));lamp.position.set(0,.65,-.92);group.add(lamp);
  const beam=new THREE.PointLight(0xffe6b2,0,24,2);beam.position.set(0,.62,-1.05);group.add(beam);headlights.push(beam);
  const rear=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.08),new THREE.MeshStandardMaterial({color:0x8d1010,emissive:0x000000}));rear.position.set(0,.48,1.05);group.add(rear);brakeLamps.push(rear);
  return {group,wheels:wheelSet,headlights,brakeLamps};
 }
 const width=spec.type==='suv'||spec.type==='offroad'?2.45:2.2;
 const length=spec.type==='sport'?4.4:4;
 box(width,.68,length,spec.color,0,0,0,group);
 box(width*.82,.72,spec.top,0,.0,.62,-.18,group);
 for(const x of [-width*.48,width*.48]) for(const z of [-1.28,1.28]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(spec.type==='offroad'?.44:.38,spec.type==='offroad'?.44:.38,.24,16),new THREE.MeshStandardMaterial({color:0x17191b}));
  wheel.rotation.z=Math.PI/2;wheel.position.set(x,-.27,z);group.add(wheel);wheelSet.push(wheel);
 }
 const rubber=new THREE.MeshStandardMaterial({color:0x111315,roughness:.94});
 const alloy=new THREE.MeshStandardMaterial({color:0xb9c2c7,metalness:.82,roughness:.24});
 const darkGlass=new THREE.MeshStandardMaterial({color:0x315365,metalness:.42,roughness:.18,transparent:true,opacity:.82});
 const chrome=new THREE.MeshStandardMaterial({color:0x9ca8ad,metalness:.8,roughness:.22});
 for(const x of [-width*.48,width*.48]) for(const z of [-1.28,1.28]){
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.255,16),alloy);rim.rotation.z=Math.PI/2;rim.position.set(x,-.27,z);group.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.27,12),chrome);hub.rotation.z=Math.PI/2;hub.position.set(x,-.27,z);group.add(hub);
 }
 // Front grille, bumpers and rear exhaust give each car a more finished silhouette.
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.82,.25,.08),new THREE.MeshStandardMaterial({color:0x10191e,metalness:.25,roughness:.55}));
 grille.position.set(0,-.02,2.045);group.add(grille);
 for(let x of [-.78,.78]){
  const bumper=new THREE.Mesh(new THREE.BoxGeometry(.48,.18,.22),chrome);bumper.position.set(x,-.25,2.02);group.add(bumper);
  const rearBumper=new THREE.Mesh(new THREE.BoxGeometry(.48,.18,.22),chrome);rearBumper.position.set(x,-.25,-2.02);group.add(rearBumper);
  const mirror=new THREE.Mesh(new THREE.BoxGeometry(.18,.12,.25),spec.type==='sport'?paintMirror():chrome);
  mirror.position.set(x*1.12,.86,.55);group.add(mirror);
 }
 function paintMirror(){return new THREE.MeshStandardMaterial({color:spec.color,metalness:.35,roughness:.35});}
 // Windscreen and rear glass overlays.
 const windshield=new THREE.Mesh(new THREE.BoxGeometry(width*.72,.43,.035),darkGlass);
 windshield.position.set(0,.99,.48);windshield.rotation.x=-.16;group.add(windshield);
 const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(width*.68,.38,.035),darkGlass);
 rearGlass.position.set(0,.99,-.78);rearGlass.rotation.x=.16;group.add(rearGlass);
 for(const x of [-.68,.68]){
  const lens=new THREE.Mesh(new THREE.BoxGeometry(.42,.2,.08),new THREE.MeshStandardMaterial({color:0xfff0c2,emissive:0x55401b,emissiveIntensity:.35}));
  lens.position.set(x,.28,2.02);group.add(lens);
  const beam=new THREE.PointLight(0xffe6b2,0,30,2);beam.position.set(x,.38,2.08);group.add(beam);headlights.push(beam);
  const rear=new THREE.Mesh(new THREE.BoxGeometry(.38,.18,.08),new THREE.MeshStandardMaterial({color:0x9b1717,emissive:0x250000}));
  rear.position.set(x,.32,-2.02);group.add(rear);brakeLamps.push(rear);
 }
 // Roof rails on utility vehicles.
 if(spec.type==='suv'||spec.type==='offroad'){
  for(const x of [-.82,.82]){
   const rail=new THREE.Mesh(new THREE.BoxGeometry(.07,.09,2.55),chrome);rail.position.set(x,1.04,-.12);group.add(rail);
  }
 }
 return {group,wheels:wheelSet,headlights,brakeLamps};
}
function selectVehicle(index){
 selectedVehicle=index;
 try{localStorage.setItem('openCityVehicle',String(index));}catch{}
 if(car.parent)scene.remove(car);
 const built=buildVehicle(vehicleTypes[index]);car=built.group;wheels=built.wheels;vehicleHeadlights=built.headlights;vehicleBrakeLamps=built.brakeLamps;
 car.position.set(25,.65,24);car.rotation.y=Math.PI; yaw=Math.PI;scene.add(car);speed=0;
 document.querySelectorAll('#vehicleChoices button').forEach((b,i)=>b.classList.toggle('selected',i===index));
 document.getElementById('hint').textContent=vehicleTypes[index].name+' selected — go to your car';
}
vehicleTypes.forEach((v,i)=>{
 const b=document.createElement('button');b.innerHTML=v.name+'<span>Max speed: '+v.max+' km/h</span>';
 b.addEventListener('click',()=>{if(driving){document.getElementById('hint').textContent='Exit your current vehicle first';return;}selectVehicle(i);});
 document.getElementById('vehicleChoices').appendChild(b);
});
selectVehicle(selectedVehicle);
const garagePanel=document.getElementById('garagePanel');
document.getElementById('garageButton').addEventListener('click',()=>{
 if(driving){document.getElementById('hint').textContent='Exit the vehicle before opening the garage';return;}
 garagePanel.classList.add('open');garagePanel.setAttribute('aria-hidden','false');
});
document.getElementById('closeGarage').addEventListener('click',()=>{garagePanel.classList.remove('open');garagePanel.setAttribute('aria-hidden','true');});
// Automatic weather: clear, cloudy and rain
let weather='CLEAR', weatherTimer=55;
const rainCount=420;
const rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){rainPositions[i*3]=(Math.random()-.5)*70;rainPositions[i*3+1]=Math.random()*35;rainPositions[i*3+2]=(Math.random()-.5)*70;}
const rainGeometry=new THREE.BufferGeometry();
rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rain=new THREE.Points(rainGeometry,new THREE.PointsMaterial({color:0xc5e6ff,size:.13,transparent:true,opacity:.7}));
rain.visible=false; scene.add(rain);
function setWeather(next){
 weather=next; rain.visible=weather==='RAIN';
 document.getElementById('weather').textContent=weather;
 scene.fog.near=weather==='CLOUDY'?35:weather==='RAIN'?22:65;
 scene.fog.far=weather==='CLOUDY'?150:weather==='RAIN'?110:230;
}
const weatherChoices=['CLEAR','CLOUDY','RAIN'];
function updateRain(dt,focus){
 if(!rain.visible)return;
 const p=rainGeometry.attributes.position;
 for(let i=0;i<rainCount;i++){
  let x=p.getX(i),y=p.getY(i)-dt*24,z=p.getZ(i);
  if(y<0){y=25+Math.random()*10;x=focus.x+(Math.random()-.5)*70;z=focus.z+(Math.random()-.5)*70;}
  p.setXYZ(i,x,y,z);
 }
 p.needsUpdate=true; rain.position.set(0,0,0);
}

const keys={forward:false,back:false,left:false,right:false,sprint:false,accelerate:false,brake:false};
let joystickX=0,joystickY=0;
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key,down=e=>{e.preventDefault();keys[k]=true},up=e=>{e.preventDefault();keys[k]=false};
 b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);
});
let audioContext=null,engineOscillator=null,engineGain=null,soundEnabled=false;
const soundButton=document.getElementById('soundButton');
soundButton.addEventListener('click',async()=>{
 soundEnabled=!soundEnabled;
 if(soundEnabled){
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine){soundEnabled=false;document.getElementById('hint').textContent='Game audio is not supported on this browser';return;}
  if(!audioContext){
   audioContext=new AudioEngine();
   engineOscillator=audioContext.createOscillator();
   const filter=audioContext.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;
   engineGain=audioContext.createGain();engineGain.gain.value=0;
   engineOscillator.type='sawtooth';engineOscillator.frequency.value=55;
   engineOscillator.connect(filter);filter.connect(engineGain);engineGain.connect(audioContext.destination);engineOscillator.start();
  }
  await audioContext.resume();soundButton.textContent='SOUND ON';soundButton.setAttribute('aria-pressed','true');
 }else{
  if(engineGain)engineGain.gain.setTargetAtTime(0,audioContext.currentTime,.08);
  soundButton.textContent='SOUND OFF';soundButton.setAttribute('aria-pressed','false');
 }
});
const joystick=document.getElementById("joystick"),joystickKnob=document.getElementById("joystickKnob");
let joystickPointer=null;
function moveJoystick(event){const rect=joystick.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,max=rect.width*.34,dx=event.clientX-cx,dy=event.clientY-cy,len=Math.hypot(dx,dy),scale=len>max?max/len:1,x=dx*scale,y=dy*scale;joystickKnob.style.transform="translate("+x+"px,"+y+"px)";joystickX=THREE.MathUtils.clamp(x/max,-1,1);joystickY=THREE.MathUtils.clamp(y/max,-1,1);}
function resetJoystick(){joystickPointer=null;joystickX=0;joystickY=0;joystickKnob.style.transform="translate(0px,0px)";}
joystick.addEventListener("pointerdown",event=>{event.preventDefault();joystickPointer=event.pointerId;joystick.setPointerCapture(event.pointerId);moveJoystick(event);});
joystick.addEventListener("pointermove",event=>{if(event.pointerId===joystickPointer){event.preventDefault();moveJoystick(event);}});
for(const name of ["pointerup","pointercancel","lostpointercapture"])joystick.addEventListener(name,resetJoystick);
for(const [id,key] of [['accelerate','accelerate'],['brake','brake']]){const pedal=document.getElementById(id);const down=e=>{e.preventDefault();keys[key]=true;pedal.classList.add('pressed');};const up=e=>{e.preventDefault();keys[key]=false;pedal.classList.remove('pressed');};pedal.addEventListener('pointerdown',down);for(const eventName of ['pointerup','pointerleave','pointercancel','lostpointercapture'])pedal.addEventListener(eventName,up);}
const sprintButton=document.getElementById('sprint');
sprintButton.addEventListener('pointerdown',e=>{e.preventDefault();keys.sprint=true;sprintButton.setAttribute('aria-pressed','true');});
for(const eventName of ['pointerup','pointerleave','pointercancel']) sprintButton.addEventListener(eventName,()=>{keys.sprint=false;sprintButton.setAttribute('aria-pressed','false');});
const enterCarButton=document.getElementById('enterCar');
enterCarButton.addEventListener('click',()=>{
 if(!driving&&player.position.distanceTo(car.position)>5){document.getElementById('hint').textContent='Move closer to the car to enter';return;}
 driving=!driving; if(driving)player.visible=false;else{player.visible=true;player.position.copy(car.position).add(new THREE.Vector3(2,0,0));}
 enterCarButton.textContent=driving?'EXIT CAR':'ENTER CAR';document.body.classList.toggle('driving',driving);
 document.getElementById('hint').textContent=driving?'Driving mode — joystick to steer, green to accelerate, red to brake':'Explore the city — use the joystick';
});
const busButton=document.getElementById('busButton');
busButton.addEventListener('click',()=>{
 if(ridingBus){
  const bus=ridingBus;player.visible=true;
  const forward=new THREE.Vector3(Math.sin(bus.g.rotation.y),0,Math.cos(bus.g.rotation.y));
  player.position.copy(bus.g.position).add(new THREE.Vector3(3,0,0)).add(forward.multiplyScalar(2));
  ridingBus=null;busButton.textContent='BOARD BUS';document.body.classList.remove('onBus');
  document.getElementById('hint').textContent='You left the bus';return;
 }
 if(driving){document.getElementById('hint').textContent='Exit your car before boarding a bus';return;}
 const bus=updateCityLife.findStoppedBus(player.position,7);
 if(!bus){document.getElementById('hint').textContent='Wait beside a bus while it is stopped at a bus shelter';return;}
 ridingBus=bus;player.visible=false;busButton.textContent='EXIT BUS';document.body.classList.add('onBus');
 document.getElementById('hint').textContent='You are riding the city bus — exit when ready';
});
document.getElementById('jump').addEventListener('pointerdown',()=>{if(!driving&&player.position.y===0)jumpVelocity=6;});
addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')keys.forward=true;if(e.key==='s'||e.key==='ArrowDown')keys.back=true;if(e.key==='a'||e.key==='ArrowLeft')keys.left=true;if(e.key==='d'||e.key==='ArrowRight')keys.right=true;if(e.key==='Shift')keys.sprint=true;});
addEventListener('keyup',e=>{if(e.key==='w'||e.key==='ArrowUp')keys.forward=false;if(e.key==='s'||e.key==='ArrowDown')keys.back=false;if(e.key==='a'||e.key==='ArrowLeft')keys.left=false;if(e.key==='d'||e.key==='ArrowRight')keys.right=false;if(e.key==='Shift')keys.sprint=false;});

const updateCityLife = createCityLife(THREE, scene, box);
const updateCityServices = createCityServices(THREE, scene, box);
createCityLandmarks(THREE, scene, box);
createCountryside(THREE, scene, box);
createCityDistricts(THREE, scene, box);
const updatePolice = createPoliceSystem(THREE, scene, box);
const updateEmergency = createEmergencyServices(THREE, scene, box);
const emergencyCallButton=document.getElementById('emergencyCallButton');
emergencyCallButton.addEventListener('click',()=>{
 if(updateEmergency.dispatchAmbulance(actorForEmergency())){emergencyCallButton.disabled=true;emergencyCallButton.textContent='AMBULANCE SENT';setTimeout(()=>{emergencyCallButton.disabled=false;emergencyCallButton.textContent='CALL AMBULANCE';},30000);}
 else document.getElementById('hint').textContent='Ambulance dispatch is cooling down or already active';
});
function actorForEmergency(){return ridingBus?ridingBus.g:(driving?car:player);}
const fireCallButton=document.getElementById('fireCallButton');
fireCallButton.addEventListener('click',()=>{
 if(updateEmergency.dispatchFireEngine()){
  fireCallButton.disabled=true;fireCallButton.textContent='FIRE ENGINE SENT';
  setTimeout(()=>{fireCallButton.disabled=false;fireCallButton.textContent='FIRE RESPONSE';},55000);
 }else document.getElementById('hint').textContent='No active fire or fire engine is already responding';
});

const gameplay = createGameplaySystems(THREE, scene);
const miniMap = document.getElementById('miniMap');
const mapContext = miniMap.getContext('2d');
function drawMiniMap(actor) {
 const ctx=mapContext, size=miniMap.width, center=size/2, scale=size/520;
 ctx.clearRect(0,0,size,size);
 ctx.save();
 ctx.beginPath();ctx.arc(center,center,center-2,0,Math.PI*2);ctx.clip();
 ctx.fillStyle='#203b35';ctx.fillRect(0,0,size,size);
 ctx.strokeStyle='#59656a';ctx.lineWidth=7;
 for(let p=-100;p<=100;p+=50){
  const q=center+p*scale;
  ctx.beginPath();ctx.moveTo(q,0);ctx.lineTo(q,size);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,q);ctx.lineTo(size,q);ctx.stroke();
 }
 ctx.fillStyle='#ffd45c';ctx.beginPath();ctx.arc(center+50*scale,center+50*scale,4,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#35d7ff';ctx.beginPath();ctx.arc(center-50*scale,center-50*scale,4,0,Math.PI*2);ctx.fill();
 const px=center+actor.position.x*scale, pz=center+actor.position.z*scale;
 ctx.translate(px,pz);ctx.rotate(-yaw);
 ctx.fillStyle='#ffffff';ctx.strokeStyle='#07131b';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,7);ctx.lineTo(0,4);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
let fuel=(()=>{try{return THREE.MathUtils.clamp(Number(localStorage.getItem('openCityFuel')??100),0,100);}catch{return 100;}})();
const fuelLabel=document.getElementById('fuelLevel');
const refuelButton=document.getElementById('refuelButton');
function renderFuel(){fuelLabel.textContent='FUEL '+Math.round(fuel)+'%';}
refuelButton.addEventListener('click',()=>{
 const atStation=Math.hypot(car.position.x-75,car.position.z+25)<15;
 if(!driving){document.getElementById('hint').textContent='Enter a vehicle before refuelling';return;}
 if(!atStation){document.getElementById('hint').textContent='Drive to the petrol station to refuel';return;}
 if(Math.abs(speed)>1){document.getElementById('hint').textContent='Stop the vehicle before refuelling';return;}
 if(fuel>=100){document.getElementById('hint').textContent='Your tank is already full';return;}
 if(!gameplay.spendCash(100)){document.getElementById('hint').textContent='You need $100 to refuel';return;}
 fuel=100;try{localStorage.setItem('openCityFuel',String(fuel));}catch{}renderFuel();
 document.getElementById('hint').textContent='Tank refilled — $100 paid';
});
renderFuel();
const shopButton=document.getElementById('shopButton');
const shopPanel=document.getElementById('shopPanel');
const closeShopButton=document.getElementById('closeShop');
let nearShop=false;
shopButton.addEventListener('click',()=>{
 if(driving||!nearShop){document.getElementById('hint').textContent='Walk closer to a shop to buy supplies';return;}
 shopPanel.classList.add('open');shopPanel.setAttribute('aria-hidden','false');
});
closeShopButton.addEventListener('click',()=>{shopPanel.classList.remove('open');shopPanel.setAttribute('aria-hidden','true');});
document.getElementById('buyFood').addEventListener('click',()=>{
 const result=gameplay.buyFood();
 document.getElementById('hint').textContent=result?'Food purchased — health restored by 25':'Need $50 and some missing health to buy food';
});
document.getElementById('buyMedkit').addEventListener('click',()=>{
 const result=gameplay.buyMedkit();
 document.getElementById('hint').textContent=result?'Medkit purchased — added to inventory':'You need $150 to buy a medkit';
});
let previous=performance.now();
let animationFrameId=0;
let animationRunning=false;
function startAnimation(){
 if(animationRunning||document.hidden)return;
 animationRunning=true;
 previous=performance.now();
 animationFrameId=requestAnimationFrame(animate);
}
function stopAnimation(){
 animationRunning=false;
 if(animationFrameId)cancelAnimationFrame(animationFrameId);
 animationFrameId=0;
}
function animate(now){
 if(!animationRunning||document.hidden){stopAnimation();return;}
 animationFrameId=requestAnimationFrame(animate);
 const dt=Math.min((now-previous)/1000,.05);previous=now;
 const actor=ridingBus?ridingBus.g:(driving?car:player);
 if(soundEnabled&&engineOscillator&&audioContext){const rev=driving?Math.abs(speed):0;engineOscillator.frequency.setTargetAtTime(48+rev*8,audioContext.currentTime,.08);engineGain.gain.setTargetAtTime(driving ? .035 : 0,audioContext.currentTime,.12);}
 document.getElementById('speedometer').textContent=(driving?Math.round(Math.abs(speed)*7):0)+' KM/H';
 refuelButton.disabled=!driving||Math.hypot(car.position.x-75,car.position.z+25)>=15||Math.abs(speed)>1||fuel>=100;
 const shopLocations=[[-35,-35],[35,35],[-35,35]];
 nearShop=!driving&&shopLocations.some(([x,z])=>Math.hypot(player.position.x-x,player.position.z-z)<12);
 shopButton.disabled=!nearShop;
 shopButton.textContent=nearShop?'OPEN SHOP':'SHOP';
 if(!nearShop&&shopPanel.classList.contains('open')){shopPanel.classList.remove('open');shopPanel.setAttribute('aria-hidden','true');}

 const previousActorPosition = actor.position.clone();
 const garageDistance=Math.hypot(player.position.x-garageLocation.x,player.position.z-garageLocation.z);
 const garageButton=document.getElementById('garageButton');
 garageButton.disabled=driving||garageDistance>22;
 garageButton.textContent=garageDistance<=22?'OPEN GARAGE':'GARAGE';
 garageMarker.material.color.setHex(garageDistance<=22?0x8dffad:0x39dfff);
 garageLabel.style.display=garageDistance<32&&!driving?'block':'none';
 garageLabel.style.left=(innerWidth/2+(garageLocation.x-player.position.x)*2.4)+'px';
 garageLabel.style.top=(innerHeight/2+(garageLocation.z-player.position.z)*2.4)+'px';
 if(!driving&&!ridingBus){enterCarButton.disabled=player.position.distanceTo(car.position)>5;enterCarButton.textContent=enterCarButton.disabled?'MOVE TO CAR':'ENTER CAR';}else{enterCarButton.disabled=ridingBus;enterCarButton.textContent=driving?'EXIT CAR':'ENTER CAR';}
 const nearbyBus=!driving&&!ridingBus?updateCityLife.findStoppedBus(player.position,7):null;
 busButton.hidden=!ridingBus&&!nearbyBus;
 busButton.textContent=ridingBus?'EXIT BUS':'BOARD BUS';
 const turn=THREE.MathUtils.clamp((keys.left?1:0)-(keys.right?1:0)+joystickX,-1,1);
 if(ridingBus){
  // Passenger remains aboard while the bus follows its route.
 }else if(driving){
  const steering=THREE.MathUtils.clamp(Math.abs(speed)*3,0,1);
  yaw+=turn*.95*steering*dt;
  if(keys.brake){
    speed-=Math.sign(speed)*Math.min(Math.abs(speed),22*dt);
   }else{
    if((keys.forward||keys.accelerate)&&fuel>0)speed+=vehicleTypes[selectedVehicle].power*dt;
    if(keys.back)speed-=10*dt;
   }
  if(fuel<=0)speed=0;
  if(Math.abs(speed)>.5){fuel=Math.max(0,fuel-dt*(.012+Math.abs(speed)*.0012));try{localStorage.setItem('openCityFuel',String(fuel));}catch{}renderFuel();}
  speed*=Math.pow(.985,dt*60); speed=THREE.MathUtils.clamp(speed,-5,vehicleTypes[selectedVehicle].max);
  car.rotation.y=yaw;car.rotation.z=vehicleTypes[selectedVehicle].type==='motorcycle'?-turn*THREE.MathUtils.clamp(Math.abs(speed)/12,0,1)*.22:0;car.position.x+=Math.sin(yaw)*speed*dt;car.position.z+=Math.cos(yaw)*speed*dt;
  wheels.forEach(w=>w.rotation.x+=speed*dt*1.8);
 }else{
  yaw+=turn*2.4*dt;
  const move=THREE.MathUtils.clamp((keys.forward?1:0)-(keys.back?1:0)-joystickY,-1,1);
  player.rotation.y=yaw;const walkSpeed=keys.sprint?8.5:5;
  player.position.x+=Math.sin(yaw)*move*walkSpeed*dt;player.position.z+=Math.cos(yaw)*move*walkSpeed*dt;
  walkCycle+=dt*(Math.abs(move)>0?(keys.sprint?15:10):2);
  const stride=Math.abs(move)>0?Math.sin(walkCycle)*(keys.sprint?.82:.62):Math.sin(walkCycle)*.035;
  legPivots[0].rotation.x=stride;legPivots[1].rotation.x=-stride;
  armPivots[0].rotation.x=-stride*.75;armPivots[1].rotation.x=stride*.75;
  torso.position.y=1.28+(Math.abs(move)>0?Math.abs(Math.sin(walkCycle*2))*.045:0);
  jumpVelocity-=16*dt;player.position.y=Math.max(0,player.position.y+jumpVelocity*dt);if(player.position.y===0)jumpVelocity=0;
 }
 actor.position.x=THREE.MathUtils.clamp(actor.position.x,-245,245);
 actor.position.z=THREE.MathUtils.clamp(actor.position.z,-245,245);
 const collisionRadius = driving ? 1.65 : 0.48;
 const hitBuilding = buildingColliders.some(b =>
  actor.position.x + collisionRadius > b.x - b.halfW &&
  actor.position.x - collisionRadius < b.x + b.halfW &&
  actor.position.z + collisionRadius > b.z - b.halfD &&
  actor.position.z - collisionRadius < b.z + b.halfD
 );
 if (hitBuilding) {
  actor.position.x = previousActorPosition.x;
  actor.position.z = previousActorPosition.z;
  if (driving) {
   speed = 0;
   gameplay.damage(12, "Vehicle collision");
  }
 }
 const target=actor.position.clone();target.y+=1.3;
 const offset=new THREE.Vector3(Math.sin(yaw)*-8,5,Math.cos(yaw)*-8);
 camera.position.lerp(target.clone().add(offset),.09);camera.lookAt(target);

 gameTime=(gameTime+dt*.025)%24;
 const hh=String(Math.floor(gameTime)).padStart(2,'0'),mm=String(Math.floor((gameTime%1)*60)).padStart(2,'0');
 document.getElementById('clock').textContent=hh+':'+mm;
 const daylight=Math.max(0,Math.sin((gameTime-6)/12*Math.PI));
  const nightFactor=1-daylight;
  vehicleHeadlights.forEach(light=>{light.intensity=nightFactor>.48?2.2:0;});
  vehicleBrakeLamps.forEach(lamp=>{lamp.material.emissive.setHex(keys.brake?0xff2020:0x000000);lamp.material.emissiveIntensity=keys.brake?2.2:0;});
 const sky=nightSky.clone().lerp(daySky,daylight);
 scene.background.copy(sky);scene.fog.color.copy(sky);
 sun.intensity=.25+daylight*2.0;ambient.intensity=.35+daylight*.75;
 weatherTimer-=dt;
 if(weatherTimer<=0){setWeather(weatherChoices[Math.floor(Math.random()*weatherChoices.length)]);weatherTimer=55+Math.random()*65;}
 if(weather==='CLOUDY')sun.intensity*=.65;
 if(weather==='RAIN')sun.intensity*=.45;
 updateRain(dt,actor.position);
 updateCityLife(dt,actor.position);
 updateCityServices(dt,now/1000,nightFactor);
 if(updatePolice(dt,actor,driving,speed)){
  gameplay.spendCash(100);
  document.getElementById('hint').textContent='BUSTED! Police caught you. $100 fine paid and wanted level cleared.';
  const wantedLabel=document.getElementById('wantedLevel');
  wantedLabel.textContent='BUSTED • $100 FINE';
  setTimeout(()=>{if(wantedLabel.textContent==='BUSTED • $100 FINE')wantedLabel.textContent='NO WANTED LEVEL';},4500);
 }
 updateEmergency(dt,actor);
 gameplay.update(dt,actor,driving,player);
 drawMiniMap(actor);
 renderer.render(scene,camera);
}
setWeather('CLEAR');
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)stopAnimation();
 else startAnimation();
});
startAnimation();
setTimeout(()=>{const l=document.getElementById('loading');if(l){l.style.opacity='0';setTimeout(()=>l.remove(),750);}},2100);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
