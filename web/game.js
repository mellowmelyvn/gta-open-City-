import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b9d2);
scene.fog = new THREE.Fog(0x87b9d2, 65, 230);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff,2.2);
sun.position.set(-45,75,35); sun.castShadow=true; scene.add(sun);
scene.add(new THREE.HemisphereLight(0xb9e5ff,0x53604c,1.1));

const ground = new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshStandardMaterial({color:0x47734b,roughness:1}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

function box(w,h,d,color,x,y,z, parent=scene){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));
 m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
// Road grid and pavements
for(let i=-100;i<=100;i+=50){
 box(13,.12,220,0x30363b,i,.07,0);
 box(220,.12,13,0x30363b,0,.075,i);
 box(1,.13,220,0xe4d9a0,i-6.2,.08,0);
 box(1,.13,220,0xe4d9a0,i+6.2,.08,0);
}
const buildingColors=[0x9babb2,0xc5b39b,0x718b9c,0xb7a2a0,0x8d9c82,0x596b78];
for(let x=-90;x<=90;x+=25) for(let z=-90;z<=90;z+=25){
 if(Math.abs(x%50)<10 || Math.abs(z%50)<10) continue;
 const h=9+Math.random()*25, w=10+Math.random()*5, d=10+Math.random()*5;
 box(w,h,d,buildingColors[Math.floor(Math.random()*buildingColors.length)],x,h/2,z);
 for(let y=4;y<h-2;y+=5) for(let side=-1;side<=1;side+=2){
   box(.12,1.2,1.6,0x8ed4e8,x+side*(w/2+.01),y,z-2.5);
 }
}
// Street trees
for(let x=-85;x<=85;x+=25) for(let z=-85;z<=85;z+=25){
 if(Math.abs(x%50)<10 || Math.abs(z%50)<10) continue;
 box(.8,3,.8,0x65452b,x+8,1.5,z+8);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(2.3,10,8),new THREE.MeshStandardMaterial({color:0x286b43}));
 crown.position.set(x+8,4,z+8); crown.castShadow=true; scene.add(crown);
}

// Player and starter car
const player=new THREE.Group(); scene.add(player);
const body=box(1,1.5,.65,0x1d344d,0,.95,0,player);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),new THREE.MeshStandardMaterial({color:0xc58f69}));
head.position.y=1.95; head.castShadow=true; player.add(head);
const car=new THREE.Group(); scene.add(car); car.position.set(5,.65,0);
box(2.2,.65,4,0xc52e32,0,0,0,car); box(1.8,.7,1.8,0x9ac6d6,0,.62,-.2,car);
for(const x of [-1.05,1.05]) for(const z of [-1.25,1.25]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),new THREE.MeshStandardMaterial({color:0x17191b}));
 wheel.rotation.z=Math.PI/2; wheel.position.set(x,-.25,z); car.add(wheel);
}
let driving=false, yaw=0, speed=0, gameTime=8;
const keys={forward:false,back:false,left:false,right:false};
document.querySelectorAll('[data-key]').forEach(b=>{
 const k=b.dataset.key;
 const down=e=>{e.preventDefault();keys[k]=true}, up=e=>{e.preventDefault();keys[k]=false};
 b.addEventListener('pointerdown',down); b.addEventListener('pointerup',up); b.addEventListener('pointerleave',up); b.addEventListener('pointercancel',up);
});
document.getElementById('enterCar').addEventListener('click',()=>{driving=!driving;document.getElementById('hint').textContent=driving?'Driving mode — use the arrows':'Explore the city';});
document.getElementById('jump').addEventListener('pointerdown',()=>{if(!driving) player.position.y=.8;});
document.getElementById('jump').addEventListener('pointerup',()=>{player.position.y=0;});
addEventListener('keydown',e=>{if(e.key==='w'||e.key==='ArrowUp')keys.forward=true;if(e.key==='s'||e.key==='ArrowDown')keys.back=true;if(e.key==='a'||e.key==='ArrowLeft')keys.left=true;if(e.key==='d'||e.key==='ArrowRight')keys.right=true;});
addEventListener('keyup',e=>{if(e.key==='w'||e.key==='ArrowUp')keys.forward=false;if(e.key==='s'||e.key==='ArrowDown')keys.back=false;if(e.key==='a'||e.key==='ArrowLeft')keys.left=false;if(e.key==='d'||e.key==='ArrowRight')keys.right=false;});

function animate(){
 requestAnimationFrame(animate);
 const actor=driving?car:player;
 const turn=(keys.left?1:0)-(keys.right?1:0);
 if(driving){yaw+=turn*.035; speed+=(keys.forward?.012:0)-(keys.back?.012:0);speed*=.985;speed=THREE.MathUtils.clamp(speed,-.22,.48);car.rotation.y=yaw;car.position.x+=Math.sin(yaw)*speed;car.position.z+=Math.cos(yaw)*speed;}
 else {yaw+=turn*.045;const move=(keys.forward?1:0)-(keys.back?1:0);player.rotation.y=yaw;player.position.x+=Math.sin(yaw)*move*.12;player.position.z+=Math.cos(yaw)*move*.12;}
 const target=actor.position.clone(); target.y+=driving?1.3:1.3;
 const offset=new THREE.Vector3(Math.sin(yaw)*-8,5,Math.cos(yaw)*-8);
 camera.position.lerp(target.clone().add(offset),.09); camera.lookAt(target);
 gameTime=(gameTime+.0015)%24;
 const hh=String(Math.floor(gameTime)).padStart(2,'0'), mm=String(Math.floor((gameTime%1)*60)).padStart(2,'0');
 document.getElementById('clock').textContent=hh+':'+mm;
 const night=gameTime<6||gameTime>18;
 scene.background.set(night?0x101d38:0x87b9d2);scene.fog.color.copy(scene.background);
 sun.intensity=night?.35:2.2;
 document.getElementById('weather').textContent='CLEAR';
 renderer.render(scene,camera);
}
animate();
setTimeout(()=>{const l=document.getElementById('loading');l.style.opacity='0';setTimeout(()=>l.remove(),750);},2100);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});