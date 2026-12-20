export function createCityLife(THREE, scene, box) {
  const traffic = [];
  const people = [];
  const carColors = [0xe5e5e5, 0x202a36, 0xc53b32, 0xd8a72e, 0x326c9b, 0xeeeecc];
  function makeTrafficCar(x, z, axis, direction, color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, .65, 3.6), new THREE.MeshStandardMaterial({color, roughness:.55}));
    body.position.y=.62; body.castShadow=true; g.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55,.62,1.65),new THREE.MeshStandardMaterial({color:0x8eb4c5,roughness:.25}));
    cabin.position.set(0,1.18,-.2); g.add(cabin);
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const w=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.18,12),new THREE.MeshStandardMaterial({color:0x17191b}));
      w.rotation.z=Math.PI/2; w.position.set(sx*.98,.35,sz*1.15);g.add(w);
    }
    g.position.set(x,0,z); scene.add(g);
    traffic.push({g,axis,direction,speed:4+Math.random()*3,origin:axis==='x'?x:z});
  }
  for(let lane=-100;lane<=100;lane+=50) {
    for(let i=0;i<3;i++) {
      const z=-90+i*75;
      makeTrafficCar(lane+(i%2?2:-2),z,'z',i%2?1:-1,carColors[(i+lane/50+10)%carColors.length|0]);
      const x=-90+i*75;
      makeTrafficCar(x,lane+(i%2?2:-2),'x',i%2?-1:1,carColors[(i+2)%carColors.length]);
    }
  }
  const skin=[0xb87954,0x9a6348,0xd09a72,0x70452f];
  for(let i=0;i<18;i++) {
    const p=new THREE.Group();
    const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.65,3,7),new THREE.MeshStandardMaterial({color:[0x315c86,0x8d3c36,0x42704a,0xb2a16a][i%4]}));
    shirt.position.y=.7;p.add(shirt);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),new THREE.MeshStandardMaterial({color:skin[i%skin.length]}));
    head.position.y=1.25;p.add(head);
    const x=(Math.random()-.5)*180,z=(Math.random()-.5)*180;
    p.position.set(x,0,z);scene.add(p);
    people.push({p,angle:Math.random()*Math.PI*2,speed:.45+Math.random()*.55,turn:0});
  }
  let trafficClock=0;
  return function updateCityLife(dt, focus) {
    trafficClock=(trafficClock+dt)%18;
    for(const t of traffic) {
      const v=t.axis==='z'?t.g.position.z:t.g.position.x;
      const nextJunction=t.direction>0?Math.ceil((v+.001)/50)*50:Math.floor((v-.001)/50)*50;
      const distance=(nextJunction-v)*t.direction;
      const green=t.axis==='z'?trafficClock<8:trafficClock>=10;
      const waiting=!green&&distance>0&&distance<8;
      const amount=waiting?0:t.speed*t.direction*dt;
      if(t.axis==='z') t.g.position.z+=amount; else {t.g.position.x+=amount;t.g.rotation.y=Math.PI/2;}
      const moved=t.axis==='z'?t.g.position.z:t.g.position.x;
      if(moved>112)t.g.position[t.axis==='z'?'z':'x']=-112;
      if(moved< -112)t.g.position[t.axis==='z'?'z':'x']=112;
    }
    for(const n of people) {
      const dx=n.p.position.x-focus.x,dz=n.p.position.z-focus.z;
      const distance=Math.hypot(dx,dz);
      if(distance<5&&distance>.001){
        n.angle=Math.atan2(dx,dz);
        n.p.position.x+=Math.sin(n.angle)*2.8*dt;
        n.p.position.z+=Math.cos(n.angle)*2.8*dt;
      }else{
        n.angle+=(Math.random()-.5)*.15;
        n.p.position.x+=Math.sin(n.angle)*n.speed*dt;
        n.p.position.z+=Math.cos(n.angle)*n.speed*dt;
      }
      n.p.rotation.y=n.angle;
      if(Math.abs(n.p.position.x)>112||Math.abs(n.p.position.z)>112)n.angle+=Math.PI;
    }
  };
}
