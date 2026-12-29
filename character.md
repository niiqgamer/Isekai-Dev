# แนวทางออกแบบตัวละคร Moonfall Keep

ใช้พรอมป์หลักด้านล่างทุกครั้งที่สร้างฮีโร่ บอส หรือสกินใหม่ แล้วเติมรายละเอียดเฉพาะตัวและชนิดภาพต่อท้าย เก็บเอกลักษณ์ของตัวละครเดิมให้ตรงกันทั้งหน้าเลือกทีม ภาพสกิล และสนามรบ ออกแบบตัวละครต้นฉบับ ใช้เกมอ้างอิงเฉพาะแนวภาพ

## พรอมป์หลัก

> 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark

## พรอมป์สำหรับ Asset และ Sprite

ต่อท้ายพรอมป์หลักด้วยพรอมป์นี้เมื่อต้องการภาพสไปรต์หรือภาพแยกเฟรม แทนรายการในวงเล็บด้วยธาตุของตัวละคร รวมถึง earth, dark และ holy ใช้ทิศทางเดียวกันทั้งคู่ และกำหนดชื่อ สี อาวุธ และลำดับช่องให้ชัดเจน

> 2D game character sprite sheet, Brave Frontier art style, chibi proportions, oversized weapon, vibrant fantasy knight with [wind/water/fire/earth/spirit/poison/holy/dark/neutral] aura, dynamic attack pose, clean dark outlines, cel-shaded, transparent background (or solid white background for easy chroma key), idle animation frame, attack frame.

สำหรับหน้าสุ่ม ให้สร้างกริดท่ายืนพร้อมอาวุธและท่าโจมตีที่อ่านง่ายแม้ภาพเล็ก พื้นหลังโปร่งใส เว้นขอบทุกด้าน ตรวจไม่ให้ปลายอาวุธล้ำช่อง สำหรับแอนิเมชันในสนาม ให้ใช้เลเยอร์ร่างกายกับอาวุธแยกกันตามขั้นตอนในหัวข้อถัดไป

## แอนิเมชันในสนามและสกิล

| ฮีโร่ | การเคลื่อนไหวและ C1 (เดิม BB) | C2 (เดิม SBB) |
| --- | --- | --- |
| Kael | ย่อเข่า ก้าวฟันดาบเพลิงไขว้ | Dragonfall · มังกรไฟและฟันลงจากด้านบน |
| Mira | ลอยขึ้นลง โบกคทาเรียกมงกุฎน้ำแข็ง | Leviathan · อัญเชิญอสรพิษทะเล |
| Sylvan | ย่อตัว ง้างสาย ยิงธนูเป็นชุด | Wild Hunt · ยืนยิงพร้อมกวางป่า |
| Leon | ถ่ายน้ำหนักไปขาหน้า จับหอกสองมือแล้วพุ่งแทง | Stormfang · เสือสายฟ้าและพุ่งปิดท่า |
| Nyx | ลอยตัว หมุนคทา เปิดวังวนเงา | Nightfall · ทะยานขึ้นพร้อมอีกาทมิฬ |
| Aria | ตั้งดาบ ฟันเสย กางปีกแสง | Seraph Dawn · กริฟฟินและดาบพุ่งลง |

- กำหนดขอบชิ้นส่วนและข้อต่อของแต่ละร่างใน `rigSpecs` บนพิกัด 512 × 512 ตรวจรอยต่อหัวไหล่ สะโพก และเข่าเมื่อยืดสุดหรือย่อสุด
- `makeRig` แยกชิ้นส่วนครั้งเดียวตอนเริ่มเกม ส่วน `animate` คำนวณท่าพัก การลงน้ำหนัก การยกเท้า การเหวี่ยงแขน ทิศผมและผ้าคลุม `drawBody` ใช้จุดหมุนและตำแหน่งมือจับอาวุธในการวาด
- ข้อมูล `frames`, `bbFrames` และ `sbbFrames` เป็นเวลาฐานหน่วยมิลลิวินาที ฟังก์ชัน `hitFrames` บวก `DATA.approachMs` 800 มิลลิวินาทีเพื่อแสดงเวลาฮิตของตัวนำ ส่วน `approachPlan` จัดฮิตแรกของตัวตามให้ตรงกับฮิตของตัวนำและรักษาระยะห่างระหว่างฮิตเดิม
- `stageBurst` ใช้ฉากหลักเพียงหนึ่งฉากเมื่อออกสกิลพร้อมกัน ให้ UC มีลำดับสูงสุด ตามด้วย C2 และ C1 แต่ยังคำนวณฮิตทุกตัวตามปกติ
- โลโก้ ชื่อสกิล และจำนวนดาววาดใน UI แยกจากภาพ การจัดทีมและผลของ Type อยู่ใน [meta-game.md](meta-game.md)
- ทดสอบฮีโร่หกตัวที่ 1× และ 2× ทั้งท่าปกติ BB และ SBB รวม 36 กรณี 258 ฮิต ตรวจเวลาฮิตสุดท้าย การกลับสู่ท่าพัก และการเปลี่ยนเป้าระหว่างคอมโบ



## วิธีสร้างตัวถัดไป

1. กำหนดชื่อ ธาตุ รูปทรงผม สีตา สัญลักษณ์บนเกราะ อาวุธ และท่าประจำตัว ให้จำได้จากเงาร่างที่ความสูง 90 พิกเซล
2. ต่อท้ายพรอมป์หลักด้วยข้อความนี้ แทนค่าทุกช่องในวงเล็บ

   `Original adult [name], [element] [role], [hair, eyes, distinguishing silhouette], [armor, emblem, palette], wielding [weapon], [signature action, attack direction], [elemental glow and trails].`

3. สร้างภาพเต็มตัวก่อน ใช้ภาพนี้อ้างอิงตอนทำภาพใบหน้า ให้สีตา ทรงผม เครื่องประดับ และสีเกราะตรงกัน ภาพการ์ดใช้แสงธาตุเต็มที่ ให้ดวงตาอยู่ช่วงกลางภาพ แยกข้อความและ UI ออกจากภาพ
4. ในสนามรบ ฮีโร่หันซ้าย บอสหันขวา แยกภาพตัวและอาวุธเป็น PNG โปร่งใส เห็นปลายผม เท้า ผ้าคลุม และปลายอาวุธครบ เว้นพื้นที่ว่างรอบตัว วาดออราและเส้นพลังในเกมเพื่อให้เคลื่อนตามท่า สำหรับสัตว์ใช้หัวและกรงเล็บใหญ่ เส้นหมึก เกราะ และแสงชุดเดียวกับฮีโร่
5. ก่อนใช้จริง ตรวจภาพย่อ การจับด้าม แนวสายธนู จุดปล่อยเวท และทิศทางโจมตีที่ 1× และ 2× ทั้งท่าปกติ BB และ SBB รวมถึงท่าป้องกันและการคืนท่า

## ตัวละครและอาวุธ

| ตัวละคร | ธาตุ | จุดสังเกต | การต่อสู้ |
| --- | --- | --- | --- |
| Kael | ไฟ | ผมแดง ผ้าพันคอแดง เกราะดำขลิบทอง | ดาบเพลิงหนัก ฟันสลับแนว |
| Mira | น้ำ | ผมฟ้าน้ำทะเล มงกุฎครีบ | คทาแซฟไฟร์ ปล่อยกระสุนน้ำ |
| Sylvan | ดิน | เอลฟ์ผมเขียว ผ้าคลุมป่า | ง้างธนูใบไม้ ยิงเป็นชุด |
| Leon | ลม | ผมทอง เกราะสายฟ้า | ดึงหอกกลับก่อนพุ่งแทง |
| Nyx | มืด | ผมม่วง เขาโค้ง เกราะอเมทิสต์ | คทาปีกค้างคาว ส่งลูกพลังเงา |
| Aria | ศักดิ์สิทธิ์ | ผมเงิน เครื่องประดับปีกขนนก | ดาบปีกแสง ฟันเปิดจากด้านล่าง |
| Lune | วิญญาณ | ผมคู่สีฟ้าอมเขียว หน้ากากจิ้งจอก | วงแหวนปล่อยไฟวิญญาณ |
| Veyra | พิษ | ผมเขียวมะนาว ผ้าพันคอม่วง | มีดคู่พุ่งฟัน |
| Bram | ไร้ธาตุ | เคราเงิน เกราะเหล็ก | ค้อนหนักกระแทกพื้น |
| Vespera | มืด | มังกรเกล็ดดำ คริสตัลม่วงแดง | พ่นพลังจากปาก |
| Skadi | น้ำ | หมาป่าน้ำแข็งสองหาง เกราะทอง | กระโจนปล่อยเขี้ยวน้ำแข็ง |
| Ignivar | ไฟ | อัศวินเขาคู่ ผ้าคลุมแดง | เงื้อดาบเพลิงแล้วฟันส่งคลื่น |

## การต่อภาพเข้ากับเกม

ต้นฉบับจาก imagegen อยู่ในโฟลเดอร์ `art` ของโปรเจกต์ Git ที่มีไฟล์เกม หากเปิดจากโฟลเดอร์แม่ให้ดู `Isekai Dev/art` ไฟล์ HTML ฝัง WebP สำหรับเล่นออฟไลน์ไว้แล้ว

- เรียงฮีโร่ตามตารางจากซ้ายไปขวา แถวละสามคน บอสอยู่แถวเดียว อาวุธชิ้นที่เจ็ดเป็นดาบของ Ignivar
- จับคู่ `art` ใน `DATA` กับ `ART.heroes`, `ART.faces`, `ART.foes` และ `ART.weapons` กำหนดตำแหน่งมือ จุดหมุนด้ามและความยาวใน `gear` ตรวจจุดสัมผัสกับเป้าหมายทุกครั้งที่เปลี่ยนภาพ
- กำหนด `frames` เป็นเวลาฐานก่อนบวกเวลาเตรียมโจมตี เรียงตามเวลาปะทะ ให้จำนวนตรงกับ `hits` ท่าระยะไกลต้องปล่อยกระสุนก่อนเวลาปะทะ ใช้นาฬิกาต่อสู้ร่วมกับเสียงและดาเมจ

## พรอมป์ที่ใช้สร้างชุดปัจจุบัน

### heroes.png

Use case stylized-concept. A single high resolution landscape 3:2 transparent production sprite atlas. Exactly SIX original adult fantasy heroes, in a precise evenly spaced THREE columns by TWO rows grid of equal square cells. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. READING ORDER exactly. TOP LEFT Kael male warrior fiery scarlet spiky hair, ruby eyes, red scarf flying back, black/crimson gold plate. TOP CENTER Mira female water sorceress long flowing aqua blue hair, sapphire eyes, fin tiara, layered blue and white armored dress. TOP RIGHT Sylvan male elf ranger spiky emerald hair, green eyes, pointed ears, green hood down, dark leather and emerald gold mantle. BOTTOM LEFT Leon male lightning lancer wild spiky golden blond hair, amber eyes, golden thunder armor, navy cloak. BOTTOM CENTER Nyx female demon mage long dark violet hair, purple eyes, two curved black and purple horns, black gold amethyst armor. BOTTOM RIGHT Aria female holy paladin long silver white hair, light blue eyes, feathered winged gold headpiece, white and gold plate armor. All facing and looking LEFT, three-quarter side view, full body, boots planted wide, one foot forward braced to lunge into battle, capes flying to right. These are the character BODY layers for skeletal animation, so absolutely NO weapons or props, weapons and near arm are separate layers added later. Keep fists tucked close to waist against breastplate, far arm swept back. Strong readable silhouettes, large beautiful intense anime faces. Each body centered in its own square, SAME scale, all visible head to toe with transparent padding and clear empty space between units, no touching or overlap. Background effects and elemental streaks added later in engine, only colored rim light on the sprite. Pure transparent background. No shadows, lines between cells, labels, scenery or ground.

### faces.png

ใช้ heroes.png เป็นภาพอ้างอิง

Use case stylized-concept. Create a NEW production atlas of six matching CLOSE-UP portraits using this source sheet as character design reference. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. READING ORDER exactly. TOP LEFT Kael male warrior fiery scarlet spiky hair, ruby eyes, red scarf flying back, black/crimson gold plate. TOP CENTER Mira female water sorceress long flowing aqua blue hair, sapphire eyes, fin tiara, layered blue and white armored dress. TOP RIGHT Sylvan male elf ranger spiky emerald hair, green eyes, pointed ears, green hood down, dark leather and emerald gold mantle. BOTTOM LEFT Leon male lightning lancer wild spiky golden blond hair, amber eyes, golden thunder armor, navy cloak. BOTTOM CENTER Nyx female demon mage long dark violet hair, purple eyes, two curved black and purple horns, black gold amethyst armor. BOTTOM RIGHT Aria female holy paladin long silver white hair, light blue eyes, feathered winged gold headpiece, white and gold plate armor. Maintain each original costume, eye color, hair, horns, accessories in same order, now fill each square with an extreme close-up of face turned three-quarter toward RIGHT, both eyes visible, emphatic determined expressions. Faces slightly right of center, eyes at mid height, show collar and shoulders only. One continuous 1536x1024 landscape image, exact 3 columns by 2 rows equal squares, touching edge-to-edge, straight boundaries NO frames or gutters. Each tile with sumptuous luminous background in its own elemental palette (scarlet flames, blue waves, emerald leaves, golden lightning, purple stars, warm ivory light), flowing sparks and diagonal energy ribbons. High contrast ink, gorgeous detailed irises. No text or symbols. No full bodies.

### bosses.png

Use case stylized-concept. Ultra wide landscape 3:1 single production sprite sheet, THREE equally sized original boss characters in ONE horizontal row, one per square cell, full body with empty transparent margin, clearly separated. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. Adapt proportions to the beasts with slightly oversized heads. ALL facing and attacking RIGHT in side profile. Left third: Vespera, ferocious massive crouching midnight blue armored dark dragon with open fanged jaw to right, magenta crystal spines, sweeping golden horns, black bat wings folded up on left, coiled tail. Middle third: Skadi, a snarling low crouching ice wolf with thick white and sapphire spiky fur, glowing cyan eyes, ornate gold collar, blue ice crystal spines, two sweeping cyan tails. Right third: Ignivar the towering death knight, 2.8 heads tall, spiky horned closed helmet, glowing red visor slit, black crimson armor with rich golden filigree and massive pauldrons, tattered crimson cape blowing to left, wide stance, one gauntlet clenched in front of waist, NO sword as sword added separately at runtime. Strong inked contours, dramatic colored rim lighting, readable at small size. Transparent background, no shadows, no ground, no energy trails outside the figures as elemental effects layered in game. No grid, labels, borders or text. All three silhouettes fully visible, no clipping, no touching.

### weapons.png

Use case stylized-concept. A landscape transparent production sprite sheet for 2D mobile JRPG chibi game, EXACTLY SEVEN different gorgeous legendary weapons placed side by side in ONE horizontal row. Seven equal spaced vertical columns. Each weapon is isolated, STRAIGHT UP, vertical, blade or tip up and handle down, entirely visible top to bottom. No human figures. Same total height each. In order left to right: 1. Kael's broad red black and gold fiery greatsword with glowing orange blade edge. 2. Mira's water staff, ornate golden crescent and large sapphire gem on top, long blue shaft. 3. Sylvan's elegant curved emerald gold leaf recurve BOW facing left, no arrow and no bowstring. 4. Leon's golden long lightning spear with angular jagged luminous yellow spearhead. 5. Nyx's black staff with purple horned bat wings and brilliant purple amethyst orb on top. 6. Aria's radiant white silver sword with blue gem and golden feathered wing guard. 7. Ignivar's huge brutal jagged demonic obsidian and molten crimson greatsword, burning lava core. Ornate fantasy intricate gold filigree and spikes, sharp inky black outlines, vibrant saturated high contrast anime cel shading, shining facets. Wide chunky blades, prominent details readable as small icons. Separate objects evenly spaced, generous transparent margin, no crossing or touching. Transparent background, no text no watermark no shadows or effects outside silhouettes, no grid or panel borders.

### monsters.png

มอนสเตอร์ 20 ตัวแบ่งเป็น 4 แถว แถวละ 5 ตัว ตามลำดับใน `monsters` ใช้ภาพแยกใน `MOB_ART` สำหรับสนามและแผนที่ ตัว Dark Knight ใช้ดาบร่วมกับ Ignivar ผ่าน `darkBlade` ตำแหน่งและขนาดของศัตรูแต่ละตัวกำหนดใน `enterWave` ส่วนทิศทางการเข้าตีและจุดหมายของกระสุนคำนวณใน `setAttackTarget`

Use case stylized-concept. ONE production transparent sprite sheet in landscape 5:4 ratio. EXACTLY TWENTY DIFFERENT small enemy monsters organized precisely in FIVE columns and FOUR rows, strict equal square cells, one character centered in each. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. Apply to fantasy beasts and cute yet ferocious elemental monsters with expressive sharp large eyes, chunky bodies, little spiky gold armor ornaments on each. ALL face RIGHT in three quarter attack stance looking to the RIGHT. 
Top row (five in order): bright green leaf slime with leaf sprout, brown town rat with pink ears, golden brown flying sparrow, orange tabby alley cat, red toadstool mushroom monster.
Second row: brown wild boar with tusks, tiny green leafy walking sapling treant, yellow and black honeybee, teal tropical reef fish, bright red crab.
Third row: pink shrimp with curled tail, violet octopus, orange molten lava slime, black magma rock golem with bright orange cracks, red fire salamander lizard.
Bottom row: fluffy white snow fox with cyan markings, massive spiky blue ice golem, white snowy owl in flight, purple dusk bat, chibi dark knight in midnight indigo and violet plate armor with spiky helmet glowing violet visor and empty gauntlet extended forward at waist to the RIGHT (sword added separately).
All fully visible and exactly same scale, clear transparent margins between each unit. Keep each sprite compact so they never touch, separate rows with empty space. Transparent background with NO visible grid, no ground, no shadows, no text, no borders, no energy outside the silhouettes (elemental effects applied later).


### guardians.png

บอสชุดที่สองเรียงจากซ้ายไปขวา ไฟล์เกมฝังภาพไว้ใน `GUARDIAN_ART` และต่อท้าย `ART.foes` ตอนเริ่มเกม ใช้ `drawGuardian` วาดท่าโจมตีและ `bossSkill` คำนวณผลเมื่อโดนเป้าหมาย

| ด่าน | บอส | ท่า | ผล |
| --- | --- | --- | --- |
| 1-5 | Giant Slime | Royal Jelly | ฟื้น HP 8% ของ HP สูงสุดหนึ่งครั้งต่อการโจมตี |
| 2-10 | Boar King | Tusk Charge | ชนซ้ำอีก 65% ของดาเมจครั้งแรก |
| 3-10 | Kraken | Abyssal Grip | ลดเกจคอมโบของแต่ละเป้าหมาย 25% |
| 4-15 | Ignivar | Crimson Ruin | เผาซ้ำอีก 22% ของดาเมจครั้งแรก |
| 5-15 | Skadi | Glacial Fang | สร้างเกราะลดดาเมจที่ได้รับ 25% ในเทิร์นถัดไป |
| 6-20 | Vespera | Umbral Breath | ดูดเลือด 35% ของดาเมจที่ทำได้ |

Use case stylized-concept. Ultra wide landscape 3:1 single production sprite sheet, THREE equally sized original boss monsters in ONE horizontal row, one per square cell, full body with empty transparent margin, clearly separated. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. Adapt proportions to beasts with huge heads and expressive fierce anime eyes. ALL LOOKING AND ATTACKING RIGHT in 3/4 side view.
Left third: Giant Slime, a massive round translucent bright green and mint jelly monster with golden royal crown inset with ruby jewel, twin green leaf sprout, tiny bubbles inside, two big jelly fists, adorable but fierce.
Middle third: Boar King, a ferocious charging brown giant wild boar with enormous curved ivory tusks, golden armored headband with a large emerald, heavy forest green and gold spiked pauldrons, bristling spiky chestnut mane, sturdy hooves.
Right third: Kraken, a giant vivid violet and magenta octopus monarch with glaring yellow eyes and many curling muscular tentacles, aqua blue bioluminescent suckers, ornate gold coral diadem with a blue sapphire, golden cuffs.
Battle assets only, no humanoids, no weapons. Strong inked contours, dramatic colored rim lighting, readable at small size. Pure transparent background, no shadows, no ground, no energy trails outside the figures as elemental effects layered in game. No grid, labels, borders or text. All three silhouettes fully visible, no clipping, no touching, transparent gaps between them.

### spirits.png

ภาพอสูรธาตุของ SBB ลำดับเดียวกับฮีโร่จากซ้ายไปขวา แถวละสามตัว ภาพต้นฉบับสร้างด้วย imagegen ในตัว

Use case stylized-concept. One landscape 3:2 production atlas for six ORIGINAL summoned elemental spirits in a JRPG. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. Adapt style for ferocious legendary beasts as spectacular ultimate spell illustrations. Exactly 6 isolated sprites in strict regular THREE COLUMNS and TWO ROWS with equal square cells. All beasts facing LEFT, charging diagonally toward bottom left with bared teeth, graceful curved shapes, very strong dynamic silhouettes. Large head and upper body portraits, their necks and bodies flow back into tapered elemental ribbons curling up behind each head. NO humans, no letters, no type. TOP LEFT a ferocious crimson and molten orange horned fire dragon roaring fire, glints of gold. TOP CENTER an elegant roaring blue cyan aquatic sea serpent with gold crown and fin horns amid sea foam. TOP RIGHT a majestic bright emerald stag with enormous branching gold antlers and green leaf mane. BOTTOM LEFT a brilliant golden yellow electrified sabertooth tiger snarling, mane bristling with lightning. BOTTOM CENTER a fearsome dark violet raven with brilliant purple eyes and sable feathers with magenta eye patterns, wings raised, glowing amethyst crown. BOTTOM RIGHT a radiant white eagle griffin with luminous white feathered wings and gold beak, royal gold halo and cyan gemstone armor. High contrast anime cel-shading sharp dark outlines, dramatic foreshortening, rich details and saturated colors. Clear empty transparent margin around EVERY sprite, keep each centered within their own square cell, padding between silhouettes, never touch or overlap. Transparent background, no ground, no grid, no borders. Elemental effects inside the silhouettes only.

### stances.png

ภาพต้นฉบับสร้างด้วย imagegen ในตัว ใช้ heroes.png เป็นภาพอ้างอิง แถวแรกและแถวสามเป็นท่ายืน แถวสองและแถวสี่เป็นท่าโจมตี เมื่อบรรจุลง HTML ให้เก็บใน `ART.stances` เรียงท่ายืน 6 ตัวก่อน แล้วตามด้วยท่าโจมตี 6 ตัว

Use case stylized-concept. Create an additional sprite atlas showing SIX ORIGINAL ADULT characters from the reference, retaining their identity and color palette exactly. 2D mobile JRPG chibi character art, Brave Frontier inspired squad RPG style, 2.5 to 3 heads tall proportions, sharp dark ink linework, ornate fantasy armor with intricate gold filigree and spikes, dynamic action pose leaning toward the edge of the frame, determined sharp eyes, spiky layered anime hair, vibrant cel shading with soft glowing rim light, elemental aura and energy streaks in the background, rich saturated colors, crisp game card illustration, no text, no watermark. 2D game character sprite sheet, Brave Frontier art style, chibi proportions, oversized weapon, vibrant fantasy knight with [fire/water/thunder] aura, dynamic attack pose, clean dark outlines, cel-shaded, transparent background (or solid white background for easy chroma key), idle animation frame, attack frame. The bracket is a placeholder to replace with each hero's own element. EXACTLY TWELVE fully visible figures on transparent background, evenly spaced THREE columns x FOUR rows in a portrait 3:4 atlas, equal square cells with generous transparent margin around each. ROW 1 idle poses of Kael spiky red hair and crimson scarf with flame greatsword, Mira blue hair tiara with sapphire staff, Sylvan green haired elf with leaf bow. ROW 2 repeat same three in dynamic attack poses with their respective weapons striking LEFT. ROW 3 idle poses of Leon blond gold armored lancer with lightning spear, Nyx dark violet hair horned demon with purple magic staff, Aria silver white hair winged paladin with holy sword. ROW 4 repeat those same three in leaping attack poses with their respective weapons striking LEFT. Each sprite in three-quarter view facing LEFT. No other characters or objects. No captions lines, no shadows, no ground or panel borders. Elemental light tight to weapon edge only. Keep complete weapons and character silhouettes within each cell, never overlap.



## จังหวะต่อสู้และการออกคำสั่ง

ดู [ระบบต่อสู้](battle.md) สำหรับลำดับเวฟ ไอเทม คริสตัล รางวัล และผลทดสอบ อัปเดตนี้ใช้ภาพ ท่า และตารางเวลาปะทะของฮีโร่เดิมทั้งหกตัว

- แตะการ์ดเพื่อโจมตี ส่งหลายคนพร้อมกันได้ กดค้าง 300 มิลลิวินาทีเพื่อดูชื่อท่าแล้วปล่อยเพื่อใช้ C1, C2 หรือ UC สูงสุดที่พร้อม ปัดซ้ายเพื่อยกเลิก ปัดขวาเลือก C1 ปัดขึ้นเลือก C2 ปัดลงตั้งรับ หรือกดปุ่ม C1 C2 UC บนการ์ดเพื่อจองก่อน
- UC ใช้ท่าทางและภาพอสูรของ C2 เพิ่มสามฮิตปิดท่า ฉากสีม่วง และวงเวทใหญ่ขึ้น เริ่มด้วยคัตซีนเต็มจอจากท่ายืนและท่าโจมตีเดิม ดู [battle.md](battle.md) ชื่อท่าอยู่ใน `ultimateNames` สำหรับฮีโร่หลัก 9 ตัว ยูนิตอื่นใช้ชื่อชั่วคราว Final ตามด้วยชื่อท่า C1 แก้ได้จากหลังบ้าน
- แต่ละท่าจำศัตรูใน `move.target` แตะเป้าใหม่ได้ขณะตัวก่อนยังพุ่งหรือมีคริสตัลลอยอยู่ ถ้าเป้าเดิมล้ม ให้ย้ายเฉพาะท่าที่ยังตีเป้านั้นไปศัตรูที่เลือกและยังมีชีวิตอยู่ ตัวเลขดาเมจอยู่ใกล้ตัวที่โดนจริง
- เวฟสุดท้ายของด่านทั่วไปใช้มอนสเตอร์ในพื้นที่เป็นหัวหน้ากลุ่ม มีวงเวททองและป้าย CAPTAIN ส่วนบอสท้ายพื้นที่ใช้ท่าเดิมตามตาราง guardians.png
- ตรวจ 6 ฮีโร่ × 3 ระดับท่า × 2 ความเร็ว รวม 36 กรณี 258 ฮิต จำนวนฮิตตรงตามตารางและไม่มีท่าหรือคริสตัลค้าง ตรวจโจมตีแยกเป้า โจมตีซ้อน ย้ายเป้าหลังล้ม และท่า SBB ของ Kael ในเบราว์เซอร์

### การเข้าประสานฮิต

- ใช้ค่า lead ของฮิตแรกแยกสาย Kael, Leon, Aria, Veyra และ Bram กระโดดโค้งเดียวไปลงหน้าเป้าใน 60% แรกของเวลาถึงฮิตแรก แล้วกระโดดกลับหลังฮิตสุดท้าย 64 มิลลิวินาที ใช้เวลากลับ 216 มิลลิวินาที การสลับเท้ายังใช้ตอนเดินทางระหว่างฉาก
- Mira, Sylvan, Nyx และ Lune อยู่ประจำช่องทุกระดับท่า ใช้ท่าง้างธนูหรือร่ายเวทและคงการลอยตัวเดิมของผู้ใช้เวท ตัวที่ใช้ชุดท่าเดียวกันทำงานตามสายต้นแบบ
- ตรวจด้วย Node.js จากโค้ดจริงทั้งโจมตีปกติ BB และ SBB ครบ 9 รูปแบบตัวละคร ทั้งตัวนำและตัวตามที่เหลือ 400 มิลลิวินาที รวม 54 กรณี 390 ฮิต ตรวจตำแหน่งระหว่างท่า จุดลงพื้น การกลับช่อง และพิกัดปลายอาวุธ ยังไม่ได้ตรวจภาพในเบราว์เซอร์
- ตัวตามต้องมีเวลาอย่างน้อย 400 มิลลิวินาทีก่อนปะทะ ระบบใช้เวลาจาก move.strikes ร่วมกันทั้งท่าโจมตี กระสุน เสียง และดาเมจ ภาพเปิดสกิลเริ่มก่อนฮิตแรก 360 มิลลิวินาที รายละเอียดเวลาและตัวอย่างการกดอยู่ใน [battle.md](battle.md)
- ผลเดิมก่อนปรับท่ากระโดด ตรวจท่าปกติ BB และ SBB ทั้ง 6 คนที่ 1× และ 2× รวม 36 กรณี 258 ฮิต ตรวจตำแหน่งขณะวิ่งและเวลาปล่อยกระสุน รวมถึงการกดหกคนห่างกันคนละ 200 มิลลิวินาทีตามนาฬิกาเกมบนเป้าเลือดสูง ได้ 25 ฮิตและ 17 Spark

## ฮีโร่ชุดเก้าธาตุ

Leon เปลี่ยนเป็นลม ใช้เอฟเฟกต์ลมหมุนปิดท่า Aria เป็นศักดิ์สิทธิ์ ทั้งคู่ยังใช้ภาพต้นฉบับเดิม

| ฮีโร่ | HP / ATK ฐาน | เกจเริ่มต้น | C1 | C2 | ฮิตปกติ / C1 / C2 |
| --- | --- | --- | --- | --- | --- |
| Lune | 3220 / 314 | 62% | Foxfire Rite | Spirit Procession | 5 / 8 / 11 |
| Veyra | 3010 / 338 | 45% | Viper Dance | Venom Spiral | 5 / 8 / 11 |
| Bram | 4320 / 490 | 30% | Iron Quake | Mountain Breaker | 3 / 6 / 9 |

ใช้พรอมป์หลักและพรอมป์สไปรต์กับฮีโร่ใหม่ทั้งสาม ภาพต้นฉบับในสำเนา Git อยู่ที่ art/trio.png กริด 3 × 2 เรียง Lune, Veyra, Bram จากซ้ายไปขวา แถวบนพร้อมสู้ แถวล่างโจมตีไปทางซ้าย ดูภาพหลังแยกพื้นหลังได้ที่ art/trio-preview.png เกมฝัง WebP ใน HTML โดยใช้ภาพเต็มตัวพร้อมอาวุธสองท่าและภาพโจมตีซ้อนใน SBB ภาพใบหน้าตัดจากท่าพร้อมสู้

ตรวจใน Chrome ทั้ง 9 ตัวที่ 1× และ 2× ท่าปกติ BB และ SBB รวม 54 กรณี 390 ฮิต จำนวนฮิตตรงตามข้อมูลและกลับสู่ท่าพัก ตรวจภาพในสนามและหน้าสุ่ม

## ภาพยูนิตบนปุ่ม Units

ใช้พรอมป์หลักกับภาพครึ่งตัวพื้นโปร่งใสใน art/units-actions.png ของโฟลเดอร์ Git เรียงซ้ายไปขวาเป็นนักรบชูกำปั้นกับลูกศรสีเขียวสำหรับ Level Up ยูนิตผมสีน้ำเงินพร้อมชุดไอเท็มประจำตัวสำหรับ Iconic Item และยูนิตผมม่วงสลายเป็นพิกเซลสำหรับ Dismantle ตรวจภาพในเมนูที่ 390×844 แล้ว ภาพเหล่านี้ใช้เฉพาะ UI ไม่มีการเพิ่มฮีโร่ลงคลัง

## การจัดใบหน้าในการ์ดยูนิต

prepareFaces() จัดภาพหลังโหลดเพียงครั้งเดียว ใช้ร่วมกันใน ART.faces และ images.faces ค่า x, y, ขนาดกรอบสี่เหลี่ยมคิดเป็นเปอร์เซ็นต์ของความกว้างต้นฉบับจากมุมบนซ้าย

- Lune (10, 23, 75.5), Veyra (20, 22.5, 75), Bram (7.5, 23, 77)
- อีกหกตัวใช้กรอบต้นฉบับ คลังขยายภาพใบหน้าทุกตัว 112% และเลื่อนขึ้น 3% เพื่อเว้นที่ให้ชื่อและดาว
- ตรวจใน Chrome ที่ 540×960 ครบ 9 ตัวใน Starter, Summon และคลัง ตรวจแถบ BB ของ Bram เห็นดวงตาอยู่ในแถบ
- แถวทีมใน Lobby ไม่ใช้ภาพชุดนี้แล้ว ดูหัวข้อถัดไป

## ภาพแถวทีมใน Lobby

แถวทีมใช้ LOBBY_ART ใน index.html เป็นภาพซูมใบหน้าเต็มช่องที่ครอปไว้ล่วงหน้า ฮีโร่ 36 ตัวเรียงตาม portraitId และมอนสเตอร์ 20 ชนิดเรียงตามหมายเลข ทุกตัวหันซ้าย

- ไฟล์ในเกมเป็น WebP 288×768 คุณภาพ 86 ต่อตัว ตาข้างใกล้อยู่ที่ 56% ของความกว้างและ 42.8% ของความสูง ระยะจากตาถึงคางของฮีโร่เท่ากับ 21% ของความสูงภาพ มอนสเตอร์ปรับขนาดหัวด้วยตา CSS .member .bust ใช้ object-fit:cover กับ object-position:56% center
- Kael, Mira, Sylvan, Leon, Nyx และ Aria ใช้ภาพวาดใบหน้าเดิม 384×384 อีก 30 ตัวครอปจากภาพยืน มอนสเตอร์ใช้ภาพเดิมกลับด้าน ขยาย 4 เท่าด้วย Real-ESRGAN x4plus-anime (BSD-3-Clause) แล้วเติมพื้นหลังสีธาตุกับเงาเบลอของตัวเอง ไม่ได้วาดใหม่
- **ขนาดต้นฉบับที่ควรใช้เมื่อทำภาพใหม่:** 1024×1024 px ต่อตัว อย่างต่ำสูง 768 px เพราะช่องสูงประมาณ 760 px จริงบนมือถือ 390×844 จอ 3x จัดเฟรมตามภาพ Kael หันซ้าย ตาอยู่ราว 43% จากขอบบน ระยะตาถึงคางราว 20% ผมและพื้นหลังเต็มขอบ
- เพิ่มยูนิตใหม่ต้องเพิ่มภาพใน LOBBY_ART ให้ลำดับตรงกัน
- ตรวจ Chromium ผ่าน Playwright ที่ 540×960 ดูภาพครบ 56 ตัว ตรวจทีม 4 ตัวที่ 390×844, 540×960, 540×1200 และ 768×1024 ภาพเต็มช่องทุกใบ ช่องว่างแสดงตามเดิม ทดสอบแตะการ์ดเปิดรายละเอียดและกลับ Lobby ที่ 390×844 ไม่พบข้อผิดพลาด JavaScript ขนาด index.html เพิ่มประมาณ 2.4 MB

## Kael ยืน Idle 8 ทิศ

- ไฟล์แยก [art/kael-idle-8dir.png](art/kael-idle-8dir.png) อ้างอิง Kael ช่องซ้ายบนของ stances.png ใช้พรอมป์หลักและพรอมป์สไปรต์ ปรับเป็นยืนถือดาบเพลิงมุมสูง ไม่มีข้อความหรือเส้นไกด์ ยังไม่ผูกกับเกม
- PNG RGBA 1792 × 896 ตัด 4 คอลัมน์ × 2 แถว ช่องละ 448 × 448 จากมุมซ้ายบนโดยไม่เว้นร่อง หนึ่งเฟรมต่อทิศ แถวบน ↓ ↙ ← ↖ แถวล่าง ↑ ↗ → ↘
- ตรวจอัลฟาครบ 8 ช่อง มีขอบโปร่งใสทุกด้านอย่างน้อย 22 พิกเซล ไม่มีดาบล้ำช่อง

## ภาพหน้า View Units
แตะการ์ดใน View Units เพื่อดูภาพเต็มตัว ใช้ ART.stances ตาม h.art กว้าง 379 px ในกรอบเกมฐาน 540 px จัดชิดขวาเว้น 6 px ด้วย object-fit:contain ซ้อนหน้า ART.spirits ความทึบ 29% และวงแสงสีธาตุบนฉากปราสาท ใช้ภาพเดิมทั้งหมด ตรวจภาพทั้ง 9 ตัวใน Chrome ที่ 540×960 และตรวจการจัดหน้าซ้ำที่ 390×844

## Kael เดิน 8 ทิศ

- [kael-walk-8dir.png](art/kael-walk-8dir.png) เป็น PNG RGBA แยกจาก Idle ใช้พรอมป์หลักและพรอมป์สไปรต์ร่วมกับภาพ Idle ของ Kael กำหนดมุม isometric และท่าเดินถือดาบเพลิง ไม่มีเส้นไกด์หรือตัวอักษร ยังไม่ได้ผูกกับเกม
- ขนาด 3584 × 3584 ตัดช่อง 448 × 448 จากซ้ายบน ไม่มีระยะห่าง แถวจากบนลงล่าง ↓ ↙ ← ↖ ↑ ↗ → ↘ เล่นวนคอลัมน์ 0–7 จากซ้ายไปขวาในแถวเดียว
- ตรวจภาพรวมทั้ง 8 ทิศ ตรวจข้อมูลพิกเซลครบ 64 ช่องไม่ซ้ำกันและมีขอบโปร่งใสอย่างน้อย 16 พิกเซลทุกด้าน ยังไม่ได้ทดสอบการเดินในเกม

### พื้นที่ภาพเมื่อใช้หัว Lobby
หน้า View Units จัดภาพเต็มตัวระหว่างชื่อกับสกิล 4 แถวรวม Leader Skill ปรับความสูงตามจอ แถว Ultimate · UC แสดงท่าที่ใช้ได้จริงในสนาม ตรวจครบ 9 ตัวที่ 390×844, 540×960 และ 768×1024 ช่องภาพและค่าสถานะอยู่ในกรอบ

## มอนสเตอร์เข้าทีมและแถบดาว
ใช้ภาพมอนสเตอร์เดิม 20 ตัวในคลัง หน้า Formations และสนามรบ ลงทีมผ่าน Formations หลังชนะด่านทั่วไป ใช้จังหวะโจมตีระยะประชิดของ Bram กับภาพมอนสเตอร์หันเข้าหาศัตรูและชื่อสกิลของตัวเอง ค่าฐาน HP 3,000 ATK 300 ก่อนคูณดาวและ Genetic
ฮีโร่เดิม 9 ตัวมี 7 ช่องดาว ส่วนมอนสเตอร์ 1★ มี 3 ช่อง และ 2★ มี 4 ช่อง ดาวเต็มใช้ทองที่ 1–5 แดงที่ 6 และม่วงที่ 7 ดาวว่างใช้ ☆ ตรวจหน้ารายตัวทั้ง 29 ตัวที่เพดานดาวใน Chrome ขนาด 540×886 ไม่พบชื่อหรือช่องดาวล้นกรอบ และทดสอบนำ Leaf Slime เข้าสนาม

## ฮีโร่ 3★ เพิ่ม 27 ตัว
ใช้พรอมป์หลักและพรอมป์ Sprite สร้างภาพโปร่งใสสามแผ่น แผ่นละสามแถวหกช่อง แต่ละตัวมีท่ายืนและโจมตีหันซ้ายติดกัน เก็บ WebP 288×288 และไอคอนใน extraArt ภายใน index.html

| ธาตุ | ฮีโร่เพิ่มเรียงตามภาพ |
|---|---|
| ไฟ | Rhea, Orin, Sol |
| น้ำ | Neri, Finn, Isla |
| ดิน | Rowan, Terra, Moss |
| ลม | Zeph, Gale, Sora |
| มืด | Nox, Dain, Lilith |
| ศักดิ์สิทธิ์ | Elia, Lucan, Astra |
| วิญญาณ | Yuna, Ren, Faye |
| พิษ | Vex, Iris, Kiro |
| ไร้ธาตุ | Aldo, Edda, Rook |

recruits กำหนดชื่อและสกิล BB/SBB ใช้จังหวะฮิต การเคลื่อนที่ และเอฟเฟกต์ของฮีโร่เดิมธาตุเดียวกัน art ระบุรูปแบบต่อสู้ portrait ระบุภาพเฉพาะตัว frame ระบุเฟรมยืน ตามด้วยเฟรมโจมตี คูณ HP ตามลำดับด้วย 1.13, 0.91, 1.04 และ ATK ด้วย 0.93, 1.10, 0.98 ปัดเป็นจำนวนเต็ม ปรับเกจเริ่มต้น −8, 0, +8
ตรวจภาพ 54 ช่อง ไอคอนฮีโร่ไม่ซ้ำ 36 ภาพ ทดสอบ Chrome ทีมจำลอง 9 กลุ่ม กลุ่มละสามตัว สั่งโจมตีปกติ BB และ SBB พร้อมวาดสนามครบ 81 คำสั่ง

## Thorest 7★ · เทพสาวผู้ถือประแจแห่งสายฟ้า
ใช้พรอมป์หลักและพรอมป์สไปรต์สร้างภาพใหม่ตามแบบจากงานเดิม เนื่องจากภาพต้นฉบับอยู่ใน workspace คลาวด์ แยกท่ายืนและเหวี่ยงประแจหันซ้าย 512×512 เข้าชุด recruits และภาพใบหน้าหันซ้าย 1024×1024 เข้าชุด faces ฝัง WebP ใน index.html
- เพิ่มรายละเอียดในพรอมป์ว่า adult lightning goddess mechanic, lavender high ponytail, golden eyes, winged gear halo, navy white and gold divine armor, oversized open-ended wrench with cyan lightning, idle stance and lunging attack facing left
- ธาตุสายฟ้าใช้วงแพ้ชนะของลม แยกโบนัสหัวหน้าตามธาตุ ฟื้นรูปแบบการต่อสู้จากข้อมูลเดิมโดยใช้การเคลื่อนไหวและเอฟเฟกต์ของ Leon ร่วมกับสไปรต์เฉพาะตัว กำหนด SBB เพิ่มเป็น Tempest Forge 13 ฮิต
- Balance Lv.1 7★ ค่าฐาน 2800/200 คูณ 1.7 ได้ HP 4,760 ATK 340 ก่อนโบนัสหัวหน้า เกจเริ่ม 100 โจมตีปกติ 7 ฮิต BB Thunder Wrench 10 ฮิต
- ตรวจ Chrome หลังโหลดเซฟได้ภาพใบหน้า 37 ภาพ ท่ายืนและแสดงผลรวม 74 ภาพ สไปรต์ recruits 56 เฟรม ตรวจภาพคัตซีนเต็มตัวและใช้งาน Thunder Wrench ในด่าน 1-1 ผ่าน

## ภาพ Unit Gallery และทีมหน้า Lobby
ใช้ภาพ Thorest ที่ผู้ใช้แนบเป็นต้นแบบการจัดภาพและใช้กับ Thorest โดยตรง สำหรับตัวอื่นใช้พรอมป์หลักด้านบนร่วมกับภาพยูนิตเดิมเพื่อคงสีผม เครื่องประดับ เกราะ และลักษณะเฉพาะของแต่ละชนิด ปรับเป็นภาพใบหน้าระยะใกล้ตามคำขอ
> Square, polished anime JRPG portrait, three-quarter view facing left, eye line near 46%, expressive near eye centered, hair cropped at top, normal anime face proportions, crisp dark ink and vivid cel shading, gold ornament details, luminous elemental background. Preserve creature anatomy for monsters. No text or border.

ภาพ WebP ฝังใน galleryFaces แยกจากสไปรต์สนามและภาพ Summon เรียงฮีโร่ 36 ตัวตามลำดับภาพ ตามด้วย Thorest แล้วมอนสเตอร์ 20 ตัว ใช้ภาพสี่เหลี่ยมเต็มใน Gallery และกำหนด portraitFocus แนวนอนกับ mobRaise แนวตั้งสำหรับการ์ดทีมแนวแคบ ภาพฮีโร่ใหม่ 356×356 มอนสเตอร์ 386–390 พิกเซลต่อด้าน และ Thorest 1024×1024
ตรวจ Chrome โหลดและถอดรหัส 57 ภาพสี่เหลี่ยมไม่ซ้ำกัน สลับสมาชิกทีมจำลองครบ 57 ชนิด ตรงกับดัชนีภาพทุกช่อง ตรวจการ์ดทีมที่ 390×844 และ 540×886

## มาตรฐานล่าสุดสำหรับภาพเต็มตัวทั้ง 57 ยูนิต
ใช้ภาพคู่ Thorest ของผู้ใช้เป็นแม่แบบหลักสำหรับยูนิตและมอนสเตอร์ใหม่ ภาพอ้างอิงในเครื่องอยู่ที่ art/thorest-pose-reference.png และภาพรวมสำหรับตรวจงานอยู่ที่ art/unit-poses-57.png ทั้งสองไฟล์อยู่ในโฟลเดอร์ที่ Git ยกเว้น เกมใช้ภาพฝังใน index.html เท่านั้น
ใช้พรอมป์หลักและพรอมป์สไปรต์ด้านบนร่วมกับภาพนี้และภาพประจำตัวของยูนิตเดิม โดยเพิ่มรายละเอียดดังนี้
> Match the two-pose Thorest reference for proportions and rendering only. Full-body 2.5-head-tall chibi battle unit, crisp dark contour, luminous jewel colors, gold edge highlights, detailed cel shading, no text, no ground or shadow. Preserve identity, element, weapons and armor. For monsters preserve species anatomy. Separate transparent square cells with clear margins. Left cell ready stance, right cell attacking, same facing and grounded feet. Heroes face left, enemy monsters face right.

- ภาพเต็มตัวรุ่นนี้แทนชุดเก่าและการประกอบแขนขาในสนาม ใช้ unitFrames ลำดับเดียวกับ galleryIndex เรียงฮีโร่ 37 ตัวแล้วมอนสเตอร์ 20 ตัว ดัชนี 2i เป็นท่ายืนและ 2i+1 เป็นท่าโจมตี Thorest ใช้ภาพแนบโดยตรง อีก 56 ตัวสร้างใหม่ตามแบบ ภาพใบหน้าคงใช้ galleryFaces
- ทุกภาพเป็น WebP โปร่งใส 512×512 วางขอบล่างที่ y=486 จำกัดกว้าง 472 สูง 462 สำหรับท่ายืนและ 446 สำหรับท่าโจมตี รักษาสัดส่วน ไม่ยืดให้สัตว์ตัวยาวมีความสูงเท่าคน ภาพต้นทางชุดที่สร้างเป็นกริด ขนาด 512 คือขนาดเฟรมหลังจัดวาง
- เพิ่มยูนิตในอนาคตให้ใส่คู่ภาพในกลุ่มที่ตรงกับลำดับรายชื่อและใส่ภาพใบหน้าที่ดัชนีเดียวกัน ตรวจแนวพื้นและปลายอาวุธใน Unit Gallery
- Chrome ตรวจครบ 114 ภาพไม่ซ้ำ ขนาด 512×512 และตรงลำดับทั้ง 57 ตัว เรียกวาดทั้งสองท่าผ่าน drawBody ครบทุกตัว ตรวจภาพรวมและภาพตัวอย่างในหน้า Gallery, Summon และสนาม
## เพิ่มยูนิตจากหลังบ้าน

เพิ่มฮีโร่และมอนสเตอร์พร้อมรูปได้จาก [หลังบ้าน](admin.md) โดยไม่ต้องแก้โค้ด ใช้พรอมป์ในไฟล์นี้สร้างรูปเต็มตัวและใบหน้าที่หันซ้าย ฮีโร่ใช้จังหวะโจมตีของฮีโร่หลักในธาตุเดียวกัน

## ชาวบ้านติดเชื้อ 3★ (057–066)

ใช้สไปรต์โปร่งใส 512×512 และภาพใบหน้าวาดแยก 1024×1024 ใน `villagers/` ทั้งสองภาพหันซ้าย เกมกลับภาพเต็มตัวเมื่อเป็นศัตรู จัดตำแหน่งภาพหน้า Home ที่ 41% แนวนอน ภาพแถวทีม คลัง และการ์ดต่อสู้ใช้ไฟล์เดียวกัน

| ชื่อ | อาชีพ | ธาตุ | สกิล | ฮิตปกติ |
|---|---|---|---|---|
| Bren | ช่างตีเหล็ก | ไฟ | Molten Anvil | 3 |
| Neri | ชาวประมง | น้ำ | Reef Spear | 4 |
| Tarn | ชาวนา | ดิน | Root Break | 3 |
| Tick | ช่างนาฬิกา | สายฟ้า | Volt Tick | 5 |
| Mord | สัปเหร่อ | มืด | Grave Rift | 4 |
| Alba | แม่ชี | ศักดิ์สิทธิ์ | Sun Chime | 4 |
| Gale | คนโม่แป้ง | ลม | Gale Sickle | 5 |
| Sayo | ผู้ดูแลศาลเจ้า | วิญญาณ | Soul Lantern | 4 |
| Rue | หมอยา | พิษ | Spore Mist | 5 |
| Holt | คนตัดไม้ | ไร้ธาตุ | Hollow Axe | 3 |

เริ่มเกจ 50% C1 เพิ่ม 3 ฮิต C2 เพิ่ม 6 ฮิต และ UC เพิ่ม 9 ฮิตจากท่าปกติ ฮิตเสริมห่างกัน 92 มิลลิวินาที สายฟ้าชนะน้ำ แพ้ดิน และรับโบนัสหัวหน้าเฉพาะสายฟ้า

## การใช้ภาพร่วมกับชาวบ้านติดเชื้อ

ชุด Thorest มี 57 คู่ภาพ ส่วนชาวบ้านอีก 10 ตัวใช้ไฟล์ WebP เดิมใน villagers ทั้งสองท่าจนกว่าจะมีภาพโจมตีแยก ตรวจ Chrome ครบทั้ง 67 ตัวแล้ว รวมภาพแถวทีมเดิมจาก main และ Thorest ที่เพิ่มเข้ามา

## ภาพ Home หลังย้าย Gallery ไป Codex

LOBBY_ART เริ่มจาก galleryFaces ชุดเดียวกับ View Units ตัดข้อมูลภาพเก่าที่ฝังซ้ำออก ปรับแนวนอนด้วย heroFocus และ mobFocus และยกภาพมอนสเตอร์ด้วย mobLift เพื่อหลบตราธาตุ ตรวจภาพการ์ดหันซ้ายและ URL ภาพที่ Chrome โหลดจากแถวทีมทั้ง 67 ตัวตรงกับ Codex ตอนใช้ค่าเริ่มต้น ภาพเดิมเป็นสี่เหลี่ยมจัตุรัส 356 พิกเซล 36 ตัว, 386–390 พิกเซล 20 ตัว และ 1024 พิกเซล 11 ตัว ไม่มีการสร้างยูนิตใหม่

## ยูนิตวัตถุดิบ
Gold Boy (gold), Miss.Awaken (exp), Miss.Stars (stars), EXP Man (awaken) และ Crystal ธาตุ fire, water, earth, thunder, dark, light มีชุดละ 1–4 ดาว รวม 40 ร่าง ใช้สัญลักษณ์ holy ของเกมสำหรับ Light Crystal

- Unit Icon ใช้ WebP 1024×1024 พิกเซลต่อร่างใน `materials/icons/` วาดภาพจัตุรัสแยกจากภาพเต็มตัวเป็นแบบอ้างอิง โดยกำหนด “facing and looking toward the viewer’s LEFT” เห็นดวงตาและเครื่องประดับ Codex แสดงทั้งภาพ
- Unit Portrait บน Home ใช้ต้นฉบับ 1024×1024 ไฟล์เดียวกับ Unit Icon จัดกรอบแนวตั้งด้วย `materialFocus` ใน materials.js ตามประเภทและระดับดาว ตำแหน่งเริ่มต้น 40% ไฟล์แนวตั้งเก่าใน materials/portraits/ ไม่ใช้เป็นไอคอน
- ภาพเต็มตัวอยู่ใน materials/lobby/ ภาพท่ายืนอยู่ใน materials/ ชื่อไฟล์ตามรหัสและดาว เช่น gold-1.webp ภาพเต็มตัวและท่ายืนของ EXP Man 3–4 ดาวหันขวา จึงกลับภาพตอนอยู่ฝั่งผู้เล่น ส่วนภาพจัตุรัสหันซ้ายอยู่แล้ว
- ตรวจไฟล์ 40 ภาพที่ 1024×1024 และตรวจ URL กับขนาดที่ Chromium โหลดในแถว Home ครบ 8 ทีม ทีมละ 5 ร่าง ที่ 390×844 เปิดทั้งใบหน้าและภาพเต็มตัวใน Codex ครบ 40 ร่าง
