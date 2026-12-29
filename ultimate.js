// Full-screen cut scene for the Ultimate Combo. The battle clock stops while it plays,
// so hit times, Spark windows and Auto pick up exactly where they were.
let ultimateScene = null;

function playUltimate(h) {
 const pictures = images.units, index = galleryIndex(h)*2;
 const node = document.createElement('div'), length = speed === 2 ? 1000 : 1500;
 node.id = 'ultimateCut';
 node.tabIndex = -1;
 node.setAttribute('role','button');
 node.setAttribute('aria-label','UC '+h.name+' '+ultimateSkill(h)+' แตะเพื่อข้าม');
 node.style.setProperty('--tone',h.color);
 node.style.setProperty('--length',length+'ms');
 node.innerHTML = '<div class="cutLines"></div><div class="cutSeal"></div><div class="cutArt"></div><div class="cutFlash"></div>'+
  '<div class="cutName"><small><b>UC</b>'+orb(h.element)+h.name+'</small><strong>'+ultimateSkill(h)+'</strong></div><i>แตะเพื่อข้าม</i>';
 // Monster sprites are drawn facing right. Turn them left like the battlefield does.
 node.querySelector('.cutArt').classList.toggle('flip',h.mob != null && !monsters[h.mob].villager);
 // Clones of the decoded battle art appear on the first frame.
 for (const [name,offset] of [['cutEcho',1],['cutStand',0],['cutStrike',1]]) {
  const layer = document.createElement('span'), picture = pictures[index+offset].cloneNode();
  layer.className = name;
  picture.alt = '';
  layer.append(picture);
  node.querySelector('.cutArt').append(layer);
 }
 paused = true;
 ultimateScene = {node, focus:document.activeElement, started:performance.now(), timer:setTimeout(endUltimate,length)};
 // Quick taps meant for the next card must not skip the scene as it opens.
 node.onclick = skipUltimate;
 document.body.append(node);
 game.inert = true;
 node.focus({preventScroll:true});
 sfx(['dragon','splash','bow','thunder','void','revive','void','bow','knight'][h.art],270,.62);
}

function skipUltimate() {
 if (ultimateScene && performance.now()-ultimateScene.started > 350) endUltimate();
}

function endUltimate() {
 if (!ultimateScene) return;
 const {node,focus,timer} = ultimateScene;
 clearTimeout(timer);
 ultimateScene = null;
 node.remove();
 game.inert = false;
 paused = false;
 previous = performance.now();
 if (focus?.isConnected) focus.focus({preventScroll:true});
}

// Battle shortcuts wait until the scene is over.
addEventListener('keydown',e => {
 if (!ultimateScene) return;
 e.stopImmediatePropagation();
 if (!['Enter',' ','Escape'].includes(e.key)) return;
 e.preventDefault();
 if (!e.repeat) skipUltimate();
},true);
