"use strict";
// Back office for Isekai Dev. Runs inside index.html?admin, so it reads the game's own data and art.
// Rules for every editable value live in configFields in index.html, shared with the game.
(()=>{
const uploadPage='https://github.com/niiqgamer/Isekai-Dev/upload/main';
const eye=[.56,.428],lobbySize=[288,768];
const sections={
 overview:'ภาพรวม',units:'Units Index',items:'Items',bosses:'Bosses',stages:'Stages',summons:'Summon',tiers:'ดาวและพลัง',rules:'เศรษฐกิจ',player:'ผู้เล่น',publish:'เผยแพร่'
};
const labels={
 name:['ชื่อ'],element:['ธาตุ'],hp:['HP พื้นฐาน'],atk:['ATK พื้นฐาน'],bb:['เกจคอมโบตอนเริ่ม (%)'],skill:['ท่า C1'],second:['ท่า C2'],ultimate:['ท่า UC'],
 c1Passive:['C1 เป็น Passive','ปุ่ม C1 ในสนามเป็นสีเทาและกดไม่ได้'],c2Passive:['C2 เป็น Passive','ปุ่ม C2 ในสนามเป็นสีเทาและกดไม่ได้'],ucPassive:['UC เป็น Passive','ปุ่ม UC ในสนามเป็นสีเทาและกดไม่ได้'],
 summon:['เปิดให้ได้รับ','ใช้กับตู้สุ่ม รางวัลบอส และ Fuse คนที่มีอยู่แล้วยังใช้ได้ตามเดิม'],
 amount:['จำนวนต่อด่าน','ใส่ 0 เพื่อซ่อนไอเทมจากสนามรบ'],power:['ความแรง (%)'],effect:['ผลของไอเทม'],hue:['สีไอคอน'],
 targets:['จำนวนเป้าหมาย'],rates:['อัตราออก'],pool:['มอนสเตอร์ในพื้นที่'],cost:['Gold ที่ใช้เพิ่มดาว'],
 maxEnergy:['Energy สูงสุดที่ Lv.1'],energyPerLevel:['Energy สูงสุดที่เพิ่มต่อเลเวลผู้เล่น'],energyMinutes:['ฟื้น 1 Energy ทุกกี่นาที'],orbsPerKill:['Exp Orbs ต่อศัตรู'],expPerKill:['EXP ต่อศัตรู'],goldPerKill:['Gold ต่อศัตรู'],
 winTokens:['Token ต่อชัยชนะ'],summonPrice:['Token ต่อการสุ่ม'],hirePrice:['ค่าจ้างผู้ช่วย (Gold)'],dailyGold:['Gold ต่อหีบ','หีบได้ 0.5, 1 หรือ 2 เท่าของค่านี้'],dailyOrbs:['Exp Orbs ต่อหีบ','หีบได้ 0.5, 1 หรือ 2 เท่าของค่านี้'],dailyTokens:['Token สูงสุดต่อหีบ','หีบ Token สุ่มตั้งแต่ 1 ถึงค่านี้ ทุกครั้งที่ 10 เป็น Token ทุกหีบ'],
 dungeonEnergy1:['Energy ระดับง่าย'],dungeonEnergy2:['Energy ระดับปกติ'],dungeonEnergy3:['Energy ระดับยาก'],dungeonEnergy4:['Energy ระดับโหด'],
 dungeonExtra:['วัตถุดิบระดับรองต่อรอบ','ดาวต่ำกว่ารางวัลหลักหนึ่งขั้น ใส่ 0 เพื่อไม่แจก'],
 expMan1:['EXP Man 1★ (EXP)'],expMan2:['EXP Man 2★ (EXP)'],expMan3:['EXP Man 3★ (EXP)'],expMan4:['EXP Man 4★ (EXP)'],
 surpriseX15:['โอกาส Surprise ×1.5 (%)'],surpriseX2:['โอกาส Surprise ×2 (%)'],
 art:['รูปภาพ'],image:['รูปไอคอน']
};
const esc=v=>String(v).replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt(0)+';');
const canonical=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(key=>[key,x[key]])):x);
const same=(a,b)=>canonical(a)===canonical(b);
const makeId=()=>'x'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
const live=publishedConfig;
let config=structuredClone(readDraft()||live);
if(same(config,live))localStorage.removeItem(draftKey);

document.title='หลังบ้าน · Isekai Dev';
const office=document.createElement('div');office.id='office';
office.innerHTML='<div class="officeTop"><div class="officeBar"><strong>หลังบ้าน</strong><span class="state" id="officeState"></span><a class="btn" href="index.html" target="_blank" rel="noopener">เปิดเกม</a></div>'+
 '<nav id="officeNav" aria-label="เมนูหลังบ้าน">'+Object.entries(sections).map(([key,name])=>`<a href="#${key}">${name}</a>`).join('')+'</nav></div><main id="officeMain"></main><div id="officeToast" role="status"></div>';
document.body.append(office);
const main=$('#officeMain');
let toastTimer;
function toast(text,bad=false){
 const node=$('#officeToast');node.textContent=text;node.className=bad?'bad':'';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.textContent='',bad?6000:2200)
}

// ---- Draft ----
const builtIn=(section,id)=>Object.hasOwn(configDefaults[section],id);
const entryOf=(section,id)=>({...configDefaults[section][id],...config[section]?.[id]});
const idsOf=(section,source=config)=>[...Object.keys(configDefaults[section]),...Object.keys(source[section]||{}).filter(id=>!builtIn(section,id))];
const exists=(section,id)=>builtIn(section,id)||!!config[section]?.[id];
const isMonster=id=>builtIn('units',id)?DATA.heroes[id].mob!=null:config.units?.[id]?.add==='monster';
function commit(next,message='บันทึกร่างแล้ว'){
 for(const key of Object.keys(next))if(!Object.keys(next[key]).length)delete next[key];
 try{
  if(same(next,live))localStorage.removeItem(draftKey);
  else localStorage.setItem(draftKey,JSON.stringify(next,function(key,value){
   if(key!=='art'||!value)return value;
   const id=Object.keys(next.units||{}).find(id=>next.units[id]===this);
   return id&&live.units?.[id]?.art&&same(value,live.units[id].art)?'published':value
  }))
 }catch{
  toast('บันทึกไม่ได้ พื้นที่ของเบราว์เซอร์เต็ม เผยแพร่ร่างนี้ก่อน หรือใช้รูปน้อยลง',true);return false
 }
 config=next;showState();toast(message);return true
}
function change(section,id,patch,message){
 const next=structuredClone(config),entry=(next[section]??={})[id]??={};
 for(const [key,value] of Object.entries(patch)){
  if(value===undefined||(builtIn(section,id)&&same(value,configDefaults[section][id][key])))delete entry[key];
  else entry[key]=value
 }
 if(!Object.keys(entry).length)delete next[section][id];
 return commit(next,message)
}
function removeEntry(section,id,message){
 const next=structuredClone(config);delete next[section]?.[id];return commit(next,message)
}
const nameOf=(section,id,source=config)=>section==='rules'?'เศรษฐกิจ':section==='tiers'?id+'★ '+tiers[id].name:source[section]?.[id]?.name??configDefaults[section][id]?.name??id;
function show(key,value){
 if(value===undefined)return 'ค่าเริ่มต้น';
 if(key==='art')return 'รูปใหม่';if(key==='image')return 'รูปใหม่';
 if(key==='element')return elements[value]?.[0]??value;
 if(key==='effect')return itemEffects[value]?.label??value;
 if(key==='summon')return value?'เปิด':'ปิด';
 if(key==='rates')return value.map(([n,v])=>n+'★ '+v+'%').join(' · ');
 if(key==='pool')return value.map(id=>nameOf('units',id)).join(', ');
 return typeof value==='number'?fmt(value):value
}
function changes(){
 const list=[];
 for(const section of Object.keys(configFields))for(const id of new Set([...Object.keys(config[section]||{}),...Object.keys(live[section]||{})])){
  const now=config[section]?.[id],was=live[section]?.[id],own=builtIn(section,id);
  if(same(now??{},was??{}))continue;
  const href=section==='rules'||section==='tiers'?'#'+section:'#'+section+'/'+id;
  if(!own&&!was)list.push({href,title:nameOf(section,id),section,text:'<ins>เพิ่มใหม่</ins>'});
  else if(!own&&!now)list.push({title:nameOf(section,id,live),section,text:'ลบออก'});
  else for(const key of new Set([...Object.keys(now||{}),...Object.keys(was||{})])){
   if(same(now?.[key],was?.[key]))continue;
   const base=configDefaults[section][id]?.[key];
   list.push({href,title:nameOf(section,id)+' · '+(labels[key]?.[0]??key),section,text:esc(show(key,was?.[key]??base))+' → <ins>'+esc(show(key,now?.[key]??base))+'</ins>'})
  }
 }
 return list
}
function showState(){
 const count=changes().length,node=$('#officeState');
 node.textContent=count?'ร่าง '+count+' รายการ · ยังไม่เผยแพร่':'ตรงกับที่เผยแพร่แล้ว';node.classList.toggle('dirty',count>0)
}

// ---- Fields ----
function hintFor(field){
 if(field.kind==='number')return 'กรอก'+(field.step===1?'จำนวนเต็ม':'ตัวเลข')+' '+fmt(field.min)+' ถึง '+fmt(field.max);
 if(field.kind==='text')return 'กรอก 1–'+field.max+' ตัวอักษร ห้ามใช้ < > & " `';
 return 'ค่านี้ใช้ไม่ได้'
}
function fieldHTML(section,key,value){
 const field=configFields[section][key],[label,note]=labels[key];
 if(field.kind==='flag')return `<div class="field" data-field="${key}"><span>${label}</span><label class="flag"><input type="checkbox" ${value?'checked':''}>เปิดใช้งาน</label><small data-note="${note}">${note}</small></div>`;
 const options=key==='element'?Object.entries(elements).map(([id,e])=>[id,e[0]]):key==='effect'?Object.entries(itemEffects).map(([id,e])=>[id,e.label]):null;
 const input=options?'<select>'+options.map(([id,name])=>`<option value="${id}" ${id===value?'selected':''}>${name}</option>`).join('')+'</select>':
  field.kind==='number'?`<input type="${key==='hue'?'range':'number'}" inputmode="decimal" min="${field.min}" max="${field.max}" step="${field.step===1?1:'any'}" value="${value??''}">`:
  `<input type="text" maxlength="${field.max}" value="${esc(value??'')}">`;
 return `<label class="field" data-field="${key}"><span>${label}</span>${input}<small data-note="${note||''}">${note||''}</small></label>`
}
function readField(section,node){
 const key=node.dataset.field,field=configFields[section][key],input=node.querySelector('input,select'),note=node.querySelector('small');
 const value=field.kind==='flag'?input.checked:field.kind==='number'?(input.value.trim()===''?NaN:Number(input.value)):input.value.trim();
 const ok=field.ok(value);
 input.setAttribute('aria-invalid',!ok);note.classList.toggle('error',!ok);note.textContent=ok?note.dataset.note:hintFor(field);
 return ok?{key,value}:null
}
// Existing entries save as soon as a field is valid.
function autosave(root,section,id,after=()=>{}){
 for(const node of root.querySelectorAll('[data-field]'))node.addEventListener('change',()=>{
  const result=readField(section,node);
  if(result&&change(section,id,{[result.key]:result.value}))after(result.key)
 })
}
function readAll(root,section){
 const results=[...root.querySelectorAll('[data-field]')].map(node=>readField(section,node));
 if(results.includes(null)){root.querySelector('[aria-invalid=true]').focus();toast('ยังมีช่องที่ต้องแก้',true);return null}
 return Object.fromEntries(results.map(({key,value})=>[key,value]))
}
// A destructive button asks once more before it acts.
function confirmButton(button,question,action){
 const label=button.textContent;let timer;
 button.onclick=()=>{
  if(button.dataset.armed){clearTimeout(timer);return action()}
  button.dataset.armed='1';button.textContent=question;
  timer=setTimeout(()=>{delete button.dataset.armed;button.textContent=label},4000)
 }
}
const head=(title,note,buttons='')=>`<div class="officeHead"><div><h1>${esc(title)}</h1>${note?`<p>${note}</p>`:''}</div><div class="actions">${buttons}</div></div>`;
const elementTag=key=>`<span class="elementName">${orb(key)}${elements[key][0]}</span>`;
const marks=(section,id)=>[!builtIn(section,id)&&'เพิ่มเอง',builtIn(section,id)&&config[section]?.[id]&&'แก้แล้ว'].filter(Boolean);
const rowHTML=(href,image,name,lines,mark=[],style='')=>`<li><a class="entry" href="${href}"><img class="full" alt="" loading="lazy" src="${image}" style="${style}"><span style="min-width:0"><b>${esc(name)}</b>${lines.map(line=>`<small>${line}</small>`).join('')}</span><span class="mark">${mark.join('<br>')}</span></a></li>`;

// ---- Pictures ----
const unitPicture=id=>config.units?.[id]?.add?(config.units[id].art.face||config.units[id].art.stand):unitArt(DATA.heroes[id],ART.faces);
const unitFull=id=>config.units?.[id]?.add?config.units[id].art.stand:unitArt(DATA.heroes[id]);
function unitLobby(id){
 const own=config.units?.[id]?.art?.lobby;
 if(own)return own;
 const h=DATA.heroes[id];
 return lobbyDefaults[id]??(h.mob==null?LOBBY_ART.heroes[portraitId(h)]:LOBBY_ART.mobs[h.mob])
}
const itemPicture=item=>item.image||HOME_ART.items;
const itemStyle=(id,item)=>{const hue=item.hue??({elixir:205,phoenix:46})[id]??0;return !item.image&&hue?`filter:hue-rotate(${hue}deg)`:''};
const canvasOf=(w,h)=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas};
// Browsers that cannot write WebP return PNG, which the game also accepts.
const encode=canvas=>canvas.toDataURL('image/webp',.87);
async function openPicture(file,trim=true){
 if(!/^image\/(png|webp|jpeg)$/.test(file.type))throw Error('ใช้ไฟล์ PNG, WebP หรือ JPG');
 const url=URL.createObjectURL(file),image=new Image();
 try{image.src=url;await image.decode()}catch{throw Error('เปิดรูปนี้ไม่ได้')}finally{URL.revokeObjectURL(url)}
 const k=Math.min(1,1536/Math.max(image.naturalWidth,image.naturalHeight));
 const full=canvasOf(Math.max(1,Math.round(image.naturalWidth*k)),Math.max(1,Math.round(image.naturalHeight*k))),c=full.getContext('2d',{willReadFrequently:true});
 c.drawImage(image,0,0,full.width,full.height);
 const data=c.getImageData(0,0,full.width,full.height).data;
 let left=full.width,top=full.height,right=-1,bottom=-1,clear=false;
 for(let y=0;y<full.height;y++)for(let x=0;x<full.width;x++){
  if(data[(y*full.width+x)*4+3]<16){clear=true;continue}
  if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y
 }
 if(right<0)throw Error('รูปนี้โปร่งใสทั้งภาพ');
 full.clear=clear;full.native=[image.naturalWidth,image.naturalHeight];
 if(!trim||!clear)return full;
 const cut=canvasOf(right-left+1,bottom-top+1);cut.getContext('2d').drawImage(full,-left,-top);
 cut.clear=true;cut.native=full.native;return cut
}
// Feet sit on the same baseline as the built-in sprites.
function spriteOf(source,flip,size=320){
 const canvas=canvasOf(size,size),c=canvas.getContext('2d'),k=Math.min(size*.94/source.width,size*.92/source.height);
 c.imageSmoothingQuality='high';if(flip){c.translate(size,0);c.scale(-1,1)}
 c.drawImage(source,(size-source.width*k)/2,size*.96-source.height*k,source.width*k,source.height*k);return encode(canvas)
}
// Upload form for a unit. mode "new" makes every picture, "lobby" only the Lobby card.
function pictureTool(host,{mode,monster,element}){
 const full=mode==='new';
 host.innerHTML='<div class="fields">'+
  (full?'<label class="field"><span>รูปเต็มตัว (จำเป็น)</span><input type="file" accept="image/png,image/webp,image/jpeg" data-file="stand"><small>PNG พื้นโปร่งใส แนะนำ 1024×1024 px หันซ้าย</small></label>':'')+
  (full&&!monster?'<label class="field"><span>ท่าโจมตี</span><input type="file" accept="image/png,image/webp,image/jpeg" data-file="attack"><small>ไม่ใส่ก็ได้ เกมจะใช้รูปเต็มตัวแทน</small></label>':'')+
  `<label class="field"><span>ภาพใบหน้า${full?'':' (จำเป็น)'}</span><input type="file" accept="image/png,image/webp,image/jpeg" data-file="face"><small>แนะนำ 1024×1024 px${full?' ไม่ใส่ก็ได้ เกมจะซูมจากรูปเต็มตัว':''}</small></label>`+
  '<div class="field"><span>ทิศของรูป</span><label class="flag"><input type="checkbox" data-flip>กลับด้านให้หันซ้าย</label><small>ติ๊กเมื่อรูปที่อัปโหลดหันขวา</small></div></div>'+
  '<div class="cropper" hidden><canvas width="288" height="768" aria-label="ภาพในช่อง Lobby ลากเพื่อจัดตำแหน่ง"></canvas><div class="fields">'+
  '<p>ลากภาพให้ตาข้างใกล้ตรงกับวงกลม แล้วปรับขนาดหัวให้ใกล้เคียงตัวอื่น</p><label class="field"><span>ซูม</span><input type="range" min="0.5" max="7" step="0.01" data-zoom></label>'+
  '<label class="field"><span>เลื่อนซ้าย ขวา</span><input type="range" min="-400" max="400" step="1" data-x></label><label class="field"><span>เลื่อนขึ้น ลง</span><input type="range" min="-700" max="700" step="1" data-y></label></div></div>';
 const files={},flip=host.querySelector('[data-flip]'),view=host.querySelector('canvas'),zoom=host.querySelector('[data-zoom]'),dx=host.querySelector('[data-x]'),dy=host.querySelector('[data-y]');
 const source=()=>files.face||files.stand;
 function place(){
  // Expected eye position: a framed close-up, or the head of a full-body sprite.
  zoom.value=files.face?1.05:monster?1.7:2.5;dx.value=dy.value=0;draw()
 }
 function paintHead(c,ratio=1,ox=0,oy=0){
  const pic=source(),[ex,ey]=files.face?[.45,.43]:monster?[.25,.42]:[.45,.33],k=lobbySize[1]*zoom.value/pic.height;
  c.save();c.scale(ratio,ratio);c.translate(eye[0]*lobbySize[0]+Number(dx.value)+ox,eye[1]*lobbySize[1]+Number(dy.value)+oy);
  c.imageSmoothingQuality='high';if(flip.checked)c.scale(-1,1);
  c.drawImage(pic,-(flip.checked?1-ex:ex)*pic.width*k,-ey*pic.height*k,pic.width*k,pic.height*k);c.restore()
 }
 function lobbyCanvas(){
  const canvas=canvasOf(...lobbySize),c=canvas.getContext('2d'),[,light,dark]=elements[element()];
  c.fillStyle=dark;c.fillRect(0,0,288,768);
  const g=c.createRadialGradient(161,329,0,161,329,460);g.addColorStop(0,light);g.addColorStop(1,dark);c.fillStyle=g;c.fillRect(0,0,288,768);
  c.fillStyle='#0005';c.fillRect(0,0,288,768);paintHead(c);return canvas
 }
 function draw(){
  host.querySelector('.cropper').hidden=!source();if(!source())return;
  const c=view.getContext('2d');c.drawImage(lobbyCanvas(),0,0);
  c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([9,7]);c.beginPath();c.arc(eye[0]*288,eye[1]*768,42,0,7);c.stroke();c.setLineDash([])
 }
 for(const input of host.querySelectorAll('[data-file]'))input.onchange=async()=>{
  const key=input.dataset.file,note=input.nextElementSibling;note.dataset.note??=note.textContent;note.classList.remove('error');note.textContent=note.dataset.note;
  delete files[key];
  if(input.files[0])try{
   const pic=await openPicture(input.files[0],key!=='face');files[key]=pic;
   const small=Math.min(...pic.native)<768;
   note.textContent=pic.native.join('×')+' px'+(key!=='face'&&!pic.clear?' · พื้นหลังไม่โปร่งใส จะเห็นเป็นกรอบสี่เหลี่ยมในสนามรบ':small?' · เล็กกว่า 768 px อาจเบลอ':' · ขนาดพอดี');
   note.classList.toggle('error',small||(key!=='face'&&!pic.clear))
  }catch(error){note.textContent=error.message;note.classList.add('error');input.value=''}
  if(key!=='attack')place()
 };
 flip.onchange=zoom.oninput=dx.oninput=dy.oninput=draw;
 let grab=null;
 view.onpointerdown=e=>{grab=[e.clientX,e.clientY,+dx.value,+dy.value];view.setPointerCapture(e.pointerId)};
 view.onpointermove=e=>{if(!grab)return;const k=288/view.clientWidth;dx.value=grab[2]+(e.clientX-grab[0])*k;dy.value=grab[3]+(e.clientY-grab[1])*k;draw()};
 view.onpointerup=view.onpointercancel=()=>{grab=null};
 return {redraw:draw,ready:()=>full?!!files.stand:!!files.face,read(){
  const art={lobby:encode(lobbyCanvas())};
  if(!full)return art;
  // Monster sprites are stored facing right, like the built-in ones.
  art.stand=spriteOf(files.stand,monster?!flip.checked:flip.checked);
  if(!monster){
   if(files.attack)art.attack=spriteOf(files.attack,flip.checked);
   const face=canvasOf(256,256);paintHead(face.getContext('2d'),256/760,380-eye[0]*288,350-eye[1]*768);art.face=encode(face)
  }
  return art
 }}
}

// ---- Units Index ----
const unitView={text:'',kind:'',element:'',sort:'index'};
function statsTable(unit,monster){
 const low=monster?(unit.startStars??1):3,high=monster?low+2:7,stars=[...new Set([low,Math.min(5,high),high])];
 const line=(n,level)=>{
  const power=entryOf('tiers',n).power*(1+.02*(level-1));
  return `<tr><td>${n}★ Lv.${level}</td><td>${fmt(Math.round(unit.hp*power))}</td><td>${fmt(Math.round(unit.atk*power))}</td><td>${fmt(Math.round(unit.hp/20*power))}</td></tr>`
 };
 return '<div class="wide"><table><thead><tr><th>ค่าจริงในเกม</th><th>HP</th><th>ATK</th><th>DEF</th></tr></thead><tbody>'+line(low,1)+stars.map(n=>line(n,tiers[n].level)).join('')+'</tbody></table></div>'
}
function unitsPage(){
 main.innerHTML=head('Units Index','แตะยูนิตเพื่อแก้ค่าและรูป','<a class="btn main" href="#units/new">เพิ่มฮีโร่</a><a class="btn" href="#units/new-monster">เพิ่มมอนสเตอร์</a>')+
  `<div class="filters"><input type="search" aria-label="ค้นหาชื่อหรือท่า" placeholder="ค้นหาชื่อหรือท่า" value="${esc(unitView.text)}" data-view="text">
  <select aria-label="ประเภท" data-view="kind"><option value="">ทุกประเภท</option><option value="hero">ฮีโร่</option><option value="monster">มอนสเตอร์</option><option value="added">เพิ่มเอง</option><option value="edited">แก้แล้ว</option><option value="closed">ปิดการได้รับ</option></select>
  <select aria-label="ธาตุ" data-view="element"><option value="">ทุกธาตุ</option>${Object.entries(elements).map(([id,e])=>`<option value="${id}">${e[0]}</option>`).join('')}</select>
  <select aria-label="เรียงตาม" data-view="sort"><option value="index">ลำดับในเกม</option><option value="name">ชื่อ</option><option value="hp">HP มากไปน้อย</option><option value="atk">ATK มากไปน้อย</option></select></div>
  <p id="found" aria-live="polite"></p><ul class="rows" id="unitRows"></ul>`;
 function fill(){
  const text=unitView.text.trim().toLowerCase(),kind=unitView.kind;
  const list=idsOf('units').map(id=>({id,...entryOf('units',id),monster:isMonster(id)})).filter(u=>
   (!text||[u.name,u.skill,u.second,u.ultimate].join(' ').toLowerCase().includes(text))&&(!unitView.element||u.element===unitView.element)&&
   (!kind||(kind==='hero'&&!u.monster)||(kind==='monster'&&u.monster)||(kind==='added'&&u.add)||(kind==='edited'&&!u.add&&config.units?.[u.id])||(kind==='closed'&&u.summon===false)));
  if(unitView.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'th'));
  if(['hp','atk'].includes(unitView.sort))list.sort((a,b)=>b[unitView.sort]-a[unitView.sort]);
  $('#found').textContent=list.length?'พบ '+list.length+' ยูนิต':'ไม่พบยูนิตที่ตรงกับตัวกรอง';
  $('#unitRows').innerHTML=list.map(u=>rowHTML('#units/'+u.id,unitPicture(u.id),u.name,[elementTag(u.element)+(u.monster?' · มอนสเตอร์':''),'HP '+fmt(u.hp)+' · ATK '+fmt(u.atk)],[...marks('units',u.id),u.summon===false&&'ปิดการได้รับ'].filter(Boolean))).join('')
 }
 for(const node of main.querySelectorAll('[data-view]')){node.value=unitView[node.dataset.view];node.oninput=()=>{unitView[node.dataset.view]=node.value;fill()}}
 fill()
}
const unitKeys=monster=>Object.keys(configFields.units).filter(key=>!monster||key!=='summon');
function unitEditor(id){
 const unit=entryOf('units',id),monster=isMonster(id),own=builtIn('units',id);
 main.innerHTML=head(unit.name,(monster?'มอนสเตอร์':'ฮีโร่')+(own?'':' · เพิ่มเอง')+' · รหัส '+id,'<a class="btn" href="#units">‹ Units Index</a>')+
  `<div class="unitSheet"><div class="shots"><figure><img alt="รูปเต็มตัว" src="${unitFull(id)}">เต็มตัว</figure><figure><img alt="รูปใน Lobby" src="${unitLobby(id)}">Lobby</figure></div>
  <div class="sheet"><div class="fields">${unitKeys(monster).map(key=>fieldHTML('units',key,unit[key])).join('')}</div><div id="stats">${statsTable(unit,monster)}</div></div></div>
  <section class="sheet"><h2>${own?'เปลี่ยนภาพใน Lobby':'เปลี่ยนรูป'}</h2><div id="picture"></div><div class="actions"><button class="btn main" id="savePicture">ใช้รูปนี้</button></div></section>
  <div class="actions">${own?(config.units?.[id]?'<button class="btn risk" id="reset">คืนค่าเริ่มต้นทั้งหมด</button>':''):'<button class="btn risk" id="remove">ลบยูนิต</button>'}</div>`;
 autosave(main.querySelector('.unitSheet'),'units',id,key=>{
  $('#stats').innerHTML=statsTable(entryOf('units',id),monster);
  if(key==='name')main.querySelector('h1').textContent=entryOf('units',id).name;
  if(key==='element')tool.redraw()
 });
 const tool=pictureTool($('#picture'),{mode:own?'lobby':'new',monster,element:()=>entryOf('units',id).element});
 $('#savePicture').onclick=()=>{
  if(!tool.ready())return toast(own?'เลือกภาพใบหน้าก่อน':'เลือกรูปเต็มตัวก่อน',true);
  if(change('units',id,{art:tool.read()},'บันทึกรูปแล้ว'))unitEditor(id)
 };
 if($('#reset'))confirmButton($('#reset'),'แตะอีกครั้งเพื่อคืนค่า',()=>{if(removeEntry('units',id,'คืนค่าเริ่มต้นแล้ว'))unitEditor(id)});
 if($('#remove'))confirmButton($('#remove'),'แตะอีกครั้งเพื่อลบ',()=>{if(removeUnit(id))location.hash='#units'})
}
function removeUnit(id){
 const next=structuredClone(config);delete next.units[id];
 // Areas cannot point at a monster that no longer exists.
 for(const [stage,entry] of Object.entries(next.stages||{}))if(entry.pool){
  entry.pool=entry.pool.filter(unit=>unit!==id);
  if(!entry.pool.length||same(entry.pool,configDefaults.stages[stage].pool))delete entry.pool;
  if(!Object.keys(entry).length)delete next.stages[stage]
 }
 return commit(next,'ลบยูนิตแล้ว')
}
function unitForm(monster){
 const start={element:monster?'earth':'fire',hp:monster?3000:3500,atk:monster?300:380,bb:monster?30:60,summon:true};
 main.innerHTML=head(monster?'เพิ่มมอนสเตอร์':'เพิ่มฮีโร่',monster?'หลังเพิ่มแล้ว เลือกให้ปรากฏในพื้นที่ได้จากเมนู Stages':'ใช้จังหวะโจมตีและเอฟเฟกต์ของธาตุที่เลือก','<a class="btn" href="#units">‹ Units Index</a>')+
  `<section class="sheet" id="newFields"><div class="fields">${unitKeys(monster).map(key=>fieldHTML('units',key,start[key])).join('')}
  ${monster?'<label class="field"><span>ดาวเริ่มต้น</span><select id="startStars"><option value="1">1★ สูงสุด 3★</option><option value="2">2★ สูงสุด 4★</option></select><small></small></label>':''}</div></section>
  <section class="sheet"><h2>รูปภาพ</h2><div id="picture"></div></section><div class="actions"><button class="btn main" id="create">${monster?'เพิ่มมอนสเตอร์':'เพิ่มฮีโร่'}</button></div>`;
 const element=main.querySelector('[data-field=element] select'),tool=pictureTool($('#picture'),{mode:'new',monster,element:()=>element.value});
 element.addEventListener('change',tool.redraw);
 $('#create').onclick=()=>{
  const values=readAll($('#newFields'),'units');if(!values)return;
  if(!tool.ready())return toast('เลือกรูปเต็มตัวก่อน',true);
  const id=makeId(),unit={add:monster?'monster':'hero',...values,...(monster?{startStars:Number($('#startStars').value)}:{}),art:tool.read()};
  if(change('units',id,unit,'เพิ่ม '+values.name+' แล้ว'))location.hash='#units/'+id
 }
}

// ---- Items ----
function itemsPage(){
 main.innerHTML=head('Items','ไอเทมที่ผู้เล่นได้รับทุกครั้งที่เริ่มด่าน','<a class="btn main" href="#items/new">เพิ่มไอเทม</a>')+
  '<ul class="rows">'+idsOf('items').map(id=>{const item=entryOf('items',id);
   return rowHTML('#items/'+id,itemPicture(item),item.name,[itemEffects[item.effect].detail(item.power),'ด่านละ '+item.amount+' ชิ้น'],[...marks('items',id),!item.amount&&'ซ่อนอยู่'].filter(Boolean),itemStyle(id,item))}).join('')+'</ul>'
}
function itemEditor(id){
 const adding=id==='new',own=!adding&&builtIn('items',id);
 const item=adding?{amount:1,power:50,effect:'healAll',hue:120}:entryOf('items',id);
 const keys=own?['name','amount','power']:['name','amount','effect','power','hue'];
 main.innerHTML=head(adding?'เพิ่มไอเทม':item.name,own?itemEffects[item.effect].label:'เลือกผลและความแรงได้เอง','<a class="btn" href="#items">‹ Items</a>')+
  `<section class="sheet"><div class="shots"><img id="itemShot" alt="ไอคอน" style="height:96px" src="${itemPicture(item)}"></div><p id="itemNote"></p><div class="fields">${keys.map(key=>fieldHTML('items',key,item[key])).join('')}
  ${own?'':'<label class="field"><span>รูปไอคอน</span><input type="file" id="itemImage" accept="image/png,image/webp,image/jpeg"><small>ไม่ใส่ก็ได้ แนะนำ 256×256 px พื้นโปร่งใส</small></label>'}</div></section>
  <div class="actions">${adding?'<button class="btn main" id="create">เพิ่มไอเทม</button>':own?(config.items?.[id]?'<button class="btn risk" id="reset">คืนค่าเริ่มต้น</button>':''):(item.image?'<button class="btn" id="noImage">เอารูปออก</button>':'')+'<button class="btn risk" id="remove">ลบไอเทม</button>'}</div>`;
 let image=item.image;
 const current=()=>Object.fromEntries([...main.querySelectorAll('[data-field]')].map(node=>[node.dataset.field,node.querySelector('input,select').value]));
 function preview(){
  const now=current(),effect=itemEffects[now.effect??item.effect],shot=$('#itemShot');
  $('#itemNote').textContent=effect.detail(Number(now.power)||0)+(Number(now.power)>100&&!effect.sound.startsWith('elixir')?' · เกิน 100% ไม่มีผลเพิ่มเมื่อ HP เต็ม':'');
  shot.src=image||HOME_ART.items;shot.style.filter=image?'':`hue-rotate(${now.hue??({elixir:205,phoenix:46})[id]??0}deg)`
 }
 main.querySelector('.sheet').addEventListener('input',preview);preview();
 if(!adding)autosave(main,'items',id,key=>{if(key==='name')main.querySelector('h1').textContent=entryOf('items',id).name});
 if($('#itemImage'))$('#itemImage').onchange=async e=>{
  if(!e.target.files[0])return;
  try{image=spriteOf(await openPicture(e.target.files[0]),false,128)}catch(error){return toast(error.message,true)}
  preview();if(!adding&&change('items',id,{image},'บันทึกรูปแล้ว'))itemEditor(id)
 };
 if(adding)$('#create').onclick=()=>{
  const values=readAll(main.querySelector('.sheet'),'items');if(!values)return;
  if(change('items',makeId(),{add:true,...values,...(image?{image}:{})},'เพิ่ม '+values.name+' แล้ว'))location.hash='#items'
 };
 if($('#noImage'))$('#noImage').onclick=()=>{if(change('items',id,{image:undefined}))itemEditor(id)};
 if($('#reset'))confirmButton($('#reset'),'แตะอีกครั้งเพื่อคืนค่า',()=>{if(removeEntry('items',id,'คืนค่าเริ่มต้นแล้ว'))itemEditor(id)});
 if($('#remove'))confirmButton($('#remove'),'แตะอีกครั้งเพื่อลบ',()=>{if(removeEntry('items',id,'ลบไอเทมแล้ว'))location.hash='#items'})
}

// ---- Bosses, areas, banners ----
function resetButton(section,id,redraw){
 if($('#reset'))confirmButton($('#reset'),'แตะอีกครั้งเพื่อคืนค่า',()=>{if(removeEntry(section,id,'คืนค่าเริ่มต้นแล้ว'))redraw()})
}
const resetHTML=(section,id)=>config[section]?.[id]?'<button class="btn risk" id="reset">คืนค่าเริ่มต้น</button>':'';
function bossesPage(){
 main.innerHTML=head('Bosses','บอสประจำพื้นที่')+'<ul class="rows">'+idsOf('bosses').map(id=>{const b=entryOf('bosses',id);
  return rowHTML('#bosses/'+id,enemyPortraits[DATA.bosses[id].art],b.name,[elementTag(b.element)+' · '+esc(b.skill),'HP '+fmt(b.hp)+' · ATK '+fmt(b.atk)],marks('bosses',id))}).join('')+'</ul>'
}
function bossEditor(id){
 const b=entryOf('bosses',id),area=stages.findIndex(s=>s.guardian===Number(id));
 main.innerHTML=head(b.name,'บอสของ '+esc(nameOf('stages',String(area))),'<a class="btn" href="#bosses">‹ Bosses</a>')+
  `<section class="sheet"><div class="shots"><img alt="" src="${enemyPortraits[DATA.bosses[id].art]}"></div><p>ผลของท่า: ${DATA.bosses[id].effect}</p><div class="fields">${Object.keys(configFields.bosses).map(key=>fieldHTML('bosses',key,b[key])).join('')}</div></section><div class="actions">${resetHTML('bosses',id)}</div>`;
 autosave(main,'bosses',id);resetButton('bosses',id,()=>bossEditor(id))
}
function stagesPage(){
 main.innerHTML=head('Stages','ชื่อพื้นที่และมอนสเตอร์ที่สุ่มเจอ')+'<ul class="rows">'+idsOf('stages').map(id=>{const s=entryOf('stages',id);
  return rowHTML('#stages/'+id,MAP_ART.scenes[id],s.name,[stages[id].count+' ด่าน · บอส '+esc(nameOf('bosses',String(stages[id].guardian))),s.pool.filter(unit=>exists('units',unit)).map(unit=>esc(nameOf('units',unit))).join(', ')],marks('stages',id),'object-fit:cover')}).join('')+'</ul>'
}
function stageEditor(id){
 const s=entryOf('stages',id),all=idsOf('units').filter(isMonster);
 main.innerHTML=head(s.name,'พื้นที่ '+(Number(id)+1)+' · '+stages[id].count+' ด่าน','<a class="btn" href="#stages">‹ Stages</a>')+
  `<section class="sheet"><div class="fields">${fieldHTML('stages','name',s.name)}</div></section><section class="sheet"><h2>มอนสเตอร์ในพื้นที่</h2>${id==='0'?'<p>ด่าน 1-1 เป็นด่านสอนเล่น ใช้มอนสเตอร์ชุดเดิมเสมอ</p>':''}
  <div class="pool">${all.map(unit=>`<label><input type="checkbox" value="${unit}" ${s.pool.includes(unit)?'checked':''}><img alt="" loading="lazy" src="${unitFull(unit)}">${esc(nameOf('units',unit))}</label>`).join('')}</div></section><div class="actions">${resetHTML('stages',id)}</div>`;
 autosave(main,'stages',id);resetButton('stages',id,()=>stageEditor(id));
 main.querySelector('.pool').onchange=e=>{
  const picked=[...main.querySelectorAll('.pool :checked')].map(box=>box.value);
  if(!picked.length){e.target.checked=true;return toast('ต้องมีมอนสเตอร์อย่างน้อย 1 ตัว',true)}
  // Keep the original order when the same set is picked again.
  const base=configDefaults.stages[id].pool;
  if(!change('stages',id,{pool:same([...picked].sort(),[...base].sort())?base:picked}))stageEditor(id)
 }
}
function summonsPage(){
 main.innerHTML=head('Summon','ตู้สุ่มและอัตราออกของดาว','<a class="btn main" href="#summons/new">เพิ่มตู้</a>')+
  '<ul class="rows">'+idsOf('summons').map(id=>{const s=entryOf('summons',id);return rowHTML('#summons/'+id,HOME_ART.gate,s.name,[show('rates',s.rates)],marks('summons',id))}).join('')+'</ul>'
}
function summonEditor(id){
 const adding=id==='new',s=adding?{rates:[[3,60],[4,30],[5,10]]}:entryOf('summons',id),chance=Object.fromEntries(s.rates);
 main.innerHTML=head(adding?'เพิ่มตู้':s.name,'ฮีโร่ทุกตัวที่เปิดให้ได้รับมีโอกาสเท่ากัน','<a class="btn" href="#summons">‹ Summon</a>')+
  `<section class="sheet"><div class="fields">${fieldHTML('summons','name',s.name)}</div><h2>อัตราออก (%)</h2><div class="fields" id="rates">${[3,4,5,6,7].map(n=>`<label class="field"><span>${n}★ ${tiers[n].name}</span><input type="number" inputmode="numeric" min="0" max="100" step="1" value="${chance[n]??0}" data-stars="${n}"></label>`).join('')}</div>
  <p id="total" aria-live="polite"></p><div class="actions"><button class="btn main" id="save">${adding?'เพิ่มตู้':'บันทึกตู้'}</button>${adding?'':builtIn('summons',id)?resetHTML('summons',id):'<button class="btn risk" id="remove">ลบตู้</button>'}</div></section>`;
 const read=()=>[...main.querySelectorAll('[data-stars]')].map(input=>[Number(input.dataset.stars),input.value.trim()===''?0:Number(input.value)]).filter(([,v])=>v!==0);
 const total=()=>{const sum=read().reduce((n,r)=>n+r[1],0),ok=configFields.summons.rates.ok(read());$('#total').textContent='รวม '+sum+'%'+(ok?'':' · ต้องเป็นจำนวนเต็มและรวมได้ 100%');$('#save').disabled=!ok};
 $('#rates').oninput=total;total();
 $('#save').onclick=()=>{
  const values=readAll(main.querySelector('.sheet'),'summons');if(!values)return;
  const key=adding?makeId():id;
  if(change('summons',key,{...(adding?{add:true}:{}),...values,rates:read()},'บันทึกตู้แล้ว'))location.hash='#summons'
 };
 resetButton('summons',id,()=>summonEditor(id));
 if($('#remove'))confirmButton($('#remove'),'แตะอีกครั้งเพื่อลบ',()=>{if(removeEntry('summons',id,'ลบตู้แล้ว'))location.hash='#summons'})
}

// ---- Stars and economy ----
function tiersPage(){
 main.innerHTML=head('ดาวและพลัง','พลังคูณกับ HP, ATK และ DEF พื้นฐานของทุกยูนิต')+'<section class="sheet"><div class="wide"><table><thead><tr><th>ดาว</th><th>พลัง (เท่า)</th><th>Gold เพิ่มดาว</th></tr></thead><tbody>'+
  idsOf('tiers').map(id=>{const t=entryOf('tiers',id),cell=(key,step)=>`<td><input type="number" inputmode="decimal" step="any" aria-label="${labels[key][0]} ${id}★" value="${t[key]}" data-tier="${id}" data-key="${key}"></td>`;
   return `<tr><td>${id}★ ${tiers[id].name}<br><small>สูงสุด Lv.${tiers[id].level}</small></td>${cell('power')}${id==='7'?'<td>—</td>':cell('cost')}</tr>`}).join('')+'</tbody></table></div></section>';
 for(const input of main.querySelectorAll('[data-tier]'))input.onchange=()=>{
  const {tier,key}=input.dataset,field=configFields.tiers[key],value=input.value.trim()===''?NaN:Number(input.value),ok=field.ok(value);
  input.setAttribute('aria-invalid',!ok);
  if(ok)change('tiers',tier,{[key]:value});else toast(hintFor(field),true)
 }
}
function rulesPage(){
 const value=entryOf('rules','game'),groups=[['Energy',['maxEnergy','energyPerLevel','energyMinutes']],['รางวัลจากการต่อสู้',['goldPerKill','expPerKill','orbsPerKill','winTokens']],['Daily Chest',['dailyGold','dailyOrbs','dailyTokens']],['Daily Dungeons',['dungeonEnergy1','dungeonEnergy2','dungeonEnergy3','dungeonEnergy4','dungeonExtra']],['Level Up',['expMan1','expMan2','expMan3','expMan4','surpriseX15','surpriseX2']],['ราคา',['summonPrice','hirePrice']]];
 main.innerHTML=head('เศรษฐกิจ','รางวัลและราคาที่ใช้ทั้งเกม')+groups.map(([title,keys])=>`<section class="sheet"><h2>${title}</h2><div class="fields">${keys.map(key=>fieldHTML('rules',key,value[key])).join('')}</div></section>`).join('')+`<div class="actions">${resetHTML('rules','game')}</div>`;
 autosave(main,'rules','game');resetButton('rules','game',rulesPage)
}

// ---- This browser's player ----
function playerPage(){
 if(!returningPlayer){main.innerHTML=head('ผู้เล่น','ยังไม่มีเซฟในเบราว์เซอร์นี้ เปิดเกมแล้วสร้างผู้เล่นก่อน');return}
 // Another tab may have played since this page opened.
 try{Object.assign(profile,JSON.parse(localStorage.getItem(saveKey)))}catch{}
 const wallet=[['gold','Gold'],['gems','Token'],['expOrbs','Exp Orbs'],['completed','ด่านที่ผ่านแล้ว (สูงสุด '+totalStages+')']];
 main.innerHTML=head(profile.playerName||'Isekai Dev','เซฟในเบราว์เซอร์นี้เท่านั้น ปิดแท็บเกมก่อนแก้ แล้วเปิดเกมใหม่เพื่อดูผล')+
  `<section class="sheet"><h2>ยอดคงเหลือและความคืบหน้า</h2><div class="fields">${wallet.map(([key,name])=>`<label class="field"><span>${name}</span><input type="number" inputmode="numeric" min="0" step="1" value="${profile[key]}" data-save="${key}"></label>`).join('')}</div>
  <div class="actions"><button class="btn main" id="saveWallet">บันทึกเซฟ</button><button class="btn" id="fillEnergy">เติม Energy เต็ม</button></div></section>
  <section class="sheet"><h2>แจกยูนิต</h2><div class="fields"><label class="field"><span>ยูนิต</span><select id="giveUnit">${idsOf('units').map(id=>`<option value="${id}">${esc(nameOf('units',id))}</option>`).join('')}</select></label>
  <label class="field"><span>ดาว</span><select id="giveStars"></select></label><label class="field"><span>Genetic</span><select id="giveType">${Object.keys(types).map(t=>`<option>${t}</option>`).join('')}</select></label></div><div class="actions"><button class="btn main" id="give">เพิ่มเข้าคลัง</button></div></section>`;
 const store=(values,message)=>{const ok=storeChanges(values);toast(ok?message:'บันทึกเซฟไม่ได้ ตรวจพื้นที่ของเบราว์เซอร์',!ok)};
 $('#saveWallet').onclick=()=>{
  const values={};
  for(const input of main.querySelectorAll('[data-save]')){
   const v=input.value.trim()===''?NaN:Number(input.value),ok=whole(0,input.dataset.save==='completed'?totalStages:Number.MAX_SAFE_INTEGER).ok(v);
   input.setAttribute('aria-invalid',!ok);if(!ok){input.focus();return toast('กรอกจำนวนเต็มตั้งแต่ 0 ในช่วงที่กำหนด',true)}
   values[input.dataset.save]=v
  }
  store(values,'บันทึกเซฟแล้ว')
 };
 $('#fillEnergy').onclick=()=>store({energyFullAt:0},'เติม Energy แล้ว');
 const stars=()=>{const id=$('#giveUnit').value,low=isMonster(id)?(config.units?.[id]?.startStars??DATA.heroes[id]?.startStars??1):3,high=isMonster(id)?low+2:7;
  $('#giveStars').innerHTML=Array.from({length:high-low+1},(_,i)=>`<option value="${low+i}">${low+i}★</option>`).join('')};
 $('#giveUnit').onchange=stars;stars();
 $('#give').onclick=()=>{
  const hero=$('#giveUnit').value;
  store({collection:[...profile.collection,{hero,type:$('#giveType').value,level:1,stars:Number($('#giveStars').value)}]},'เพิ่ม '+nameOf('units',hero)+' เข้าคลังแล้ว')
 }
}

// ---- Overview and publishing ----
const changesHTML=list=>'<ul class="changes">'+list.map(c=>`<li><b>${sections[c.section]} · ${esc(c.title)}</b><span>${c.text}</span></li>`).join('')+'</ul>';
function overviewPage(){
 const units=idsOf('units').map(id=>({...entryOf('units',id),monster:isMonster(id)})),heroes=units.filter(u=>!u.monster);
 const average=(list,key)=>list.length?fmt(Math.round(list.reduce((n,u)=>n+u[key],0)/list.length)):'—',pending=changes();
 const tiles=[['units',unitArt(DATA.heroes.kael,ART.faces),heroes.length+' ฮีโร่ · '+(units.length-heroes.length)+' มอนสเตอร์'],['items',HOME_ART.items,idsOf('items').length+' ชนิด'],['bosses',HOME_ART.bosses,idsOf('bosses').length+' ตัว'],
  ['stages',MAP_ART.scenes[0],stages.length+' พื้นที่ · '+totalStages+' ด่าน'],['summons',HOME_ART.gate,idsOf('summons').length+' ตู้'],['rules',HOME_ART.chest,'Energy รางวัล และราคา']];
 main.innerHTML=head('ภาพรวม',pending.length?'มีร่าง '+pending.length+' รายการที่ผู้เล่นคนอื่นยังไม่เห็น':'ข้อมูลตรงกับที่เผยแพร่แล้ว',pending.length?'<a class="btn main" href="#publish">ดูและเผยแพร่</a>':'')+
  '<ul class="rows">'+tiles.map(([key,image,text])=>rowHTML('#'+key,image,sections[key],[text])).join('')+'</ul>'+
  '<section class="sheet"><h2>สมดุลฮีโร่ตามธาตุ</h2><div class="wide"><table><thead><tr><th>ธาตุ</th><th>จำนวน</th><th>HP เฉลี่ย</th><th>ATK เฉลี่ย</th></tr></thead><tbody>'+
  Object.keys(elements).map(key=>{const list=heroes.filter(u=>u.element===key);return `<tr><td>${elementTag(key)}</td><td>${list.length}</td><td>${average(list,'hp')}</td><td>${average(list,'atk')}</td></tr>`}).join('')+'</tbody></table></div></section>'
}
function publishPage(){
 const list=changes();
 main.innerHTML=head('เผยแพร่',list.length?'ตอนนี้เห็นผลเฉพาะเบราว์เซอร์นี้':'ไม่มีร่างที่รอเผยแพร่')+
  (list.length?`<section class="sheet"><h2>สิ่งที่เปลี่ยน ${list.length} รายการ</h2>${changesHTML(list)}<div class="actions"><button class="btn risk" id="discard">ทิ้งร่างทั้งหมด</button></div></section>
  <section class="sheet"><h2>ส่งให้ผู้เล่นทุกคน</h2><ol><li>ดาวน์โหลด game-config.js</li><li>เปิดหน้าอัปโหลดของ GitHub เลือกไฟล์นี้ แล้วกด Commit changes</li><li>รอเว็บอัปเดตสักครู่ แล้วโหลดเกมใหม่</li></ol>
  <p>ชื่อไฟล์ต้องเป็น game-config.js พอดี ถ้าเครื่องเติมเลขต่อท้ายให้เปลี่ยนชื่อก่อน หากแก้งานในคอมพิวเตอร์ ให้วางทับไฟล์เดิมในโฟลเดอร์โปรเจกต์แล้ว Push</p>
  <div class="actions"><button class="btn main" id="download">ดาวน์โหลด game-config.js</button><a class="btn" href="${uploadPage}" target="_blank" rel="noopener">เปิดหน้าอัปโหลด GitHub</a></div></section>`:'<p>แก้ข้อมูลในเมนูอื่นก่อน แล้วกลับมาเผยแพร่ที่นี่</p>');
 if(!list.length)return;
 $('#download').onclick=()=>{
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob(['window.GAME_CONFIG = '+JSON.stringify(config,null,1)+';\n'],{type:'text/javascript'}));
  link.href=url;link.download='game-config.js';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('ดาวน์โหลดแล้ว')
 };
 confirmButton($('#discard'),'แตะอีกครั้งเพื่อทิ้งร่าง',()=>{if(commit(structuredClone(live),'ทิ้งร่างแล้ว'))publishPage()})
}

// ---- Routes ----
const pages={overview:overviewPage,units:unitsPage,items:itemsPage,bosses:bossesPage,stages:stagesPage,summons:summonsPage,tiers:tiersPage,rules:rulesPage,player:playerPage,publish:publishPage};
const editors={units:unitEditor,items:itemEditor,bosses:bossEditor,stages:stageEditor,summons:summonEditor};
function route(){
 let [page,id]=location.hash.slice(1).split('/');
 if(!Object.hasOwn(pages,page))page='overview';
 for(const link of document.querySelectorAll('#officeNav a')){
  if(link.hash==='#'+page){link.setAttribute('aria-current','page');link.scrollIntoView({block:'nearest',inline:'center'})}else link.removeAttribute('aria-current')
 }
 if(page==='units'&&id?.startsWith('new'))unitForm(id==='new-monster');
 else if(id&&editors[page]&&(exists(page,id)||(id==='new'&&(page==='items'||page==='summons'))))editors[page](id);
 else pages[page]();
 scrollTo(0,0)
}
addEventListener('hashchange',route);
addEventListener('storage',e=>{if(e.key===draftKey)location.reload()});
showState();route()
})();
