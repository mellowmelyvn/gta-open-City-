export function createGameplaySystems(THREE, scene) {
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem('openCitySave') || '{}'); }
    catch { return {}; }
  })();
  let cash = Number.isFinite(saved.cash) ? saved.cash : 1000;
  let completed = Number.isFinite(saved.deliveries) ? saved.deliveries : 0;
  let active = false;
  let noticeTimer = 0;
  let ownsSafehouse = saved.ownsSafehouse === true;
  let nearSafehouse = false;
  let health = Number.isFinite(saved.health) ? Math.max(0, Math.min(100, saved.health)) : 100;
  let medkits = Number.isFinite(saved.medkits) ? Math.max(0, saved.medkits) : 0;
  let pickupNotice = 0;

  const marker = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.18;
  marker.add(ring);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.65, 5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  beam.position.y = 2.6;
  marker.add(beam);
  marker.position.set(-50, 0, 50);
  scene.add(marker);

  const cashEl = document.getElementById('cash');
  const objectiveEl = document.getElementById('objective');
  const actionButton = document.getElementById('missionAction');
  const hint = document.getElementById('hint');
  const propertyStatus = document.getElementById('propertyStatus');
  const propertyButton = document.getElementById('propertyButton');
  const healthFill = document.getElementById('healthFill');
  const healthText = document.getElementById('healthText');
  const inventoryText = document.getElementById('inventoryText');

  const pickups = [];
  for (const [x, z] of [[-25, 25], [25, 75], [75, 25]]) {
    const kit = new THREE.Group();
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 }));
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    crossV.position.z = 0.25; crossH.position.z = 0.25; kit.add(pack, crossV, crossH);
    kit.position.set(x, 0.8, z); scene.add(kit); pickups.push({ mesh: kit, taken: false });
  }

  // A small starter home and its gold purchase marker.
  const home = new THREE.Group();
  const homeBase = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 7), new THREE.MeshStandardMaterial({ color: 0xc7b99d, roughness: 0.9 }));
  homeBase.position.y = 2.5; home.add(homeBase);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.5, 4), new THREE.MeshStandardMaterial({ color: 0x713f32, roughness: 0.9 }));
  roof.rotation.y = Math.PI / 4; roof.position.y = 6.5; home.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.5, 0.15), new THREE.MeshStandardMaterial({ color: 0x493426 }));
  door.position.set(0, 1.25, 3.58); home.add(door);
  home.position.set(50, 0, -50); scene.add(home);
  const propertyMarker = new THREE.Group();
  const propertyRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.2, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffd45c }));
  propertyRing.rotation.x = Math.PI / 2; propertyRing.position.y = 0.2; propertyMarker.add(propertyRing);
  const propertyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.5, 3.5, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: 0.25 }));
  propertyBeam.position.y = 1.9; propertyMarker.add(propertyBeam);
  propertyMarker.position.set(50, 0, -42); propertyMarker.visible = !ownsSafehouse; scene.add(propertyMarker);

  function save() {
    try { localStorage.setItem('openCitySave', JSON.stringify({ cash, deliveries: completed, ownsSafehouse, health, medkits })); }
    catch { /* Saving may be unavailable in private browsing. */ }
    cashEl.textContent = ' {
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
    objectiveEl.textContent = active
      ? 'DELIVERY JOB: Reach the blue marker in a vehicle'
      : completed > 0 ? 'FREE ROAM: Start another delivery when ready' : 'JOB: Accept a delivery to earn cash';
    actionButton.textContent = active ? 'JOB ACTIVE' : 'START DELIVERY';
    actionButton.disabled = active;
    healthFill.style.width = health + '%';
    healthText.textContent = 'HEALTH ' + Math.round(health) + '%';
    inventoryText.textContent = 'MEDKITS ' + medkits;
  }
  propertyButton.addEventListener('click', () => {
    if (ownsSafehouse || !nearSafehouse) return;
    if (cash < 700) { hint.textContent = 'You need $700 to buy this safehouse'; return; }
    cash -= 700;
    ownsSafehouse = true;
    propertyMarker.visible = false;
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
    save();
    hint.textContent = 'Safehouse purchased! Your progress is saved';
  });
  actionButton.addEventListener('click', () => {
    if (active) return;
    active = true;
    marker.visible = true;
    render();
    hint.textContent = 'Delivery started — drive to the blue marker';
  });
  if (completed > 0) marker.visible = false;
  render();
  if (ownsSafehouse) { propertyStatus.textContent = 'SAFEHOUSE OWNED'; propertyButton.textContent = 'PURCHASED'; propertyButton.disabled = true; }
  save();

  function update(dt, actor, driving, player) {
    if (!driving) {
      for (const pickup of pickups) {
        if (pickup.taken) continue;
        pickup.mesh.rotation.y += dt * 1.2;
        const d = Math.hypot(player.position.x - pickup.mesh.position.x, player.position.z - pickup.mesh.position.z);
        if (d < 2.4) {
          pickup.taken = true; pickup.mesh.visible = false; medkits += 1;
          inventoryText.textContent = 'MEDKITS ' + medkits;
          hint.textContent = 'Medkit collected — tap HEAL to restore health';
          save();
        }
      }
    }
    if (propertyMarker.visible) {
      propertyMarker.rotation.y += dt * 0.8;
      const homeDistance = Math.hypot(actor.position.x - 50, actor.position.z + 42);
      nearSafehouse = homeDistance < 9;
      propertyStatus.textContent = nearSafehouse ? 'SAFEHOUSE • $700' : 'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled = !nearSafehouse;
      propertyButton.textContent = nearSafehouse ? 'BUY SAFEHOUSE' : 'TOO FAR AWAY';
    } else { nearSafehouse = false; }
    if (marker.visible) {
      marker.rotation.y += dt * 0.65;
      const distance = Math.hypot(actor.position.x - marker.position.x, actor.position.z - marker.position.z);
      if (active && driving && distance < 5) {
        active = false;
        completed += 1;
        cash += 500;
        marker.visible = false;
        save();
        render();
        hint.textContent = 'Delivery complete! You earned $500';
        noticeTimer = 5;
      } else if (active && distance < 7 && !driving) {
        hint.textContent = 'Get into a vehicle to complete this delivery';
      }
    }
    if (noticeTimer > 0) noticeTimer -= dt;
  }
  document.getElementById('healButton').addEventListener('click', () => {
    if (medkits < 1) { hint.textContent = 'No medkits in your inventory'; return; }
    if (health >= 100) { hint.textContent = 'Your health is already full'; return; }
    medkits -= 1; health = Math.min(100, health + 50); save();
    hint.textContent = 'Health restored by 50%';
  });
  return { update, getCash: () => cash };
}
 + cash.toLocaleString('en-US');
    healthFill.style.width = health + '%';
    healthText.textContent = 'HEALTH ' + Math.round(health) + '%';
    inventoryText.textContent = 'MEDKITS ' + medkits;
  }
  function render() {
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
    objectiveEl.textContent = active
      ? 'DELIVERY JOB: Reach the blue marker in a vehicle'
      : completed > 0 ? 'FREE ROAM: Start another delivery when ready' : 'JOB: Accept a delivery to earn cash';
    actionButton.textContent = active ? 'JOB ACTIVE' : 'START DELIVERY';
    actionButton.disabled = active;
  }
  propertyButton.addEventListener('click', () => {
    if (ownsSafehouse || !nearSafehouse) return;
    if (cash < 700) { hint.textContent = 'You need $700 to buy this safehouse'; return; }
    cash -= 700;
    ownsSafehouse = true;
    propertyMarker.visible = false;
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
    save();
    hint.textContent = 'Safehouse purchased! Your progress is saved';
  });
  actionButton.addEventListener('click', () => {
    if (active) return;
    active = true;
    marker.visible = true;
    render();
    hint.textContent = 'Delivery started — drive to the blue marker';
  });
  if (completed > 0) marker.visible = false;
  render();
  if (ownsSafehouse) { propertyStatus.textContent = 'SAFEHOUSE OWNED'; propertyButton.textContent = 'PURCHASED'; propertyButton.disabled = true; }
  save();

  function update(dt, actor, driving) {
    if (propertyMarker.visible) {
      propertyMarker.rotation.y += dt * 0.8;
      const homeDistance = Math.hypot(actor.position.x - 50, actor.position.z + 42);
      nearSafehouse = homeDistance < 9;
      propertyStatus.textContent = nearSafehouse ? 'SAFEHOUSE • $700' : 'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled = !nearSafehouse;
      propertyButton.textContent = nearSafehouse ? 'BUY SAFEHOUSE' : 'TOO FAR AWAY';
    } else { nearSafehouse = false; }
    if (marker.visible) {
      marker.rotation.y += dt * 0.65;
      const distance = Math.hypot(actor.position.x - marker.position.x, actor.position.z - marker.position.z);
      if (active && driving && distance < 5) {
        active = false;
        completed += 1;
        cash += 500;
        marker.visible = false;
        save();
        render();
        hint.textContent = 'Delivery complete! You earned $500';
        noticeTimer = 5;
      } else if (active && distance < 7 && !driving) {
        hint.textContent = 'Get into a vehicle to complete this delivery';
      }
    }
    if (noticeTimer > 0) noticeTimer -= dt;
  }
  return { update, getCash: () => cash };
}
