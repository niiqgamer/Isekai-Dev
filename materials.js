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
