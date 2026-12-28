// Daily Dungeons. One entry costs Energy once and runs 3–6 battles in a row.
// Family keys follow the file names in materials/: 'awaken' is EXP Man and 'exp' is Miss.Awaken.
const crystalFamilies = ['fire','water','earth','thunder','dark','light'];
const dungeonList = [
 {name:'Gold Boy', families:['gold'], use:'วัตถุดิบ Gold', skill:'Coin Punch', scene:5},
 {name:'EXP Man', families:['awaken'], use:'วัตถุดิบเพิ่ม EXP', skill:'Power Flex', scene:3},
 {name:'Elements Crystals', families:crystalFamilies, use:'วัตถุดิบอัปดาว ครบ 6 ธาตุ', skill:'Crystal Shard', scene:2, floats:true},
 {name:'Miss.Stars', families:['stars'], use:'วัตถุดิบอัปดาว', skill:'Star Kick', scene:4},
 {name:'Miss.Awaken', families:['exp'], use:'วัตถุดิบ Awaken', skill:'Fairy Orb', scene:1, floats:true}
];
// Rank n drops an n-star material. Depth picks the matching strength on the story's 75-stage curve.
const dungeonRanks = [
 {name:'ง่าย', battles:3, depth:3},
 {name:'ปกติ', battles:4, depth:22},
 {name:'ยาก', battles:5, depth:40},
 {name:'โหด', battles:6, depth:62}
];
// The current dungeon run, or null while playing the story: {info, family, rank}.
let dungeon = null;

const materialUnit = (family,stars) => materialUnits.find(unit => unit.family === family && unit.stars === stars);
const dungeonCode = () => 'D'+dungeon.rank;
const dungeonTitle = () => materialUnit(dungeon.family,1).name+' · '+dungeonRanks[dungeon.rank-1].name;
// A lower Energy cap from the back office must not lock a rank for good.
const dungeonCost = rank => Math.min(rules.maxEnergy,rules['dungeonEnergy'+rank]);

function dungeonDrops(family,rank) {
 const drops = [{unit:materialUnit(family,rank), count:1}];
 if (rank > 1 && rules.dungeonExtra) drops.push({unit:materialUnit(family,rank-1), count:rules.dungeonExtra});
 return drops;
}

function dungeonWaves() {
 const {info,family,rank} = dungeon, {battles,depth} = dungeonRanks[rank-1];
 const foe = stars => {
  const unit = materialUnit(family,stars);
  return {name:unit.name, element:unit.element ?? 'neutral', skill:info.skill, picture:unit.art,
   floats:info.floats, facesRight:family === 'awaken' && stars >= 3, ...foePower(depth,1+stars*.03)};
 };
 return Array.from({length:battles},(_,i) => {
  if (i === battles-1) return [promoteCaptain(foe(rank))];
  return Array.from({length:pick([2,3])},() => foe(Math.max(1,rank-pick([0,1]))));
 });
}

// Enemy pictures load on the first visit, before any Energy is spent.
const dungeonPictures = {};
function loadDungeonPictures(waves) {
 return Promise.all([...new Set(waves.flat().map(foe => foe.picture))].map(async src => {
  if (dungeonPictures[src]) return;
  const picture = new Image();
  picture.src = src;
  await picture.decode();
  dungeonPictures[src] = picture;
 }));
}

function claimDungeon() {
 const drops = dungeonDrops(dungeon.family,dungeon.rank), owned = {...profile.materials};
 for (const {unit,count} of drops) owned[unit.id] = materialCount(unit)+count;
 profile.materials = owned;
 return drops;
}

const dropTiles = drops => '<div class="dropTiles">'+drops.map(({unit,count}) =>
 '<span><img alt="" src="'+unit.art+'"><b>'+unit.name+'</b><i>'+starText(unit.stars)+' ×'+count+'</i><small>มีอยู่ '+fmt(materialCount(unit))+'</small></span>').join('')+'</div>';

function dailyDungeons() {
 dungeon = null;
 openBox('DAILY DUNGEONS','<div class="dungeonList"></div>',[['กลับ',closeBox]]);
 for (const info of dungeonList) {
  const button = document.createElement('button');
  button.className = 'dungeonRow';
  button.style.setProperty('--region','url("'+MAP_ART.scenes[info.scene]+'")');
  button.innerHTML = '<img alt="" src="'+materialUnit(info.families[0],4).art+'"><span><b>'+info.name+'</b><small>'+info.use+'</small></span><em>›</em>';
  button.onclick = () => dungeonLevels(info);
  $('.dungeonList').append(button);
 }
 $('.dungeonList button').focus({preventScroll:true});
}

function dungeonLevels(info,family = info.families[0]) {
 dungeon = null;
 openBox(info.name.toUpperCase(),'<div class="dungeonElements" role="group" aria-label="เลือกธาตุ"></div>'+
  row('Energy',stageEnergy()+' / '+rules.maxEnergy)+'<div class="dungeonList"></div>',[['กลับ',dailyDungeons]]);
 if (info.families.length > 1) for (const key of info.families) {
  const {element} = materialUnit(key,1), button = document.createElement('button');
  button.innerHTML = orb(element)+elements[element][0];
  button.setAttribute('aria-pressed',key === family);
  button.onclick = () => dungeonLevels(info,key);
  $('.dungeonElements').append(button);
 }
 dungeonRanks.forEach(({name,battles},i) => {
  const rank = i+1, button = document.createElement('button');
  button.className = 'dungeonRow rank'+rank;
  button.innerHTML = '<span><b>'+name+'</b><small>'+battles+' ด่านย่อย · '+dungeonCost(rank)+' Energy</small></span>'+
   dungeonDrops(family,rank).map(({unit,count}) => '<i><img alt="'+unit.name+'" src="'+unit.art+'">'+unit.stars+'★ ×'+count+'</i>').join('')+'<em>›</em>';
  button.onclick = () => previewDungeon({info,family,rank});
  $('.dungeonList').append(button);
 });
 box.querySelector('[aria-pressed=true],.dungeonRow').focus({preventScroll:true});
}

function previewDungeon(run) {
 dungeon = run;
 const waves = dungeonWaves(), count = waves.flat().length, cost = dungeonCost(run.rank), ready = stageEnergy() >= cost;
 const back = () => dungeonLevels(run.info,run.family);
 async function enter() {
  const button = $('.startFight');
  button.disabled = true;
  button.textContent = 'กำลังโหลด…';
  try { await loadDungeonPictures(waves); }
  catch {
   if (button.isConnected) { button.disabled = false; button.textContent = 'โหลดภาพไม่สำเร็จ แตะเพื่อลองใหม่'; }
   return;
  }
  if (!button.isConnected || overlay.hidden) return;
  button.disabled = false;
  button.textContent = 'เริ่มต่อสู้';
  chooseHelper(helper => startBattle(waves,false,helper));
 }
 openBox(dungeonTitle(),'<div class="waveList">'+waveRows(waves,'ด่าน')+'</div>'+
  row('Energy',stageEnergy()+' / '+rules.maxEnergy+' · ใช้ '+cost+' ต่อรอบ')+
  row('รางวัลต่อสู้',count*rules.expPerKill+' EXP · '+fmt(count*rules.goldPerKill)+' Gold · '+fmt(count*rules.orbsPerKill)+' Exp Orbs')+
  '<h3>รางวัลการันตีเมื่อชนะ</h3>'+dropTiles(dungeonDrops(run.family,run.rank)),
  [[ready ? 'เริ่มต่อสู้' : 'Energy ไม่พอ',ready && enter,'startFight'],['กลับ',back]]);
}

function returnToDungeon() {
 const {info,family} = dungeon;
 goHome();
 selectPage(destinations.findIndex(([label]) => label === 'Daily'),true);
 dungeonLevels(info,family);
}
