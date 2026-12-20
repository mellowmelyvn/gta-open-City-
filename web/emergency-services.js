export function createEmergencyServices(THREE, scene, box) {
  const units=[];
  function vehicle(x,z,kind,main,accent) {
    const g=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.25,.78,4.4),new THREE.MeshStandardMaterial({color:main,roughness:.55}));
    body.position.y=.68;body.castShadow=true;g.add(body);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(1.8,.8,2),new THREE.MeshStandardMaterial({color:0x8eafbd,roughness:.25}));
    cab.position.set(0,1.35,-.2);g.add(cab);
    for(const sx of [-1,1]) for(const sz of [-1,1]){
      const w=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.2,12),new THREE.MeshStandardMaterial({color:0x151719}));
      w.rotation.z=Math.PI/2;w.position.set(sx*1.12,.35,sz*1.35);g.add(w);
    }
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.28,.16,3.5),new THREE.MeshStandardMaterial({color:accent}));
    stripe.position.y=.86;g.add(stripe);
    if(kind==='ambulance'){
      const beacon=new THREE.Mesh(new THREE.BoxGeometry(.9,.18,.3),new THREE.MeshBasicMaterial({color:0xff3333}));
      beacon.position.y=1.83;g.add(beacon);
      const cross=new THREE.Mesh(new THREE.BoxGeometry(.55,.12,.12),new THREE.MeshBasicMaterial({color:0xd92323}));
      cross.position.set(0,1.35,1.03);g.add(cross);
    }
    if(kind==='fire'){
      const tank=new THREE.Mesh(new THREE.BoxGeometry(1.7,.65,1.7),new THREE.MeshStandardMaterial({color:0xc8c8c8}));
      tank.position.set(0,1.35,-.65);g.add(tank);
      const light=new THREE.Mesh(new THREE.BoxGeometry(.9,.18,.3),new THREE.MeshBasicMaterial({color:0xff3030}));
      light.position.y=1.85;g.add(light);
    }
    g.position.set(x,0,z);scene.add(g);units.push({g,kind,home:new THREE.Vector3(x,0,z),phase:Math.random()*5});
  }
  vehicle(-76,35,'ambulance',0xf0f2f2,0x2786b9);
  vehicle(76,35,'fire',0xd72d2d,0xf1c34e);
  vehicle(76,-75,'ambulance',0xf0f2f2,0x2786b9);
  // Hospital building and red-cross sign.
  box(22,10,16,0xdce3e5,-78,5,-42);
  box(7,1.1,.5,0xb9d6e0,-78,7.3,-50.2);
  box(.75,3,.18,0xd62d36,-78,7.3,-50.55);
  box(3,.75,.18,0xd62d36,-78,7.3,-50.56);
  // Fire station building.
  box(20,8,15,0xb8c1c5,78,4,67);
  box(8,4,.25,0x8c3030,78,2.2,59.3);
  // Active fire at the industrial yard, visible until a fire engine responds.
  const fireSite=new THREE.Group();fireSite.position.set(105,0,95);scene.add(fireSite);
  const fireMaterials=[0xff4a12,0xffa21a,0xffdf68].map(color=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));
  const flames=[];
  for(let i=0;i<7;i++){
    const flame=new THREE.Mesh(new THREE.ConeGeometry(.55+(i%3)*.12,2.1+(i%2)*.7,7),fireMaterials[i%3]);
    flame.position.set(Math.sin(i*2.4)*.8,1+((i%3)*.45),Math.cos(i*2.4)*.7);fireSite.add(flame);flames.push(flame);
  }
  const smoke=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,7),new THREE.MeshBasicMaterial({color:0x55585b,transparent:true,opacity:.32}));
  smoke.position.y=4.1;fireSite.add(smoke);
  let fireActive=true,fireState='idle',fireUnit=null,fireTimer=0,fireCooldown=0,fireRespawnTimer=0;
  // Small emergency dispatch notice on HUD.
  const notice=document.getElementById('emergencyNotice');
  let noticeTimer=0, dispatchUnit=null, dispatchState='idle', dispatchCooldown=0, uptime=0;
  function dispatchAmbulance(target){
    if(dispatchCooldown>0 || dispatchState!=='idle') return false;
    dispatchUnit=units.filter(u=>u.kind==='ambulance').sort((a,b)=>a.g.position.distanceTo(target)-b.g.position.distanceTo(target))[0];
    if(!dispatchUnit)return false;
    dispatchState='outbound';dispatchCooldown=30;
    if(notice)notice.textContent='AMBULANCE DISPATCHED';
    noticeTimer=30;return true;
  }
  function updateEmergency(dt, actor) {
    uptime+=dt;
    for(const u of units) {
      u.phase+=dt;
      u.g.position.y=.015+Math.sin(u.phase*2)*.015;
    }
    dispatchCooldown=Math.max(0,dispatchCooldown-dt);
    fireCooldown=Math.max(0,fireCooldown-dt);
    if(!fireActive && fireState==='idle' && fireRespawnTimer>0){
      fireRespawnTimer=Math.max(0,fireRespawnTimer-dt);
      if(fireRespawnTimer===0){fireActive=true;if(notice){notice.textContent='NEW FIRE REPORTED • INDUSTRIAL YARD';noticeTimer=6;}}
    }
    if(fireActive){
      fireSite.visible=true;
      flames.forEach((flame,i)=>{flame.scale.y=.82+Math.sin(uptime+i*1.7)*.22;flame.rotation.y+=dt*(i%2?1:-1);});
      smoke.position.y=4.1+Math.sin(uptime*.7)*.25;smoke.scale.setScalar(1+Math.sin(uptime*.5)*.08);
    }else fireSite.visible=false;
    if(fireState==='outbound' && fireUnit){
      const dx=fireSite.position.x-fireUnit.g.position.x,dz=fireSite.position.z-fireUnit.g.position.z,dist=Math.hypot(dx,dz);
      if(dist>3){const step=Math.min(dist,10*dt);fireUnit.g.position.x+=dx/dist*step;fireUnit.g.position.z+=dz/dist*step;fireUnit.g.rotation.y=Math.atan2(dx,dz);}
      else{fireState='extinguishing';fireTimer=7;if(notice)notice.textContent='FIRE CREW EXTINGUISHING FIRE';}
    }else if(fireState==='extinguishing'){
      fireTimer-=dt;
      if(fireTimer<=0){fireActive=false;fireState='returning';if(notice)notice.textContent='FIRE EXTINGUISHED • RESPONSE COMPLETE';}
    }else if(fireState==='returning' && fireUnit){
      const dx=fireUnit.home.x-fireUnit.g.position.x,dz=fireUnit.home.z-fireUnit.g.position.z,dist=Math.hypot(dx,dz);
      if(dist>2){const step=Math.min(dist,10*dt);fireUnit.g.position.x+=dx/dist*step;fireUnit.g.position.z+=dz/dist*step;fireUnit.g.rotation.y=Math.atan2(dx,dz);}
      else{fireUnit=null;fireState='idle';fireRespawnTimer=90;}
    }
    if(dispatchUnit){
      const target=dispatchState==='outbound'?actor.position:dispatchUnit.home;
      const dx=target.x-dispatchUnit.g.position.x,dz=target.z-dispatchUnit.g.position.z;
      const dist=Math.hypot(dx,dz);
      if(dist>2.8){
        const step=Math.min(dist,9*dt);
        dispatchUnit.g.position.x+=dx/dist*step;dispatchUnit.g.position.z+=dz/dist*step;
        dispatchUnit.g.rotation.y=Math.atan2(dx,dz);
      }else if(dispatchState==='outbound'){
        dispatchState='assisting';if(notice)notice.textContent='AMBULANCE ARRIVED • MEDICAL TEAM READY';noticeTimer=8;
      }else if(dispatchState==='returning'){dispatchUnit=null;dispatchState='idle';if(notice)notice.textContent='EMERGENCY SERVICES AVAILABLE';}
      if(dispatchState==='assisting' && noticeTimer<=0){dispatchState='returning';if(notice)notice.textContent='AMBULANCE RETURNING TO HOSPITAL';}
    }
    if(noticeTimer>0){noticeTimer-=dt;if(noticeTimer<=0&&notice&&dispatchState==='idle')notice.textContent='EMERGENCY SERVICES AVAILABLE';}
  }
  function dispatchFireEngine(){
    if(fireCooldown>0 || fireState!=='idle' || !fireActive)return false;
    fireUnit=units.find(u=>u.kind==='fire');
    if(!fireUnit)return false;
    fireState='outbound';fireCooldown=55;
    if(notice)notice.textContent='FIRE ENGINE DISPATCHED';
    noticeTimer=55;return true;
  }
  updateEmergency.dispatchFireEngine=dispatchFireEngine;
  updateEmergency.dispatchAmbulance=dispatchAmbulance;
  return updateEmergency;
}
