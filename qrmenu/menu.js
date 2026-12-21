(()=>{
"use strict";
// Image-space rig. Coordinates of the stage never change as food rises.

async function film(d){
 const id=d.id,b=id===32;
 const [photo,parts,pad,room,bun]=await Promise.all([
  load(d.photo),b?load('levitate'):d.layers?standardParts(d):featuredParts(d),
  load('stage'+id),load('dining'),b?load('bun'):null
 ]);
 const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const mix=(a,b,t)=>a+(b-a)*t;
 let rig=[];
 // Entry: texture, starting bounds, destination centre and dimensions, rotation.
 if(b){
  const slots=[[8,0,606,282],[8,287,580,179],[8,471,570,183],[8,659,576,139],[8,803,628,148],[8,956,562,199]];
  const starts=[[202,188,448,218],[202,355,422,146],[226,381,400,89],[240,432,411,66],[219,471,415,60],[209,474,461,160]];
  const ends=[[119,58,174,84,-.045],[124,130,165,49,.028],[120,187,172,54,-.025],[125,233,163,36,.036],[120,273,171,38,-.035],[119,326,160,52,.012]];
  rig=slots.map((box,i)=>({pic:parts,box,start:starts[i],end:ends[i],text:['Булочка','Сыр','Говяжья котлета','Томаты','Салат','Булочка'][i]}));
  rig[0].pic=bun;rig[0].box=[0,0,448,218];
 }else{

  rig=choreography[id].map(([i,x,y,w,h,ey,ew,eh],j)=>({
   ...parts[i],start:[x*12-w/.65,y*8-h/.65,w/.325,h/.325],
   end:[121+(j%2?4:-3),ey,ew,eh,id===29&&!i?-.94:(j%2?.044:-.039)]
  }));
 }
 const showcase={
  29:[[194,54,143,147,-.92],[90,115,67,53,-.11],[283,111,85,68,.10]],
  52:[[115,23,105,43,.07],[101,73,158,43,-.11],[268,24,128,34,-.03],[285,73,144,42,.12]]
 };
 return function paint(c,p,t=0,hero=false){
  const scale=c.canvas.width/390,H=c.canvas.height/scale;
  const u=smooth(p),lift=smooth(p/.19);
  const F=hero?Math.max(260,H-48):H;
  const width=390;
  const ph=width*2/3,X=0,top=F-ph,unit=width/1200;
  const stackHeight=b?F*.80:Math.max(F*.55,F-ph*.71);
  c.save();c.scale(scale,scale);
  c.fillStyle='#160f0c';c.fillRect(0,0,390,H);
  c.drawImage(room,0,0,room.width,room.height*.80,0,0,390,Math.max(1,F));
  function fade(y,dy,from,to){
   const g=c.createLinearGradient(0,y,0,y+dy);
   g.addColorStop(0,from);g.addColorStop(1,to);
   c.fillStyle=g;c.fillRect(0,y,390,dy+.5)
  }
  if(!b){
   fade(0,top+1,'#180f0900','#412a1f');
   c.drawImage(lift?pad:photo,X,top,width,ph);
   if(lift&&lift<1){c.globalAlpha=1-lift;c.drawImage(photo,X,top,width,ph);c.globalAlpha=1}
   fade(top-.6,ph*.115,'#412a1f','#412a1f00');
  }else{
   if(lift){c.globalAlpha=lift;c.drawImage(pad,X,top,width,ph)}
   if(lift<1){c.globalAlpha=1-lift;c.drawImage(photo,X,top,width,ph)}
   c.globalAlpha=1;
  }
  if(hero){fade(F-35,36,'#19120e00','#19120e');c.fillStyle='#19120e';c.fillRect(0,F,390,H-F)}
  else{fade(0,31,'#160f0c','#160f0c00');fade(H-25,26,'#160f0c00','#160f0c')}
  if(!lift){c.restore();return}
  const poses=rig.map(({start:[x,y,w,h],end},i)=>{
   const [tx,ty,tw,th,r]=hero&&!b?showcase[id][i]:end;
   const move=smooth((p-.021*i)/.86),arc=Math.sin(move*Math.PI);
   const targetY=hero&&!b?ty*F/319+7:ty*stackHeight/(b?351:id===8?272:281);
   const size=hero&&!b?Math.min(1,F/312):Math.min(1.05,stackHeight/(b?350:273));
   const widthFactor=Math.min(b?1:1.04,size+.12);
   return {x:mix(X+(x+w/2)*unit,tx,move)+arc*(i%2?7:-7),y:mix(top+(y+h/2)*unit,targetY,move)-arc*8,w:mix(w*unit,tw*widthFactor,move),h:mix(h*unit,th*size,move),angle:r*move+arc*(i%2?.052:-.052)}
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
   if(b&&i===0)c.drawImage(photo,516,0,22,279,-a.w*.048,-a.h*1.35,a.w*.038,a.h*.985);
   c.restore()
  }
  if(!hero&&p>.55){
   const ymin=Math.max(0,top-66),ymax=poses[poses.length-1].y+60;
   c.save();c.globalAlpha=smooth((p-.55)/.30);
   c.translate(347,(ymin+ymax)*.5);
   c.scale(166,Math.max(58,(ymax-ymin)*.59));
   const shade=c.createRadialGradient(0,0,0,0,0,1.12);
   shade.addColorStop(0,'#1c0c03c9');shade.addColorStop(.52,'#1c0c03a6');shade.addColorStop(1,'#1c0c0300');
   c.fillStyle=shade;c.fillRect(-1.16,-1.16,2.32,2.32);
   c.restore()
  }
  if(!hero)for(const [i,a] of poses.entries()){
   const v=smooth((p-.55-.019*i)/.31);if(!v)continue;
   c.save();c.globalAlpha=v;c.translate(0,a.y);
   c.lineWidth=.85;c.strokeStyle='#e2bc82';c.fillStyle='#f9d29b';
   c.beginPath();c.arc(222,0,2,0,Math.PI*2);c.fill();
   c.beginPath();c.moveTo(222,0);c.lineTo(241,0);c.stroke();
   c.font='500 14px -apple-system,Arial,sans-serif';c.textBaseline='middle';
   const label=rig[i].text,lines=[''];
   for(const word of label.split(' ')){
    const k=lines.length-1,next=(lines[k]+' '+word).trim();
    if(lines[k]&&c.measureText(next).width>128)lines.push(word);else lines[k]=next;
   }
   c.fillStyle='#fff3db';c.shadowColor='#160b04';c.shadowBlur=6*scale;
   lines.forEach((v,j)=>c.fillText(v,249,(j-(lines.length-1)*.5)*16,128));c.restore()
  }
  c.restore()
 }
}

// Fixed base layer. Only the food and its captions participate in the timeline.
const servingIndex={8:8,9:9,11:10,15:3,17:11,18:12,19:13,20:3,22:3,23:14,25:4,26:4,27:7,29:0,30:3,33:14,34:15,35:0,37:16,39:2,40:1,41:5,48:13,49:3,52:6,64:17,65:17,66:18,75:19,76:18};
const trayBoxes=[[31,22,254,195],[372,27,284,184],[705,49,284,176],[1049,16,290,198],[26,250,268,195],[356,265,312,188],[722,246,260,203],[1049,248,265,181],[20,489,282,176],[350,479,329,192],[720,470,267,208],[1052,479,274,185],[40,706,246,194],[369,701,276,201],[708,704,285,202],[1055,708,268,196],[16,943,294,180],[353,946,302,164],[696,948,309,176],[1051,937,286,198]];
function pizzaCrust(base){
 const crust=document.createElement('canvas');crust.width=806;crust.height=598;
 const c=crust.getContext('2d');
 c.save();c.translate(-145,-43);
 c.clip(new Path2D('M153 357 C147 201 334 51 550 48 C770 43 940 183 942 357 C945 518 782 627 584 633 C368 638 164 535 153 357Z'));
 c.drawImage(base,0,0,1122,1402);c.restore();return crust;
}
function lemonSlice(photo){
 const lemon=document.createElement('canvas');lemon.width=216;lemon.height=192;
 const c=lemon.getContext('2d');c.save();c.translate(-173,-256);
 c.clip(new Path2D('M176 323 C180 264 224 248 281 267 C344 287 391 338 384 385 C381 425 331 448 284 444 C218 440 174 378 176 323Z'));
 c.drawImage(photo,0,0,1200,800);c.restore();return lemon;
}

const fullIds=[8,17,18,19,22,32,75];
const partialIds=[9,11,15,20,23,29,30,52];
const livingIds=[25,26,27,33,34,35,37,39,40,41,48,49,64,65,66,76];
const filmIds=[...fullIds,...partialIds];
const isLive=d=>livingIds.includes(d.id);
function sceneAction(d,open){
 if(isLive(d))return open?'К общему плану':'Рассмотреть ближе';
 if(d.id===11)return open?'Скрыть подсказки':'Что на тарелке';
 if(partialIds.includes(d.id))return open?'Вернуть на место':'Показать ингредиенты';
 return open?'Собрать блюдо':'Разобрать на ингредиенты';
}
const soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const buffer=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
// Lift only the specified ingredients. Each entry describes source centre and
// size and the resting position of the floating layer in a 390-unit viewport.
const choreography={
 8:[[0,48,42,138,50,59,114,70],[1,48,47,181,64,143,183,76],[2,50,53,204,85,231,191,85]],
 9:[[0,55,39,91,75,77,145,98],[1,23,60,78,79,179,128,100]],
 15:[[1,49,45,57,51,70,91,73],[0,49,53,124,44,170,174,55]],
 17:[[0,47,43,78,42,31,86,42],[1,32,46,99,44,80,164,45],[2,45,64,83,36,123,88,40],[3,63,51,69,62,178,78,62],[4,47,50,166,88,245,143,60]],
 18:[[0,49,40,94,46,31,89,42],[1,48,68,135,60,86,129,60],[2,71,48,47,42,142,88,36],[3,37,24,94,72,194,81,56],[4,50,47,157,86,253,140,51]],
 19:[[0,47,43,142,82,57,155,89],[1,41,51,89,41,136,111,53],[2,50,59,162,69,216,141,81]],
 20:[[0,46,35,110,85,56,110,76],[1,47,46,127,61,126,125,52],[2,56,51,95,50,191,111,59]],
 22:[[0,49,43,107,48,53,95,66],[1,50,48,135,87,139,145,96],[2,50,53,116,63,231,162,70]],
 23:[[0,48,42,98,63,66,127,82],[1,46,51,91,56,163,142,67]],
 29:[[0,47,51,101,105,61,121,123],[1,39,51,40,49,133,61,49],[2,56,40,46,54,195,76,58]],
 30:[[0,50,48,32,27,70,60,43],[1,49,51,82,69,153,120,87]],
 52:[[0,47,34,148,66,39,115,48],[1,50,43,167,51,96,173,46],[2,47,46,139,35,146,153,37],[3,54,46,126,44,195,134,39]],
 75:[[0,63,39,104,51,32,99,46],[1,63,40,75,57,90,93,65],[2,41,56,97,96,162,102,73],[3,48,54,147,86,241,142,70]]
};

// Focus point, magnification, lateral tracking, steam height, specular sweep.
const cameras={
 25:[.36,.34,1.43,0,94,.08],26:[.34,.33,1.42,.02,92,.10],27:[.42,.47,1.41,-.03,89,.09],
 33:[.50,.50,1.62,.02,0,.06],34:[.48,.57,1.45,-.04,0,.19],35:[.47,.40,1.75,.035,74,.11],
 37:[.57,.48,1.38,.05,0,.19],39:[.46,.46,1.78,-.03,72,.12],40:[.54,.42,1.5,.04,104,.19],
 41:[.46,.46,1.48,.13,0,.09],48:[.46,.45,1.4,-.04,91,.15],49:[.49,.50,1.56,.09,75,.11],
 64:[.43,.47,1.62,0,0,.06],65:[.45,.53,1.65,0,0,.08],66:[.55,.53,1.54,0,0,.09],76:[.52,.46,1.54,0,0,.08]
};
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
 for(let i=0;i<5;i++){
  const phase=time*4.8+i*2.7;
  for(let j=0;j<39;j++){
   const h=j/39,drift=h*(Math.sin(h*6-phase)*11+Math.sin(phase*.55-h*11)*6);
   const x=(i-2)*19+drift+Math.sin(phase*.4)*3,y=-h*height*(.84+.16*Math.cos(i));
   const width=10+h*26+Math.sin(phase-h*4)*4;
   c.globalAlpha=amount*.068*Math.sin(Math.PI*h)*(.64+.36*Math.sin(phase-8*h));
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
 c.save();c.globalAlpha=opacity;c.fillStyle='#edca94';c.textAlign='center';c.textBaseline='middle';
 c.font='500 14px -apple-system,Arial,sans-serif';
 const lines=[''];
 for(const word of text.split(' ')){
  const i=lines.length-1,trial=(lines[i]+' '+word).trim();
  if(c.measureText(trial).width>350)lines.push(word);else lines[i]=trial
 }
 lines.forEach((v,i)=>c.fillText(v,195,y+20*(i-(lines.length-1)/2),352));
 c.restore();
}
async function living(d){
 const [photo,atlas]=await Promise.all([load(d.photo),pours[d.id]?load('sweets'):null]);
 const flow=atlas&&glaze(d.id,atlas),grain=dotTexture();
 const [fx,fy,zoom,travel,heat,light]=cameras[d.id];
 const note=d.layers.map(v=>v[1]).filter(x=>x!==d.name).join(' · ');
 return function paint(c,p,t=p*.4,hero=false){
  const u=soft(p),time=soft(t);
  const s=c.canvas.width/390,H=c.canvas.height/s;
  const h=hero?H-49:Math.min(260,H-20)+u*Math.min(75,H-334),top=hero?0:(H-h)*.5-9*u;
  const z=hero?Math.max(1,h/260)*(1+(zoom-1)*u*.65):1+(zoom-1)*u;
  c.save();c.scale(s,s);c.fillStyle='#160f0c';c.fillRect(0,0,390,H);
  c.save();c.beginPath();c.rect(0,top,390,h);c.clip();
  const pos=(len,focus,pan,edge)=>Math.min(0,Math.max(edge-len*z,(edge-len*z)*.5+len*z*(.5-focus+pan)*u));
  c.translate(pos(390,fx,travel*(time*2-1),390),top+pos(260,fy,0,h));c.scale(z,z);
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
  if(heat&&p>0)vapour(c,grain,heat,time,u*(d.id===40?1.12:.9));
  if(p>0)glint(c,time,u*light);
  c.restore();
  if(!hero&&p>0){
   const v=soft((p-.25)/.67);
   labelBar(c,note,H-29,v);
  }
  c.restore();
 };
}
// Locations follow the actual seven compartments on the original serving tray.
async function tasting(d){
 const img=await load(d.photo);
 const points=[[31,65],[48,44],[29,36],[47,23],[74,26],[56,70],[71,51]];
 return function paint(c,p,t=p*.4){
  const s=c.canvas.width/390,H=c.canvas.height/s,top=(H-260)/2;
  c.save();c.scale(s,s);c.fillStyle='#160f0c';c.fillRect(0,0,390,H);c.drawImage(img,0,top,390,260);
  if(p>0){
   const k=Math.min(6,Math.floor(Math.max(0,t-.08)*7/.84)),[x,y]=points[k],cx=x*3.9,cy=top+y*2.6;
   const shade=c.createRadialGradient(cx,cy,32,cx,cy,88);
   shade.addColorStop(0,'#12060000');shade.addColorStop(1,'#110500af');
   c.globalAlpha=soft(p*3);c.fillStyle=shade;c.fillRect(0,top,390,260);
   c.strokeStyle='#ffdc9d';c.lineWidth=1.3;c.beginPath();c.arc(cx,cy,39,0,7);c.stroke();
   labelBar(c,(k+1)+' / 7   ·   '+d.layers[k][1],H-54,soft(p*3))
  }
  c.restore()
 }
}

// Clip the two steak presentations in their original photographic coordinates.
const steakParts=[
 [438,274,232,185,'M447 338Q449 294 504 287Q563 270 615 288Q656 295 663 331L662 374Q657 435 611 448Q568 459 519 430Q475 422 451 395Z'],
 [700,364,170,145,'M707 422C712 348 851 355 848 429C844 475 829 502 774 502Q720 502 709 444Z'],
 [833,345,154,144,'M848 440Q853 408 843 393C867 327 982 347 980 411Q976 491 899 479Q858 478 848 440Z'],
 [593,270,484,347,'M601 454Q604 428 628 401Q631 363 603 368L585 338L608 340Q621 338 636 314L672 304Q702 285 806 285Q862 285 921 279Q984 278 1011 326L1045 387L1065 417L1060 458Q1091 492 1054 492L1029 493L989 525L955 518L961 543L936 563L887 559L881 536L869 547L869 565L852 590L823 602L774 599L742 607L683 598L657 553L641 542L627 507Z'],
 [475,330,160,156,'M481 420Q481 385 501 390Q499 365 529 361Q542 313 596 350L605 365Q625 365 629 400L611 418L602 458Q573 488 552 471Q535 490 503 471L495 448Q478 445 481 420Z'],
 [400,100,240,223,'M409 181C413 82 630 78 631 176L625 227Q603 312 525 312Q444 313 421 237Z'],
 [1000,536,282,219,'M1010 621C1017 520 1224 517 1249 627Q1258 737 1143 741Q1011 742 1010 621Z']
];
function clippedPart(photo,id){
 const [x,y,w,h,outline]=steakParts[-id-1];
 const layer=document.createElement('canvas');layer.width=w;layer.height=h;
 const c=layer.getContext('2d');c.translate(-x,-y);
 c.clip(new Path2D(outline));c.drawImage(photo,0,0);
 return layer;
}
function layersFor(d,photo,images,crops,partsOnly=false,bg){
 const W=414,H=430;
 const earlier=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 const blend=(a,b,t)=>a+(b-a)*t;
 const items=d.layers.map(([id,text,cx,cy],i)=>{
  const pic=id<0?clippedPart(photo,id):id>=72?images.pizza:images['l'+Math.floor(id/12)];
  const clip=id===72?[796,99,714,212]:id===73?[808,415,684,224]:id===74?[39,449,696,165]:null;
  const [l,t,r,b]=id<0?[0,0,1,1]:clip?[clip[0]/1536,clip[1]/1024,(clip[0]+clip[2])/1536,(clip[1]+clip[3])/1024]:crops[id];
  const box=[l*pic.width,t*pic.height,(r-l)*pic.width,(b-t)*pic.height];
  return {pic,box,text};
 });
 return items;
}

const {food:menu,names,crops}={"food":[{"id":0,"name":"Артишоки в масле","mass":"30 гр","cost":390,"note":"","by":0,"g":1,"part":"","printed":"Артишоки в масле","order":6},{"id":1,"name":"Томаты вяленые","mass":"30 гр","cost":270,"note":"","by":0,"g":1,"part":"","printed":"Томаты вяленые","order":7},{"id":2,"name":"Прошутто","mass":"30 гр","cost":410,"note":"","by":0,"g":1,"part":"","printed":"Прошутто","order":8},{"id":3,"name":"Хамон из утиной грудки","mass":"30 гр","cost":360,"note":"","by":0,"g":1,"part":"","printed":"Хамон из утиной грудки","order":9},{"id":4,"name":"Чоризо","mass":"30 гр","cost":310,"note":"","by":0,"g":1,"part":"","printed":"Чоризо","order":10},{"id":5,"name":"Пармезан","mass":"30 гр","cost":430,"note":"","by":0,"g":1,"part":"","printed":"Пармезан","order":11},{"id":6,"name":"Гигантские оливки/маслины","mass":"60 гр","cost":380,"note":"","by":0,"g":1,"part":"","printed":"Гигантские оливки/маслины","order":12},{"id":7,"name":"Тар-тар из лосося","mass":"240 гр","cost":1490,"note":"","by":0,"g":2,"part":"","printed":"Тар-тар из лосося","order":13},{"id":8,"name":"Капрезе","mass":"280 гр","cost":1270,"note":"","by":0,"g":2,"part":"","photo":"p8","printed":"Капрезе","order":14,"layers":[[2,"Базилик",51,42],[1,"Моцарелла",50,50],[0,"Томаты",55,55]]},{"id":9,"name":"Антипасти","mass":"195 гр","cost":1490,"note":"прошутто, чоризо, пармезан, вяленые томаты, оливки","by":0,"g":2,"part":"","photo":"p9","printed":"Антипасти (прошутто, чоризо, пармезан, вяленые томаты, оливки)","order":15,"layers":[[36,"Прошутто",53,43],[37,"Чоризо",37,56],[38,"Пармезан",47,50],[39,"Вяленые томаты",64,42],[40,"Оливки",55,47]]},{"id":10,"name":"Торетто из тунца с мясом камчатского краба и соусом унаги","mass":"150 гр","cost":1790,"note":"","by":0,"g":2,"part":"","printed":"Торетто из тунца с мясом камчатского краба и соусом унаги","order":16},{"id":11,"name":"Закуска под водку","mass":"650 гр","cost":2490,"note":"сельдь, соленья, сало, картофель, черри, лосось с/с, язык","by":0,"g":2,"part":"","photo":"p11","printed":"Закуска под водку (сельдь, соленья, сало, картофель, черри, лосось с/с, язык)","order":17,"layers":[[41,"Сельдь",31,62],[42,"Соленья",53,40],[43,"Сало",25,46],[27,"Картофель",42,30],[10,"Черри",76,40],[44,"Слабосолёный лосось",58,69],[45,"Язык",72,55]]},{"id":12,"name":"Запеченный сыр «Халуми» с трюфельным медом","mass":"240 гр","cost":1190,"note":"","by":0,"g":4,"part":"","printed":"Запеченный сыр «Халуми» с трюфельным медом","order":27},{"id":13,"name":"Авокадо гриль","mass":"225 гр","cost":1370,"note":"тигровые креветки, соус спайси","by":0,"g":4,"part":"","printed":"Авокадо гриль, тигровые креветки, соус спайси","order":28},{"id":14,"name":"Жульен с креветками и лесными грибами","mass":"180 гр","cost":1290,"note":"","by":0,"g":4,"part":"","printed":"Жульен с креветками и лесными грибами","order":29},{"id":15,"name":"Креветки «Пиль-Пиль»","mass":"240 гр","cost":1390,"note":"","by":0,"g":4,"part":"","photo":"p15","printed":"Креветки «Пиль-Пиль»","order":30,"layers":[[72,"Креветки",49,56],[11,"Лимон",52,48],[9,"Тосты",65,32]]},{"id":16,"name":"Салат с кальмаром и брокколи","mass":"200 гр","cost":1090,"note":"","by":0,"g":3,"part":"","printed":"Салат с кальмаром и брокколи","order":18},{"id":17,"name":"Цезарь с тигровыми креветками","mass":"200 гр","cost":1290,"note":"","by":0,"g":3,"part":"","photo":"p17","printed":"Цезарь с тигровыми креветками","order":19,"layers":[[8,"Пармезан",54,49],[72,"Тигровые креветки",35,49],[10,"Черри",50,65],[9,"Тосты",65,49],[7,"Листья салата",54,45]]},{"id":18,"name":"Цезарь с нежной куриной грудкой","mass":"230 гр","cost":950,"note":"","by":0,"g":3,"part":"","photo":"p18","printed":"Цезарь с нежной куриной грудкой","order":20,"layers":[[8,"Пармезан",49,50],[60,"Куриная грудка",52,70],[10,"Черри",72,41],[9,"Тосты",26,28],[7,"Листья салата",54,36]]},{"id":19,"name":"Салат с ростбифом и печеным картофелем","mass":"200 гр","cost":1390,"note":"","by":0,"g":3,"part":"","photo":"p19","printed":"Салат с ростбифом и печеным картофелем","order":21,"layers":[[24,"Ростбиф",54,48],[10,"Черри",34,60],[27,"Печёный картофель",65,55]]},{"id":20,"name":"Салат из свежих сезонных овощей с рукколой и крымским луком","mass":"260 гр","cost":890,"note":"","by":0,"g":3,"part":"","photo":"p20","printed":"Салат из свежих сезонных овощей с рукколой и крымским луком","order":22,"layers":[[70,"Рукола",50,40],[4,"Крымский лук",45,52],[3,"Огурцы",55,55],[0,"Томаты",46,61]]},{"id":21,"name":"Большой овощной салат","mass":"600 гр","cost":2100,"note":"","by":0,"g":3,"part":"","printed":"Большой овощной салат","order":23},{"id":22,"name":"Хрустящие баклажаны с узбекскими томатами и сливочным сыром","mass":"280 гр","cost":970,"note":"","by":0,"g":3,"part":"","photo":"p22","printed":"Хрустящие баклажаны с узбекскими томатами и сливочным сыром","order":24,"layers":[[68,"Сливочный сыр",51,46],[67,"Хрустящие баклажаны",48,54],[0,"Узбекские томаты",58,54]]},{"id":23,"name":"Салат «Шопский»","mass":"170 гр","cost":890,"note":"","by":0,"g":3,"part":"","photo":"p23","printed":"Салат «Шопский»","order":25,"layers":[[6,"Сыр",51,46],[0,"Томаты",42,56],[3,"Огурцы",49,54],[5,"Сладкий перец",56,60]]},{"id":24,"name":"Салат «Месклам» с куриной печенью и белыми грибами","mass":"175 гр","cost":1080,"note":"","by":0,"g":3,"part":"","printed":"Салат «Месклам» с куриной печенью и белыми грибами","order":26},{"id":25,"name":"Борщ с телятиной","mass":"470 гр","cost":790,"note":"деревенская сметана, сало","by":0,"g":6,"part":"","photo":"p25","printed":"Борщ с телятиной, деревенская сметана, сало","order":36,"layers":[[55,"Сметана",74,52],[43,"Сало",59,75],[46,"Телятина",43,50],[22,"Борщ",41,44]]},{"id":26,"name":"Уха «Поместье»","mass":"400 гр","cost":1340,"note":"из трех видов рыб с расстегаем","by":0,"g":6,"part":"","photo":"p26","printed":"Уха «Поместье» из трех видов рыб с расстегаем","order":37,"layers":[[21,"Расстегай",76,68],[23,"Яйцо",44,55],[20,"Уха из трёх видов рыб",40,45]]},{"id":27,"name":"Том-ям","mass":"500 гр","cost":1280,"note":"тигровые креветки, кальмары, грибы шитаки","by":0,"g":6,"part":"","photo":"p27","printed":"Том-ям, тигровые креветки, кальмары, грибы шитаки","order":38,"noDiscount":true,"layers":[[72,"Тигровые креветки",38,44],[73,"Кальмары",46,53],[17,"Шиитаке",52,43],[19,"Рис",76,65],[18,"Бульон том-ям",40,55]]},{"id":28,"name":"Дикий сибас","mass":"240 гр","cost":1890,"note":"крем-пюре из цветной капусты, авокадо, апельсиновое масло","by":0,"g":9,"part":"","printed":"Дикий сибас, крем-пюре из цветной капусты, авокадо, апельсиновое масло","order":54,"noDiscount":true},{"id":29,"name":"Лосось на гриле","mass":"315 гр","cost":2300,"note":"крем из тыквы, устричные грибы, огурец, соус Унаги","by":0,"g":9,"part":"","photo":"j17","printed":"Лосось на гриле, крем из тыквы, устричные грибы, огурец, соус Унаги","order":55,"noDiscount":true},{"id":30,"name":"Котлета из трех видов рыб","mass":"190 гр","cost":1270,"note":"припущенный шпинат, икра палтуса","by":0,"g":9,"part":"","photo":"p30","printed":"Котлета из трех видов рыб, припущенный шпинат, икра палтуса","order":56,"layers":[[66,"Икра палтуса",49,45],[65,"Котлета из трёх видов рыб",51,52],[32,"Припущенный шпинат",48,60]]},{"id":31,"name":"Командорский кальмар","mass":"100 гр","cost":790,"note":"","by":0,"g":9,"part":"","printed":"Командорский кальмар","order":63},{"id":32,"name":"Бургер авторский","mass":"460 гр","cost":1390,"note":"котлета из мраморной говядины, картофель фри","by":0,"g":9,"part":"","printed":"Бургер авторский, котлета из мраморной говядины, картофель фри","photo":"p32","order":58,"layers":[[80,"Булочка",36,36],[81,"Сыр",36,51],[82,"Котлета из мраморной говядины",36,55],[83,"Томаты",36,60],[84,"Листья салата",36,64],[85,"Булочка",36,71],[86,"Картофель фри и соус",70,48]]},{"id":33,"name":"Бефстроганов из мраморной говядины","mass":"350 гр","cost":1390,"note":"картофельное пюре, лук фри","by":0,"g":9,"part":"","photo":"p33","printed":"Бефстроганов из мраморной говядины, картофельное пюре, лук фри","order":60,"layers":[[25,"Бефстроганов из говядины",53,49],[26,"Картофельное пюре",44,58]]},{"id":34,"name":"Телячьи щечки","mass":"370 гр","cost":1340,"note":"картофельное пюре, соус демиглас","by":0,"g":9,"part":"","photo":"p34","printed":"Телячьи щечки, картофельное пюре, соус демиглас","order":61,"layers":[[28,"Телячьи щёчки",48,43],[29,"Соус демиглас",65,54],[26,"Картофельное пюре",43,62]]},{"id":35,"name":"Пеппер-стейк из мраморной вырезки «Prime»","mass":"290 гр","cost":3900,"note":"припущенный шпинат, перечный соус","by":0,"g":9,"part":"","photo":"p35","printed":"Пеппер-стейк из мраморной вырезки «Prime», припущенный шпинат, перечный соус","order":62,"noDiscount":true,"layers":[[31,"Перечный соус",52,53],[30,"Мраморная вырезка",50,44],[32,"Припущенный шпинат",46,61]]},{"id":36,"name":"Котлеты из курицы","mass":"300 гр","cost":890,"note":"картофельное пюре, чесночный соус","by":0,"g":9,"part":"","printed":"Котлеты из курицы, картофельное пюре, чесночный соус","order":57},{"id":37,"name":"Цыпленок фермерский «Тапака»","mass":"330 гр","cost":1490,"note":"","by":0,"g":9,"part":"","photo":"p37","printed":"Цыпленок фермерский «Тапака»","order":59,"noDiscount":true,"layers":[[35,"Цыплёнок «Тапака»",52,52],[47,"Соус",34,26],[10,"Черри",70,33]]},{"id":38,"name":"Рубленная куриная котлета","mass":"300 гр","cost":990,"note":"картофельное пюре, помидоры чери","by":0,"g":9,"part":"","printed":"Рубленная куриная котлета, картофельное пюре, помидоры чери","order":64},{"id":39,"name":"Филе Миньон","mass":"250 гр","cost":5225,"note":"из мраморной говяжьей вырезки «Prime»","by":2090,"g":8,"part":"Стейки","printed":"Филе Миньон из мраморной говяжьей вырезки «Prime»","photo":"p39","order":46,"noDiscount":true,"layers":[[-1,"Филе Миньон",46,46],[-2,"Соус",65,55],[-3,"Соль",76,59]]},{"id":40,"name":"Стейк Рибай","mass":"300 гр","cost":5970,"note":"из мраморной говядины «Prime»","by":1990,"g":8,"part":"Стейки","printed":"Стейк Рибай из мраморной говядины «Prime»","photo":"p40","order":47,"noDiscount":true,"layers":[[-4,"Стейк Рибай",54,43],[-5,"Чеснок",36,41],[-6,"Тёмный соус",34,20],[-7,"Красный соус",76,66]]},{"id":41,"name":"Корейка ягненка","mass":"330 гр","cost":2790,"note":"","by":0,"g":8,"part":"Стейки","photo":"p41","printed":"Корейка ягненка","order":48,"noDiscount":true,"layers":[[33,"Корейка ягнёнка",47,48],[34,"Овощи на гриле",67,61],[47,"Соус",27,38]]},{"id":42,"name":"Курица","mass":"150/100/50 гр","cost":890,"note":"","by":0,"g":8,"part":"Шашлык","printed":"Курица","order":49},{"id":43,"name":"Свинина","mass":"150/100/50 гр","cost":890,"note":"","by":0,"g":8,"part":"Шашлык","printed":"Свинина","order":50},{"id":44,"name":"Баранина","mass":"150/100/50 гр","cost":1390,"note":"","by":0,"g":8,"part":"Шашлык","printed":"Баранина","order":51},{"id":45,"name":"Курица","mass":"150/100/50 гр","cost":820,"note":"","by":0,"g":8,"part":"Люля-кебаб","printed":"Курица","order":52},{"id":46,"name":"Баранина","mass":"150/100/50 гр","cost":1270,"note":"","by":0,"g":8,"part":"Люля-кебаб","printed":"Баранина","order":53},{"id":47,"name":"Спагетти «Арабиатта»","mass":"280 гр","cost":990,"note":"сыр страчателла, земля из маслин","by":0,"g":5,"part":"","printed":"Спагетти «Арабиатта», сыр страчателла, земля из маслин","order":31},{"id":48,"name":"Черные спагетти с морепродуктами","mass":"380 гр","cost":1690,"note":"соус сливочный Биск","by":0,"g":5,"part":"","photo":"p48","printed":"Черные спагетти с морепродуктами, соус сливочный Биск","order":32,"layers":[[72,"Креветки",52,35],[13,"Мидии",33,44],[73,"Кальмары",54,52],[12,"Чёрные спагетти",48,55],[14,"Сливочный биск",62,65]]},{"id":49,"name":"Паста «Аль Сальмоне»","mass":"275 гр","cost":1490,"note":"сливочно-томатный соус","by":0,"g":5,"part":"","photo":"p49","printed":"Паста «Аль Сальмоне», сливочно-томатный соус","order":33,"layers":[[74,"Лосось",51,46],[15,"Паста",48,53],[16,"Сливочно-томатный соус",54,60]]},{"id":50,"name":"Спагетти «Карбонара»","mass":"250 гр","cost":990,"note":"","by":0,"g":5,"part":"","printed":"Спагетти «Карбонара»","order":34},{"id":51,"name":"Спагетти Алио Олио","mass":"300 гр","cost":790,"note":"","by":0,"g":5,"part":"","printed":"Спагетти Алио Олио","order":35},{"id":52,"name":"Пицца «Дары моря»","mass":"400 гр","cost":1740,"note":"страчателла, цуккини, лосось, креветки, кальмар","by":0,"g":7,"part":"","photo":"j14","printed":"Пицца «Дары моря», страчателла, цуккини лосось, креветки, кальмар","order":43},{"id":53,"name":"Пицца «Маргарита»","mass":"400 гр","cost":990,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Маргарита»","order":39},{"id":54,"name":"Пицца «Пепперони»","mass":"400 гр","cost":1080,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Пепперони»","order":40},{"id":55,"name":"Пицца «Четыре сыра»","mass":"400 гр","cost":1390,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Четыре сыра»","order":41},{"id":56,"name":"Пицца «Прошутто э фунги»","mass":"400 гр","cost":1490,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Прошутто э фунги»","order":42},{"id":57,"name":"Фокачча","mass":"120 гр","cost":590,"note":"(на выбор: пармезан, соус песто, узбекские томаты)","by":0,"g":7,"part":"","printed":"Фокачча (на выбор: пармезан, соус песто, узбекские томаты)","order":44},{"id":58,"name":"Хлебная корзина","mass":"200 гр","cost":550,"note":"","by":0,"g":7,"part":"","printed":"Хлебная корзина","order":45},{"id":59,"name":"Жареный картофель с вешенками","mass":"200 гр","cost":690,"note":"","by":0,"g":10,"part":"","printed":"Жареный картофель с вешенками","order":65},{"id":60,"name":"Овощи на гриле","mass":"165 гр","cost":590,"note":"","by":0,"g":10,"part":"","printed":"Овощи на гриле","order":66},{"id":61,"name":"Батат фри с пармезаном","mass":"150 гр","cost":590,"note":"","by":0,"g":10,"part":"","printed":"Батат фри с пармезаном","order":67},{"id":62,"name":"Картофель чери","mass":"170 гр","cost":450,"note":"","by":0,"g":10,"part":"","printed":"Картофель чери","order":68},{"id":63,"name":"Картофель фри с кетчупом","mass":"100/50 гр","cost":540,"note":"","by":0,"g":10,"part":"","printed":"Картофель фри с кетчупом","order":69},{"id":64,"name":"Шоколадный фондан","mass":"230 гр","cost":850,"note":"вишневое рагу, ванильное мороженое","by":0,"g":11,"part":"","photo":"p64","printed":"Шоколадный фондан, вишневое рагу, ванильное мороженое","order":70,"layers":[[49,"Ванильное мороженое",66,51],[50,"Вишнёвое рагу",31,55],[48,"Шоколадный фондан",49,46]]},{"id":65,"name":"Домашний яблочный пирог","mass":"200 гр","cost":850,"note":"ананасовая карамель, ванильное мороженое","by":0,"g":11,"part":"","photo":"p65","printed":"Домашний яблочный пирог, ананасовая карамель, ванильное мороженое","order":71,"layers":[[49,"Ванильное мороженое",59,45],[52,"Ананасовая карамель",50,60],[51,"Яблочный пирог",45,51]]},{"id":66,"name":"Блинчики","mass":"200 гр","cost":750,"note":"крем-сыр маскарпоне, клубничный соус","by":0,"g":11,"part":"","photo":"p66","printed":"Блинчики, крем-сыр маскарпоне, клубничный соус","order":72,"layers":[[58,"Клубничный соус",54,50],[57,"Маскарпоне",49,50],[56,"Блинчики",43,55]]},{"id":67,"name":"Понакота","mass":"165 гр","cost":690,"note":"соус из манго, клубника","by":0,"g":11,"part":"","printed":"Понакота, соус из манго, клубника","order":73},{"id":68,"name":"Медовик","mass":"150 гр","cost":690,"note":"","by":0,"g":11,"part":"","printed":"Медовик","order":74},{"id":69,"name":"Маковый торт","mass":"150 гр","cost":590,"note":"","by":0,"g":11,"part":"","printed":"Маковый торт","order":75},{"id":70,"name":"Торт Наполеон","mass":"250 гр","cost":730,"note":"","by":0,"g":11,"part":"","printed":"Торт Наполеон","order":76},{"id":71,"name":"Мороженое/сорбеты в ассортименте","mass":"50 гр","cost":350,"note":"","by":0,"g":11,"part":"","printed":"Мороженое/сорбеты в ассортименте","order":77},{"id":72,"name":"Шакшука с чиабаттой","mass":"320 гр","cost":870,"note":"","by":0,"g":0,"part":"","printed":"Шакшука с чиабаттой","order":0},{"id":73,"name":"Глазунья из двух яиц","mass":"150 гр","cost":450,"note":"","by":0,"g":0,"part":"","printed":"Глазунья из двух яиц","order":1},{"id":74,"name":"Омлет","mass":"150 гр","cost":430,"note":"","by":0,"g":0,"part":"","printed":"Омлет","order":2},{"id":75,"name":"Бриошь","mass":"240 гр","cost":870,"note":"яйцо пашот, авокадо, голландский соус","by":0,"g":0,"part":"","photo":"p75","printed":"Бриошь, яйцо пашот, авокадо, голландский соус","order":4,"layers":[[64,"Голландский соус",67,41],[62,"Яйцо пашот",65,45],[63,"Авокадо",40,53],[61,"Бриошь",35,59]]},{"id":76,"name":"Сырники","mass":"200 гр","cost":690,"note":"джем, сметана","by":0,"g":0,"part":"","photo":"p76","printed":"Сырники, джем, сметана","order":5,"layers":[[54,"Джем",74,48],[55,"Сметана",53,45],[53,"Сырники",44,53]]},{"id":77,"name":"Борщик","mass":"290 гр","cost":390,"note":"","by":0,"g":12,"part":"","printed":"Борщик","order":81},{"id":78,"name":"Суп куриный «АБВГДЕЙКА»","mass":"250 гр","cost":550,"note":"","by":0,"g":12,"part":"","printed":"Суп куриный «АБВГДЕЙКА»","order":82},{"id":79,"name":"Пельмешки «Робин Бобин»","mass":"250 гр","cost":650,"note":"","by":0,"g":12,"part":"","printed":"Пельмешки «Робин Бобин»","order":83},{"id":80,"name":"Паста «Светофорчики» с сыром","mass":"150 гр","cost":450,"note":"","by":0,"g":12,"part":"","printed":"Паста «Светофорчики» с сыром","order":84},{"id":81,"name":"Куриные наггетсы","mass":"290 гр","cost":750,"note":"картофель фри, кетчуп","by":0,"g":12,"part":"","printed":"Куриные наггетсы, картофель фри, кетчуп","order":85},{"id":82,"name":"Куриный шашлычок","mass":"200 гр","cost":750,"note":"картофель фри, кетчуп","by":0,"g":12,"part":"","printed":"Куриный шашлычок, картофель фри, кетчуп","order":87},{"id":83,"name":"Овощи в стаканчике","mass":"145 гр","cost":450,"note":"","by":0,"g":12,"part":"","printed":"Овощи в стаканчике","order":78},{"id":84,"name":"Твистер с курицей","mass":"200 гр","cost":690,"note":"","by":0,"g":12,"part":"","printed":"Твистер с курицей","order":79},{"id":85,"name":"Клаб сэндвич","mass":"250 гр","cost":790,"note":"","by":0,"g":12,"part":"","printed":"Клаб сэндвич","order":80},{"id":86,"name":"Сырные палочки","mass":"290 гр","cost":800,"note":"картофель фри, кетчуп","by":0,"g":12,"part":"","printed":"Сырные палочки, картофель фри, кетчуп","order":86},{"id":87,"name":"Цезаренок с нежным куриным филе","mass":"120 гр","cost":540,"note":"","by":0,"g":12,"part":"","printed":"Цезаренок с нежным куриным филе","order":88},{"id":88,"name":"Вода «Воргол»","mass":"500 мл","cost":300,"note":"С газом или без газа","by":0,"g":13,"part":"","archived":true},{"id":89,"name":"Боржоми","mass":"500 мл","cost":450,"note":"С газом","by":0,"g":13,"part":"","archived":true},{"id":90,"name":"Яблочный фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":91,"name":"Апельсиновый фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":92,"name":"Грейпфрутовый фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":93,"name":"Морковный фреш","mass":"250 мл","cost":450,"note":"","by":0,"g":13,"part":"","archived":true},{"id":94,"name":"Малиновый лимонад","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":95,"name":"Малиновый лимонад","mass":"1000 мл","cost":1150,"note":"","by":0,"g":14,"part":"","archived":true},{"id":96,"name":"Цитрусовый лимонад","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":97,"name":"Лимонад «Тархун»","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":98,"name":"Клюквенный морс","mass":"250 мл","cost":180,"note":"","by":0,"g":14,"part":"","archived":true},{"id":99,"name":"Вишнёвый компот","mass":"250 мл","cost":180,"note":"","by":0,"g":14,"part":"","archived":true},{"id":100,"name":"Эспрессо","mass":"50 мл","cost":200,"note":"","by":0,"g":15,"part":"","archived":true},{"id":101,"name":"Американо","mass":"150 мл","cost":250,"note":"","by":0,"g":15,"part":"","archived":true},{"id":102,"name":"Капучино","mass":"180 мл","cost":310,"note":"","by":0,"g":15,"part":"","archived":true},{"id":103,"name":"Латте","mass":"200 мл","cost":340,"note":"","by":0,"g":15,"part":"","archived":true},{"id":104,"name":"Чай «Ассам»","mass":"400 мл","cost":350,"note":"","by":0,"g":15,"part":"","archived":true},{"id":105,"name":"Какао","mass":"250 мл","cost":600,"note":"На бельгийском шоколаде с маршмеллоу","by":0,"g":15,"part":"","archived":true},{"id":106,"name":"Мохито без алкоголя","mass":"350 мл","cost":500,"note":"Лайм, спрайт, свит сауэр и свежая мята","by":0,"g":16,"part":"","archived":true},{"id":107,"name":"Ягодный мохито без алкоголя","mass":"350 мл","cost":530,"note":"Черничный, ежевичный или клубничный","by":0,"g":16,"part":"","archived":true},{"id":108,"name":"Клубничная маргарита без алкоголя","mass":"250 мл","cost":530,"note":"Морс, клубничный сироп, свит сауэр и свежая клубника","by":0,"g":16,"part":"","archived":true},{"id":109,"name":"Клюквенный глинтвейн без алкоголя","mass":"250 мл","cost":350,"note":"","by":0,"g":16,"part":"","archived":true},{"id":110,"name":"Шардоне Le Grand Noir","mass":"125 мл","cost":800,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":111,"name":"Пино Гриджио Casa Sant’Orsola","mass":"125 мл","cost":960,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":112,"name":"Совиньон Блан Misty Cliff","mass":"125 мл","cost":950,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":113,"name":"Freschello Rosato","mass":"125 мл","cost":750,"note":"Розовое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":114,"name":"Мерло Bio Bio","mass":"125 мл","cost":750,"note":"Красное","by":0,"g":17,"part":"По бокалам","archived":true},{"id":115,"name":"Urban Riesling","mass":"750 мл","cost":5200,"note":"Белое вино, Германия","by":0,"g":17,"part":"Бутылки","archived":true},{"id":116,"name":"Moët & Chandon Brut","mass":"750 мл","cost":18200,"note":"Шампанское","by":0,"g":17,"part":"Бутылки","archived":true},{"id":117,"name":"Camden Park Shiraz","mass":"750 мл","cost":4100,"note":"Красное вино, Австралия","by":0,"g":17,"part":"Бутылки","archived":true},{"id":118,"name":"Мохито с ромом","mass":"350 мл","cost":600,"note":"Тростниковый сахар, содовая, свежая мята и лайм","by":0,"g":18,"part":"Коктейли","archived":true},{"id":119,"name":"Дайкири","mass":"120 мл","cost":580,"note":"Ром, сок лайма и сахарный сироп","by":0,"g":18,"part":"Коктейли","archived":true},{"id":120,"name":"Мартини Рояль","mass":"250 мл","cost":850,"note":"Мартини Бьянко, просекко и сок лайма","by":0,"g":18,"part":"Коктейли","archived":true},{"id":121,"name":"Bayreuther Hell","mass":"300 мл","cost":590,"note":"Светлое разливное","by":0,"g":18,"part":"Пиво","archived":true},{"id":122,"name":"Maisel’s","mass":"300 мл","cost":550,"note":"Нефильтрованное разливное","by":0,"g":18,"part":"Пиво","archived":true},{"id":123,"name":"Виски Aberfeldy 12 лет","mass":"40 мл","cost":800,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":124,"name":"Джин Beefeater","mass":"40 мл","cost":450,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":125,"name":"Коньяк Hennessy VS","mass":"25 мл","cost":570,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":126,"g":0,"part":"","printed":"Дополнение: бекон, сыр, томаты, ветчина, шампиньоны, тосты","mass":"30 гр","cost":250,"by":0,"name":"Дополнение: бекон, сыр, томаты, ветчина, шампиньоны, тосты","note":"","order":3},{"card":1,"group":"Пиво","part":"Разливное","name":"Bayreuther Hell","note":"Светлое · Германия · 4,9%","alias":"","ru":"","mass":"300 мл","cost":590,"key":0,"id":127,"g":13,"by":0,"order":89},{"card":1,"group":"Пиво","part":"Разливное","name":"Bayreuther Hell","note":"Светлое · Германия · 4,9%","alias":"","ru":"","mass":"500 мл","cost":880,"key":0,"id":128,"g":13,"by":0,"order":90},{"card":1,"group":"Пиво","part":"Разливное","name":"Maisel’s","note":"Нефильтрованное · Германия · 5,1%","alias":"","ru":"","mass":"300 мл","cost":550,"key":2,"id":129,"g":13,"by":0,"order":91},{"card":1,"group":"Пиво","part":"Разливное","name":"Maisel’s","note":"Нефильтрованное · Германия · 5,1%","alias":"","ru":"","mass":"500 мл","cost":820,"key":2,"id":130,"g":13,"by":0,"order":92},{"card":1,"group":"Пиво","part":"Разливное","name":"Abbe Blonde","note":"Светлый эль · Россия · 6,6%","alias":"","ru":"","mass":"330 мл","cost":450,"key":4,"id":131,"g":13,"by":0,"order":93},{"card":1,"group":"Пиво","part":"Разливное","name":"Abbe Blonde","note":"Светлый эль · Россия · 6,6%","alias":"","ru":"","mass":"500 мл","cost":550,"key":4,"id":132,"g":13,"by":0,"order":94},{"card":1,"group":"Пиво","part":"Бутылочное","name":"Kristoffel Dark","note":"Тёмное · Бельгия · 6%","alias":"","ru":"","mass":"330 мл","cost":600,"key":6,"id":133,"g":13,"by":0,"order":95},{"card":1,"group":"Пиво","part":"Бутылочное","name":"Kristoffel Blonde","note":"Светлое · Бельгия · 6%","alias":"","ru":"","mass":"330 мл","cost":600,"key":7,"id":134,"g":13,"by":0,"order":96},{"card":1,"group":"Пиво","part":"Бутылочное","name":"Maisel’s","note":"Германия · 5,1%","alias":"","ru":"","mass":"500 мл","cost":700,"key":8,"id":135,"g":13,"by":0,"order":97},{"card":1,"group":"Пиво","part":"Безалкогольное","name":"Maisel’s","note":"Германия","alias":"","ru":"","mass":"500 мл","cost":690,"key":9,"id":136,"g":13,"by":0,"order":98},{"card":1,"group":"Пиво","part":"Безалкогольное","name":"Brainstorm APA","note":"Россия","alias":"","ru":"","mass":"500 мл","cost":400,"key":10,"id":137,"g":13,"by":0,"order":99},{"card":1,"group":"Пиво","part":"Безалкогольное","name":"El Capulco","note":"Россия","alias":"","ru":"","mass":"400 мл","cost":400,"key":11,"id":138,"g":13,"by":0,"order":100},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Яблочный","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":12,"id":139,"g":14,"by":0,"order":101},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Грейпфрутовый","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":13,"id":140,"g":14,"by":0,"order":102},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Апельсиновый","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":14,"id":141,"g":14,"by":0,"order":103},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Ананасовый","note":"","alias":"","ru":"","mass":"250 мл","cost":1200,"key":15,"id":142,"g":14,"by":0,"order":104},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Морковный","note":"","alias":"","ru":"","mass":"250 мл","cost":450,"key":16,"id":143,"g":14,"by":0,"order":105},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Сельдереевый","note":"","alias":"","ru":"","mass":"250 мл","cost":550,"key":17,"id":144,"g":14,"by":0,"order":106},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Томатно-морковно-сельдереевый","note":"","alias":"","ru":"","mass":"250 мл","cost":700,"key":18,"id":145,"g":14,"by":0,"order":107},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Апельсиново-морковный","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":19,"id":146,"g":14,"by":0,"order":108},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Гранатовый","note":"","alias":"","ru":"","mass":"250 мл","cost":1200,"key":20,"id":147,"g":14,"by":0,"order":109},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Киви","note":"","alias":"","ru":"","mass":"250 мл","cost":550,"key":21,"id":148,"g":14,"by":0,"order":110},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Апельсиново-грейфрутово-лимонный","note":"","alias":"","ru":"","mass":"250 мл","cost":550,"key":22,"id":149,"g":14,"by":0,"order":111},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Мохито","note":"Лайм, спрайт, свит сауэр, свежая мята","alias":"","ru":"","mass":"350 мл","cost":500,"key":23,"id":150,"g":15,"by":0,"order":112},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Мохито ягодный","note":"На выбор черничный, ежевичный, клубничный","alias":"","ru":"","mass":"350 мл","cost":530,"key":24,"id":151,"g":15,"by":0,"order":113},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Маргарита клубничная","note":"Морс, клубничный сироп, свит сауэр, свежая клубника","alias":"","ru":"","mass":"250 мл","cost":530,"key":25,"id":152,"g":15,"by":0,"order":114},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Пина колада","note":"Ананасовый сок, сливки, кокосовый сироп, взбитые сливки","alias":"","ru":"","mass":"420 мл","cost":550,"key":26,"id":153,"g":15,"by":0,"order":115},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Голубая лагуна","note":"Спрайт, сироп блю курасао, лаймовый сироп","alias":"","ru":"","mass":"250 мл","cost":500,"key":27,"id":154,"g":15,"by":0,"order":116},{"card":1,"group":"Молочные коктейли","part":"","name":"Клубничный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":28,"id":155,"g":16,"by":0,"order":117},{"card":1,"group":"Молочные коктейли","part":"","name":"Шоколадный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":29,"id":156,"g":16,"by":0,"order":118},{"card":1,"group":"Молочные коктейли","part":"","name":"Ванильный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":30,"id":157,"g":16,"by":0,"order":119},{"card":1,"group":"Молочные коктейли","part":"","name":"Черничный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":31,"id":158,"g":16,"by":0,"order":120},{"card":1,"group":"Молочные коктейли","part":"","name":"Ежевичный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":32,"id":159,"g":16,"by":0,"order":121},{"card":1,"group":"Молочные коктейли","part":"","name":"Лесная фея, ягодный","note":"","alias":"","ru":"","mass":"420 мл","cost":600,"key":33,"id":160,"g":16,"by":0,"order":122},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"Сан Бенедетто · С газом, без газа","alias":"","ru":"","mass":"250 мл","cost":400,"key":34,"id":161,"g":17,"by":0,"order":123},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"Сан Бенедетто · С газом, без газа","alias":"","ru":"","mass":"750 мл","cost":850,"key":34,"id":162,"g":17,"by":0,"order":124},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"Сан Бенедетто","alias":"","ru":"","mass":"330 мл","cost":350,"key":36,"id":163,"g":17,"by":0,"order":125},{"card":1,"group":"Вода","part":"","name":"Воргол","note":"С газом, без газа","alias":"Vorgol","ru":"","mass":"500 мл","cost":300,"key":37,"id":164,"g":17,"by":0,"order":126},{"card":1,"group":"Вода","part":"","name":"Боржоми","note":"С газом","alias":"Borjomi","ru":"","mass":"500 мл","cost":450,"key":38,"id":165,"g":17,"by":0,"order":127},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тархун","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":39,"id":166,"g":18,"by":0,"order":128},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тархун","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":39,"id":167,"g":18,"by":0,"order":129},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад малиновый","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":41,"id":168,"g":18,"by":0,"order":130},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад малиновый","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":41,"id":169,"g":18,"by":0,"order":131},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад цитрусовый","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":43,"id":170,"g":18,"by":0,"order":132},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад цитрусовый","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":43,"id":171,"g":18,"by":0,"order":133},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тропический","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":45,"id":172,"g":18,"by":0,"order":134},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тропический","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":45,"id":173,"g":18,"by":0,"order":135},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад вишнёвый","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":47,"id":174,"g":18,"by":0,"order":136},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад вишнёвый","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":47,"id":175,"g":18,"by":0,"order":137},{"card":1,"group":"Домашние напитки","part":"","name":"Морс клюквенный","note":"","alias":"","ru":"","mass":"250 мл","cost":180,"key":49,"id":176,"g":18,"by":0,"order":138},{"card":1,"group":"Домашние напитки","part":"","name":"Компот из вишни","note":"","alias":"","ru":"","mass":"250 мл","cost":180,"key":50,"id":177,"g":18,"by":0,"order":139},{"card":1,"group":"Домашние напитки","part":"","name":"Компот из сухофруктов","note":"","alias":"","ru":"","mass":"250 мл","cost":140,"key":51,"id":178,"g":18,"by":0,"order":140},{"card":1,"group":"Домашние напитки","part":"","name":"Манго-маракуйя","note":"","alias":"лимонад","ru":"","mass":"400 мл","cost":630,"key":52,"id":179,"g":18,"by":0,"order":141},{"card":1,"group":"Домашние напитки","part":"","name":"Манго-маракуйя","note":"","alias":"лимонад","ru":"","mass":"1000 мл","cost":1150,"key":52,"id":180,"g":18,"by":0,"order":142},{"card":1,"group":"Напитки","part":"","name":"Кока-Кола","note":"","alias":"Coca-Cola","ru":"","mass":"330 мл","cost":400,"key":54,"id":181,"g":19,"by":0,"order":143},{"card":1,"group":"Напитки","part":"","name":"Кока-Кола Зеро","note":"","alias":"Coca-Cola Zero","ru":"","mass":"330 мл","cost":400,"key":55,"id":182,"g":19,"by":0,"order":144},{"card":1,"group":"Напитки","part":"","name":"Спрайт","note":"","alias":"Sprite","ru":"","mass":"330 мл","cost":400,"key":56,"id":183,"g":19,"by":0,"order":145},{"card":1,"group":"Напитки","part":"","name":"Фанта","note":"","alias":"Fanta","ru":"","mass":"330 мл","cost":400,"key":57,"id":184,"g":19,"by":0,"order":146},{"card":1,"group":"Напитки","part":"","name":"Тоник","note":"","alias":"Tonic","ru":"","mass":"250 мл","cost":350,"key":58,"id":185,"g":19,"by":0,"order":147},{"card":1,"group":"Напитки","part":"","name":"Соки «Рич» в ассортименте","note":"","alias":"Rich","ru":"","mass":"200 мл","cost":300,"key":59,"id":186,"g":19,"by":0,"order":148},{"card":1,"group":"Напитки","part":"","name":"Энергетический напиток","note":"","alias":"","ru":"","mass":"250 мл","cost":450,"key":60,"id":187,"g":19,"by":0,"order":149},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн клюквенный","note":"","alias":"","ru":"","mass":"250 мл","cost":350,"key":61,"id":188,"g":20,"by":0,"order":150},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн клюквенный","note":"","alias":"","ru":"","mass":"400 мл","cost":530,"key":61,"id":189,"g":20,"by":0,"order":151},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн вишнёвый","note":"","alias":"","ru":"","mass":"250 мл","cost":350,"key":63,"id":190,"g":20,"by":0,"order":152},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн вишнёвый","note":"","alias":"","ru":"","mass":"400 мл","cost":530,"key":63,"id":191,"g":20,"by":0,"order":153},{"card":1,"group":"Кофе","part":"","name":"Ристретто","note":"","alias":"","ru":"","mass":"25 мл","cost":200,"key":65,"id":192,"g":21,"by":0,"order":154},{"card":1,"group":"Кофе","part":"","name":"Эспрессо","note":"","alias":"","ru":"","mass":"50 мл","cost":200,"key":66,"id":193,"g":21,"by":0,"order":155},{"card":1,"group":"Кофе","part":"","name":"Двойной эспрессо","note":"","alias":"","ru":"","mass":"100 мл","cost":330,"key":67,"id":194,"g":21,"by":0,"order":156},{"card":1,"group":"Кофе","part":"","name":"Эспрессо без кофеина","note":"","alias":"","ru":"","mass":"50 мл","cost":250,"key":68,"id":195,"g":21,"by":0,"order":157},{"card":1,"group":"Кофе","part":"","name":"Американо","note":"","alias":"","ru":"","mass":"150 мл","cost":250,"key":69,"id":196,"g":21,"by":0,"order":158},{"card":1,"group":"Кофе","part":"","name":"Капучино","note":"","alias":"","ru":"","mass":"180 мл","cost":310,"key":70,"id":197,"g":21,"by":0,"order":159},{"card":1,"group":"Кофе","part":"","name":"Флэт уайт","note":"","alias":"","ru":"","mass":"180 мл","cost":400,"key":71,"id":198,"g":21,"by":0,"order":160},{"card":1,"group":"Кофе","part":"","name":"Гранд капучино","note":"","alias":"","ru":"","mass":"350 мл","cost":470,"key":72,"id":199,"g":21,"by":0,"order":161},{"card":1,"group":"Кофе","part":"","name":"Латте","note":"","alias":"","ru":"","mass":"200 мл","cost":340,"key":73,"id":200,"g":21,"by":0,"order":162},{"card":1,"group":"Кофе","part":"","name":"Глясе","note":"","alias":"","ru":"","mass":"200 мл","cost":400,"key":74,"id":201,"g":21,"by":0,"order":163},{"card":1,"group":"Кофе","part":"","name":"Горячий шоколад","note":"","alias":"","ru":"","mass":"120 мл","cost":450,"key":75,"id":202,"g":21,"by":0,"order":164},{"card":1,"group":"Кофе","part":"","name":"Какао","note":"На бельгийском шоколаде с маршмеллоу","alias":"","ru":"","mass":"250 мл","cost":600,"key":76,"id":203,"g":21,"by":0,"order":165},{"card":1,"group":"Кофе","part":"","name":"Карамельный айс лате","note":"","alias":"латте","ru":"","mass":"400 мл","cost":550,"key":77,"id":204,"g":21,"by":0,"order":166},{"card":1,"group":"Кофе","part":"","name":"Раф","note":"","alias":"","ru":"","mass":"350 мл","cost":400,"key":78,"id":205,"g":21,"by":0,"order":167},{"card":1,"group":"Чай","part":"Черный чай","name":"Ассам","note":"Индийский чёрный чай с солодовыми оттенками","alias":"","ru":"","mass":"400 мл","cost":350,"key":79,"id":206,"g":22,"by":0,"order":168},{"card":1,"group":"Чай","part":"Черный чай","name":"Ассам","note":"Индийский чёрный чай с солодовыми оттенками","alias":"","ru":"","mass":"1000 мл","cost":600,"key":79,"id":207,"g":22,"by":0,"order":169},{"card":1,"group":"Чай","part":"Черный чай","name":"Эрл Грей особый","note":"Чёрный чай и бергамот","alias":"","ru":"","mass":"400 мл","cost":350,"key":81,"id":208,"g":22,"by":0,"order":170},{"card":1,"group":"Чай","part":"Черный чай","name":"Эрл Грей особый","note":"Чёрный чай и бергамот","alias":"","ru":"","mass":"1000 мл","cost":600,"key":81,"id":209,"g":22,"by":0,"order":171},{"card":1,"group":"Чай","part":"Черный чай","name":"Пу Эр","note":"Юньнань · Древесно-фруктовые нотки","alias":"","ru":"","mass":"400 мл","cost":550,"key":83,"id":210,"g":22,"by":0,"order":172},{"card":1,"group":"Чай","part":"Черный чай","name":"Пу Эр","note":"Юньнань · Древесно-фруктовые нотки","alias":"","ru":"","mass":"1000 мл","cost":950,"key":83,"id":211,"g":22,"by":0,"order":173},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Сенча классик","note":"Японский чай из листьев раннего сбора","alias":"","ru":"","mass":"400 мл","cost":370,"key":85,"id":212,"g":22,"by":0,"order":174},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Сенча классик","note":"Японский чай из листьев раннего сбора","alias":"","ru":"","mass":"1000 мл","cost":650,"key":85,"id":213,"g":22,"by":0,"order":175},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Жасмин","note":"Весенний чай и белый жасмин","alias":"","ru":"","mass":"400 мл","cost":400,"key":87,"id":214,"g":22,"by":0,"order":176},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Жасмин","note":"Весенний чай и белый жасмин","alias":"","ru":"","mass":"1000 мл","cost":700,"key":87,"id":215,"g":22,"by":0,"order":177},{"card":1,"group":"Чай","part":"Белый чай","name":"Супериор Жу Бао","note":"Фуцзянь · Белый чай ручной скрутки","alias":"","ru":"","mass":"400 мл","cost":600,"key":89,"id":216,"g":22,"by":0,"order":178},{"card":1,"group":"Чай","part":"Белый чай","name":"Супериор Жу Бао","note":"Фуцзянь · Белый чай ручной скрутки","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":89,"id":217,"g":22,"by":0,"order":179},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Женьшеневый улун","note":"Китайский улун и женьшень","alias":"","ru":"","mass":"400 мл","cost":500,"key":91,"id":218,"g":22,"by":0,"order":180},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Женьшеневый улун","note":"Китайский улун и женьшень","alias":"","ru":"","mass":"1000 мл","cost":850,"key":91,"id":219,"g":22,"by":0,"order":181},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Молочный улун","note":"","alias":"","ru":"","mass":"400 мл","cost":550,"key":93,"id":220,"g":22,"by":0,"order":182},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Молочный улун","note":"","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":93,"id":221,"g":22,"by":0,"order":183},{"card":1,"group":"Чай","part":"Фруктовый чай","name":"Фруктовый чай","note":"Садовые ягоды и гибискус","alias":"","ru":"","mass":"400 мл","cost":500,"key":95,"id":222,"g":22,"by":0,"order":184},{"card":1,"group":"Чай","part":"Фруктовый чай","name":"Фруктовый чай","note":"Садовые ягоды и гибискус","alias":"","ru":"","mass":"1000 мл","cost":850,"key":95,"id":223,"g":22,"by":0,"order":185},{"card":1,"group":"Авторские чаи","part":"","name":"Чай «Душевный»","note":"Пуэр, молоко, имбирь и мёд","alias":"","ru":"","mass":"450 мл","cost":850,"key":97,"id":224,"g":23,"by":0,"order":186},{"card":1,"group":"Авторские чаи","part":"","name":"Чай «Душевный»","note":"Пуэр, молоко, имбирь и мёд","alias":"","ru":"","mass":"1000 мл","cost":1500,"key":97,"id":225,"g":23,"by":0,"order":187},{"card":1,"group":"Авторские чаи","part":"","name":"Согревающий чай","note":"Свежий имбирь, цитрус и мёд","alias":"","ru":"","mass":"450 мл","cost":700,"key":99,"id":226,"g":23,"by":0,"order":188},{"card":1,"group":"Авторские чаи","part":"","name":"Согревающий чай","note":"Свежий имбирь, цитрус и мёд","alias":"","ru":"","mass":"1000 мл","cost":1300,"key":99,"id":227,"g":23,"by":0,"order":189},{"card":1,"group":"Авторские чаи","part":"","name":"Ягодный чай","note":"Ежевика, клубника, малиновое пюре, голубика, лайм, лимон и мёд","alias":"","ru":"","mass":"450 мл","cost":900,"key":101,"id":228,"g":23,"by":0,"order":190},{"card":1,"group":"Авторские чаи","part":"","name":"Ягодный чай","note":"Ежевика, клубника, малиновое пюре, голубика, лайм, лимон и мёд","alias":"","ru":"","mass":"1000 мл","cost":1600,"key":101,"id":229,"g":23,"by":0,"order":191},{"card":1,"group":"Авторские чаи","part":"","name":"Облепиховый с грушей","note":"Облепиха, груша и мёд","alias":"","ru":"","mass":"450 мл","cost":800,"key":103,"id":230,"g":23,"by":0,"order":192},{"card":1,"group":"Авторские чаи","part":"","name":"Облепиховый с грушей","note":"Облепиха, груша и мёд","alias":"","ru":"","mass":"1000 мл","cost":1450,"key":103,"id":231,"g":23,"by":0,"order":193},{"card":1,"group":"Авторские чаи","part":"","name":"Малиново-имбирный","note":"Малина, мёд и имбирь","alias":"","ru":"","mass":"450 мл","cost":900,"key":105,"id":232,"g":23,"by":0,"order":194},{"card":1,"group":"Авторские чаи","part":"","name":"Малиново-имбирный","note":"Малина, мёд и имбирь","alias":"","ru":"","mass":"1000 мл","cost":1600,"key":105,"id":233,"g":23,"by":0,"order":195},{"card":1,"group":"Авторские чаи","part":"","name":"Клубнично-мятный","note":"Клубника, клюква, мята, мёд и имбирь","alias":"","ru":"","mass":"450 мл","cost":700,"key":107,"id":234,"g":23,"by":0,"order":196},{"card":1,"group":"Авторские чаи","part":"","name":"Клубнично-мятный","note":"Клубника, клюква, мята, мёд и имбирь","alias":"","ru":"","mass":"1000 мл","cost":1300,"key":107,"id":235,"g":23,"by":0,"order":197},{"card":1,"group":"Элитные чаи","part":"","name":"Дянь Хун Цзинь Хао «Золотой ворс»","note":"Красный чай из провинции Юньнань","alias":"","ru":"","mass":"400 мл","cost":800,"key":109,"id":236,"g":24,"by":0,"order":198},{"card":1,"group":"Элитные чаи","part":"","name":"Дянь Хун Цзинь Хао «Золотой ворс»","note":"Красный чай из провинции Юньнань","alias":"","ru":"","mass":"1000 мл","cost":1450,"key":109,"id":237,"g":24,"by":0,"order":199},{"card":1,"group":"Элитные чаи","part":"","name":"Да Хун Пао «Большой красный халат»","note":"","alias":"","ru":"","mass":"400 мл","cost":990,"key":111,"id":238,"g":24,"by":0,"order":200},{"card":1,"group":"Элитные чаи","part":"","name":"Да Хун Пао «Большой красный халат»","note":"","alias":"","ru":"","mass":"1000 мл","cost":1550,"key":111,"id":239,"g":24,"by":0,"order":201},{"card":1,"group":"Травяной чай","part":"","name":"Саган Дайля","note":"Трава саган-дайля","alias":"","ru":"","mass":"400 мл","cost":700,"key":113,"id":240,"g":25,"by":0,"order":202},{"card":1,"group":"Травяной чай","part":"","name":"Саган Дайля","note":"Трава саган-дайля","alias":"","ru":"","mass":"1000 мл","cost":1300,"key":113,"id":241,"g":25,"by":0,"order":203},{"card":1,"group":"Травяной чай","part":"","name":"Алтайский сбор","note":"Иван-чай, зелёный чай, таволга, лист берёзы, лист крапивы, эхинацея, душица, шиповник","alias":"","ru":"","mass":"400 мл","cost":550,"key":115,"id":242,"g":25,"by":0,"order":204},{"card":1,"group":"Травяной чай","part":"","name":"Алтайский сбор","note":"Иван-чай, зелёный чай, таволга, лист берёзы, лист крапивы, эхинацея, душица, шиповник","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":115,"id":243,"g":25,"by":0,"order":205},{"card":1,"group":"Травяной чай","part":"","name":"Лавандовый","note":"Цветки лаванды","alias":"","ru":"","mass":"400 мл","cost":550,"key":117,"id":244,"g":25,"by":0,"order":206},{"card":1,"group":"Травяной чай","part":"","name":"Лавандовый","note":"Цветки лаванды","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":117,"id":245,"g":25,"by":0,"order":207},{"card":1,"group":"Травяной чай","part":"","name":"Ромашковый","note":"Цветки ромашки","alias":"","ru":"","mass":"400 мл","cost":500,"key":119,"id":246,"g":25,"by":0,"order":208},{"card":1,"group":"Травяной чай","part":"","name":"Ромашковый","note":"Цветки ромашки","alias":"","ru":"","mass":"1000 мл","cost":900,"key":119,"id":247,"g":25,"by":0,"order":209},{"card":1,"group":"Травяной чай","part":"","name":"Иван-чай","note":"","alias":"","ru":"","mass":"400 мл","cost":500,"key":121,"id":248,"g":25,"by":0,"order":210},{"card":1,"group":"Травяной чай","part":"","name":"Иван-чай","note":"","alias":"","ru":"","mass":"1000 мл","cost":900,"key":121,"id":249,"g":25,"by":0,"order":211},{"card":1,"group":"Травяной чай","part":"","name":"Крем-карамель","note":"Южная Африка · Ваниль и карамель","alias":"","ru":"","mass":"400 мл","cost":600,"key":123,"id":250,"g":25,"by":0,"order":212},{"card":1,"group":"Травяной чай","part":"","name":"Крем-карамель","note":"Южная Африка · Ваниль и карамель","alias":"","ru":"","mass":"1000 мл","cost":1100,"key":123,"id":251,"g":25,"by":0,"order":213},{"card":1,"group":"Травяной чай","part":"","name":"Французская роза","note":"Бутоны роз","alias":"","ru":"","mass":"400 мл","cost":600,"key":125,"id":252,"g":25,"by":0,"order":214},{"card":1,"group":"Травяной чай","part":"","name":"Французская роза","note":"Бутоны роз","alias":"","ru":"","mass":"1000 мл","cost":1100,"key":125,"id":253,"g":25,"by":0,"order":215},{"card":2,"group":"Вина по бокалам","part":"Белые вина","name":"Le Grand Noir Winemaker'S Selection Chardonnay","note":"","alias":"LE GRAND NOIR WINEMAKER'S SELECTION CHARDONNAY","ru":"Ле Гран Нуар Вайнмэйкерс Селекшн Шардоне","mass":"125 мл","cost":800,"key":127,"id":254,"g":26,"by":0,"order":216},{"card":2,"group":"Вина по бокалам","part":"Белые вина","name":"Pinot Grigio Delle Venezie Casa Sant'Orsola","note":"","alias":"PINOT GRIGIO DELLE VENEZIE CASA SANT'ORSOLA","ru":"Пино Гриджио Делле Венезье Каса Сант'Орсола","mass":"125 мл","cost":960,"key":128,"id":255,"g":26,"by":0,"order":217},{"card":2,"group":"Вина по бокалам","part":"Белые вина","name":"Sauvignon Blanc Misty Cliff","note":"","alias":"SAUVIGNON BLANC MISTY CLIFF","ru":"Совиньон Блан Мисти Клифф","mass":"125 мл","cost":950,"key":129,"id":256,"g":26,"by":0,"order":218},{"card":2,"group":"Вина по бокалам","part":"Розовые вина","name":"Freschello Rosato VDT","note":"","alias":"FRESCHELLO ROSATO VDT","ru":"Фрескелло Розато","mass":"125 мл","cost":750,"key":130,"id":257,"g":26,"by":0,"order":219},{"card":2,"group":"Вина по бокалам","part":"Красные вина","name":"Le Grand Noir Winemaker'S Selection Cabernet Sauvignon","note":"","alias":"LE GRAND NOIR WINEMAKER'S SELECTION CABERNET SAUVIGNON","ru":"Ле Гран Нуар Вайнмэйкерс Селекшн Каберне Совиньон","mass":"125 мл","cost":800,"key":131,"id":258,"g":26,"by":0,"order":220},{"card":2,"group":"Вина по бокалам","part":"Красные вина","name":"Bio Bio Merlot","note":"","alias":"BIO BIO MERLOT","ru":"Био Био Мерло","mass":"125 мл","cost":750,"key":132,"id":259,"g":26,"by":0,"order":221},{"card":2,"group":"Вина по бокалам","part":"Красные вина","name":"Montepulciano D'Abruzzo Fratelli Martini Secondo Luigi","note":"","alias":"MONTEPULCIANO D'ABRUZZO FRATELLI MARTINI SECONDO LUIGI","ru":"Монтепульчано Д'Абруццо Фрателли Мартини Секондо Луиджи","mass":"125 мл","cost":960,"key":133,"id":260,"g":26,"by":0,"order":222},{"card":2,"group":"Вина по бокалам","part":"Белый портвейн","name":"Barros White","note":"","alias":"BARROS WHITE","ru":"Барруш Уайт","mass":"100 мл","cost":1050,"key":134,"id":261,"g":26,"by":0,"order":223},{"card":2,"group":"Вина по бокалам","part":"Красный портвейн","name":"Barros Ruby","note":"","alias":"BARROS RUBY","ru":"Барруш Руби","mass":"100 мл","cost":1050,"key":135,"id":262,"g":26,"by":0,"order":224},{"card":2,"group":"Вина по бокалам","part":"Херес","name":"Valdespino Cream Isabela","note":"","alias":"VALDESPINO CREAM ISABELA","ru":"Вальдеспино Крим Изабелла","mass":"100 мл","cost":1300,"key":136,"id":263,"g":26,"by":0,"order":225},{"card":2,"group":"Шампанские вина","part":"","name":"Moet & Chandon Brut","note":"","alias":"MOET & CHANDON BRUT","ru":"Моет Шандон Брют","mass":"750 мл","cost":18200,"key":137,"id":264,"g":27,"by":0,"order":226},{"card":2,"group":"Шампанские вина","part":"","name":"Moet & Chandon Rose","note":"","alias":"MOET & CHANDON ROSE","ru":"Моет Шандон Розе","mass":"750 мл","cost":22900,"key":138,"id":265,"g":27,"by":0,"order":227},{"card":2,"group":"Шампанские вина","part":"","name":"Veuve Clicquot Rose","note":"","alias":"VEUVE CLICQUOT ROSE","ru":"Вдова Клико Розе","mass":"750 мл","cost":24100,"key":139,"id":266,"g":27,"by":0,"order":228},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Brut Premier","note":"","alias":"LOUIS ROEDERER BRUT PREMIER","ru":"Луи Родерер Брют Премьер","mass":"375 мл","cost":15500,"key":140,"id":267,"g":27,"by":0,"order":229},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Brut Premier","note":"","alias":"LOUIS ROEDERER BRUT PREMIER","ru":"Луи Родерер Брют Премьер","mass":"750 мл","cost":28500,"key":140,"id":268,"g":27,"by":0,"order":230},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Vintage Rose","note":"","alias":"LOUIS ROEDERER VINTAGE ROSE","ru":"Луи Родерер Винтаж Розе","mass":"750 мл","cost":39000,"key":142,"id":269,"g":27,"by":0,"order":231},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco DOC Spumante Oro Casa Defra","note":"","alias":"PROSECCO DOC SPUMANTE ORO CASA DEFRA","ru":"Просекко Спуманте Оро Каса Дефра","mass":"200 мл","cost":1750,"key":143,"id":270,"g":28,"by":0,"order":232},{"card":2,"group":"Игристые вина","part":"","name":"Martini Brut","note":"","alias":"MARTINI BRUT","ru":"Мартини Брют","mass":"750 мл","cost":4000,"key":144,"id":271,"g":28,"by":0,"order":233},{"card":2,"group":"Игристые вина","part":"","name":"Martini Prosecco DOC","note":"","alias":"MARTINI PROSECCO DOC","ru":"Мартини Просекко","mass":"187 мл","cost":1500,"key":145,"id":272,"g":28,"by":0,"order":234},{"card":2,"group":"Игристые вина","part":"","name":"Martini Prosecco DOC","note":"","alias":"MARTINI PROSECCO DOC","ru":"Мартини Просекко","mass":"750 мл","cost":4800,"key":145,"id":273,"g":28,"by":0,"order":235},{"card":2,"group":"Игристые вина","part":"","name":"Martini Asti DOCG","note":"","alias":"MARTINI ASTI DOCG","ru":"Мартини Асти","mass":"187 мл","cost":1500,"key":147,"id":274,"g":28,"by":0,"order":236},{"card":2,"group":"Игристые вина","part":"","name":"Martini Asti DOCG","note":"","alias":"MARTINI ASTI DOCG","ru":"Мартини Асти","mass":"750 мл","cost":4800,"key":147,"id":275,"g":28,"by":0,"order":237},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Spumante Fiorino D'Oro","note":"","alias":"PROSECCO SPUMANTE FIORINO D'ORO","ru":"Просекко Спуманте Фиорино Д'Оро","mass":"750 мл","cost":4200,"key":149,"id":276,"g":28,"by":0,"order":238},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Spumante Fiorino D'Oro","note":"","alias":"PROSECCO SPUMANTE FIORINO D'ORO","ru":"Просекко Спуманте Фиорино Д'Оро","mass":"150 мл","cost":1000,"key":149,"id":277,"g":28,"by":0,"order":239},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Rose Casa Defra","note":"","alias":"PROSECCO ROSE CASA DEFRA","ru":"Просекко Розе Каза Дефра","mass":"750 мл","cost":5100,"key":151,"id":278,"g":28,"by":0,"order":240},{"card":2,"group":"Игристые вина","part":"","name":"Cava Castell Llord","note":"","alias":"CAVA CASTELL LLORD","ru":"Кава Кастел Лорд","mass":"750 мл","cost":4800,"key":152,"id":279,"g":28,"by":0,"order":241},{"card":2,"group":"Игристые вина","part":"","name":"Cremant De Bourgogne Brut Rose, Andre Delorme","note":"","alias":"CREMANT DE BOURGOGNE BRUT ROSE, ANDRE DELORME","ru":"Креман Де Бургонь Брют Розе, Андре Делорм","mass":"750 мл","cost":7000,"key":153,"id":280,"g":28,"by":0,"order":242},{"card":2,"group":"Игристые вина","part":"","name":"Cremant De Bourgogne Extra Brut, Andre Delorme","note":"","alias":"CREMANT DE BOURGOGNE EXTRA BRUT, ANDRE DELORME","ru":"Креман Де Бургонь Экстра Брют, Андре Делорм","mass":"750 мл","cost":7000,"key":154,"id":281,"g":28,"by":0,"order":243},{"card":2,"group":"Белые вина","part":"Франция","name":"Riesling Alsace, Trimbach","note":"Эльзас · Рислинг","alias":"RIESLING ALSACE, TRIMBACH","ru":"Рислинг Эльзас, Тримбах","mass":"375 мл","cost":7500,"key":155,"id":282,"g":29,"by":0,"order":244},{"card":2,"group":"Белые вина","part":"Франция","name":"Riesling Alsace, Trimbach","note":"Эльзас · Рислинг","alias":"RIESLING ALSACE, TRIMBACH","ru":"Рислинг Эльзас, Тримбах","mass":"750 мл","cost":11700,"key":155,"id":283,"g":29,"by":0,"order":245},{"card":2,"group":"Белые вина","part":"Франция","name":"Gewurztraminer Alsace, Trimbach","note":"Эльзас · Гевюрцтраминер","alias":"GEWURZTRAMINER ALSACE, TRIMBACH","ru":"Гевюрцтраминер Эльзас, Тримбах","mass":"375 мл","cost":7500,"key":157,"id":284,"g":29,"by":0,"order":246},{"card":2,"group":"Белые вина","part":"Франция","name":"Gewurztraminer Alsace, Trimbach","note":"Эльзас · Гевюрцтраминер","alias":"GEWURZTRAMINER ALSACE, TRIMBACH","ru":"Гевюрцтраминер Эльзас, Тримбах","mass":"750 мл","cost":11700,"key":157,"id":285,"g":29,"by":0,"order":247},{"card":2,"group":"Белые вина","part":"Франция","name":"Puligny-Montrachet, Joseph Drouhin","note":"Бургундия · Шардоне","alias":"PULIGNY-MONTRACHET, JOSEPH DROUHIN","ru":"Пюлиньи-Монраше, Жозеф Друэн","mass":"375 мл","cost":26000,"key":159,"id":286,"g":29,"by":0,"order":248},{"card":2,"group":"Белые вина","part":"Франция","name":"Puligny-Montrachet, Joseph Drouhin","note":"Бургундия · Шардоне","alias":"PULIGNY-MONTRACHET, JOSEPH DROUHIN","ru":"Пюлиньи-Монраше, Жозеф Друэн","mass":"750 мл","cost":46500,"key":159,"id":287,"g":29,"by":0,"order":249},{"card":2,"group":"Белые вина","part":"Франция","name":"Chablis, Jean-Marc Brocard","note":"Бургундия · Шардоне","alias":"CHABLIS, JEAN-MARC BROCARD","ru":"Шабли, Жан-Марк Брокар","mass":"375 мл","cost":7500,"key":161,"id":288,"g":29,"by":0,"order":250},{"card":2,"group":"Белые вина","part":"Франция","name":"Chablis, Jean-Marc Brocard","note":"Бургундия · Шардоне","alias":"CHABLIS, JEAN-MARC BROCARD","ru":"Шабли, Жан-Марк Брокар","mass":"750 мл","cost":12300,"key":161,"id":289,"g":29,"by":0,"order":251},{"card":2,"group":"Белые вина","part":"Франция","name":"Chablis Premier Cru, Jean-Marc Brocard","note":"Бургундия · Шардоне","alias":"CHABLIS PREMIER CRU, JEAN-MARC BROCARD","ru":"Шабли Премье Крю, Жан-Марк Брокар","mass":"750 мл","cost":19500,"key":163,"id":290,"g":29,"by":0,"order":252},{"card":2,"group":"Белые вина","part":"Франция","name":"Les Carmes De Rieussec (sauternes)","note":"Бордо · Мюскадель 2%, Семильон 97%, Совиньон Блан 1%","alias":"LES CARMES DE RIEUSSEC (SAUTERNES)","ru":"Карм Де Риессек (сотерн)","mass":"375 мл","cost":8000,"key":164,"id":291,"g":29,"by":0,"order":253},{"card":2,"group":"Белые вина","part":"Франция","name":"Chateau Argadens Maison Sichel","note":"Бордо · Совиньон Блан, Семийон","alias":"CHATEAU ARGADENS MAISON SICHEL","ru":"Шато Аргаданс Мезон Сишель","mass":"750 мл","cost":9200,"key":165,"id":292,"g":29,"by":0,"order":254},{"card":2,"group":"Белые вина","part":"Франция","name":"Sancerre Les Baronnes, Henri Bourgeois","note":"Долина Луары · Совиньон Блан","alias":"SANCERRE LES BARONNES, HENRI BOURGEOIS","ru":"Сансер Ле Барон, Анри Буржуа","mass":"375 мл","cost":8900,"key":166,"id":293,"g":29,"by":0,"order":255},{"card":2,"group":"Белые вина","part":"Франция","name":"Sancerre Les Baronnes, Henri Bourgeois","note":"Долина Луары · Совиньон Блан","alias":"SANCERRE LES BARONNES, HENRI BOURGEOIS","ru":"Сансер Ле Барон, Анри Буржуа","mass":"750 мл","cost":14700,"key":166,"id":294,"g":29,"by":0,"order":256},{"card":2,"group":"Белые вина","part":"Италия","name":"Vellodoro Pecorino Umani Ronchi","note":"Абруццо · Пекорино","alias":"VELLODORO PECORINO UMANI RONCHI","ru":"Веллодоро Пекорино Умани Ронки","mass":"750 мл","cost":6450,"key":168,"id":295,"g":29,"by":0,"order":257},{"card":2,"group":"Белые вина","part":"Италия","name":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca","note":"Пьемонт · Кортезе","alias":"GAVI DEI GAVI DOCG ETICHETTA NERA LA SCOLCA","ru":"Гави Дей Гави Этикетта Нера Ла Сколька","mass":"375 мл","cost":7800,"key":169,"id":296,"g":29,"by":0,"order":258},{"card":2,"group":"Белые вина","part":"Италия","name":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca","note":"Пьемонт · Кортезе","alias":"GAVI DEI GAVI DOCG ETICHETTA NERA LA SCOLCA","ru":"Гави Дей Гави Этикетта Нера Ла Сколька","mass":"750 мл","cost":13800,"key":169,"id":297,"g":29,"by":0,"order":259},{"card":2,"group":"Белые вина","part":"Италия","name":"Gavi Fratelli Martini Secondo Luigi","note":"Пьемонт · Кортезе","alias":"GAVI FRATELLI MARTINI SECONDO LUIGI","ru":"Гави Фрателли Мартини Секондо Луиджи","mass":"750 мл","cost":7000,"key":171,"id":298,"g":29,"by":0,"order":260},{"card":2,"group":"Белые вина","part":"Италия","name":"Pinot Grigio Mongris Collio DOC Marco Felluga","note":"Фриули-Венеция-Джулия · Пино Гриджио","alias":"PINOT GRIGIO MONGRIS COLLIO DOC MARCO FELLUGA","ru":"Пино Гриджио Монгрис Коллио Марко Феллуга","mass":"375 мл","cost":6300,"key":172,"id":299,"g":29,"by":0,"order":261},{"card":2,"group":"Белые вина","part":"Италия","name":"Pinot Grigio Mongris Collio DOC Marco Felluga","note":"Фриули-Венеция-Джулия · Пино Гриджио","alias":"PINOT GRIGIO MONGRIS COLLIO DOC MARCO FELLUGA","ru":"Пино Гриджио Монгрис Коллио Марко Феллуга","mass":"750 мл","cost":10000,"key":172,"id":300,"g":29,"by":0,"order":262},{"card":2,"group":"Белые вина","part":"Италия","name":"Priara Pinot Grigio","note":"Фриули-Венеция-Джулия · Пино Гриджио","alias":"PRIARA PINOT GRIGIO","ru":"Приара Пино Гриджио","mass":"750 мл","cost":6100,"key":174,"id":301,"g":29,"by":0,"order":263},{"card":2,"group":"Белые вина","part":"Италия","name":"Pfefferer, Colterenzio","note":"Трентино-Альто Адидже · Мускат жёлтый","alias":"PFEFFERER, COLTERENZIO","ru":"Пфефферер, Кольтеренцио","mass":"750 мл","cost":6100,"key":175,"id":302,"g":29,"by":0,"order":264},{"card":2,"group":"Белые вина","part":"Италия","name":"Albizzia Toscana Igt, Frescobaldi","note":"Тоскана · Шардоне","alias":"ALBIZZIA TOSCANA IGT, FRESCOBALDI","ru":"Альбицция Тоскана, Фрескобальди","mass":"750 мл","cost":6000,"key":176,"id":303,"g":29,"by":0,"order":265},{"card":2,"group":"Белые вина","part":"Италия","name":"Vermentino Rocca Di Frassinello","note":"Тоскана · Верментино","alias":"VERMENTINO ROCCA DI FRASSINELLO","ru":"Верментино Рокка Ди Фрассинелло","mass":"750 мл","cost":11000,"key":177,"id":304,"g":29,"by":0,"order":266},{"card":2,"group":"Белые вина","part":"Испания","name":"Pontellon Albarino Rias Baixas DO","note":"Риас Байшас · Альбариньо","alias":"PONTELLON ALBARINO RIAS BAIXAS DO","ru":"Понтейон Альбариньо Риас Байшас","mass":"750 мл","cost":7200,"key":178,"id":305,"g":29,"by":0,"order":267},{"card":2,"group":"Белые вина","part":"Португалия","name":"Mare & Grill Vinho Verde, White","note":"Виньо Верде · Аринто, Лоурейро, Тражадура","alias":"MARE & GRILL VINHO VERDE, WHITE","ru":"Маре & Гриль Виньо Верде, Белое","mass":"750 мл","cost":3900,"key":179,"id":306,"g":29,"by":0,"order":268},{"card":2,"group":"Белые вина","part":"Германия","name":"Urban Riesling","note":"Мозель · Рислинг","alias":"URBAN RIESLING","ru":"Урбан Рислинг","mass":"750 мл","cost":5200,"key":180,"id":307,"g":29,"by":0,"order":269},{"card":2,"group":"Белые вина","part":"Чили","name":"Carolina Reserva Chardonnay","note":"Аконкагуа · Шардоне","alias":"CAROLINA RESERVA CHARDONNAY","ru":"Каролина Резерва Шардоне","mass":"750 мл","cost":4200,"key":181,"id":308,"g":29,"by":0,"order":270},{"card":2,"group":"Белые вина","part":"Новая Зеландия","name":"Ned Sauvignon Blanc Marisco","note":"Мальборо · Совиньон Блан","alias":"NED SAUVIGNON BLANC MARISCO","ru":"Нед Совиньон Блан Мариско","mass":"750 мл","cost":9400,"key":182,"id":309,"g":29,"by":0,"order":271},{"card":2,"group":"Белые вина","part":"Южная Африка","name":"KWV Classic Sauvignon Blanc","note":"Западный Кейп · Совиньон Блан","alias":"KWV CLASSIC SAUVIGNON BLANC","ru":"Квв Классик Совиньон Блан","mass":"750 мл","cost":6000,"key":183,"id":310,"g":29,"by":0,"order":272},{"card":2,"group":"Белые вина","part":"Россия","name":"Рислинг Сикоры","note":"Кубань · Рислинг","alias":"","ru":"","mass":"750 мл","cost":5100,"key":184,"id":311,"g":29,"by":0,"order":273},{"card":2,"group":"Розовые вина","part":"Франция","name":"Belouve Rose Domaines Bunan","note":"Прованс · Сенсо, Каберне совиньон, Уньи блан","alias":"BELOUVE ROSE DOMAINES BUNAN","ru":"Белуве Розе, Домен Бюнан","mass":"750 мл","cost":9800,"key":185,"id":312,"g":30,"by":0,"order":274},{"card":2,"group":"Розовые вина","part":"Италия","name":"Pfefferer Pink, Colterenzio","note":"Трентино-Альто Адидже · Мускат жёлтый, Мерло, Пино нуар","alias":"PFEFFERER PINK, COLTERENZIO","ru":"Пфефферер Пинк, Кольтеренцио","mass":"750 мл","cost":6450,"key":186,"id":313,"g":30,"by":0,"order":275},{"card":2,"group":"Розовые вина","part":"Португалия","name":"Mare & Grill Vinho Verde Rose","note":"Виньо Верде · Эспадейро, Турига, Насьонал","alias":"MARE & GRILL VINHO VERDE ROSE","ru":"Маре & Гриль Виньо Верде Розе","mass":"750 мл","cost":3900,"key":187,"id":314,"g":30,"by":0,"order":276},{"card":2,"group":"Розовые вина","part":"США","name":"Crab & More Zinfandel","note":"Калифорния · Зинфандель","alias":"CRAB & MORE ZINFANDEL","ru":"Краб Энд Мо Зинфандель","mass":"750 мл","cost":4500,"key":188,"id":315,"g":30,"by":0,"order":277},{"card":2,"group":"Красные вина","part":"Франция","name":"Coteaux Bourguignon Rouge, Domaines Dominique Piron","note":"Бургундия · Гаме","alias":"COTEAUX BOURGUIGNON ROUGE, DOMAINES DOMINIQUE PIRON","ru":"Кото Бургион Руж, Домен Доминик Пирон","mass":"750 мл","cost":6900,"key":189,"id":316,"g":31,"by":0,"order":278},{"card":2,"group":"Красные вина","part":"Франция","name":"Grand Conseiller Pinot Noir Bouchard Aine & Fils","note":"Бургундия · Пино нуар","alias":"GRAND CONSEILLER PINOT NOIR BOUCHARD AINE & FILS","ru":"Гран Конселье Пино Нуар Бушар Эне И Фис","mass":"750 мл","cost":6900,"key":190,"id":317,"g":31,"by":0,"order":279},{"card":2,"group":"Красные вина","part":"Франция","name":"Pommard, Bouchard Pere & Fils","note":"Бургундия · Пино нуар","alias":"POMMARD, BOUCHARD PERE & FILS","ru":"Поммар, Бушар Пэр Э Фис","mass":"750 мл","cost":35000,"key":191,"id":318,"g":31,"by":0,"order":280},{"card":2,"group":"Красные вина","part":"Франция","name":"Chateau D'Arvigny Haut-Medoc AOC","note":"Бордо · Каберне Совиньон, Мерло, Каберне фран, Пти вердо","alias":"CHATEAU D'ARVIGNY HAUT-MEDOC AOC","ru":"Шато Д'Арвиньи О-Медок Аос","mass":"375 мл","cost":5500,"key":192,"id":319,"g":31,"by":0,"order":281},{"card":2,"group":"Красные вина","part":"Франция","name":"Chateau D'Arvigny Haut-Medoc AOC","note":"Бордо · Каберне Совиньон, Мерло, Каберне фран, Пти вердо","alias":"CHATEAU D'ARVIGNY HAUT-MEDOC AOC","ru":"Шато Д'Арвиньи О-Медок Аос","mass":"750 мл","cost":9000,"key":192,"id":320,"g":31,"by":0,"order":282},{"card":2,"group":"Красные вина","part":"Франция","name":"Chevalier D'Anthelme Cotes Du Rhone, Cellier Des Chartreux","note":"Южная Рона · Гренаш, Кариньян, Мурведр, Сенсо, Сира","alias":"CHEVALIER D'ANTHELME COTES DU RHONE, CELLIER DES CHARTREUX","ru":"Шевалье Д'Антельме Кот Дю Рон, Селье Де Шартро","mass":"750 мл","cost":5300,"key":194,"id":321,"g":31,"by":0,"order":283},{"card":2,"group":"Красные вина","part":"Франция","name":"Chateauneuf Du Pape Telegramme","note":"Южная Рона · Гренаш, Сира, Мурведр, Сенсо","alias":"CHATEAUNEUF DU PAPE TELEGRAMME","ru":"Шатонёф Дю Пап Телеграмм","mass":"750 мл","cost":27000,"key":195,"id":322,"g":31,"by":0,"order":284},{"card":2,"group":"Красные вина","part":"Италия","name":"Amarone Della Valpolicella Classico Doc, Domini Veneti","note":"Венето · Корвина веронезе, Корвиноне, Рондинелла","alias":"AMARONE DELLA VALPOLICELLA CLASSICO DOC, DOMINI VENETI","ru":"Амароне Делла Вальполичелла Классико, Домини Венети","mass":"750 мл","cost":17500,"key":196,"id":323,"g":31,"by":0,"order":285},{"card":2,"group":"Красные вина","part":"Италия","name":"Valpolicella Classico Speri Bio","note":"Венето · Корвина, Молинара, Рондинелла","alias":"VALPOLICELLA CLASSICO SPERI BIO","ru":"Вальполичелла Классико Спери Био","mass":"750 мл","cost":9200,"key":197,"id":324,"g":31,"by":0,"order":286},{"card":2,"group":"Красные вина","part":"Италия","name":"Briccotondo Barbera Fontanafredda","note":"Пьемонт · Барбера","alias":"BRICCOTONDO BARBERA FONTANAFREDDA","ru":"Бриккотондо Барбера Фонтанафредда","mass":"750 мл","cost":8200,"key":198,"id":325,"g":31,"by":0,"order":287},{"card":2,"group":"Красные вина","part":"Италия","name":"Barolo Mauro Molino","note":"Пьемонт · Неббиоло","alias":"BAROLO MAURO MOLINO","ru":"Бароло Мауро Молино","mass":"750 мл","cost":23400,"key":199,"id":326,"g":31,"by":0,"order":288},{"card":2,"group":"Красные вина","part":"Италия","name":"Montepulciano D'Abruzzo DOC Riparosso, Dino Illuminati","note":"Абруццо · Монтепульчано","alias":"MONTEPULCIANO D'ABRUZZO DOC RIPAROSSO, DINO ILLUMINATI","ru":"Монтепульчано Рипароссо, Дина Иллюминати","mass":"750 мл","cost":6300,"key":200,"id":327,"g":31,"by":0,"order":289},{"card":2,"group":"Красные вина","part":"Италия","name":"Brunello Di Montalcino DOCG Castello Banfi","note":"Тоскана · Санджовезе","alias":"BRUNELLO DI MONTALCINO DOCG CASTELLO BANFI","ru":"Брунелло Ди Монтальчино Кастелло Банфи","mass":"375 мл","cost":11700,"key":201,"id":328,"g":31,"by":0,"order":290},{"card":2,"group":"Красные вина","part":"Италия","name":"Brunello Di Montalcino DOCG Castello Banfi","note":"Тоскана · Санджовезе","alias":"BRUNELLO DI MONTALCINO DOCG CASTELLO BANFI","ru":"Брунелло Ди Монтальчино Кастелло Банфи","mass":"750 мл","cost":21500,"key":201,"id":329,"g":31,"by":0,"order":291},{"card":2,"group":"Красные вина","part":"Италия","name":"Sassi Chiusi","note":"Тоскана · Санджовезе, Мерло","alias":"SASSI CHIUSI","ru":"Сасси Кьюзи","mass":"750 мл","cost":14000,"key":203,"id":330,"g":31,"by":0,"order":292},{"card":2,"group":"Красные вина","part":"Италия","name":"Nipozzano Chianti Rufina Riserva DOCG","note":"Тоскана · Санджовезе, Мальвазия нера, Колорино, Мерло, Каберне Совиньон","alias":"NIPOZZANO CHIANTI RUFINA RISERVA DOCG","ru":"Нипоцциано Кьянти Руфина Резерва","mass":"375 мл","cost":6450,"key":204,"id":331,"g":31,"by":0,"order":293},{"card":2,"group":"Красные вина","part":"Италия","name":"Nipozzano Chianti Rufina Riserva DOCG","note":"Тоскана · Санджовезе, Мальвазия нера, Колорино, Мерло, Каберне Совиньон","alias":"NIPOZZANO CHIANTI RUFINA RISERVA DOCG","ru":"Нипоцциано Кьянти Руфина Резерва","mass":"750 мл","cost":10100,"key":204,"id":332,"g":31,"by":0,"order":294},{"card":2,"group":"Красные вина","part":"Италия","name":"Guidalberto, Tenuta San Guido","note":"Тоскана · Каберне Совиньон, Мерло, Санджовезе","alias":"GUIDALBERTO, TENUTA SAN GUIDO","ru":"Гуидальберто, Тенута Сан Гуидо","mass":"750 мл","cost":32200,"key":206,"id":333,"g":31,"by":0,"order":295},{"card":2,"group":"Красные вина","part":"Италия","name":"Remole Rosso","note":"Тоскана · Каберне Совиньон, Санджовезе","alias":"REMOLE ROSSO","ru":"Ремоле Россо","mass":"750 мл","cost":4650,"key":207,"id":334,"g":31,"by":0,"order":296},{"card":2,"group":"Красные вина","part":"Италия","name":"Pietraluna Felline","note":"Апулия · Негроамаро","alias":"PIETRALUNA FELLINE","ru":"Пьетралуна Феллине","mass":"750 мл","cost":8100,"key":208,"id":335,"g":31,"by":0,"order":297},{"card":2,"group":"Красные вина","part":"Испания","name":"Siglo Crianza, Bodegas Manzanos","note":"Риоха · Гарнача, Гринсиано, Темпранильо","alias":"SIGLO CRIANZA, BODEGAS MANZANOS","ru":"Сигло Крианса, Бодегас Мансанос","mass":"750 мл","cost":4600,"key":209,"id":336,"g":31,"by":0,"order":298},{"card":2,"group":"Красные вина","part":"Испания","name":"Finca Resalso Ribera Del Duero DO","note":"Рибера Дель Дуэро · Темпранильо","alias":"FINCA RESALSO RIBERA DEL DUERO DO","ru":"Финка Ресальсо Рибера Дель Дуэро","mass":"750 мл","cost":7200,"key":210,"id":337,"g":31,"by":0,"order":299},{"card":2,"group":"Красные вина","part":"США","name":"Crab & More Zinfandel","note":"Калифорния · Зинфандель","alias":"CRAB & MORE ZINFANDEL","ru":"Краб Энд Мо Зинфандель","mass":"750 мл","cost":4500,"key":211,"id":338,"g":31,"by":0,"order":300},{"card":2,"group":"Красные вина","part":"США","name":"Crossbarn Paul Hobbs Cabernet Sauvignon","note":"Калифорния · Каберне Совиньон","alias":"CROSSBARN PAUL HOBBS CABERNET SAUVIGNON","ru":"Кроссбарн Пол Хоббс Каберне Совиньон","mass":"750 мл","cost":32000,"key":212,"id":339,"g":31,"by":0,"order":301},{"card":2,"group":"Красные вина","part":"Аргентина","name":"Malbec Luigi Bosca","note":"Мендоса · Мальбек","alias":"MALBEC LUIGI BOSCA","ru":"Мальбек Луиджи Боска","mass":"750 мл","cost":6000,"key":213,"id":340,"g":31,"by":0,"order":302},{"card":2,"group":"Красные вина","part":"Чили","name":"Carolina Reserva Carmenere","note":"Долина Качапоаль · Карменер","alias":"CAROLINA RESERVA CARMENERE","ru":"Каролина Резерва Карменер","mass":"750 мл","cost":4500,"key":214,"id":341,"g":31,"by":0,"order":303},{"card":2,"group":"Красные вина","part":"Чили","name":"Vina Tarapaca Merlot","note":"Долина Маипо · Мерло","alias":"VINA TARAPACA MERLOT","ru":"Вина Тарапака Мерло","mass":"750 мл","cost":5300,"key":215,"id":342,"g":31,"by":0,"order":304},{"card":2,"group":"Красные вина","part":"Австралия","name":"Camden Park Shiraz, Byrne Vineyards","note":"Долина Баросса · Шираз","alias":"CAMDEN PARK SHIRAZ, BYRNE VINEYARDS","ru":"Камден Парк Шираз, Бёрн Виньярдз","mass":"750 мл","cost":4100,"key":216,"id":343,"g":31,"by":0,"order":305},{"card":2,"group":"Красные вина","part":"Южная Африка","name":"KWV Classic Shiraz","note":"Западный Кейп · Шираз","alias":"KWV CLASSIC SHIRAZ","ru":"Квв Классик Шираз","mass":"750 мл","cost":5800,"key":217,"id":344,"g":31,"by":0,"order":306},{"card":2,"group":"Красные вина","part":"Грузия","name":"Dugladze Kindzmarauli","note":"Кахетия · Саперави","alias":"DUGLADZE KINDZMARAULI","ru":"Дугладзе Киндзмараули","mass":"750 мл","cost":4100,"key":218,"id":345,"g":31,"by":0,"order":307}],"names":["Завтрак до 14:00","Стартеры","Холодные закуски","Салаты","Горячие закуски","Паста","Супы","Пицца/фокачча/хлеб","Мангал","Горячие блюда","Гарниры","Десерты","Детское меню","Пиво","Свежевыжатые соки","Безалкогольные коктейли","Молочные коктейли","Вода","Домашние напитки","Напитки","Согревающие напитки","Кофе","Чай","Авторские чаи","Элитные чаи","Травяной чай","Вина по бокалам","Шампанские вина","Игристые вина","Белые вина","Розовые вина","Красные вина"],"crops":[[0.016575,0.09047,0.312155,0.25],[0.358195,0.096685,0.641805,0.259669],[0.69337,0.095994,0.974217,0.236878],[0.040516,0.325967,0.313076,0.484116],[0.353591,0.319751,0.637201,0.481354],[0.688766,0.312845,0.973297,0.470304],[0.027624,0.541436,0.309392,0.70511],[0.35267,0.527624,0.64733,0.712707],[0.679558,0.539365,0.977901,0.706492],[0.018416,0.774862,0.313996,0.956492],[0.357274,0.780387,0.635359,0.957873],[0.683241,0.773481,0.966851,0.947514],[0.035912,0.05663,0.322284,0.247928],[0.35175,0.054558,0.650092,0.25],[0.678637,0.062155,0.97698,0.236878],[0.026703,0.292127,0.325967,0.480663],[0.349908,0.299724,0.640884,0.481354],[0.662063,0.289365,0.977901,0.477901],[0.020258,0.518646,0.32965,0.72721],[0.356354,0.53384,0.639963,0.718923],[0.661142,0.520028,0.97698,0.72721],[0.03407,0.769337,0.315838,0.973066],[0.335175,0.757597,0.654696,0.974448],[0.674954,0.787983,0.963168,0.952348],[0.017495,0.047652,0.309392,0.225138],[0.344383,0.044199,0.652855,0.220994],[0.686924,0.043508,0.980663,0.218232],[0.017495,0.296961,0.3186,0.458564],[0.347145,0.286602,0.651934,0.470304],[0.687845,0.30732,0.976059,0.44337],[0.035912,0.531768,0.293738,0.71547],[0.356354,0.525552,0.651934,0.720994],[0.68232,0.542127,0.97698,0.707873],[0.016575,0.763122,0.305709,0.978591],[0.348987,0.786602,0.64825,0.964779],[0.674033,0.779006,0.98895,0.973066],[0.021179,0.05732,0.322284,0.221685],[0.356354,0.05663,0.64733,0.220994],[0.677716,0.051105,0.96593,0.220994],[0.016575,0.308011,0.31768,0.471685],[0.349908,0.305249,0.650092,0.459945],[0.674954,0.311464,0.985267,0.468923],[0.015654,0.558702,0.315838,0.708564],[0.349908,0.549724,0.650092,0.714088],[0.680479,0.552486,0.981584,0.708564],[0.014733,0.796271,0.320442,0.96547],[0.349908,0.793508,0.638122,0.967541],[0.674954,0.808011,0.984346,0.95511],[0.027624,0.058011,0.310313,0.247238],[0.357274,0.063536,0.638122,0.244475],[0.676796,0.062845,0.970534,0.232044],[0.025783,0.298343,0.311234,0.485497],[0.348066,0.314227,0.631676,0.459254],[0.656538,0.292127,0.972376,0.48826],[0.028545,0.542818,0.312155,0.70511],[0.341621,0.54558,0.622468,0.708564],[0.660221,0.531768,0.977901,0.722376],[0.028545,0.78453,0.321363,0.946823],[0.337937,0.781077,0.635359,0.963398],[0.662983,0.787983,0.968692,0.950276],[0.030387,0.060083,0.325046,0.244475],[0.355433,0.049724,0.631676,0.244475],[0.674954,0.072514,0.968692,0.23895],[0.018416,0.298343,0.314917,0.482044],[0.342541,0.301105,0.64733,0.468923],[0.684162,0.290746,0.965009,0.477901],[0.048803,0.560083,0.299263,0.68163],[0.345304,0.529006,0.642726,0.708564],[0.674954,0.526934,0.968692,0.70511],[0.037753,0.790055,0.3186,0.93232],[0.339779,0.773481,0.641805,0.948895],[0.674954,0.78453,0.967772,0.934392]]};
const src={"j14":"assets/14.jpg","j17":"assets/17.jpg","a11":"assets/a11.webp","a15":"assets/a15.webp","a17":"assets/a17.webp","a18":"assets/a18.webp","a19":"assets/a19.webp","a20":"assets/a20.webp","a22":"assets/a22.webp","a23":"assets/a23.webp","a25":"assets/a25.webp","a26":"assets/a26.webp","a27":"assets/a27.webp","a29":"assets/a29.webp","a30":"assets/a30.webp","a33":"assets/a33.webp","a34":"assets/a34.webp","a35":"assets/a35.webp","a37":"assets/a37.webp","a39":"assets/a39.webp","a40":"assets/a40.webp","a41":"assets/a41.webp","a48":"assets/a48.webp","a49":"assets/a49.webp","a52":"assets/a52.webp","a64":"assets/a64.webp","a65":"assets/a65.webp","a66":"assets/a66.webp","a75":"assets/a75.webp","a76":"assets/a76.webp","a8":"assets/a8.webp","a9":"assets/a9.webp","base":"assets/base.webp","bun":"assets/bun.webp","dining":"assets/dining.webp","f25":"assets/f25.webp","f26":"assets/f26.webp","f29":"assets/f29.webp","f39":"assets/f39.webp","f40":"assets/f40.webp","f41":"assets/f41.webp","f49":"assets/f49.webp","f52":"assets/f52.webp","fish":"assets/fish.webp","l0":"assets/l0.webp","l1":"assets/l1.webp","l2":"assets/l2.webp","l3":"assets/l3.webp","l4":"assets/l4.webp","l5":"assets/l5.webp","levitate":"assets/levitate.webp","logo":"assets/logo.webp","p11":"assets/p11.jpg","p15":"assets/p15.jpg","p17":"assets/p17.jpg","p18":"assets/p18.webp","p19":"assets/p19.webp","p20":"assets/p20.jpg","p22":"assets/p22.jpg","p23":"assets/p23.jpg","p25":"assets/p25.jpg","p26":"assets/p26.jpg","p27":"assets/p27.webp","p30":"assets/p30.jpg","p32":"assets/p32.webp","p33":"assets/p33.jpg","p34":"assets/p34.jpg","p35":"assets/p35.jpg","p37":"assets/p37.jpg","p39":"assets/p39.jpg","p40":"assets/p40.webp","p41":"assets/p41.jpg","p48":"assets/p48.webp","p49":"assets/p49.jpg","p64":"assets/p64.jpg","p65":"assets/p65.jpg","p66":"assets/p66.jpg","p75":"assets/p75.jpg","p76":"assets/p76.webp","p8":"assets/p8.jpg","p9":"assets/p9.webp","part":"assets/part.webp","pass":"assets/pass.webp","pizza":"assets/pizza.webp","plated":"assets/plated.webp","rest":"assets/rest.webp","salmon":"assets/salmon.webp","stage15":"assets/stage15.webp","stage17":"assets/stage17.webp","stage18":"assets/stage18.webp","stage19":"assets/stage19.webp","stage20":"assets/stage20.webp","stage22":"assets/stage22.webp","stage23":"assets/stage23.webp","stage29":"assets/stage29.webp","stage30":"assets/stage30.webp","stage32":"assets/stage32.webp","stage52":"assets/stage52.webp","stage75":"assets/stage75.webp","stage8":"assets/stage8.webp","stage9":"assets/stage9.webp","stone":"assets/stone.webp","sweets":"assets/sweets.webp","t11":"assets/t11.webp","t15":"assets/t15.webp","t17":"assets/t17.webp","t18":"assets/t18.webp","t19":"assets/t19.webp","t20":"assets/t20.webp","t22":"assets/t22.webp","t23":"assets/t23.webp","t25":"assets/t25.webp","t26":"assets/t26.webp","t27":"assets/t27.webp","t29":"assets/t29.webp","t30":"assets/t30.webp","t32":"assets/t32.webp","t33":"assets/t33.webp","t34":"assets/t34.webp","t35":"assets/t35.webp","t37":"assets/t37.webp","t39":"assets/t39.webp","t40":"assets/t40.webp","t41":"assets/t41.webp","t48":"assets/t48.webp","t49":"assets/t49.webp","t52":"assets/t52.webp","t64":"assets/t64.webp","t65":"assets/t65.webp","t66":"assets/t66.webp","t75":"assets/t75.webp","t76":"assets/t76.webp","t8":"assets/t8.webp","t9":"assets/t9.webp","trays":"assets/trays.webp","under":"assets/under.webp"};
const popular=[32,29,40,39,49,26,25,41,52];
const slidePhoto=d=>d.photo;
const slideName=d=>d.id===26?'Уха «Поместье»':d.name;
const slideMeta=d=>d.by?money(d.by)+' за 100 гр · от '+d.mass:d.mass+' · '+cost(d);
// Keep the ingredient caption readable even when animation is disabled.
const slideParts=d=>d.layers
 ? [...new Set(d.layers.map(([,label])=>label))].join(' · ')
 : (d.note||'').replaceAll(', ',' · ');

let currentSlide=0,paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function slideMarkup(){
 const d=menu[popular[currentSlide]];
 const dots=popular.map((id,i)=>btn('pick','<i></i>',i,'dot','aria-label="'+slideName(menu[id])+'" aria-pressed="'+(i===currentSlide)+'"')).join('');
 return '<section class="feature" aria-roledescription="карусель" aria-label="Популярные блюда">'+
 '<img class="cover active" alt="" fetchpriority="high" src="'+src[slidePhoto(d)]+'"><img class="cover" alt="">'+
 '<canvas aria-hidden="true"></canvas><div class="shade"></div><div class="tagline">Популярные блюда</div>'+
 btn('dish','<span><strong>'+slideName(d)+'</strong><small>'+slideMeta(d)+'</small><span class="slideParts">'+slideParts(d)+'</span></span><i>'+icon('M5 19 19 5M6 5h13v13')+'</i>',d.id,'peek')+
 '<div class="player">'+dots+'</div></section>';
}
async function featuredParts(d){
 const result=[];
 const add=(pic,box,w,h,text,x,y,ratio=1)=>{
  result.push({pic,box:box.map((n,i)=>n*(i%2?pic.height/h:pic.width/w)),text,x,y,ratio});
 };
 if(d.id===52){
  const p=await load('pizza');
  const part=(box,t,x,y)=>add(p,box,1536,1024,t,x,y);
  part([23,18,708,322],'Рукола',200,176);
  part([796,99,714,212],'Креветки',222,200);
  part([39,449,696,165],'Лосось',158,248);
  part([808,415,684,224],'Кальмар',258,190);
 }else{
  const [p,fillet]=await Promise.all([load('salmon'),load('fish')]);
  add(fillet,[0,0,310,324],310,324,'Лосось на гриле',191,214);
  add(p,[104,92,473,422],1254,1254,'Огурец',152,216);
  add(p,[675,95,490,458],1254,1254,'Устричные грибы',236,170);
 }
 return result;
}
function startSlider(){
 const hero=q('.feature'),peek=q('.peek'),dots=[...hero.querySelectorAll('.dot')];
 const photos=[...hero.querySelectorAll('.cover')];
 const canvas=hero.querySelector('canvas'),ctx=canvas.getContext('2d');
 const duration=6000;
 let draw=null,previous=-1;
 function paint(){
  if(!draw)return;
  const w=Math.max(1,hero.clientWidth),h=Math.max(1,hero.clientHeight);
  const height=Math.round(390*h/w);
  const ratio=Math.min(2.5,Math.max(1.5,window.devicePixelRatio||1));
  const progress=Math.min(1,Math.max(0,(elapsed-850)/4200));
  const p=Math.min(1,progress/.385,(1-progress)/.385);
  if(canvas.height!==Math.round(height*ratio)){
   canvas.width=Math.round(390*ratio);canvas.height=Math.round(height*ratio);previous=-1
  }
  if(p===previous&&(!p||!isLive(menu[popular[currentSlide]])))return;
  draw(ctx,p,progress,true);previous=p;
  hero.style.setProperty('--unfold',soft(p/.51));
 }
 let live=true,stamp=0,wanted=currentSlide,point=null,visible=true,down=false,swiped=false;
 let elapsed=0,frame=0,last=0,waiting=false,prepared=false,ready=false;
 const step=n=>(n+popular.length)%popular.length;
 const active=()=>live&&!paused&&visible&&!document.hidden&&!down&&document.activeElement!==field&&!waiting&&ready;
 function schedule(){
  cancelAnimationFrame(frame);frame=0;last=0;
  if(active())frame=requestAnimationFrame(tick);
 }
 function tick(t){
  if(!active())return;
  const dt=last?Math.min(70,t-last):0;last=t;
  elapsed+=dt;paint();
  if(!prepared&&elapsed>900){
   prepared=true;load(slidePhoto(menu[popular[step(currentSlide+1)]])).catch(()=>{});
  }
  dots[currentSlide].style.setProperty('--progress',Math.min(1,elapsed/duration));
  if(elapsed>=duration){show(step(wanted+1));return}
  frame=requestAnimationFrame(tick);
 }
 function reset(){
  draw=null;previous=-1;canvas.style.opacity=0;hero.style.setProperty('--unfold',0);
  elapsed=0;prepared=false;waiting=false;ready=false;
  hero.classList.remove('static');
  dots.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===currentSlide));b.style.setProperty('--progress',0)});
  const d=menu[popular[currentSlide]],token=stamp;
  if(paused)return;
  makeScene(d).then(renderer=>{
   if(!live||token!==stamp)return;
   draw=renderer;paint();canvas.style.opacity=1;
  }).catch(()=>{if(token===stamp)hero.classList.add('static')}).finally(()=>{
   if(!live||token!==stamp)return;
   ready=true;schedule()
  })
 }
 async function show(index){
  const n=++stamp,d=menu[popular[index]];wanted=index;waiting=true;schedule();
  if(currentSlide!==index){
   try{
    await load(slidePhoto(d));
    if(!live||n!==stamp)return;
    const next=photos.find(im=>!im.classList.contains('active'));
    next.src=src[slidePhoto(d)];
    if(next.decode)await next.decode().catch(()=>{});
    if(!live||n!==stamp)return;
    currentSlide=index;peek.dataset.id=d.id;
    peek.querySelector('strong').textContent=slideName(d);peek.querySelector('small').textContent=slideMeta(d);
    peek.querySelector('.slideParts').textContent=slideParts(d);
    for(const im of photos)im.classList.toggle('active',im===next);
   }catch{if(n!==stamp||!live)return;wanted=index}
  }
  reset();
 }
 function click(e){
  const b=e.target.closest('button');
  if(!b)return;
  if(swiped&&e.detail){e.preventDefault();e.stopPropagation();swiped=false;return}
  if(b.dataset.act==='pick')show(Number(b.dataset.id));
 }
 function key(e){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(step(wanted+(e.key==='ArrowRight'?1:-1)))}
 }
 function begin(e){
  if(!e.isPrimary)return;
  down=true;swiped=false;point=[e.clientX,e.clientY];schedule();
 }
 function end(e){
  if(!point||!e.isPrimary)return;
  const dx=e.clientX-point[0],dy=e.clientY-point[1];point=null;down=false;
  if(e.type==='pointerup'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){
   swiped=true;show(step(wanted+(dx<0?1:-1)));
  }else schedule();
 }
 hero.addEventListener('click',click);hero.addEventListener('keydown',key);hero.addEventListener('pointerdown',begin);
 window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
 field.addEventListener('focus',schedule);field.addEventListener('blur',schedule);
 document.addEventListener('visibilitychange',schedule);
 const observer=window.IntersectionObserver?new IntersectionObserver(es=>{visible=es[0].isIntersecting;schedule()}):null;
 observer?.observe(hero);
 reset();
 dispose=()=>{draw=null;live=false;stamp++;cancelAnimationFrame(frame);observer?.disconnect();
  window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);
  field.removeEventListener('focus',schedule);field.removeEventListener('blur',schedule);
  document.removeEventListener('visibilitychange',schedule)};
}

const root=document.getElementById('pp-flow'),q=s=>root.querySelector(s),box=q('.content'),foot=q('footer'),field=q('input'),find=q('.finder');
const btn=(a,t,id='',cls='',more='')=>'<button type="button" class="control '+cls+'" data-act="'+a+'" data-id="'+id+'" '+more+'>'+t+'</button>';
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const arrow=icon('M9 5l7 7-7 7'),stack=icon('M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5');
const money=v=>String(v).replace(/(\d)(?=(\d{3})+$)/g,'$1 ')+' ₽';
const cost=(d,num=1)=>(d.by?'от ':'')+money(d.cost*num);
const measure=d=>(d.by?'от ':'')+d.mass+(d.by?' · '+money(d.by)+' за 100 гр':'');
const back=t=>btn('back',arrow+t,'','back');
const title=(t,sub='')=>'<div class="split"><h2>'+t+'</h2><span class="count">'+sub+'</span></div>';
root.style.setProperty('--mark','url("'+src.logo+'")');
const initial=()=>({tab:0,group:-1,part:0,search:'',mode:'menu',id:-1,limit:10});
const ordered=menu.filter(d=>!d.archived).sort((a,b)=>a.order-b.order);
const special=[...popular.map(i=>menu[i]),...ordered.filter(d=>d.photo&&!popular.includes(d.id))];
const clean=x=>x.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/стейк[а-я]*/g,'стейк').replace(/кревет[а-я]*/g,'кревет').replace(/лосос[а-я]*/g,'лосос').replace(/кури[а-я]*/g,'кури').replace(/цыплен[а-я]*/g,'кури').replace(/гриб[а-я]*/g,'гриб').replace(/рыб[а-я]*/g,'рыб').replace(/руккол/g,'рукол').replace(/цу[к]+ини/g,'цукини').replace(/помидор[а-я]*/g,'томат').replace(/томат[а-я]*/g,'томат').trim();
const aliases={26:'уха поместье',29:'стейк лосося рыба',28:'рыба',39:'стейк миньон',40:'рибай',41:'каре ягненка ягнятина',49:'лосось аль сальмоне',52:'рукола морепродукты'};
const searchIndex=menu.map(d=>clean([d.name,d.note,d.printed,d.part,names[d.g],d.ru,d.alias,d.mass,d.card===2?'вино винная карта':d.card===1?'барная карта напитки':'',names[d.g]==='Свежевыжатые соки'?'фреш':'',aliases[d.id],d.layers?.map(r=>r[1]).join(' ')].join(' ')));
let bag={},s=initial(),dispose=()=>{},depth=0;
try{const obj=JSON.parse(sessionStorage.getItem('pp-choice-1')||'{}');
 bag=Object.fromEntries(Object.entries(obj).filter(([id,n])=>menu[id]&&Number.isInteger(n)&&n>0&&n<=99))}catch{}
const save=()=>{try{sessionStorage.setItem('pp-choice-1',JSON.stringify(bag))}catch{}};
const chosen=()=>menu.filter(d=>bag[d.id]);
function total(){
 const all=chosen(),sum=all.reduce((a,d)=>a+bag[d.id]*d.cost,0),num=all.reduce((a,d)=>a+bag[d.id],0),min=all.some(d=>d.by);
 return {sum:(min?'от ':'')+money(sum),num,min};
}
const cache=new Map();
function load(k){
 if(!cache.has(k)){
 // Decode the original bytes separately from any lazy or hidden DOM image.
 const pending=(async()=>{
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
async function makeScene(d){
 if(isLive(d))return living(d);
 if(d.id===11)return tasting(d);
 return film(d);
}
async function standardParts(d){
 const keys=[...new Set(d.layers.filter(([id])=>id>=0).map(([id])=>id>=72?'pizza':'l'+Math.floor(id/12)))];
 const [pic,layers]=await Promise.all([d.layers.some(([i])=>i<0)?load(d.photo):null,Promise.all(keys.map(async k=>[k,await load(k)]))]);
 return layersFor(d,pic,Object.fromEntries(layers),crops,true);
}
const limited=window.matchMedia('(prefers-reduced-motion: reduce)');
function wire(d,preview){
 const pic=q('.pic'),can=q('canvas'),ctx=can.getContext('2d'),hint=q('.reveal span'),reveal=q('.reveal');
 const ratio=Math.min(3,Math.max(2,window.devicePixelRatio||1));
 function fit(){
  const h=Math.round(Math.max(320,Math.min(570,390*pic.clientHeight/Math.max(1,pic.clientWidth))));
  can.width=Math.round(390*ratio);can.height=Math.round(h*ratio);
 }
 fit();
 let alive=true,paint,track=1,now=0,dest=0,frame=0,last=0,flight=0,at=-1,intro=0;
 const measureTrack=()=>{track=Math.max(1,document.documentElement.scrollHeight-window.innerHeight)};
 const position=()=>Math.min(1,Math.max(0,window.scrollY/track));
 function put(t){
  const edge=d.id===11?.13:.40;
  const n=Math.max(0,Math.min(1,t/edge,(1-t)/edge));
  const p=limited.matches?Number(n>.56):n;
  if((p!==at||((isLive(d)||d.id===11)&&p>0))&&paint){paint(ctx,p,t);can.style.opacity=1;at=p;can.hidden=false;pic.classList.add('loaded')}
  const words=sceneAction(d,p>.53);
  if(hint.textContent!==words){hint.textContent=words;reveal.setAttribute('aria-expanded',String(p>.53));pic.setAttribute('aria-label',words)}
  q('.strip i').style.transform='scaleX('+t+')';
  const cue=q('.cue'),cueText=intro?'Листайте вниз':isLive(d)||d.id===11?(t>.98?'Снова вверх':t>.39?'Листайте дальше':'Листайте вниз'):t>.98?'Снова вверх':t>.6?'Собираем блюдо':t>.39?'Листайте, чтобы собрать':'Листайте вниз';if(cue.textContent!==cueText)cue.textContent=cueText;
 }
 // Preview only drives the scene. The full scroll range stays available afterwards.
 function stopIntro(){
  preview=false;cancelAnimationFrame(intro);intro=0;
 }
 function playIntro(){
  if(!preview||limited.matches||position()!==0)return;
  cancelAnimationFrame(frame);frame=0;
  let start;
  function run(t){
   start??=t;
   const elapsed=Math.max(0,t-start-650)/(d.id===11?3.5:isLive(d)?2.7:2.05);
   const u=Math.max(0,Math.min(1,elapsed/540,(1330-elapsed)/510));
   if(elapsed>=1330||limited.matches){stopIntro();now=dest=0;put(0);return}
   now=d.id===11?elapsed/1330:elapsed<540?.4*u:elapsed<820?.4+.2*(elapsed-540)/280:1-.4*u;put(now);
   intro=requestAnimationFrame(run);
  }
  intro=requestAnimationFrame(run);
 }
 function tick(t){
  frame=0;const dt=Math.max(6,Math.min(50,t-last));last=t;
  const delta=dest-now;
  now=limited.matches||Math.abs(delta)<.0006?dest:now+Math.sign(delta)*Math.min(Math.abs(delta)*(1-Math.exp(-dt/65)),dt*.00089);
  put(now);if(dest!==now)frame=requestAnimationFrame(tick);
 }
 function follow(){
  if(flight)return;
  dest=position();
  if(preview){if(!dest)return;stopIntro()}
  if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 function resize(){measureTrack();fit();at=-1;put(now);follow()}
 function cancel(){if(preview||flight){stopIntro();cancelAnimationFrame(flight);flight=0;follow()}}
 function toggle(){
  stopIntro();
  cancelAnimationFrame(flight);cancelAnimationFrame(frame);frame=0;
  const from=now,to=reveal.getAttribute('aria-expanded')==='true'?(position()===0?0:1):.5,started=performance.now();
  const run=t=>{const u=limited.matches?1:Math.max(0,Math.min(1,(t-started)/1060));
   now=dest=from+(to-from)*u*u*(3-2*u);
   window.scrollTo(0,track*now);put(now);if(u<1)flight=requestAnimationFrame(run);else flight=0};
  flight=requestAnimationFrame(run);
 }
 pic.onclick=reveal.onclick=toggle;
 const dialog=q('.serving');
 q('.actual').onclick=()=>{dialog.querySelector('img').src=src[d.photo];dialog.showModal()};
 dialog.onclick=()=>dialog.close();
 measureTrack();now=dest=position();put(now);
 Promise.all([makeScene(d),q('.fallback').decode().catch(()=>{})]).then(([renderer])=>{if(alive){paint=renderer;put(now);playIntro()}}).catch(()=>{if(alive){dispose();hint.textContent='Повторить загрузку';pic.onclick=reveal.onclick=()=>render(window.scrollY,true);q('.cue').textContent='Фото загружается с ошибкой'}});
 const events=[['scroll',follow],['resize',resize],['touchstart',cancel],['wheel',cancel],['keydown',cancel]];
 events.forEach(([ev,fn])=>window.addEventListener(ev,fn,{passive:true}));
 dispose=()=>{alive=false;stopIntro();events.forEach(([ev,fn])=>window.removeEventListener(ev,fn));cancelAnimationFrame(frame);cancelAnimationFrame(flight);paint=null};
}
const stillPhotos=new Set([7,10,12,13,14,16,24,28,31,36,56]);
const stillSrc=(id,thumb=false)=>'assets/'+(thumb?'thumb-':'')+'photo-'+id+'.webp';
function row(d,cart=false,waiter=false){
 if(d.id===126)return '<p class="hint extra">'+d.name+' · '+d.mass+' · '+money(d.cost)+'</p>';
 const count=bag[d.id]||0;
 const meta=[measure(d),d.card?names[d.g]:'',d.card&&d.part?d.part:'',d.noDiscount?'Без скидок':'',d.g===12?'Детское меню':d.g===0?'до 14:00':!d.card&&d.part&&s.search&&!cart?d.part:'',!cart?d.note:''].filter(Boolean).join(' · ');
 const name=(waiter?count+' × ':'')+(cart&&d.part&&d.g===8&&d.part!=='Стейки'?d.part+' · ':'')+d.name+'<small>'+meta+(cart?' · '+cost(d,count):'')+'</small>';
 const head=d.photo&&!cart?btn('dish','<span class="thumb"><img loading="lazy" src="'+src['t'+d.id]+'" alt="">'+(isLive(d)?icon('M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6'):stack)+'</span><span>'+name+'</span>',d.id,'name open'):stillPhotos.has(d.id)&&!cart?btn('dish','<span class="thumb"><img loading="lazy" src="'+stillSrc(d.id,true)+'" alt=""></span><span>'+name+'</span>',d.id,'name open'):'<span class="name">'+name+'</span>';
 const ops=waiter?'':cart?'<div class="qty">'+btn('minus','−',d.id,'touch','aria-label="Убрать одну порцию — '+d.name+'"')+'<span>'+count+'</span>'+btn('plus','+',d.id,'touch','aria-label="Добавить порцию — '+d.name+'"')+'</div>':'<div class="price">'+cost(d)+'</div>'+btn(count?'bag':'plus',count?'✓ '+count:'+',d.id,'touch'+(count?' on':''),'aria-label="'+(count?'В выборе — ':'Добавить — ')+d.name+'"');
 return '<div class="line">'+head+ops+'</div>'
}
const cardTitles=['Меню','Барная карта','Винная карта'];
const cardGroups=cardTitles.map((_,i)=>[...new Set(ordered.filter(d=>(d.card||0)===i).map(d=>d.g))]);
const categoryCount=g=>new Set(ordered.filter(d=>d.g===g).map(d=>d.key)).size;
function drinkRow(offer,searched){
 const d=offer[0];
 const info=[searched?names[d.g]:'',searched?d.part:'',d.ru,d.note].filter(Boolean);
 const lines=offer.map(x=>{
  const n=bag[x.id]||0;
  const add=btn(n?'bag':'plus',n?'✓ '+n:'+',x.id,'touch'+(n?' on':''),'aria-label="'+(n?'В выборе — ':'Добавить — ')+x.name+', '+x.mass+'"');
  return '<div class="pour"><span>'+x.mass+'</span><strong>'+money(x.cost)+'</strong>'+add+'</div>'
 }).join('');
 return '<article class="drink"><div class="caption"><h3>'+d.name+'</h3>'+info.map(t=>'<p>'+t+'</p>').join('')+'</div><div class="sizes">'+lines+'</div></article>'
}
function list(){
 const term=clean(s.search),searched=!!s.search.trim(),g=s.group;
 let rows=ordered.filter(d=>searched?term!==''&&term.split(' ').every(w=>searchIndex[d.id].includes(w)):d.g===g);
 const parts=[...new Set(rows.map(d=>d.part).filter(Boolean))];
 const label=searched?'Сбросить поиск':s.tab?cardTitles[s.tab]:'Все разделы';
 let html=back(label);
 if(!searched&&g===8){
  html+=title(names[g],String(rows.length));
  html+='<div class="tools">'+parts.map((p,i)=>btn('part',p,i,'','aria-pressed="'+(s.part===i)+'"')).join('')+'</div>';
  rows=rows.filter(d=>d.part===parts[s.part]);
 }
 const sets=[];
 for(const d of rows){
  if(d.card&&sets.at(-1)?.[0].key===d.key)sets.at(-1).push(d);
  else sets.push([d]);
 }
 if(searched||g!==8)html+=title(searched?'Результаты':names[g],String(sets.length));
 if(!searched&&names[g]==='Кофе')html+='<p class="addition">Альтернативное молоко +80 ₽</p>';
 if(!searched&&['Чай','Травяной чай','Авторские чаи','Элитные чаи'].includes(names[g]))html+='<p class="addition">К чаю можно добавить имбирь, мяту или чабрец по 80 ₽</p>';
 if(!sets.length)html+='<p class="empty">Ничего не нашли. Попробуйте другое название или ингредиент.</p>';
 let prev='';
 for(const set of sets.slice(0,s.limit)){
  const d=set[0];
  if(!searched&&d.card&&d.part&&prev!==d.part){
   html+='<h3 class="region">'+d.part+'</h3>';prev=d.part;
  }
  html+=d.card?drinkRow(set,searched):row(d);
 }
 if(sets.length>s.limit)html+=btn('more','Показать ещё · '+(sets.length-s.limit),'','more');
 return html;
}
function home(){
 const groups=cardGroups[s.tab];
 if(s.tab){
  const cards=groups.map(g=>btn('cat','<span>'+names[g]+'</span><small>'+categoryCount(g)+'</small>'+arrow,g)).join('');
  return btn('home',arrow+'К меню','','back')+title(cardTitles[s.tab])+'<div class="directory">'+cards+'</div>';
 }
 const html='<div class="cats">'+groups.map(i=>btn('cat','<span>'+names[i].replaceAll('/','/<wbr>')+'</span>'+arrow,i)).join('')+'</div>';
 return '<div class="overview">'+slideMarkup()+'<section class="sections"><div class="cap"><h2>Меню</h2></div>'+html+'</section></div>';
}
function stillDetail(d){
 return '<div class="dishTop">'+back('К меню')+'</div>'+
 '<div class="pic"><img class="fallback" alt="'+d.name+'" src="'+stillSrc(d.id)+'"></div>'+
 '<div class="solo"><div class="meters"><span>'+(d.part||names[d.g])+'</span></div>'+
 '<div class="dishSummary"><h2>'+d.name+'</h2><p class="dishFacts"><strong>'+cost(d)+'</strong><span>'+measure(d)+'</span></p></div>'+
 '<p class="hint">'+(d.note||'')+(d.noDiscount?(d.note?' · ':'')+'Без скидок':'')+'</p></div>';
}
function detail(d){
 if(stillPhotos.has(d.id))return stillDetail(d);
 const alt=d.layers?d.layers.map((v,i)=>i?v[1].toLowerCase():v[1]).join(', '):d.note;
 return '<div class="dishTop">'+back('К меню')+'<button type="button" class="actual" aria-haspopup="dialog">Фото подачи</button><dialog class="serving"><img alt="'+d.name+'"><button type="button">Закрыть</button></dialog><div class="steps">'+btn('prev',arrow,'','before','aria-label="Предыдущее блюдо"')+'<span>'+(special.indexOf(d)+1)+' / '+special.length+'</span>'+btn('next',arrow,'','','aria-label="Следующее блюдо"')+'</div></div>'+
 '<button type="button" class="pic '+(filmIds.includes(d.id)&&d.id!==11?'cinema':'living')+'" aria-label="'+sceneAction(d,false)+'"><img class="fallback" alt="'+d.name+'" src="'+src[d.photo]+'"><canvas hidden role="img" aria-label="'+alt+'"></canvas></button>'+
 '<div class="solo"><div class="strip"><i></i></div><div class="meters"><span>'+(d.part||names[d.g])+'</span><span class="cue">Листайте вниз</span></div><div class="dishSummary"><h2>'+d.name+'</h2><p class="dishFacts"><strong>'+cost(d)+'</strong><span>'+measure(d)+'</span></p></div><p class="hint">'+(d.note||(d.name.length>43?'':alt))+(d.noDiscount?' · Без скидок':'')+'</p></div>'+
 '<button class="reveal" type="button" aria-expanded="false">'+(isLive(d)?icon('M4 10V4h6 M14 4h6v6 M20 14v6h-6 M10 20H4v-6'):stack)+'<span>'+sceneAction(d,false)+'</span>'+arrow+'</button>'
}
function render(y=0,preview=false){
 dispose();dispose=()=>{};
 const {num,sum,min}=total(),normal=s.mode==='menu',wait=s.mode==='waiter',dish=s.mode==='dish';
 const still=dish&&stillPhotos.has(s.id);
 document.body.classList.toggle('viewing',dish);
 document.body.classList.toggle('viewing-still',still);
 const landing=normal&&!s.search.trim()&&s.group<0&&s.tab===0;
 root.classList.toggle('landing',landing);
 const bagButton=q('.dock .bag');bagButton.classList.toggle('has-choice',num>0);
 const b=q('.bag b');b.textContent=num;b.hidden=!num;
 q('.bag small').textContent=num?' · '+sum:'';
 q('.dock').hidden=dish||wait;
 q('.maps').hidden=!normal;
 root.querySelectorAll('.maps button').forEach(b=>b.setAttribute('aria-pressed',String(!s.search&&Number(b.dataset.id)===s.tab)));
 field.placeholder=s.tab===2?'Вино, страна или сорт винограда':s.tab===1?'Напиток или ингредиент':'Блюдо или ингредиент';
 field.setAttribute('aria-label',field.placeholder);
 find.hidden=!normal;if(field.value!==s.search)field.value=s.search;
 root.querySelectorAll('.dock button').forEach(a=>{
  const {act,id}=a.dataset;
  const active=act==='bag'?s.mode==='bag':normal&&(act==='search'?!!s.search:!s.search&&(act==='card'?Number(id)===s.tab:s.tab===0));
  a.setAttribute('aria-pressed',String(active));
 });
 let html='',action='';
 if(normal){
  html=s.search.trim()||s.group>=0?list():home();
 }else if(dish){
  const d=menu[s.id];html=detail(d);action=btn('add','<span>'+(bag[d.id]?'Ещё одну порцию':'В мой выбор')+'</span>',d.id,'foot dishAdd');
 }else{
  html=back(wait?'Изменить выбор':'Вернуться в меню')+title(wait?'Для официанта':'Мой выбор',num?num+' шт.':'');
  if(!num)html+='<p class="empty">Пока ничего не выбрано. Нажмите «+» рядом с блюдом, чтобы добавить его сюда.</p>';
  else{
   html+=chosen().map(d=>row(d,true,wait)).join('')+'<div class="subtotal split"><span>Итого</span><strong>'+sum+'</strong></div>';
   if(min)html+='<p class="hint">Для весовых блюд учтена минимальная порция. Сумма зависит от фактического веса.</p>';
   html+='<p class="hint">'+(wait?'Покажите этот экран официанту.':'Заказ принимает официант. Список сохранён в этой вкладке.')+'</p>';
   if(!wait)action=btn('waiter','<span>Показать официанту</span>'+arrow,'','foot');
  }
 }
 box.innerHTML=html;foot.innerHTML=action;foot.hidden=!action;
 document.title=(dish?menu[s.id].name:wait?'Для официанта':s.mode==='bag'?'Мой выбор':cardTitles[s.tab])+' — Поместье-Парк';
 window.scrollTo(0,y);if(dish&&!still)wire(menu[s.id],preview);else if(landing)startSlider();
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
const stamp=()=>({pp:3,s,depth,y:window.scrollY});
const remember=()=>history.replaceState(stamp(),'');
function visit(state,replace=false){
 if(!replace){remember();depth++}s=state;
 history[replace?'replaceState':'pushState']({...stamp(),y:0},'');render(0,s.mode==='dish');
}
function goBack(){if(depth>0)history.back();else visit(initial(),true)}
window.addEventListener('popstate',e=>{const h=e.state;if(h?.pp!==3){s=initial();depth=0;render();return}depth=h.depth;s=h.s;render(h.y)});
root.addEventListener('click',e=>{
 const a=e.target.closest('button[data-act]');if(!a)return;
 const id=Number(a.dataset.id),op=a.dataset.act;
 if(op==='home'){visit(initial(),s.mode==='menu'&&!s.search&&s.group<0&&s.tab===0);return}
 if(op==='card'){if(s.mode==='menu'&&id===s.tab&&s.group<0&&!s.search)return;visit({...initial(),tab:id},s.mode==='menu'&&!!s.tab&&s.group<0&&!s.search);return}
 if(op==='search'){
  if(s.mode!=='menu')visit(initial());
  window.scrollTo(0,0);field.focus({preventScroll:true});field.select();return
 }
 if(op==='back'){
  if(s.search&&s.mode==='menu'){s.search='';s.limit=50;render();remember()}else goBack();return
 }
 if(op==='bag'){if(s.mode==='bag'||s.mode==='waiter')goBack();else visit({...s,mode:'bag'});return}
 if(op==='cat'){visit({...s,group:id,part:0,limit:50});return}
 if(op==='part'){s.part=id;s.limit=50;render();remember();return}
 if(op==='dish'){visit({...s,mode:'dish',id});return}
 if(op==='waiter'){visit({...s,mode:op});return}
 if(op==='next'||op==='prev'){
 const idx=special.findIndex(x=>x.id===s.id);visit({...s,id:special[(idx+special.length+(op==='next'?1:-1))%special.length].id},true);return
 }
 if(op==='more'){s.limit+=10;render(window.scrollY);return}
 if(op==='plus'||op==='minus'||op==='add'){
  const v=Math.min(99,(bag[id]||0)+(op==='minus'?-1:1));if(v<=0)delete bag[id];else bag[id]=v;
  save();if(op==='add')goBack();else render(window.scrollY);
 }
});
field.addEventListener('keydown',e=>{if(e.key==='Enter')field.blur()});
field.addEventListener('input',()=>{s.search=field.value;s.limit=10;render();remember()});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.activeElement!==field)goBack()});
if(history.state?.pp===3){depth=history.state.depth;s=history.state.s;render(history.state.y)}else{render();remember()}

})();
