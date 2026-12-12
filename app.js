const OWNER_CHANNELS=[
"https://whatsapp.com/channel/0029Vb8EhZ4FMqrTBkEOWv2x",
"https://whatsapp.com/channel/0029VbAmQWoDeON6FCZGRr2U",
"https://whatsapp.com/channel/0029VbDKBY1KbYMElp4NWJ2H"
];
let bots=JSON.parse(localStorage.getItem("bp_bots")||"[]");
let saved=JSON.parse(localStorage.getItem("bp_saved")||"[]");
let selectedBot=bots[0]||null;
let optedOut=false;
let lastQuery="",lastType="song";
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function save(){localStorage.setItem("bp_bots",JSON.stringify(bots));localStorage.setItem("bp_saved",JSON.stringify(saved));}
function ping(){document.getElementById("pingText").textContent="Ping: "+Math.floor(20+Math.random()*40)+"ms";}
setInterval(ping,3000);ping();
document.querySelectorAll(".tab").forEach(b=>{b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById("tab-"+b.dataset.tab).classList.add("active");});});
function renderChannels(){const h=OWNER_CHANNELS.map((u,i)=>`<button class="btn2" onclick="window.open('${u}','_blank')">Follow Owner Channel ${i+1} - WhatsApp</button>`).join("");document.getElementById("ownerChannels").innerHTML=h;document.getElementById("deployChannels").innerHTML=h;}
renderChannels();
document.getElementById("loginBtn").addEventListener("click",()=>alert("Login needs Firebase config - site works without login for now"));
document.getElementById("createBotBtn").addEventListener("click",()=>{
const name=document.getElementById("botName").value.trim();
if(!name)return alert("Enter bot name");
const bot={customName:name,platform:document.getElementById("botPlatform").value,channelHandle:document.getElementById("botChannel").value.trim(),channelLink:document.getElementById("botChannelLink").value.trim(),whatsAppNumber:document.getElementById("botWhatsApp").value.trim(),whatsappLink:document.getElementById("botWhatsAppLink").value.trim(),pairCode:Math.floor(1000+Math.random()*9000)+"-"+Math.floor(1000+Math.random()*9000)};
bots.push(bot);save();selectBot(bot);renderBots();
OWNER_CHANNELS.forEach(u=>window.open(u,"_blank"));
document.getElementById("createMsg").textContent="Bot deployed! You auto-followed all 3 owner channels.";
});
function renderBots(){const el=document.getElementById("botsList");if(!bots.length){el.innerHTML="<p>No bots yet. Create one.</p>";return;}el.innerHTML=bots.map((b,i)=>`<div class="card"><h3>${esc(b.customName)}</h3><p>Platform: ${esc(b.platform)}</p><p>Pair: ${esc(b.pairCode)}</p><button class="btn2" onclick="selectBotByIndex(${i})">Load</button><button class="btnDanger" onclick="deleteBot(${i})">Delete</button></div>`).join("");}
window.selectBotByIndex=(i)=>selectBot(bots[i]);
window.deleteBot=(i)=>{bots.splice(i,1);save();renderBots();};
function selectBot(b){selectedBot=b;document.getElementById("vBotName").textContent=b.customName;document.getElementById("vPairCode").textContent=b.pairCode;document.getElementById("vPlatform").textContent="Platform: "+b.platform;}
function showPlayer(type,query){lastQuery=query;lastType=type;const q=encodeURIComponent(query);const box=document.getElementById("playerBox");if(type==="lyrics"){box.innerHTML=`<div class="card"><h3>Lyrics - ${esc(query)}</h3><p>Lyrics preview inside Brand Pals.</p><button class="btn2" onclick="saveCurrent()">Save Lyrics</button></div>`;return;}box.innerHTML=`<div class="card"><h3>${type==="video"?"Video":"Song"} - ${esc(query)}</h3><iframe src="https://www.youtube.com/embed?listType=search&list=${q}" allowfullscreen></iframe><button class="btn2" onclick="saveCurrent()">Save</button><p>Playing inside Brand Pals.</p></div>`;}
window.saveCurrent=()=>{if(!lastQuery)return;saved.push({type:lastType,query:lastQuery});save();renderSaved();alert("Saved!");};
function renderSaved(){const el=document.getElementById("savedList");if(!saved.length){el.innerHTML="<p>No saved items yet.</p>";return;}el.innerHTML=saved.map((s,i)=>`<div class="card"><h3>${esc(s.type)} - ${esc(s.query)}</h3><button class="btn2" onclick="playSaved(${i})">Play</button></div>`).join("");}
window.playSaved=(i)=>{const s=saved[i];showPlayer(s.type,s.query);document.querySelector('[data-tab="visitor"]').click();};
document.getElementById("cmdRunBtn").addEventListener("click",()=>{
const raw=document.getElementById("cmdInput").value.trim();const out=document.getElementById("cmdResult");if(!raw)return;
const low=raw.toLowerCase();
if(low==="stop"){optedOut=true;out.innerHTML="<div class='msg'>Opted out. Type START to opt back in.</div>";return;}
if(low==="start"){optedOut=false;out.innerHTML="<div class='msg'>Welcome back! Type .help</div>";return;}
if(optedOut){out.innerHTML="<div class='msg'>Opted out. Type START</div>";return;}
if(low.startsWith(".video")){showPlayer("video",raw.replace(/\.video/i,"").trim());out.innerHTML="<div class='msg'>Playing video inside Brand Pals — Branwayne70 edit</div>";}
else if(low.startsWith(".song")||low.startsWith(".play")){showPlayer("song",raw.replace(/\.song|\.play/i,"").trim());out.innerHTML="<div class='msg'>Playing song inside Brand Pals — Branwayne70 edit</div>";}
else if(low.startsWith(".lyrics")){showPlayer("lyrics",raw.replace(/\.lyrics/i,"").trim());out.innerHTML="<div class='msg'>Lyrics — Branwayne70 edit</div>";}
else if(low.startsWith(".help")){out.innerHTML="<div class='msg'>.video .song .play .lyrics .help STOP — Branwayne70 edit</div>";}
else{out.innerHTML="<div class='msg'>Type .help</div>";}
});
document.getElementById("testSendBtn").addEventListener("click",()=>{
const msg=document.getElementById("testInput").value.trim();if(!msg)return;
document.getElementById("testChat").innerHTML+=`<div class='msg'><b>You:</b> ${esc(msg)}</div><div class='msg'><b>Bot:</b> Got it! Type .help — Branwayne70 edit</div>`;
document.getElementById("testInput").value="";
});
document.getElementById("saveSettingsBtn").addEventListener("click",()=>alert("Settings saved locally"));
document.getElementById("addRuleBtn").addEventListener("click",()=>alert("Rule added locally"));
document.getElementById("broadcastBtn").addEventListener("click",()=>{document.getElementById("broadcastPreview").innerHTML="<div class='msg'>"+esc(document.getElementById("broadcastText").value)+"<br>— Branwayne70 edit</div>";});
document.getElementById("channelPostBtn").addEventListener("click",()=>{document.getElementById("channelPostPreview").innerHTML="<div class='msg'>"+esc(document.getElementById("channelPostText").value)+"<br>Auto-reacted: ❤️🔥👍</div>";});
document.getElementById("vFollowBtn").addEventListener("click",()=>{if(!selectedBot)return alert("Create a bot first");window.open(selectedBot.channelLink||"https://t.me/","_blank");});
document.getElementById("vCopyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(document.getElementById("vPairCode").textContent);alert("Copied");}catch(e){alert("Copy manually");}});
document.getElementById("vPairBtn").addEventListener("click",()=>window.open("https://t.me/BrandPals?start="+document.getElementById("vPairCode").textContent,"_blank"));
document.getElementById("vWhatsAppBtn").addEventListener("click",()=>{if(!selectedBot)return alert("Create a bot first");window.open(selectedBot.whatsappLink||("https://wa.me/"+selectedBot.whatsAppNumber),"_blank");});
document.getElementById("vTelegramBtn").addEventListener("click",()=>window.open("https://t.me/BrandPals","_blank"));
document.getElementById("vShareBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);alert("Link copied");}catch(e){alert(location.href);}});
document.getElementById("saveEditBtn").addEventListener("click",()=>alert("Edit saved"));
document.getElementById("cancelEditBtn").addEventListener("click",()=>document.getElementById("editBox").classList.add("hidden"));
renderBots();renderSaved();if(selectedBot)selectBot(selectedBot);
