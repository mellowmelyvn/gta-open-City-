export function createPoliceSystem(THREE, scene, box) {
  const police = [];
  let wanted = 0, speedingTime = 0, cooldown = 0, bustedEvent = false;
  const bodyMat = new THREE.MeshStandardMaterial({color:0xe8edf0,roughness:.55});
  const darkMat = new THREE.MeshStandardMaterial({color:0x172b3c,roughness:.6});
  function makePoliceCar(x,z) {
    const g=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.15,.72,4.1),bodyMat);body.position.y=.62;body.castShadow=true;g.add(body);
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.72,1.9),darkMat);cabin.position.set(0,1.25,-.2);g.add(cabin);
    for(const sx of [-1,1]) for(const sz of [-1,1]){
      const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,12),new THREE.MeshStandardMaterial({color:0x101214}));
      w.rotation.z=Math.PI/2;w.position.set(sx*1.08,.34,sz*1.25);g.add(w);
    }
    const bar=new THREE.Mesh(new THREE.BoxGeometry(1.1,.16,.35),new THREE.MeshStandardMaterial({color:0x111820,emissive:0x080808}));bar.position.y=1.7;g.add(bar);
    const red=new THREE.Mesh(new THREE.BoxGeometry(.45,.16,.32),new THREE.MeshBasicMaterial({color:0xff1d35}));red.position.set(-.27,1.72,0);g.add(red);
    const blue=new THREE.Mesh(new THREE.BoxGeometry(.45,.16,.32),new THREE.MeshBasicMaterial({color:0x168cff}));blue.position.set(.27,1.72,0);g.add(blue);
    g.position.set(x,0,z);scene.add(g);
    police.push({g,red,blue,patrol:{x,z},phase:Math.random()*6});
  }
  makePoliceCar(-50,12);makePoliceCar(50,-12);
  const label=document.getElementById('wantedLevel');
  function setWanted(n){wanted=THREE.MathUtils.clamp(n,0,5);if(label)label.textContent=wanted?'WANTED  '+'★'.repeat(wanted):'NO WANTED LEVEL';}
  return function updatePolice(dt, actor, driving, speed) {
    bustedEvent=false;
    if(driving && Math.abs(speed)>17) speedingTime+=dt; else speedingTime=Math.max(0,speedingTime-dt*1.5);
    if(speedingTime>3 && wanted===0){setWanted(1);speedingTime=0;}
    cooldown=Math.max(0,cooldown-dt);
    if(wanted>0 && Math.abs(speed)<2 && driving) cooldown+=dt;
    if(cooldown>18){setWanted(wanted-1);cooldown=0;}
    for(const p of police){
      p.phase+=dt*7;
      p.red.material.opacity=.5+.5*Math.sin(p.phase);p.blue.material.opacity=.5+.5*Math.sin(p.phase+Math.PI);
      if(wanted>0){
        const dx=actor.position.x-p.g.position.x,dz=actor.position.z-p.g.position.z;
        const dist=Math.hypot(dx,dz);
        if(dist>2){const step=Math.min(dist, (7+wanted*1.7)*dt);p.g.position.x+=dx/dist*step;p.g.position.z+=dz/dist*step;p.g.rotation.y=Math.atan2(dx,dz);}
        if(dist<3.2 && (!driving || Math.abs(speed)<3)){
          setWanted(0);speedingTime=0;cooldown=0;bustedEvent=true;
          for(const unit of police){unit.g.position.set(unit.patrol.x,0,unit.patrol.z);unit.g.rotation.set(0,0,0);}
          break;
        }
      } else {
        const dx=p.patrol.x-p.g.position.x,dz=p.patrol.z-p.g.position.z;
        const dist=Math.hypot(dx,dz);
        if(dist>1){const step=Math.min(dist,2.2*dt);p.g.position.x+=dx/dist*step;p.g.position.z+=dz/dist*step;p.g.rotation.y=Math.atan2(dx,dz);}
      }
    }
    if(bustedEvent && label) label.textContent='BUSTED • $100 FINE';
    return bustedEvent;
  };
}
