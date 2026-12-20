export function createGameplaySystems(THREE, scene) {
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem('openCitySave') || '{}'); }
    catch { return {}; }
  })();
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
  const collectedMedkitIds = new Set(Array.isArray(saved.collectedMedkitIds) ? saved.collectedMedkitIds : []);
  let active = false;
  let nearSafehouse = false;
  let damageCooldown = 0;

  const cashEl = document.getElementById('cash');
  const objectiveEl = document.getElementById('objective');
  const missionButton = document.getElementById('missionAction');
  const hint = document.getElementById('hint');
  const propertyStatus = document.getElementById('propertyStatus');
  const propertyButton = document.getElementById('propertyButton');
  const healthFill = document.getElementById('healthFill');
  const healthText = document.getElementById('healthText');
  const inventoryText = document.getElementById('inventoryText');
  const healButton = document.getElementById('healButton');
  const recoverButton = document.getElementById('recoverButton');

  function save() {
    try {
      localStorage.setItem('openCitySave', JSON.stringify({
        cash, deliveries: completed, missionIndex, ownsSafehouse, health, medkits,
        collectedMedkitIds: [...collectedMedkitIds]
      }));
    } catch { /* Local saving may be disabled by the browser. */ }
    render();
  }
  function render() {
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
    objectiveEl.textContent = active
      ? missions[missionIndex].name + ': ' + missions[missionIndex].instruction
      : missionIndex >= missions.length ? 'ALL STORY JOBS COMPLETED • ' + completed + ' DELIVERIES' : 'NEXT JOB: ' + missions[missionIndex].name + ' • REWARD 
    healthFill.style.width = health + '%';
    healthText.textContent = 'HEALTH ' + Math.round(health) + '%';
    inventoryText.textContent = 'MEDKITS ' + medkits;
    recoverButton.hidden = health > 0;
    healButton.disabled = health <= 0 || medkits < 1 || health >= 100;
  }

  // Delivery checkpoint.
  const missionMarker = new THREE.Group();
  const missionRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff })
  );
  missionRing.rotation.x = Math.PI / 2;
  missionRing.position.y = 0.18;
  missionMarker.add(missionRing);
  const missionBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.65, 5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  missionBeam.position.y = 2.6;
  missionMarker.add(missionBeam);
  missionMarker.position.set(missions[0].x, 0, missions[0].z);
  missionMarker.visible = false;
  scene.add(missionMarker);

  // Starter safehouse and purchase marker.
  const home = new THREE.Group();
  const homeBase = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 7), new THREE.MeshStandardMaterial({ color: 0xc7b99d, roughness: 0.9 }));
  homeBase.position.y = 2.5;
  home.add(homeBase);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.5, 4), new THREE.MeshStandardMaterial({ color: 0x713f32, roughness: 0.9 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 6.5;
  home.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.5, 0.15), new THREE.MeshStandardMaterial({ color: 0x493426 }));
  door.position.set(0, 1.25, 3.58);
  home.add(door);
  home.position.set(50, 0, -50);
  scene.add(home);

  const propertyMarker = new THREE.Group();
  const propertyRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.2, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffd45c }));
  propertyRing.rotation.x = Math.PI / 2;
  propertyRing.position.y = 0.2;
  propertyMarker.add(propertyRing);
  const propertyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.5, 3.5, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: 0.25 }));
  propertyBeam.position.y = 1.9;
  propertyMarker.add(propertyBeam);
  propertyMarker.position.set(50, 0, -42);
  propertyMarker.visible = !ownsSafehouse;
  scene.add(propertyMarker);

  // Collectible first-aid kits.
  const pickups = [];
  for (const [id, [x, z]] of [[-25, 25], [25, 75], [75, 25]].entries()) {
    const kit = new THREE.Group();
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 }));
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    crossV.position.z = 0.25;
    crossH.position.z = 0.25;
    kit.add(pack, crossV, crossH);
    kit.position.set(x, 0.8, z);
    scene.add(kit);
    const taken = collectedMedkitIds.has(id);
    kit.visible = !taken;
    pickups.push({ id, mesh: kit, taken });
  }

  missionButton.addEventListener('click', () => {
    if (active || missionIndex >= missions.length) return;
    active = true;
    const mission = missions[missionIndex];
    missionMarker.position.set(mission.x, 0, mission.z);
    missionMarker.visible = true;
    render();
    hint.textContent = mission.name + ' started — follow the blue marker';
  });

  propertyButton.addEventListener('click', () => {
    if (ownsSafehouse || !nearSafehouse) return;
    if (cash < 700) {
      hint.textContent = 'You need $700 to buy this safehouse';
      return;
    }
    cash -= 700;
    ownsSafehouse = true;
    propertyMarker.visible = false;
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
    save();
    hint.textContent = 'Safehouse purchased! Your progress is saved';
  });

  recoverButton.addEventListener('click', () => {
    if (health > 0) return;
    health = 50;
    save();
    hint.textContent = 'You recovered. Return to the city and continue exploring.';
  });

  healButton.addEventListener('click', () => {
    if (health <= 0) {
      hint.textContent = 'Recover first before using a medkit';
      return;
    }
    if (medkits < 1) {
      hint.textContent = 'No medkits in your inventory';
      return;
    }
    if (health >= 100) {
      hint.textContent = 'Your health is already full';
      return;
    }
    medkits -= 1;
    health = Math.min(100, health + 50);
    save();
    hint.textContent = 'Health restored by 50%';
  });

  if (ownsSafehouse) {
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
  }
  render();
  save();

  function damage(amount, reason = "Impact") {
    if (damageCooldown > 0 || health <= 0) return false;
    health = Math.max(0, health - Math.max(0, amount));
    damageCooldown = 1.15;
    save();
    hint.textContent = health <= 0
      ? "You are critically injured — use a medkit after recovering"
      : reason + " • health reduced";
    return true;
  }

  function update(dt, actor, driving, player) {
    damageCooldown = Math.max(0, damageCooldown - dt);
    if (!driving) {
      for (const pickup of pickups) {
        if (pickup.taken) continue;
        pickup.mesh.rotation.y += dt * 1.2;
        const distance = Math.hypot(player.position.x - pickup.mesh.position.x, player.position.z - pickup.mesh.position.z);
        if (distance < 2.4) {
          pickup.taken = true;
          pickup.mesh.visible = false;
          collectedMedkitIds.add(pickup.id);
          medkits += 1;
          save();
          hint.textContent = 'Medkit collected — tap HEAL to restore health';
        }
      }
    }

    if (propertyMarker.visible) {
      propertyMarker.rotation.y += dt * 0.8;
      const distance = Math.hypot(actor.position.x - 50, actor.position.z + 42);
      nearSafehouse = distance < 9;
      propertyStatus.textContent = nearSafehouse ? 'SAFEHOUSE • $700' : 'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled = !nearSafehouse;
      propertyButton.textContent = nearSafehouse ? 'BUY SAFEHOUSE' : 'TOO FAR AWAY';
    } else {
      nearSafehouse = false;
    }

    if (missionMarker.visible) {
      missionMarker.rotation.y += dt * 0.65;
      const distance = Math.hypot(actor.position.x - missionMarker.position.x, actor.position.z - missionMarker.position.z);
      if (active && driving && distance < 5) {
        active = false;
        const reward = missions[missionIndex].reward;
        completed += 1;
        missionIndex += 1;
        cash += reward;
        missionMarker.visible = false;
        save();
        hint.textContent = 'Mission complete! You earned 
      } else if (active && distance < 7 && !driving) {
        hint.textContent = 'Get into a vehicle to complete this delivery';
      }
    }
  }

  return { update, damage, getCash: () => cash };
}
 + missions[missionIndex].reward;
    missionButton.textContent = active ? 'JOB ACTIVE' : missionIndex >= missions.length ? 'MISSIONS COMPLETE' : 'START MISSION';
    missionButton.disabled = active || missionIndex >= missions.length;
    healthFill.style.width = health + '%';
    healthText.textContent = 'HEALTH ' + Math.round(health) + '%';
    inventoryText.textContent = 'MEDKITS ' + medkits;
    recoverButton.hidden = health > 0;
    healButton.disabled = health <= 0 || medkits < 1 || health >= 100;
  }

  // Delivery checkpoint.
  const missionMarker = new THREE.Group();
  const missionRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff })
  );
  missionRing.rotation.x = Math.PI / 2;
  missionRing.position.y = 0.18;
  missionMarker.add(missionRing);
  const missionBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.65, 5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  missionBeam.position.y = 2.6;
  missionMarker.add(missionBeam);
  missionMarker.position.set(-50, 0, 50);
  missionMarker.visible = false;
  scene.add(missionMarker);

  // Starter safehouse and purchase marker.
  const home = new THREE.Group();
  const homeBase = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 7), new THREE.MeshStandardMaterial({ color: 0xc7b99d, roughness: 0.9 }));
  homeBase.position.y = 2.5;
  home.add(homeBase);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.5, 4), new THREE.MeshStandardMaterial({ color: 0x713f32, roughness: 0.9 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 6.5;
  home.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.5, 0.15), new THREE.MeshStandardMaterial({ color: 0x493426 }));
  door.position.set(0, 1.25, 3.58);
  home.add(door);
  home.position.set(50, 0, -50);
  scene.add(home);

  const propertyMarker = new THREE.Group();
  const propertyRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.2, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffd45c }));
  propertyRing.rotation.x = Math.PI / 2;
  propertyRing.position.y = 0.2;
  propertyMarker.add(propertyRing);
  const propertyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.5, 3.5, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: 0.25 }));
  propertyBeam.position.y = 1.9;
  propertyMarker.add(propertyBeam);
  propertyMarker.position.set(50, 0, -42);
  propertyMarker.visible = !ownsSafehouse;
  scene.add(propertyMarker);

  // Collectible first-aid kits.
  const pickups = [];
  for (const [id, [x, z]] of [[-25, 25], [25, 75], [75, 25]].entries()) {
    const kit = new THREE.Group();
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 }));
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    crossV.position.z = 0.25;
    crossH.position.z = 0.25;
    kit.add(pack, crossV, crossH);
    kit.position.set(x, 0.8, z);
    scene.add(kit);
    const taken = collectedMedkitIds.has(id);
    kit.visible = !taken;
    pickups.push({ id, mesh: kit, taken });
  }

  missionButton.addEventListener('click', () => {
    if (active) return;
    active = true;
    missionMarker.visible = true;
    render();
    hint.textContent = 'Delivery started — drive to the blue marker';
  });

  propertyButton.addEventListener('click', () => {
    if (ownsSafehouse || !nearSafehouse) return;
    if (cash < 700) {
      hint.textContent = 'You need $700 to buy this safehouse';
      return;
    }
    cash -= 700;
    ownsSafehouse = true;
    propertyMarker.visible = false;
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
    save();
    hint.textContent = 'Safehouse purchased! Your progress is saved';
  });

  recoverButton.addEventListener('click', () => {
    if (health > 0) return;
    health = 50;
    save();
    hint.textContent = 'You recovered. Return to the city and continue exploring.';
  });

  healButton.addEventListener('click', () => {
    if (health <= 0) {
      hint.textContent = 'Recover first before using a medkit';
      return;
    }
    if (medkits < 1) {
      hint.textContent = 'No medkits in your inventory';
      return;
    }
    if (health >= 100) {
      hint.textContent = 'Your health is already full';
      return;
    }
    medkits -= 1;
    health = Math.min(100, health + 50);
    save();
    hint.textContent = 'Health restored by 50%';
  });

  if (ownsSafehouse) {
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
  }
  render();
  save();

  function damage(amount, reason = "Impact") {
    if (damageCooldown > 0 || health <= 0) return false;
    health = Math.max(0, health - Math.max(0, amount));
    damageCooldown = 1.15;
    save();
    hint.textContent = health <= 0
      ? "You are critically injured — use a medkit after recovering"
      : reason + " • health reduced";
    return true;
  }

  function update(dt, actor, driving, player) {
    damageCooldown = Math.max(0, damageCooldown - dt);
    if (!driving) {
      for (const pickup of pickups) {
        if (pickup.taken) continue;
        pickup.mesh.rotation.y += dt * 1.2;
        const distance = Math.hypot(player.position.x - pickup.mesh.position.x, player.position.z - pickup.mesh.position.z);
        if (distance < 2.4) {
          pickup.taken = true;
          pickup.mesh.visible = false;
          collectedMedkitIds.add(pickup.id);
          medkits += 1;
          save();
          hint.textContent = 'Medkit collected — tap HEAL to restore health';
        }
      }
    }

    if (propertyMarker.visible) {
      propertyMarker.rotation.y += dt * 0.8;
      const distance = Math.hypot(actor.position.x - 50, actor.position.z + 42);
      nearSafehouse = distance < 9;
      propertyStatus.textContent = nearSafehouse ? 'SAFEHOUSE • $700' : 'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled = !nearSafehouse;
      propertyButton.textContent = nearSafehouse ? 'BUY SAFEHOUSE' : 'TOO FAR AWAY';
    } else {
      nearSafehouse = false;
    }

    if (missionMarker.visible) {
      missionMarker.rotation.y += dt * 0.65;
      const distance = Math.hypot(actor.position.x - missionMarker.position.x, actor.position.z - missionMarker.position.z);
      if (active && driving && distance < 5) {
        active = false;
        completed += 1;
        cash += 500;
        missionMarker.visible = false;
        save();
        hint.textContent = 'Delivery complete! You earned $500';
      } else if (active && distance < 7 && !driving) {
        hint.textContent = 'Get into a vehicle to complete this delivery';
      }
    }
  }

  return { update, damage, getCash: () => cash };
}
 + reward + (missionIndex >= missions.length ? ' — all current story jobs completed' : ' — next job unlocked');
      } else if (active && distance < 7 && !driving) {
        hint.textContent = 'Get into a vehicle to complete this delivery';
      }
    }
  }

  return { update, damage, getCash: () => cash };
}
 + missions[missionIndex].reward;
    missionButton.textContent = active ? 'JOB ACTIVE' : missionIndex >= missions.length ? 'MISSIONS COMPLETE' : 'START MISSION';
    missionButton.disabled = active || missionIndex >= missions.length;
    healthFill.style.width = health + '%';
    healthText.textContent = 'HEALTH ' + Math.round(health) + '%';
    inventoryText.textContent = 'MEDKITS ' + medkits;
    recoverButton.hidden = health > 0;
    healButton.disabled = health <= 0 || medkits < 1 || health >= 100;
  }

  // Delivery checkpoint.
  const missionMarker = new THREE.Group();
  const missionRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff })
  );
  missionRing.rotation.x = Math.PI / 2;
  missionRing.position.y = 0.18;
  missionMarker.add(missionRing);
  const missionBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.65, 5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x35d7ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  missionBeam.position.y = 2.6;
  missionMarker.add(missionBeam);
  missionMarker.position.set(-50, 0, 50);
  missionMarker.visible = false;
  scene.add(missionMarker);

  // Starter safehouse and purchase marker.
  const home = new THREE.Group();
  const homeBase = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 7), new THREE.MeshStandardMaterial({ color: 0xc7b99d, roughness: 0.9 }));
  homeBase.position.y = 2.5;
  home.add(homeBase);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 3.5, 4), new THREE.MeshStandardMaterial({ color: 0x713f32, roughness: 0.9 }));
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 6.5;
  home.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.5, 0.15), new THREE.MeshStandardMaterial({ color: 0x493426 }));
  door.position.set(0, 1.25, 3.58);
  home.add(door);
  home.position.set(50, 0, -50);
  scene.add(home);

  const propertyMarker = new THREE.Group();
  const propertyRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.2, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffd45c }));
  propertyRing.rotation.x = Math.PI / 2;
  propertyRing.position.y = 0.2;
  propertyMarker.add(propertyRing);
  const propertyBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.5, 3.5, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: 0.25 }));
  propertyBeam.position.y = 1.9;
  propertyMarker.add(propertyBeam);
  propertyMarker.position.set(50, 0, -42);
  propertyMarker.visible = !ownsSafehouse;
  scene.add(propertyMarker);

  // Collectible first-aid kits.
  const pickups = [];
  for (const [id, [x, z]] of [[-25, 25], [25, 75], [75, 25]].entries()) {
    const kit = new THREE.Group();
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 }));
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.08), new THREE.MeshBasicMaterial({ color: 0xe34242 }));
    crossV.position.z = 0.25;
    crossH.position.z = 0.25;
    kit.add(pack, crossV, crossH);
    kit.position.set(x, 0.8, z);
    scene.add(kit);
    const taken = collectedMedkitIds.has(id);
    kit.visible = !taken;
    pickups.push({ id, mesh: kit, taken });
  }

  missionButton.addEventListener('click', () => {
    if (active) return;
    active = true;
    missionMarker.visible = true;
    render();
    hint.textContent = 'Delivery started — drive to the blue marker';
  });

  propertyButton.addEventListener('click', () => {
    if (ownsSafehouse || !nearSafehouse) return;
    if (cash < 700) {
      hint.textContent = 'You need $700 to buy this safehouse';
      return;
    }
    cash -= 700;
    ownsSafehouse = true;
    propertyMarker.visible = false;
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
    save();
    hint.textContent = 'Safehouse purchased! Your progress is saved';
  });

  recoverButton.addEventListener('click', () => {
    if (health > 0) return;
    health = 50;
    save();
    hint.textContent = 'You recovered. Return to the city and continue exploring.';
  });

  healButton.addEventListener('click', () => {
    if (health <= 0) {
      hint.textContent = 'Recover first before using a medkit';
      return;
    }
    if (medkits < 1) {
      hint.textContent = 'No medkits in your inventory';
      return;
    }
    if (health >= 100) {
      hint.textContent = 'Your health is already full';
      return;
    }
    medkits -= 1;
    health = Math.min(100, health + 50);
    save();
    hint.textContent = 'Health restored by 50%';
  });

  if (ownsSafehouse) {
    propertyStatus.textContent = 'SAFEHOUSE OWNED';
    propertyButton.textContent = 'PURCHASED';
    propertyButton.disabled = true;
  }
  render();
  save();

  function damage(amount, reason = "Impact") {
    if (damageCooldown > 0 || health <= 0) return false;
    health = Math.max(0, health - Math.max(0, amount));
    damageCooldown = 1.15;
    save();
    hint.textContent = health <= 0
      ? "You are critically injured — use a medkit after recovering"
      : reason + " • health reduced";
    return true;
  }

  function update(dt, actor, driving, player) {
    damageCooldown = Math.max(0, damageCooldown - dt);
    if (!driving) {
      for (const pickup of pickups) {
        if (pickup.taken) continue;
        pickup.mesh.rotation.y += dt * 1.2;
        const distance = Math.hypot(player.position.x - pickup.mesh.position.x, player.position.z - pickup.mesh.position.z);
        if (distance < 2.4) {
          pickup.taken = true;
          pickup.mesh.visible = false;
          collectedMedkitIds.add(pickup.id);
          medkits += 1;
          save();
          hint.textContent = 'Medkit collected — tap HEAL to restore health';
        }
      }
    }

    if (propertyMarker.visible) {
      propertyMarker.rotation.y += dt * 0.8;
      const distance = Math.hypot(actor.position.x - 50, actor.position.z + 42);
      nearSafehouse = distance < 9;
      propertyStatus.textContent = nearSafehouse ? 'SAFEHOUSE • $700' : 'PROPERTY • FIND THE GOLD MARKER';
      propertyButton.disabled = !nearSafehouse;
      propertyButton.textContent = nearSafehouse ? 'BUY SAFEHOUSE' : 'TOO FAR AWAY';
    } else {
      nearSafehouse = false;
    }

    if (missionMarker.visible) {
      missionMarker.rotation.y += dt * 0.65;
      const distance = Math.hypot(actor.position.x - missionMarker.position.x, actor.position.z - missionMarker.position.z);
      if (active && driving && distance < 5) {
        active = false;
        completed += 1;
        cash += 500;
        missionMarker.visible = false;
        save();
        hint.textContent = 'Delivery complete! You earned $500';
      } else if (active && distance < 7 && !driving) {
        hint.textContent = 'Get into a vehicle to complete this delivery';
      }
    }
  }

  return { update, damage, getCash: () => cash };
}
