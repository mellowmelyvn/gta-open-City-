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
  // Small emergency dispatch notice on HUD.
  const notice=document.getElementById('emergencyNotice');
  let noticeTimer=0;
  return function updateEmergency(dt, actor) {
    for(const u of units) {
      u.phase+=dt;
      u.g.position.y=.015+Math.sin(u.phase*2)*.015;
    }
    if(noticeTimer>0){noticeTimer-=dt;if(noticeTimer<=0&&notice)notice.textContent='EMERGENCY SERVICES AVAILABLE';}
  };
}
