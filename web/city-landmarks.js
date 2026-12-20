export function createCityLandmarks(THREE, scene, box) {
  // Street lighting along the main avenues. The lamps use emissive materials
  // so the streets remain readable at night without adding dozens of costly lights.
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x30383d, metalness: 0.65, roughness: 0.42 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffe6a3, emissive: 0xffc85c, emissiveIntensity: 0.12, roughness: 0.3 });
  const signMat = new THREE.MeshStandardMaterial({ color: 0x174c43, roughness: 0.7 });
  const signTextMat = new THREE.MeshStandardMaterial({ color: 0xf1f4e8, emissive: 0x18251f, roughness: 0.8 });

  function streetLamp(x, z, rotation = 0) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.4, 8), poleMat);
    pole.position.set(x, 2.7, z);
    pole.castShadow = true;
    scene.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.09, 0.09), poleMat);
    arm.position.set(x + Math.cos(rotation) * 0.58, 5.25, z + Math.sin(rotation) * 0.58);
    arm.rotation.y = rotation;
    scene.add(arm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.34), lampMat);
    head.position.set(x + Math.cos(rotation) * 1.12, 5.16, z + Math.sin(rotation) * 1.12);
    head.rotation.y = rotation;
    scene.add(head);
  }

  // Place lamps on the verges, keeping the central road lanes clear.
  for (let road = -100; road <= 100; road += 50) {
    for (let p = -90; p <= 90; p += 30) {
      streetLamp(road - 7.8, p, 0);
      streetLamp(p, road + 7.8, Math.PI / 2);
    }
  }

  function districtSign(x, z, label, rotation = 0) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.2, 0.18), poleMat);
    post.position.set(x, 1.6, z);
    scene.add(post);

    const board = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.25, 0.18), signMat);
    board.position.set(x, 3.1, z);
    board.rotation.y = rotation;
    board.castShadow = true;
    scene.add(board);

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#174c43';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#f1f4e8';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 66, 470);
    const texture = new THREE.CanvasTexture(canvas);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(5.45, 1.02), new THREE.MeshBasicMaterial({ map: texture }));
    face.position.set(x, 3.1, z + (rotation === 0 ? 0.105 : 0));
    face.rotation.y = rotation;
    scene.add(face);
  }

  districtSign(-7.8, -105, 'DOWNTOWN');
  districtSign(105, 7.8, 'MARKET DISTRICT', Math.PI / 2);
  districtSign(7.8, 105, 'CITY CENTRE', Math.PI);
  districtSign(-105, -7.8, 'WEST DISTRICT', -Math.PI / 2);

  // A small landscaped roundabout island at the edge of the city grid.
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 0.22, 24),
    new THREE.MeshStandardMaterial({ color: 0x477b48, roughness: 1 })
  );
  island.position.set(0, 0.18, 100);
  island.receiveShadow = true;
  scene.add(island);
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    const shrub = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x286b43, roughness: 1 })
    );
    shrub.position.set(Math.cos(angle) * 2.2, 0.95, 100 + Math.sin(angle) * 2.2);
    shrub.castShadow = true;
    scene.add(shrub);
  }
}
