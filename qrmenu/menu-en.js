(()=>{
"use strict";
// Image-space rig. Coordinates of the stage never change as food rises.

async function film(d){
 const labels=d.caption.split(" · ");
 const id=d.id,b=id===32,heat=filmSteam[id],grain=heat?dotTexture():null;
 const [photo,parts,pad,room,bun]=await Promise.all([
  load(d.photo),b?load('levitate'):d.textures?standardParts(d):featuredParts(d),
  load('stage'+id),b?load('dining'):null,b?load('bun'):null
 ]);
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const mix=(a,b,t)=>a+(b-a)*t;
 let rig=[];
 // Entry: texture, starting bounds, destination centre and dimensions, rotation.
 if(b){
  const slots=[[8,0,606,282],[8,287,580,179],[8,471,570,183],[8,659,576,139],[8,803,628,148],[8,956,562,199]];
  const starts=[[202,188,448,218],[202,355,422,146],[226,381,400,89],[240,432,411,66],[219,471,415,60],[209,474,461,160]];
  const ends=[[119,58,174,84,-.045],[124,130,165,49,.028],[120,187,172,54,-.025],[125,233,163,36,.036],[120,273,171,38,-.035],[119,326,160,52,.012]];
  rig=slots.map((box,i)=>({pic:parts,box,start:starts[i],end:ends[i]}));
  rig.splice(5,0,{pic:await load('parts18'),box:[256,1360,256,118],start:[220,491,410,40],end:[119,289,148,36,0]});
  rig.forEach((v,i)=>{v.end[1]=[48,113,169,223,256,289,327][i]});
  rig[0].pic=bun;rig[0].box=[0,0,448,218];
 }else{

  if(id===22){const pic=await load('crisp');parts[1]={pic,box:[0,0,pic.width,pic.height]}}
  rig=choreography[id].map(([i,x,y,w,h,ey,ew,eh],j)=>({
   ...parts[i],start:[x*12-w/.65,y*8-h/.65,w/.325,h/.325],
   end:[121+(j%2?4:-3),ey,ew,eh,id===29&&!i?-.94:(j%2?.044:-.039)]
  }));
 }

 return function paint(c,p,t=0){
  const scale=c.canvas.width/390,H=c.canvas.height/scale;
  const u=smooth(p),lift=smooth(p/.19);
  const F=H;
  const width=390;
  const ph=width*2/3,X=0,top=F-ph,unit=width/1200;
  const stackHeight=b?F*.89:F*.79;
  c.save();c.scale(scale,scale);
  c.fillStyle='#160f0c';c.fillRect(0,0,390,H);
  if(b)c.drawImage(room,0,0,room.width,room.height*.80,0,0,390,Math.max(1,F));

  if(!b){
   c.drawImage(lift?pad:photo,X,top,width,ph);
   if(lift&&lift<1){c.globalAlpha=1-lift;c.drawImage(photo,X,top,width,ph);c.globalAlpha=1}
  }else{
   if(lift){c.globalAlpha=lift;c.drawImage(pad,X,top,width,ph)}
   if(lift<1){c.globalAlpha=1-lift;c.drawImage(photo,X,top,width,ph)}
   c.globalAlpha=1;
  }
  if(!lift){c.restore();return}
  if(grain){
   c.save();c.translate(b?150:195,top+ph*.57);
   vapour(c,grain,heat,smooth(t),.84*u);c.restore();
  }
  const poses=rig.map(({start:[x,y,w,h],end},i)=>{
   const [tx,ty,tw,th,r]=end;
   const move=smooth((p-.021*i)/.86),arc=Math.sin(move*Math.PI);

   const targetY=ty*stackHeight/(b?351:id===8?272:281);
   const size=Math.min(1.05,stackHeight/(b?350:273));
   const widthFactor=Math.min(1,size+.19);
   const cx=tx;
   return {x:mix(X+(x+w/2)*unit,cx,move)+arc*(i%2?7:-7),y:mix(top+(y+h/2)*unit,targetY,move)-arc*8,w:mix(w*unit,tw*widthFactor,move),h:mix(h*unit,th*size,move),angle:r*move+arc*(i%2?.052:-.052)}
  });
  const shadow=(x,y,w,h,a)=>{
   c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=a;const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'#1c0c03');g.addColorStop(1,'#1c0c0300');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  };
  shadow(X+width*(b?.36:.49),top+ph*(b?.72:.56),width*.29,ph*.16,lift*(.49-.27*u));
  for(let i=rig.length-1;i>=0;i--){
   const item=rig[i],a=poses[i];
   shadow(a.x+2,a.y+a.h*.48,a.w*.46,a.h*.14,.21*lift);
   c.save();c.globalAlpha=lift;c.translate(a.x,a.y);c.rotate(a.angle);
   c.drawImage(item.pic,...item.box,-a.w/2,-a.h/2,a.w,a.h);
   if(b&&i===0&&p<.55){c.globalAlpha*=1-soft(p/.55);c.drawImage(photo,516,0,22,279,-a.w*.048,-a.h*1.35,a.w*.038,a.h*.985)}
   c.restore()
  }
  if(p>.55){
   const ymin=0,ymax=H;
   c.save();c.globalAlpha=smooth((p-.55)/.30);
   c.translate(330,(ymin+ymax)*.5);
   c.scale(155,H*1.05);
   const shade=c.createRadialGradient(0,0,0,0,0,1.12);
   shade.addColorStop(0,'#1c0c03c9');shade.addColorStop(.52,'#1c0c03bc');shade.addColorStop(1,'#1c0c0300');
   c.fillStyle=shade;c.fillRect(-1.16,-1.16,2.32,2.32);
   c.restore()
  }
  for(const [i,a] of poses.entries()){
   const label=b&&i===2?"Marbled beef":labels[d.rig[i]];
   if(!label)continue;
   const v=smooth((p-.55-.019*i)/.31);if(!v)continue;
   c.save();c.globalAlpha=v;c.translate(0,Math.max(20,a.y));
   c.lineWidth=.85;c.strokeStyle='#e2bc82';c.fillStyle='#f9d29b';
   c.beginPath();c.arc(222,0,2,0,Math.PI*2);c.fill();
   c.beginPath();c.moveTo(222,0);c.lineTo(241,0);c.stroke();
   c.font='500 14px Arial,sans-serif';c.textBaseline='middle';
   const lines=[''];
   for(const word of label.split(' ')){
    const k=lines.length-1,next=(lines[k]+' '+word).trim();
    if(lines[k]&&c.measureText(next).width>128)lines.push(word);else lines[k]=next;
   }
   c.fillStyle='#fff3db';c.shadowColor='#160b04';c.shadowBlur=6*scale;
   lines.forEach((v,j)=>c.fillText(v,249,(j-(lines.length-1)*.5)*16,128));c.restore()
  }
  const remaining=labels.filter((_,index)=>!d.rig.includes(index));
  if(remaining.length&&p>.55){
   const v=soft((p-.55)/.4);
   if(b){
    c.save();c.globalAlpha=v;c.fillStyle='#fff3db';c.font='500 14px Arial,sans-serif';
    c.textAlign='center';c.shadowColor='#210f08';c.shadowBlur=6*scale;c.fillText(remaining[0],298,248,148);c.restore()
   }else labelBar(c,remaining.join(' · '),H-29,v)
  }
  c.restore()
 }
}

const isLive=d=>!!scenes[d.id];
const soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const buffer=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
// Lift only the specified ingredients. Each entry describes source centre and
// size and the resting position of the floating layer in a 390-unit viewport.
const choreography={
 9:[[0,55,39,91,75,77,145,98],[1,23,60,78,79,179,128,100]],
 17:[[0,47,43,78,42,31,86,42],[1,32,46,99,44,80,164,45],[2,45,64,83,36,123,88,40],[3,63,51,69,62,178,78,62],[4,47,50,166,88,245,143,60]],
 18:[[0,49,40,94,46,31,89,42],[1,48,68,135,60,86,129,60],[2,71,48,47,42,142,88,36],[3,37,24,94,72,194,81,56],[4,50,47,157,86,253,140,51]],
 19:[[0,47,43,142,82,57,155,89],[1,41,51,89,41,136,111,53],[2,50,59,162,69,216,141,81]],
 20:[[0,46,35,110,85,56,110,76],[1,47,46,127,61,126,125,52],[2,56,51,95,50,191,111,59]],
 22:[[0,49,43,107,48,53,95,66],[1,50,48,135,87,139,145,72],[2,50,53,116,63,231,162,70]],
 29:[[0,47,51,101,105,61,121,123],[1,39,51,40,49,133,61,49],[2,56,40,46,54,195,76,58]],
 30:[[0,50,48,32,27,70,60,43],[1,49,51,82,69,153,120,87]],
 52:[[0,50,43,167,51,60,173,46],[1,47,46,139,35,135,153,37],[2,54,46,126,44,205,134,39]],
 75:[[0,63,39,104,51,32,99,46],[1,63,40,75,57,90,93,65],[2,41,56,97,96,162,102,73],[3,48,54,147,86,241,142,70]]
};

// Anchors for steam and light on a still photo.
const scenes={
 12:[.49,.42,64,.11],14:[.48,.41,83,.12],15:[.49,.49,78,.10],
 31:[.43,.44,63,.15],56:[.53,.39,82,.12],
 25:[.36,.34,94,.08],26:[.34,.33,92,.10],27:[.42,.47,89,.09],
 33:[.50,.50,64,.06],34:[.48,.57,68,.19],35:[.47,.40,74,.11],
 37:[.57,.48,66,.19],39:[.46,.46,72,.12],40:[.54,.42,104,.19],
 41:[.46,.46,69,.09],48:[.46,.45,91,.15],49:[.49,.50,75,.11],
 64:[.43,.47,0,.06],65:[.45,.53,0,.08],66:[.55,.53,0,.09],76:[.52,.46,0,.08]
};
const filmSteam={29:73,30:68,32:76,52:66};
const pours={
 64:[0,269,125,255,214,178,248,32],
 65:[1,262,174,265,275,211,305,28],
 66:[2,317,195,338,267,233,299,24],
 76:[3,296,123,337,205,158,253,32]
};
function glaze(id,atlas){
 const [k,x,y,foot,land,neck,finish,r]=pours[id];
 const width=150,height=finish-y+18,left=Math.floor(foot-width/2);
 const a=buffer(width,height),g=a.getContext('2d'),w=atlas.width/2,h=atlas.height/2;
 g.drawImage(atlas,k%2*w,Math.floor(k/2)*h,w,h,-left,-y,600,400);
 const frame=g.getImageData(0,0,width,height),pixels=frame.data;
 // A flow front reaches each point at a different time. The stream leads
 // the pool, which spreads radially after contact with the plate.
 const arrival=new Float32Array(width*height),alpha=new Uint8ClampedArray(width*height);
 for(let i=0;i<arrival.length;i++){
  const px=i%width+left,py=Math.floor(i/width)+y;
  const depth=soft((py-y)/(neck-y)),spreading=soft((py-land+9)/17);
  const mid=x+(foot-x)*depth;
  const radius=r*(.86+.25*depth+.47*spreading);
  const radial=Math.abs(px-mid)/radius;
  const tip=(py-y)/(finish-y);
  arrival[i]=.79*tip+radial*radial*(.08+.12*spreading);
  alpha[i]=255*soft((py-y)/13)*soft((1.35-radial)/.48)*soft((finish+9-py)/11);
 }
 return (c,p,t)=>{
  if(p<=0)return;
  const front=t>.6?1:soft(p),fade=t>.6?soft(p):1;
  for(let i=0;i<arrival.length;i++)pixels[i*4+3]=alpha[i]*soft((front-arrival[i])/.085);
  g.putImageData(frame,0,0);
  c.save();c.globalAlpha=fade;c.scale(.65,.65);c.drawImage(a,left,y);c.restore();
 };
}
function dotTexture(){
 const a=buffer(64,64),c=a.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'#fff9ee');g.addColorStop(.52,'#fff7e954');g.addColorStop(1,'#fff6dd00');
 c.fillStyle=g;c.fillRect(0,0,64,64);return a;
}
function vapour(c,grain,height,time,amount){
 c.save();c.globalCompositeOperation='screen';
 for(let i=0;i<7;i++){
  const phase=time*4.8+i*2.7;
  for(let j=0;j<39;j++){
   const h=j/39,drift=h*(Math.sin(h*6-phase)*11+Math.sin(phase*.55-h*11)*6);
   const x=(i-3)*15+drift+Math.sin(phase*.4)*3,y=-h*height*(.84+.16*Math.cos(i));
   const width=12+h*28+Math.sin(phase-h*4)*4;
   c.globalAlpha=amount*.087*Math.sin(Math.PI*h)*(.64+.36*Math.sin(phase-8*h));
   c.drawImage(grain,x-width*.55,y-width*.62,width,width*1.4)
  }
 }
 c.restore()
}
function glint(c,time,alpha){
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;
 c.translate((time-.5)*208,0);c.rotate(.35);c.scale(1,2.1);
 const g=c.createRadialGradient(0,0,0,0,0,43);
 g.addColorStop(0,'#ffdea5');g.addColorStop(1,'#ffdeb000');c.fillStyle=g;c.fillRect(-43,-43,86,86);c.restore()
}
function labelBar(c,text,y,opacity){
 c.save();c.globalAlpha=opacity;c.fillStyle='#fff9ed';c.textAlign='center';c.textBaseline='middle';
 c.font='500 15px Arial,sans-serif';
 const lines=[''];
 for(const word of text.split(' ')){
  const i=lines.length-1,trial=(lines[i]+' '+word).trim();
  if(c.measureText(trial).width>350)lines.push(word);else lines[i]=trial
 }
 const top=y-44-(lines.length-1)*10;
 const shade=c.createLinearGradient(0,top,0,260);
 shade.addColorStop(0,'rgba(24,14,6,0)');shade.addColorStop(.63,'rgba(24,14,6,.72)');shade.addColorStop(1,'rgba(24,14,6,.87)');
 c.fillStyle=shade;c.fillRect(0,top,390,260-top);c.fillStyle='#fffaf1';
 lines.forEach((v,i)=>c.fillText(v,195,y+20*(i-(lines.length-1)/2),352));
 c.restore();
}
async function living(d){
 const [photo,atlas]=await Promise.all([load(d.photo),pours[d.id]?load('sweets'):null]);
 const [fx,fy,heat,light]=scenes[d.id];
 const flow=atlas&&glaze(d.id,atlas),grain=heat?dotTexture():null;
 const note=d.caption;
 return function paint(c,p,t=p*.4){
  const u=soft(p),time=soft(t);
  const s=c.canvas.width/390,H=c.canvas.height/s;
  // Use the same fixed crop as the corresponding CSS fallback.
  const fit=Math.min(390/photo.width,H/photo.height);
  const w=photo.width*fit,h=photo.height*fit;
  const x=(390-w)*.5,y=(H-h)*.5;
  c.save();c.scale(s,s);c.fillStyle='#160f0c';c.fillRect(0,0,390,H);
  c.save();c.translate(x,y);c.scale(w/390,h/260);
  c.drawImage(photo,0,0,390,260);
  if(flow)flow(c,p,t);
  c.translate(fx*390,fy*260);
  if(d.id===26){
   c.save();c.beginPath();c.ellipse(0,0,60,35,0,0,7);c.clip();
   for(let j=-33;j<=31;j+=2){
    const x=fx*390-60,dy=.6*Math.sin(j*.37+time*15)*u;
    c.drawImage(photo,x*photo.width/390,(fy*260+j+dy)*photo.height/260,120*photo.width/390,2*photo.height/260,-60,j,120,2.1)
   }
   c.restore()
  }
  if(grain&&p>0)vapour(c,grain,heat,time,u*(d.id===40?1.12:.96));
  if(p>0)glint(c,time,u*light);
  c.restore();
  if(p>0){
   const v=soft((p-.25)/.67);
   labelBar(c,note,H-29,v);
  }
  c.restore();
 };
}
// Locations follow the actual seven compartments on the original serving tray.
async function tasting(d){
 const img=await load(d.photo);
 const points=d.id===9?[[58,44],[26,68],[68,47],[77,28],[74,26]]:[[31,65],[48,44],[29,36],[47,23],[74,26],[56,70],[71,51]];
 return function paint(c,p,t=p*.4){
  const s=c.canvas.width/390,H=c.canvas.height/s,top=(H-260)/2;
  c.save();c.scale(s,s);c.fillStyle='#160f0c';c.fillRect(0,0,390,H);c.drawImage(img,0,top,390,260);
  if(p>0){
   const k=Math.min(points.length-1,Math.floor(Math.max(0,t-.08)*points.length/.84)),[x,y]=points[k],cx=x*3.9,cy=top+y*2.6;
   const shade=c.createRadialGradient(cx,cy,32,cx,cy,88);
   shade.addColorStop(0,'#12060000');shade.addColorStop(1,'#110500af');
   c.globalAlpha=soft(p*3);c.fillStyle=shade;c.fillRect(0,top,390,260);
   c.strokeStyle='#ffdc9d';c.lineWidth=1.3;c.beginPath();c.arc(cx,cy,39,0,7);c.stroke();
   labelBar(c,(k+1)+' / '+points.length+'   ·   '+d.caption.split(' · ')[k],H-26,soft(p*3))
  }
  c.restore()
 }
}

const {food:menu,names,crops}={"food":[{"id":0,"name":"Artichokes in Oil","mass":"30 g","cost":390,"note":"","by":0,"g":1,"part":"","printed":"Artichokes in Oil","order":6,"ru":""},{"id":1,"name":"Sun-Dried Tomatoes","mass":"30 g","cost":270,"note":"","by":0,"g":1,"part":"","printed":"Sun-Dried Tomatoes","order":7,"ru":""},{"id":2,"name":"Prosciutto","mass":"30 g","cost":410,"note":"","by":0,"g":1,"part":"","printed":"Prosciutto","order":8,"ru":""},{"id":3,"name":"Dry-Cured Duck Breast","mass":"30 g","cost":360,"note":"","by":0,"g":1,"part":"","printed":"Dry-Cured Duck Breast","order":9,"ru":""},{"id":4,"name":"Chorizo","mass":"30 g","cost":310,"note":"","by":0,"g":1,"part":"","printed":"Chorizo","order":10,"ru":""},{"id":5,"name":"Parmesan","mass":"30 g","cost":430,"note":"","by":0,"g":1,"part":"","printed":"Parmesan","order":11,"ru":""},{"id":6,"name":"Giant Green or Black Olives","mass":"60 g","cost":380,"note":"","by":0,"g":1,"part":"","printed":"Giant Green or Black Olives","order":12,"ru":""},{"id":7,"name":"Salmon Tartare","mass":"240 g","cost":1490,"note":"","by":0,"g":2,"part":"","printed":"Salmon Tartare","order":13,"photo":"serving7","caption":"Salmon tartare","ru":""},{"id":8,"name":"Caprese","mass":"280 g","cost":1270,"note":"Tomatoes, Mozzarella, Pesto, Balsamic","by":0,"g":2,"part":"","photo":"p8","printed":"Caprese","order":14,"caption":"Tomatoes · Mozzarella · Pesto · Balsamic","ru":""},{"id":9,"name":"Antipasti","mass":"195 g","cost":1490,"note":"Prosciutto, Chorizo, Parmesan, Sun-dried tomatoes, Olives","by":0,"g":2,"part":"","photo":"p9","printed":"Antipasti","order":15,"caption":"Prosciutto · Chorizo · Parmesan · Sun-dried tomatoes · Olives","rig":[0,1],"textures":[36,37,38,39,40],"ru":""},{"id":10,"name":"Tuna Tower with King Crab and Unagi Sauce","mass":"150 g","cost":1790,"note":"","by":0,"g":2,"part":"","printed":"Tuna Tower with King Crab and Unagi Sauce","order":16,"photo":"serving10","caption":"Tuna · King crab · Unagi sauce","ru":""},{"id":11,"name":"Traditional Vodka Pairing Platter","mass":"650 g","cost":2490,"note":"Herring, Pickles, Cured pork fat, Potatoes, Cherry tomatoes, Cured salmon, Tongue","by":0,"g":2,"part":"","photo":"p11","printed":"Traditional Vodka Pairing Platter","order":17,"caption":"Herring · Pickles · Cured pork fat · Potatoes · Cherry tomatoes · Cured salmon · Tongue","ru":""},{"id":12,"name":"Baked Halloumi with Truffle Honey","mass":"240 g","cost":1190,"note":"","by":0,"g":4,"part":"","printed":"Baked Halloumi with Truffle Honey","order":27,"photo":"serving12","caption":"Baked halloumi · Truffle honey","ru":""},{"id":13,"name":"Grilled Avocado","mass":"225 g","cost":1370,"note":"Tiger prawns, Spicy sauce","by":0,"g":4,"part":"","printed":"Grilled Avocado","order":28,"photo":"serving13","caption":"Grilled avocado · Tiger prawns · Spicy sauce","ru":""},{"id":14,"name":"Prawn and Wild Mushroom Julienne","mass":"180 g","cost":1290,"note":"Prawns, Wild mushrooms, Courgette","by":0,"g":4,"part":"","printed":"Prawn and Wild Mushroom Julienne","order":29,"photo":"serving14","caption":"Prawns · Wild mushrooms · Courgette","ru":""},{"id":15,"name":"Pil Pil Prawns","mass":"240 g","cost":1390,"note":"Prawns, Ciabatta, Lemon, Thai green sauce","by":0,"g":4,"part":"","photo":"p15","printed":"Pil Pil Prawns","order":30,"caption":"Prawns · Ciabatta · Lemon · Thai green sauce","ru":""},{"id":16,"name":"Squid and Broccoli Salad","mass":"200 g","cost":1090,"note":"Squid, Broccoli, Bell pepper, Courgette","by":0,"g":3,"part":"","printed":"Squid and Broccoli Salad","order":18,"photo":"serving16","caption":"Squid · Broccoli · Bell pepper · Courgette","ru":""},{"id":17,"name":"Tiger Prawn Caesar Salad","mass":"200 g","cost":1290,"note":"Parmesan, Tiger prawns, Tomatoes, Toast, Romaine","by":0,"g":3,"part":"","photo":"p17","printed":"Tiger Prawn Caesar Salad","order":19,"caption":"Parmesan · Tiger prawns · Tomatoes · Toast · Romaine","rig":[0,1,2,3,4],"textures":[8,72,10,9,7],"ru":""},{"id":18,"name":"Chicken Breast Caesar Salad","mass":"230 g","cost":950,"note":"Parmesan, Chicken breast, Tomatoes, Toast, Romaine","by":0,"g":3,"part":"","photo":"p18","printed":"Chicken Breast Caesar Salad","order":20,"caption":"Parmesan · Chicken breast · Tomatoes · Toast · Romaine","rig":[0,1,2,3,4],"textures":[8,60,10,9,7],"ru":""},{"id":19,"name":"Roast Beef and Baked Potato Salad","mass":"200 g","cost":1390,"note":"Roast beef, Baked potatoes, Roasted pepper, Baby greens, Cherry tomatoes, Walnuts, Honey mustard dressing","by":0,"g":3,"part":"","photo":"p19","printed":"Roast Beef and Baked Potato Salad","order":21,"caption":"Roast beef · Baked potatoes · Roasted pepper · Baby greens · Cherry tomatoes · Walnuts · Honey mustard dressing","rig":[0,4,1],"textures":[24,10,27],"ru":""},{"id":20,"name":"Seasonal Vegetable Salad with Rocket and Crimean Onion","mass":"260 g","cost":890,"note":"Rocket, Crimean onion, Tomatoes, Cucumbers, Radishes, Herbs","by":0,"g":3,"part":"","photo":"p20","printed":"Seasonal Vegetable Salad with Rocket and Crimean Onion","order":22,"caption":"Rocket · Crimean onion · Tomatoes · Cucumbers · Radishes · Herbs","rig":[0,1,2],"textures":[70,4,3,0],"ru":""},{"id":21,"name":"Large Vegetable Salad","mass":"600 g","cost":2100,"note":"","by":0,"g":3,"part":"","printed":"Large Vegetable Salad","order":23,"ru":""},{"id":22,"name":"Crispy Aubergine with Uzbek Tomatoes and Cream Cheese","mass":"280 g","cost":970,"note":"","by":0,"g":3,"part":"","photo":"p22","printed":"Crispy Aubergine with Uzbek Tomatoes and Cream Cheese","order":24,"caption":"Cream cheese · Crispy aubergine · Uzbek tomatoes","rig":[0,1,2],"textures":[68,67,0],"ru":""},{"id":23,"name":"Shopska Salad","mass":"170 g","cost":890,"note":"Roasted pepper, Cucumber, Tomato, Cider vinegar, Sharena sol, Chanakh cheese","by":0,"g":3,"part":"","photo":"p23","printed":"Shopska Salad","order":25,"caption":"Roasted pepper · Cucumber · Tomato · Cider vinegar · Sharena sol · Chanakh cheese","ru":""},{"id":24,"name":"Mesclun Salad with Chicken Liver and Porcini","mass":"175 g","cost":1080,"note":"Chicken liver, Porcini, Mixed greens, Green apple, Nuts, Honey mustard dressing","by":0,"g":3,"part":"","printed":"Mesclun Salad with Chicken Liver and Porcini","order":26,"photo":"serving24","caption":"Chicken liver · Porcini · Mixed greens · Green apple · Nuts · Honey mustard dressing","ru":""},{"id":25,"name":"Veal Borscht","mass":"470 g","cost":790,"note":"Farm sour cream, Cured pork fat","by":0,"g":6,"part":"","photo":"p25","printed":"Veal Borscht","order":36,"caption":"Veal · Farm sour cream · Cured pork fat","ru":""},{"id":26,"name":"Pomestie Fish Soup","mass":"400 g","cost":1340,"note":"Cod, Pike-perch, Trout, Rasstegai pie","by":0,"g":6,"part":"","photo":"p26","printed":"Pomestie Fish Soup","order":37,"caption":"Cod · Pike-perch · Trout · Rasstegai pie","ru":""},{"id":27,"name":"Tom Yum","mass":"500 g","cost":1280,"note":"Tiger prawns, Squid, Shiitake mushrooms","by":0,"g":6,"part":"","photo":"p27","printed":"Tom Yum","order":38,"noDiscount":true,"caption":"Tiger prawns · Squid · Shiitake mushrooms","ru":""},{"id":28,"name":"Wild Sea Bass","mass":"240 g","cost":1890,"note":"Cauliflower purée, Avocado, Orange oil","by":0,"g":9,"part":"","printed":"Wild Sea Bass","order":54,"noDiscount":true,"photo":"serving28","caption":"Wild sea bass · Cauliflower purée · Avocado · Orange oil","ru":""},{"id":29,"name":"Grilled Salmon","mass":"315 g","cost":2300,"note":"Cucumber, Oyster mushrooms, Pumpkin purée, Unagi sauce","by":0,"g":9,"part":"","photo":"j17","printed":"Grilled Salmon","order":55,"noDiscount":true,"caption":"Grilled salmon · Cucumber · Oyster mushrooms · Pumpkin purée · Unagi sauce","rig":[0,1,2],"ru":""},{"id":30,"name":"Three-Fish Cake","mass":"190 g","cost":1270,"note":"Halibut roe, Pike, cod, pike-perch, Wilted spinach","by":0,"g":9,"part":"","photo":"p30","printed":"Three-Fish Cake","order":56,"caption":"Halibut roe · Pike, cod, pike-perch · Wilted spinach","rig":[0,1],"textures":[66,65,32],"ru":""},{"id":31,"name":"Commander Squid","mass":"100 g","cost":790,"note":"Tomato concassé","by":0,"g":9,"part":"","printed":"Commander Squid","order":63,"photo":"serving31","caption":"Commander squid · Tomato concassé","ru":""},{"id":32,"name":"Signature Burger","mass":"460 g","cost":1390,"note":"Brioche, Cheddar, Marbled beef patty, Tomatoes, Iceberg lettuce, Relish, French fries","by":0,"g":9,"part":"","printed":"Signature Burger","photo":"p32","order":58,"caption":"Brioche · Cheddar · Marbled beef patty · Tomatoes · Iceberg lettuce · Relish · Brioche · French fries","rig":[0,1,2,3,4,5,6],"ru":""},{"id":33,"name":"Marbled Beef Stroganoff","mass":"350 g","cost":1390,"note":"Mashed potatoes, Crispy onions","by":0,"g":9,"part":"","photo":"p33","printed":"Marbled Beef Stroganoff","order":60,"caption":"Beef Stroganoff · Mashed potatoes · Crispy onions","ru":""},{"id":34,"name":"Veal Cheeks","mass":"370 g","cost":1340,"note":"Mashed potatoes, Demi-glace","by":0,"g":9,"part":"","photo":"p34","printed":"Veal Cheeks","order":61,"caption":"Veal cheeks · Mashed potatoes · Demi-glace","ru":""},{"id":35,"name":"Prime Beef Fillet Pepper Steak","mass":"290 g","cost":3900,"note":"Wilted spinach, Pepper sauce","by":0,"g":9,"part":"","photo":"p35","printed":"Prime Beef Fillet Pepper Steak","order":62,"noDiscount":true,"caption":"Prime beef fillet · Wilted spinach · Pepper sauce","ru":""},{"id":36,"name":"Chicken Patties","mass":"300 g","cost":890,"note":"Mashed potatoes, Garlic sauce","by":0,"g":9,"part":"","printed":"Chicken Patties","order":57,"photo":"serving36","caption":"Chicken patties · Mashed potatoes · Garlic sauce","ru":""},{"id":37,"name":"Farm Chicken Tabaka","mass":"330 g","cost":1490,"note":"","by":0,"g":9,"part":"","photo":"p37","printed":"Farm Chicken Tabaka","order":59,"noDiscount":true,"caption":"Farm chicken Tabaka","ru":""},{"id":38,"name":"Hand-Chopped Chicken Patty","mass":"300 g","cost":990,"note":"Mashed potatoes, cherry tomatoes","by":0,"g":9,"part":"","printed":"Hand-Chopped Chicken Patty","order":64,"ru":""},{"id":39,"name":"Filet Mignon","mass":"250 g","cost":5225,"note":"Prime marbled beef fillet","by":2090,"g":8,"part":"Steaks","printed":"Filet Mignon","photo":"p39","order":46,"noDiscount":true,"caption":"Filet mignon · Prime marbled beef fillet","ru":""},{"id":40,"name":"Ribeye Steak","mass":"300 g","cost":5970,"note":"Prime marbled beef","by":1990,"g":8,"part":"Steaks","printed":"Ribeye Steak","photo":"p40","order":47,"noDiscount":true,"caption":"Ribeye steak · Prime marbled beef","ru":""},{"id":41,"name":"Rack of Lamb","mass":"330 g","cost":2790,"note":"","by":0,"g":8,"part":"Steaks","photo":"p41","printed":"Rack of Lamb","order":48,"noDiscount":true,"caption":"Rack of lamb","ru":""},{"id":42,"name":"Chicken","mass":"150/100/50 g","cost":890,"note":"","by":0,"g":8,"part":"Shashlik","printed":"Chicken","order":49,"ru":""},{"id":43,"name":"Pork","mass":"150/100/50 g","cost":890,"note":"","by":0,"g":8,"part":"Shashlik","printed":"Pork","order":50,"ru":""},{"id":44,"name":"Lamb","mass":"150/100/50 g","cost":1390,"note":"","by":0,"g":8,"part":"Shashlik","printed":"Lamb","order":51,"ru":""},{"id":45,"name":"Chicken","mass":"150/100/50 g","cost":820,"note":"","by":0,"g":8,"part":"Lula Kebab","printed":"Chicken","order":52,"ru":""},{"id":46,"name":"Lamb","mass":"150/100/50 g","cost":1270,"note":"","by":0,"g":8,"part":"Lula Kebab","printed":"Lamb","order":53,"ru":""},{"id":47,"name":"Spaghetti all’Arrabbiata","mass":"280 g","cost":990,"note":"Stracciatella, black olive crumble","by":0,"g":5,"part":"","printed":"Spaghetti all’Arrabbiata","order":31,"ru":""},{"id":48,"name":"Black Spaghetti with Seafood","mass":"380 g","cost":1690,"note":"Squid, Prawns, Mussels, Creamy bisque sauce","by":0,"g":5,"part":"","photo":"p48","printed":"Black Spaghetti with Seafood","order":32,"caption":"Squid · Prawns · Mussels · Creamy bisque sauce","ru":""},{"id":49,"name":"Pasta al Salmone","mass":"275 g","cost":1490,"note":"Fettuccine, Salmon, Creamy tomato sauce","by":0,"g":5,"part":"","photo":"p49","printed":"Pasta al Salmone","order":33,"caption":"Fettuccine · Salmon · Creamy tomato sauce","ru":""},{"id":50,"name":"Spaghetti Carbonara","mass":"250 g","cost":990,"note":"","by":0,"g":5,"part":"","printed":"Spaghetti Carbonara","order":34,"ru":""},{"id":51,"name":"Spaghetti Aglio e Olio","mass":"300 g","cost":790,"note":"","by":0,"g":5,"part":"","printed":"Spaghetti Aglio e Olio","order":35,"ru":""},{"id":52,"name":"Seafood Pizza","mass":"400 g","cost":1740,"note":"Prawns, Salmon, Squid, Stracciatella, Courgette","by":0,"g":7,"part":"","photo":"j14","printed":"Seafood Pizza","order":43,"caption":"Prawns · Salmon · Squid · Stracciatella · Courgette","rig":[0,1,2],"ru":""},{"id":53,"name":"Margherita Pizza","mass":"400 g","cost":990,"note":"","by":0,"g":7,"part":"","printed":"Margherita Pizza","order":39,"ru":""},{"id":54,"name":"Pepperoni Pizza","mass":"400 g","cost":1080,"note":"","by":0,"g":7,"part":"","printed":"Pepperoni Pizza","order":40,"ru":""},{"id":55,"name":"Four Cheese Pizza","mass":"400 g","cost":1390,"note":"","by":0,"g":7,"part":"","printed":"Four Cheese Pizza","order":41,"ru":""},{"id":56,"name":"Prosciutto e Funghi Pizza","mass":"400 g","cost":1490,"note":"Rocket, Parma ham, Mushrooms, Mozzarella, Tomato sauce","by":0,"g":7,"part":"","printed":"Prosciutto e Funghi Pizza","order":42,"photo":"serving56","caption":"Rocket · Parma ham · Mushrooms · Mozzarella · Tomato sauce · Pizza base","ru":""},{"id":57,"name":"Focaccia","mass":"120 g","cost":590,"note":"Choice of Parmesan, pesto or Uzbek tomatoes","by":0,"g":7,"part":"","printed":"Focaccia","order":44,"ru":""},{"id":58,"name":"Bread Basket","mass":"200 g","cost":550,"note":"","by":0,"g":7,"part":"","printed":"Bread Basket","order":45,"ru":""},{"id":59,"name":"Pan-Fried Potatoes with Oyster Mushrooms","mass":"200 g","cost":690,"note":"","by":0,"g":10,"part":"","printed":"Pan-Fried Potatoes with Oyster Mushrooms","order":65,"ru":""},{"id":60,"name":"Grilled Vegetables","mass":"165 g","cost":590,"note":"","by":0,"g":10,"part":"","printed":"Grilled Vegetables","order":66,"ru":""},{"id":61,"name":"Sweet Potato Fries with Parmesan","mass":"150 g","cost":590,"note":"","by":0,"g":10,"part":"","printed":"Sweet Potato Fries with Parmesan","order":67,"ru":""},{"id":62,"name":"Baby Potatoes","mass":"170 g","cost":450,"note":"","by":0,"g":10,"part":"","printed":"Baby Potatoes","order":68,"ru":""},{"id":63,"name":"French Fries with Ketchup","mass":"100/50 g","cost":540,"note":"","by":0,"g":10,"part":"","printed":"French Fries with Ketchup","order":69,"ru":""},{"id":64,"name":"Chocolate Fondant","mass":"230 g","cost":850,"note":"Cherry compote, Vanilla ice cream","by":0,"g":11,"part":"","photo":"p64","printed":"Chocolate Fondant","order":70,"caption":"Chocolate fondant · Cherry compote · Vanilla ice cream","ru":""},{"id":65,"name":"Homemade Apple Pie","mass":"200 g","cost":850,"note":"Pineapple caramel, Vanilla ice cream","by":0,"g":11,"part":"","photo":"p65","printed":"Homemade Apple Pie","order":71,"caption":"Apple pie · Pineapple caramel · Vanilla ice cream","ru":""},{"id":66,"name":"Crêpes","mass":"200 g","cost":750,"note":"Mascarpone cream, Strawberry sauce","by":0,"g":11,"part":"","photo":"p66","printed":"Crêpes","order":72,"caption":"Crêpes · Mascarpone cream · Strawberry sauce","ru":""},{"id":67,"name":"Panna Cotta","mass":"165 g","cost":690,"note":"Mango sauce, strawberries","by":0,"g":11,"part":"","printed":"Panna Cotta","order":73,"ru":""},{"id":68,"name":"Honey Cake","mass":"150 g","cost":690,"note":"","by":0,"g":11,"part":"","printed":"Honey Cake","order":74,"ru":""},{"id":69,"name":"Poppy Seed Cake","mass":"150 g","cost":590,"note":"","by":0,"g":11,"part":"","printed":"Poppy Seed Cake","order":75,"ru":""},{"id":70,"name":"Napoleon Cake","mass":"250 g","cost":730,"note":"","by":0,"g":11,"part":"","printed":"Napoleon Cake","order":76,"ru":""},{"id":71,"name":"Ice Cream and Sorbet Selection","mass":"50 g","cost":350,"note":"","by":0,"g":11,"part":"","printed":"Ice Cream and Sorbet Selection","order":77,"ru":""},{"id":72,"name":"Shakshuka with Ciabatta","mass":"320 g","cost":870,"note":"","by":0,"g":0,"part":"","printed":"Shakshuka with Ciabatta","order":0,"ru":""},{"id":73,"name":"Two Fried Eggs","mass":"150 g","cost":450,"note":"","by":0,"g":0,"part":"","printed":"Two Fried Eggs","order":1,"ru":""},{"id":74,"name":"Omelette","mass":"150 g","cost":430,"note":"","by":0,"g":0,"part":"","printed":"Omelette","order":2,"ru":""},{"id":75,"name":"Brioche","mass":"240 g","cost":870,"note":"Hollandaise, Poached egg, Avocado","by":0,"g":0,"part":"","photo":"p75","printed":"Brioche","order":4,"caption":"Hollandaise · Poached egg · Avocado · Brioche","rig":[0,1,2,3],"textures":[64,62,63,61],"ru":""},{"id":76,"name":"Syrniki Cheese Pancakes","mass":"200 g","cost":690,"note":"Jam, Sour cream","by":0,"g":0,"part":"","photo":"p76","printed":"Syrniki Cheese Pancakes","order":5,"caption":"Syrniki · Jam · Sour cream","ru":""},{"id":77,"name":"Little Borscht","mass":"290 g","cost":390,"note":"","by":0,"g":12,"part":"","printed":"Little Borscht","order":81,"ru":""},{"id":78,"name":"Alphabet Chicken Soup","mass":"250 g","cost":550,"note":"","by":0,"g":12,"part":"","printed":"Alphabet Chicken Soup","order":82,"ru":""},{"id":79,"name":"Robin Bobin Dumplings","mass":"250 g","cost":650,"note":"","by":0,"g":12,"part":"","printed":"Robin Bobin Dumplings","order":83,"ru":""},{"id":80,"name":"Rainbow Pasta with Cheese","mass":"150 g","cost":450,"note":"","by":0,"g":12,"part":"","printed":"Rainbow Pasta with Cheese","order":84,"ru":""},{"id":81,"name":"Chicken Nuggets","mass":"290 g","cost":750,"note":"French fries, ketchup","by":0,"g":12,"part":"","printed":"Chicken Nuggets","order":85,"ru":""},{"id":82,"name":"Chicken Skewer","mass":"200 g","cost":750,"note":"French fries, ketchup","by":0,"g":12,"part":"","printed":"Chicken Skewer","order":87,"ru":""},{"id":83,"name":"Vegetable Sticks in a Cup","mass":"145 g","cost":450,"note":"","by":0,"g":12,"part":"","printed":"Vegetable Sticks in a Cup","order":78,"ru":""},{"id":84,"name":"Chicken Wrap","mass":"200 g","cost":690,"note":"","by":0,"g":12,"part":"","printed":"Chicken Wrap","order":79,"ru":""},{"id":85,"name":"Club Sandwich","mass":"250 g","cost":790,"note":"","by":0,"g":12,"part":"","printed":"Club Sandwich","order":80,"ru":""},{"id":86,"name":"Cheese Sticks","mass":"290 g","cost":800,"note":"French fries, ketchup","by":0,"g":12,"part":"","printed":"Cheese Sticks","order":86,"ru":""},{"id":87,"name":"Little Chicken Caesar Salad","mass":"120 g","cost":540,"note":"","by":0,"g":12,"part":"","printed":"Little Chicken Caesar Salad","order":88,"ru":""},{"id":88,"name":"Вода «Воргол»","mass":"500 мл","cost":300,"note":"С газом или без газа","by":0,"g":13,"part":"","archived":true},{"id":89,"name":"Боржоми","mass":"500 мл","cost":450,"note":"С газом","by":0,"g":13,"part":"","archived":true},{"id":90,"name":"Яблочный фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":91,"name":"Апельсиновый фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":92,"name":"Грейпфрутовый фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":93,"name":"Морковный фреш","mass":"250 мл","cost":450,"note":"","by":0,"g":13,"part":"","archived":true},{"id":94,"name":"Малиновый лимонад","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":95,"name":"Малиновый лимонад","mass":"1000 мл","cost":1150,"note":"","by":0,"g":14,"part":"","archived":true},{"id":96,"name":"Цитрусовый лимонад","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":97,"name":"Лимонад «Тархун»","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":98,"name":"Клюквенный морс","mass":"250 мл","cost":180,"note":"","by":0,"g":14,"part":"","archived":true},{"id":99,"name":"Вишнёвый компот","mass":"250 мл","cost":180,"note":"","by":0,"g":14,"part":"","archived":true},{"id":100,"name":"Эспрессо","mass":"50 мл","cost":200,"note":"","by":0,"g":15,"part":"","archived":true},{"id":101,"name":"Американо","mass":"150 мл","cost":250,"note":"","by":0,"g":15,"part":"","archived":true},{"id":102,"name":"Капучино","mass":"180 мл","cost":310,"note":"","by":0,"g":15,"part":"","archived":true},{"id":103,"name":"Латте","mass":"200 мл","cost":340,"note":"","by":0,"g":15,"part":"","archived":true},{"id":104,"name":"Чай «Ассам»","mass":"400 мл","cost":350,"note":"","by":0,"g":15,"part":"","archived":true},{"id":105,"name":"Какао","mass":"250 мл","cost":600,"note":"На бельгийском шоколаде с маршмеллоу","by":0,"g":15,"part":"","archived":true},{"id":106,"name":"Мохито без алкоголя","mass":"350 мл","cost":500,"note":"Лайм, спрайт, свит сауэр и свежая мята","by":0,"g":16,"part":"","archived":true},{"id":107,"name":"Ягодный мохито без алкоголя","mass":"350 мл","cost":530,"note":"Черничный, ежевичный или клубничный","by":0,"g":16,"part":"","archived":true},{"id":108,"name":"Клубничная маргарита без алкоголя","mass":"250 мл","cost":530,"note":"Морс, клубничный сироп, свит сауэр и свежая клубника","by":0,"g":16,"part":"","archived":true},{"id":109,"name":"Клюквенный глинтвейн без алкоголя","mass":"250 мл","cost":350,"note":"","by":0,"g":16,"part":"","archived":true},{"id":110,"name":"Шардоне Le Grand Noir","mass":"125 мл","cost":800,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":111,"name":"Пино Гриджио Casa Sant’Orsola","mass":"125 мл","cost":960,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":112,"name":"Совиньон Блан Misty Cliff","mass":"125 мл","cost":950,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":113,"name":"Freschello Rosato","mass":"125 мл","cost":750,"note":"Розовое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":114,"name":"Мерло Bio Bio","mass":"125 мл","cost":750,"note":"Красное","by":0,"g":17,"part":"По бокалам","archived":true},{"id":115,"name":"Urban Riesling","mass":"750 мл","cost":5200,"note":"Белое вино, Германия","by":0,"g":17,"part":"Бутылки","archived":true},{"id":116,"name":"Moët & Chandon Brut","mass":"750 мл","cost":18200,"note":"Шампанское","by":0,"g":17,"part":"Бутылки","archived":true},{"id":117,"name":"Camden Park Shiraz","mass":"750 мл","cost":4100,"note":"Красное вино, Австралия","by":0,"g":17,"part":"Бутылки","archived":true},{"id":118,"name":"Мохито с ромом","mass":"350 мл","cost":600,"note":"Тростниковый сахар, содовая, свежая мята и лайм","by":0,"g":18,"part":"Коктейли","archived":true},{"id":119,"name":"Дайкири","mass":"120 мл","cost":580,"note":"Ром, сок лайма и сахарный сироп","by":0,"g":18,"part":"Коктейли","archived":true},{"id":120,"name":"Мартини Рояль","mass":"250 мл","cost":850,"note":"Мартини Бьянко, просекко и сок лайма","by":0,"g":18,"part":"Коктейли","archived":true},{"id":121,"name":"Bayreuther Hell","mass":"300 мл","cost":590,"note":"Светлое разливное","by":0,"g":18,"part":"Пиво","archived":true},{"id":122,"name":"Maisel’s","mass":"300 мл","cost":550,"note":"Нефильтрованное разливное","by":0,"g":18,"part":"Пиво","archived":true},{"id":123,"name":"Виски Aberfeldy 12 лет","mass":"40 мл","cost":800,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":124,"name":"Джин Beefeater","mass":"40 мл","cost":450,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":125,"name":"Коньяк Hennessy VS","mass":"25 мл","cost":570,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":126,"g":0,"part":"","printed":"Extras — bacon, cheese, tomatoes, ham, mushrooms or toast","mass":"30 g","cost":250,"by":0,"name":"Extras — bacon, cheese, tomatoes, ham, mushrooms or toast","note":"","order":3,"ru":""},{"card":1,"group":"Пиво","part":"Draught","name":"Bayreuther Hell","note":"Pale · Germany · 4.9%","alias":"","ru":"","mass":"300 ml","cost":590,"key":0,"id":127,"g":13,"by":0,"order":89,"printed":"Bayreuther Hell"},{"card":1,"group":"Пиво","part":"Draught","name":"Bayreuther Hell","note":"Pale · Germany · 4.9%","alias":"","ru":"","mass":"500 ml","cost":880,"key":0,"id":128,"g":13,"by":0,"order":90,"printed":"Bayreuther Hell"},{"card":1,"group":"Пиво","part":"Draught","name":"Maisel’s","note":"Unfiltered · Germany · 5.1%","alias":"","ru":"","mass":"300 ml","cost":550,"key":2,"id":129,"g":13,"by":0,"order":91,"printed":"Maisel’s"},{"card":1,"group":"Пиво","part":"Draught","name":"Maisel’s","note":"Unfiltered · Germany · 5.1%","alias":"","ru":"","mass":"500 ml","cost":820,"key":2,"id":130,"g":13,"by":0,"order":92,"printed":"Maisel’s"},{"card":1,"group":"Пиво","part":"Draught","name":"Abbe Blonde","note":"Pale ale · Russia · 6.6%","alias":"","ru":"","mass":"330 ml","cost":450,"key":4,"id":131,"g":13,"by":0,"order":93,"printed":"Abbe Blonde"},{"card":1,"group":"Пиво","part":"Draught","name":"Abbe Blonde","note":"Pale ale · Russia · 6.6%","alias":"","ru":"","mass":"500 ml","cost":550,"key":4,"id":132,"g":13,"by":0,"order":94,"printed":"Abbe Blonde"},{"card":1,"group":"Пиво","part":"Bottled","name":"Kristoffel Dark","note":"Dark · Belgium · 6%","alias":"","ru":"","mass":"330 ml","cost":600,"key":6,"id":133,"g":13,"by":0,"order":95,"printed":"Kristoffel Dark"},{"card":1,"group":"Пиво","part":"Bottled","name":"Kristoffel Blonde","note":"Pale · Belgium · 6%","alias":"","ru":"","mass":"330 ml","cost":600,"key":7,"id":134,"g":13,"by":0,"order":96,"printed":"Kristoffel Blonde"},{"card":1,"group":"Пиво","part":"Bottled","name":"Maisel’s","note":"Germany · 5.1%","alias":"","ru":"","mass":"500 ml","cost":700,"key":8,"id":135,"g":13,"by":0,"order":97,"printed":"Maisel’s"},{"card":1,"group":"Пиво","part":"Non-Alcoholic","name":"Maisel’s","note":"Germany","alias":"","ru":"","mass":"500 ml","cost":690,"key":9,"id":136,"g":13,"by":0,"order":98,"printed":"Maisel’s"},{"card":1,"group":"Пиво","part":"Non-Alcoholic","name":"Brainstorm APA","note":"Russia","alias":"","ru":"","mass":"500 ml","cost":400,"key":10,"id":137,"g":13,"by":0,"order":99,"printed":"Brainstorm APA"},{"card":1,"group":"Пиво","part":"Non-Alcoholic","name":"El Capulco","note":"Russia","alias":"","ru":"","mass":"400 ml","cost":400,"key":11,"id":138,"g":13,"by":0,"order":100,"printed":"El Capulco"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Apple","note":"","alias":"","ru":"","mass":"250 ml","cost":500,"key":12,"id":139,"g":14,"by":0,"order":101,"printed":"Apple"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Grapefruit","note":"","alias":"","ru":"","mass":"250 ml","cost":500,"key":13,"id":140,"g":14,"by":0,"order":102,"printed":"Grapefruit"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Orange","note":"","alias":"","ru":"","mass":"250 ml","cost":500,"key":14,"id":141,"g":14,"by":0,"order":103,"printed":"Orange"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Pineapple","note":"","alias":"","ru":"","mass":"250 ml","cost":1200,"key":15,"id":142,"g":14,"by":0,"order":104,"printed":"Pineapple"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Carrot","note":"","alias":"","ru":"","mass":"250 ml","cost":450,"key":16,"id":143,"g":14,"by":0,"order":105,"printed":"Carrot"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Celery","note":"","alias":"","ru":"","mass":"250 ml","cost":550,"key":17,"id":144,"g":14,"by":0,"order":106,"printed":"Celery"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Tomato, Carrot and Celery","note":"","alias":"","ru":"","mass":"250 ml","cost":700,"key":18,"id":145,"g":14,"by":0,"order":107,"printed":"Tomato, Carrot and Celery"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Orange and Carrot","note":"","alias":"","ru":"","mass":"250 ml","cost":500,"key":19,"id":146,"g":14,"by":0,"order":108,"printed":"Orange and Carrot"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Pomegranate","note":"","alias":"","ru":"","mass":"250 ml","cost":1200,"key":20,"id":147,"g":14,"by":0,"order":109,"printed":"Pomegranate"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Kiwi","note":"","alias":"","ru":"","mass":"250 ml","cost":550,"key":21,"id":148,"g":14,"by":0,"order":110,"printed":"Kiwi"},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Orange, Grapefruit and Lemon","note":"","alias":"","ru":"","mass":"250 ml","cost":550,"key":22,"id":149,"g":14,"by":0,"order":111,"printed":"Orange, Grapefruit and Lemon"},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Mojito","note":"Lime, Sprite, sweet and sour mix, fresh mint","alias":"","ru":"","mass":"350 ml","cost":500,"key":23,"id":150,"g":15,"by":0,"order":112,"printed":"Mojito"},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Berry Mojito","note":"Choice of blueberry, blackberry or strawberry","alias":"","ru":"","mass":"350 ml","cost":530,"key":24,"id":151,"g":15,"by":0,"order":113,"printed":"Berry Mojito"},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Strawberry Margarita","note":"Berry drink, strawberry syrup, sweet and sour mix, fresh strawberries","alias":"","ru":"","mass":"250 ml","cost":530,"key":25,"id":152,"g":15,"by":0,"order":114,"printed":"Strawberry Margarita"},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Piña Colada","note":"Pineapple juice, cream, coconut syrup, whipped cream","alias":"","ru":"","mass":"420 ml","cost":550,"key":26,"id":153,"g":15,"by":0,"order":115,"printed":"Piña Colada"},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Blue Lagoon","note":"Sprite, blue curaçao syrup, lime syrup","alias":"","ru":"","mass":"250 ml","cost":500,"key":27,"id":154,"g":15,"by":0,"order":116,"printed":"Blue Lagoon"},{"card":1,"group":"Молочные коктейли","part":"","name":"Strawberry","note":"","alias":"","ru":"","mass":"420 ml","cost":550,"key":28,"id":155,"g":16,"by":0,"order":117,"printed":"Strawberry"},{"card":1,"group":"Молочные коктейли","part":"","name":"Chocolate","note":"","alias":"","ru":"","mass":"420 ml","cost":550,"key":29,"id":156,"g":16,"by":0,"order":118,"printed":"Chocolate"},{"card":1,"group":"Молочные коктейли","part":"","name":"Vanilla","note":"","alias":"","ru":"","mass":"420 ml","cost":550,"key":30,"id":157,"g":16,"by":0,"order":119,"printed":"Vanilla"},{"card":1,"group":"Молочные коктейли","part":"","name":"Blueberry","note":"","alias":"","ru":"","mass":"420 ml","cost":550,"key":31,"id":158,"g":16,"by":0,"order":120,"printed":"Blueberry"},{"card":1,"group":"Молочные коктейли","part":"","name":"Blackberry","note":"","alias":"","ru":"","mass":"420 ml","cost":550,"key":32,"id":159,"g":16,"by":0,"order":121,"printed":"Blackberry"},{"card":1,"group":"Молочные коктейли","part":"","name":"Forest Fairy Berry Shake","note":"","alias":"","ru":"","mass":"420 ml","cost":600,"key":33,"id":160,"g":16,"by":0,"order":122,"printed":"Forest Fairy Berry Shake"},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"San Benedetto · Sparkling or still","alias":"","ru":"","mass":"250 ml","cost":400,"key":34,"id":161,"g":17,"by":0,"order":123,"printed":"San Benedetto"},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"San Benedetto · Sparkling or still","alias":"","ru":"","mass":"750 ml","cost":850,"key":34,"id":162,"g":17,"by":0,"order":124,"printed":"San Benedetto"},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"San Benedetto","alias":"","ru":"","mass":"330 ml","cost":350,"key":36,"id":163,"g":17,"by":0,"order":125,"printed":"San Benedetto"},{"card":1,"group":"Вода","part":"","name":"Vorgol","note":"Sparkling or still","alias":"Vorgol","ru":"","mass":"500 ml","cost":300,"key":37,"id":164,"g":17,"by":0,"order":126,"printed":"Vorgol"},{"card":1,"group":"Вода","part":"","name":"Borjomi","note":"Sparkling","alias":"Borjomi","ru":"","mass":"500 ml","cost":450,"key":38,"id":165,"g":17,"by":0,"order":127,"printed":"Borjomi"},{"card":1,"group":"Домашние напитки","part":"","name":"Tarragon Lemonade","note":"","alias":"","ru":"","mass":"400 ml","cost":630,"key":39,"id":166,"g":18,"by":0,"order":128,"printed":"Tarragon Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Tarragon Lemonade","note":"","alias":"","ru":"","mass":"1000 ml","cost":1150,"key":39,"id":167,"g":18,"by":0,"order":129,"printed":"Tarragon Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Raspberry Lemonade","note":"","alias":"","ru":"","mass":"400 ml","cost":630,"key":41,"id":168,"g":18,"by":0,"order":130,"printed":"Raspberry Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Raspberry Lemonade","note":"","alias":"","ru":"","mass":"1000 ml","cost":1150,"key":41,"id":169,"g":18,"by":0,"order":131,"printed":"Raspberry Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Citrus Lemonade","note":"","alias":"","ru":"","mass":"400 ml","cost":630,"key":43,"id":170,"g":18,"by":0,"order":132,"printed":"Citrus Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Citrus Lemonade","note":"","alias":"","ru":"","mass":"1000 ml","cost":1150,"key":43,"id":171,"g":18,"by":0,"order":133,"printed":"Citrus Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Tropical Lemonade","note":"","alias":"","ru":"","mass":"400 ml","cost":630,"key":45,"id":172,"g":18,"by":0,"order":134,"printed":"Tropical Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Tropical Lemonade","note":"","alias":"","ru":"","mass":"1000 ml","cost":1150,"key":45,"id":173,"g":18,"by":0,"order":135,"printed":"Tropical Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Cherry Lemonade","note":"","alias":"","ru":"","mass":"400 ml","cost":630,"key":47,"id":174,"g":18,"by":0,"order":136,"printed":"Cherry Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Cherry Lemonade","note":"","alias":"","ru":"","mass":"1000 ml","cost":1150,"key":47,"id":175,"g":18,"by":0,"order":137,"printed":"Cherry Lemonade"},{"card":1,"group":"Домашние напитки","part":"","name":"Cranberry Mors","note":"","alias":"","ru":"","mass":"250 ml","cost":180,"key":49,"id":176,"g":18,"by":0,"order":138,"printed":"Cranberry Mors"},{"card":1,"group":"Домашние напитки","part":"","name":"Cherry Compote","note":"","alias":"","ru":"","mass":"250 ml","cost":180,"key":50,"id":177,"g":18,"by":0,"order":139,"printed":"Cherry Compote"},{"card":1,"group":"Домашние напитки","part":"","name":"Dried Fruit Compote","note":"","alias":"","ru":"","mass":"250 ml","cost":140,"key":51,"id":178,"g":18,"by":0,"order":140,"printed":"Dried Fruit Compote"},{"card":1,"group":"Домашние напитки","part":"","name":"Mango and Passion Fruit","note":"","alias":"лимонад","ru":"","mass":"400 ml","cost":630,"key":52,"id":179,"g":18,"by":0,"order":141,"printed":"Mango and Passion Fruit"},{"card":1,"group":"Домашние напитки","part":"","name":"Mango and Passion Fruit","note":"","alias":"лимонад","ru":"","mass":"1000 ml","cost":1150,"key":52,"id":180,"g":18,"by":0,"order":142,"printed":"Mango and Passion Fruit"},{"card":1,"group":"Напитки","part":"","name":"Coca-Cola","note":"","alias":"Coca-Cola","ru":"","mass":"330 ml","cost":400,"key":54,"id":181,"g":19,"by":0,"order":143,"printed":"Coca-Cola"},{"card":1,"group":"Напитки","part":"","name":"Coca-Cola Zero","note":"","alias":"Coca-Cola Zero","ru":"","mass":"330 ml","cost":400,"key":55,"id":182,"g":19,"by":0,"order":144,"printed":"Coca-Cola Zero"},{"card":1,"group":"Напитки","part":"","name":"Sprite","note":"","alias":"Sprite","ru":"","mass":"330 ml","cost":400,"key":56,"id":183,"g":19,"by":0,"order":145,"printed":"Sprite"},{"card":1,"group":"Напитки","part":"","name":"Fanta","note":"","alias":"Fanta","ru":"","mass":"330 ml","cost":400,"key":57,"id":184,"g":19,"by":0,"order":146,"printed":"Fanta"},{"card":1,"group":"Напитки","part":"","name":"Tonic Water","note":"","alias":"Tonic","ru":"","mass":"250 ml","cost":350,"key":58,"id":185,"g":19,"by":0,"order":147,"printed":"Tonic Water"},{"card":1,"group":"Напитки","part":"","name":"Rich Juice Selection","note":"","alias":"Rich","ru":"","mass":"200 ml","cost":300,"key":59,"id":186,"g":19,"by":0,"order":148,"printed":"Rich Juice Selection"},{"card":1,"group":"Напитки","part":"","name":"Energy Drink","note":"","alias":"","ru":"","mass":"250 ml","cost":450,"key":60,"id":187,"g":19,"by":0,"order":149,"printed":"Energy Drink"},{"card":1,"group":"Согревающие напитки","part":"Non-Alcoholic Mulled Wine","name":"Mulled Cranberry","note":"","alias":"","ru":"","mass":"250 ml","cost":350,"key":61,"id":188,"g":20,"by":0,"order":150,"printed":"Mulled Cranberry"},{"card":1,"group":"Согревающие напитки","part":"Non-Alcoholic Mulled Wine","name":"Mulled Cranberry","note":"","alias":"","ru":"","mass":"400 ml","cost":530,"key":61,"id":189,"g":20,"by":0,"order":151,"printed":"Mulled Cranberry"},{"card":1,"group":"Согревающие напитки","part":"Non-Alcoholic Mulled Wine","name":"Mulled Cherry","note":"","alias":"","ru":"","mass":"250 ml","cost":350,"key":63,"id":190,"g":20,"by":0,"order":152,"printed":"Mulled Cherry"},{"card":1,"group":"Согревающие напитки","part":"Non-Alcoholic Mulled Wine","name":"Mulled Cherry","note":"","alias":"","ru":"","mass":"400 ml","cost":530,"key":63,"id":191,"g":20,"by":0,"order":153,"printed":"Mulled Cherry"},{"card":1,"group":"Кофе","part":"","name":"Ristretto","note":"","alias":"","ru":"","mass":"25 ml","cost":200,"key":65,"id":192,"g":21,"by":0,"order":154,"printed":"Ristretto"},{"card":1,"group":"Кофе","part":"","name":"Espresso","note":"","alias":"","ru":"","mass":"50 ml","cost":200,"key":66,"id":193,"g":21,"by":0,"order":155,"printed":"Espresso"},{"card":1,"group":"Кофе","part":"","name":"Double Espresso","note":"","alias":"","ru":"","mass":"100 ml","cost":330,"key":67,"id":194,"g":21,"by":0,"order":156,"printed":"Double Espresso"},{"card":1,"group":"Кофе","part":"","name":"Decaf Espresso","note":"","alias":"","ru":"","mass":"50 ml","cost":250,"key":68,"id":195,"g":21,"by":0,"order":157,"printed":"Decaf Espresso"},{"card":1,"group":"Кофе","part":"","name":"Americano","note":"","alias":"","ru":"","mass":"150 ml","cost":250,"key":69,"id":196,"g":21,"by":0,"order":158,"printed":"Americano"},{"card":1,"group":"Кофе","part":"","name":"Cappuccino","note":"","alias":"","ru":"","mass":"180 ml","cost":310,"key":70,"id":197,"g":21,"by":0,"order":159,"printed":"Cappuccino"},{"card":1,"group":"Кофе","part":"","name":"Flat White","note":"","alias":"","ru":"","mass":"180 ml","cost":400,"key":71,"id":198,"g":21,"by":0,"order":160,"printed":"Flat White"},{"card":1,"group":"Кофе","part":"","name":"Large Cappuccino","note":"","alias":"","ru":"","mass":"350 ml","cost":470,"key":72,"id":199,"g":21,"by":0,"order":161,"printed":"Large Cappuccino"},{"card":1,"group":"Кофе","part":"","name":"Latte","note":"","alias":"","ru":"","mass":"200 ml","cost":340,"key":73,"id":200,"g":21,"by":0,"order":162,"printed":"Latte"},{"card":1,"group":"Кофе","part":"","name":"Coffee with Ice Cream","note":"","alias":"","ru":"","mass":"200 ml","cost":400,"key":74,"id":201,"g":21,"by":0,"order":163,"printed":"Coffee with Ice Cream"},{"card":1,"group":"Кофе","part":"","name":"Hot Chocolate","note":"","alias":"","ru":"","mass":"120 ml","cost":450,"key":75,"id":202,"g":21,"by":0,"order":164,"printed":"Hot Chocolate"},{"card":1,"group":"Кофе","part":"","name":"Cocoa","note":"Belgian chocolate with marshmallows","alias":"","ru":"","mass":"250 ml","cost":600,"key":76,"id":203,"g":21,"by":0,"order":165,"printed":"Cocoa"},{"card":1,"group":"Кофе","part":"","name":"Iced Caramel Latte","note":"","alias":"латте","ru":"","mass":"400 ml","cost":550,"key":77,"id":204,"g":21,"by":0,"order":166,"printed":"Iced Caramel Latte"},{"card":1,"group":"Кофе","part":"","name":"Raf Coffee","note":"","alias":"","ru":"","mass":"350 ml","cost":400,"key":78,"id":205,"g":21,"by":0,"order":167,"printed":"Raf Coffee"},{"card":1,"group":"Чай","part":"Black Tea","name":"Assam","note":"Malty Indian black tea","alias":"","ru":"","mass":"400 ml","cost":350,"key":79,"id":206,"g":22,"by":0,"order":168,"printed":"Assam"},{"card":1,"group":"Чай","part":"Black Tea","name":"Assam","note":"Malty Indian black tea","alias":"","ru":"","mass":"1000 ml","cost":600,"key":79,"id":207,"g":22,"by":0,"order":169,"printed":"Assam"},{"card":1,"group":"Чай","part":"Black Tea","name":"Earl Grey Special","note":"Black tea with bergamot","alias":"","ru":"","mass":"400 ml","cost":350,"key":81,"id":208,"g":22,"by":0,"order":170,"printed":"Earl Grey Special"},{"card":1,"group":"Чай","part":"Black Tea","name":"Earl Grey Special","note":"Black tea with bergamot","alias":"","ru":"","mass":"1000 ml","cost":600,"key":81,"id":209,"g":22,"by":0,"order":171,"printed":"Earl Grey Special"},{"card":1,"group":"Чай","part":"Black Tea","name":"Pu-erh","note":"Yunnan · Woody and fruity notes","alias":"","ru":"","mass":"400 ml","cost":550,"key":83,"id":210,"g":22,"by":0,"order":172,"printed":"Pu-erh"},{"card":1,"group":"Чай","part":"Black Tea","name":"Pu-erh","note":"Yunnan · Woody and fruity notes","alias":"","ru":"","mass":"1000 ml","cost":950,"key":83,"id":211,"g":22,"by":0,"order":173,"printed":"Pu-erh"},{"card":1,"group":"Чай","part":"Green Tea","name":"Classic Sencha","note":"Early-harvest Japanese tea","alias":"","ru":"","mass":"400 ml","cost":370,"key":85,"id":212,"g":22,"by":0,"order":174,"printed":"Classic Sencha"},{"card":1,"group":"Чай","part":"Green Tea","name":"Classic Sencha","note":"Early-harvest Japanese tea","alias":"","ru":"","mass":"1000 ml","cost":650,"key":85,"id":213,"g":22,"by":0,"order":175,"printed":"Classic Sencha"},{"card":1,"group":"Чай","part":"Green Tea","name":"Jasmine","note":"Spring tea with white jasmine","alias":"","ru":"","mass":"400 ml","cost":400,"key":87,"id":214,"g":22,"by":0,"order":176,"printed":"Jasmine"},{"card":1,"group":"Чай","part":"Green Tea","name":"Jasmine","note":"Spring tea with white jasmine","alias":"","ru":"","mass":"1000 ml","cost":700,"key":87,"id":215,"g":22,"by":0,"order":177,"printed":"Jasmine"},{"card":1,"group":"Чай","part":"White Tea","name":"Superior Zhu Bao","note":"Fujian · Hand-rolled white tea","alias":"","ru":"","mass":"400 ml","cost":600,"key":89,"id":216,"g":22,"by":0,"order":178,"printed":"Superior Zhu Bao"},{"card":1,"group":"Чай","part":"White Tea","name":"Superior Zhu Bao","note":"Fujian · Hand-rolled white tea","alias":"","ru":"","mass":"1000 ml","cost":1000,"key":89,"id":217,"g":22,"by":0,"order":179,"printed":"Superior Zhu Bao"},{"card":1,"group":"Чай","part":"Oolong Tea","name":"Ginseng Oolong","note":"Chinese oolong with ginseng","alias":"","ru":"","mass":"400 ml","cost":500,"key":91,"id":218,"g":22,"by":0,"order":180,"printed":"Ginseng Oolong"},{"card":1,"group":"Чай","part":"Oolong Tea","name":"Ginseng Oolong","note":"Chinese oolong with ginseng","alias":"","ru":"","mass":"1000 ml","cost":850,"key":91,"id":219,"g":22,"by":0,"order":181,"printed":"Ginseng Oolong"},{"card":1,"group":"Чай","part":"Oolong Tea","name":"Milk Oolong","note":"","alias":"","ru":"","mass":"400 ml","cost":550,"key":93,"id":220,"g":22,"by":0,"order":182,"printed":"Milk Oolong"},{"card":1,"group":"Чай","part":"Oolong Tea","name":"Milk Oolong","note":"","alias":"","ru":"","mass":"1000 ml","cost":1000,"key":93,"id":221,"g":22,"by":0,"order":183,"printed":"Milk Oolong"},{"card":1,"group":"Чай","part":"Fruit Tea","name":"Fruit Tea","note":"Garden berries and hibiscus","alias":"","ru":"","mass":"400 ml","cost":500,"key":95,"id":222,"g":22,"by":0,"order":184,"printed":"Fruit Tea"},{"card":1,"group":"Чай","part":"Fruit Tea","name":"Fruit Tea","note":"Garden berries and hibiscus","alias":"","ru":"","mass":"1000 ml","cost":850,"key":95,"id":223,"g":22,"by":0,"order":185,"printed":"Fruit Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Soulful Tea","note":"Pu-erh, milk, ginger and honey","alias":"","ru":"","mass":"450 ml","cost":850,"key":97,"id":224,"g":23,"by":0,"order":186,"printed":"Soulful Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Soulful Tea","note":"Pu-erh, milk, ginger and honey","alias":"","ru":"","mass":"1000 ml","cost":1500,"key":97,"id":225,"g":23,"by":0,"order":187,"printed":"Soulful Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Warming Tea","note":"Fresh ginger, citrus and honey","alias":"","ru":"","mass":"450 ml","cost":700,"key":99,"id":226,"g":23,"by":0,"order":188,"printed":"Warming Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Warming Tea","note":"Fresh ginger, citrus and honey","alias":"","ru":"","mass":"1000 ml","cost":1300,"key":99,"id":227,"g":23,"by":0,"order":189,"printed":"Warming Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Berry Tea","note":"Blackberries, strawberries, raspberry purée, blueberries, lime, lemon and honey","alias":"","ru":"","mass":"450 ml","cost":900,"key":101,"id":228,"g":23,"by":0,"order":190,"printed":"Berry Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Berry Tea","note":"Blackberries, strawberries, raspberry purée, blueberries, lime, lemon and honey","alias":"","ru":"","mass":"1000 ml","cost":1600,"key":101,"id":229,"g":23,"by":0,"order":191,"printed":"Berry Tea"},{"card":1,"group":"Авторские чаи","part":"","name":"Sea Buckthorn and Pear","note":"Sea buckthorn, pear and honey","alias":"","ru":"","mass":"450 ml","cost":800,"key":103,"id":230,"g":23,"by":0,"order":192,"printed":"Sea Buckthorn and Pear"},{"card":1,"group":"Авторские чаи","part":"","name":"Sea Buckthorn and Pear","note":"Sea buckthorn, pear and honey","alias":"","ru":"","mass":"1000 ml","cost":1450,"key":103,"id":231,"g":23,"by":0,"order":193,"printed":"Sea Buckthorn and Pear"},{"card":1,"group":"Авторские чаи","part":"","name":"Raspberry and Ginger","note":"Raspberries, honey and ginger","alias":"","ru":"","mass":"450 ml","cost":900,"key":105,"id":232,"g":23,"by":0,"order":194,"printed":"Raspberry and Ginger"},{"card":1,"group":"Авторские чаи","part":"","name":"Raspberry and Ginger","note":"Raspberries, honey and ginger","alias":"","ru":"","mass":"1000 ml","cost":1600,"key":105,"id":233,"g":23,"by":0,"order":195,"printed":"Raspberry and Ginger"},{"card":1,"group":"Авторские чаи","part":"","name":"Strawberry and Mint","note":"Strawberries, cranberries, mint, honey and ginger","alias":"","ru":"","mass":"450 ml","cost":700,"key":107,"id":234,"g":23,"by":0,"order":196,"printed":"Strawberry and Mint"},{"card":1,"group":"Авторские чаи","part":"","name":"Strawberry and Mint","note":"Strawberries, cranberries, mint, honey and ginger","alias":"","ru":"","mass":"1000 ml","cost":1300,"key":107,"id":235,"g":23,"by":0,"order":197,"printed":"Strawberry and Mint"},{"card":1,"group":"Элитные чаи","part":"","name":"Dian Hong Jin Hao Golden Tips","note":"Red tea from Yunnan","alias":"","ru":"","mass":"400 ml","cost":800,"key":109,"id":236,"g":24,"by":0,"order":198,"printed":"Dian Hong Jin Hao Golden Tips"},{"card":1,"group":"Элитные чаи","part":"","name":"Dian Hong Jin Hao Golden Tips","note":"Red tea from Yunnan","alias":"","ru":"","mass":"1000 ml","cost":1450,"key":109,"id":237,"g":24,"by":0,"order":199,"printed":"Dian Hong Jin Hao Golden Tips"},{"card":1,"group":"Элитные чаи","part":"","name":"Da Hong Pao Big Red Robe","note":"","alias":"","ru":"","mass":"400 ml","cost":990,"key":111,"id":238,"g":24,"by":0,"order":200,"printed":"Da Hong Pao Big Red Robe"},{"card":1,"group":"Элитные чаи","part":"","name":"Da Hong Pao Big Red Robe","note":"","alias":"","ru":"","mass":"1000 ml","cost":1550,"key":111,"id":239,"g":24,"by":0,"order":201,"printed":"Da Hong Pao Big Red Robe"},{"card":1,"group":"Травяной чай","part":"","name":"Sagan Dalya","note":"Sagan Dalya herb","alias":"","ru":"","mass":"400 ml","cost":700,"key":113,"id":240,"g":25,"by":0,"order":202,"printed":"Sagan Dalya"},{"card":1,"group":"Травяной чай","part":"","name":"Sagan Dalya","note":"Sagan Dalya herb","alias":"","ru":"","mass":"1000 ml","cost":1300,"key":113,"id":241,"g":25,"by":0,"order":203,"printed":"Sagan Dalya"},{"card":1,"group":"Травяной чай","part":"","name":"Altai Herbal Blend","note":"Fireweed, green tea, meadowsweet, birch leaves, nettle leaves, echinacea, oregano and rose hips","alias":"","ru":"","mass":"400 ml","cost":550,"key":115,"id":242,"g":25,"by":0,"order":204,"printed":"Altai Herbal Blend"},{"card":1,"group":"Травяной чай","part":"","name":"Altai Herbal Blend","note":"Fireweed, green tea, meadowsweet, birch leaves, nettle leaves, echinacea, oregano and rose hips","alias":"","ru":"","mass":"1000 ml","cost":1000,"key":115,"id":243,"g":25,"by":0,"order":205,"printed":"Altai Herbal Blend"},{"card":1,"group":"Травяной чай","part":"","name":"Lavender","note":"Lavender flowers","alias":"","ru":"","mass":"400 ml","cost":550,"key":117,"id":244,"g":25,"by":0,"order":206,"printed":"Lavender"},{"card":1,"group":"Травяной чай","part":"","name":"Lavender","note":"Lavender flowers","alias":"","ru":"","mass":"1000 ml","cost":1000,"key":117,"id":245,"g":25,"by":0,"order":207,"printed":"Lavender"},{"card":1,"group":"Травяной чай","part":"","name":"Chamomile","note":"Chamomile flowers","alias":"","ru":"","mass":"400 ml","cost":500,"key":119,"id":246,"g":25,"by":0,"order":208,"printed":"Chamomile"},{"card":1,"group":"Травяной чай","part":"","name":"Chamomile","note":"Chamomile flowers","alias":"","ru":"","mass":"1000 ml","cost":900,"key":119,"id":247,"g":25,"by":0,"order":209,"printed":"Chamomile"},{"card":1,"group":"Травяной чай","part":"","name":"Fireweed Tea","note":"","alias":"","ru":"","mass":"400 ml","cost":500,"key":121,"id":248,"g":25,"by":0,"order":210,"printed":"Fireweed Tea"},{"card":1,"group":"Травяной чай","part":"","name":"Fireweed Tea","note":"","alias":"","ru":"","mass":"1000 ml","cost":900,"key":121,"id":249,"g":25,"by":0,"order":211,"printed":"Fireweed Tea"},{"card":1,"group":"Травяной чай","part":"","name":"Crème Caramel","note":"South Africa · Vanilla and caramel","alias":"","ru":"","mass":"400 ml","cost":600,"key":123,"id":250,"g":25,"by":0,"order":212,"printed":"Crème Caramel"},{"card":1,"group":"Травяной чай","part":"","name":"Crème Caramel","note":"South Africa · Vanilla and caramel","alias":"","ru":"","mass":"1000 ml","cost":1100,"key":123,"id":251,"g":25,"by":0,"order":213,"printed":"Crème Caramel"},{"card":1,"group":"Травяной чай","part":"","name":"French Rose","note":"Rosebuds","alias":"","ru":"","mass":"400 ml","cost":600,"key":125,"id":252,"g":25,"by":0,"order":214,"printed":"French Rose"},{"card":1,"group":"Травяной чай","part":"","name":"French Rose","note":"Rosebuds","alias":"","ru":"","mass":"1000 ml","cost":1100,"key":125,"id":253,"g":25,"by":0,"order":215,"printed":"French Rose"},{"card":2,"group":"Вина по бокалам","part":"White Wines","name":"Le Grand Noir Winemaker'S Selection Chardonnay","note":"","alias":"LE GRAND NOIR WINEMAKER'S SELECTION CHARDONNAY","ru":"","mass":"125 ml","cost":800,"key":127,"id":254,"g":26,"by":0,"order":216,"printed":"Le Grand Noir Winemaker'S Selection Chardonnay"},{"card":2,"group":"Вина по бокалам","part":"White Wines","name":"Pinot Grigio Delle Venezie Casa Sant'Orsola","note":"","alias":"PINOT GRIGIO DELLE VENEZIE CASA SANT'ORSOLA","ru":"","mass":"125 ml","cost":960,"key":128,"id":255,"g":26,"by":0,"order":217,"printed":"Pinot Grigio Delle Venezie Casa Sant'Orsola"},{"card":2,"group":"Вина по бокалам","part":"White Wines","name":"Sauvignon Blanc Misty Cliff","note":"","alias":"SAUVIGNON BLANC MISTY CLIFF","ru":"","mass":"125 ml","cost":950,"key":129,"id":256,"g":26,"by":0,"order":218,"printed":"Sauvignon Blanc Misty Cliff"},{"card":2,"group":"Вина по бокалам","part":"Rosé Wines","name":"Freschello Rosato VDT","note":"","alias":"FRESCHELLO ROSATO VDT","ru":"","mass":"125 ml","cost":750,"key":130,"id":257,"g":26,"by":0,"order":219,"printed":"Freschello Rosato VDT"},{"card":2,"group":"Вина по бокалам","part":"Red Wines","name":"Le Grand Noir Winemaker'S Selection Cabernet Sauvignon","note":"","alias":"LE GRAND NOIR WINEMAKER'S SELECTION CABERNET SAUVIGNON","ru":"","mass":"125 ml","cost":800,"key":131,"id":258,"g":26,"by":0,"order":220,"printed":"Le Grand Noir Winemaker'S Selection Cabernet Sauvignon"},{"card":2,"group":"Вина по бокалам","part":"Red Wines","name":"Bio Bio Merlot","note":"","alias":"BIO BIO MERLOT","ru":"","mass":"125 ml","cost":750,"key":132,"id":259,"g":26,"by":0,"order":221,"printed":"Bio Bio Merlot"},{"card":2,"group":"Вина по бокалам","part":"Red Wines","name":"Montepulciano D'Abruzzo Fratelli Martini Secondo Luigi","note":"","alias":"MONTEPULCIANO D'ABRUZZO FRATELLI MARTINI SECONDO LUIGI","ru":"","mass":"125 ml","cost":960,"key":133,"id":260,"g":26,"by":0,"order":222,"printed":"Montepulciano D'Abruzzo Fratelli Martini Secondo Luigi"},{"card":2,"group":"Вина по бокалам","part":"White Port","name":"Barros White","note":"","alias":"BARROS WHITE","ru":"","mass":"100 ml","cost":1050,"key":134,"id":261,"g":26,"by":0,"order":223,"printed":"Barros White"},{"card":2,"group":"Вина по бокалам","part":"Ruby Port","name":"Barros Ruby","note":"","alias":"BARROS RUBY","ru":"","mass":"100 ml","cost":1050,"key":135,"id":262,"g":26,"by":0,"order":224,"printed":"Barros Ruby"},{"card":2,"group":"Вина по бокалам","part":"Sherry","name":"Valdespino Cream Isabela","note":"","alias":"VALDESPINO CREAM ISABELA","ru":"","mass":"100 ml","cost":1300,"key":136,"id":263,"g":26,"by":0,"order":225,"printed":"Valdespino Cream Isabela"},{"card":2,"group":"Шампанские вина","part":"","name":"Moet & Chandon Brut","note":"","alias":"MOET & CHANDON BRUT","ru":"","mass":"750 ml","cost":18200,"key":137,"id":264,"g":27,"by":0,"order":226,"printed":"Moet & Chandon Brut"},{"card":2,"group":"Шампанские вина","part":"","name":"Moet & Chandon Rose","note":"","alias":"MOET & CHANDON ROSE","ru":"","mass":"750 ml","cost":22900,"key":138,"id":265,"g":27,"by":0,"order":227,"printed":"Moet & Chandon Rose"},{"card":2,"group":"Шампанские вина","part":"","name":"Veuve Clicquot Rose","note":"","alias":"VEUVE CLICQUOT ROSE","ru":"","mass":"750 ml","cost":24100,"key":139,"id":266,"g":27,"by":0,"order":228,"printed":"Veuve Clicquot Rose"},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Brut Premier","note":"","alias":"LOUIS ROEDERER BRUT PREMIER","ru":"","mass":"375 ml","cost":15500,"key":140,"id":267,"g":27,"by":0,"order":229,"printed":"Louis Roederer Brut Premier"},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Brut Premier","note":"","alias":"LOUIS ROEDERER BRUT PREMIER","ru":"","mass":"750 ml","cost":28500,"key":140,"id":268,"g":27,"by":0,"order":230,"printed":"Louis Roederer Brut Premier"},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Vintage Rose","note":"","alias":"LOUIS ROEDERER VINTAGE ROSE","ru":"","mass":"750 ml","cost":39000,"key":142,"id":269,"g":27,"by":0,"order":231,"printed":"Louis Roederer Vintage Rose"},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco DOC Spumante Oro Casa Defra","note":"","alias":"PROSECCO DOC SPUMANTE ORO CASA DEFRA","ru":"","mass":"200 ml","cost":1750,"key":143,"id":270,"g":28,"by":0,"order":232,"printed":"Prosecco DOC Spumante Oro Casa Defra"},{"card":2,"group":"Игристые вина","part":"","name":"Martini Brut","note":"","alias":"MARTINI BRUT","ru":"","mass":"750 ml","cost":4000,"key":144,"id":271,"g":28,"by":0,"order":233,"printed":"Martini Brut"},{"card":2,"group":"Игристые вина","part":"","name":"Martini Prosecco DOC","note":"","alias":"MARTINI PROSECCO DOC","ru":"","mass":"187 ml","cost":1500,"key":145,"id":272,"g":28,"by":0,"order":234,"printed":"Martini Prosecco DOC"},{"card":2,"group":"Игристые вина","part":"","name":"Martini Prosecco DOC","note":"","alias":"MARTINI PROSECCO DOC","ru":"","mass":"750 ml","cost":4800,"key":145,"id":273,"g":28,"by":0,"order":235,"printed":"Martini Prosecco DOC"},{"card":2,"group":"Игристые вина","part":"","name":"Martini Asti DOCG","note":"","alias":"MARTINI ASTI DOCG","ru":"","mass":"187 ml","cost":1500,"key":147,"id":274,"g":28,"by":0,"order":236,"printed":"Martini Asti DOCG"},{"card":2,"group":"Игристые вина","part":"","name":"Martini Asti DOCG","note":"","alias":"MARTINI ASTI DOCG","ru":"","mass":"750 ml","cost":4800,"key":147,"id":275,"g":28,"by":0,"order":237,"printed":"Martini Asti DOCG"},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Spumante Fiorino D'Oro","note":"","alias":"PROSECCO SPUMANTE FIORINO D'ORO","ru":"","mass":"750 ml","cost":4200,"key":149,"id":276,"g":28,"by":0,"order":238,"printed":"Prosecco Spumante Fiorino D'Oro"},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Spumante Fiorino D'Oro","note":"","alias":"PROSECCO SPUMANTE FIORINO D'ORO","ru":"","mass":"150 ml","cost":1000,"key":149,"id":277,"g":28,"by":0,"order":239,"printed":"Prosecco Spumante Fiorino D'Oro"},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Rose Casa Defra","note":"","alias":"PROSECCO ROSE CASA DEFRA","ru":"","mass":"750 ml","cost":5100,"key":151,"id":278,"g":28,"by":0,"order":240,"printed":"Prosecco Rose Casa Defra"},{"card":2,"group":"Игристые вина","part":"","name":"Cava Castell Llord","note":"","alias":"CAVA CASTELL LLORD","ru":"","mass":"750 ml","cost":4800,"key":152,"id":279,"g":28,"by":0,"order":241,"printed":"Cava Castell Llord"},{"card":2,"group":"Игристые вина","part":"","name":"Cremant De Bourgogne Brut Rose, Andre Delorme","note":"","alias":"CREMANT DE BOURGOGNE BRUT ROSE, ANDRE DELORME","ru":"","mass":"750 ml","cost":7000,"key":153,"id":280,"g":28,"by":0,"order":242,"printed":"Cremant De Bourgogne Brut Rose, Andre Delorme"},{"card":2,"group":"Игристые вина","part":"","name":"Cremant De Bourgogne Extra Brut, Andre Delorme","note":"","alias":"CREMANT DE BOURGOGNE EXTRA BRUT, ANDRE DELORME","ru":"","mass":"750 ml","cost":7000,"key":154,"id":281,"g":28,"by":0,"order":243,"printed":"Cremant De Bourgogne Extra Brut, Andre Delorme"},{"card":2,"group":"Белые вина","part":"France","name":"Riesling Alsace, Trimbach","note":"Alsace · Riesling","alias":"RIESLING ALSACE, TRIMBACH","ru":"","mass":"375 ml","cost":7500,"key":155,"id":282,"g":29,"by":0,"order":244,"printed":"Riesling Alsace, Trimbach"},{"card":2,"group":"Белые вина","part":"France","name":"Riesling Alsace, Trimbach","note":"Alsace · Riesling","alias":"RIESLING ALSACE, TRIMBACH","ru":"","mass":"750 ml","cost":11700,"key":155,"id":283,"g":29,"by":0,"order":245,"printed":"Riesling Alsace, Trimbach"},{"card":2,"group":"Белые вина","part":"France","name":"Gewurztraminer Alsace, Trimbach","note":"Alsace · Gewürztraminer","alias":"GEWURZTRAMINER ALSACE, TRIMBACH","ru":"","mass":"375 ml","cost":7500,"key":157,"id":284,"g":29,"by":0,"order":246,"printed":"Gewurztraminer Alsace, Trimbach"},{"card":2,"group":"Белые вина","part":"France","name":"Gewurztraminer Alsace, Trimbach","note":"Alsace · Gewürztraminer","alias":"GEWURZTRAMINER ALSACE, TRIMBACH","ru":"","mass":"750 ml","cost":11700,"key":157,"id":285,"g":29,"by":0,"order":247,"printed":"Gewurztraminer Alsace, Trimbach"},{"card":2,"group":"Белые вина","part":"France","name":"Puligny-Montrachet, Joseph Drouhin","note":"Burgundy · Chardonnay","alias":"PULIGNY-MONTRACHET, JOSEPH DROUHIN","ru":"","mass":"375 ml","cost":26000,"key":159,"id":286,"g":29,"by":0,"order":248,"printed":"Puligny-Montrachet, Joseph Drouhin"},{"card":2,"group":"Белые вина","part":"France","name":"Puligny-Montrachet, Joseph Drouhin","note":"Burgundy · Chardonnay","alias":"PULIGNY-MONTRACHET, JOSEPH DROUHIN","ru":"","mass":"750 ml","cost":46500,"key":159,"id":287,"g":29,"by":0,"order":249,"printed":"Puligny-Montrachet, Joseph Drouhin"},{"card":2,"group":"Белые вина","part":"France","name":"Chablis, Jean-Marc Brocard","note":"Burgundy · Chardonnay","alias":"CHABLIS, JEAN-MARC BROCARD","ru":"","mass":"375 ml","cost":7500,"key":161,"id":288,"g":29,"by":0,"order":250,"printed":"Chablis, Jean-Marc Brocard"},{"card":2,"group":"Белые вина","part":"France","name":"Chablis, Jean-Marc Brocard","note":"Burgundy · Chardonnay","alias":"CHABLIS, JEAN-MARC BROCARD","ru":"","mass":"750 ml","cost":12300,"key":161,"id":289,"g":29,"by":0,"order":251,"printed":"Chablis, Jean-Marc Brocard"},{"card":2,"group":"Белые вина","part":"France","name":"Chablis Premier Cru, Jean-Marc Brocard","note":"Burgundy · Chardonnay","alias":"CHABLIS PREMIER CRU, JEAN-MARC BROCARD","ru":"","mass":"750 ml","cost":19500,"key":163,"id":290,"g":29,"by":0,"order":252,"printed":"Chablis Premier Cru, Jean-Marc Brocard"},{"card":2,"group":"Белые вина","part":"France","name":"Les Carmes De Rieussec (sauternes)","note":"Bordeaux · Muscadelle 2%, Sémillon 97%, Sauvignon Blanc 1%","alias":"LES CARMES DE RIEUSSEC (SAUTERNES)","ru":"","mass":"375 ml","cost":8000,"key":164,"id":291,"g":29,"by":0,"order":253,"printed":"Les Carmes De Rieussec (sauternes)"},{"card":2,"group":"Белые вина","part":"France","name":"Chateau Argadens Maison Sichel","note":"Bordeaux · Sauvignon Blanc, Sémillon","alias":"CHATEAU ARGADENS MAISON SICHEL","ru":"","mass":"750 ml","cost":9200,"key":165,"id":292,"g":29,"by":0,"order":254,"printed":"Chateau Argadens Maison Sichel"},{"card":2,"group":"Белые вина","part":"France","name":"Sancerre Les Baronnes, Henri Bourgeois","note":"Loire Valley · Sauvignon Blanc","alias":"SANCERRE LES BARONNES, HENRI BOURGEOIS","ru":"","mass":"375 ml","cost":8900,"key":166,"id":293,"g":29,"by":0,"order":255,"printed":"Sancerre Les Baronnes, Henri Bourgeois"},{"card":2,"group":"Белые вина","part":"France","name":"Sancerre Les Baronnes, Henri Bourgeois","note":"Loire Valley · Sauvignon Blanc","alias":"SANCERRE LES BARONNES, HENRI BOURGEOIS","ru":"","mass":"750 ml","cost":14700,"key":166,"id":294,"g":29,"by":0,"order":256,"printed":"Sancerre Les Baronnes, Henri Bourgeois"},{"card":2,"group":"Белые вина","part":"Italy","name":"Vellodoro Pecorino Umani Ronchi","note":"Abruzzo · Pecorino","alias":"VELLODORO PECORINO UMANI RONCHI","ru":"","mass":"750 ml","cost":6450,"key":168,"id":295,"g":29,"by":0,"order":257,"printed":"Vellodoro Pecorino Umani Ronchi"},{"card":2,"group":"Белые вина","part":"Italy","name":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca","note":"Piedmont · Cortese","alias":"GAVI DEI GAVI DOCG ETICHETTA NERA LA SCOLCA","ru":"","mass":"375 ml","cost":7800,"key":169,"id":296,"g":29,"by":0,"order":258,"printed":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca"},{"card":2,"group":"Белые вина","part":"Italy","name":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca","note":"Piedmont · Cortese","alias":"GAVI DEI GAVI DOCG ETICHETTA NERA LA SCOLCA","ru":"","mass":"750 ml","cost":13800,"key":169,"id":297,"g":29,"by":0,"order":259,"printed":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca"},{"card":2,"group":"Белые вина","part":"Italy","name":"Gavi Fratelli Martini Secondo Luigi","note":"Piedmont · Cortese","alias":"GAVI FRATELLI MARTINI SECONDO LUIGI","ru":"","mass":"750 ml","cost":7000,"key":171,"id":298,"g":29,"by":0,"order":260,"printed":"Gavi Fratelli Martini Secondo Luigi"},{"card":2,"group":"Белые вина","part":"Italy","name":"Pinot Grigio Mongris Collio DOC Marco Felluga","note":"Friuli Venezia Giulia · Pinot Grigio","alias":"PINOT GRIGIO MONGRIS COLLIO DOC MARCO FELLUGA","ru":"","mass":"375 ml","cost":6300,"key":172,"id":299,"g":29,"by":0,"order":261,"printed":"Pinot Grigio Mongris Collio DOC Marco Felluga"},{"card":2,"group":"Белые вина","part":"Italy","name":"Pinot Grigio Mongris Collio DOC Marco Felluga","note":"Friuli Venezia Giulia · Pinot Grigio","alias":"PINOT GRIGIO MONGRIS COLLIO DOC MARCO FELLUGA","ru":"","mass":"750 ml","cost":10000,"key":172,"id":300,"g":29,"by":0,"order":262,"printed":"Pinot Grigio Mongris Collio DOC Marco Felluga"},{"card":2,"group":"Белые вина","part":"Italy","name":"Priara Pinot Grigio","note":"Friuli Venezia Giulia · Pinot Grigio","alias":"PRIARA PINOT GRIGIO","ru":"","mass":"750 ml","cost":6100,"key":174,"id":301,"g":29,"by":0,"order":263,"printed":"Priara Pinot Grigio"},{"card":2,"group":"Белые вина","part":"Italy","name":"Pfefferer, Colterenzio","note":"Trentino-Alto Adige · Yellow Muscat","alias":"PFEFFERER, COLTERENZIO","ru":"","mass":"750 ml","cost":6100,"key":175,"id":302,"g":29,"by":0,"order":264,"printed":"Pfefferer, Colterenzio"},{"card":2,"group":"Белые вина","part":"Italy","name":"Albizzia Toscana Igt, Frescobaldi","note":"Tuscany · Chardonnay","alias":"ALBIZZIA TOSCANA IGT, FRESCOBALDI","ru":"","mass":"750 ml","cost":6000,"key":176,"id":303,"g":29,"by":0,"order":265,"printed":"Albizzia Toscana Igt, Frescobaldi"},{"card":2,"group":"Белые вина","part":"Italy","name":"Vermentino Rocca Di Frassinello","note":"Tuscany · Vermentino","alias":"VERMENTINO ROCCA DI FRASSINELLO","ru":"","mass":"750 ml","cost":11000,"key":177,"id":304,"g":29,"by":0,"order":266,"printed":"Vermentino Rocca Di Frassinello"},{"card":2,"group":"Белые вина","part":"Spain","name":"Pontellon Albarino Rias Baixas DO","note":"Rías Baixas · Albariño","alias":"PONTELLON ALBARINO RIAS BAIXAS DO","ru":"","mass":"750 ml","cost":7200,"key":178,"id":305,"g":29,"by":0,"order":267,"printed":"Pontellon Albarino Rias Baixas DO"},{"card":2,"group":"Белые вина","part":"Portugal","name":"Mare & Grill Vinho Verde, White","note":"Vinho Verde · Arinto, Loureiro, Trajadura","alias":"MARE & GRILL VINHO VERDE, WHITE","ru":"","mass":"750 ml","cost":3900,"key":179,"id":306,"g":29,"by":0,"order":268,"printed":"Mare & Grill Vinho Verde, White"},{"card":2,"group":"Белые вина","part":"Germany","name":"Urban Riesling","note":"Mosel · Riesling","alias":"URBAN RIESLING","ru":"","mass":"750 ml","cost":5200,"key":180,"id":307,"g":29,"by":0,"order":269,"printed":"Urban Riesling"},{"card":2,"group":"Белые вина","part":"Chile","name":"Carolina Reserva Chardonnay","note":"Aconcagua · Chardonnay","alias":"CAROLINA RESERVA CHARDONNAY","ru":"","mass":"750 ml","cost":4200,"key":181,"id":308,"g":29,"by":0,"order":270,"printed":"Carolina Reserva Chardonnay"},{"card":2,"group":"Белые вина","part":"New Zealand","name":"Ned Sauvignon Blanc Marisco","note":"Marlborough · Sauvignon Blanc","alias":"NED SAUVIGNON BLANC MARISCO","ru":"","mass":"750 ml","cost":9400,"key":182,"id":309,"g":29,"by":0,"order":271,"printed":"Ned Sauvignon Blanc Marisco"},{"card":2,"group":"Белые вина","part":"South Africa","name":"KWV Classic Sauvignon Blanc","note":"Western Cape · Sauvignon Blanc","alias":"KWV CLASSIC SAUVIGNON BLANC","ru":"","mass":"750 ml","cost":6000,"key":183,"id":310,"g":29,"by":0,"order":272,"printed":"KWV Classic Sauvignon Blanc"},{"card":2,"group":"Белые вина","part":"Russia","name":"Sikory Riesling","note":"Kuban · Riesling","alias":"","ru":"","mass":"750 ml","cost":5100,"key":184,"id":311,"g":29,"by":0,"order":273,"printed":"Sikory Riesling"},{"card":2,"group":"Розовые вина","part":"France","name":"Belouve Rose Domaines Bunan","note":"Provence · Cinsaut, Cabernet Sauvignon, Ugni Blanc","alias":"BELOUVE ROSE DOMAINES BUNAN","ru":"","mass":"750 ml","cost":9800,"key":185,"id":312,"g":30,"by":0,"order":274,"printed":"Belouve Rose Domaines Bunan"},{"card":2,"group":"Розовые вина","part":"Italy","name":"Pfefferer Pink, Colterenzio","note":"Trentino-Alto Adige · Yellow Muscat, Merlot, Pinot Noir","alias":"PFEFFERER PINK, COLTERENZIO","ru":"","mass":"750 ml","cost":6450,"key":186,"id":313,"g":30,"by":0,"order":275,"printed":"Pfefferer Pink, Colterenzio"},{"card":2,"group":"Розовые вина","part":"Portugal","name":"Mare & Grill Vinho Verde Rose","note":"Vinho Verde · Espadeiro, Touriga Nacional","alias":"MARE & GRILL VINHO VERDE ROSE","ru":"","mass":"750 ml","cost":3900,"key":187,"id":314,"g":30,"by":0,"order":276,"printed":"Mare & Grill Vinho Verde Rose"},{"card":2,"group":"Розовые вина","part":"USA","name":"Crab & More Zinfandel","note":"California · Zinfandel","alias":"CRAB & MORE ZINFANDEL","ru":"","mass":"750 ml","cost":4500,"key":188,"id":315,"g":30,"by":0,"order":277,"printed":"Crab & More Zinfandel"},{"card":2,"group":"Красные вина","part":"France","name":"Coteaux Bourguignon Rouge, Domaines Dominique Piron","note":"Burgundy · Gamay","alias":"COTEAUX BOURGUIGNON ROUGE, DOMAINES DOMINIQUE PIRON","ru":"","mass":"750 ml","cost":6900,"key":189,"id":316,"g":31,"by":0,"order":278,"printed":"Coteaux Bourguignon Rouge, Domaines Dominique Piron"},{"card":2,"group":"Красные вина","part":"France","name":"Grand Conseiller Pinot Noir Bouchard Aine & Fils","note":"Burgundy · Pinot Noir","alias":"GRAND CONSEILLER PINOT NOIR BOUCHARD AINE & FILS","ru":"","mass":"750 ml","cost":6900,"key":190,"id":317,"g":31,"by":0,"order":279,"printed":"Grand Conseiller Pinot Noir Bouchard Aine & Fils"},{"card":2,"group":"Красные вина","part":"France","name":"Pommard, Bouchard Pere & Fils","note":"Burgundy · Pinot Noir","alias":"POMMARD, BOUCHARD PERE & FILS","ru":"","mass":"750 ml","cost":35000,"key":191,"id":318,"g":31,"by":0,"order":280,"printed":"Pommard, Bouchard Pere & Fils"},{"card":2,"group":"Красные вина","part":"France","name":"Chateau D'Arvigny Haut-Medoc AOC","note":"Bordeaux · Cabernet Sauvignon, Merlot, Cabernet Franc, Petit Verdot","alias":"CHATEAU D'ARVIGNY HAUT-MEDOC AOC","ru":"","mass":"375 ml","cost":5500,"key":192,"id":319,"g":31,"by":0,"order":281,"printed":"Chateau D'Arvigny Haut-Medoc AOC"},{"card":2,"group":"Красные вина","part":"France","name":"Chateau D'Arvigny Haut-Medoc AOC","note":"Bordeaux · Cabernet Sauvignon, Merlot, Cabernet Franc, Petit Verdot","alias":"CHATEAU D'ARVIGNY HAUT-MEDOC AOC","ru":"","mass":"750 ml","cost":9000,"key":192,"id":320,"g":31,"by":0,"order":282,"printed":"Chateau D'Arvigny Haut-Medoc AOC"},{"card":2,"group":"Красные вина","part":"France","name":"Chevalier D'Anthelme Cotes Du Rhone, Cellier Des Chartreux","note":"Southern Rhône · Grenache, Carignan, Mourvèdre, Cinsaut, Syrah","alias":"CHEVALIER D'ANTHELME COTES DU RHONE, CELLIER DES CHARTREUX","ru":"","mass":"750 ml","cost":5300,"key":194,"id":321,"g":31,"by":0,"order":283,"printed":"Chevalier D'Anthelme Cotes Du Rhone, Cellier Des Chartreux"},{"card":2,"group":"Красные вина","part":"France","name":"Chateauneuf Du Pape Telegramme","note":"Southern Rhône · Grenache, Syrah, Mourvèdre, Cinsaut","alias":"CHATEAUNEUF DU PAPE TELEGRAMME","ru":"","mass":"750 ml","cost":27000,"key":195,"id":322,"g":31,"by":0,"order":284,"printed":"Chateauneuf Du Pape Telegramme"},{"card":2,"group":"Красные вина","part":"Italy","name":"Amarone Della Valpolicella Classico Doc, Domini Veneti","note":"Veneto · Corvina Veronese, Corvinone, Rondinella","alias":"AMARONE DELLA VALPOLICELLA CLASSICO DOC, DOMINI VENETI","ru":"","mass":"750 ml","cost":17500,"key":196,"id":323,"g":31,"by":0,"order":285,"printed":"Amarone Della Valpolicella Classico Doc, Domini Veneti"},{"card":2,"group":"Красные вина","part":"Italy","name":"Valpolicella Classico Speri Bio","note":"Veneto · Corvina, Molinara, Rondinella","alias":"VALPOLICELLA CLASSICO SPERI BIO","ru":"","mass":"750 ml","cost":9200,"key":197,"id":324,"g":31,"by":0,"order":286,"printed":"Valpolicella Classico Speri Bio"},{"card":2,"group":"Красные вина","part":"Italy","name":"Briccotondo Barbera Fontanafredda","note":"Piedmont · Barbera","alias":"BRICCOTONDO BARBERA FONTANAFREDDA","ru":"","mass":"750 ml","cost":8200,"key":198,"id":325,"g":31,"by":0,"order":287,"printed":"Briccotondo Barbera Fontanafredda"},{"card":2,"group":"Красные вина","part":"Italy","name":"Barolo Mauro Molino","note":"Piedmont · Nebbiolo","alias":"BAROLO MAURO MOLINO","ru":"","mass":"750 ml","cost":23400,"key":199,"id":326,"g":31,"by":0,"order":288,"printed":"Barolo Mauro Molino"},{"card":2,"group":"Красные вина","part":"Italy","name":"Montepulciano D'Abruzzo DOC Riparosso, Dino Illuminati","note":"Abruzzo · Montepulciano","alias":"MONTEPULCIANO D'ABRUZZO DOC RIPAROSSO, DINO ILLUMINATI","ru":"","mass":"750 ml","cost":6300,"key":200,"id":327,"g":31,"by":0,"order":289,"printed":"Montepulciano D'Abruzzo DOC Riparosso, Dino Illuminati"},{"card":2,"group":"Красные вина","part":"Italy","name":"Brunello Di Montalcino DOCG Castello Banfi","note":"Tuscany · Sangiovese","alias":"BRUNELLO DI MONTALCINO DOCG CASTELLO BANFI","ru":"","mass":"375 ml","cost":11700,"key":201,"id":328,"g":31,"by":0,"order":290,"printed":"Brunello Di Montalcino DOCG Castello Banfi"},{"card":2,"group":"Красные вина","part":"Italy","name":"Brunello Di Montalcino DOCG Castello Banfi","note":"Tuscany · Sangiovese","alias":"BRUNELLO DI MONTALCINO DOCG CASTELLO BANFI","ru":"","mass":"750 ml","cost":21500,"key":201,"id":329,"g":31,"by":0,"order":291,"printed":"Brunello Di Montalcino DOCG Castello Banfi"},{"card":2,"group":"Красные вина","part":"Italy","name":"Sassi Chiusi","note":"Tuscany · Sangiovese, Merlot","alias":"SASSI CHIUSI","ru":"","mass":"750 ml","cost":14000,"key":203,"id":330,"g":31,"by":0,"order":292,"printed":"Sassi Chiusi"},{"card":2,"group":"Красные вина","part":"Italy","name":"Nipozzano Chianti Rufina Riserva DOCG","note":"Tuscany · Sangiovese, Malvasia Nera, Colorino, Merlot, Cabernet Sauvignon","alias":"NIPOZZANO CHIANTI RUFINA RISERVA DOCG","ru":"","mass":"375 ml","cost":6450,"key":204,"id":331,"g":31,"by":0,"order":293,"printed":"Nipozzano Chianti Rufina Riserva DOCG"},{"card":2,"group":"Красные вина","part":"Italy","name":"Nipozzano Chianti Rufina Riserva DOCG","note":"Tuscany · Sangiovese, Malvasia Nera, Colorino, Merlot, Cabernet Sauvignon","alias":"NIPOZZANO CHIANTI RUFINA RISERVA DOCG","ru":"","mass":"750 ml","cost":10100,"key":204,"id":332,"g":31,"by":0,"order":294,"printed":"Nipozzano Chianti Rufina Riserva DOCG"},{"card":2,"group":"Красные вина","part":"Italy","name":"Guidalberto, Tenuta San Guido","note":"Tuscany · Cabernet Sauvignon, Merlot, Sangiovese","alias":"GUIDALBERTO, TENUTA SAN GUIDO","ru":"","mass":"750 ml","cost":32200,"key":206,"id":333,"g":31,"by":0,"order":295,"printed":"Guidalberto, Tenuta San Guido"},{"card":2,"group":"Красные вина","part":"Italy","name":"Remole Rosso","note":"Tuscany · Cabernet Sauvignon, Sangiovese","alias":"REMOLE ROSSO","ru":"","mass":"750 ml","cost":4650,"key":207,"id":334,"g":31,"by":0,"order":296,"printed":"Remole Rosso"},{"card":2,"group":"Красные вина","part":"Italy","name":"Pietraluna Felline","note":"Puglia · Negroamaro","alias":"PIETRALUNA FELLINE","ru":"","mass":"750 ml","cost":8100,"key":208,"id":335,"g":31,"by":0,"order":297,"printed":"Pietraluna Felline"},{"card":2,"group":"Красные вина","part":"Spain","name":"Siglo Crianza, Bodegas Manzanos","note":"Rioja · Garnacha, Graciano, Tempranillo","alias":"SIGLO CRIANZA, BODEGAS MANZANOS","ru":"","mass":"750 ml","cost":4600,"key":209,"id":336,"g":31,"by":0,"order":298,"printed":"Siglo Crianza, Bodegas Manzanos"},{"card":2,"group":"Красные вина","part":"Spain","name":"Finca Resalso Ribera Del Duero DO","note":"Ribera del Duero · Tempranillo","alias":"FINCA RESALSO RIBERA DEL DUERO DO","ru":"","mass":"750 ml","cost":7200,"key":210,"id":337,"g":31,"by":0,"order":299,"printed":"Finca Resalso Ribera Del Duero DO"},{"card":2,"group":"Красные вина","part":"USA","name":"Crab & More Zinfandel","note":"California · Zinfandel","alias":"CRAB & MORE ZINFANDEL","ru":"","mass":"750 ml","cost":4500,"key":211,"id":338,"g":31,"by":0,"order":300,"printed":"Crab & More Zinfandel"},{"card":2,"group":"Красные вина","part":"USA","name":"Crossbarn Paul Hobbs Cabernet Sauvignon","note":"California · Cabernet Sauvignon","alias":"CROSSBARN PAUL HOBBS CABERNET SAUVIGNON","ru":"","mass":"750 ml","cost":32000,"key":212,"id":339,"g":31,"by":0,"order":301,"printed":"Crossbarn Paul Hobbs Cabernet Sauvignon"},{"card":2,"group":"Красные вина","part":"Argentina","name":"Malbec Luigi Bosca","note":"Mendoza · Malbec","alias":"MALBEC LUIGI BOSCA","ru":"","mass":"750 ml","cost":6000,"key":213,"id":340,"g":31,"by":0,"order":302,"printed":"Malbec Luigi Bosca"},{"card":2,"group":"Красные вина","part":"Chile","name":"Carolina Reserva Carmenere","note":"Cachapoal Valley · Carménère","alias":"CAROLINA RESERVA CARMENERE","ru":"","mass":"750 ml","cost":4500,"key":214,"id":341,"g":31,"by":0,"order":303,"printed":"Carolina Reserva Carmenere"},{"card":2,"group":"Красные вина","part":"Chile","name":"Vina Tarapaca Merlot","note":"Maipo Valley · Merlot","alias":"VINA TARAPACA MERLOT","ru":"","mass":"750 ml","cost":5300,"key":215,"id":342,"g":31,"by":0,"order":304,"printed":"Vina Tarapaca Merlot"},{"card":2,"group":"Красные вина","part":"Australia","name":"Camden Park Shiraz, Byrne Vineyards","note":"Barossa Valley · Shiraz","alias":"CAMDEN PARK SHIRAZ, BYRNE VINEYARDS","ru":"","mass":"750 ml","cost":4100,"key":216,"id":343,"g":31,"by":0,"order":305,"printed":"Camden Park Shiraz, Byrne Vineyards"},{"card":2,"group":"Красные вина","part":"South Africa","name":"KWV Classic Shiraz","note":"Western Cape · Shiraz","alias":"KWV CLASSIC SHIRAZ","ru":"","mass":"750 ml","cost":5800,"key":217,"id":344,"g":31,"by":0,"order":306,"printed":"KWV Classic Shiraz"},{"card":2,"group":"Красные вина","part":"Georgia","name":"Dugladze Kindzmarauli","note":"Kakheti · Saperavi","alias":"DUGLADZE KINDZMARAULI","ru":"","mass":"750 ml","cost":4100,"key":218,"id":345,"g":31,"by":0,"order":307,"printed":"Dugladze Kindzmarauli"}],"names":["Breakfast until 14:00","Starters","Cold Appetisers","Salads","Hot Appetisers","Pasta","Soups","Pizza, Focaccia & Bread","Charcoal Grill","Main Courses","Side Dishes","Desserts","Kids’ Menu","Beer","Fresh Juices","Mocktails","Milkshakes","Water","Homemade Drinks","Soft Drinks","Hot Drinks","Coffee","Tea","Signature Teas","Premium Teas","Herbal Tea","By the Glass","Champagne","Sparkling Wines","White Wines","Rosé Wines","Red Wines"],"crops":[[0.016575,0.09047,0.312155,0.25],[0.358195,0.096685,0.641805,0.259669],[0.69337,0.095994,0.974217,0.236878],[0.040516,0.325967,0.313076,0.484116],[0.353591,0.319751,0.637201,0.481354],[0.688766,0.312845,0.973297,0.470304],[0.027624,0.541436,0.309392,0.70511],[0.35267,0.527624,0.64733,0.712707],[0.679558,0.539365,0.977901,0.706492],[0.018416,0.774862,0.313996,0.956492],[0.357274,0.780387,0.635359,0.957873],[0.683241,0.773481,0.966851,0.947514],[0.035912,0.05663,0.322284,0.247928],[0.35175,0.054558,0.650092,0.25],[0.678637,0.062155,0.97698,0.236878],[0.026703,0.292127,0.325967,0.480663],[0.349908,0.299724,0.640884,0.481354],[0.662063,0.289365,0.977901,0.477901],[0.020258,0.518646,0.32965,0.72721],[0.356354,0.53384,0.639963,0.718923],[0.661142,0.520028,0.97698,0.72721],[0.03407,0.769337,0.315838,0.973066],[0.335175,0.757597,0.654696,0.974448],[0.674954,0.787983,0.963168,0.952348],[0.017495,0.047652,0.309392,0.225138],[0.344383,0.044199,0.652855,0.220994],[0.686924,0.043508,0.980663,0.218232],[0.017495,0.296961,0.3186,0.458564],[0.347145,0.286602,0.651934,0.470304],[0.687845,0.30732,0.976059,0.44337],[0.035912,0.531768,0.293738,0.71547],[0.356354,0.525552,0.651934,0.720994],[0.68232,0.542127,0.97698,0.707873],[0.016575,0.763122,0.305709,0.978591],[0.348987,0.786602,0.64825,0.964779],[0.674033,0.779006,0.98895,0.973066],[0.021179,0.05732,0.322284,0.221685],[0.356354,0.05663,0.64733,0.220994],[0.677716,0.051105,0.96593,0.220994],[0.016575,0.308011,0.31768,0.471685],[0.349908,0.305249,0.650092,0.459945],[0.674954,0.311464,0.985267,0.468923],[0.015654,0.558702,0.315838,0.708564],[0.349908,0.549724,0.650092,0.714088],[0.680479,0.552486,0.981584,0.708564],[0.014733,0.796271,0.320442,0.96547],[0.349908,0.793508,0.638122,0.967541],[0.674954,0.808011,0.984346,0.95511],[0.027624,0.058011,0.310313,0.247238],[0.357274,0.063536,0.638122,0.244475],[0.676796,0.062845,0.970534,0.232044],[0.025783,0.298343,0.311234,0.485497],[0.348066,0.314227,0.631676,0.459254],[0.656538,0.292127,0.972376,0.48826],[0.028545,0.542818,0.312155,0.70511],[0.341621,0.54558,0.622468,0.708564],[0.660221,0.531768,0.977901,0.722376],[0.028545,0.78453,0.321363,0.946823],[0.337937,0.781077,0.635359,0.963398],[0.662983,0.787983,0.968692,0.950276],[0.030387,0.060083,0.325046,0.244475],[0.355433,0.049724,0.631676,0.244475],[0.674954,0.072514,0.968692,0.23895],[0.018416,0.298343,0.314917,0.482044],[0.342541,0.301105,0.64733,0.468923],[0.684162,0.290746,0.965009,0.477901],[0.048803,0.560083,0.299263,0.68163],[0.345304,0.529006,0.642726,0.708564],[0.674954,0.526934,0.968692,0.70511],[0.037753,0.790055,0.3186,0.93232],[0.339779,0.773481,0.641805,0.948895],[0.674954,0.78453,0.967772,0.934392]]};
const src={parts18:'assets/parts18.webp',crisp:'assets/crisp.webp',"j14":"assets/14.jpg","j17":"assets/17.jpg","a11":"assets/a11.webp","a15":"assets/a15.webp","a17":"assets/a17.webp","a18":"assets/a18.webp","a19":"assets/a19.webp","a20":"assets/a20.webp","a22":"assets/a22.webp","a23":"assets/a23.webp","a25":"assets/a25.webp","a26":"assets/a26.webp","a27":"assets/a27.webp","a29":"assets/a29.webp","a30":"assets/a30.webp","a33":"assets/a33.webp","a34":"assets/a34.webp","a35":"assets/a35.webp","a37":"assets/a37.webp","a39":"assets/a39.webp","a40":"assets/a40.webp","a41":"assets/a41.webp","a48":"assets/a48.webp","a49":"assets/a49.webp","a52":"assets/a52.webp","a64":"assets/a64.webp","a65":"assets/a65.webp","a66":"assets/a66.webp","a75":"assets/a75.webp","a76":"assets/a76.webp","a8":"assets/a8.webp","a9":"assets/a9.webp","base":"assets/base.webp","bun":"assets/bun.webp","dining":"assets/dining.webp","f25":"assets/f25.webp","f26":"assets/f26.webp","f29":"assets/f29.webp","f39":"assets/f39.webp","f40":"assets/f40.webp","f41":"assets/f41.webp","f49":"assets/f49.webp","f52":"assets/f52.webp","fish":"assets/fish.webp","l0":"assets/l0.webp","l1":"assets/l1.webp","l2":"assets/l2.webp","l3":"assets/l3.webp","l4":"assets/l4.webp","l5":"assets/l5.webp","levitate":"assets/levitate.webp","logo":"assets/logo.webp","p11":"assets/p11.jpg","p15":"assets/p15.jpg","p17":"assets/p17.jpg","p18":"assets/p18.webp","p19":"assets/p19.webp","p20":"assets/p20.jpg","p22":"assets/p22.jpg","p23":"assets/p23.jpg","p25":"assets/p25.jpg","p26":"assets/p26.jpg","p27":"assets/p27.webp","p30":"assets/p30.jpg","p32":"assets/p32.webp","p33":"assets/p33.jpg","p34":"assets/p34.jpg","p35":"assets/p35.jpg","p37":"assets/p37.jpg","p39":"assets/p39.jpg","p40":"assets/p40.webp","p41":"assets/p41.jpg","p48":"assets/p48.webp","p49":"assets/p49.jpg","p64":"assets/p64.jpg","p65":"assets/p65.jpg","p66":"assets/p66.jpg","p75":"assets/p75.jpg","p76":"assets/p76.webp","p8":"assets/p8.jpg","p9":"assets/p9.webp","part":"assets/part.webp","pass":"assets/pass.webp","pizza":"assets/pizza.webp","plated":"assets/plated.webp","rest":"assets/rest.webp","salmon":"assets/salmon.webp","stage15":"assets/stage15.webp","stage17":"assets/stage17.webp","stage18":"assets/stage18.webp","stage19":"assets/stage19.webp","stage20":"assets/stage20.webp","stage22":"assets/stage22.webp","stage23":"assets/stage23.webp","stage29":"assets/stage29.webp","stage30":"assets/stage30.webp","stage32":"assets/stage32.webp","stage52":"assets/stage52.webp","stage75":"assets/stage75.webp","stage8":"assets/stage8.webp","stage9":"assets/stage9.webp","stone":"assets/stone.webp","sweets":"assets/sweets.webp","t11":"assets/t11.webp","t15":"assets/t15.webp","t17":"assets/t17.webp","t18":"assets/t18.webp","t19":"assets/t19.webp","t20":"assets/t20.webp","t22":"assets/t22.webp","t23":"assets/t23.webp","t25":"assets/t25.webp","t26":"assets/t26.webp","t27":"assets/t27.webp","t29":"assets/t29.webp","t30":"assets/t30.webp","t32":"assets/t32.webp","t33":"assets/t33.webp","t34":"assets/t34.webp","t35":"assets/t35.webp","t37":"assets/t37.webp","t39":"assets/t39.webp","t40":"assets/t40.webp","t41":"assets/t41.webp","t48":"assets/t48.webp","t49":"assets/t49.webp","t52":"assets/t52.webp","t64":"assets/t64.webp","t65":"assets/t65.webp","t66":"assets/t66.webp","t75":"assets/t75.webp","t76":"assets/t76.webp","t8":"assets/t8.webp","t9":"assets/t9.webp","trays":"assets/trays.webp","under":"assets/under.webp","garnish":"assets/garnish.webp","serving7":"assets/photo-7.webp","serving10":"assets/photo-10.webp","serving12":"assets/photo-12.webp","serving13":"assets/photo-13.webp","serving14":"assets/photo-14.webp","serving16":"assets/photo-16.webp","serving24":"assets/photo-24.webp","serving28":"assets/photo-28.webp","serving31":"assets/photo-31.webp","serving36":"assets/photo-36.webp","serving56":"assets/photo-56.webp"};
async function featuredParts(d){
 const result=[];
 const add=(pic,box,w,h,text,x,y,ratio=1)=>{
  result.push({pic,box:box.map((n,i)=>n*(i%2?pic.height/h:pic.width/w)),text,x,y,ratio});
 };
 if(d.id===52){
  const p=await load('pizza');
  const part=(box,t,x,y)=>add(p,box,1536,1024,t,x,y);
  part([796,99,714,212],'Prawns',222,200);
  part([39,449,696,165],'Salmon',158,248);
  part([808,415,684,224],'Squid',258,190);
 }else{
  const [p,fillet]=await Promise.all([load('salmon'),load('fish')]);
  add(fillet,[0,0,310,324],310,324,'Grilled salmon',191,214);
  add(p,[104,92,473,422],1254,1254,'Cucumber',152,216);
  add(p,[675,95,490,458],1254,1254,'Oyster mushrooms',236,170);
 }
 return result;
}
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const arrow=icon('M9 5l7 7-7 7'),stack=icon('M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5');
const money=v=>String(v).replace(/(\d)(?=(\d{3})+$)/g,'$1 ')+' ₽';
const cost=(d,num=1)=>(d.by?'from ':'')+money(d.cost*num);
const measure=d=>(d.by?'from ':'')+d.mass+(d.by?' · '+money(d.by)+' per 100 g':'');
const ordered=menu.filter(d=>!d.archived).sort((a,b)=>a.order-b.order);
const clean=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/shrimp/g,'prawn').replace(/eggplant/g,'aubergine').replace(/zucchini/g,'courgette').replace(/arugula/g,'rocket').replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/ши+таки/g,'шитаки').replace(/стейк[а-я]*/g,'стейк').replace(/кревет[а-я]*/g,'кревет').replace(/лосос[а-я]*/g,'лосос').replace(/кури[а-я]*/g,'кури').replace(/цыплен[а-я]*/g,'кури').replace(/гриб[а-я]*/g,'гриб').replace(/рыб[а-я]*/g,'рыб').replace(/руккол/g,'рукол').replace(/цу[к]+ини/g,'цукини').replace(/помидор[а-я]*/g,'томат').replace(/томат[а-я]*/g,'томат').trim();
const aliases={26:'ukha',29:'salmon steak fish',28:'fish',39:'steak fillet',40:'rib eye',41:'lamb chops',49:'salmon',52:'seafood'};
const searchIndex=menu.map(d=>clean([d.name,d.note,d.printed,d.part,names[d.g],d.ru,d.alias,d.mass,d.card===2?'wine':d.card===1?'bar drinks':'',names[d.g]==='Fresh Juices'?'juice':'',aliases[d.id],d.caption].join(' ')));
let bag={};
try{const obj=JSON.parse(sessionStorage.getItem('pp-choice-1')||'{}');
 bag=Object.fromEntries(Object.entries(obj).filter(([id,n])=>menu[id]&&!menu[id].archived&&Number.isInteger(n)&&n>0&&n<=99))}catch{}
const save=()=>{try{sessionStorage.setItem('pp-choice-1',JSON.stringify(bag))}catch{}};
const chosen=()=>menu.filter(d=>bag[d.id]);
function total(){
 const all=chosen(),sum=all.reduce((a,d)=>a+bag[d.id]*d.cost,0),num=all.reduce((a,d)=>a+bag[d.id],0),min=all.some(d=>d.by);
 return {sum:(min?'from ':'')+money(sum),num,min};
}
const cache=new Map();
function load(k){
 if(!cache.has(k)){
 // Reuse the serving photo already loading in the feed. Keep a decoded image for the renderer.
 const pending=(async()=>{
  const existing=Array.from(document.images).find(el=>el.getAttribute('src')===src[k]);
  if(existing){
   existing.loading='eager';
   try{
    await existing.decode();
    if(typeof createImageBitmap==='function'){
     try{return await createImageBitmap(existing)}catch{}
    }
    return existing
   }catch{}
  }
  if(typeof createImageBitmap==='function'&&!src[k].startsWith('data:')&&location.protocol!=='file:'){
   try{
    const reply=await fetch(src[k],{cache:'force-cache'});
    if(reply.ok)return await createImageBitmap(await reply.blob());
   }catch{}
  }
  const a=new Image();a.src=src[k];await a.decode();return a
 })();
 cache.set(k,pending);pending.catch(()=>cache.delete(k));
 if(cache.size>12)cache.delete(cache.keys().next().value);
 }
 return cache.get(k);
}
// Source-space silhouettes on the 1050 x 700 serving photos. The table and plate stay fixed.
const lifts={
 16:{
  path:'M355 340L353 329L377 322L393 313L409 296L426 289L455 282L492 279L530 283L541 290L540 301L570 297L611 300L623 309L654 310L662 347L663 370L659 381Q672 425 648 434L579 421L561 418L525 414L496 400L480 402L444 391L398 372Q351 365 355 340Z M375 325Q310 302 284 309L284 313L366 328Z M460 309Q414 268 372 260L372 264Q424 280 453 310Z M543 268L545 266L560 302L555 303Z',
  box:[270,248,408,204],shift:[-32,-179],turn:-.063,
  slot:0,shadow:'#291806'
 },
 28:{
  path:'M309 280Q311 250 324 254Q347 258 348 239L382 225Q449 188 536 182L636 174L673 176L677 191Q672 218 697 259L679 275L653 287L575 297L533 295L488 299L449 295L392 294L359 288L306 290Z',
  box:[258,161,450,157],shift:[-54,-137],turn:.056,
  slot:1,shadow:'#49290e'
 },
 36:{
  path:'M390 277Q429 228 500 201Q563 171 573 225L578 250Q626 227 647 263Q677 302 652 354Q629 407 570 425Q494 440 461 386L445 360L447 340Q401 337 390 307Z',
  box:[378,179,301,261],shift:[-46,-155],turn:-.08,
  slot:2,shadow:'#55250c'
 }
};
async function rising(d){
 const [photo,garnish]=await Promise.all([load(d.photo),load('garnish')]),spec=lifts[d.id],shape=new Path2D(spec.path);
 const [x,y,w,h]=spec.box,[dx,dy]=spec.shift;
 const piece=buffer(w,h),layer=piece.getContext('2d');
 layer.translate(-x,-y);layer.clip(shape);layer.drawImage(photo,0,0);
 const table=buffer(1050,700),g=table.getContext('2d');
 g.drawImage(photo,0,0);
 // The backing sheet supplies only the occluded area. Feather beyond the silhouette
 // so that the original rim, plate and reflections stay registered throughout.
 const patch=buffer(1050,700),m=patch.getContext('2d');
 m.lineJoin='round';m.lineCap='round';m.fill(shape);
 if(d.id===28){m.beginPath();m.ellipse(510,222,186,82,0,0,7);m.fill()}
 for(let i=12;i>=1;i--){
  m.lineWidth=i*3+5;m.globalAlpha=.04+(12-i)*.024;m.stroke(shape)
 }
 m.globalAlpha=1;m.globalCompositeOperation='source-in';
 const row=garnish.height/3;
 m.drawImage(garnish,0,spec.slot*row,garnish.width,row,0,0,1050,700);
 g.drawImage(patch,0,0);patch.width=0;
 const shade=g.createRadialGradient(x+w*.5,y+h*.54,0,x+w*.5,y+h*.54,w*.55);
 shade.addColorStop(0,spec.shadow+'55');shade.addColorStop(1,spec.shadow+'00');
 g.fillStyle=shade;g.fillRect(0,0,1050,700);
 const grain=d.id===16?null:dotTexture();
 return function paint(c,p,t){
  const u=soft(p),k=c.canvas.width/1050;
  c.save();c.scale(k,k);c.drawImage(table,0,0);
  c.save();c.translate(x+w/2+dx*u,y+h/2+dy*u);
  c.rotate(spec.turn*u);c.scale(1+.055*u,1+.03*u);
  c.shadowColor='rgba(36,15,4,'+(.34*u)+')';c.shadowBlur=k*(4+24*u);c.shadowOffsetY=k*(3+18*u);
  c.drawImage(piece,-w/2,-h/2);c.restore();
  if(p<.19){c.save();c.globalAlpha=1-soft(p/.19);c.drawImage(photo,0,0);c.restore()}
  c.scale(1050/390,1050/390);
  if(grain){c.save();c.translate(217,118);vapour(c,grain,65,t,.49*u);c.restore()}
  labelBar(c,d.caption,230,soft((p-.27)/.59));c.restore()
 }
}
// A soft pool of light follows the actual plating, including cold dishes without heat.
const highlights={
 7:[.34,.36,.56,.52],8:[.29,.34,.65,.59],10:[.37,.42,.59,.35],
 13:[.58,.46,.38,.42],23:[.41,.4,.58,.54],24:[.61,.58,.47,.74]
};
async function spotlight(d){
 const photo=await load(d.photo),[ax,ay,bx,by]=highlights[d.id];
 return function paint(c,p,t){
  const k=c.canvas.width/390,u=soft(p),f=soft(t);
  const x=(ax+(bx-ax)*f)*390,y=(ay+(by-ay)*f)*260;
  c.save();c.scale(k,k);c.drawImage(photo,0,0,390,260);
  const shade=c.createRadialGradient(x,y,24,x,y,155);
  shade.addColorStop(0,'rgba(255,230,176,.09)');shade.addColorStop(.4,'rgba(36,18,8,0)');shade.addColorStop(1,'rgba(26,16,10,.56)');
  c.globalAlpha=u;c.fillStyle=shade;c.fillRect(0,0,390,260);
  c.save();c.translate(x,y);glint(c,f,.24*u);c.restore();
  c.globalAlpha=1;labelBar(c,d.caption,230,soft((p-.2)/.58));c.restore()
 }
}

const stacks={20:[0,1,2,3,4,5],23:[6,3,2,7,8,9],24:[10,11,12,13,14,15],56:[0,16,17,18,19,20]};
async function separate(d){
 const [photo,parts]=await Promise.all([load(d.photo),load('parts18')]);
 const labels=d.caption.split(' · '),ids=stacks[d.id];
 const rows=[[91,160],[350,141],[582,168],[835,157],[1080,171],[1344,164]];
 return (c,p,t)=>{
  const k=c.canvas.width/390,u=soft(p);
  c.save();c.scale(k,k);c.drawImage(photo,0,0,390,260);
  c.fillStyle='rgba(20,12,6,'+(.78*soft(p/.63))+')';c.fillRect(0,0,390,260);
  ids.forEach((id,i)=>{
   const v=soft((p-.021*i)/.84),x=195-88*v,y=138+(23+i*42-138)*v;
   const [sy,sh]=rows[Math.floor(id/4)],w=(d.id===56?[78,97,103,133,145,167][i]:[84,88,83,86,80,82][i])*(.78+.22*v);
   c.save();c.globalAlpha=soft(p/.42);c.shadowBlur=6*k;c.shadowColor='#180d08aa';c.shadowOffsetY=3*k;
   c.drawImage(parts,id%4*256,sy,256,sh,x-w/2,y-22,w,44);
   if([7,8,15,19].includes(id)){
    for(let j=0;j<12;j++){
     const f=(j*.37+t*1.6)%1;
     c.fillStyle=id===8?'#fff5cd':id===19?'#e34917':'#efb447';c.globalAlpha=u*Math.sin(f*Math.PI);
     c.beginPath();c.ellipse(x+Math.sin(j*31)*w*.42,y+f*f*25,1.3,1.5+f,0,0,7);c.fill()
    }
   }
   c.restore();c.save();c.globalAlpha=soft((p-.45-i*.023)/.37);
   c.fillStyle='#ffdc9d';c.fillRect(190,y,19,1);c.beginPath();c.arc(190,y,2,0,7);c.fill();
   c.fillStyle='#fff9ef';c.font='500 15px Arial';c.textBaseline='middle';
   const lines=labels[i].replace('Honey mustard dressing','Honey mustard|dressing').split('|');
   lines.forEach((v,j)=>c.fillText(v,218,y+(j-(lines.length-1)/2)*16,162));c.restore()
  });c.restore()
 }
}

async function makeScene(d){
 if([9,11].includes(d.id))return tasting(d);
 if(stacks[d.id])return separate(d);
 if(lifts[d.id])return rising(d);
 if(highlights[d.id])return spotlight(d);
 if(isLive(d))return living(d);
 
 return film(d);
}
async function standardParts(d){
 const key=i=>i>=72?'pizza':'l'+Math.floor(i/12);
 const layers=Object.fromEntries(await Promise.all([...new Set(d.textures.map(key))].map(async k=>[k,await load(k)])));
 return d.textures.map(id=>{
  const pic=layers[key(id)];
  if(id===72)return {pic,box:[796*pic.width/1536,99*pic.height/1024,714*pic.width/1536,212*pic.height/1024]};
  const [l,t,r,b]=crops[id];
  return {pic,box:[l*pic.width,t*pic.height,(r-l)*pic.width,(b-t)*pic.height]}
 });
}
const limited=window.matchMedia('(prefers-reduced-motion: reduce)');
const stillSrc=id=>src[menu[id].photo];
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const main=$('main'),rail=$('#rail'),bar=$('#bar'),dialog=$('dialog'),input=$('input'),dock=$('#dock');
const cross=icon('M5 5l14 14M19 5 5 19'),plus=icon('M5 12h14M12 5v14'),expand=icon('M5 19 18 6M6 6h12v12');
const picture=d=>!!d.photo,motion=picture;
const desc=d=>d.note||'';
const title=g=>g===0?'Breakfast':names[g];
const groups=i=>[...new Set(ordered.filter(d=>(d.card||0)===i).map(d=>d.g))];
const button=(a,i,label,cls='',aria='')=>'<button data-a="'+a+'" data-i="'+i+'" class="'+cls+'"'+(aria?' aria-label="'+aria.replaceAll('"','&quot;')+'"':'')+'>'+label+'</button>';
let tab=0,sections=[],active=-1,tick=0,selected=0,count=1,stop=()=>{},returnY=0;
function add(d){
 return button('plus',d.id,bag[d.id]?'✓ '+bag[d.id]:plus,'add'+(bag[d.id]?' picked':''),'Add to my list — '+d.name+' '+d.mass)
}
function photo(d,detail=false){
 return '<span class="photo'+(detail?' near':'')+'" '+(motion(d)?'data-scene="'+d.id+'"':'')+'><img '+(detail||d.id===75||d.id===76?'fetchpriority="high" ':'loading="lazy" ')+'decoding="async" src="'+stillSrc(d.id)+'" alt="">'+(detail?'':'<i>'+(motion(d)?stack:expand)+'</i>')+'</span>'
}
function dish(d){
 if(d.id===126)return '<p class="extra">'+d.name+' · '+d.mass+' · '+cost(d)+'</p>';
 const pic=picture(d),meta=[measure(d),d.noDiscount?'No discounts':''].filter(Boolean).join(' · ');
 return '<article class="'+(pic?'card':'row')+'">'+button('open',d.id,
  (pic?photo(d):'')+'<span class="caption"><span class="info"><span class="name">'+d.name+'</span>'+
  (desc(d)?'<span class="desc">'+desc(d)+'</span>':'')+'<small>'+meta+'</small></span><strong>'+cost(d)+'</strong></span>','open')+add(d)+'</article>'
}
function drink(items){
 const d=items[0];
 return '<article class="drink">'+button('open',d.id,'<span class="name">'+d.name+'</span>'+[d.ru,d.note].filter(Boolean).map(x=>'<small>'+x+'</small>').join(''),'info')+
 '<div>'+items.map(x=>'<div class="size">'+button('open',x.id,'<span>'+x.mass+'</span><strong>'+cost(x)+'</strong>')+add(x)+'</div>').join('')+'</div></article>'
}
function block(rows){
 if(rows[0].card){
  const sets=[];
  for(const d of rows)if(sets.at(-1)?.[0].key===d.key)sets.at(-1).push(d);else sets.push([d]);
  return sets.map(drink).join('')
 }
 const cards=rows.filter(picture);
 return (cards.length?'<div class="grid">'+cards.map(dish).join('')+'</div>':'')+rows.filter(d=>!picture(d)).map(dish).join('')
}
function section(g,rows){
 const n=names[g],note=n==='Coffee'?'Plant-based milk +80 ₽':['Tea','Herbal Tea','Signature Teas','Premium Teas'].includes(n)?'Ginger, mint or thyme with tea, each 80 ₽':'';
 const parts=[...new Set(rows.map(d=>d.part))];
 return '<section id="g'+g+'" data-g="'+g+'"><h2>'+title(g)+(g===0?'<span>until 14:00</span>':'')+'</h2>'+
 (note?'<p class="extra">'+note+'</p>':'')+parts.map(p=>(p?'<h3>'+p+'</h3>':'')+block(rows.filter(d=>d.part===p))).join('')+'</section>'
}
function render(){
 observer.disconnect();for(const el of visible.keys())drop(el);
 const query=input.value.trim(),term=clean(query);
 const rows=ordered.filter(d=>query?term&&term.split(' ').every(w=>searchIndex[d.id].includes(w)):(d.card||0)===tab);
 const gs=[...new Set(rows.map(d=>d.g))];
 all('#tabs button').forEach(b=>b.setAttribute('aria-pressed',!query&&+b.dataset.i===tab));
 rail.innerHTML=gs.map(g=>button('goto',g,title(g))).join('');
 main.innerHTML=gs.map(g=>section(g,rows.filter(d=>d.g===g))).join('')||'<p class="empty">No matches. Try another dish or ingredient.</p>';
 sections=all('main section');active=-1;
 all('main [data-scene]').forEach(el=>observer.observe(el));
 sync();schedule()
}
// Keep only nearby scenes alive. The underlying photo stays visible until the first frame is ready.
const visible=new Map();
function drop(el){
 const state=visible.get(el);if(state?.canvas){state.canvas.width=0;state.canvas.remove()}
 visible.delete(el)
}
function canvasFor(el){
 const c=document.createElement('canvas');
 c.width=Math.min(1200,Math.ceil(el.clientWidth*Math.min(devicePixelRatio,3)/3)*3);c.height=c.width*2/3;
 el.append(c);return c
}
const observer=new IntersectionObserver(entries=>{
 for(const {target:el,isIntersecting} of entries){
  if(!isIntersecting||!el.isConnected||limited.matches){drop(el);continue}
  if(visible.has(el))continue;
  if(el.dataset.scene==='32')el.classList.add('near');
  const state={last:-1};visible.set(el,state);
  makeScene(menu[+el.dataset.scene]).then(paint=>{
   if(visible.get(el)!==state)return;
   state.canvas=canvasFor(el);state.paint=paint;schedule()
  }).catch(()=>drop(el))
 }
},{rootMargin:'100px 0px'});
function frame(){
 tick=0;if(dialog.open)return;
 const edge=bar.getBoundingClientRect().bottom;
 let g=sections[0]?.dataset.g;
 for(const el of sections){if(el.getBoundingClientRect().top>edge+50)break;g=el.dataset.g}
 if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-3)g=sections.at(-1)?.dataset.g;
 if(g!==undefined&&g!==active){
  active=g;
  for(const b of rail.children){
   const on=b.dataset.i===g;b.setAttribute('aria-pressed',on);
   if(on)rail.scrollTo({left:b.offsetLeft-(rail.clientWidth-b.offsetWidth)/2,behavior:limited.matches?'instant':'smooth'})
  }
 }
 const h=innerHeight;
 for(const [el,state] of visible){
  if(!state.paint)continue;
  const r=el.getBoundingClientRect(),y=(r.top+r.height*.5)/h;
  const t=Math.max(0,Math.min(1,(.78-y)/.67));
  const p=Math.min(1,t*2.95,(1-t)*2.95,Math.max(0,scrollY/100));
  if(Math.abs(state.last-t)<.001&&state.p===p)continue;
  state.last=t;state.p=p;state.canvas.hidden=p<=0;
  if(p>0)state.paint(state.canvas.getContext('2d'),p,t)
 }
}
function schedule(){if(!tick)tick=requestAnimationFrame(frame)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
limited.addEventListener('change',()=>{for(const el of all('main [data-scene]')){drop(el);observer.unobserve(el);observer.observe(el)}});
function sync(){
 const {num,sum}=total();
 dock.hidden=!num;dock.innerHTML='<span>My list <b>'+num+'</b></span>'+sum;
 all('main .add').forEach(b=>{const n=bag[b.dataset.i];b.classList.toggle('picked',!!n);b.innerHTML=n?'✓ '+n:plus})
}
function change(i,n){
 const value=Math.min(99,(bag[i]||0)+n);
 if(value>0)bag[i]=value;else delete bag[i];
 save();sync()
}
const closeBtn=button('close',0,cross,'close','Close');
function show(html,cls){
 stop();stop=()=>{};
 dialog.className=cls;dialog.innerHTML=html;
 if(!dialog.open){
  returnY=scrollY;document.documentElement.classList.add('locked');dialog.showModal()
 }
 dialog.scrollTop=0;dialog.setAttribute('tabindex','-1');dialog.focus({preventScroll:true})
}
function close(){
 if(!dialog.open)return;
 stop();stop=()=>{};dialog.close();dialog.replaceChildren();
 document.documentElement.classList.remove('locked');scrollTo(0,returnY);schedule()
}
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)close()}});
function panel(name,html,footer=''){
 show('<div class="panelHead"><h2 id="modalName">'+name+'</h2>'+closeBtn+'</div><div class="panelBody">'+html+'</div>'+footer,'panel')
}
function picker(){
 panel('Sections', ['Food','Bar','Wine'].map((name,i)=>'<h3>'+name+'</h3>'+groups(i).map(g=>button('goto',g,names[g]+arrow,'link')).join('')).join(''))
}
function quantity(i,n){
 return '<div class="qty">'+button('minus',i,'−','','Remove one')+'<span>'+n+'</span>'+button('plus',i,'+','','Add one')+'</div>'
}
function basket(wait=false){
 const {num,sum,min}=total(),y=$('.panelBody')?.scrollTop||0;
 panel(wait?'For your server':'My list',num?chosen().map(d=>'<div class="entry"><div class="info"><span class="name">'+(wait?bag[d.id]+' × ':'')+
 (d.g===8&&d.part!=='Steaks'?d.part+' · ':'')+d.name+'</span><small>'+measure(d)+(d.noDiscount?' · No discounts':'')+'</small><strong>'+cost(d,bag[d.id])+'</strong></div>'+(wait?'':quantity(d.id,bag[d.id]))+'</div>').join('')+
 '<div class="total">Total <strong>'+sum+'</strong></div>'+(min?'<p>Prices for items sold by weight are based on the minimum portion. The final price depends on actual weight.</p>':'')+
 '<p>'+(wait?'Show this screen to your server.':'Your list is saved in this tab. Please order with your server.')+'</p>':'<p>Tap + next to an item to add it here.</p>',
 num?'<footer>'+button(wait?'bag':'wait',0,wait?'Edit list':'Show to server','primary')+'</footer>':'');
 if(!wait)$('.panelBody').scrollTop=y
}
function detail(i){
 selected=i;count=1;
 const d=menu[i],animated=motion(d),pic=picture(d);
 const options=d.card?ordered.filter(x=>x.card===d.card&&x.key===d.key&&x.g===d.g):[];
 const note=[d.ru,desc(d)].filter(Boolean).join(' · ');
 show('<div class="detailHead"><span>'+[names[d.g],d.part].filter(Boolean).join(' · ')+'</span>'+closeBtn+'</div><div class="inside"><div class="pin">'+(pic?photo(d,true):'')+
 '<div class="text"><h2 id="modalName">'+d.name+'</h2>'+
 '<div class="facts">'+measure(d)+(d.noDiscount?' · No discounts':'')+'</div>'+
 (note?'<p>'+note+'</p>':'')+
 (options.length>1?'<div class="variants">'+options.map(x=>button('open',x.id,x.mass+' · '+cost(x),x.id===i?'on':'')).join('')+'</div>':'')+
 '</div></div>'+(animated?'<div class="travel"></div>':'')+'</div>'+
 '<footer>'+quantity(i,count)+button('commit',i,'Add to list · '+cost(d),'primary')+'</footer>', 'detail'+(pic?' withPic':''));
 if(animated)wireDetail(d)
}
const taughtKey='pp-swipe-understood';
let taught=false;
try{taught=sessionStorage.getItem(taughtKey)==='1'}catch{}
function teach(){
 if(taught)return;
 taught=true;
 try{sessionStorage.setItem(taughtKey,'1')}catch{}
}
const hand='<span class="swipeHint" aria-hidden="true">'+
 '<svg viewBox="0 0 42 86"><path class="chevrons" d="m15 12 6-6 6 6m-12 62 6 6 6-6"/>'+
 '<g class="hand"><circle cx="18" cy="33" r="6" opacity=".48"/>'+
 '<path d="M15.5 46V33a2.5 2.5 0 0 1 5 0v9-3a2.5 2.5 0 0 1 5 0v4-2a2.5 2.5 0 0 1 5 0v4-1a2.5 2.5 0 0 1 5 0v7q0 5-4 9H18l-10-12c-2-2.6.7-5.3 3.2-3.5l4.3 3.5z"/></g></svg></span>';
function wireDetail(d){
 const inside=$('.inside'),pin=$('.pin'),el=$('dialog .photo'),travel=$('.travel');
 let dead=false,anim=0,paint,canvas,progress=0,manual=false,drag=null;
 function size(){inside.style.height=pin.offsetHeight+'px'}
 const ro=new ResizeObserver(size);ro.observe(pin);size();
 const distance=()=>Math.max(1,travel.offsetHeight);
 function draw(p){
  progress=p;
  if(!paint)return;
  canvas.hidden=p<=0;
  if(p>0)paint(canvas.getContext('2d'),p,[9,11].includes(d.id)?p:p*.59);
 }
 function dismiss(){
  if(!manual){
   manual=true;cancelAnimationFrame(anim);
   el.querySelector('.swipeHint')?.remove();
   draw(Math.min(1,Math.max(0,inside.scrollTop/distance())))
  }
 }
 function update(){
  dismiss();
  if(inside.scrollTop>3)teach();
  draw(Math.min(1,Math.max(0,inside.scrollTop/distance())))
 }
 // A single short lift suggests the direction without playing the full animation.
 function hint(){
  if(taught||manual||dead||limited.matches)return;
  el.insertAdjacentHTML('beforeend',hand);
  const start=performance.now()+500;
  function step(now){
   if(dead||manual)return;
   if(now>=start){
    const t=Math.min(1,(now-start)/1150);
    draw((d.id===11?.09:isLive(d)?.38:.23)*Math.sin(t*Math.PI)**2);
    if(t===1){draw(0);return}
   }
   anim=requestAnimationFrame(step);
  }
  anim=requestAnimationFrame(step)
 }
 inside.addEventListener('pointerdown',dismiss,{passive:true});
 inside.addEventListener('wheel',dismiss,{passive:true});
 inside.onscroll=update;
 el.tabIndex=0;
 el.setAttribute('role','group');
 el.setAttribute('aria-label','Ingredients. Swipe up or down or use the arrow keys.');
 el.ondragstart=e=>e.preventDefault();
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  dismiss();
  drag={id:e.pointerId,y:e.clientY,top:inside.scrollTop};
  el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const delta=drag.y-e.clientY;
  if(Math.abs(delta)>3)teach();
  inside.scrollTop=drag.top+delta;
 };
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{drag=null};
 dialog.onkeydown=e=>{
  if(e.target.closest('button'))return;
  const k=e.key,step=distance()/6;
  if(!['ArrowUp','ArrowDown','Home','End'].includes(k))return;
  e.preventDefault();dismiss();teach();
  inside.scrollTop=k==='Home'?0:k==='End'?distance():inside.scrollTop+(k==='ArrowDown'?step:-step)
 };
 stop=()=>{
  dead=true;cancelAnimationFrame(anim);ro.disconnect();inside.onscroll=null;dialog.onkeydown=null;
  if(canvas)canvas.width=0
 };
 makeScene(d).then(fn=>{
  if(dead)return;
  canvas=canvasFor(el);paint=fn;draw(progress);hint()
 }).catch(()=>{
  if(dead)return;
  travel.hidden=true;el.removeAttribute('data-scene');el.removeAttribute('tabindex');
  el.removeAttribute('role');el.removeAttribute('aria-label');dialog.onkeydown=null
 })
}
function reset(i){
 tab=i;input.value='';$('#searchBox').hidden=true;$('.tools').hidden=false;
 render();scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b)return;
 const i=+b.dataset.i,a=b.dataset.a;
 if(a==='close')close();
 if(a==='open')detail(i);
 if(a==='tab')reset(i);
 if(a==='bag'||a==='wait')basket(a==='wait');
 if(a==='sections')picker();
 if(a==='goto'){
  close();const target=menu.find(d=>d.g===i).card||0;
  if(tab!==target||!$('#searchBox').hidden)reset(target);
  $('#g'+i).scrollIntoView({behavior:limited.matches?'instant':'smooth',block:'start'})
 }
 if(a==='find'){
  $('.tools').hidden=true;$('#searchBox').hidden=false;
  input.focus({preventScroll:true});scrollTo(0,$('header').offsetHeight)
 }
 if(a==='clear')reset(tab);
 if(a==='commit'){change(selected,count);close()}
 if(a==='plus'||a==='minus'){
  const n=a==='plus'?1:-1;
  if(dialog.open&&dialog.classList.contains('detail')){
   count=Math.min(99,Math.max(1,count+n));$('.qty span').textContent=count;
   $('dialog .primary').textContent='Add to list · '+cost(menu[selected],count)
  }else{
   change(i,n);if(dialog.open)basket()
  }
 }
});
input.oninput=()=>{render();scrollTo(0,$('header').offsetHeight)};
input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();reset(tab)}if(e.key==='Enter')input.blur()};
render();

})();
