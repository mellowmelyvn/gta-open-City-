export function createCountryside(THREE, scene, box) {
  const green = new THREE.MeshStandardMaterial({ color: 0x527d45, roughness: 1 });
  const darkGreen = new THREE.MeshStandardMaterial({ color: 0x315d3a, roughness: 1 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x65452e, roughness: 1 });
  const leafMats = [0x286342, 0x34764a, 0x426f3b].map(color =>
    new THREE.MeshStandardMaterial({ color, roughness: 1 })
  );
  const dirt = new THREE.MeshStandardMaterial({ color: 0x92734c, roughness: 1 });
  const water = new THREE.MeshStandardMaterial({ color: 0x397f9b, roughness: 0.28, metalness: 0.08 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x777b70, roughness: 1 });

  // Extend the playable landscape beyond the dense city blocks.
  function tree(x, z, scale = 1, style = 0) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 2.5 * scale, 7), trunkMat);
    trunk.position.set(x, 1.25 * scale, z);
    trunk.castShadow = true;
    scene.add(trunk);

    const crown = new THREE.Mesh(
      style === 0
        ? new THREE.ConeGeometry(1.65 * scale, 3.5 * scale, 7)
        : new THREE.SphereGeometry(1.45 * scale, 8, 6),
      leafMats[style % leafMats.length]
    );
    crown.position.set(x, 3.3 * scale, z);
    crown.castShadow = true;
    scene.add(crown);
  }

  // Forest belts on the north-west and south-east outskirts.
  for (let i = 0; i < 34; i++) {
    const x = -205 + (i % 7) * 12 + Math.sin(i * 2.1) * 5;
    const z = -205 + Math.floor(i / 7) * 15 + Math.cos(i * 1.7) * 5;
    tree(x, z, 0.8 + (i % 4) * 0.12, i % 3);
  }
  for (let i = 0; i < 30; i++) {
    const x = 145 + (i % 6) * 13 + Math.sin(i * 1.4) * 4;
    const z = 150 + Math.floor(i / 6) * 16 + Math.cos(i * 1.8) * 4;
    tree(x, z, 0.85 + (i % 3) * 0.15, (i + 1) % 3);
  }

  // Rolling low hills frame the outskirts.
  for (const [x, z, sx, sy, sz] of [
    [-205, -115, 34, 12, 25], [-170, 205, 28, 9, 22],
    [205, -190, 38, 14, 27], [210, 80, 30, 10, 22],
    [-225, 35, 25, 8, 32]
  ]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), green);
    hill.position.set(x, -sy * 0.55, z);
    hill.scale.set(sx, sy, sz);
    hill.receiveShadow = true;
    scene.add(hill);
  }

  // Farm plots and a small rural homestead east of the city.
  box(42, 0.08, 30, 0x8b7749, 178, 0.12, -85);
  box(38, 0.1, 2, 0x6c5837, 178, 0.2, -85);
  for (let i = 0; i < 9; i++) {
    const row = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.12, 26),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x557b3d : 0x6d8c43, roughness: 1 })
    );
    row.position.set(161 + i * 4.2, 0.22, -85);
    scene.add(row);
  }
  // Simple rural house and barn silhouettes.
  box(10, 5, 8, 0xc5ad87, 185, 2.5, -55);
  const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(7.4, 3.8, 4), new THREE.MeshStandardMaterial({ color: 0x814a35, roughness: 1 }));
  houseRoof.position.set(185, 6.8, -55);
  houseRoof.rotation.y = Math.PI / 4;
  scene.add(houseRoof);
  box(13, 5, 10, 0x8d4939, 215, 2.5, -80);
  box(13.4, 0.45, 10.4, 0x443b36, 215, 5.15, -80);

  // A pond in the south-west countryside.
  const pond = new THREE.Mesh(new THREE.CircleGeometry(19, 32), water);
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.25, 0.72, 1);
  pond.position.set(-185, 0.16, 175);
  scene.add(pond);
  const bank = new THREE.Mesh(new THREE.RingGeometry(18.5, 21.5, 32), new THREE.MeshStandardMaterial({ color: 0x8b805b, roughness: 1, side: THREE.DoubleSide }));
  bank.rotation.x = -Math.PI / 2;
  bank.scale.set(1.25, 0.72, 1);
  bank.position.set(-185, 0.13, 175);
  scene.add(bank);

  // Dirt tracks link the homestead and the edge of the city.
  const trackA = new THREE.Mesh(new THREE.BoxGeometry(5, 0.06, 100), dirt);
  trackA.position.set(145, 0.13, -70);
  trackA.rotation.y = -0.18;
  scene.add(trackA);
  const trackB = new THREE.Mesh(new THREE.BoxGeometry(5, 0.06, 85), dirt);
  trackB.position.set(-135, 0.13, 125);
  trackB.rotation.y = 0.42;
  scene.add(trackB);

  // Scattered rocks make the outskirts less uniform.
  for (let i = 0; i < 12; i++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (i % 3) * 0.5, 0), rockMat);
    rock.position.set(130 + (i * 17) % 100, 0.8, -210 + (i * 29) % 100);
    rock.rotation.set(i * 0.2, i * 0.7, i * 0.13);
    rock.scale.y = 0.65;
    scene.add(rock);
  }
}
