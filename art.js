// Draw in CSS pixels for the meadow and rig coordinates for each animal.
const ctx = document.querySelector('canvas').getContext('2d');
const ink = '#50343b';
function oval(x,y,w,h,color,edge=0,angle=0){
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,angle,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
  if(edge){ctx.lineWidth=edge;ctx.strokeStyle=ink;ctx.stroke()}
}
function line(x,y,X,Y,color,width){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);
  ctx.lineWidth=width;ctx.lineCap='round';ctx.strokeStyle=color;ctx.stroke();
}
function meadow(w,h){
  const sky=ctx.createLinearGradient(0,0,0,h*.66);
  sky.addColorStop(0,'#7ed8f5');sky.addColorStop(1,'#fffee1');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  const u=Math.min(w,h)/375;
  oval(w*.82,h*.26,40*u,40*u,'#fff8b4');
  for(const [x,y,s] of [[.12,.28,1],[.45,.19,.65],[.91,.34,.8]]){
    for(const [a,b,r] of [[-36,0,22],[0,-10,35],[31,0,23],[0,5,40]]){
      oval(x*w+a*u*s,y*h+b*u*s,r*u*s,r*u*s*.77,'#fffef1');
    }
  }
  for(let i=0;i<6;i++) oval(w*i/5,h*.64,w*.27,h*(.22+.07*Math.cos(i*3)),'#82cba8');
  for(let i=0;i<14;i++){
    const x=w*i/13,y=h*(.5+.04*Math.sin(i*3)),r=u*(19+11*Math.cos(i*8));
    line(x,y,x,y+50*u,'#ac8056',8*u);
    oval(x,y,r,r*1.36,'#50ac80');
    oval(x-r*.16,y-r*.3,r*.84,r,'#77ca80');
  }
  ctx.fillStyle='#b5e489';ctx.fillRect(0,h*.61,w,h);
  oval(w*.5,h*.73,w*.84,h*.18,'#cdf197');
  for(let i=0;i<60;i++){
    const x=(i*.618%1)*w,y=(.62+(i*17%41)/110)*h;
    if(i%4){
      line(x,y,x-3*u,y-4*u,'#88c875',2*u);
      line(x,y,x+4*u,y-5*u,'#88c875',2*u);
    }else{
      for(let a=0;a<6.2;a+=Math.PI*.4) oval(x+Math.cos(a)*5*u,y+Math.sin(a)*5*u,4*u,4*u,i%8?'#fffdf1':'#ffb4bc');
      oval(x,y,3*u,3*u,'#f9ad35');
    }
  }
}
function animal(p,t){
  const {fur,kind,accent,rig}=p, j=rig.p;
  const action=t<p.until?p.action:'';
  const hat=currentOutfits[p.id];
  ctx.save();
  ctx.translate(p.x-425*p.k,p.y-1105*p.k);
  ctx.scale(p.k,p.k);
  if(p.image?.naturalWidth){
    const im=p.image, s=Math.min(920/im.naturalWidth,1105/im.naturalHeight);
    ctx.drawImage(im,425-im.naturalWidth*s/2,1105-im.naturalHeight*s,im.naturalWidth*s,im.naturalHeight*s);
  }else{
    for(const side of ['L','R']){
      for(const [a,b,r] of [['S','H',115],['Hip','F',146]]){
        const A=j[a+side],B=j[b+side],dx=side==='L'?-48:48;
        line(A.x,A.y,B.x+dx,B.y-38,ink,r+40);
        line(A.x,A.y,B.x+dx,B.y-38,fur,r);
      }
    }
    const bx=(j.N.x+j.P.x)/2,by=(j.N.y+j.P.y)/2+35;
    oval(bx,by,224,235,fur,23);
    oval(bx,by+45,141,147,'#fff3d6');
    ctx.save();
    ctx.translate(j.Hd.x,j.Hd.y-83+Math.sin(t/380+p.id)*9);
    ctx.rotate(Math.max(-.5,Math.min(.5,(j.Hd.x-j.N.x)/250)));
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1);
      if(kind==='cat'){
        ctx.beginPath();ctx.moveTo(100,-215);ctx.quadraticCurveTo(370,-540,331,-58);
        ctx.fillStyle=fur;ctx.fill();ctx.lineWidth=24;ctx.strokeStyle=ink;ctx.stroke();
        oval(255,-204,45,91,'#f58d7d',0,.35);
      }else if(kind==='bunny'){
        oval(155,-218,96,220,fur,23,.28);oval(160,-235,48,151,accent,0,.28);
      }else{
        oval(224,-192,121,121,fur,24);
        oval(224,-192,74,74,kind==='bear'?accent:'#fffef2');
      }
      ctx.restore();
    }
    oval(0,0,366,286,fur,24);
    if(kind==='cat'){
      for(let i=-1;i<=1;i++) oval(i*79,-219,22,51-Math.abs(i)*11,accent);
    }
    if(kind==='bear') oval(0,90,124,98,'#ffe2b9');
    for(const d of [-1,1]){
      oval(d*226,95,58,28,'#ff9585');
      const x=d*142;
      if(action==='sleep'||(t+p.id*730)%4200<135){
        line(x-30,24,x+30,24,ink,21);
      }else{
        oval(x,22,32,46,ink);oval(x-8,4,11,13,'white');
      }
      ctx.beginPath();ctx.moveTo(0,75);ctx.quadraticCurveTo(d*32,135,d*69,85);
      ctx.strokeStyle=ink;ctx.lineWidth=16;ctx.stroke();
    }
    if(kind!=='frog') oval(0,61,25,16,ink);
    ctx.restore();
  }
  if(hat){
    for(const d of [-1,1]) oval(j.Hd.x+167+d*71,j.Hd.y-278,88,66,hat===1?'#ff6781':'#769aff',18,d*.25);
    oval(j.Hd.x+167,j.Hd.y-278,47,49,'#ffda63',16);
  }
  ctx.restore();
  if(action){
    ctx.font='bold 23px sans-serif';ctx.textAlign='center';
    ctx.fillText(({feed:'🍎',shower:'🫧',play:'💛',sleep:'💤',dress:'✨'})[action],p.x,Math.max(76,p.y-p.k*1090-7));
  }
}
