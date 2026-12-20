export function createCityDistricts(THREE, scene, box) {
  const concrete = new THREE.MeshStandardMaterial({ color: 0x777d7d, roughness: 1 });
  const grass = new THREE.MeshStandardMaterial({ color: 0x47764a, roughness: 1 });
  const fence = new THREE.MeshStandardMaterial({ color: 0x3e4849, metalness: 0.35, roughness: 0.8 });
  const warehouse = new THREE.MeshStandardMaterial({ color: 0x7b8588, roughness: 0.9 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x39464b, roughness: 0.8 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xd4a34c, roughness: 0.8 });

  // Public green space on the north-eastern edge of the built-up area.
  const park = new THREE.Mesh(new THREE.BoxGeometry(42, 0.18, 34), grass);
  park.position.set(-150, 0.12, 55);
  park.receiveShadow = true;
  scene.add(park);

  // Curved-looking walking paths made from short path segments.
  for (let i = 0; i < 7; i++) {
    const path = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.08, 34 - i * 2.2),
      concrete
    );
    path.position.set(-168 + i * 5.8, 0.23, 55);
    path.rotation.y = (i - 3) * 0.035;
    scene.add(path);
  }

  // Benches, low garden lights and planted trees.
  for (let i = 0; i < 5; i++) {
    const x = -165 + i * 7;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 0.65), roof);
    bench.position.set(x, 0.62, 43 + (i % 2) * 22);
    scene.add(bench);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 0.16), roof);
    back.position.set(x, 1.02, 43.25 + (i % 2) * 22);
    scene.add(back);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 7), fence);
    lamp.position.set(x, 1.3, 50 + (i % 2) * 12);
    scene.add(lamp);
    const lightHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), accent);
    lightHead.position.set(x, 2.65, 50 + (i % 2) * 12);
    scene.add(lightHead);
  }

  // Industrial estate: warehouse blocks, loading bays and a marked yard.
  box(70, 0.12, 70, 0x686f70, 185, 0.14, 30);
  for (const [x, z, w, d, h] of [
    [165, 8, 24, 18, 9],
    [205, 8, 28, 18, 11],
    [185, 40, 42, 20, 8]
  ]) {
    const building = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), warehouse);
    building.position.set(x, h / 2, z);
    building.castShadow = true;
    building.receiveShadow = true;
    scene.add(building);
    const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.5, d + 0.8), roof);
    roofMesh.position.set(x, h + 0.2, z);
    scene.add(roofMesh);
    for (let bay = -1; bay <= 1; bay++) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(4, 4.5, 0.16), accent);
      door.position.set(x + bay * 7, 2.3, z - d / 2 - 0.1);
      scene.add(door);
    }
  }

  // Industrial yard perimeter fence; leave a wide vehicle entrance.
  for (let x = 155; x <= 215; x += 5) {
    if (x > 178 && x < 192) continue;
    for (const z of [ -2, 62 ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.8, 0.16), fence);
      post.position.set(x, 0.9, z);
      scene.add(post);
    }
  }
  for (let z = 3; z <= 57; z += 5) {
    for (const x of [152, 218]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.8, 0.16), fence);
      post.position.set(x, 0.9, z);
      scene.add(post);
    }
  }

  // Loading pallets and storage containers make the yard recognizable.
  for (let i = 0; i < 4; i++) {
    const container = new THREE.Mesh(
      new THREE.BoxGeometry(7, 2.5, 2.8),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0x8b4939 : 0x3f6978, roughness: 0.85 })
    );
    container.position.set(160 + i * 13, 1.25, 55);
    scene.add(container);
  }
}
