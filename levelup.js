// Level Up. Up to five EXP Man materials and any number of Exp Orbs become EXP for one unit.
// EXP past the last full level stays on the unit as `exp`, using the same curve as the player level.
const fusePads = 5;
const expMen = [1,2,3,4].map(stars => materialUnit('awaken',stars));
const manExp = unit => rules['expMan'+unit.stars];
const shortNumber = new Intl.NumberFormat('en-US',{notation:'compact'});

// Copies standing in a saved team stay out of reach, or that team would no longer load.
function spareMaterials(unit) {
 let kept = 0;
 for (const preset of profile.presets) for (const id of preset?.team ?? []) {
  const slot = materialSlots.get(id);
  if (slot?.unit === unit) kept = Math.max(kept,slot.copy);
 }
 return Math.max(0,materialCount(unit)-kept);
}

const unitExp = h => levelStart(h.level)+(h.exp ?? 0);
function gainExp(h,gain) {
 const total = unitExp(h)+gain, cap = levelLimit(h), level = Math.min(cap,levelAt(total));
 return {level, exp:level === cap ? 0 : total-levelStart(level), lost:Math.max(0,total-levelStart(cap))};
}
function rollSurprise() {
 const roll = Math.random()*100;
 return roll < rules.surpriseX2 ? 2 : roll < rules.surpriseX2+rules.surpriseX15 ? 1.5 : 1;
}

const magicCircle = '<svg class="fuseCircle" viewBox="-200 -200 400 400" aria-hidden="true"><g fill="none" stroke="currentColor">'+
 '<circle r="194" stroke-width="3"/><circle r="184"/><circle r="150" stroke-width="2"/><circle r="92" stroke-width="2"/><circle r="84"/>'+
 '<circle r="167" stroke-width="17" stroke-dasharray="3 9 14 6 2 11 7 13" opacity=".55"/>'+
 '<path stroke-width="2" d="M0-150 130 75H-130ZM0 150 130-75H-130Z"/>'+
 [0,60,120,180,240,300].map(a => '<g transform="rotate('+a+') translate(0 -121)"><circle r="17" stroke-width="2"/><path d="M0-10 7 0 0 10-7 0Z"/></g>').join('')+'</g></svg>';
const pedestal = '<svg class="pedestal" viewBox="0 0 160 84" aria-hidden="true">'+
 '<path fill="#4a4f5e" d="M8 36v18c0 16 32 28 72 28s72-12 72-28V36Z"/><path fill="#fff" opacity=".13" d="M30 56c10 9 26 14 40 15v11c-16-1-32-5-42-11Z"/>'+
 '<path fill="none" stroke="#d9a950" stroke-width="4" d="M8 53c0 16 32 28 72 28s72-12 72-28"/>'+
 '<ellipse cx="80" cy="35" rx="76" ry="32" fill="#8d93a3" stroke="#e8bd68" stroke-width="4"/>'+
 '<ellipse cx="80" cy="34" rx="62" ry="25" fill="#666c7d" stroke="#3d4251" stroke-width="2"/>'+
 '<ellipse cx="80" cy="34" rx="52" ry="20" fill="none" stroke="#b9c0d2" stroke-width="5" stroke-dasharray="3 7 9 5" opacity=".6"/>'+
 '<ellipse class="padGlow" cx="80" cy="34" rx="42" ry="15"/></svg>';

function levelUpPage(id,back) {
 let h = unitStats(id), pads = Array(fusePads).fill(null), orbs = 0;
 metaPage('Level Up','<section id="fusion"><div class="fuseStage">'+magicCircle+
  '<div class="fuseOdds">Surprise<b>×1.5</b>'+rules.surpriseX15+'%<b>×2</b>'+rules.surpriseX2+'%</div>'+
  pads.map((_,i) => '<button class="fusePad" data-pad="'+i+'">'+pedestal+'<span></span></button>').join('')+
  '<div class="fuseUnit"><img class="'+(facesRight(h) ? 'face-right' : '')+'" alt="'+h.name+'" src="'+unitArt(h)+'"></div>'+
  '<strong class="fuseBanner" hidden></strong></div>'+
  '<div class="fuseStats"></div><div class="fuseTray">'+
  expMen.map((unit,i) => '<button data-man="'+i+'"><img alt="" src="'+unit.icon+'"><small></small><b>+'+shortNumber.format(manExp(unit))+'</b></button>').join('')+
  '<div class="fuseOrbs"><span>'+currencyIcon('expOrbs')+'<b></b></span><div><button aria-label="ลด Exp Orbs">−</button><button aria-label="เพิ่ม Exp Orbs ให้ถึงเลเวลถัดไป">＋</button><button>MAX</button></div></div></div>'+
  '<p id="fuseNote" role="status"></p>'+
  '<div class="fuseFoot"><div class="fuseExp"><span>EXP to Level Up</span><div class="fuseBar"><i></i><i></i></div><span>Remaining<b></b></span></div>'+
  '<button class="control primary" id="fuseGo">Fuse</button>'+
  '<div class="fuseSum"><div><span>Exp Orbs</span><b></b></div><div><span>EXP Gain</span><b></b></div></div></div></section>');
 $('#metaBack').textContent = '‹ กลับ';
 $('#metaBack').onclick = back;
 const page = $('#fusion'), find = selector => page.querySelector(selector);
 const [less,more,most] = page.querySelectorAll('.fuseOrbs button'), [fill,preview] = page.querySelectorAll('.fuseBar i');
 const [orbCost,expGain] = page.querySelectorAll('.fuseSum b'), padButtons = [...page.querySelectorAll('.fusePad')];

 const menExp = () => pads.reduce((sum,unit) => sum+(unit ? manExp(unit) : 0),0);
 const room = () => levelStart(levelLimit(h))-unitExp(h);
 const left = unit => spareMaterials(unit)-pads.filter(used => used === unit).length;
 const setOrbs = count => { orbs = Math.max(0,Math.min(count,profile.expOrbs,room()-menExp())); draw(); };

 function drawBar(level,exp) {
  const full = level >= levelLimit(h);
  scaleBar(fill,full ? 1 : exp/(level*100));
  find('.fuseExp b').textContent = full ? 'MAX' : fmt(level*100-exp);
 }
 function draw(note = '') {
  const gain = menExp()+orbs, result = gainExp(h,gain), next = unitStats(id,null,{...profile.collection[id],...result});
  const full = !room(), filled = gain >= room();
  const cell = (label,now,after) => '<div><i>'+label+'</i><b>'+now+'</b>'+(after !== now ? '<em>'+after+'</em>' : '')+'</div>';
  find('.fuseStats').innerHTML = '<h2>'+h.name+' '+starLine(h)+'</h2>'+cell('Lv.',h.level+'/'+levelLimit(h),next.level === h.level ? h.level+'/'+levelLimit(h) : next.level)+
   cell('HP',fmt(h.hp),fmt(next.hp))+cell('ATK',fmt(h.atk),fmt(next.atk))+cell('TYPE',h.type,h.type)+cell('DEF',fmt(h.def),fmt(next.def))+cell('REC',fmt(h.rec),fmt(next.rec));
  padButtons.forEach((button,i) => {
   const unit = pads[i], holder = button.lastElementChild;
   button.classList.toggle('filled',!!unit);
   button.disabled = !unit;
   button.setAttribute('aria-label',unit ? 'นำ '+unit.name+' '+unit.stars+' ดาว ออกจากแท่น '+(i+1) : 'แท่น '+(i+1)+' ว่าง');
   // Only redraw a pad that changed, so the others do not replay their entrance.
   if (holder.dataset.unit !== (unit?.id ?? '')) {
    holder.dataset.unit = unit?.id ?? '';
    holder.innerHTML = unit ? '<img class="'+(materialFacesRight(unit) ? 'face-right' : '')+'" alt="" src="'+unit.art+'">' : '';
   }
  });
  page.querySelectorAll('[data-man]').forEach((button,i) => {
   const unit = expMen[i], count = left(unit), kept = materialCount(unit)-spareMaterials(unit);
   button.disabled = !count || filled || !pads.includes(null);
   button.querySelector('small').textContent = '★'.repeat(unit.stars)+' ×'+fmt(count);
   button.setAttribute('aria-label',unit.name+' '+unit.stars+' ดาว +'+fmt(manExp(unit))+' EXP เหลือ '+fmt(count)+(kept ? ' อยู่ในทีม '+kept : ''));
  });
  find('.fuseOrbs b').textContent = fmt(profile.expOrbs-orbs);
  less.disabled = !orbs;
  more.disabled = most.disabled = filled || orbs >= profile.expOrbs;
  drawBar(h.level,h.exp ?? 0);
  scaleBar(preview,!gain ? 0 : result.level > h.level ? 1 : result.exp/(h.level*100));
  orbCost.textContent = fmt(orbs);
  expGain.textContent = fmt(gain);
  $('#fuseGo').disabled = !gain;
  const inTeam = expMen.reduce((sum,unit) => sum+materialCount(unit)-spareMaterials(unit),0);
  $('#fuseNote').className = result.lost ? 'warn' : '';
  $('#fuseNote').textContent = note || (full ? 'เลเวลสูงสุดของ '+h.stars+'★ แล้ว'+(h.stars < maxStars(h) ? ' · เพิ่มดาวเพื่อไปต่อ' : '') :
   result.lost ? 'ถึงเลเวลสูงสุด · EXP ส่วนเกิน '+fmt(result.lost)+' จะหายไป' :
   gain ? (menExp() ? 'แตะ EXP Man บนแท่นเพื่อนำออก' : 'กด Fuse เพื่อเปลี่ยน Exp Orbs เป็น EXP') :
   'เลือก EXP Man วางบนแท่น หรือเติม Exp Orbs'+(inTeam ? ' · EXP Man '+inTeam+' ตัวอยู่ในทีม' : ''));
 }

 page.querySelectorAll('[data-man]').forEach((button,i) => button.onclick = () => {
  pads[pads.indexOf(null)] = expMen[i];
  sfx('action',270,.56);
  setOrbs(orbs);
 });
 padButtons.forEach((button,i) => button.onclick = () => { pads[i] = null; sfx('action',270,.4); draw(); });
 // The steps stop on level boundaries, counting the EXP Men already on the pads.
 more.onclick = () => {
  const total = unitExp(h)+menExp()+orbs;
  setOrbs(orbs+levelStart(levelAt(total)+1)-total);
 };
 less.onclick = () => {
  const total = unitExp(h)+menExp()+orbs;
  setOrbs(orbs-total+levelStart(levelAt(total-1)));
 };
 most.onclick = () => setOrbs(Infinity);

 $('#fuseGo').onclick = async () => {
  const base = menExp()+orbs, surprise = rollSurprise(), gain = Math.floor(base*surprise);
  if (!base) return;
  const materials = {...profile.materials}, collection = profile.collection.slice();
  for (const unit of pads) if (unit) materials[unit.id]--;
  const {level,exp} = gainExp(h,gain), before = h;
  collection[id] = {...collection[id],level,exp};
  // Everything is saved first, so leaving or reloading during the animation cannot change the roll.
  if (!storeChanges({materials,collection,expOrbs:profile.expOrbs-orbs})) return;
  updateLineup();
  refreshProfile();
  await celebrate(before,gain,surprise);
  if (!page.isConnected) return;
  h = unitStats(id);
  pads = Array(fusePads).fill(null);
  orbs = 0;
  page.inert = false;
  page.classList.remove('fusing','burst');
  draw((surprise > 1 ? 'Surprise ×'+surprise+' · ' : '')+'ได้รับ '+fmt(gain)+' EXP'+(h.level > before.level ? ' · Lv.'+before.level+' → Lv.'+h.level : ''));
  ($('#fuseGo').disabled ? $('#metaBack') : $('#fuseGo')).focus({preventScroll:true});
 };

 async function celebrate(before,gain,surprise) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(done => setTimeout(done,calm ? 0 : ms));
  const banner = find('.fuseBanner');
  page.inert = true;
  page.classList.add('fusing');
  sfx('cast');
  await wait(850);
  if (!page.isConnected) return;
  page.classList.add('burst');
  banner.className = 'fuseBanner'+(surprise > 1 ? ' surprise' : '')+(surprise === 2 ? ' double' : '');
  banner.innerHTML = surprise > 1 ? 'SURPRISE!<b>EXP ×'+surprise+'</b>' : gainExp(before,gain).level > before.level ? 'LEVEL UP!' : 'EXP UP!';
  banner.hidden = false;
  expGain.textContent = fmt(gain);
  sfx(surprise > 1 ? 'reward' : 'exp');
  scaleBar(preview,0);
  const from = unitExp(before), to = Math.min(from+gain,levelStart(levelLimit(before))), length = calm ? 1 : 1000, begin = performance.now();
  const level = find('.fuseStats div b');
  await new Promise(done => {
   (function step(now) {
    const t = clamp((now-begin)/length), total = Math.floor(from+(to-from)*(1-(1-t)**3)), at = levelAt(total);
    level.textContent = at+'/'+levelLimit(before);
    drawBar(at,total-levelStart(at));
    if (t < 1 && page.isConnected) requestAnimationFrame(step); else done();
   })(begin);
  });
  await wait(surprise > 1 ? 900 : 400);
  banner.hidden = true;
 }
 draw();
}
