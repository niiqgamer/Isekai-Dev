// Material units have stable IDs and no combat stats or party slots.
const materialFamilies = [
 {key:'gold', name:'Gold Boy'},
 {key:'exp', name:'Miss.Awaken'},
 ...['fire','water','earth','thunder','dark','light'].map(element => ({
  key:element, name:element[0].toUpperCase()+element.slice(1)+' Crystal', element:element==='light'?'holy':element
 })),
 {key:'stars', name:'Miss.Stars'},
 {key:'awaken', name:'EXP Man'}
];
const materialUnits = materialFamilies.flatMap(({key,name,element}) =>
 [1,2,3,4].map(stars => ({
  id:'material-'+key+'-'+stars, type:element ? 'crystal' : key,
  family:key, element:element ?? null, name, stars, art:'materials/'+key+'-'+stars+'.webp',
  portrait:'materials/portraits/'+key+'-'+stars+'.webp',
  lobbyArt:'materials/lobby/'+key+'-'+stars+'.webp'
 }))
);

// Owned counts live in the player save, keyed by unit ID.
const materialCount = unit => {
 const count = profile.materials?.[unit.id];
 return Number.isSafeInteger(count) && count > 0 ? count : 0;
};

function setupMaterials() {
 const storageKey = 'moonfall.lobby.unit';
 let saved;
 try { saved = localStorage.getItem(storageKey); } catch {}
 const initial = materialUnits.find(unit => unit.id === saved);
 let pinned = initial;
 const launch = $('#showMaterials');
 function displayPin(unit) {
  pinned = unit;
  const icon = launch.querySelector('img');
  icon.src = unit ? unit.lobbyArt : materialUnits[0].art;
  icon.classList.toggle('face-right', unit?.family === 'awaken' && unit.stars >= 3);
  launch.querySelector('span').textContent = unit ? unit.name : 'ยูนิตวัตถุดิบ';
  launch.ariaLabel = unit ? 'ยูนิตวัตถุดิบ '+unit.name+' '+unit.stars+' ดาว' : 'ยูนิตวัตถุดิบ';
 }
 displayPin(initial);
 const dialog = $('#materials');
 const family = $('#materialFamily');
 const forms = $('#materialForms');
 let selected = initial;
 for (const {key,name} of materialFamilies) family.add(new Option(name,key));
 if (initial) family.value = initial.family;

 function showForm(unit) {
  selected = unit;
  $('#materialArt').src = unit.lobbyArt;
  $('#setLobby').textContent = pinned === unit ? 'นำออกจาก Lobby' : 'แสดงใน Lobby';
  $('#materialName').textContent = unit.name+' · '+unit.stars+' ดาว · มี '+fmt(materialCount(unit));
  for (const button of forms.children)
   button.setAttribute('aria-pressed', button.value === unit.id);
 }

 function showFamily() {
  const units = materialUnits.filter(unit => unit.family === family.value);
  forms.replaceChildren();
  for (const unit of units) {
   const button = document.createElement('button');
   button.value = unit.id;
   button.ariaLabel = unit.name+' '+unit.stars+' ดาว มี '+materialCount(unit);
   const image = new Image();
   image.src = unit.portrait;
   image.alt = '';
   const rank = document.createElement('span');
   rank.className = 'materialRank';
   if (unit.element) rank.innerHTML = orb(unit.element);
   rank.append('★'.repeat(unit.stars));
   const owned = document.createElement('span');
   owned.className = 'materialOwned';
   owned.textContent = '×'+fmt(materialCount(unit));
   button.append(image,rank,owned);
   button.onclick = () => showForm(unit);
   forms.append(button);
  }
  showForm(units[(selected?.stars ?? 1)-1]);
 }

 family.onchange = showFamily;
 launch.onclick = () => {
  showFamily();
  dialog.showModal();
 };
 $('#closeMaterials').onclick = () => dialog.close();
 $('#setLobby').onclick = () => {
  displayPin(selected === pinned ? null : selected);
  try {
   if (pinned) localStorage.setItem(storageKey,pinned.id);
   else localStorage.removeItem(storageKey);
  } catch { /* Keep the selection for this session. */ }
  showForm(selected);
  dialog.close();
 };
}
