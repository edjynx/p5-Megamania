// =====================================================
// MEGAMANIA – game.js
// =====================================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const COLS = 240, ROWS = 320;
canvas.width = COLS; canvas.height = ROWS;
// Scale up for display
const SCALE = Math.floor(Math.min(window.innerWidth/COLS, window.innerHeight/ROWS) * 0.92) || 2;
canvas.style.width  = (COLS * SCALE) + 'px';
canvas.style.height = (ROWS * SCALE) + 'px';

// ---- Audio ----
const AC = new (window.AudioContext || window.webkitAudioContext)();
function playLaser() {
  const o = AC.createOscillator(), g = AC.createGain();
  o.connect(g); g.connect(AC.destination);
  o.type = 'square'; o.frequency.setValueAtTime(880, AC.currentTime);
  o.frequency.exponentialRampToValueAtTime(220, AC.currentTime + 0.12);
  g.gain.setValueAtTime(0.18, AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.12);
  o.start(); o.stop(AC.currentTime + 0.13);
}
function playExplosion() {
  const buf = AC.createBuffer(1, AC.sampleRate*0.25, AC.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,1.5);
  const s = AC.createBufferSource(), g = AC.createGain();
  s.buffer = buf; s.connect(g); g.connect(AC.destination);
  g.gain.setValueAtTime(0.5, AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime+0.25);
  s.start();
}
function playEnemyShot() {
  const o = AC.createOscillator(), g = AC.createGain();
  o.connect(g); g.connect(AC.destination);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(300, AC.currentTime);
  o.frequency.exponentialRampToValueAtTime(80, AC.currentTime+0.18);
  g.gain.setValueAtTime(0.12, AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime+0.18);
  o.start(); o.stop(AC.currentTime+0.19);
}
function playLevelUp() {
  const notes=[523,659,784,1047];
  notes.forEach((f,i)=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.connect(g);g.connect(AC.destination);
    o.type='square';o.frequency.value=f;
    const t=AC.currentTime+i*0.12;
    g.gain.setValueAtTime(0.15,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.1);
    o.start(t); o.stop(t+0.12);
  });
}
function playDeath() {
  const o=AC.createOscillator(),g=AC.createGain();
  o.connect(g);g.connect(AC.destination);
  o.type='sawtooth'; o.frequency.setValueAtTime(440,AC.currentTime);
  o.frequency.exponentialRampToValueAtTime(55,AC.currentTime+0.6);
  g.gain.setValueAtTime(0.3,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+0.6);
  o.start(); o.stop(AC.currentTime+0.65);
}

// ---- Pixel art sprites (8x8 grid, drawn on canvas) ----
// Each sprite is a function(ctx, x, y, size)
const PX = 3; // base pixel size

function drawBurger(cx, x, y) {
  // hamburger: bun top, meat, bun bottom
  const p=[
    [0,0,0xCC,0x88,0x22],[0,1,0xCC,0x88,0x22],[1,0,0xCC,0x88,0x22],[1,1,0xCC,0x88,0x22],
    [2,0,0xCC,0x88,0x22],[2,1,0xCC,0x88,0x22],
    // sesame seeds
    [0,0,0xFF,0xFF,0xAA],[3,1,0xFF,0xFF,0xAA],
    // lettuce
    [0,2,0x22,0xCC,0x22],[1,2,0x44,0xFF,0x44],[2,2,0x22,0xCC,0x22],[3,2,0x44,0xFF,0x44],
    // meat
    [0,3,0xAA,0x44,0x00],[1,3,0xBB,0x55,0x11],[2,3,0xAA,0x44,0x00],[3,3,0xBB,0x55,0x11],
    // bottom bun
    [0,4,0xDD,0xAA,0x44],[1,4,0xDD,0xAA,0x44],[2,4,0xDD,0xAA,0x44],[3,4,0xDD,0xAA,0x44],
  ];
  p.forEach(([col,row,r,g,b])=>{ cx.fillStyle=`rgb(${r},${g},${b})`; cx.fillRect(x+col*PX,y+row*PX,PX,PX); });
}
function drawCookie(cx, x, y) {
  const brown=[0xCC,0x88,0x44], dark=[0x88,0x44,0x11], chip=[0x33,0x11,0x00];
  const mask=[[0,2,1,2,0],[2,1,1,1,2],[1,1,1,1,1],[2,1,1,1,2],[0,2,1,2,0]];
  mask.forEach((row,r)=>row.forEach((v,c)=>{
    if(v===0)return;
    const [R,G,B]=v===2?dark:brown;
    cx.fillStyle=`rgb(${R},${G},${B})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX);
  }));
  // chips
  [[1,1],[3,2],[2,3]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${chip[0]},${chip[1]},${chip[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
}
function drawIron(cx, x, y) {
  const grey=[0xBB,0xBB,0xCC], dark=[0x77,0x77,0x88], hot=[0xFF,0x44,0x00];
  // body
  [[0,2],[1,2],[2,2],[3,2],[4,2],[1,3],[2,3],[3,3],[4,3],[2,4],[3,4],[4,4]].forEach(([c,r])=>{
    cx.fillStyle=`rgb(${grey[0]},${grey[1]},${grey[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX);
  });
  // handle
  [[1,0],[2,0],[3,0],[1,1],[3,1]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${dark[0]},${dark[1]},${dark[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
  // steam holes
  [[1,3],[3,3]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${hot[0]},${hot[1]},${hot[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
}
function drawBowTie(cx, x, y) {
  const col1=[0xFF,0x44,0xAA], col2=[0xAA,0x00,0x77], knot=[0xFF,0xFF,0x00];
  // left wing
  [[0,0],[0,1],[1,0],[1,1],[1,2],[2,1]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${col1[0]},${col1[1]},${col1[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
  // right wing
  [[4,0],[4,1],[3,0],[3,1],[3,2],[2,1]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${col2[0]},${col2[1]},${col2[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
  // knot center
  [[2,1]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${knot[0]},${knot[1]},${knot[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
}
function drawDiamond(cx, x, y) {
  const col=[0x44,0xDD,0xFF], shine=[0xFF,0xFF,0xFF], dark=[0x00,0x99,0xCC];
  [[2,0],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[4,2],[1,3],[2,3],[3,3],[2,4]].forEach(([c,r])=>{
    cx.fillStyle=`rgb(${col[0]},${col[1]},${col[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX);
  });
  [[2,0],[1,1]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${shine[0]},${shine[1]},${shine[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
  [[3,3],[2,4]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${dark[0]},${dark[1]},${dark[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
}

const SPRITES = [drawBurger, drawCookie, drawIron, drawBowTie, drawDiamond];
const SPRITE_NAMES = ['Hambúrguer','Bolacha','Ferro','Gravata Borboleta','Diamante'];
const ENEMY_W = 5*PX, ENEMY_H = 5*PX;

// ---- Player ship ----
function drawPlayer(cx, x, y) {
  const col=[0x00,0xFF,0xCC], eng=[0xFF,0x88,0x00];
  [[2,0],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[4,2],[0,3],[4,3]].forEach(([c,r])=>{
    cx.fillStyle=`rgb(${col[0]},${col[1]},${col[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX);
  });
  [[1,3],[2,3],[3,3]].forEach(([c,r])=>{ cx.fillStyle=`rgb(${eng[0]},${eng[1]},${eng[2]})`; cx.fillRect(x+c*PX,y+r*PX,PX,PX); });
}
const PLAYER_W = 5*PX, PLAYER_H = 4*PX;

// ---- Stars background ----
const STARS = Array.from({length:60},()=>({
  x: Math.random()*COLS, y: Math.random()*ROWS,
  s: Math.random()<0.3?2:1,
  b: 0.4+Math.random()*0.6,
  sp: 0.2+Math.random()*0.4
}));
function drawStars() {
  STARS.forEach(st=>{
    st.y += st.sp;
    if(st.y>ROWS){ st.y=0; st.x=Math.random()*COLS; }
    ctx.globalAlpha = st.b;
    ctx.fillStyle='#fff';
    ctx.fillRect(Math.floor(st.x), Math.floor(st.y), st.s, st.s);
  });
  ctx.globalAlpha=1;
}

// ---- Game state ----
let state='menu'; // menu | playing | paused | gameover
let score=0, lives=3, level=0;
let energy=1.0; // 0..1
const ENERGY_DRAIN = 0.00018; // per frame drain

let player = { x: COLS/2 - PLAYER_W/2, y: ROWS-32, vx:0, speed:2.2 };
let bullets=[], enemyBullets=[];
let enemies=[], particles=[];
let keys={}, shootCooldown=0, enemyShootTimer=0;
let waveClearing=false, waveTimer=0;
let flashMsg='', flashTimer=0;

// ---- Enemy formation ----
const COLS_E=7, ROWS_E=3;
const ENEMY_COLS = COLS_E, ENEMY_ROWS = ROWS_E;
function spawnWave() {
  enemies=[];
  const spriteIdx = level % SPRITES.length;
  const spacingX = 28, spacingY = 24;
  const startX = (COLS - ENEMY_COLS*spacingX)/2 + 4;
  const startY = 28;
  for(let r=0;r<ENEMY_ROWS;r++){
    for(let c=0;c<ENEMY_COLS;c++){
      enemies.push({
        x: startX + c*spacingX,
        y: startY + r*spacingY,
        baseX: startX + c*spacingX,
        baseY: startY + r*spacingY,
        row: r, col: c,
        spriteIdx,
        alive: true,
        t: Math.random()*Math.PI*2 // phase offset for zigzag
      });
    }
  }
  waveClearing=false;
  enemyShootTimer = 80 + Math.random()*60;
}

function enemySpeed() { return 0.5 + level*0.22; }

// ---- Particles ----
function spawnParticles(x,y,color) {
  for(let i=0;i<10;i++){
    const ang=Math.random()*Math.PI*2, spd=1+Math.random()*3;
    particles.push({ x,y, vx:Math.cos(ang)*spd, vy:Math.sin(ang)*spd, life:1, color });
  }
}

// ---- HUD ----
function drawHUD() {
  // Score
  ctx.fillStyle='#ffdd00';
  ctx.font='6px "Press Start 2P"';
  ctx.textBaseline='top';
  ctx.fillText('SCORE '+String(score).padStart(6,'0'), 6, 5);
  // Level
  ctx.fillStyle='#aaffee';
  ctx.fillText('FASE '+(level+1), COLS-70, 5);
  // Lives
  for(let i=0;i<lives;i++){
    drawPlayer(ctx, 6+i*18, ROWS-22);
  }
  // Energy bar
  const barW=90, barH=7, barX=COLS/2-barW/2, barY=ROWS-13;
  ctx.fillStyle='#111';
  ctx.fillRect(barX,barY,barW,barH);
  const eColor = energy>0.5?'#00ff88':energy>0.25?'#ffdd00':'#ff3322';
  ctx.fillStyle=eColor;
  ctx.fillRect(barX,barY,Math.floor(barW*energy),barH);
  ctx.strokeStyle='#334';
  ctx.lineWidth=1;
  ctx.strokeRect(barX,barY,barW,barH);
  ctx.fillStyle='#aaa';
  ctx.font='4px "Press Start 2P"';
  ctx.textBaseline='middle';
  ctx.fillText('ENERGIA',barX-46,barY+3);
}

// ---- Flash message ----
function setFlash(msg, dur=90) { flashMsg=msg; flashTimer=dur; }

// ---- Update ----
let frameCount=0;
function update() {
  frameCount++;

  // Player movement
  if(keys['ArrowLeft']||keys['a']) player.x -= player.speed + level*0.1;
  if(keys['ArrowRight']||keys['d']) player.x += player.speed + level*0.1;
  player.x = Math.max(0, Math.min(COLS-PLAYER_W, player.x));

  // Shoot
  if(shootCooldown>0) shootCooldown--;
  if((keys[' ']||keys['z']) && shootCooldown<=0) {
    if(AC.state==='suspended') AC.resume();
    bullets.push({ x: player.x+PLAYER_W/2-1, y: player.y-4, w:2, h:7 });
    playLaser();
    shootCooldown = 10;
  }

  // Move player bullets
  bullets = bullets.filter(b=>b.y+b.h>0);
  bullets.forEach(b=>b.y-=7);

  // Enemy zigzag movement
  const t = frameCount * 0.03;
  const spd = enemySpeed();
  const zigAmp = 14 + level*2;
  enemies.forEach(e=>{
    if(!e.alive)return;
    e.x = e.baseX + Math.sin(t + e.t)*zigAmp;
    e.baseY += spd * 0.012;
    e.y = e.baseY + Math.sin(t*0.5 + e.t)*4;
  });

  // Enemy shoot
  enemyShootTimer--;
  if(enemyShootTimer<=0) {
    const alive = enemies.filter(e=>e.alive);
    if(alive.length>0) {
      const shooter = alive[Math.floor(Math.random()*alive.length)];
      enemyBullets.push({ x:shooter.x+ENEMY_W/2-1, y:shooter.y+ENEMY_H, w:2, h:6 });
      playEnemyShot();
    }
    enemyShootTimer = Math.max(30, 80 - level*5) + Math.random()*40;
  }

  // Move enemy bullets
  enemyBullets = enemyBullets.filter(b=>b.y<ROWS);
  enemyBullets.forEach(b=>b.y+=3+level*0.3);

  // Bullet vs enemy collision
  bullets.forEach(b=>{
    enemies.forEach(e=>{
      if(!e.alive)return;
      if(b.x<e.x+ENEMY_W && b.x+b.w>e.x && b.y<e.y+ENEMY_H && b.y+b.h>e.y) {
        e.alive=false; b.y=-999;
        score += 100 + level*50;
        spawnParticles(e.x+ENEMY_W/2, e.y+ENEMY_H/2, '#ffdd00');
        playExplosion();
      }
    });
  });

  // Enemy reaches player level or enemy bullet hits player
  const playerHit = ()=>{
    spawnParticles(player.x+PLAYER_W/2, player.y+PLAYER_H/2, '#00ffcc');
    playDeath();
    lives--;
    energy=1.0;
    enemyBullets=[];
    if(lives<=0){ endGame(); return; }
    player.x=COLS/2-PLAYER_W/2;
    setFlash('CUIDADO!');
  };

  enemies.forEach(e=>{
    if(!e.alive)return;
    if(e.y+ENEMY_H >= player.y+4) {
      e.alive=false;
      playerHit();
    }
    // contact with player
    if(e.x<player.x+PLAYER_W && e.x+ENEMY_W>player.x && e.y<player.y+PLAYER_H && e.y+ENEMY_H>player.y){
      e.alive=false;
      playerHit();
    }
  });

  // Enemy bullet hits player
  enemyBullets.forEach(b=>{
    if(b.x<player.x+PLAYER_W && b.x+b.w>player.x && b.y<player.y+PLAYER_H && b.y+b.h>player.y){
      b.y=9999;
      playerHit();
    }
  });

  // Energy drain
  energy -= ENERGY_DRAIN;
  if(energy<=0){
    energy=0;
    setFlash('SEM ENERGIA!');
    playerHit();
  }

  // Particles
  particles.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vx*=0.9; p.vy*=0.9; p.life-=0.04; });
  particles = particles.filter(p=>p.life>0);

  // Flash timer
  if(flashTimer>0) flashTimer--;

  // Check wave cleared
  if(!waveClearing && enemies.every(e=>!e.alive)) {
    waveClearing=true;
    waveTimer=90;
    energy=Math.min(1, energy+0.5);
    score += 500 + level*200;
    playLevelUp();
    setFlash('ONDA DESTRUÍDA! +ENERGIA', 80);
  }
  if(waveClearing){
    waveTimer--;
    if(waveTimer<=0){ level++; spawnWave(); }
  }
}

// ---- Draw ----
function draw() {
  ctx.fillStyle='#000';
  ctx.fillRect(0,0,COLS,ROWS);
  drawStars();

  if(state==='playing'||state==='paused') {
    // Enemies
    enemies.forEach(e=>{
      if(!e.alive)return;
      SPRITES[e.spriteIdx](ctx, Math.floor(e.x), Math.floor(e.y));
    });

    // Player bullets
    ctx.fillStyle='#ffff44';
    bullets.forEach(b=>ctx.fillRect(Math.floor(b.x),Math.floor(b.y),b.w,b.h));

    // Enemy bullets
    ctx.fillStyle='#ff4444';
    enemyBullets.forEach(b=>ctx.fillRect(Math.floor(b.x),Math.floor(b.y),b.w,b.h));

    // Particles
    particles.forEach(p=>{
      ctx.globalAlpha=p.life;
      ctx.fillStyle=p.color;
      ctx.fillRect(Math.floor(p.x),Math.floor(p.y),2,2);
    });
    ctx.globalAlpha=1;

    // Player (flicker when just hit)
    drawPlayer(ctx, Math.floor(player.x), Math.floor(player.y));

    drawHUD();

    // Wave name
    ctx.fillStyle='#556688';
    ctx.font='5px "Press Start 2P"';
    ctx.textBaseline='top';
    ctx.fillText(SPRITE_NAMES[level%SPRITES.length], 6, 16);

    // Flash message
    if(flashTimer>0) {
      const alpha = Math.min(1, flashTimer/20);
      ctx.globalAlpha=alpha;
      ctx.fillStyle='#ffdd00';
      ctx.font='7px "Press Start 2P"';
      ctx.textBaseline='middle';
      const tw = ctx.measureText(flashMsg).width;
      ctx.fillText(flashMsg, COLS/2-tw/2, ROWS/2);
      ctx.globalAlpha=1;
    }

    // Pause overlay
    if(state==='paused'){
      ctx.fillStyle='rgba(0,0,0,0.6)';
      ctx.fillRect(0,0,COLS,ROWS);
      ctx.fillStyle='#ffdd00';
      ctx.font='10px "Press Start 2P"';
      ctx.textBaseline='middle';
      const pw=ctx.measureText('PAUSE').width;
      ctx.fillText('PAUSE',COLS/2-pw/2,ROWS/2);
    }
  }
}

// ---- Loop ----
function loop() {
  if(state==='playing') update();
  draw();
  requestAnimationFrame(loop);
}

// ---- Game flow ----
function startGame() {
  if(AC.state==='suspended') AC.resume();
  score=0; lives=3; level=0; energy=1.0;
  bullets=[]; enemyBullets=[]; particles=[];
  player.x=COLS/2-PLAYER_W/2;
  shootCooldown=0; frameCount=0;
  spawnWave();
  state='playing';
  document.getElementById('overlay').classList.remove('active');
}

function endGame() {
  state='gameover';
  const ov=document.getElementById('overlay');
  document.getElementById('overlay-title').textContent='GAME OVER';
  document.getElementById('overlay-sub').textContent='Você foi derrotado pelos invasores!';
  const sc=document.getElementById('overlay-score');
  sc.textContent='SCORE FINAL: '+String(score).padStart(6,'0');
  sc.classList.remove('hidden');
  document.getElementById('btn-start').textContent='JOGAR NOVAMENTE';
  ov.classList.add('active');
}

// ---- Input ----
document.addEventListener('keydown', e=>{
  keys[e.key]=true;
  if(e.key===' ') e.preventDefault();
  if(e.key==='p'||e.key==='P'){
    if(state==='playing') state='paused';
    else if(state==='paused') state='playing';
  }
});
document.addEventListener('keyup', e=>{ keys[e.key]=false; });

document.getElementById('btn-start').addEventListener('click', ()=>{
  document.getElementById('overlay-score').classList.add('hidden');
  document.getElementById('overlay-title').textContent='MEGAMANIA';
  document.getElementById('overlay-sub').textContent='Defenda a galáxia dos invasores pixelados!';
  document.getElementById('btn-start').textContent='JOGAR';
  startGame();
});

// ---- Start render loop ----
loop();
