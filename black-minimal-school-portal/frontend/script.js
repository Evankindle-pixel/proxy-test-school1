const BACKEND_URL = "https://northstar-backend-cs3a.onrender.com";
const pages = document.querySelectorAll(".page");
function showPage(name){
  pages.forEach(p=>p.classList.toggle("active-page",p.id===name));
  document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.classList.contains("nav-link")&&b.dataset.page===name));
  if(name==="games" && !currentGame) startGame("2048");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>showPage(el.dataset.page)));
fetch(`${BACKEND_URL}/api/health`).catch(()=>{});

document.getElementById("search-form").addEventListener("submit",e=>{
  e.preventDefault();const q=document.getElementById("search-input").value.trim();
  if(q) window.open("https://duckduckgo.com/?q="+encodeURIComponent(q),"_blank","noopener");
});

const host=document.getElementById("game-host"), title=document.getElementById("game-title"), desc=document.getElementById("game-description"), help=document.getElementById("game-help");
let currentGame="", cleanupGame=()=>{};
const GAME_FILE_ORIGIN = "https://northstar-school-portal.s3.us-east-2.amazonaws.com";
const embeddedGames = {
  "fnaf": ["Five Nights at Freddy's","Horror / survival game.","Use the game controls. Allow a moment for the game assets to load.","games/fnaf/index.html"],
  "escape-road": ["Escape Road","Driving and escape game.","Use the game's on-screen controls or keyboard. It may take a moment to load.","games/escape-road/index.html"],
  "crossy-road": ["Crossy Road","Arcade crossing game.","Use the game's controls. It may take a moment to load.","games/crossy-road/index.html"],
  "chat-bot-ai": ["Chat Bot AI","Interactive chat extra (not a game).","Do not enter personal information, passwords, or private details.","games/chat-bot-ai/index.html"],
  "bitlife": ["BitLife","Life simulation game.","Allow the Unity game to finish loading. Performance depends on your device.","games/bitlife/index.html"],
  "backrooms": ["Backrooms","Horror / exploration game.","Allow the Unity game to finish loading. Performance depends on your device.","games/backrooms/index.html"],
  "1v1-lol": ["1v1.LoL","Online multiplayer game.","This game may contact its own multiplayer and account services.","games/1v1-lol/index.html"]
};
const gameInfo={
  "2048":["2048","Join matching numbers to reach 2048.","Use arrow keys or swipe to move tiles."],
  snake:["Snake","Collect the dots and avoid hitting the walls or yourself.","Use arrow keys or WASD. On mobile, use the direction buttons."],
  sudoku:["Sudoku","Fill each row, column, and 3×3 box with 1–9.","Select an empty square and enter a number. Check your solution when finished."],
  tetris:["Block Drop","Arrange falling blocks to clear complete rows.","Use ← → to move, ↑ to rotate, ↓ to drop. Space = hard drop."]
};
document.querySelectorAll(".game-choice[data-game]").forEach(b=>b.addEventListener("click",()=>startGame(b.dataset.game)));
document.getElementById("restart-game").addEventListener("click",()=>{
  if(embeddedGames[currentGame]) {
    const frame=host.querySelector("iframe");
    if(frame) frame.src=frame.src;
  } else startGame(currentGame||"2048");
});
document.getElementById("fullscreen-game").addEventListener("click",()=>{
  const target=host.querySelector("iframe") || host.firstElementChild;
  if(target && target.requestFullscreen) target.requestFullscreen().catch(()=>{});
});
function startGame(name){
  cleanupGame();cleanupGame=()=>{};currentGame=name;
  document.querySelectorAll(".game-choice[data-game]").forEach(b=>b.classList.toggle("selected",b.dataset.game===name));
  host.innerHTML="";
  if(embeddedGames[name]){
    const info=embeddedGames[name];
    title.textContent=info[0];desc.textContent=info[1];help.textContent=info[2];
    const frame=document.createElement("iframe");
    frame.className="northstar-game-frame";
    frame.title=info[0];
    frame.src=GAME_FILE_ORIGIN+"/"+info[3];
    frame.loading="eager";
    frame.allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; accelerometer; gyroscope; picture-in-picture";
    frame.setAttribute("allowfullscreen","");
    // Sandboxed on a separate S3 REST origin from the Northstar website origin.
    // This keeps game scripts away from the parent portal while allowing game storage.
    frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups allow-downloads allow-presentation allow-modals");
    host.append(frame);
    return;
  }
  [title.textContent,desc.textContent,help.textContent]=gameInfo[name]; 
  if(name==="2048") init2048(); if(name==="snake") initSnake(); if(name==="sudoku") initSudoku(); if(name==="tetris") initTetris();
}

/* 2048 */
function init2048(){
  let board=Array(16).fill(0),score=0,over=false;
  const wrap=document.createElement("div");wrap.style.textAlign="center";
  const scoreEl=document.createElement("div");scoreEl.className="scoreline";
  const grid=document.createElement("div");grid.className="board2048";wrap.append(scoreEl,grid);host.append(wrap);
  function add(){let empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);if(empty.length)board[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4;}
  function draw(){scoreEl.textContent=`Score: ${score}`;grid.innerHTML="";board.forEach(v=>{let c=document.createElement("div");c.className="tile2048"+(v?" v"+v:"");c.textContent=v||"";grid.append(c)});if(!canMove())over=true;if(over)scoreEl.textContent+= "  ·  Game over";}
  function canMove(){if(board.includes(0))return true;for(let r=0;r<4;r++)for(let c=0;c<4;c++){let i=r*4+c;if(c<3&&board[i]===board[i+1]||r<3&&board[i]===board[i+4])return true}return false}
  function move(dir){if(over)return;let old=board.slice();for(let n=0;n<4;n++){let ids=dir==="left"?[0,1,2,3].map(c=>n*4+c):dir==="right"?[3,2,1,0].map(c=>n*4+c):dir==="up"?[0,1,2,3].map(r=>r*4+n):[3,2,1,0].map(r=>r*4+n);let vals=ids.map(i=>board[i]).filter(Boolean),out=[];for(let i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);score+=vals[i]*2;i++}else out.push(vals[i])}while(out.length<4)out.push(0);ids.forEach((id,i)=>board[id]=out[i])}if(board.some((v,i)=>v!==old[i])){add();draw()}}
  const key=e=>{let d={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"}[e.key];if(d){e.preventDefault();move(d)}};window.addEventListener("keydown",key);
  let sx=0,sy=0;grid.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});grid.addEventListener("touchend",e=>{let dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>25)move(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"))});
  add();add();draw();cleanupGame=()=>window.removeEventListener("keydown",key);
}

/* Snake */
function initSnake(){
  const wrap=document.createElement("div");wrap.className="snake-wrap";
  const score=document.createElement("div");score.className="scoreline";const canvas=document.createElement("canvas");canvas.width=360;canvas.height=360;canvas.className="snake-canvas";
  const actions=document.createElement("div");actions.className="game-actions";
  [["↑","up"],["←","left"],["↓","down"],["→","right"]].forEach(([t,d])=>{let b=document.createElement("button");b.textContent=t;b.onclick=()=>setDir(d);actions.append(b)});
  wrap.append(score,canvas,actions);host.append(wrap);const ctx=canvas.getContext("2d"),size=18;let snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}],dir="right",next="right",food={x:13,y:9},points=0,dead=false,timer;
  function setDir(d){if((d==="left"&&dir!=="right")||(d==="right"&&dir!=="left")||(d==="up"&&dir!=="down")||(d==="down"&&dir!=="up"))next=d}
  function draw(){ctx.fillStyle="#111821";ctx.fillRect(0,0,360,360);ctx.fillStyle="#d7e0ed";snake.forEach((p,i)=>{ctx.fillStyle=i?"#91a2b9":"#e5edf7";ctx.fillRect(p.x*size+1,p.y*size+1,size-2,size-2)});ctx.fillStyle="#d7a46e";ctx.fillRect(food.x*size+2,food.y*size+2,size-4,size-4);score.textContent=`Score: ${points}${dead?"  ·  Game over":""}`}
  function tick(){if(dead)return;dir=next;let h={...snake[0]};if(dir==="left")h.x--;if(dir==="right")h.x++;if(dir==="up")h.y--;if(dir==="down")h.y++;let ate=h.x===food.x&&h.y===food.y;if(h.x<0||h.x>=20||h.y<0||h.y>=20||snake.some((p,i)=>i<(ate?snake.length:snake.length-1)&&p.x===h.x&&p.y===h.y)){dead=true;draw();return}snake.unshift(h);if(ate){points++;do{food={x:Math.floor(Math.random()*20),y:Math.floor(Math.random()*20)}}while(snake.some(p=>p.x===food.x&&p.y===food.y))}else snake.pop();draw()}
  const key=e=>{let d={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",a:"left",d:"right",w:"up",s:"down"}[e.key];if(d){e.preventDefault();setDir(d)}};window.addEventListener("keydown",key);draw();timer=setInterval(tick,115);cleanupGame=()=>{clearInterval(timer);window.removeEventListener("keydown",key)};
}

/* Sudoku */
function initSudoku(){
  const wrap=document.createElement("div");wrap.className="sudoku-wrap";const grid=document.createElement("div");grid.className="sudoku-grid";const actions=document.createElement("div");actions.className="sudoku-actions";const status=document.createElement("span");status.textContent="New puzzle";const check=document.createElement("button");check.className="secondary-button";check.textContent="Check answers";actions.append(status,check);wrap.append(grid,actions);host.append(wrap);
  const puzzle=[
    "530070000","600195000","098000060","800060003","400803001","700020006","060000280","000419005","000080079"
  ];
  const solution=[
    "534678912","672195348","198342567","859761423","426853791","713924856","961537284","287419635","345286179"
  ];
  let inputs=[];
  puzzle.forEach((row,r)=>[...row].forEach((v,c)=>{let inp=document.createElement("input");inp.className="sudoku-cell"+(v!=="0"?" given":"");inp.inputMode="numeric";inp.maxLength=1;inp.value=v==="0"?"":v;inp.disabled=v!=="0";inp.setAttribute("aria-label",`Row ${r+1}, column ${c+1}`);inp.addEventListener("input",()=>{inp.value=inp.value.replace(/[^1-9]/g,"").slice(0,1);inp.classList.remove("wrong")});grid.append(inp);inputs.push(inp)}));
  check.onclick=()=>{let correct=true;inputs.forEach((inp,i)=>{let ok=inp.value===solution[Math.floor(i/9)][i%9];if(!ok)correct=false;inp.style.background=ok?"#20372f":"#47282c"});status.textContent=correct?"Puzzle completed!":"Some squares are incorrect or empty.";};
}

/* Block Drop / Tetris-style */
function initTetris(){
  const wrap=document.createElement("div");wrap.className="tetris-wrap";const canvas=document.createElement("canvas");canvas.width=240;canvas.height=400;canvas.className="tetris-canvas";const side=document.createElement("div");side.className="tetris-side";side.innerHTML="<strong>Score</strong><div id='tetris-score'>0</div><br>← → Move<br>↑ Rotate<br>↓ Faster<br>Space Drop";wrap.append(canvas,side);host.append(wrap);const ctx=canvas.getContext("2d"),cols=12,rows=20,cell=20;let grid=Array.from({length:rows},()=>Array(cols).fill(0)),score=0,drop=0,last=0,raf,dead=false;
  const shapes=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
  let piece;function spawn(){let s=shapes[Math.floor(Math.random()*shapes.length)];piece={shape:s.map(r=>r.slice()),x:Math.floor(cols/2)-Math.ceil(s[0].length/2),y:0};if(collide(piece.x,piece.y,piece.shape))dead=true}
  function collide(x,y,s){return s.some((r,dy)=>r.some((v,dx)=>v&&(x+dx<0||x+dx>=cols||y+dy>=rows||(y+dy>=0&&grid[y+dy][x+dx]))))}
  function merge(){piece.shape.forEach((r,dy)=>r.forEach((v,dx)=>{if(v&&piece.y+dy>=0)grid[piece.y+dy][piece.x+dx]=1}));let kept=grid.filter(r=>r.some(v=>!v));let cleared=rows-kept.length;if(cleared){score+=([0,100,300,500,800][cleared]||1000);while(kept.length<rows)kept.unshift(Array(cols).fill(0))}grid=kept;document.getElementById("tetris-score").textContent=score;spawn()}
  function draw(){ctx.fillStyle="#111821";ctx.fillRect(0,0,240,400);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x])block(x,y,"#8295b2");if(piece)piece.shape.forEach((r,dy)=>r.forEach((v,dx)=>{if(v)block(piece.x+dx,piece.y+dy,"#dce5f2")}));if(dead){ctx.fillStyle="rgba(0,0,0,.65)";ctx.fillRect(0,0,240,400);ctx.fillStyle="white";ctx.font="bold 18px sans-serif";ctx.textAlign="center";ctx.fillText("Game over",120,200)}}
  function block(x,y,color){ctx.fillStyle=color;ctx.fillRect(x*cell+1,y*cell+1,cell-2,cell-2)}
  function rotate(s){return s[0].map((_,i)=>s.map(row=>row[i]).reverse())}
  function key(e){if(dead)return;if(["ArrowLeft","ArrowRight","ArrowDown","ArrowUp"," "].includes(e.key))e.preventDefault();if(e.key==="ArrowLeft"&&!collide(piece.x-1,piece.y,piece.shape))piece.x--;if(e.key==="ArrowRight"&&!collide(piece.x+1,piece.y,piece.shape))piece.x++;if(e.key==="ArrowDown"){if(!collide(piece.x,piece.y+1,piece.shape))piece.y++;else merge()}if(e.key==="ArrowUp"){let s=rotate(piece.shape);if(!collide(piece.x,piece.y,s))piece.shape=s}if(e.key===" "){while(!collide(piece.x,piece.y+1,piece.shape))piece.y++;merge()}draw()}
  function loop(t=0){let dt=t-last;last=t;drop+=dt;if(drop>550&&!dead){if(!collide(piece.x,piece.y+1,piece.shape))piece.y++;else merge();drop=0}draw();if(!dead)raf=requestAnimationFrame(loop)}
  window.addEventListener("keydown",key);spawn();draw();raf=requestAnimationFrame(loop);cleanupGame=()=>{cancelAnimationFrame(raf);window.removeEventListener("keydown",key)};
}
startGame("2048");
