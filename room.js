const $=id=>document.getElementById(id);
const screenCanvas=$('canvas'), cfg=GAME_CONFIG.layout;
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
let focused=-1, drag=null, last=performance.now(), zoom=1;
window.activePetIndex=0;
window.currentOutfits ??= GAME_CONFIG.pets.map(()=>0);
const pets=GAME_CONFIG.pets.map((data,id)=>{
  const rig=new PetRagdoll.Ragdoll();
  rig.layout(1);
  const label=document.createElement('button');
  label.textContent=data.name;
  label.onclick=()=>select(id);
  $('names').append(label);
  const p={...data,id,rig,label,slot:id,lift:0,v:0};
  if(data.sprite){p.image=new Image();p.image.src=data.sprite}
  return p;
});
function stats(){
  const i=window.activePetIndex,s=PetStats.get(i);
  const html='<b></b>'+Object.entries({hunger:'🍎',cleanliness:'💧',happiness:'💛',energy:'⚡'})
    .map(([key,icon])=>'<span title="'+key+'">'+icon+Math.round(s[key])+'</span>').join('');
  $('meters').innerHTML=html;
  $('meters').firstChild.textContent=pets[i].name;
}
function select(id){
  focused=id;
  if(id>=0){window.activePetIndex=id;bringPetToFront(id)}
  for(const p of pets) p.label.setAttribute('aria-pressed',p.id===window.activePetIndex);
  $('group').setAttribute('aria-pressed',id<0);
  stats();
}
$('group').onclick=()=>select(-1);
$('toggle').onclick=()=>{
  const hidden=$('actions').hidden=!$('actions').hidden;
  $('toggle').textContent=hidden?'Menu':'Hide';
  $('toggle').setAttribute('aria-expanded',!hidden);
};
$('actions').onclick=e=>{
  const a=e.target.dataset.action,i=window.activePetIndex,p=pets[i];
  if(!a)return;
  if(a==='dress') currentOutfits[i]=(currentOutfits[i]+1)%3;
  else if(a==='feed') PetStats.feed(i,true);
  else PetStats[a](i);
  if(a==='play') p.v=-340;
  p.action=a;p.until=performance.now()+(a==='sleep'?4000:1200);
  PetStats.save();stats();
};
window.addEventListener('pagehide',()=>PetStats.save());
select(-1);
setInterval(stats,750);

// Fit each row by its combined widths, reserving the widest possible focused row.
function layout(dt){
  const w=screenCanvas.width,h=screenCanvas.height, cols=w>=h?4:2;
  const left=$('group').getBoundingClientRect().left;
  const top=$('group').getBoundingClientRect().bottom+6;
  const bottom=($('actions').hidden?h:$('actions').getBoundingClientRect().top)-7;
  const rowH=(bottom-top)/(4/cols), width=w-left*2;
  const weight=p=>focused<0?1:p.id===focused?cfg.focusScale:cfg.backgroundScale;
  // Widen the view as a dragged pet reaches the edges, then ease back.
  const spread=drag?.moving?Math.abs(drag.x-w/2)/(w/2):0;
  const target=cfg.autoZoom?1-.16*clamp(spread,0,1):1;
  zoom+=(target-zoom)*(1-Math.exp(-10*dt));
  const sum=focused<0?cols:cfg.focusScale+(cols-1)*cfg.backgroundScale;
  const normal=Math.min(width/cols,Math.max(40,rowH-36),400);
  const maxFocus=Math.min(width*cfg.focusScale/sum,Math.max(40,rowH-36),400*cfg.focusScale);
  const base=(focused<0?normal:maxFocus/cfg.focusScale)*zoom;
  for(let row=0;row<4/cols;row++){
    const members=pets.filter(p=>Math.floor(p.slot/cols)===row).sort((a,b)=>a.slot-b.slot);
    const total=members.reduce((n,p)=>n+weight(p),0);
    const gap=(width-base*total)/(cols+1);
    let x=left+gap;
    for(const p of members){
      const size=base*weight(p);
      p.tx=x+size/2;p.ty=top+(row+1)*rowH-35;
      p.tk=size/1150;
      x+=size+gap;
    }
  }
}
function cancel(){
  if(drag?.pet)drag.pet.rig.release();
  drag=null;
}
function resize(){
  cancel();
  screenCanvas.width=innerWidth;screenCanvas.height=innerHeight;
  layout(0);
  for(const p of pets){p.x=p.tx;p.y=p.ty;p.k=p.tk;p.lift=p.v=0}
}
window.addEventListener('resize',resize);
window.addEventListener('blur',cancel);
resize();
const pose=p=>({x:p.x,y:p.y-550*p.k,w:p.k*900,h:p.k*1100});
window.getPetPose=()=>({pets:pets.map(pose),activePetIndex:window.activePetIndex});
screenCanvas.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  const x=e.clientX,y=e.clientY;
  const pet=PET_FRONT_FIRST.map(i=>pets[i]).find(p=>{
    const b=pose(p);
    return Math.abs(b.x-x)<=b.w/2&&Math.abs(b.y-y)<=b.h/2;
  });
  drag={pet,x,y,startX:x,startY:y,id:e.pointerId};
  screenCanvas.setPointerCapture(e.pointerId);
  if(pet){drag.dx=pet.x-x;drag.dy=pet.y-y}
};
screenCanvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const d=drag,p=d.pet;
  d.x=e.clientX;d.y=e.clientY;
  if(!d.moving&&Math.hypot(d.x-d.startX,d.y-d.startY)>7){
    d.moving=true;
    if(!p)return;
    window.activePetIndex=p.id;bringPetToFront(p.id);
    p.rig.grab(425-d.dx/p.k,1134-d.dy/p.k);
    p.lift=p.v=0;
  }
};
screenCanvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  const {pet:p,moving}=drag;
  if(!moving)select(p&&focused!==p.id?p.id:-1);
  else if(p){
    const distance=q=>Math.hypot(q.tx-p.x,q.ty-p.y);
    const other=pets.reduce((a,b)=>distance(a)<distance(b)?a:b);
    [p.slot,other.slot]=[other.slot,p.slot];
    PetStats.play(p.id);select(focused<0?-1:p.id);
  }
  cancel();
};
screenCanvas.onlostpointercapture=screenCanvas.onpointercancel=cancel;

function frame(t){
  const dt=clamp((t-last)/1000,0,.05),ease=1-Math.exp(-14*dt);
  last=t;layout(dt);
  meadow(screenCanvas.width,screenCanvas.height);
  for(const p of pets){
    const held=drag?.moving&&drag.pet===p;
    p.k+=(p.tk-p.k)*ease;
    if(held){
      p.x=clamp(drag.x+drag.dx,460*p.k,innerWidth-460*p.k);
      p.y=clamp(drag.y+drag.dy,1100*p.k,innerHeight);
    }else{
      p.v+=dt*1350;p.lift+=p.v*dt;
      if(p.lift>=0){p.lift=0;p.v=0}
      p.x+=(p.tx-p.x)*ease;p.y+=(p.ty+p.lift-p.y)*ease;
    }
    p.rig.setMode(!!held,p.lift<0);
    p.rig.setFloor(held?Infinity:1134);
    p.rig.tick(dt);
    oval(p.x,p.ty,390*p.k,59*p.k,'#427a503b');
    p.label.style.left=p.x+'px';p.label.style.top=(p.ty+2)+'px';
  }
  for(const i of PET_DRAW_ORDER) animal(pets[i],t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
