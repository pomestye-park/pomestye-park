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
   const label=b&&i===2?"Мраморная говядина":labels[d.rig[i]];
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

const {food:menu,names,crops}={"food":[{"id":0,"name":"Артишоки в масле","mass":"30 гр","cost":390,"note":"","by":0,"g":1,"part":"","printed":"Артишоки в масле","order":6},{"id":1,"name":"Томаты вяленые","mass":"30 гр","cost":270,"note":"","by":0,"g":1,"part":"","printed":"Томаты вяленые","order":7},{"id":2,"name":"Прошутто","mass":"30 гр","cost":410,"note":"","by":0,"g":1,"part":"","printed":"Прошутто","order":8},{"id":3,"name":"Хамон из утиной грудки","mass":"30 гр","cost":360,"note":"","by":0,"g":1,"part":"","printed":"Хамон из утиной грудки","order":9},{"id":4,"name":"Чоризо","mass":"30 гр","cost":310,"note":"","by":0,"g":1,"part":"","printed":"Чоризо","order":10},{"id":5,"name":"Пармезан","mass":"30 гр","cost":430,"note":"","by":0,"g":1,"part":"","printed":"Пармезан","order":11},{"id":6,"name":"Гигантские оливки/маслины","mass":"60 гр","cost":380,"note":"","by":0,"g":1,"part":"","printed":"Гигантские оливки/маслины","order":12},{"id":7,"name":"Тар-тар из лосося","mass":"240 гр","cost":1490,"note":"","by":0,"g":2,"part":"","printed":"Тар-тар из лосося","order":13,"photo":"serving7","caption":"Тар-тар из лосося"},{"id":8,"name":"Капрезе","mass":"280 гр","cost":1270,"note":"Томаты, моцарелла, соус песто, бальзамик","by":0,"g":2,"part":"","photo":"p8","printed":"Капрезе","order":14,"caption":"Томаты · Моцарелла · Соус песто · Бальзамик"},{"id":9,"name":"Антипасти","mass":"195 гр","cost":1490,"note":"прошутто, чоризо, пармезан, вяленые томаты, оливки","by":0,"g":2,"part":"","photo":"p9","printed":"Антипасти (прошутто, чоризо, пармезан, вяленые томаты, оливки)","order":15,"caption":"Прошутто · Чоризо · Пармезан · Вяленые томаты · Оливки","rig":[0,1],"textures":[36,37,38,39,40]},{"id":10,"name":"Торетто из тунца с мясом камчатского краба и соусом унаги","mass":"150 гр","cost":1790,"note":"","by":0,"g":2,"part":"","printed":"Торетто из тунца с мясом камчатского краба и соусом унаги","order":16,"photo":"serving10","caption":"Тунец · Мясо камчатского краба · Соус унаги"},{"id":11,"name":"Закуска под водку","mass":"650 гр","cost":2490,"note":"сельдь, соленья, сало, картофель, черри, лосось с/с, язык","by":0,"g":2,"part":"","photo":"p11","printed":"Закуска под водку (сельдь, соленья, сало, картофель, черри, лосось с/с, язык)","order":17,"caption":"Сельдь · Соленья · Сало · Картофель · Черри · Лосось с/с · Язык"},{"id":12,"name":"Запеченный сыр «Халуми» с трюфельным медом","mass":"240 гр","cost":1190,"note":"","by":0,"g":4,"part":"","printed":"Запеченный сыр «Халуми» с трюфельным медом","order":27,"photo":"serving12","caption":"Запечённый сыр «Халуми» · Трюфельный мёд"},{"id":13,"name":"Авокадо гриль","mass":"225 гр","cost":1370,"note":"тигровые креветки, соус спайси","by":0,"g":4,"part":"","printed":"Авокадо гриль, тигровые креветки, соус спайси","order":28,"photo":"serving13","caption":"Авокадо гриль · Тигровые креветки · Соус спайси"},{"id":14,"name":"Жульен с креветками и лесными грибами","mass":"180 гр","cost":1290,"note":"Креветки, лесные грибы, цукини","by":0,"g":4,"part":"","printed":"Жульен с креветками и лесными грибами","order":29,"photo":"serving14","caption":"Креветки · Лесные грибы · Цукини"},{"id":15,"name":"Креветки «Пиль-Пиль»","mass":"240 гр","cost":1390,"note":"Креветки, чиабатта, лимон, тайский зелёный соус","by":0,"g":4,"part":"","photo":"p15","printed":"Креветки «Пиль-Пиль»","order":30,"caption":"Креветки · Чиабатта · Лимон · Тайский зелёный соус"},{"id":16,"name":"Салат с кальмаром и брокколи","mass":"200 гр","cost":1090,"note":"Кальмар, брокколи, болгарский перец, цукини","by":0,"g":3,"part":"","printed":"Салат с кальмаром и брокколи","order":18,"photo":"serving16","caption":"Кальмар · Брокколи · Болгарский перец · Цукини"},{"id":17,"name":"Цезарь с тигровыми креветками","mass":"200 гр","cost":1290,"note":"Пармезан, тигровые креветки, томаты, тосты, листья романо","by":0,"g":3,"part":"","photo":"p17","printed":"Цезарь с тигровыми креветками","order":19,"caption":"Пармезан · Тигровые креветки · Томаты · Тосты · Листья романо","rig":[0,1,2,3,4],"textures":[8,72,10,9,7]},{"id":18,"name":"Цезарь с нежной куриной грудкой","mass":"230 гр","cost":950,"note":"Пармезан, куриная грудка, томаты, тосты, листья романо","by":0,"g":3,"part":"","photo":"p18","printed":"Цезарь с нежной куриной грудкой","order":20,"caption":"Пармезан · Куриная грудка · Томаты · Тосты · Листья романо","rig":[0,1,2,3,4],"textures":[8,60,10,9,7]},{"id":19,"name":"Салат с ростбифом и печеным картофелем","mass":"200 гр","cost":1390,"note":"Ростбиф, печёный картофель, запечённый перец, мини-микс, томаты черри, грецкий орех, медово-горчичный соус","by":0,"g":3,"part":"","photo":"p19","printed":"Салат с ростбифом и печеным картофелем","order":21,"caption":"Ростбиф · Печёный картофель · Запечённый перец · Мини-микс · Томаты черри · Грецкий орех · Медово-горчичный соус","rig":[0,4,1],"textures":[24,10,27]},{"id":20,"name":"Салат из свежих сезонных овощей с рукколой и крымским луком","mass":"260 гр","cost":890,"note":"Руккола, крымский лук, томаты, огурцы, редис, зелень","by":0,"g":3,"part":"","photo":"p20","printed":"Салат из свежих сезонных овощей с рукколой и крымским луком","order":22,"caption":"Руккола · Крымский лук · Томаты · Огурцы · Редис · Зелень","rig":[0,1,2],"textures":[70,4,3,0]},{"id":21,"name":"Большой овощной салат","mass":"600 гр","cost":2100,"note":"","by":0,"g":3,"part":"","printed":"Большой овощной салат","order":23},{"id":22,"name":"Хрустящие баклажаны с узбекскими томатами и сливочным сыром","mass":"280 гр","cost":970,"note":"","by":0,"g":3,"part":"","photo":"p22","printed":"Хрустящие баклажаны с узбекскими томатами и сливочным сыром","order":24,"caption":"Сливочный сыр · Хрустящие баклажаны · Узбекские томаты","rig":[0,1,2],"textures":[68,67,0]},{"id":23,"name":"Салат «Шопский»","mass":"170 гр","cost":890,"note":"Запечённый перец, огурец, томат, яблочный уксус, шарена сол, сыр чанах","by":0,"g":3,"part":"","photo":"p23","printed":"Салат «Шопский»","order":25,"caption":"Запечённый перец · Огурец · Томат · Яблочный уксус · Шарена сол · Сыр чанах"},{"id":24,"name":"Салат «Месклам» с куриной печенью и белыми грибами","mass":"175 гр","cost":1080,"note":"Куриная печень, белые грибы, микс салатов, зелёное яблоко, орех, медово-горчичный соус","by":0,"g":3,"part":"","printed":"Салат «Месклам» с куриной печенью и белыми грибами","order":26,"photo":"serving24","caption":"Куриная печень · Белые грибы · Микс салатов · Зелёное яблоко · Орех · Медово-горчичный соус"},{"id":25,"name":"Борщ с телятиной","mass":"470 гр","cost":790,"note":"деревенская сметана, сало","by":0,"g":6,"part":"","photo":"p25","printed":"Борщ с телятиной, деревенская сметана, сало","order":36,"caption":"Телятина · Деревенская сметана · Сало"},{"id":26,"name":"Уха «Поместье»","mass":"400 гр","cost":1340,"note":"Треска, судак, форель, расстегай","by":0,"g":6,"part":"","photo":"p26","printed":"Уха «Поместье» из трех видов рыб с расстегаем","order":37,"caption":"Треска · Судак · Форель · Расстегай"},{"id":27,"name":"Том-ям","mass":"500 гр","cost":1280,"note":"тигровые креветки, кальмары, грибы шитаки","by":0,"g":6,"part":"","photo":"p27","printed":"Том-ям, тигровые креветки, кальмары, грибы шитаки","order":38,"noDiscount":true,"caption":"Тигровые креветки · Кальмары · Грибы шитаки"},{"id":28,"name":"Дикий сибас","mass":"240 гр","cost":1890,"note":"крем-пюре из цветной капусты, авокадо, апельсиновое масло","by":0,"g":9,"part":"","printed":"Дикий сибас, крем-пюре из цветной капусты, авокадо, апельсиновое масло","order":54,"noDiscount":true,"photo":"serving28","caption":"Дикий сибас · Крем-пюре из цветной капусты · Авокадо · Апельсиновое масло"},{"id":29,"name":"Лосось на гриле","mass":"315 гр","cost":2300,"note":"крем из тыквы, устричные грибы, огурец, соус Унаги","by":0,"g":9,"part":"","photo":"j17","printed":"Лосось на гриле, крем из тыквы, устричные грибы, огурец, соус Унаги","order":55,"noDiscount":true,"caption":"Лосось на гриле · Огурец · Устричные грибы · Крем из тыквы · Соус Унаги","rig":[0,1,2]},{"id":30,"name":"Котлета из трех видов рыб","mass":"190 гр","cost":1270,"note":"Щука, треска, судак, припущенный шпинат, икра палтуса","by":0,"g":9,"part":"","photo":"p30","printed":"Котлета из трех видов рыб, припущенный шпинат, икра палтуса","order":56,"caption":"Икра палтуса · Щука, треска, судак · Припущенный шпинат","rig":[0,1],"textures":[66,65,32]},{"id":31,"name":"Командорский кальмар","mass":"100 гр","cost":790,"note":"Конкассе из томатов","by":0,"g":9,"part":"","printed":"Командорский кальмар","order":63,"photo":"serving31","caption":"Командорский кальмар · Конкассе из томатов"},{"id":32,"name":"Бургер авторский","mass":"460 гр","cost":1390,"note":"Булочка бриошь, котлета из мраморной говядины, сыр чеддер, томаты, айсберг, соус релиш, картофель фри","by":0,"g":9,"part":"","printed":"Бургер авторский, котлета из мраморной говядины, картофель фри","photo":"p32","order":58,"caption":"Бриошь · Чеддер · Котлета из мраморной говядины · Томаты · Айсберг · Соус релиш · Бриошь · Картофель фри","rig":[0,1,2,3,4,5,6]},{"id":33,"name":"Бефстроганов из мраморной говядины","mass":"350 гр","cost":1390,"note":"картофельное пюре, лук фри","by":0,"g":9,"part":"","photo":"p33","printed":"Бефстроганов из мраморной говядины, картофельное пюре, лук фри","order":60,"caption":"Бефстроганов из мраморной говядины · Картофельное пюре · Лук фри"},{"id":34,"name":"Телячьи щечки","mass":"370 гр","cost":1340,"note":"картофельное пюре, соус демиглас","by":0,"g":9,"part":"","photo":"p34","printed":"Телячьи щечки, картофельное пюре, соус демиглас","order":61,"caption":"Телячьи щёчки · Картофельное пюре · Соус демиглас"},{"id":35,"name":"Пеппер-стейк из мраморной вырезки «Prime»","mass":"290 гр","cost":3900,"note":"припущенный шпинат, перечный соус","by":0,"g":9,"part":"","photo":"p35","printed":"Пеппер-стейк из мраморной вырезки «Prime», припущенный шпинат, перечный соус","order":62,"noDiscount":true,"caption":"Мраморная вырезка «Prime» · Припущенный шпинат · Перечный соус"},{"id":36,"name":"Котлеты из курицы","mass":"300 гр","cost":890,"note":"картофельное пюре, чесночный соус","by":0,"g":9,"part":"","printed":"Котлеты из курицы, картофельное пюре, чесночный соус","order":57,"photo":"serving36","caption":"Котлеты из курицы · Картофельное пюре · Чесночный соус"},{"id":37,"name":"Цыпленок фермерский «Тапака»","mass":"330 гр","cost":1490,"note":"","by":0,"g":9,"part":"","photo":"p37","printed":"Цыпленок фермерский «Тапака»","order":59,"noDiscount":true,"caption":"Цыпленок фермерский «Тапака»"},{"id":38,"name":"Рубленная куриная котлета","mass":"300 гр","cost":990,"note":"картофельное пюре, помидоры чери","by":0,"g":9,"part":"","printed":"Рубленная куриная котлета, картофельное пюре, помидоры чери","order":64},{"id":39,"name":"Филе Миньон","mass":"250 гр","cost":5225,"note":"из мраморной говяжьей вырезки «Prime»","by":2090,"g":8,"part":"Стейки","printed":"Филе Миньон из мраморной говяжьей вырезки «Prime»","photo":"p39","order":46,"noDiscount":true,"caption":"Филе Миньон · Мраморная говяжья вырезка «Prime»"},{"id":40,"name":"Стейк Рибай","mass":"300 гр","cost":5970,"note":"из мраморной говядины «Prime»","by":1990,"g":8,"part":"Стейки","printed":"Стейк Рибай из мраморной говядины «Prime»","photo":"p40","order":47,"noDiscount":true,"caption":"Стейк Рибай · Мраморная говядина «Prime»"},{"id":41,"name":"Корейка ягненка","mass":"330 гр","cost":2790,"note":"","by":0,"g":8,"part":"Стейки","photo":"p41","printed":"Корейка ягненка","order":48,"noDiscount":true,"caption":"Корейка ягненка"},{"id":42,"name":"Курица","mass":"150/100/50 гр","cost":890,"note":"","by":0,"g":8,"part":"Шашлык","printed":"Курица","order":49},{"id":43,"name":"Свинина","mass":"150/100/50 гр","cost":890,"note":"","by":0,"g":8,"part":"Шашлык","printed":"Свинина","order":50},{"id":44,"name":"Баранина","mass":"150/100/50 гр","cost":1390,"note":"","by":0,"g":8,"part":"Шашлык","printed":"Баранина","order":51},{"id":45,"name":"Курица","mass":"150/100/50 гр","cost":820,"note":"","by":0,"g":8,"part":"Люля-кебаб","printed":"Курица","order":52},{"id":46,"name":"Баранина","mass":"150/100/50 гр","cost":1270,"note":"","by":0,"g":8,"part":"Люля-кебаб","printed":"Баранина","order":53},{"id":47,"name":"Спагетти «Арабиатта»","mass":"280 гр","cost":990,"note":"сыр страчателла, земля из маслин","by":0,"g":5,"part":"","printed":"Спагетти «Арабиатта», сыр страчателла, земля из маслин","order":31},{"id":48,"name":"Черные спагетти с морепродуктами","mass":"380 гр","cost":1690,"note":"Кальмар, креветки, мидии, сливочный соус Биск","by":0,"g":5,"part":"","photo":"p48","printed":"Черные спагетти с морепродуктами, соус сливочный Биск","order":32,"caption":"Кальмар · Креветки · Мидии · Сливочный соус Биск"},{"id":49,"name":"Паста «Аль Сальмоне»","mass":"275 гр","cost":1490,"note":"Феттучини, лосось, сливочно-томатный соус","by":0,"g":5,"part":"","photo":"p49","printed":"Паста «Аль Сальмоне», сливочно-томатный соус","order":33,"caption":"Феттучини · Лосось · Сливочно-томатный соус"},{"id":50,"name":"Спагетти «Карбонара»","mass":"250 гр","cost":990,"note":"","by":0,"g":5,"part":"","printed":"Спагетти «Карбонара»","order":34},{"id":51,"name":"Спагетти Алио Олио","mass":"300 гр","cost":790,"note":"","by":0,"g":5,"part":"","printed":"Спагетти Алио Олио","order":35},{"id":52,"name":"Пицца «Дары моря»","mass":"400 гр","cost":1740,"note":"страчателла, цуккини, лосось, креветки, кальмар","by":0,"g":7,"part":"","photo":"j14","printed":"Пицца «Дары моря», страчателла, цуккини лосось, креветки, кальмар","order":43,"caption":"Креветки · Лосось · Кальмар · Страчателла · Цуккини","rig":[0,1,2]},{"id":53,"name":"Пицца «Маргарита»","mass":"400 гр","cost":990,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Маргарита»","order":39},{"id":54,"name":"Пицца «Пепперони»","mass":"400 гр","cost":1080,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Пепперони»","order":40},{"id":55,"name":"Пицца «Четыре сыра»","mass":"400 гр","cost":1390,"note":"","by":0,"g":7,"part":"","printed":"Пицца «Четыре сыра»","order":41},{"id":56,"name":"Пицца «Прошутто э фунги»","mass":"400 гр","cost":1490,"note":"Томатный соус, моцарелла, шампиньоны, пармская ветчина, руккола","by":0,"g":7,"part":"","printed":"Пицца «Прошутто э фунги»","order":42,"photo":"serving56","caption":"Руккола · Пармская ветчина · Шампиньоны · Моцарелла · Томатный соус · Основа пиццы"},{"id":57,"name":"Фокачча","mass":"120 гр","cost":590,"note":"(на выбор: пармезан, соус песто, узбекские томаты)","by":0,"g":7,"part":"","printed":"Фокачча (на выбор: пармезан, соус песто, узбекские томаты)","order":44},{"id":58,"name":"Хлебная корзина","mass":"200 гр","cost":550,"note":"","by":0,"g":7,"part":"","printed":"Хлебная корзина","order":45},{"id":59,"name":"Жареный картофель с вешенками","mass":"200 гр","cost":690,"note":"","by":0,"g":10,"part":"","printed":"Жареный картофель с вешенками","order":65},{"id":60,"name":"Овощи на гриле","mass":"165 гр","cost":590,"note":"","by":0,"g":10,"part":"","printed":"Овощи на гриле","order":66},{"id":61,"name":"Батат фри с пармезаном","mass":"150 гр","cost":590,"note":"","by":0,"g":10,"part":"","printed":"Батат фри с пармезаном","order":67},{"id":62,"name":"Картофель чери","mass":"170 гр","cost":450,"note":"","by":0,"g":10,"part":"","printed":"Картофель чери","order":68},{"id":63,"name":"Картофель фри с кетчупом","mass":"100/50 гр","cost":540,"note":"","by":0,"g":10,"part":"","printed":"Картофель фри с кетчупом","order":69},{"id":64,"name":"Шоколадный фондан","mass":"230 гр","cost":850,"note":"вишневое рагу, ванильное мороженое","by":0,"g":11,"part":"","photo":"p64","printed":"Шоколадный фондан, вишневое рагу, ванильное мороженое","order":70,"caption":"Шоколадный фондан · Вишнёвое рагу · Ванильное мороженое"},{"id":65,"name":"Домашний яблочный пирог","mass":"200 гр","cost":850,"note":"ананасовая карамель, ванильное мороженое","by":0,"g":11,"part":"","photo":"p65","printed":"Домашний яблочный пирог, ананасовая карамель, ванильное мороженое","order":71,"caption":"Домашний яблочный пирог · Ананасовая карамель · Ванильное мороженое"},{"id":66,"name":"Блинчики","mass":"200 гр","cost":750,"note":"крем-сыр маскарпоне, клубничный соус","by":0,"g":11,"part":"","photo":"p66","printed":"Блинчики, крем-сыр маскарпоне, клубничный соус","order":72,"caption":"Блинчики · Крем-сыр маскарпоне · Клубничный соус"},{"id":67,"name":"Понакота","mass":"165 гр","cost":690,"note":"соус из манго, клубника","by":0,"g":11,"part":"","printed":"Понакота, соус из манго, клубника","order":73},{"id":68,"name":"Медовик","mass":"150 гр","cost":690,"note":"","by":0,"g":11,"part":"","printed":"Медовик","order":74},{"id":69,"name":"Маковый торт","mass":"150 гр","cost":590,"note":"","by":0,"g":11,"part":"","printed":"Маковый торт","order":75},{"id":70,"name":"Торт Наполеон","mass":"250 гр","cost":730,"note":"","by":0,"g":11,"part":"","printed":"Торт Наполеон","order":76},{"id":71,"name":"Мороженое/сорбеты в ассортименте","mass":"50 гр","cost":350,"note":"","by":0,"g":11,"part":"","printed":"Мороженое/сорбеты в ассортименте","order":77},{"id":72,"name":"Шакшука с чиабаттой","mass":"320 гр","cost":870,"note":"","by":0,"g":0,"part":"","printed":"Шакшука с чиабаттой","order":0},{"id":73,"name":"Глазунья из двух яиц","mass":"150 гр","cost":450,"note":"","by":0,"g":0,"part":"","printed":"Глазунья из двух яиц","order":1},{"id":74,"name":"Омлет","mass":"150 гр","cost":430,"note":"","by":0,"g":0,"part":"","printed":"Омлет","order":2},{"id":75,"name":"Бриошь","mass":"240 гр","cost":870,"note":"яйцо пашот, авокадо, голландский соус","by":0,"g":0,"part":"","photo":"p75","printed":"Бриошь, яйцо пашот, авокадо, голландский соус","order":4,"caption":"Голландский соус · Яйцо пашот · Авокадо · Бриошь","rig":[0,1,2,3],"textures":[64,62,63,61]},{"id":76,"name":"Сырники","mass":"200 гр","cost":690,"note":"джем, сметана","by":0,"g":0,"part":"","photo":"p76","printed":"Сырники, джем, сметана","order":5,"caption":"Сырники · Джем · Сметана"},{"id":77,"name":"Борщик","mass":"290 гр","cost":390,"note":"","by":0,"g":12,"part":"","printed":"Борщик","order":81},{"id":78,"name":"Суп куриный «АБВГДЕЙКА»","mass":"250 гр","cost":550,"note":"","by":0,"g":12,"part":"","printed":"Суп куриный «АБВГДЕЙКА»","order":82},{"id":79,"name":"Пельмешки «Робин Бобин»","mass":"250 гр","cost":650,"note":"","by":0,"g":12,"part":"","printed":"Пельмешки «Робин Бобин»","order":83},{"id":80,"name":"Паста «Светофорчики» с сыром","mass":"150 гр","cost":450,"note":"","by":0,"g":12,"part":"","printed":"Паста «Светофорчики» с сыром","order":84},{"id":81,"name":"Куриные наггетсы","mass":"290 гр","cost":750,"note":"картофель фри, кетчуп","by":0,"g":12,"part":"","printed":"Куриные наггетсы, картофель фри, кетчуп","order":85},{"id":82,"name":"Куриный шашлычок","mass":"200 гр","cost":750,"note":"картофель фри, кетчуп","by":0,"g":12,"part":"","printed":"Куриный шашлычок, картофель фри, кетчуп","order":87},{"id":83,"name":"Овощи в стаканчике","mass":"145 гр","cost":450,"note":"","by":0,"g":12,"part":"","printed":"Овощи в стаканчике","order":78},{"id":84,"name":"Твистер с курицей","mass":"200 гр","cost":690,"note":"","by":0,"g":12,"part":"","printed":"Твистер с курицей","order":79},{"id":85,"name":"Клаб сэндвич","mass":"250 гр","cost":790,"note":"","by":0,"g":12,"part":"","printed":"Клаб сэндвич","order":80},{"id":86,"name":"Сырные палочки","mass":"290 гр","cost":800,"note":"картофель фри, кетчуп","by":0,"g":12,"part":"","printed":"Сырные палочки, картофель фри, кетчуп","order":86},{"id":87,"name":"Цезаренок с нежным куриным филе","mass":"120 гр","cost":540,"note":"","by":0,"g":12,"part":"","printed":"Цезаренок с нежным куриным филе","order":88},{"id":88,"name":"Вода «Воргол»","mass":"500 мл","cost":300,"note":"С газом или без газа","by":0,"g":13,"part":"","archived":true},{"id":89,"name":"Боржоми","mass":"500 мл","cost":450,"note":"С газом","by":0,"g":13,"part":"","archived":true},{"id":90,"name":"Яблочный фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":91,"name":"Апельсиновый фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":92,"name":"Грейпфрутовый фреш","mass":"250 мл","cost":500,"note":"","by":0,"g":13,"part":"","archived":true},{"id":93,"name":"Морковный фреш","mass":"250 мл","cost":450,"note":"","by":0,"g":13,"part":"","archived":true},{"id":94,"name":"Малиновый лимонад","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":95,"name":"Малиновый лимонад","mass":"1000 мл","cost":1150,"note":"","by":0,"g":14,"part":"","archived":true},{"id":96,"name":"Цитрусовый лимонад","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":97,"name":"Лимонад «Тархун»","mass":"400 мл","cost":630,"note":"","by":0,"g":14,"part":"","archived":true},{"id":98,"name":"Клюквенный морс","mass":"250 мл","cost":180,"note":"","by":0,"g":14,"part":"","archived":true},{"id":99,"name":"Вишнёвый компот","mass":"250 мл","cost":180,"note":"","by":0,"g":14,"part":"","archived":true},{"id":100,"name":"Эспрессо","mass":"50 мл","cost":200,"note":"","by":0,"g":15,"part":"","archived":true},{"id":101,"name":"Американо","mass":"150 мл","cost":250,"note":"","by":0,"g":15,"part":"","archived":true},{"id":102,"name":"Капучино","mass":"180 мл","cost":310,"note":"","by":0,"g":15,"part":"","archived":true},{"id":103,"name":"Латте","mass":"200 мл","cost":340,"note":"","by":0,"g":15,"part":"","archived":true},{"id":104,"name":"Чай «Ассам»","mass":"400 мл","cost":350,"note":"","by":0,"g":15,"part":"","archived":true},{"id":105,"name":"Какао","mass":"250 мл","cost":600,"note":"На бельгийском шоколаде с маршмеллоу","by":0,"g":15,"part":"","archived":true},{"id":106,"name":"Мохито без алкоголя","mass":"350 мл","cost":500,"note":"Лайм, спрайт, свит сауэр и свежая мята","by":0,"g":16,"part":"","archived":true},{"id":107,"name":"Ягодный мохито без алкоголя","mass":"350 мл","cost":530,"note":"Черничный, ежевичный или клубничный","by":0,"g":16,"part":"","archived":true},{"id":108,"name":"Клубничная маргарита без алкоголя","mass":"250 мл","cost":530,"note":"Морс, клубничный сироп, свит сауэр и свежая клубника","by":0,"g":16,"part":"","archived":true},{"id":109,"name":"Клюквенный глинтвейн без алкоголя","mass":"250 мл","cost":350,"note":"","by":0,"g":16,"part":"","archived":true},{"id":110,"name":"Шардоне Le Grand Noir","mass":"125 мл","cost":800,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":111,"name":"Пино Гриджио Casa Sant’Orsola","mass":"125 мл","cost":960,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":112,"name":"Совиньон Блан Misty Cliff","mass":"125 мл","cost":950,"note":"Белое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":113,"name":"Freschello Rosato","mass":"125 мл","cost":750,"note":"Розовое","by":0,"g":17,"part":"По бокалам","archived":true},{"id":114,"name":"Мерло Bio Bio","mass":"125 мл","cost":750,"note":"Красное","by":0,"g":17,"part":"По бокалам","archived":true},{"id":115,"name":"Urban Riesling","mass":"750 мл","cost":5200,"note":"Белое вино, Германия","by":0,"g":17,"part":"Бутылки","archived":true},{"id":116,"name":"Moët & Chandon Brut","mass":"750 мл","cost":18200,"note":"Шампанское","by":0,"g":17,"part":"Бутылки","archived":true},{"id":117,"name":"Camden Park Shiraz","mass":"750 мл","cost":4100,"note":"Красное вино, Австралия","by":0,"g":17,"part":"Бутылки","archived":true},{"id":118,"name":"Мохито с ромом","mass":"350 мл","cost":600,"note":"Тростниковый сахар, содовая, свежая мята и лайм","by":0,"g":18,"part":"Коктейли","archived":true},{"id":119,"name":"Дайкири","mass":"120 мл","cost":580,"note":"Ром, сок лайма и сахарный сироп","by":0,"g":18,"part":"Коктейли","archived":true},{"id":120,"name":"Мартини Рояль","mass":"250 мл","cost":850,"note":"Мартини Бьянко, просекко и сок лайма","by":0,"g":18,"part":"Коктейли","archived":true},{"id":121,"name":"Bayreuther Hell","mass":"300 мл","cost":590,"note":"Светлое разливное","by":0,"g":18,"part":"Пиво","archived":true},{"id":122,"name":"Maisel’s","mass":"300 мл","cost":550,"note":"Нефильтрованное разливное","by":0,"g":18,"part":"Пиво","archived":true},{"id":123,"name":"Виски Aberfeldy 12 лет","mass":"40 мл","cost":800,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":124,"name":"Джин Beefeater","mass":"40 мл","cost":450,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":125,"name":"Коньяк Hennessy VS","mass":"25 мл","cost":570,"note":"","by":0,"g":18,"part":"Крепкое","archived":true},{"id":126,"g":0,"part":"","printed":"Дополнение: бекон, сыр, томаты, ветчина, шампиньоны, тосты","mass":"30 гр","cost":250,"by":0,"name":"Дополнение: бекон, сыр, томаты, ветчина, шампиньоны, тосты","note":"","order":3},{"card":1,"group":"Пиво","part":"Разливное","name":"Bayreuther Hell","note":"Светлое · Германия · 4,9%","alias":"","ru":"","mass":"300 мл","cost":590,"key":0,"id":127,"g":13,"by":0,"order":89},{"card":1,"group":"Пиво","part":"Разливное","name":"Bayreuther Hell","note":"Светлое · Германия · 4,9%","alias":"","ru":"","mass":"500 мл","cost":880,"key":0,"id":128,"g":13,"by":0,"order":90},{"card":1,"group":"Пиво","part":"Разливное","name":"Maisel’s","note":"Нефильтрованное · Германия · 5,1%","alias":"","ru":"","mass":"300 мл","cost":550,"key":2,"id":129,"g":13,"by":0,"order":91},{"card":1,"group":"Пиво","part":"Разливное","name":"Maisel’s","note":"Нефильтрованное · Германия · 5,1%","alias":"","ru":"","mass":"500 мл","cost":820,"key":2,"id":130,"g":13,"by":0,"order":92},{"card":1,"group":"Пиво","part":"Разливное","name":"Abbe Blonde","note":"Светлый эль · Россия · 6,6%","alias":"","ru":"","mass":"330 мл","cost":450,"key":4,"id":131,"g":13,"by":0,"order":93},{"card":1,"group":"Пиво","part":"Разливное","name":"Abbe Blonde","note":"Светлый эль · Россия · 6,6%","alias":"","ru":"","mass":"500 мл","cost":550,"key":4,"id":132,"g":13,"by":0,"order":94},{"card":1,"group":"Пиво","part":"Бутылочное","name":"Kristoffel Dark","note":"Тёмное · Бельгия · 6%","alias":"","ru":"","mass":"330 мл","cost":600,"key":6,"id":133,"g":13,"by":0,"order":95},{"card":1,"group":"Пиво","part":"Бутылочное","name":"Kristoffel Blonde","note":"Светлое · Бельгия · 6%","alias":"","ru":"","mass":"330 мл","cost":600,"key":7,"id":134,"g":13,"by":0,"order":96},{"card":1,"group":"Пиво","part":"Бутылочное","name":"Maisel’s","note":"Германия · 5,1%","alias":"","ru":"","mass":"500 мл","cost":700,"key":8,"id":135,"g":13,"by":0,"order":97},{"card":1,"group":"Пиво","part":"Безалкогольное","name":"Maisel’s","note":"Германия","alias":"","ru":"","mass":"500 мл","cost":690,"key":9,"id":136,"g":13,"by":0,"order":98},{"card":1,"group":"Пиво","part":"Безалкогольное","name":"Brainstorm APA","note":"Россия","alias":"","ru":"","mass":"500 мл","cost":400,"key":10,"id":137,"g":13,"by":0,"order":99},{"card":1,"group":"Пиво","part":"Безалкогольное","name":"El Capulco","note":"Россия","alias":"","ru":"","mass":"400 мл","cost":400,"key":11,"id":138,"g":13,"by":0,"order":100},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Яблочный","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":12,"id":139,"g":14,"by":0,"order":101},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Грейпфрутовый","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":13,"id":140,"g":14,"by":0,"order":102},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Апельсиновый","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":14,"id":141,"g":14,"by":0,"order":103},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Ананасовый","note":"","alias":"","ru":"","mass":"250 мл","cost":1200,"key":15,"id":142,"g":14,"by":0,"order":104},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Морковный","note":"","alias":"","ru":"","mass":"250 мл","cost":450,"key":16,"id":143,"g":14,"by":0,"order":105},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Сельдереевый","note":"","alias":"","ru":"","mass":"250 мл","cost":550,"key":17,"id":144,"g":14,"by":0,"order":106},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Томатно-морковно-сельдереевый","note":"","alias":"","ru":"","mass":"250 мл","cost":700,"key":18,"id":145,"g":14,"by":0,"order":107},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Апельсиново-морковный","note":"","alias":"","ru":"","mass":"250 мл","cost":500,"key":19,"id":146,"g":14,"by":0,"order":108},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Гранатовый","note":"","alias":"","ru":"","mass":"250 мл","cost":1200,"key":20,"id":147,"g":14,"by":0,"order":109},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Киви","note":"","alias":"","ru":"","mass":"250 мл","cost":550,"key":21,"id":148,"g":14,"by":0,"order":110},{"card":1,"group":"Свежевыжатые соки","part":"","name":"Апельсиново-грейфрутово-лимонный","note":"","alias":"","ru":"","mass":"250 мл","cost":550,"key":22,"id":149,"g":14,"by":0,"order":111},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Мохито","note":"Лайм, спрайт, свит сауэр, свежая мята","alias":"","ru":"","mass":"350 мл","cost":500,"key":23,"id":150,"g":15,"by":0,"order":112},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Мохито ягодный","note":"На выбор черничный, ежевичный, клубничный","alias":"","ru":"","mass":"350 мл","cost":530,"key":24,"id":151,"g":15,"by":0,"order":113},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Маргарита клубничная","note":"Морс, клубничный сироп, свит сауэр, свежая клубника","alias":"","ru":"","mass":"250 мл","cost":530,"key":25,"id":152,"g":15,"by":0,"order":114},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Пина колада","note":"Ананасовый сок, сливки, кокосовый сироп, взбитые сливки","alias":"","ru":"","mass":"420 мл","cost":550,"key":26,"id":153,"g":15,"by":0,"order":115},{"card":1,"group":"Безалкогольные коктейли","part":"","name":"Голубая лагуна","note":"Спрайт, сироп блю курасао, лаймовый сироп","alias":"","ru":"","mass":"250 мл","cost":500,"key":27,"id":154,"g":15,"by":0,"order":116},{"card":1,"group":"Молочные коктейли","part":"","name":"Клубничный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":28,"id":155,"g":16,"by":0,"order":117},{"card":1,"group":"Молочные коктейли","part":"","name":"Шоколадный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":29,"id":156,"g":16,"by":0,"order":118},{"card":1,"group":"Молочные коктейли","part":"","name":"Ванильный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":30,"id":157,"g":16,"by":0,"order":119},{"card":1,"group":"Молочные коктейли","part":"","name":"Черничный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":31,"id":158,"g":16,"by":0,"order":120},{"card":1,"group":"Молочные коктейли","part":"","name":"Ежевичный","note":"","alias":"","ru":"","mass":"420 мл","cost":550,"key":32,"id":159,"g":16,"by":0,"order":121},{"card":1,"group":"Молочные коктейли","part":"","name":"Лесная фея, ягодный","note":"","alias":"","ru":"","mass":"420 мл","cost":600,"key":33,"id":160,"g":16,"by":0,"order":122},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"Сан Бенедетто · С газом, без газа","alias":"","ru":"","mass":"250 мл","cost":400,"key":34,"id":161,"g":17,"by":0,"order":123},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"Сан Бенедетто · С газом, без газа","alias":"","ru":"","mass":"750 мл","cost":850,"key":34,"id":162,"g":17,"by":0,"order":124},{"card":1,"group":"Вода","part":"","name":"San Benedetto","note":"Сан Бенедетто","alias":"","ru":"","mass":"330 мл","cost":350,"key":36,"id":163,"g":17,"by":0,"order":125},{"card":1,"group":"Вода","part":"","name":"Воргол","note":"С газом, без газа","alias":"Vorgol","ru":"","mass":"500 мл","cost":300,"key":37,"id":164,"g":17,"by":0,"order":126},{"card":1,"group":"Вода","part":"","name":"Боржоми","note":"С газом","alias":"Borjomi","ru":"","mass":"500 мл","cost":450,"key":38,"id":165,"g":17,"by":0,"order":127},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тархун","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":39,"id":166,"g":18,"by":0,"order":128},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тархун","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":39,"id":167,"g":18,"by":0,"order":129},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад малиновый","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":41,"id":168,"g":18,"by":0,"order":130},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад малиновый","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":41,"id":169,"g":18,"by":0,"order":131},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад цитрусовый","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":43,"id":170,"g":18,"by":0,"order":132},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад цитрусовый","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":43,"id":171,"g":18,"by":0,"order":133},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тропический","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":45,"id":172,"g":18,"by":0,"order":134},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад тропический","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":45,"id":173,"g":18,"by":0,"order":135},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад вишнёвый","note":"","alias":"","ru":"","mass":"400 мл","cost":630,"key":47,"id":174,"g":18,"by":0,"order":136},{"card":1,"group":"Домашние напитки","part":"","name":"Лимонад вишнёвый","note":"","alias":"","ru":"","mass":"1000 мл","cost":1150,"key":47,"id":175,"g":18,"by":0,"order":137},{"card":1,"group":"Домашние напитки","part":"","name":"Морс клюквенный","note":"","alias":"","ru":"","mass":"250 мл","cost":180,"key":49,"id":176,"g":18,"by":0,"order":138},{"card":1,"group":"Домашние напитки","part":"","name":"Компот из вишни","note":"","alias":"","ru":"","mass":"250 мл","cost":180,"key":50,"id":177,"g":18,"by":0,"order":139},{"card":1,"group":"Домашние напитки","part":"","name":"Компот из сухофруктов","note":"","alias":"","ru":"","mass":"250 мл","cost":140,"key":51,"id":178,"g":18,"by":0,"order":140},{"card":1,"group":"Домашние напитки","part":"","name":"Манго-маракуйя","note":"","alias":"лимонад","ru":"","mass":"400 мл","cost":630,"key":52,"id":179,"g":18,"by":0,"order":141},{"card":1,"group":"Домашние напитки","part":"","name":"Манго-маракуйя","note":"","alias":"лимонад","ru":"","mass":"1000 мл","cost":1150,"key":52,"id":180,"g":18,"by":0,"order":142},{"card":1,"group":"Напитки","part":"","name":"Кока-Кола","note":"","alias":"Coca-Cola","ru":"","mass":"330 мл","cost":400,"key":54,"id":181,"g":19,"by":0,"order":143},{"card":1,"group":"Напитки","part":"","name":"Кока-Кола Зеро","note":"","alias":"Coca-Cola Zero","ru":"","mass":"330 мл","cost":400,"key":55,"id":182,"g":19,"by":0,"order":144},{"card":1,"group":"Напитки","part":"","name":"Спрайт","note":"","alias":"Sprite","ru":"","mass":"330 мл","cost":400,"key":56,"id":183,"g":19,"by":0,"order":145},{"card":1,"group":"Напитки","part":"","name":"Фанта","note":"","alias":"Fanta","ru":"","mass":"330 мл","cost":400,"key":57,"id":184,"g":19,"by":0,"order":146},{"card":1,"group":"Напитки","part":"","name":"Тоник","note":"","alias":"Tonic","ru":"","mass":"250 мл","cost":350,"key":58,"id":185,"g":19,"by":0,"order":147},{"card":1,"group":"Напитки","part":"","name":"Соки «Рич» в ассортименте","note":"","alias":"Rich","ru":"","mass":"200 мл","cost":300,"key":59,"id":186,"g":19,"by":0,"order":148},{"card":1,"group":"Напитки","part":"","name":"Энергетический напиток","note":"","alias":"","ru":"","mass":"250 мл","cost":450,"key":60,"id":187,"g":19,"by":0,"order":149},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн клюквенный","note":"","alias":"","ru":"","mass":"250 мл","cost":350,"key":61,"id":188,"g":20,"by":0,"order":150},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн клюквенный","note":"","alias":"","ru":"","mass":"400 мл","cost":530,"key":61,"id":189,"g":20,"by":0,"order":151},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн вишнёвый","note":"","alias":"","ru":"","mass":"250 мл","cost":350,"key":63,"id":190,"g":20,"by":0,"order":152},{"card":1,"group":"Согревающие напитки","part":"Безалкогольный глинтвейн","name":"Глинтвейн вишнёвый","note":"","alias":"","ru":"","mass":"400 мл","cost":530,"key":63,"id":191,"g":20,"by":0,"order":153},{"card":1,"group":"Кофе","part":"","name":"Ристретто","note":"","alias":"","ru":"","mass":"25 мл","cost":200,"key":65,"id":192,"g":21,"by":0,"order":154},{"card":1,"group":"Кофе","part":"","name":"Эспрессо","note":"","alias":"","ru":"","mass":"50 мл","cost":200,"key":66,"id":193,"g":21,"by":0,"order":155},{"card":1,"group":"Кофе","part":"","name":"Двойной эспрессо","note":"","alias":"","ru":"","mass":"100 мл","cost":330,"key":67,"id":194,"g":21,"by":0,"order":156},{"card":1,"group":"Кофе","part":"","name":"Эспрессо без кофеина","note":"","alias":"","ru":"","mass":"50 мл","cost":250,"key":68,"id":195,"g":21,"by":0,"order":157},{"card":1,"group":"Кофе","part":"","name":"Американо","note":"","alias":"","ru":"","mass":"150 мл","cost":250,"key":69,"id":196,"g":21,"by":0,"order":158},{"card":1,"group":"Кофе","part":"","name":"Капучино","note":"","alias":"","ru":"","mass":"180 мл","cost":310,"key":70,"id":197,"g":21,"by":0,"order":159},{"card":1,"group":"Кофе","part":"","name":"Флэт уайт","note":"","alias":"","ru":"","mass":"180 мл","cost":400,"key":71,"id":198,"g":21,"by":0,"order":160},{"card":1,"group":"Кофе","part":"","name":"Гранд капучино","note":"","alias":"","ru":"","mass":"350 мл","cost":470,"key":72,"id":199,"g":21,"by":0,"order":161},{"card":1,"group":"Кофе","part":"","name":"Латте","note":"","alias":"","ru":"","mass":"200 мл","cost":340,"key":73,"id":200,"g":21,"by":0,"order":162},{"card":1,"group":"Кофе","part":"","name":"Глясе","note":"","alias":"","ru":"","mass":"200 мл","cost":400,"key":74,"id":201,"g":21,"by":0,"order":163},{"card":1,"group":"Кофе","part":"","name":"Горячий шоколад","note":"","alias":"","ru":"","mass":"120 мл","cost":450,"key":75,"id":202,"g":21,"by":0,"order":164},{"card":1,"group":"Кофе","part":"","name":"Какао","note":"На бельгийском шоколаде с маршмеллоу","alias":"","ru":"","mass":"250 мл","cost":600,"key":76,"id":203,"g":21,"by":0,"order":165},{"card":1,"group":"Кофе","part":"","name":"Карамельный айс лате","note":"","alias":"латте","ru":"","mass":"400 мл","cost":550,"key":77,"id":204,"g":21,"by":0,"order":166},{"card":1,"group":"Кофе","part":"","name":"Раф","note":"","alias":"","ru":"","mass":"350 мл","cost":400,"key":78,"id":205,"g":21,"by":0,"order":167},{"card":1,"group":"Чай","part":"Черный чай","name":"Ассам","note":"Индийский чёрный чай с солодовыми оттенками","alias":"","ru":"","mass":"400 мл","cost":350,"key":79,"id":206,"g":22,"by":0,"order":168},{"card":1,"group":"Чай","part":"Черный чай","name":"Ассам","note":"Индийский чёрный чай с солодовыми оттенками","alias":"","ru":"","mass":"1000 мл","cost":600,"key":79,"id":207,"g":22,"by":0,"order":169},{"card":1,"group":"Чай","part":"Черный чай","name":"Эрл Грей особый","note":"Чёрный чай и бергамот","alias":"","ru":"","mass":"400 мл","cost":350,"key":81,"id":208,"g":22,"by":0,"order":170},{"card":1,"group":"Чай","part":"Черный чай","name":"Эрл Грей особый","note":"Чёрный чай и бергамот","alias":"","ru":"","mass":"1000 мл","cost":600,"key":81,"id":209,"g":22,"by":0,"order":171},{"card":1,"group":"Чай","part":"Черный чай","name":"Пу Эр","note":"Юньнань · Древесно-фруктовые нотки","alias":"","ru":"","mass":"400 мл","cost":550,"key":83,"id":210,"g":22,"by":0,"order":172},{"card":1,"group":"Чай","part":"Черный чай","name":"Пу Эр","note":"Юньнань · Древесно-фруктовые нотки","alias":"","ru":"","mass":"1000 мл","cost":950,"key":83,"id":211,"g":22,"by":0,"order":173},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Сенча классик","note":"Японский чай из листьев раннего сбора","alias":"","ru":"","mass":"400 мл","cost":370,"key":85,"id":212,"g":22,"by":0,"order":174},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Сенча классик","note":"Японский чай из листьев раннего сбора","alias":"","ru":"","mass":"1000 мл","cost":650,"key":85,"id":213,"g":22,"by":0,"order":175},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Жасмин","note":"Весенний чай и белый жасмин","alias":"","ru":"","mass":"400 мл","cost":400,"key":87,"id":214,"g":22,"by":0,"order":176},{"card":1,"group":"Чай","part":"Зеленый чай","name":"Жасмин","note":"Весенний чай и белый жасмин","alias":"","ru":"","mass":"1000 мл","cost":700,"key":87,"id":215,"g":22,"by":0,"order":177},{"card":1,"group":"Чай","part":"Белый чай","name":"Супериор Жу Бао","note":"Фуцзянь · Белый чай ручной скрутки","alias":"","ru":"","mass":"400 мл","cost":600,"key":89,"id":216,"g":22,"by":0,"order":178},{"card":1,"group":"Чай","part":"Белый чай","name":"Супериор Жу Бао","note":"Фуцзянь · Белый чай ручной скрутки","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":89,"id":217,"g":22,"by":0,"order":179},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Женьшеневый улун","note":"Китайский улун и женьшень","alias":"","ru":"","mass":"400 мл","cost":500,"key":91,"id":218,"g":22,"by":0,"order":180},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Женьшеневый улун","note":"Китайский улун и женьшень","alias":"","ru":"","mass":"1000 мл","cost":850,"key":91,"id":219,"g":22,"by":0,"order":181},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Молочный улун","note":"","alias":"","ru":"","mass":"400 мл","cost":550,"key":93,"id":220,"g":22,"by":0,"order":182},{"card":1,"group":"Чай","part":"Бирюзовый чай","name":"Молочный улун","note":"","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":93,"id":221,"g":22,"by":0,"order":183},{"card":1,"group":"Чай","part":"Фруктовый чай","name":"Фруктовый чай","note":"Садовые ягоды и гибискус","alias":"","ru":"","mass":"400 мл","cost":500,"key":95,"id":222,"g":22,"by":0,"order":184},{"card":1,"group":"Чай","part":"Фруктовый чай","name":"Фруктовый чай","note":"Садовые ягоды и гибискус","alias":"","ru":"","mass":"1000 мл","cost":850,"key":95,"id":223,"g":22,"by":0,"order":185},{"card":1,"group":"Авторские чаи","part":"","name":"Чай «Душевный»","note":"Пуэр, молоко, имбирь и мёд","alias":"","ru":"","mass":"450 мл","cost":850,"key":97,"id":224,"g":23,"by":0,"order":186},{"card":1,"group":"Авторские чаи","part":"","name":"Чай «Душевный»","note":"Пуэр, молоко, имбирь и мёд","alias":"","ru":"","mass":"1000 мл","cost":1500,"key":97,"id":225,"g":23,"by":0,"order":187},{"card":1,"group":"Авторские чаи","part":"","name":"Согревающий чай","note":"Свежий имбирь, цитрус и мёд","alias":"","ru":"","mass":"450 мл","cost":700,"key":99,"id":226,"g":23,"by":0,"order":188},{"card":1,"group":"Авторские чаи","part":"","name":"Согревающий чай","note":"Свежий имбирь, цитрус и мёд","alias":"","ru":"","mass":"1000 мл","cost":1300,"key":99,"id":227,"g":23,"by":0,"order":189},{"card":1,"group":"Авторские чаи","part":"","name":"Ягодный чай","note":"Ежевика, клубника, малиновое пюре, голубика, лайм, лимон и мёд","alias":"","ru":"","mass":"450 мл","cost":900,"key":101,"id":228,"g":23,"by":0,"order":190},{"card":1,"group":"Авторские чаи","part":"","name":"Ягодный чай","note":"Ежевика, клубника, малиновое пюре, голубика, лайм, лимон и мёд","alias":"","ru":"","mass":"1000 мл","cost":1600,"key":101,"id":229,"g":23,"by":0,"order":191},{"card":1,"group":"Авторские чаи","part":"","name":"Облепиховый с грушей","note":"Облепиха, груша и мёд","alias":"","ru":"","mass":"450 мл","cost":800,"key":103,"id":230,"g":23,"by":0,"order":192},{"card":1,"group":"Авторские чаи","part":"","name":"Облепиховый с грушей","note":"Облепиха, груша и мёд","alias":"","ru":"","mass":"1000 мл","cost":1450,"key":103,"id":231,"g":23,"by":0,"order":193},{"card":1,"group":"Авторские чаи","part":"","name":"Малиново-имбирный","note":"Малина, мёд и имбирь","alias":"","ru":"","mass":"450 мл","cost":900,"key":105,"id":232,"g":23,"by":0,"order":194},{"card":1,"group":"Авторские чаи","part":"","name":"Малиново-имбирный","note":"Малина, мёд и имбирь","alias":"","ru":"","mass":"1000 мл","cost":1600,"key":105,"id":233,"g":23,"by":0,"order":195},{"card":1,"group":"Авторские чаи","part":"","name":"Клубнично-мятный","note":"Клубника, клюква, мята, мёд и имбирь","alias":"","ru":"","mass":"450 мл","cost":700,"key":107,"id":234,"g":23,"by":0,"order":196},{"card":1,"group":"Авторские чаи","part":"","name":"Клубнично-мятный","note":"Клубника, клюква, мята, мёд и имбирь","alias":"","ru":"","mass":"1000 мл","cost":1300,"key":107,"id":235,"g":23,"by":0,"order":197},{"card":1,"group":"Элитные чаи","part":"","name":"Дянь Хун Цзинь Хао «Золотой ворс»","note":"Красный чай из провинции Юньнань","alias":"","ru":"","mass":"400 мл","cost":800,"key":109,"id":236,"g":24,"by":0,"order":198},{"card":1,"group":"Элитные чаи","part":"","name":"Дянь Хун Цзинь Хао «Золотой ворс»","note":"Красный чай из провинции Юньнань","alias":"","ru":"","mass":"1000 мл","cost":1450,"key":109,"id":237,"g":24,"by":0,"order":199},{"card":1,"group":"Элитные чаи","part":"","name":"Да Хун Пао «Большой красный халат»","note":"","alias":"","ru":"","mass":"400 мл","cost":990,"key":111,"id":238,"g":24,"by":0,"order":200},{"card":1,"group":"Элитные чаи","part":"","name":"Да Хун Пао «Большой красный халат»","note":"","alias":"","ru":"","mass":"1000 мл","cost":1550,"key":111,"id":239,"g":24,"by":0,"order":201},{"card":1,"group":"Травяной чай","part":"","name":"Саган Дайля","note":"Трава саган-дайля","alias":"","ru":"","mass":"400 мл","cost":700,"key":113,"id":240,"g":25,"by":0,"order":202},{"card":1,"group":"Травяной чай","part":"","name":"Саган Дайля","note":"Трава саган-дайля","alias":"","ru":"","mass":"1000 мл","cost":1300,"key":113,"id":241,"g":25,"by":0,"order":203},{"card":1,"group":"Травяной чай","part":"","name":"Алтайский сбор","note":"Иван-чай, зелёный чай, таволга, лист берёзы, лист крапивы, эхинацея, душица, шиповник","alias":"","ru":"","mass":"400 мл","cost":550,"key":115,"id":242,"g":25,"by":0,"order":204},{"card":1,"group":"Травяной чай","part":"","name":"Алтайский сбор","note":"Иван-чай, зелёный чай, таволга, лист берёзы, лист крапивы, эхинацея, душица, шиповник","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":115,"id":243,"g":25,"by":0,"order":205},{"card":1,"group":"Травяной чай","part":"","name":"Лавандовый","note":"Цветки лаванды","alias":"","ru":"","mass":"400 мл","cost":550,"key":117,"id":244,"g":25,"by":0,"order":206},{"card":1,"group":"Травяной чай","part":"","name":"Лавандовый","note":"Цветки лаванды","alias":"","ru":"","mass":"1000 мл","cost":1000,"key":117,"id":245,"g":25,"by":0,"order":207},{"card":1,"group":"Травяной чай","part":"","name":"Ромашковый","note":"Цветки ромашки","alias":"","ru":"","mass":"400 мл","cost":500,"key":119,"id":246,"g":25,"by":0,"order":208},{"card":1,"group":"Травяной чай","part":"","name":"Ромашковый","note":"Цветки ромашки","alias":"","ru":"","mass":"1000 мл","cost":900,"key":119,"id":247,"g":25,"by":0,"order":209},{"card":1,"group":"Травяной чай","part":"","name":"Иван-чай","note":"","alias":"","ru":"","mass":"400 мл","cost":500,"key":121,"id":248,"g":25,"by":0,"order":210},{"card":1,"group":"Травяной чай","part":"","name":"Иван-чай","note":"","alias":"","ru":"","mass":"1000 мл","cost":900,"key":121,"id":249,"g":25,"by":0,"order":211},{"card":1,"group":"Травяной чай","part":"","name":"Крем-карамель","note":"Южная Африка · Ваниль и карамель","alias":"","ru":"","mass":"400 мл","cost":600,"key":123,"id":250,"g":25,"by":0,"order":212},{"card":1,"group":"Травяной чай","part":"","name":"Крем-карамель","note":"Южная Африка · Ваниль и карамель","alias":"","ru":"","mass":"1000 мл","cost":1100,"key":123,"id":251,"g":25,"by":0,"order":213},{"card":1,"group":"Травяной чай","part":"","name":"Французская роза","note":"Бутоны роз","alias":"","ru":"","mass":"400 мл","cost":600,"key":125,"id":252,"g":25,"by":0,"order":214},{"card":1,"group":"Травяной чай","part":"","name":"Французская роза","note":"Бутоны роз","alias":"","ru":"","mass":"1000 мл","cost":1100,"key":125,"id":253,"g":25,"by":0,"order":215},{"card":2,"group":"Вина по бокалам","part":"Белые вина","name":"Le Grand Noir Winemaker'S Selection Chardonnay","note":"","alias":"LE GRAND NOIR WINEMAKER'S SELECTION CHARDONNAY","ru":"Ле Гран Нуар Вайнмэйкерс Селекшн Шардоне","mass":"125 мл","cost":800,"key":127,"id":254,"g":26,"by":0,"order":216},{"card":2,"group":"Вина по бокалам","part":"Белые вина","name":"Pinot Grigio Delle Venezie Casa Sant'Orsola","note":"","alias":"PINOT GRIGIO DELLE VENEZIE CASA SANT'ORSOLA","ru":"Пино Гриджио Делле Венезье Каса Сант'Орсола","mass":"125 мл","cost":960,"key":128,"id":255,"g":26,"by":0,"order":217},{"card":2,"group":"Вина по бокалам","part":"Белые вина","name":"Sauvignon Blanc Misty Cliff","note":"","alias":"SAUVIGNON BLANC MISTY CLIFF","ru":"Совиньон Блан Мисти Клифф","mass":"125 мл","cost":950,"key":129,"id":256,"g":26,"by":0,"order":218},{"card":2,"group":"Вина по бокалам","part":"Розовые вина","name":"Freschello Rosato VDT","note":"","alias":"FRESCHELLO ROSATO VDT","ru":"Фрескелло Розато","mass":"125 мл","cost":750,"key":130,"id":257,"g":26,"by":0,"order":219},{"card":2,"group":"Вина по бокалам","part":"Красные вина","name":"Le Grand Noir Winemaker'S Selection Cabernet Sauvignon","note":"","alias":"LE GRAND NOIR WINEMAKER'S SELECTION CABERNET SAUVIGNON","ru":"Ле Гран Нуар Вайнмэйкерс Селекшн Каберне Совиньон","mass":"125 мл","cost":800,"key":131,"id":258,"g":26,"by":0,"order":220},{"card":2,"group":"Вина по бокалам","part":"Красные вина","name":"Bio Bio Merlot","note":"","alias":"BIO BIO MERLOT","ru":"Био Био Мерло","mass":"125 мл","cost":750,"key":132,"id":259,"g":26,"by":0,"order":221},{"card":2,"group":"Вина по бокалам","part":"Красные вина","name":"Montepulciano D'Abruzzo Fratelli Martini Secondo Luigi","note":"","alias":"MONTEPULCIANO D'ABRUZZO FRATELLI MARTINI SECONDO LUIGI","ru":"Монтепульчано Д'Абруццо Фрателли Мартини Секондо Луиджи","mass":"125 мл","cost":960,"key":133,"id":260,"g":26,"by":0,"order":222},{"card":2,"group":"Вина по бокалам","part":"Белый портвейн","name":"Barros White","note":"","alias":"BARROS WHITE","ru":"Барруш Уайт","mass":"100 мл","cost":1050,"key":134,"id":261,"g":26,"by":0,"order":223},{"card":2,"group":"Вина по бокалам","part":"Красный портвейн","name":"Barros Ruby","note":"","alias":"BARROS RUBY","ru":"Барруш Руби","mass":"100 мл","cost":1050,"key":135,"id":262,"g":26,"by":0,"order":224},{"card":2,"group":"Вина по бокалам","part":"Херес","name":"Valdespino Cream Isabela","note":"","alias":"VALDESPINO CREAM ISABELA","ru":"Вальдеспино Крим Изабелла","mass":"100 мл","cost":1300,"key":136,"id":263,"g":26,"by":0,"order":225},{"card":2,"group":"Шампанские вина","part":"","name":"Moet & Chandon Brut","note":"","alias":"MOET & CHANDON BRUT","ru":"Моет Шандон Брют","mass":"750 мл","cost":18200,"key":137,"id":264,"g":27,"by":0,"order":226},{"card":2,"group":"Шампанские вина","part":"","name":"Moet & Chandon Rose","note":"","alias":"MOET & CHANDON ROSE","ru":"Моет Шандон Розе","mass":"750 мл","cost":22900,"key":138,"id":265,"g":27,"by":0,"order":227},{"card":2,"group":"Шампанские вина","part":"","name":"Veuve Clicquot Rose","note":"","alias":"VEUVE CLICQUOT ROSE","ru":"Вдова Клико Розе","mass":"750 мл","cost":24100,"key":139,"id":266,"g":27,"by":0,"order":228},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Brut Premier","note":"","alias":"LOUIS ROEDERER BRUT PREMIER","ru":"Луи Родерер Брют Премьер","mass":"375 мл","cost":15500,"key":140,"id":267,"g":27,"by":0,"order":229},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Brut Premier","note":"","alias":"LOUIS ROEDERER BRUT PREMIER","ru":"Луи Родерер Брют Премьер","mass":"750 мл","cost":28500,"key":140,"id":268,"g":27,"by":0,"order":230},{"card":2,"group":"Шампанские вина","part":"","name":"Louis Roederer Vintage Rose","note":"","alias":"LOUIS ROEDERER VINTAGE ROSE","ru":"Луи Родерер Винтаж Розе","mass":"750 мл","cost":39000,"key":142,"id":269,"g":27,"by":0,"order":231},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco DOC Spumante Oro Casa Defra","note":"","alias":"PROSECCO DOC SPUMANTE ORO CASA DEFRA","ru":"Просекко Спуманте Оро Каса Дефра","mass":"200 мл","cost":1750,"key":143,"id":270,"g":28,"by":0,"order":232},{"card":2,"group":"Игристые вина","part":"","name":"Martini Brut","note":"","alias":"MARTINI BRUT","ru":"Мартини Брют","mass":"750 мл","cost":4000,"key":144,"id":271,"g":28,"by":0,"order":233},{"card":2,"group":"Игристые вина","part":"","name":"Martini Prosecco DOC","note":"","alias":"MARTINI PROSECCO DOC","ru":"Мартини Просекко","mass":"187 мл","cost":1500,"key":145,"id":272,"g":28,"by":0,"order":234},{"card":2,"group":"Игристые вина","part":"","name":"Martini Prosecco DOC","note":"","alias":"MARTINI PROSECCO DOC","ru":"Мартини Просекко","mass":"750 мл","cost":4800,"key":145,"id":273,"g":28,"by":0,"order":235},{"card":2,"group":"Игристые вина","part":"","name":"Martini Asti DOCG","note":"","alias":"MARTINI ASTI DOCG","ru":"Мартини Асти","mass":"187 мл","cost":1500,"key":147,"id":274,"g":28,"by":0,"order":236},{"card":2,"group":"Игристые вина","part":"","name":"Martini Asti DOCG","note":"","alias":"MARTINI ASTI DOCG","ru":"Мартини Асти","mass":"750 мл","cost":4800,"key":147,"id":275,"g":28,"by":0,"order":237},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Spumante Fiorino D'Oro","note":"","alias":"PROSECCO SPUMANTE FIORINO D'ORO","ru":"Просекко Спуманте Фиорино Д'Оро","mass":"750 мл","cost":4200,"key":149,"id":276,"g":28,"by":0,"order":238},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Spumante Fiorino D'Oro","note":"","alias":"PROSECCO SPUMANTE FIORINO D'ORO","ru":"Просекко Спуманте Фиорино Д'Оро","mass":"150 мл","cost":1000,"key":149,"id":277,"g":28,"by":0,"order":239},{"card":2,"group":"Игристые вина","part":"","name":"Prosecco Rose Casa Defra","note":"","alias":"PROSECCO ROSE CASA DEFRA","ru":"Просекко Розе Каза Дефра","mass":"750 мл","cost":5100,"key":151,"id":278,"g":28,"by":0,"order":240},{"card":2,"group":"Игристые вина","part":"","name":"Cava Castell Llord","note":"","alias":"CAVA CASTELL LLORD","ru":"Кава Кастел Лорд","mass":"750 мл","cost":4800,"key":152,"id":279,"g":28,"by":0,"order":241},{"card":2,"group":"Игристые вина","part":"","name":"Cremant De Bourgogne Brut Rose, Andre Delorme","note":"","alias":"CREMANT DE BOURGOGNE BRUT ROSE, ANDRE DELORME","ru":"Креман Де Бургонь Брют Розе, Андре Делорм","mass":"750 мл","cost":7000,"key":153,"id":280,"g":28,"by":0,"order":242},{"card":2,"group":"Игристые вина","part":"","name":"Cremant De Bourgogne Extra Brut, Andre Delorme","note":"","alias":"CREMANT DE BOURGOGNE EXTRA BRUT, ANDRE DELORME","ru":"Креман Де Бургонь Экстра Брют, Андре Делорм","mass":"750 мл","cost":7000,"key":154,"id":281,"g":28,"by":0,"order":243},{"card":2,"group":"Белые вина","part":"Франция","name":"Riesling Alsace, Trimbach","note":"Эльзас · Рислинг","alias":"RIESLING ALSACE, TRIMBACH","ru":"Рислинг Эльзас, Тримбах","mass":"375 мл","cost":7500,"key":155,"id":282,"g":29,"by":0,"order":244},{"card":2,"group":"Белые вина","part":"Франция","name":"Riesling Alsace, Trimbach","note":"Эльзас · Рислинг","alias":"RIESLING ALSACE, TRIMBACH","ru":"Рислинг Эльзас, Тримбах","mass":"750 мл","cost":11700,"key":155,"id":283,"g":29,"by":0,"order":245},{"card":2,"group":"Белые вина","part":"Франция","name":"Gewurztraminer Alsace, Trimbach","note":"Эльзас · Гевюрцтраминер","alias":"GEWURZTRAMINER ALSACE, TRIMBACH","ru":"Гевюрцтраминер Эльзас, Тримбах","mass":"375 мл","cost":7500,"key":157,"id":284,"g":29,"by":0,"order":246},{"card":2,"group":"Белые вина","part":"Франция","name":"Gewurztraminer Alsace, Trimbach","note":"Эльзас · Гевюрцтраминер","alias":"GEWURZTRAMINER ALSACE, TRIMBACH","ru":"Гевюрцтраминер Эльзас, Тримбах","mass":"750 мл","cost":11700,"key":157,"id":285,"g":29,"by":0,"order":247},{"card":2,"group":"Белые вина","part":"Франция","name":"Puligny-Montrachet, Joseph Drouhin","note":"Бургундия · Шардоне","alias":"PULIGNY-MONTRACHET, JOSEPH DROUHIN","ru":"Пюлиньи-Монраше, Жозеф Друэн","mass":"375 мл","cost":26000,"key":159,"id":286,"g":29,"by":0,"order":248},{"card":2,"group":"Белые вина","part":"Франция","name":"Puligny-Montrachet, Joseph Drouhin","note":"Бургундия · Шардоне","alias":"PULIGNY-MONTRACHET, JOSEPH DROUHIN","ru":"Пюлиньи-Монраше, Жозеф Друэн","mass":"750 мл","cost":46500,"key":159,"id":287,"g":29,"by":0,"order":249},{"card":2,"group":"Белые вина","part":"Франция","name":"Chablis, Jean-Marc Brocard","note":"Бургундия · Шардоне","alias":"CHABLIS, JEAN-MARC BROCARD","ru":"Шабли, Жан-Марк Брокар","mass":"375 мл","cost":7500,"key":161,"id":288,"g":29,"by":0,"order":250},{"card":2,"group":"Белые вина","part":"Франция","name":"Chablis, Jean-Marc Brocard","note":"Бургундия · Шардоне","alias":"CHABLIS, JEAN-MARC BROCARD","ru":"Шабли, Жан-Марк Брокар","mass":"750 мл","cost":12300,"key":161,"id":289,"g":29,"by":0,"order":251},{"card":2,"group":"Белые вина","part":"Франция","name":"Chablis Premier Cru, Jean-Marc Brocard","note":"Бургундия · Шардоне","alias":"CHABLIS PREMIER CRU, JEAN-MARC BROCARD","ru":"Шабли Премье Крю, Жан-Марк Брокар","mass":"750 мл","cost":19500,"key":163,"id":290,"g":29,"by":0,"order":252},{"card":2,"group":"Белые вина","part":"Франция","name":"Les Carmes De Rieussec (sauternes)","note":"Бордо · Мюскадель 2%, Семильон 97%, Совиньон Блан 1%","alias":"LES CARMES DE RIEUSSEC (SAUTERNES)","ru":"Карм Де Риессек (сотерн)","mass":"375 мл","cost":8000,"key":164,"id":291,"g":29,"by":0,"order":253},{"card":2,"group":"Белые вина","part":"Франция","name":"Chateau Argadens Maison Sichel","note":"Бордо · Совиньон Блан, Семийон","alias":"CHATEAU ARGADENS MAISON SICHEL","ru":"Шато Аргаданс Мезон Сишель","mass":"750 мл","cost":9200,"key":165,"id":292,"g":29,"by":0,"order":254},{"card":2,"group":"Белые вина","part":"Франция","name":"Sancerre Les Baronnes, Henri Bourgeois","note":"Долина Луары · Совиньон Блан","alias":"SANCERRE LES BARONNES, HENRI BOURGEOIS","ru":"Сансер Ле Барон, Анри Буржуа","mass":"375 мл","cost":8900,"key":166,"id":293,"g":29,"by":0,"order":255},{"card":2,"group":"Белые вина","part":"Франция","name":"Sancerre Les Baronnes, Henri Bourgeois","note":"Долина Луары · Совиньон Блан","alias":"SANCERRE LES BARONNES, HENRI BOURGEOIS","ru":"Сансер Ле Барон, Анри Буржуа","mass":"750 мл","cost":14700,"key":166,"id":294,"g":29,"by":0,"order":256},{"card":2,"group":"Белые вина","part":"Италия","name":"Vellodoro Pecorino Umani Ronchi","note":"Абруццо · Пекорино","alias":"VELLODORO PECORINO UMANI RONCHI","ru":"Веллодоро Пекорино Умани Ронки","mass":"750 мл","cost":6450,"key":168,"id":295,"g":29,"by":0,"order":257},{"card":2,"group":"Белые вина","part":"Италия","name":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca","note":"Пьемонт · Кортезе","alias":"GAVI DEI GAVI DOCG ETICHETTA NERA LA SCOLCA","ru":"Гави Дей Гави Этикетта Нера Ла Сколька","mass":"375 мл","cost":7800,"key":169,"id":296,"g":29,"by":0,"order":258},{"card":2,"group":"Белые вина","part":"Италия","name":"Gavi Dei Gavi DOCG Etichetta Nera La Scolca","note":"Пьемонт · Кортезе","alias":"GAVI DEI GAVI DOCG ETICHETTA NERA LA SCOLCA","ru":"Гави Дей Гави Этикетта Нера Ла Сколька","mass":"750 мл","cost":13800,"key":169,"id":297,"g":29,"by":0,"order":259},{"card":2,"group":"Белые вина","part":"Италия","name":"Gavi Fratelli Martini Secondo Luigi","note":"Пьемонт · Кортезе","alias":"GAVI FRATELLI MARTINI SECONDO LUIGI","ru":"Гави Фрателли Мартини Секондо Луиджи","mass":"750 мл","cost":7000,"key":171,"id":298,"g":29,"by":0,"order":260},{"card":2,"group":"Белые вина","part":"Италия","name":"Pinot Grigio Mongris Collio DOC Marco Felluga","note":"Фриули-Венеция-Джулия · Пино Гриджио","alias":"PINOT GRIGIO MONGRIS COLLIO DOC MARCO FELLUGA","ru":"Пино Гриджио Монгрис Коллио Марко Феллуга","mass":"375 мл","cost":6300,"key":172,"id":299,"g":29,"by":0,"order":261},{"card":2,"group":"Белые вина","part":"Италия","name":"Pinot Grigio Mongris Collio DOC Marco Felluga","note":"Фриули-Венеция-Джулия · Пино Гриджио","alias":"PINOT GRIGIO MONGRIS COLLIO DOC MARCO FELLUGA","ru":"Пино Гриджио Монгрис Коллио Марко Феллуга","mass":"750 мл","cost":10000,"key":172,"id":300,"g":29,"by":0,"order":262},{"card":2,"group":"Белые вина","part":"Италия","name":"Priara Pinot Grigio","note":"Фриули-Венеция-Джулия · Пино Гриджио","alias":"PRIARA PINOT GRIGIO","ru":"Приара Пино Гриджио","mass":"750 мл","cost":6100,"key":174,"id":301,"g":29,"by":0,"order":263},{"card":2,"group":"Белые вина","part":"Италия","name":"Pfefferer, Colterenzio","note":"Трентино-Альто Адидже · Мускат жёлтый","alias":"PFEFFERER, COLTERENZIO","ru":"Пфефферер, Кольтеренцио","mass":"750 мл","cost":6100,"key":175,"id":302,"g":29,"by":0,"order":264},{"card":2,"group":"Белые вина","part":"Италия","name":"Albizzia Toscana Igt, Frescobaldi","note":"Тоскана · Шардоне","alias":"ALBIZZIA TOSCANA IGT, FRESCOBALDI","ru":"Альбицция Тоскана, Фрескобальди","mass":"750 мл","cost":6000,"key":176,"id":303,"g":29,"by":0,"order":265},{"card":2,"group":"Белые вина","part":"Италия","name":"Vermentino Rocca Di Frassinello","note":"Тоскана · Верментино","alias":"VERMENTINO ROCCA DI FRASSINELLO","ru":"Верментино Рокка Ди Фрассинелло","mass":"750 мл","cost":11000,"key":177,"id":304,"g":29,"by":0,"order":266},{"card":2,"group":"Белые вина","part":"Испания","name":"Pontellon Albarino Rias Baixas DO","note":"Риас Байшас · Альбариньо","alias":"PONTELLON ALBARINO RIAS BAIXAS DO","ru":"Понтейон Альбариньо Риас Байшас","mass":"750 мл","cost":7200,"key":178,"id":305,"g":29,"by":0,"order":267},{"card":2,"group":"Белые вина","part":"Португалия","name":"Mare & Grill Vinho Verde, White","note":"Виньо Верде · Аринто, Лоурейро, Тражадура","alias":"MARE & GRILL VINHO VERDE, WHITE","ru":"Маре & Гриль Виньо Верде, Белое","mass":"750 мл","cost":3900,"key":179,"id":306,"g":29,"by":0,"order":268},{"card":2,"group":"Белые вина","part":"Германия","name":"Urban Riesling","note":"Мозель · Рислинг","alias":"URBAN RIESLING","ru":"Урбан Рислинг","mass":"750 мл","cost":5200,"key":180,"id":307,"g":29,"by":0,"order":269},{"card":2,"group":"Белые вина","part":"Чили","name":"Carolina Reserva Chardonnay","note":"Аконкагуа · Шардоне","alias":"CAROLINA RESERVA CHARDONNAY","ru":"Каролина Резерва Шардоне","mass":"750 мл","cost":4200,"key":181,"id":308,"g":29,"by":0,"order":270},{"card":2,"group":"Белые вина","part":"Новая Зеландия","name":"Ned Sauvignon Blanc Marisco","note":"Мальборо · Совиньон Блан","alias":"NED SAUVIGNON BLANC MARISCO","ru":"Нед Совиньон Блан Мариско","mass":"750 мл","cost":9400,"key":182,"id":309,"g":29,"by":0,"order":271},{"card":2,"group":"Белые вина","part":"Южная Африка","name":"KWV Classic Sauvignon Blanc","note":"Западный Кейп · Совиньон Блан","alias":"KWV CLASSIC SAUVIGNON BLANC","ru":"Квв Классик Совиньон Блан","mass":"750 мл","cost":6000,"key":183,"id":310,"g":29,"by":0,"order":272},{"card":2,"group":"Белые вина","part":"Россия","name":"Рислинг Сикоры","note":"Кубань · Рислинг","alias":"","ru":"","mass":"750 мл","cost":5100,"key":184,"id":311,"g":29,"by":0,"order":273},{"card":2,"group":"Розовые вина","part":"Франция","name":"Belouve Rose Domaines Bunan","note":"Прованс · Сенсо, Каберне совиньон, Уньи блан","alias":"BELOUVE ROSE DOMAINES BUNAN","ru":"Белуве Розе, Домен Бюнан","mass":"750 мл","cost":9800,"key":185,"id":312,"g":30,"by":0,"order":274},{"card":2,"group":"Розовые вина","part":"Италия","name":"Pfefferer Pink, Colterenzio","note":"Трентино-Альто Адидже · Мускат жёлтый, Мерло, Пино нуар","alias":"PFEFFERER PINK, COLTERENZIO","ru":"Пфефферер Пинк, Кольтеренцио","mass":"750 мл","cost":6450,"key":186,"id":313,"g":30,"by":0,"order":275},{"card":2,"group":"Розовые вина","part":"Португалия","name":"Mare & Grill Vinho Verde Rose","note":"Виньо Верде · Эспадейро, Турига, Насьонал","alias":"MARE & GRILL VINHO VERDE ROSE","ru":"Маре & Гриль Виньо Верде Розе","mass":"750 мл","cost":3900,"key":187,"id":314,"g":30,"by":0,"order":276},{"card":2,"group":"Розовые вина","part":"США","name":"Crab & More Zinfandel","note":"Калифорния · Зинфандель","alias":"CRAB & MORE ZINFANDEL","ru":"Краб Энд Мо Зинфандель","mass":"750 мл","cost":4500,"key":188,"id":315,"g":30,"by":0,"order":277},{"card":2,"group":"Красные вина","part":"Франция","name":"Coteaux Bourguignon Rouge, Domaines Dominique Piron","note":"Бургундия · Гаме","alias":"COTEAUX BOURGUIGNON ROUGE, DOMAINES DOMINIQUE PIRON","ru":"Кото Бургион Руж, Домен Доминик Пирон","mass":"750 мл","cost":6900,"key":189,"id":316,"g":31,"by":0,"order":278},{"card":2,"group":"Красные вина","part":"Франция","name":"Grand Conseiller Pinot Noir Bouchard Aine & Fils","note":"Бургундия · Пино нуар","alias":"GRAND CONSEILLER PINOT NOIR BOUCHARD AINE & FILS","ru":"Гран Конселье Пино Нуар Бушар Эне И Фис","mass":"750 мл","cost":6900,"key":190,"id":317,"g":31,"by":0,"order":279},{"card":2,"group":"Красные вина","part":"Франция","name":"Pommard, Bouchard Pere & Fils","note":"Бургундия · Пино нуар","alias":"POMMARD, BOUCHARD PERE & FILS","ru":"Поммар, Бушар Пэр Э Фис","mass":"750 мл","cost":35000,"key":191,"id":318,"g":31,"by":0,"order":280},{"card":2,"group":"Красные вина","part":"Франция","name":"Chateau D'Arvigny Haut-Medoc AOC","note":"Бордо · Каберне Совиньон, Мерло, Каберне фран, Пти вердо","alias":"CHATEAU D'ARVIGNY HAUT-MEDOC AOC","ru":"Шато Д'Арвиньи О-Медок Аос","mass":"375 мл","cost":5500,"key":192,"id":319,"g":31,"by":0,"order":281},{"card":2,"group":"Красные вина","part":"Франция","name":"Chateau D'Arvigny Haut-Medoc AOC","note":"Бордо · Каберне Совиньон, Мерло, Каберне фран, Пти вердо","alias":"CHATEAU D'ARVIGNY HAUT-MEDOC AOC","ru":"Шато Д'Арвиньи О-Медок Аос","mass":"750 мл","cost":9000,"key":192,"id":320,"g":31,"by":0,"order":282},{"card":2,"group":"Красные вина","part":"Франция","name":"Chevalier D'Anthelme Cotes Du Rhone, Cellier Des Chartreux","note":"Южная Рона · Гренаш, Кариньян, Мурведр, Сенсо, Сира","alias":"CHEVALIER D'ANTHELME COTES DU RHONE, CELLIER DES CHARTREUX","ru":"Шевалье Д'Антельме Кот Дю Рон, Селье Де Шартро","mass":"750 мл","cost":5300,"key":194,"id":321,"g":31,"by":0,"order":283},{"card":2,"group":"Красные вина","part":"Франция","name":"Chateauneuf Du Pape Telegramme","note":"Южная Рона · Гренаш, Сира, Мурведр, Сенсо","alias":"CHATEAUNEUF DU PAPE TELEGRAMME","ru":"Шатонёф Дю Пап Телеграмм","mass":"750 мл","cost":27000,"key":195,"id":322,"g":31,"by":0,"order":284},{"card":2,"group":"Красные вина","part":"Италия","name":"Amarone Della Valpolicella Classico Doc, Domini Veneti","note":"Венето · Корвина веронезе, Корвиноне, Рондинелла","alias":"AMARONE DELLA VALPOLICELLA CLASSICO DOC, DOMINI VENETI","ru":"Амароне Делла Вальполичелла Классико, Домини Венети","mass":"750 мл","cost":17500,"key":196,"id":323,"g":31,"by":0,"order":285},{"card":2,"group":"Красные вина","part":"Италия","name":"Valpolicella Classico Speri Bio","note":"Венето · Корвина, Молинара, Рондинелла","alias":"VALPOLICELLA CLASSICO SPERI BIO","ru":"Вальполичелла Классико Спери Био","mass":"750 мл","cost":9200,"key":197,"id":324,"g":31,"by":0,"order":286},{"card":2,"group":"Красные вина","part":"Италия","name":"Briccotondo Barbera Fontanafredda","note":"Пьемонт · Барбера","alias":"BRICCOTONDO BARBERA FONTANAFREDDA","ru":"Бриккотондо Барбера Фонтанафредда","mass":"750 мл","cost":8200,"key":198,"id":325,"g":31,"by":0,"order":287},{"card":2,"group":"Красные вина","part":"Италия","name":"Barolo Mauro Molino","note":"Пьемонт · Неббиоло","alias":"BAROLO MAURO MOLINO","ru":"Бароло Мауро Молино","mass":"750 мл","cost":23400,"key":199,"id":326,"g":31,"by":0,"order":288},{"card":2,"group":"Красные вина","part":"Италия","name":"Montepulciano D'Abruzzo DOC Riparosso, Dino Illuminati","note":"Абруццо · Монтепульчано","alias":"MONTEPULCIANO D'ABRUZZO DOC RIPAROSSO, DINO ILLUMINATI","ru":"Монтепульчано Рипароссо, Дина Иллюминати","mass":"750 мл","cost":6300,"key":200,"id":327,"g":31,"by":0,"order":289},{"card":2,"group":"Красные вина","part":"Италия","name":"Brunello Di Montalcino DOCG Castello Banfi","note":"Тоскана · Санджовезе","alias":"BRUNELLO DI MONTALCINO DOCG CASTELLO BANFI","ru":"Брунелло Ди Монтальчино Кастелло Банфи","mass":"375 мл","cost":11700,"key":201,"id":328,"g":31,"by":0,"order":290},{"card":2,"group":"Красные вина","part":"Италия","name":"Brunello Di Montalcino DOCG Castello Banfi","note":"Тоскана · Санджовезе","alias":"BRUNELLO DI MONTALCINO DOCG CASTELLO BANFI","ru":"Брунелло Ди Монтальчино Кастелло Банфи","mass":"750 мл","cost":21500,"key":201,"id":329,"g":31,"by":0,"order":291},{"card":2,"group":"Красные вина","part":"Италия","name":"Sassi Chiusi","note":"Тоскана · Санджовезе, Мерло","alias":"SASSI CHIUSI","ru":"Сасси Кьюзи","mass":"750 мл","cost":14000,"key":203,"id":330,"g":31,"by":0,"order":292},{"card":2,"group":"Красные вина","part":"Италия","name":"Nipozzano Chianti Rufina Riserva DOCG","note":"Тоскана · Санджовезе, Мальвазия нера, Колорино, Мерло, Каберне Совиньон","alias":"NIPOZZANO CHIANTI RUFINA RISERVA DOCG","ru":"Нипоцциано Кьянти Руфина Резерва","mass":"375 мл","cost":6450,"key":204,"id":331,"g":31,"by":0,"order":293},{"card":2,"group":"Красные вина","part":"Италия","name":"Nipozzano Chianti Rufina Riserva DOCG","note":"Тоскана · Санджовезе, Мальвазия нера, Колорино, Мерло, Каберне Совиньон","alias":"NIPOZZANO CHIANTI RUFINA RISERVA DOCG","ru":"Нипоцциано Кьянти Руфина Резерва","mass":"750 мл","cost":10100,"key":204,"id":332,"g":31,"by":0,"order":294},{"card":2,"group":"Красные вина","part":"Италия","name":"Guidalberto, Tenuta San Guido","note":"Тоскана · Каберне Совиньон, Мерло, Санджовезе","alias":"GUIDALBERTO, TENUTA SAN GUIDO","ru":"Гуидальберто, Тенута Сан Гуидо","mass":"750 мл","cost":32200,"key":206,"id":333,"g":31,"by":0,"order":295},{"card":2,"group":"Красные вина","part":"Италия","name":"Remole Rosso","note":"Тоскана · Каберне Совиньон, Санджовезе","alias":"REMOLE ROSSO","ru":"Ремоле Россо","mass":"750 мл","cost":4650,"key":207,"id":334,"g":31,"by":0,"order":296},{"card":2,"group":"Красные вина","part":"Италия","name":"Pietraluna Felline","note":"Апулия · Негроамаро","alias":"PIETRALUNA FELLINE","ru":"Пьетралуна Феллине","mass":"750 мл","cost":8100,"key":208,"id":335,"g":31,"by":0,"order":297},{"card":2,"group":"Красные вина","part":"Испания","name":"Siglo Crianza, Bodegas Manzanos","note":"Риоха · Гарнача, Гринсиано, Темпранильо","alias":"SIGLO CRIANZA, BODEGAS MANZANOS","ru":"Сигло Крианса, Бодегас Мансанос","mass":"750 мл","cost":4600,"key":209,"id":336,"g":31,"by":0,"order":298},{"card":2,"group":"Красные вина","part":"Испания","name":"Finca Resalso Ribera Del Duero DO","note":"Рибера Дель Дуэро · Темпранильо","alias":"FINCA RESALSO RIBERA DEL DUERO DO","ru":"Финка Ресальсо Рибера Дель Дуэро","mass":"750 мл","cost":7200,"key":210,"id":337,"g":31,"by":0,"order":299},{"card":2,"group":"Красные вина","part":"США","name":"Crab & More Zinfandel","note":"Калифорния · Зинфандель","alias":"CRAB & MORE ZINFANDEL","ru":"Краб Энд Мо Зинфандель","mass":"750 мл","cost":4500,"key":211,"id":338,"g":31,"by":0,"order":300},{"card":2,"group":"Красные вина","part":"США","name":"Crossbarn Paul Hobbs Cabernet Sauvignon","note":"Калифорния · Каберне Совиньон","alias":"CROSSBARN PAUL HOBBS CABERNET SAUVIGNON","ru":"Кроссбарн Пол Хоббс Каберне Совиньон","mass":"750 мл","cost":32000,"key":212,"id":339,"g":31,"by":0,"order":301},{"card":2,"group":"Красные вина","part":"Аргентина","name":"Malbec Luigi Bosca","note":"Мендоса · Мальбек","alias":"MALBEC LUIGI BOSCA","ru":"Мальбек Луиджи Боска","mass":"750 мл","cost":6000,"key":213,"id":340,"g":31,"by":0,"order":302},{"card":2,"group":"Красные вина","part":"Чили","name":"Carolina Reserva Carmenere","note":"Долина Качапоаль · Карменер","alias":"CAROLINA RESERVA CARMENERE","ru":"Каролина Резерва Карменер","mass":"750 мл","cost":4500,"key":214,"id":341,"g":31,"by":0,"order":303},{"card":2,"group":"Красные вина","part":"Чили","name":"Vina Tarapaca Merlot","note":"Долина Маипо · Мерло","alias":"VINA TARAPACA MERLOT","ru":"Вина Тарапака Мерло","mass":"750 мл","cost":5300,"key":215,"id":342,"g":31,"by":0,"order":304},{"card":2,"group":"Красные вина","part":"Австралия","name":"Camden Park Shiraz, Byrne Vineyards","note":"Долина Баросса · Шираз","alias":"CAMDEN PARK SHIRAZ, BYRNE VINEYARDS","ru":"Камден Парк Шираз, Бёрн Виньярдз","mass":"750 мл","cost":4100,"key":216,"id":343,"g":31,"by":0,"order":305},{"card":2,"group":"Красные вина","part":"Южная Африка","name":"KWV Classic Shiraz","note":"Западный Кейп · Шираз","alias":"KWV CLASSIC SHIRAZ","ru":"Квв Классик Шираз","mass":"750 мл","cost":5800,"key":217,"id":344,"g":31,"by":0,"order":306},{"card":2,"group":"Красные вина","part":"Грузия","name":"Dugladze Kindzmarauli","note":"Кахетия · Саперави","alias":"DUGLADZE KINDZMARAULI","ru":"Дугладзе Киндзмараули","mass":"750 мл","cost":4100,"key":218,"id":345,"g":31,"by":0,"order":307}],"names":["Завтрак до 14:00","Стартеры","Холодные закуски","Салаты","Горячие закуски","Паста","Супы","Пицца/фокачча/хлеб","Мангал","Горячие блюда","Гарниры","Десерты","Детское меню","Пиво","Свежевыжатые соки","Безалкогольные коктейли","Молочные коктейли","Вода","Домашние напитки","Напитки","Согревающие напитки","Кофе","Чай","Авторские чаи","Элитные чаи","Травяной чай","Вина по бокалам","Шампанские вина","Игристые вина","Белые вина","Розовые вина","Красные вина"],"crops":[[0.016575,0.09047,0.312155,0.25],[0.358195,0.096685,0.641805,0.259669],[0.69337,0.095994,0.974217,0.236878],[0.040516,0.325967,0.313076,0.484116],[0.353591,0.319751,0.637201,0.481354],[0.688766,0.312845,0.973297,0.470304],[0.027624,0.541436,0.309392,0.70511],[0.35267,0.527624,0.64733,0.712707],[0.679558,0.539365,0.977901,0.706492],[0.018416,0.774862,0.313996,0.956492],[0.357274,0.780387,0.635359,0.957873],[0.683241,0.773481,0.966851,0.947514],[0.035912,0.05663,0.322284,0.247928],[0.35175,0.054558,0.650092,0.25],[0.678637,0.062155,0.97698,0.236878],[0.026703,0.292127,0.325967,0.480663],[0.349908,0.299724,0.640884,0.481354],[0.662063,0.289365,0.977901,0.477901],[0.020258,0.518646,0.32965,0.72721],[0.356354,0.53384,0.639963,0.718923],[0.661142,0.520028,0.97698,0.72721],[0.03407,0.769337,0.315838,0.973066],[0.335175,0.757597,0.654696,0.974448],[0.674954,0.787983,0.963168,0.952348],[0.017495,0.047652,0.309392,0.225138],[0.344383,0.044199,0.652855,0.220994],[0.686924,0.043508,0.980663,0.218232],[0.017495,0.296961,0.3186,0.458564],[0.347145,0.286602,0.651934,0.470304],[0.687845,0.30732,0.976059,0.44337],[0.035912,0.531768,0.293738,0.71547],[0.356354,0.525552,0.651934,0.720994],[0.68232,0.542127,0.97698,0.707873],[0.016575,0.763122,0.305709,0.978591],[0.348987,0.786602,0.64825,0.964779],[0.674033,0.779006,0.98895,0.973066],[0.021179,0.05732,0.322284,0.221685],[0.356354,0.05663,0.64733,0.220994],[0.677716,0.051105,0.96593,0.220994],[0.016575,0.308011,0.31768,0.471685],[0.349908,0.305249,0.650092,0.459945],[0.674954,0.311464,0.985267,0.468923],[0.015654,0.558702,0.315838,0.708564],[0.349908,0.549724,0.650092,0.714088],[0.680479,0.552486,0.981584,0.708564],[0.014733,0.796271,0.320442,0.96547],[0.349908,0.793508,0.638122,0.967541],[0.674954,0.808011,0.984346,0.95511],[0.027624,0.058011,0.310313,0.247238],[0.357274,0.063536,0.638122,0.244475],[0.676796,0.062845,0.970534,0.232044],[0.025783,0.298343,0.311234,0.485497],[0.348066,0.314227,0.631676,0.459254],[0.656538,0.292127,0.972376,0.48826],[0.028545,0.542818,0.312155,0.70511],[0.341621,0.54558,0.622468,0.708564],[0.660221,0.531768,0.977901,0.722376],[0.028545,0.78453,0.321363,0.946823],[0.337937,0.781077,0.635359,0.963398],[0.662983,0.787983,0.968692,0.950276],[0.030387,0.060083,0.325046,0.244475],[0.355433,0.049724,0.631676,0.244475],[0.674954,0.072514,0.968692,0.23895],[0.018416,0.298343,0.314917,0.482044],[0.342541,0.301105,0.64733,0.468923],[0.684162,0.290746,0.965009,0.477901],[0.048803,0.560083,0.299263,0.68163],[0.345304,0.529006,0.642726,0.708564],[0.674954,0.526934,0.968692,0.70511],[0.037753,0.790055,0.3186,0.93232],[0.339779,0.773481,0.641805,0.948895],[0.674954,0.78453,0.967772,0.934392]]};
const src={parts18:'assets/parts18.webp',crisp:'assets/crisp.webp',"j14":"assets/14.jpg","j17":"assets/17.jpg","a11":"assets/a11.webp","a15":"assets/a15.webp","a17":"assets/a17.webp","a18":"assets/a18.webp","a19":"assets/a19.webp","a20":"assets/a20.webp","a22":"assets/a22.webp","a23":"assets/a23.webp","a25":"assets/a25.webp","a26":"assets/a26.webp","a27":"assets/a27.webp","a29":"assets/a29.webp","a30":"assets/a30.webp","a33":"assets/a33.webp","a34":"assets/a34.webp","a35":"assets/a35.webp","a37":"assets/a37.webp","a39":"assets/a39.webp","a40":"assets/a40.webp","a41":"assets/a41.webp","a48":"assets/a48.webp","a49":"assets/a49.webp","a52":"assets/a52.webp","a64":"assets/a64.webp","a65":"assets/a65.webp","a66":"assets/a66.webp","a75":"assets/a75.webp","a76":"assets/a76.webp","a8":"assets/a8.webp","a9":"assets/a9.webp","base":"assets/base.webp","bun":"assets/bun.webp","dining":"assets/dining.webp","f25":"assets/f25.webp","f26":"assets/f26.webp","f29":"assets/f29.webp","f39":"assets/f39.webp","f40":"assets/f40.webp","f41":"assets/f41.webp","f49":"assets/f49.webp","f52":"assets/f52.webp","fish":"assets/fish.webp","l0":"assets/l0.webp","l1":"assets/l1.webp","l2":"assets/l2.webp","l3":"assets/l3.webp","l4":"assets/l4.webp","l5":"assets/l5.webp","levitate":"assets/levitate.webp","logo":"assets/logo.webp","p11":"assets/p11.jpg","p15":"assets/p15.jpg","p17":"assets/p17.jpg","p18":"assets/p18.webp","p19":"assets/p19.webp","p20":"assets/p20.jpg","p22":"assets/p22.jpg","p23":"assets/p23.jpg","p25":"assets/p25.jpg","p26":"assets/p26.jpg","p27":"assets/p27.webp","p30":"assets/p30.jpg","p32":"assets/p32.webp","p33":"assets/p33.jpg","p34":"assets/p34.jpg","p35":"assets/p35.jpg","p37":"assets/p37.jpg","p39":"assets/p39.jpg","p40":"assets/p40.webp","p41":"assets/p41.jpg","p48":"assets/p48.webp","p49":"assets/p49.jpg","p64":"assets/p64.jpg","p65":"assets/p65.jpg","p66":"assets/p66.jpg","p75":"assets/p75.jpg","p76":"assets/p76.webp","p8":"assets/p8.jpg","p9":"assets/p9.webp","part":"assets/part.webp","pass":"assets/pass.webp","pizza":"assets/pizza.webp","plated":"assets/plated.webp","rest":"assets/rest.webp","salmon":"assets/salmon.webp","stage15":"assets/stage15.webp","stage17":"assets/stage17.webp","stage18":"assets/stage18.webp","stage19":"assets/stage19.webp","stage20":"assets/stage20.webp","stage22":"assets/stage22.webp","stage23":"assets/stage23.webp","stage29":"assets/stage29.webp","stage30":"assets/stage30.webp","stage32":"assets/stage32.webp","stage52":"assets/stage52.webp","stage75":"assets/stage75.webp","stage8":"assets/stage8.webp","stage9":"assets/stage9.webp","stone":"assets/stone.webp","sweets":"assets/sweets.webp","t11":"assets/t11.webp","t15":"assets/t15.webp","t17":"assets/t17.webp","t18":"assets/t18.webp","t19":"assets/t19.webp","t20":"assets/t20.webp","t22":"assets/t22.webp","t23":"assets/t23.webp","t25":"assets/t25.webp","t26":"assets/t26.webp","t27":"assets/t27.webp","t29":"assets/t29.webp","t30":"assets/t30.webp","t32":"assets/t32.webp","t33":"assets/t33.webp","t34":"assets/t34.webp","t35":"assets/t35.webp","t37":"assets/t37.webp","t39":"assets/t39.webp","t40":"assets/t40.webp","t41":"assets/t41.webp","t48":"assets/t48.webp","t49":"assets/t49.webp","t52":"assets/t52.webp","t64":"assets/t64.webp","t65":"assets/t65.webp","t66":"assets/t66.webp","t75":"assets/t75.webp","t76":"assets/t76.webp","t8":"assets/t8.webp","t9":"assets/t9.webp","trays":"assets/trays.webp","under":"assets/under.webp","garnish":"assets/garnish.webp","serving7":"assets/photo-7.webp","serving10":"assets/photo-10.webp","serving12":"assets/photo-12.webp","serving13":"assets/photo-13.webp","serving14":"assets/photo-14.webp","serving16":"assets/photo-16.webp","serving24":"assets/photo-24.webp","serving28":"assets/photo-28.webp","serving31":"assets/photo-31.webp","serving36":"assets/photo-36.webp","serving56":"assets/photo-56.webp"};
async function featuredParts(d){
 const result=[];
 const add=(pic,box,w,h,text,x,y,ratio=1)=>{
  result.push({pic,box:box.map((n,i)=>n*(i%2?pic.height/h:pic.width/w)),text,x,y,ratio});
 };
 if(d.id===52){
  const p=await load('pizza');
  const part=(box,t,x,y)=>add(p,box,1536,1024,t,x,y);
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
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const arrow=icon('M9 5l7 7-7 7'),stack=icon('M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5');
const money=v=>String(v).replace(/(\d)(?=(\d{3})+$)/g,'$1 ')+' ₽';
const cost=(d,num=1)=>(d.by?'от ':'')+money(d.cost*num);
const measure=d=>(d.by?'от ':'')+d.mass+(d.by?' · '+money(d.by)+' за 100 гр':'');
const ordered=menu.filter(d=>!d.archived).sort((a,b)=>a.order-b.order);
const clean=x=>x.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/ши+таки/g,'шитаки').replace(/стейк[а-я]*/g,'стейк').replace(/кревет[а-я]*/g,'кревет').replace(/лосос[а-я]*/g,'лосос').replace(/кури[а-я]*/g,'кури').replace(/цыплен[а-я]*/g,'кури').replace(/гриб[а-я]*/g,'гриб').replace(/рыб[а-я]*/g,'рыб').replace(/руккол/g,'рукол').replace(/цу[к]+ини/g,'цукини').replace(/помидор[а-я]*/g,'томат').replace(/томат[а-я]*/g,'томат').trim();
const aliases={26:'уха поместье',29:'стейк лосося рыба',28:'рыба',39:'стейк миньон',40:'рибай',41:'каре ягненка ягнятина',49:'лосось аль сальмоне',52:'морепродукты'};
const searchIndex=menu.map(d=>clean([d.name,d.note,d.printed,d.part,names[d.g],d.ru,d.alias,d.mass,d.card===2?'вино винная карта':d.card===1?'барная карта напитки':'',names[d.g]==='Свежевыжатые соки'?'фреш':'',aliases[d.id],d.caption].join(' ')));
let bag={};
try{const obj=JSON.parse(sessionStorage.getItem('pp-choice-1')||'{}');
 bag=Object.fromEntries(Object.entries(obj).filter(([id,n])=>menu[id]&&!menu[id].archived&&Number.isInteger(n)&&n>0&&n<=99))}catch{}
const save=()=>{try{sessionStorage.setItem('pp-choice-1',JSON.stringify(bag))}catch{}};
const chosen=()=>menu.filter(d=>bag[d.id]);
function total(){
 const all=chosen(),sum=all.reduce((a,d)=>a+bag[d.id]*d.cost,0),num=all.reduce((a,d)=>a+bag[d.id],0),min=all.some(d=>d.by);
 return {sum:(min?'от ':'')+money(sum),num,min};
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
   const lines=labels[i].replace('Медово-горчичный соус','Медово-горчичный|соус').split('|');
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
const title=g=>g===0?'Завтрак':names[g];
const groups=i=>[...new Set(ordered.filter(d=>(d.card||0)===i).map(d=>d.g))];
const button=(a,i,label,cls='',aria='')=>'<button data-a="'+a+'" data-i="'+i+'" class="'+cls+'"'+(aria?' aria-label="'+aria.replaceAll('"','&quot;')+'"':'')+'>'+label+'</button>';
let tab=0,sections=[],active=-1,tick=0,selected=0,count=1,stop=()=>{},returnY=0;
function add(d){
 return button('plus',d.id,bag[d.id]?'✓ '+bag[d.id]:plus,'add'+(bag[d.id]?' picked':''),'Добавить в мой выбор — '+d.name+' '+d.mass)
}
function photo(d,detail=false){
 return '<span class="photo'+(detail?' near':'')+'" '+(motion(d)?'data-scene="'+d.id+'"':'')+'><img '+(detail||d.id===75||d.id===76?'fetchpriority="high" ':'loading="lazy" ')+'decoding="async" src="'+stillSrc(d.id)+'" alt="">'+(detail?'':'<i>'+(motion(d)?stack:expand)+'</i>')+'</span>'
}
function dish(d){
 if(d.id===126)return '<p class="extra">'+d.name+' · '+d.mass+' · '+cost(d)+'</p>';
 const pic=picture(d),meta=[measure(d),d.noDiscount?'Без скидок':''].filter(Boolean).join(' · ');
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
 const n=names[g],note=n==='Кофе'?'Альтернативное молоко +80 ₽':['Чай','Травяной чай','Авторские чаи','Элитные чаи'].includes(n)?'Имбирь, мята или чабрец к чаю по 80 ₽':'';
 const parts=[...new Set(rows.map(d=>d.part))];
 return '<section id="g'+g+'" data-g="'+g+'"><h2>'+title(g)+(g===0?'<span>до 14:00</span>':'')+'</h2>'+
 (note?'<p class="extra">'+note+'</p>':'')+parts.map(p=>(p?'<h3>'+p+'</h3>':'')+block(rows.filter(d=>d.part===p))).join('')+'</section>'
}
function render(){
 observer.disconnect();for(const el of visible.keys())drop(el);
 const query=input.value.trim(),term=clean(query);
 const rows=ordered.filter(d=>query?term&&term.split(' ').every(w=>searchIndex[d.id].includes(w)):(d.card||0)===tab);
 const gs=[...new Set(rows.map(d=>d.g))];
 all('#tabs button').forEach(b=>b.setAttribute('aria-pressed',!query&&+b.dataset.i===tab));
 rail.innerHTML=gs.map(g=>button('goto',g,title(g))).join('');
 main.innerHTML=gs.map(g=>section(g,rows.filter(d=>d.g===g))).join('')||'<p class="empty">Ничего не нашли. Попробуйте другое название или ингредиент.</p>';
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
 dock.hidden=!num;dock.innerHTML='<span>Мой выбор <b>'+num+'</b></span>'+sum;
 all('main .add').forEach(b=>{const n=bag[b.dataset.i];b.classList.toggle('picked',!!n);b.innerHTML=n?'✓ '+n:plus})
}
function change(i,n){
 const value=Math.min(99,(bag[i]||0)+n);
 if(value>0)bag[i]=value;else delete bag[i];
 save();sync()
}
const closeBtn=button('close',0,cross,'close','Закрыть');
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
 panel('Разделы', ['Кухня','Барная карта','Винная карта'].map((name,i)=>'<h3>'+name+'</h3>'+groups(i).map(g=>button('goto',g,names[g]+arrow,'link')).join('')).join(''))
}
function quantity(i,n){
 return '<div class="qty">'+button('minus',i,'−','','Убрать порцию')+'<span>'+n+'</span>'+button('plus',i,'+','','Добавить порцию')+'</div>'
}
function basket(wait=false){
 const {num,sum,min}=total(),y=$('.panelBody')?.scrollTop||0;
 panel(wait?'Для официанта':'Мой выбор',num?chosen().map(d=>'<div class="entry"><div class="info"><span class="name">'+(wait?bag[d.id]+' × ':'')+
 (d.g===8&&d.part!=='Стейки'?d.part+' · ':'')+d.name+'</span><small>'+measure(d)+(d.noDiscount?' · Без скидок':'')+'</small><strong>'+cost(d,bag[d.id])+'</strong></div>'+(wait?'':quantity(d.id,bag[d.id]))+'</div>').join('')+
 '<div class="total">Итого <strong>'+sum+'</strong></div>'+(min?'<p>Для весовых блюд учтена минимальная порция. Сумма зависит от фактического веса.</p>':'')+
 '<p>'+(wait?'Покажите этот экран официанту.':'Заказ принимает официант. Список сохранён в этой вкладке.')+'</p>':'<p>Нажмите «+» у блюда, чтобы добавить его сюда.</p>',
 num?'<footer>'+button(wait?'bag':'wait',0,wait?'Изменить выбор':'Показать официанту','primary')+'</footer>':'');
 if(!wait)$('.panelBody').scrollTop=y
}
function detail(i){
 selected=i;count=1;
 const d=menu[i],animated=motion(d),pic=picture(d);
 const options=d.card?ordered.filter(x=>x.card===d.card&&x.key===d.key&&x.g===d.g):[];
 const note=[d.ru,desc(d)].filter(Boolean).join(' · ');
 show('<div class="detailHead"><span>'+[names[d.g],d.part].filter(Boolean).join(' · ')+'</span>'+closeBtn+'</div><div class="inside"><div class="pin">'+(pic?photo(d,true):'')+
 '<div class="text"><h2 id="modalName">'+d.name+'</h2>'+
 '<div class="facts">'+measure(d)+(d.noDiscount?' · Без скидок':'')+'</div>'+
 (note?'<p>'+note+'</p>':'')+
 (options.length>1?'<div class="variants">'+options.map(x=>button('open',x.id,x.mass+' · '+cost(x),x.id===i?'on':'')).join('')+'</div>':'')+
 '</div></div>'+(animated?'<div class="travel"></div>':'')+'</div>'+
 '<footer>'+quantity(i,count)+button('commit',i,'В мой выбор · '+cost(d),'primary')+'</footer>', 'detail'+(pic?' withPic':''));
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
 el.setAttribute('aria-label','Состав блюда. Проведите вверх или вниз либо используйте стрелки на клавиатуре.');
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
   $('dialog .primary').textContent='В мой выбор · '+cost(menu[selected],count)
  }else{
   change(i,n);if(dialog.open)basket()
  }
 }
});
input.oninput=()=>{render();scrollTo(0,$('header').offsetHeight)};
input.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();reset(tab)}if(e.key==='Enter')input.blur()};
render();

})();
