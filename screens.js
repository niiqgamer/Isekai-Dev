const lobby = $('#lobby');
let ready = false;

function screen(name) {
 const home = name === 'home';
 game.hidden = name !== 'battle';
 lobby.hidden = !game.hidden;
 $('#home').hidden = !home;
 $('#brand').hidden = $('#credits').hidden = home;
 $('#launch').hidden = name !== 'title';
 $('#loading').hidden = name !== 'loading';
 $('#sound').setAttribute('aria-pressed', sound);
 paused = game.hidden;
}

$('#sound').onclick = () => {
 sound = !sound;
 $('#sound').setAttribute('aria-pressed', sound);
 unlock();
 tone(660,880);
};
$('#full').hidden = !document.fullscreenEnabled;
$('#full').onclick = async () => {
 try {
  if (document.fullscreenElement) await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 } catch { $('#full').hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
 $('#full').ariaLabel = document.fullscreenElement ? 'ออกจากเต็มหน้าจอ' : 'เต็มหน้าจอ';
});

function buildRoster() {
 DATA.party.forEach(id => {
  const hero = DATA.heroes[id];
  const button = document.createElement('button');
  button.innerHTML = '<img alt="'+hero.name+'" src="'+ART.faces[hero.art]+'">';
  button.onclick = () => {
   for (const item of $('#roster').children) item.setAttribute('aria-pressed', item === button);
   $('#portrait').src = ART.heroes[hero.art];
   $('#profile').innerHTML = '<b>'+hero.name+'</b>'+hero.skill+'<br>'+
    elements[hero.element][0]+'　 HP '+fmt(hero.hp)+'　 ATK '+hero.atk;
   tone(520,760);
  };
  $('#roster').append(button);
 });
 $('#roster button').click();
}

async function loadGame() {
 const assets = [];
 for (const key of ['heroes','foes','faces']) {
  images[key] = ART[key].map(url => {
   const image = new Image();
   image.src = url;
   assets.push(image);
   return image;
  });
 }
 const field = new Image();
 field.src = ART.bg;
 assets.push(field);
 let decoded = 0;
 const begin = performance.now();
 // Keep the transition readable even when the atlas is already cached.
 const progress = new Promise(resolve => {
  function tick(now) {
   const value = Math.floor(100*Math.min((now-begin)/1450, decoded/assets.length));
   $('#percent').value = value;
   $('#loading output').textContent = value+'%';
   if (value < 100) requestAnimationFrame(tick);
   else setTimeout(resolve,180);
  }
  requestAnimationFrame(tick);
 });
 await Promise.all(assets.map(image => image.decode().then(() => decoded++)));
 await progress;
 document.body.style.setProperty('--scene','url("'+ART.bg+'")');
 makeCards();
 buildRoster();
 ready = true;
 requestAnimationFrame(frame);
}

$('#enter').onclick = async () => {
 [392,494,587,784].forEach((f,i)=>tone(f,f,.45,.045,'sine',i*.09));
 screen('loading');
 if (!ready) await loadGame();
 screen('home');
};
$('#back').onclick = () => screen('title');
$('#fight').onclick = () => {
 screen('battle');
 reset();
 paint();
};
function leaveBattle() {
 closeBox();
 screen('home');
}
screen('title');
