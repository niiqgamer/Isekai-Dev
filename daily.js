// Daily Chest. One of nine chests may be opened every 24 hours; every tenth opening is a Token day.
const chestCycle = 10;
const chestKinds = ['gold','gold','orbs','orbs','item','item','crystal','crystal','token'];
const roll = (min,max) => min+Math.floor(Math.random()*(max-min+1));
const shuffled = list => {
 const cards = [...list];
 for (let i = cards.length-1; i > 0; i--) {
  const j = roll(0,i);
  [cards[i],cards[j]] = [cards[j],cards[i]];
 }
 return cards;
};
const chestsOpened = () => Number.isSafeInteger(profile.chestsOpened) && profile.chestsOpened > 0 ? profile.chestsOpened : 0;
const chestDay = () => chestsOpened()%chestCycle+1;

// Items won from chests, kept in the player save on top of the free ones each battle gives.
const itemStock = item => {
 const count = profile.items?.[item.id];
 return Number.isSafeInteger(count) && count > 0 ? count : 0;
};
// Spends stock only once the battle's free items are gone.
function spendStock(item,left) {
 if (left < itemStock(item)) storeChanges({items:{...profile.items,[item.id]:left}});
}

const chestRewards = {
 gold() {
  const count = Math.round(rules.dailyGold*pick([.5,1,2]));
  return {name:'Gold', count, icon:currencyIcon('gold'), changes:{gold:profile.gold+count}};
 },
 orbs() {
  const count = Math.round(rules.dailyOrbs*pick([.5,1,2]));
  return {name:'Exp Orbs', count, icon:currencyIcon('expOrbs'), changes:{expOrbs:profile.expOrbs+count}};
 },
 token() {
  const count = roll(1,rules.dailyTokens);
  return {name:'Token', count, icon:currencyIcon('gems'), changes:{gems:profile.gems+count}};
 },
 item() {
  const pool = supplies.filter(item => item.amount);
  if (!pool.length) return chestRewards.gold();
  const item = pick(pool), count = roll(1,2);
  const hue = item.image ? 0 : item.hue ?? {elixir:205,phoenix:46}[item.id] ?? 0;
  return {name:item.name, count, icon:'<img alt="" style="filter:hue-rotate('+hue+'deg)" src="'+(item.image||HOME_ART.items)+'">',
   changes:{items:{...profile.items,[item.id]:itemStock(item)+count}}};
 },
 crystal() {
  const unit = materialUnit(pick(crystalFamilies),Math.random() < .7 ? 1 : 2);
  return {name:unit.name, stars:unit.stars, count:1, icon:'<img class="crystal" alt="" src="'+unit.portrait+'">',
   changes:{materials:{...profile.materials,[unit.id]:materialCount(unit)+1}}};
 }
};

function dailyChest() {
 refreshChest();
 const ready = Date.now() >= profile.claimed, day = chestDay(), tokenDay = day === chestCycle;
 openBox('DAILY CHEST','<p id="chestNote" role="status"></p><div class="chestGrid'+(tokenDay && ready ? ' tokenDay' : '')+'"></div>'+
  '<div class="chestDays" role="img"></div>',[['กลับ',closeBox]]);
 $('#chestNote').textContent = !ready ? 'เปิดหีบแล้ว เลือกใหม่ได้ใน '+$('#claim').textContent :
  tokenDay ? 'วัน Token! ทุกหีบมี 1–'+rules.dailyTokens+' Token' : 'เลือกเปิดได้ 1 หีบ';
 showChestDays();
 for (let i = 0; i < 9; i++) {
  const button = document.createElement('button');
  button.innerHTML = '<img alt="" src="'+HOME_ART.chest+'">';
  button.setAttribute('aria-label','หีบ '+(i+1));
  button.disabled = !ready;
  button.onclick = () => openChest(i,tokenDay);
  $('.chestGrid').append(button);
 }
 if (ready) $('.chestGrid button').focus({preventScroll:true});
}

function showChestDays() {
 // The track stays full after the Token day until the next chest is ready.
 const waiting = Date.now() < profile.claimed, opened = waiting && chestDay() === 1 && chestsOpened() ? chestCycle : chestsOpened()%chestCycle;
 $('.chestDays').innerHTML = Array.from({length:chestCycle},(_,i) =>
  '<i class="'+(i < opened ? 'done' : '')+'">'+(i === chestCycle-1 ? currencyIcon('gems') : i+1)+'</i>').join('');
 $('.chestDays').setAttribute('aria-label','เปิดแล้ว '+opened+' จาก '+chestCycle+' ครั้ง ครั้งที่ '+chestCycle+' เป็นวัน Token');
}

function openChest(chosen,tokenDay) {
 if (Date.now() < profile.claimed) return;
 const rewards = shuffled(tokenDay ? Array(9).fill('token') : chestKinds).map(kind => chestRewards[kind]());
 const won = rewards[chosen];
 if (!storeChanges({...won.changes,claimed:Date.now()+86400000,chestsOpened:chestsOpened()+1})) return;
 $('.chestGrid').classList.add('opened');
 [...$('.chestGrid').children].forEach((button,i) => {
  const {name,stars,count,icon} = rewards[i];
  button.disabled = true;
  button.classList.toggle('won',i === chosen);
  button.innerHTML = icon+'<b>'+name+'</b><small>'+(stars ? starText(stars)+' ' : '')+'×'+fmt(count)+'</small>';
  button.setAttribute('aria-label',(i === chosen ? 'ได้รับ ' : 'หีบอื่น ')+name+(stars ? ' '+stars+' ดาว' : '')+' '+fmt(count));
 });
 $('#chestNote').innerHTML = 'ได้รับ <strong>'+won.name+(won.stars ? ' '+starText(won.stars) : '')+' ×'+fmt(won.count)+'</strong>';
 showChestDays();
 refreshProfile();
 sfx('chest');
 box.querySelector(':scope > button').focus({preventScroll:true});
}
