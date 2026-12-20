export function createGameplaySystems(THREE, scene) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('openCitySave') || '{}'); } catch { return {}; } })();
  let cash = Number.isFinite(saved.cash) ? saved.cash : 1000;
  let completed = Number.isFinite(saved.deliveries) ? saved.deliveries : 0;
  let missionIndex = Number.isFinite(saved.missionIndex) ? Math.max(0, Math.min(3, saved.missionIndex)) : 0;
  const missions = [
    { name: 'FIRST DELIVERY', x: -50, z: 50, reward: 500, instruction: 'Deliver the package to the blue marker' },
    { name: 'MARKET SUPPLIES', x: 75, z: 50, reward: 750, instruction: 'Take market supplies to the east-side marker' },
    { name: 'NIGHT RUN', x: -75, z: -50, reward: 1000, instruction: 'Complete the final night-run delivery' }
  ];
  let ownsSafehouse = saved.ownsSafehouse === true;
  let health = Number.isFinite(saved.health) ? Math.max(0, Math.min(100, saved.health)) : 100;
  let medkits = Number.isFinite(saved.medkits) ? Math.max(0, saved.medkits) : 0;
  const collected = new Set(Array.isArray(saved.collectedMedkitIds) ? saved.collectedMedkitIds : []);
  let active = false, nearSafehouse = false, damageCooldown = 0;
  const el = id => document.getElementById(id);
  const cashEl=el('cash'), objectiveEl=el('objective'), missionButton=el('missionAction'), hint=el('hint');
  const propertyStatus=el('propertyStatus'), propertyButton=el('propertyButton');
  const healthFill=el('healthFill'), healthText=el('healthText'), inventoryText=el('inventoryText');
  const healButton=el('healButton'), recoverButton=el('recoverButton'), hospitalButton=el('hospitalButton');
  let nearHospital=false;

  function render() {
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
    objectiveEl.textContent = active ? missions[missionIndex].name + ': ' + missions[missionIndex].instruction :
      missionIndex >= missions.length ? 'ALL STORY JOBS COMPLETED • ' + completed + ' DELIVERIES' :
      'NEXT JOB: ' + missions[missionIndex].name + ' • REWARD $' + missions[missionIndex].reward;
    missionButton.textContent = active ? 'JOB ACTIVE' : missionIndex >= missions.length ? 'MISSIONS COMPLETE' : 'START MISSION';
    missionButton.disabled = active || missionIndex >= missions.length;
    healthFill.style.width = health + '%';
    healthText.textContent = 'HEALTH ' + Math.round(health) + '%';
    inventoryText.textContent = 'MEDKITS ' + medkits;
    recoverButton.hidden = health > 0;
    healButton.disabled = health <= 0 || medkits < 1 || health >= 100;
  }
  function save() {
    try { localStorage.setItem('openCitySave', JSON.stringify({cash, deliveries:completed, missionIndex, ownsSafehouse, health, medkits, collectedMedkitIds:[...collected]})); } catch {}
    render();
  }

  const missionMarker = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2,.22,10,36),new THREE.MeshBasicMaterial({color:0x35d7ff}));
  ring.rotation.x=Math.PI/2; ring.position.y=.18; missionMarker.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.12,.65,5,12,1,true),new THREE.MeshBasicMaterial({color:0x35d7ff,transparent:true,opacity:.22,side:THREE.DoubleSide}));
  beam.position.y=2.6; missionMarker.add(beam); missionMarker.visible=false; scene.add(missionMarker);

  const home = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(8,5,7),new THREE.MeshStandardMaterial({color:0xc7b99d,roughness:.9}));
  base.position.y=2.5; home.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.2,3.5,4),new THREE.MeshStandardMaterial({color:0x713f32,roughness:.9}));
  roof.rotation.y=Math.PI/4; roof.position.y=6.5; home.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2,2.5,.15),new THREE.MeshStandardMaterial({color:0x493426}));
  door.position.set(0,1.25,3.58); home.add(door); home.position.set(50,0,-50); scene.add(home);
  const propertyMarker = new THREE.Group();
  const propertyRing = new THREE.Mesh(new THREE.TorusGeometry(2.5,.2,10,32),new THREE.MeshBasicMaterial({color:0xffd45c}));
  propertyRing.rotation.x=Math.PI/2; propertyRing.position.y=.2; propertyMarker.add(propertyRing);
  const propertyBeam = new THREE.Mesh(new THREE.CylinderGeometry(.1,.5,3.5,12,1,true),new THREE.MeshBasicMaterial({color:0xffd45c,transparent:true,opacity:.25}));
  propertyBeam.position.y=1.9; propertyMarker.add(propertyBeam); propertyMarker.position.set(50,0,-42); propertyMarker.visible=!ownsSafehouse; scene.add(propertyMarker);

  const pickups=[];
  for (const [id,[x,z]] of [[-25,25],[25,75],[75,25]].entries()) {
    const kit=new THREE.Group();
    const pack=new THREE.Mesh(new THREE.BoxGeometry(.9,.65,.45),new THREE.MeshStandardMaterial({color:0xf4f4f4}));
    const cv=new THREE.Mesh(new THREE.BoxGeometry(.18,.48,.08),new THREE.MeshBasicMaterial({color:0xe34242}));
    const ch=new THREE.Mesh(new THREE.BoxGeometry(.48,.18,.08),new THREE.MeshBasicMaterial({color:0xe34242}));
    cv.position.z=.25; ch.position.z=.25; kit.add(pack,cv,ch); kit.position.set(x,.8,z); scene.add(kit);
    const taken=collected.has(id); kit.visible=!taken; pickups.push({id,mesh:kit,taken});
  }

  missionButton.addEventListener('click',()=>{
    if(active || missionIndex>=missions.length) return;
    active=true; const m=missions[missionIndex]; missionMarker.position.set(m.x,0,m.z); missionMarker.visible=true;
    render(); hint.textContent=m.name+' started — follow the blue marker';
  });
  propertyButton.addEventListener('click',()=>{
    if(ownsSafehouse || !nearSafehouse) return;
    if(cash<700){hint.textContent='You need $700 to buy this safehouse';return;}
    cash-=700; ownsSafehouse=true; propertyMarker.visible=false; propertyStatus.textContent='SAFEHOUSE OWNED';
    propertyButton.textContent='PURCHASED'; propertyButton.disabled=true; save(); hint.textContent='Safehouse purchased! Your progress is saved';
  });
  recoverButton.addEventListener('click',()=>{if(health<=0){health=50;save();hint.textContent='You recovered. Continue exploring.';}});
  healButton.addEventListener('click',()=>{
    if(health<=0){hint.textContent='Recover first before using a medkit';return;}
    if(medkits<1){hint.textContent='No medkits in your inventory';return;}
    if(health>=100){hint.textContent='Your health is already full';return;}
    medkits--; health=Math.min(100,health+50); save(); hint.textContent='Health restored by 50%';
  });
  hospitalButton.addEventListener('click',()=>{
    if(!nearHospital){hint.textContent='Go to the hospital entrance for treatment';return;}
    const cost=health<=0?300:200;
    if(cash<cost){hint.textContent='Hospital treatment costs 
  if(ownsSafehouse){propertyStatus.textContent='SAFEHOUSE OWNED';propertyButton.textContent='PURCHASED';propertyButton.disabled=true;}
  render(); save();

  function damage(amount,reason='Impact'){
    if(damageCooldown>0 || health<=0) return false;
    health=Math.max(0,health-Math.max(0,amount)); damageCooldown=1.15; save();
    hint.textContent=health<=0?'You are critically injured — use RECOVER':reason+' • health reduced'; return true;
  }
  function update(dt,actor,driving,player){
    damageCooldown=Math.max(0,damageCooldown-dt);
    if(!driving) for(const p of pickups){
      if(p.taken) continue; p.mesh.rotation.y+=dt*1.2;
      if(Math.hypot(player.position.x-p.mesh.position.x,player.position.z-p.mesh.position.z)<2.4){
        p.taken=true;p.mesh.visible=false;collected.add(p.id);medkits++;save();hint.textContent='Medkit collected — tap HEAL';
      }
    }
    nearHospital=!driving && Math.hypot(player.position.x+78,player.position.z+42)<15;
    hospitalButton.disabled=!nearHospital;
    hospitalButton.textContent=nearHospital?(health<=0?'REVIVE $300':'TREAT $200'):'HOSPITAL';
    if(propertyMarker.visible){
      propertyMarker.rotation.y+=dt*.8;
      nearSafehouse=Math.hypot(actor.position.x-50,actor.position.z+42)<9;
      propertyStatus.textContent=nearSafehouse?'SAFEHOUSE • $700':'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled=!nearSafehouse;propertyButton.textContent=nearSafehouse?'BUY SAFEHOUSE':'TOO FAR AWAY';
    } else nearSafehouse=false;
    if(missionMarker.visible){
      missionMarker.rotation.y+=dt*.65;
      const distance=Math.hypot(actor.position.x-missionMarker.position.x,actor.position.z-missionMarker.position.z);
      if(active && driving && distance<5){
        active=false;const reward=missions[missionIndex].reward;completed++;missionIndex++;cash+=reward;
        missionMarker.visible=false;save();
        hint.textContent='Mission complete! You earned $'+reward+(missionIndex>=missions.length?' — all current story jobs completed':' — next job unlocked');
      } else if(active && distance<7 && !driving) hint.textContent='Get into a vehicle to complete this delivery';
    }
  }
  function spendCash(amount){
    const cost=Math.max(0,Number(amount)||0);
    if(cash<cost)return false;
    cash-=cost;save();return true;
  }
  function buyFood(){
    if(health<=0||health>=100||cash<50)return false;
    cash-=50;health=Math.min(100,health+25);save();return true;
  }
  function buyMedkit(){
    if(cash<150)return false;
    cash-=150;medkits++;save();return true;
  }
  return {update,damage,getCash:()=>cash,spendCash,buyFood,buyMedkit};
}
+cost;return;}
    cash-=cost;health=health<=0?60:100;save();
    hint.textContent=health===60?'Hospital revived you and restored 60% health':'Hospital treatment complete — health fully restored';
  });
  if(ownsSafehouse){propertyStatus.textContent='SAFEHOUSE OWNED';propertyButton.textContent='PURCHASED';propertyButton.disabled=true;}
  render(); save();

  function damage(amount,reason='Impact'){
    if(damageCooldown>0 || health<=0) return false;
    health=Math.max(0,health-Math.max(0,amount)); damageCooldown=1.15; save();
    hint.textContent=health<=0?'You are critically injured — use RECOVER':reason+' • health reduced'; return true;
  }
  function update(dt,actor,driving,player){
    damageCooldown=Math.max(0,damageCooldown-dt);
    if(!driving) for(const p of pickups){
      if(p.taken) continue; p.mesh.rotation.y+=dt*1.2;
      if(Math.hypot(player.position.x-p.mesh.position.x,player.position.z-p.mesh.position.z)<2.4){
        p.taken=true;p.mesh.visible=false;collected.add(p.id);medkits++;save();hint.textContent='Medkit collected — tap HEAL';
      }
    }
    if(propertyMarker.visible){
      propertyMarker.rotation.y+=dt*.8;
      nearSafehouse=Math.hypot(actor.position.x-50,actor.position.z+42)<9;
      propertyStatus.textContent=nearSafehouse?'SAFEHOUSE • $700':'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled=!nearSafehouse;propertyButton.textContent=nearSafehouse?'BUY SAFEHOUSE':'TOO FAR AWAY';
    } else nearSafehouse=false;
    if(missionMarker.visible){
      missionMarker.rotation.y+=dt*.65;
      const distance=Math.hypot(actor.position.x-missionMarker.position.x,actor.position.z-missionMarker.position.z);
      if(active && driving && distance<5){
        active=false;const reward=missions[missionIndex].reward;completed++;missionIndex++;cash+=reward;
        missionMarker.visible=false;save();
        hint.textContent='Mission complete! You earned $'+reward+(missionIndex>=missions.length?' — all current story jobs completed':' — next job unlocked');
      } else if(active && distance<7 && !driving) hint.textContent='Get into a vehicle to complete this delivery';
    }
  }
  function spendCash(amount){
    const cost=Math.max(0,Number(amount)||0);
    if(cash<cost)return false;
    cash-=cost;save();return true;
  }
  function buyFood(){
    if(health<=0||health>=100||cash<50)return false;
    cash-=50;health=Math.min(100,health+25);save();return true;
  }
  function buyMedkit(){
    if(cash<150)return false;
    cash-=150;medkits++;save();return true;
  }
  return {update,damage,getCash:()=>cash,spendCash,buyFood,buyMedkit};
}
