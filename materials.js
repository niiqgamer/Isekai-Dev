// Inventory stacks and formation slots share these stable material IDs.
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
  icon:'materials/icons/'+key+'-'+stars+'.webp',
  portrait:'materials/portraits/'+key+'-'+stars+'.webp',
  lobbyArt:'materials/lobby/'+key+'-'+stars+'.webp'
 }))
);

// Owned counts live in the player save, keyed by unit ID.
const materialCount = unit => {
 const count = profile.materials?.[unit.id];
 return Number.isSafeInteger(count) && count > 0 ? count : 0;
};

// Numeric IDs still point into collection. Each stack supplies up to five distinct
// formation slots. A slot never consumes the item or creates a permanent hero.
const materialSlots = new Map();
for (const unit of materialUnits) {
 for (let copy=1; copy<=5; copy++) materialSlots.set(unit.id+':'+copy,{unit,copy});
}
function ownsMaterialSlot(id) {
 const slot = materialSlots.get(id);
 return !!slot && materialCount(slot.unit) >= slot.copy;
}

function materialFighter(unit) {
 const element = unit.element ?? 'neutral';
 const style = {gold:'bram',exp:'lune',stars:'aria',awaken:'kael'}[unit.family] ?? styleHeroes[element];
 const {art,hits,frames,bbFrames,sbbFrames,ucFrames} = DATA.heroes[style];
 const {skill} = dungeonList.find(d=>d.families.includes(unit.family));
 return {
  material:unit, name:unit.name, element, art, hits, frames, bbFrames, sbbFrames, ucFrames,
  hp:2400, atk:250, bb:50, skill, second:skill+' Rush', ultimate:'Final '+skill,
  maxStars:4
 };
}

// Only load sprites and skill cut-ins for materials in the active party.
const materialPictures = new Map();
function prepareMaterial(unit) {
 if (materialPictures.has(unit.id)) return;
 const pictures = [unit.art,unit.lobbyArt,unit.icon].map(src=>{
  const image = new Image();
  image.src = src;
  return image;
 });
 materialPictures.set(unit.id,pictures);
}

// Horizontal eye alignment in the narrow Home portrait, from one to four stars.
const materialFocus = {
 gold:[43,38,37,40], exp:[37,32,36,39], stars:[39,38,37,39], awaken:[39,36,34,32]
};
const materialFacesRight = unit => unit.family==='awaken' && unit.stars>=3;
