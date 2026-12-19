export function createGameplaySystems(THREE, scene) {
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem('openCitySave') || '{}'); }
    catch { return {}; }
  })();
  let cash = Number.isFinite(saved.cash) ? saved.cash : 1000;
  let completed = Number.isFinite(saved.deliveries) ? saved.deliveries : 0;
  let active = false;
  let noticeTimer = 0;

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

  function save() {
    try { localStorage.setItem('openCitySave', JSON.stringify({ cash, deliveries: completed })); }
    catch { /* Saving may be unavailable in private browsing. */ }
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
  }
  function render() {
    cashEl.textContent = '$' + cash.toLocaleString('en-US');
    objectiveEl.textContent = active
      ? 'DELIVERY JOB: Reach the blue marker in a vehicle'
      : completed > 0 ? 'FREE ROAM: Start another delivery when ready' : 'JOB: Accept a delivery to earn cash';
    actionButton.textContent = active ? 'JOB ACTIVE' : 'START DELIVERY';
    actionButton.disabled = active;
  }
  actionButton.addEventListener('click', () => {
    if (active) return;
    active = true;
    marker.visible = true;
    render();
    hint.textContent = 'Delivery started — drive to the blue marker';
  });
  if (completed > 0) marker.visible = false;
  render();
  save();

  function update(dt, actor, driving) {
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
