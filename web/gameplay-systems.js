export function createGameplaySystems(THREE, scene) {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('openCitySave') || '{}'); } catch { return {}; } })();
  let cash = Number.isFinite(saved.cash) ? saved.cash : 1000;
  let completed = Number.isFinite(saved.deliveries) ? saved.deliveries : 0;
  const missions = [
    { name: 'FIRST DELIVERY', x: -50, z: 50, reward: 500, timeLimit: 150, instruction: 'Deliver the package to the blue marker' },
    { name: 'MARKET SUPPLIES', x: 75, z: 50, reward: 750, timeLimit: 170, instruction: 'Take market supplies to the east-side marker' },
    { name: 'NIGHT RUN', x: -75, z: -50, reward: 1000, timeLimit: 190, instruction: 'Complete the night-run delivery' },
    { name: 'INDUSTRIAL CONTRACT', x: 125, z: 75, pickupX: 95, pickupZ: 75, reward: 1250, timeLimit: 230, type: 'pickup', instruction: 'Collect the urgent cargo, then deliver it to the industrial district' },
    { name: 'FARM SUPPLY RUN', x: 155, z: -125, pickupX: 125, pickupZ: -105, reward: 1500, timeLimit: 260, type: 'pickup', instruction: 'Collect farm supplies from the homestead, then drive to the delivery point' },
    { name: 'HIGHLAND EXPRESS', x: -155, z: 145, reward: 2000, timeLimit: 270, instruction: 'Complete the final highland delivery contract' }
  ];
  let missionIndex = Number.isFinite(saved.missionIndex) ? Math.max(0, Math.min(missions.length, saved.missionIndex)) : 0;
  let ownsSafehouse = saved.ownsSafehouse === true;
  let health = Number.isFinite(saved.health) ? Math.max(0, Math.min(100, saved.health)) : 100;
  let medkits = Number.isFinite(saved.medkits) ? Math.max(0, saved.medkits) : 0;
  const collected = new Set(Array.isArray(saved.collectedMedkitIds) ? saved.collectedMedkitIds : []);
  let active = false, missionStage = 0, nearSafehouse = false, damageCooldown = 0, nearHospital = false, missionTimeLeft = 0, lastShownMissionSecond = -1;
  const el = id => document.getElementById(id);
  const cashEl=el('cash'), objectiveEl=el('objective'), missionButton=el('missionAction'), hint=el('hint');
  const propertyStatus=el('propertyStatus'), propertyButton=el('propertyButton');
  const healthFill=el('healthFill'), healthText=el('healthText'), inventoryText=el('inventoryText');
  const healButton=el('healButton'), recoverButton=el('recoverButton'), hospitalButton=el('hospitalButton'), taxiButton=el('taxiButton');
  let taxiActive=false,taxiStage=0,taxiTime=0,taxiRouteIndex=0;
  const taxiRoutes=[{px:-25,pz:-25,dx:75,dz:-75,reward:350},{px:75,pz:25,dx:-75,dz:75,reward:450},{px:-125,pz:75,dx:125,dz:-75,reward:550}];

  function render() {
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
    objectiveEl.textContent = active ? missions[missionIndex].name + ': ' + (missions[missionIndex].type === 'pickup' && missionStage === 0 ? 'COLLECT THE CARGO ON FOOT' : missions[missionIndex].type === 'pickup' ? 'CARGO COLLECTED • DRIVE TO THE DELIVERY MARKER' : missions[missionIndex].instruction) + ' • TIME ' + Math.ceil(missionTimeLeft) + 's' :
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

  const taxiMarker=new THREE.Group();
  const taxiRing=new THREE.Mesh(new THREE.TorusGeometry(2.7,.2,10,32),new THREE.MeshBasicMaterial({color:0xffc84a}));taxiRing.rotation.x=Math.PI/2;taxiRing.position.y=.2;taxiMarker.add(taxiRing);
  const taxiBeam=new THREE.Mesh(new THREE.CylinderGeometry(.1,.55,4,12,1,true),new THREE.MeshBasicMaterial({color:0xffc84a,transparent:true,opacity:.25,side:THREE.DoubleSide}));taxiBeam.position.y=2.1;taxiMarker.add(taxiBeam);taxiMarker.visible=false;scene.add(taxiMarker);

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
    if(active || taxiActive || missionIndex>=missions.length) return;
    active=true; missionStage=0; const m=missions[missionIndex]; missionTimeLeft=m.timeLimit; lastShownMissionSecond=-1; missionMarker.position.set(m.type==='pickup'?m.pickupX:m.x,0,m.type==='pickup'?m.pickupZ:m.z); missionMarker.visible=true;
    render(); hint.textContent=m.name+' started — follow the blue marker';
  });
  taxiButton.addEventListener('click',()=>{
    if(taxiActive||active){hint.textContent='Finish your current job before accepting a taxi fare';return;}
    const route=taxiRoutes[taxiRouteIndex%taxiRoutes.length];taxiRouteIndex++;taxiActive=true;taxiStage=0;taxiTime=150;taxiMarker.position.set(route.px,0,route.pz);taxiMarker.visible=true;taxiButton.disabled=true;taxiButton.textContent='FARE ACTIVE';hint.textContent='Taxi fare accepted — leave your vehicle and pick up the passenger';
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
    if(cash<cost){hint.textContent='Hospital treatment costs $'+cost;return;}
    cash-=cost; health=health<=0?60:100; save();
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
    nearHospital=!driving && Math.hypot(player.position.x+78,player.position.z+42)<15;
    hospitalButton.disabled=!nearHospital;
    hospitalButton.textContent=nearHospital?(health<=0?'REVIVE $300':'TREAT $200'):'HOSPITAL';
    if(propertyMarker.visible){
      propertyMarker.rotation.y+=dt*.8;
      nearSafehouse=Math.hypot(actor.position.x-50,actor.position.z+42)<9;
      propertyStatus.textContent=nearSafehouse?'SAFEHOUSE • $700':'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled=!nearSafehouse;propertyButton.textContent=nearSafehouse?'BUY SAFEHOUSE':'TOO FAR AWAY';
    } else nearSafehouse=false;
    if(taxiActive){
      taxiTime=Math.max(0,taxiTime-dt);taxiMarker.rotation.y+=dt*.8;taxiButton.textContent='FARE '+Math.ceil(taxiTime)+'s';
      const td=Math.hypot(player.position.x-taxiMarker.position.x,player.position.z-taxiMarker.position.z);
      const route=taxiRoutes[(taxiRouteIndex-1)%taxiRoutes.length];
      if(taxiTime<=0){taxiActive=false;taxiStage=0;taxiMarker.visible=false;taxiButton.disabled=false;taxiButton.textContent='TAXI JOB';hint.textContent='Taxi fare expired — accept another job when ready.';}
      else if(taxiStage===0&&!driving&&td<4.5){taxiStage=1;taxiMarker.position.set(route.dx,0,route.dz);hint.textContent='Passenger picked up — drive to the gold destination marker';}
      else if(taxiStage===1&&driving&&Math.hypot(actor.position.x-route.dx,actor.position.z-route.dz)<5){taxiActive=false;taxiStage=0;taxiMarker.visible=false;cash+=route.reward;save();taxiButton.disabled=false;taxiButton.textContent='TAXI JOB';hint.textContent='Taxi fare complete — earned $'+route.reward;}
    }
    if(missionMarker.visible){
      missionMarker.rotation.y+=dt*.65;
      if(active){
        missionTimeLeft=Math.max(0,missionTimeLeft-dt);
        if(missionTimeLeft<=0){active=false;missionStage=0;missionMarker.visible=false;save();hint.textContent='Time expired — start the same job again to retry';}
        else {const shown=Math.ceil(missionTimeLeft);if(shown!==lastShownMissionSecond){lastShownMissionSecond=shown;render();}}
      }
      const m=missions[missionIndex];
      const distance=Math.hypot(actor.position.x-missionMarker.position.x,actor.position.z-missionMarker.position.z);
      const pickupDistance=Math.hypot(player.position.x-missionMarker.position.x,player.position.z-missionMarker.position.z);
      if(active&&m.type==='pickup'&&missionStage===0&&!driving&&pickupDistance<4.5){
        missionStage=1;missionMarker.position.set(m.x,0,m.z);hint.textContent='Cargo collected — enter a vehicle and deliver it to the new marker';
      } else if(active&&driving&&distance<5&&(m.type!=='pickup'||missionStage===1)){
        active=false;missionStage=0;const reward=m.reward;completed++;missionIndex++;cash+=reward;
        missionMarker.visible=false;save();
        hint.textContent='Mission complete! You earned $'+reward+(missionIndex>=missions.length?' — all current story jobs completed':' — next job unlocked');
      } else if(active&&distance<7&&!driving&&m.type!=='pickup') hint.textContent='Get into a vehicle to complete this delivery';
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
+route.reward;}
    }
    if(missionMarker.visible){
      missionMarker.rotation.y+=dt*.65;
      if(active){
        missionTimeLeft=Math.max(0,missionTimeLeft-dt);
        if(missionTimeLeft<=0){active=false;missionStage=0;missionMarker.visible=false;save();hint.textContent='Time expired — start the same job again to retry';}
        else { const shown=Math.ceil(missionTimeLeft); if(shown!==lastShownMissionSecond){lastShownMissionSecond=shown;render();} }
      }
      const distance=Math.hypot(actor.position.x-missionMarker.position.x,actor.position.z-missionMarker.position.z);
      if(active && driving && distance<5){
        active=false;missionStage=0;const reward=missions[missionIndex].reward;completed++;missionIndex++;cash+=reward;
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
