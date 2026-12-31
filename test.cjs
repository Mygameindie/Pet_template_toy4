// Run with Node. Minimal DOM shim for deterministic room and input tests.
const vm=require('node:vm'), fs=require('node:fs'),assert=require('node:assert/strict');
const node=()=>({dataset:{},style:{},firstChild:{},append(){},appendChild(){},setAttribute(){},addEventListener(){},getBoundingClientRect(){return {left:10,top:innerHeight-62,bottom:46}}});
const ids={};
global.window=global;
global.document={getElementById:id=>ids[id]??=node(),createElement:node,body:node(),querySelector:()=>canvas};
global.innerWidth=667;global.innerHeight=375;
global.Audio=class {};
global.setInterval=global.addEventListener=()=>{};
global.requestAnimationFrame=f=>global.draw=f;
let saved;
global.localStorage={setItem:(k,s)=>saved=JSON.parse(s)};
const canvas=document.getElementById('canvas');
canvas.setPointerCapture=()=>{};
const dummy=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
let context=dummy;
canvas.getContext=()=>context;
const run=s=>vm.runInThisContext(s);
for(const f of ['game_config','engine/pet_art','engine/ragdoll_config','engine/ragdoll','engine/pet_stats','art','room'])run(fs.readFileSync(f+'.js','utf8'));
let time=performance.now();
function advance(n=55){while(n--)draw(time+=16)}
function tap(i){
 const {x,y}=getPetPose().pets[i];
 const e={clientX:x,clientY:y,button:0,pointerId:1};
 canvas.onpointerdown(e);canvas.onpointerup(e);advance();
}
for(const [w,h] of [[667,375],[568,320],[320,568],[844,390],[375,667],[1024,768]]){
 global.innerWidth=w;global.innerHeight=h;run('resize();select(-1)');advance();
 const initial=getPetPose().pets;
 assert.equal(new Set(initial.map(p=>p.y)).size,w>=h?1:2);
 for(let i=0;i<4;i++){
  tap(i);
  const list=getPetPose().pets;
  assert.equal(activePetIndex,i);
  assert(list[i].w>initial[i].w);
  for(const p of list){
   assert(p.x-p.w/2>=0&&p.x+p.w/2<=w&&p.y-p.h/2>=46&&p.y+p.h/2<h-62);
   for(const q of list)if(p!==q)assert(Math.abs(p.x-q.x)>=(p.w+q.w)/2||Math.abs(p.y-q.y)>=(p.h+q.h)/2);
  }
  ids.group.onclick();advance();
 }
}
const event=p=>({clientX:p.x,clientY:p.y,button:0,pointerId:1});
const [first,second]=getPetPose().pets;
canvas.onpointerdown(event(first));canvas.onpointermove(event(second));advance(10);
canvas.onpointerup(event(second));advance(100);
assert(getPetPose().pets[0].x>getPetPose().pets[1].x);
tap(3);
for(const action of ['feed','play','sleep','shower','dress'])ids.actions.onclick({target:{dataset:{action}}});
assert.equal(saved.pets[3].hunger,100);assert.equal(saved.pets[0].hunger,80);
assert.deepEqual(saved.outfits,[0,0,0,1]);
ids.toggle.onclick();assert(ids.actions.hidden);
console.log('Six sizes, focus, drag, actions, save and menu passed');
