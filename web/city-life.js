export function createCityLife(THREE, scene, box) {
  const traffic = [];
  const people = [];
  const carColors = [0xe5e5e5, 0x202a36, 0xc53b32, 0xd8a72e, 0x326c9b, 0xeeeecc];
  function makeTrafficCar(x, z, axis, direction, color) {
    const g = new THREE.Group();
    const paint=new THREE.MeshStandardMaterial({color,roughness:.42,metalness:.28});
    const glass=new THREE.MeshStandardMaterial({color:0x345565,roughness:.2,metalness:.25});
    const rubber=new THREE.MeshStandardMaterial({color:0x111315,roughness:.92});
    const alloy=new THREE.MeshStandardMaterial({color:0xaeb8bd,metalness:.8,roughness:.25});
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9,.65,3.6),paint);
    body.position.y=.62;body.castShadow=true;g.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55,.62,1.65),glass);
    cabin.position.set(0,1.18,-.2);g.add(cabin);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(1.42,.12,1.45),paint);
    roof.position.set(0,1.5,-.2);g.add(roof);
    const grille=new THREE.Mesh(new THREE.BoxGeometry(.78,.22,.06),new THREE.MeshStandardMaterial({color:0x182126,metalness:.4}));
    grille.position.set(0,.57,1.84);g.add(grille);
    const headlights=[],brakes=[];
    for(const sx of [-.68,.68]){
      const front=new THREE.Mesh(new THREE.BoxGeometry(.34,.17,.07),new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0x4b4020,emissiveIntensity:.3}));
      front.position.set(sx,.82,1.84);g.add(front);headlights.push(front);
      const rear=new THREE.Mesh(new THREE.BoxGeometry(.34,.17,.07),new THREE.MeshStandardMaterial({color:0x8f1717,emissive:0x350000}));
      rear.position.set(sx,.82,-1.84);g.add(rear);brakes.push(rear);
      const bumper=new THREE.Mesh(new THREE.BoxGeometry(.48,.15,.16),alloy);
      bumper.position.set(sx*.9,.32,1.83);g.add(bumper);
    }
    const wheels=[];
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const w=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.2,14),rubber);
      w.rotation.z=Math.PI/2;w.position.set(sx*.98,.35,sz*1.15);g.add(w);wheels.push(w);
      const rim=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.21,12),alloy);
      rim.rotation.z=Math.PI/2;rim.position.copy(w.position);g.add(rim);
    }
    g.position.set(x,0,z);scene.add(g);
    traffic.push({g,axis,direction,speed:4+Math.random()*3,wheels,brakes});
  }
  // City buses share the main road network with regular traffic.
  function makeCityBus(x,z,axis,direction,paintColor) {
    const g=new THREE.Group();
    const paint=new THREE.MeshStandardMaterial({color:paintColor,metalness:.22,roughness:.48});
    const windowMat=new THREE.MeshStandardMaterial({color:0x244b5b,metalness:.2,roughness:.22});
    const trim=new THREE.MeshStandardMaterial({color:0xd6d9d8,metalness:.65,roughness:.3});
    const rubber=new THREE.MeshStandardMaterial({color:0x111315,roughness:.9});
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.45,2.65,8.2),paint);
    body.position.y=1.55;body.castShadow=true;g.add(body);
    const roof=new THREE.Mesh(new THREE.BoxGeometry(2.35,.14,7.9),trim);
    roof.position.y=2.91;g.add(roof);
    for(const side of [-1,1]) {
      for(let i=0;i<5;i++) {
        const window=new THREE.Mesh(new THREE.BoxGeometry(.045,1.05,1.12),windowMat);
        window.position.set(side*1.235,2.08,-2.75+i*1.35);g.add(window);
      }
      const lowerTrim=new THREE.Mesh(new THREE.BoxGeometry(.055,.12,7.7),trim);
      lowerTrim.position.set(side*1.24,.88,0);g.add(lowerTrim);
    }
    const windshield=new THREE.Mesh(new THREE.BoxGeometry(2.05,1.1,.06),windowMat);
    windshield.position.set(0,2.15,4.13);g.add(windshield);
    const frontPanel=new THREE.Mesh(new THREE.BoxGeometry(1.6,.35,.07),trim);
    frontPanel.position.set(0,1.15,4.14);g.add(frontPanel);
    const destination=new THREE.Mesh(new THREE.BoxGeometry(1.2,.22,.04),new THREE.MeshBasicMaterial({color:0x17252b}));
    destination.position.set(0,2.82,4.17);g.add(destination);
    // Visible passengers seated inside the bus cabin.
    const passengerColors=[0x315c86,0x8d3c36,0x42704a,0xb2a16a];
    for(let row=0;row<3;row++) for(const side of [-1,1]) {
      const seat=new THREE.Mesh(new THREE.BoxGeometry(.48,.42,.42),new THREE.MeshStandardMaterial({color:0x263b43,roughness:.8}));
      seat.position.set(side*.78,.95,-2.45+row*1.65);g.add(seat);
      const passenger=new THREE.Group();
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.42,3,7),new THREE.MeshStandardMaterial({color:passengerColors[(row+(side>0?1:0))%passengerColors.length]}));
      body.position.y=.35;passenger.add(body);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshStandardMaterial({color:0x9a684d}));
      head.position.y=.7;passenger.add(head);
      passenger.position.set(side*.78,1.12,-2.45+row*1.65);g.add(passenger);
    }
    const headlights=[],brakes=[],wheels=[];
    for(const sx of [-.78,.78]) {
      const head=new THREE.Mesh(new THREE.BoxGeometry(.3,.18,.08),new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0x554020,emissiveIntensity:.35}));
      head.position.set(sx,.95,4.16);g.add(head);headlights.push(head);
      const rear=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.08),new THREE.MeshStandardMaterial({color:0x9c1717,emissive:0x350000}));
      rear.position.set(sx,.98,-4.16);g.add(rear);brakes.push(rear);
    }
    for(const sx of [-1,1]) for(const sz of [-2.8,0,2.8]) {
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.24,16),rubber);
      wheel.rotation.z=Math.PI/2;wheel.position.set(sx*1.25,.48,sz);g.add(wheel);wheels.push(wheel);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.25,12),trim);
      hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);g.add(hub);
    }
    g.position.set(x,0,z);scene.add(g);
    traffic.push({g,axis,direction,speed:3.1+Math.random()*1.2,wheels,brakes,busStops:direction>0?[-68,68]:[68,-68],stopIndex:0,dwell:0});
  }
  makeCityBus(-48,-88,'z',1,0x267b9a);
  makeCityBus(52,88,'z',-1,0xd4a52e);
  makeCityBus(-88,48,'x',1,0x3b8057);
  makeCityBus(88,-52,'x',-1,0xb84b3c);
  for(let lane=-100;lane<=100;lane+=50) {
    for(let i=0;i<3;i++) {
      const z=-90+i*75;
      makeTrafficCar(lane+(i%2?2:-2),z,'z',i%2?1:-1,carColors[(i+lane/50+10)%carColors.length|0]);
      const x=-90+i*75;
      makeTrafficCar(x,lane+(i%2?2:-2),'x',i%2?-1:1,carColors[(i+2)%carColors.length]);
    }
  }
  const skin=[0xb87954,0x9a6348,0xd09a72,0x70452f];
  // Pedestrians spawn on pavements instead of in the middle of traffic lanes.
  for(let i=0;i<24;i++) {
    const p=new THREE.Group();
    const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.65,3,7),new THREE.MeshStandardMaterial({color:[0x315c86,0x8d3c36,0x42704a,0xb2a16a][i%4]}));
    shirt.position.y=.7;p.add(shirt);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),new THREE.MeshStandardMaterial({color:skin[i%skin.length]}));
    head.position.y=1.25;p.add(head);
    const pantsMat=new THREE.MeshStandardMaterial({color:[0x252b35,0x35302a,0x202d28][i%3],roughness:.95});
    const limbPivots=[];
    for(const side of [-1,1]){
      const arm=new THREE.Group();arm.position.set(side*.29,.98,0);p.add(arm);
      const sleeve=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.38,3,6),shirt.material);
      sleeve.position.y=-.23;arm.add(sleeve);
      const hand=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshStandardMaterial({color:skin[i%skin.length]}));
      hand.position.y=-.48;arm.add(hand);limbPivots.push(arm);
      const leg=new THREE.Group();leg.position.set(side*.13,.43,0);p.add(leg);
      const trousers=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.35,3,6),pantsMat);
      trousers.position.y=-.22;leg.add(trousers);
      const shoe=new THREE.Mesh(new THREE.BoxGeometry(.2,.1,.31),new THREE.MeshStandardMaterial({color:0x17191c,roughness:.9}));
      shoe.position.set(0,-.46,.07);leg.add(shoe);limbPivots.push(leg);
    }
    const alongX=Math.random()<.5;
    const roadLine=Math.round((Math.random()-.5)*4)*50;
    const side=Math.random()<.5?-1:1;
    const x=alongX?(Math.random()-.5)*210:roadLine+side*9;
    const z=alongX?roadLine+side*9:(Math.random()-.5)*210;
    p.position.set(x,0,z);scene.add(p);
    people.push({p,alongX,direction:Math.random()<.5?-1:1,speed:.65+Math.random()*.55,side,roadLine,limbPivots,phase:Math.random()*Math.PI*2});
  }
  let trafficClock=0;
  function updateCityLife(dt, focus) {
    trafficClock=(trafficClock+dt)%18;
    for(const t of traffic) {
      const v=t.axis==='z'?t.g.position.z:t.g.position.x;
      const nextJunction=t.direction>0?Math.ceil((v+.001)/50)*50:Math.floor((v-.001)/50)*50;
      const distance=(nextJunction-v)*t.direction;
      const green=t.axis==='z'?trafficClock<8:trafficClock>=10;
      const waiting=!green&&distance>0&&distance<8;
      let busWaiting=false;
      if(t.busStops) {
        const stop=t.busStops[t.stopIndex];
        const position=t.axis==='z'?t.g.position.z:t.g.position.x;
        const stopDistance=(stop-position)*t.direction;
        if(stopDistance<=1.8&&stopDistance>=-1.2&&t.dwell===0)t.dwell=3.5;
        if(t.dwell>0) {
          t.dwell=Math.max(0,t.dwell-dt);
          busWaiting=true;
          if(t.dwell===0)t.stopIndex=(t.stopIndex+1)%t.busStops.length;
        } else if(stopDistance< -1.2) {
          t.stopIndex=(t.stopIndex+1)%t.busStops.length;
        }
      }
      const amount=waiting||busWaiting?0:t.speed*t.direction*dt;
      t.brakes.forEach(lamp=>{lamp.material.emissiveIntensity=waiting||busWaiting?2.1:.12;});
      t.wheels.forEach(wheel=>{wheel.rotation.x+=amount*2.1;});
      if(t.axis==='z') t.g.position.z+=amount; else {t.g.position.x+=amount;t.g.rotation.y=Math.PI/2;}
      const moved=t.axis==='z'?t.g.position.z:t.g.position.x;
      if(moved>112)t.g.position[t.axis==='z'?'z':'x']=-112;
      if(moved< -112)t.g.position[t.axis==='z'?'z':'x']=112;
    }
    for(const n of people) {
      const dx=n.p.position.x-focus.x,dz=n.p.position.z-focus.z;
      const distance=Math.hypot(dx,dz);
      if(distance<5&&distance>.001){
        // Step sideways on the pavement to give the player room.
        const awayX=dx/distance,awayZ=dz/distance;
        n.p.position.x+=awayX*2.2*dt;
        n.p.position.z+=awayZ*2.2*dt;
      }else if(n.alongX){
        n.p.position.x+=n.direction*n.speed*dt;
        n.p.position.z+=(n.roadLine+n.side*9-n.p.position.z)*Math.min(1,dt*2);
      }else{
        n.p.position.z+=n.direction*n.speed*dt;
        n.p.position.x+=(n.roadLine+n.side*9-n.p.position.x)*Math.min(1,dt*2);
      }
      if(n.p.position.x>108||n.p.position.x< -108||n.p.position.z>108||n.p.position.z< -108)n.direction*=-1;
      n.p.rotation.y=n.alongX?(n.direction>0?Math.PI/2:-Math.PI/2):(n.direction>0?0:Math.PI);
      n.phase+=dt*(distance<5?5:n.speed*5);
      const swing=Math.sin(n.phase)*.48;
      n.limbPivots.forEach((limb,index)=>{limb.rotation.x=index%2===0?swing:-swing;});
    }
  }
  updateCityLife.findStoppedBus = function(focus, radius=7) {
    let nearest=null, best=radius;
    for(const bus of traffic) {
      if(!bus.busStops || bus.dwell<=0) continue;
      const distance=Math.hypot(bus.g.position.x-focus.x,bus.g.position.z-focus.z);
      if(distance<best){best=distance;nearest=bus;}
    }
    return nearest;
  };
  return updateCityLife;
}
