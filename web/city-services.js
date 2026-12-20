export function createCityServices(THREE, scene, box) {
  const signals = [];
  const red = new THREE.MeshStandardMaterial({color:0xff2424,emissive:0x650000});
  const amber = new THREE.MeshStandardMaterial({color:0xffbd32,emissive:0x503000});
  const green = new THREE.MeshStandardMaterial({color:0x36ed78,emissive:0x005020});
  function crossing(x,z,vertical=false) {
    for(let i=0;i<7;i++) {
      if(vertical) box(5,.035,.48,0xf3f0df,x-3+i,z*0+0.16,z);
      else box(.48,.035,5,0xf3f0df,x,.16,z-3+i);
    }
  }
  // Marked pedestrian crossings at the four main junctions.
  for(const c of [-50,0,50]) {
    crossing(c-9,c,true); crossing(c+9,c,true);
    crossing(c,c-9,false); crossing(c,c+9,false);
  }
  function trafficLight(x,z,rotation=0) {
    const pole=box(.18,4,.18,0x343a40,x,2,z);
    box(.75,1.9,.45,0x20252a,x,4.45,z);
    const lamps=[];
    for(let i=0;i<3;i++) {
      const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),[red,amber,green][i].clone());
      lamp.position.set(x,5.05-i*.6,z+.25);scene.add(lamp);lamps.push(lamp);
    }
    signals.push({lamps,phase:Math.random()*18});
  }
  for(const p of [-50,0,50]) {
    trafficLight(p-8,p-8); trafficLight(p+8,p+8,Math.PI);
  }
  // Streetlights on the four corners of every main junction.
  const streetLights=[];
  const lampMetal=new THREE.MeshStandardMaterial({color:0x343d42,metalness:.72,roughness:.3});
  const lampGlow=new THREE.MeshStandardMaterial({color:0xffe7ae,emissive:0xffc86b,emissiveIntensity:.1});
  for(let gx=-100;gx<=100;gx+=50) for(let gz=-100;gz<=100;gz+=50) {
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const x=gx+sx*10,z=gz+sz*10;
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,7.2,8),lampMetal);
      pole.position.set(x,3.6,z);pole.castShadow=true;scene.add(pole);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,1.35),lampMetal);
      arm.position.set(x-sx*.52,7.08,z);arm.rotation.y=sx*.12;scene.add(arm);
      const shade=new THREE.Mesh(new THREE.CylinderGeometry(.32,.42,.16,12),lampMetal);
      shade.position.set(x-sx*1.05,7,z);scene.add(shade);
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),lampGlow.clone());
      bulb.position.set(x-sx*1.05,6.88,z);scene.add(bulb);
      const light=new THREE.PointLight(0xffd99a,0,25,2);
      light.position.copy(bulb.position);scene.add(light);
      streetLights.push({light,bulb});
    }
  }
  // Small neighbourhood shops with signboards and bright storefronts.
  const shopData=[[-35, -35, 'MARKET',0xd9a441], [35,35,'MINI MART',0x4c9cba], [-35,35,'CAFE',0xb86c4e]];
  for(const [x,z,label,color] of shopData) {
    box(10,5,8,0xd2c5ad,x,2.5,z);
    box(10.2,.75,.35,color,x,4.2,z-4.15);
    box(3,2.1,.16,0x263d49,x-2,1.5,z-4.12);
    box(2.1,2.1,.16,0x8ed5e6,x+2.1,1.5,z-4.12);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#17232b';ctx.fillRect(0,0,512,128);
    ctx.fillStyle='#ffffff';ctx.font='bold 64px sans-serif';ctx.textAlign='center';ctx.fillText(label,256,85);
    const tex=new THREE.CanvasTexture(canvas);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(8.5,.85),new THREE.MeshBasicMaterial({map:tex}));
    sign.position.set(x,4.2,z-4.34);scene.add(sign);
  }
  // Fuel station forecourt, canopy and dispensers.
  const fx=75,fz=-25;
  box(19,.12,16,0x5a6064,fx,.12,fz);
  box(18,.35,15,0xd8d8d2,fx,5,fz);
  for(const dx of [-8,8]) for(const dz of [-6,6]) box(.35,5,.35,0xd4d7d8,fx+dx,2.5,fz+dz);
  box(6,.5,.5,0xc62f2f,fx,5.45,fz-7.7);
  for(const dx of [-5,0,5]) {
    box(1.1,2,1.1,0xe7e8e6,fx+dx,1.15,fz);
    box(.75,.45,.12,0x263b46,fx+dx,1.65,fz-.57);
    box(.22,.5,.18,0x17191b,fx+dx+.45,1.25,fz-.5);
  }
  const fuelSign=box(5,2.5,.3,0xc62f2f,fx,7.2,fz-7.8);
  // Public transport stops and street furniture along the main pavements.
  const stopLocations=[[-48,-68,0],[52,68,Math.PI],[-68,48,Math.PI/2],[68,-52,-Math.PI/2]];
  for(const [sx,sz,rot] of stopLocations) {
    const shelter=new THREE.Group();
    const frame=new THREE.MeshStandardMaterial({color:0x263b43,metalness:.55,roughness:.4});
    const glass=new THREE.MeshStandardMaterial({color:0x78b7c5,transparent:true,opacity:.28,roughness:.18});
    const roof=new THREE.MeshStandardMaterial({color:0x245c70,metalness:.35,roughness:.48});
    for(const [px,pz] of [[-1.8,-.8],[1.8,-.8],[-1.8,.8],[1.8,.8]]) {
      const post=new THREE.Mesh(new THREE.BoxGeometry(.12,2.7,.12),frame);
      post.position.set(px,1.35,pz);shelter.add(post);
    }
    const canopy=new THREE.Mesh(new THREE.BoxGeometry(4,.18,2.1),roof);
    canopy.position.y=2.75;shelter.add(canopy);
    const back=new THREE.Mesh(new THREE.BoxGeometry(3.6,1.75,.055),glass);
    back.position.set(0,1.55,-.8);shelter.add(back);
    const sidePanel=new THREE.Mesh(new THREE.BoxGeometry(.055,1.75,1.5),glass);
    sidePanel.position.set(-1.8,1.55,0);shelter.add(sidePanel);
    const seat=new THREE.Mesh(new THREE.BoxGeometry(2.7,.14,.48),new THREE.MeshStandardMaterial({color:0x34464d,metalness:.25}));
    seat.position.set(0,.85,.18);shelter.add(seat);
    for(const bx of [-1,0,1]) {
      const leg=new THREE.Mesh(new THREE.BoxGeometry(.09,.72,.09),frame);
      leg.position.set(bx,.45,.18);shelter.add(leg);
    }
    shelter.position.set(sx,0,sz);shelter.rotation.y=rot;scene.add(shelter);
    const signPost=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.4,8),frame);
    signPost.position.set(sx+2.5,1.2,sz);scene.add(signPost);
    const signBoard=new THREE.Mesh(new THREE.BoxGeometry(.85,.65,.09),roof);
    signBoard.position.set(sx+2.5,2.35,sz);scene.add(signBoard);
    const bin=new THREE.Mesh(new THREE.CylinderGeometry(.28,.24,.8,12),new THREE.MeshStandardMaterial({color:0x28765a,roughness:.8}));
    bin.position.set(sx-2.5,.4,sz+.5);scene.add(bin);
  }
  return function updateCityServices(dt, elapsed, nightFactor=0) {
    const lampPower=Math.max(0,Math.min(1,(nightFactor-.18)*1.7));
    for(const street of streetLights){
      street.light.intensity=lampPower*1.65;
      street.bulb.material.emissiveIntensity=.1+lampPower*2.2;
    }
    for(const s of signals) {
      s.phase=(s.phase+dt)%18;
      const active=s.phase<8?0:s.phase<10?1:2;
      s.lamps.forEach((lamp,i)=>{
        lamp.material.emissiveIntensity=i===active?1.8:.05;
        lamp.material.color.setHex(i===active?[0xff2424,0xffbd32,0x36ed78][i]:0x303030);
      });
    }
  };
}
