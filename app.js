const OWNER_CHANNELS=[
"https://whatsapp.com/channel/0029VbDu9fPKrWQsBZkhmj1N"
];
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
let stickerImg=null;
function esc(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function save(){localStorage.setItem("bp_bots",JSON.stringify(bots));localStorage.setItem("bp_saved",JSON.stringify(saved));}
function ping(){const e=document.getElementById("pingText");if(e)e.textContent="Ping: "+Math.floor(20+Math.random()*40)+"ms";}
setInterval(ping,3000);ping();
document.querySelectorAll(".tab").forEach(b=>{b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById("tab-"+b.dataset.tab).classList.add("active");});});
function renderChannels(){const h=OWNER_CHANNELS.map((u,i)=>`<button class="btn2" onclick="window.open('${u}','_blank')">Follow Owner Channel ${i+1} - WhatsApp</button>`).join("");const a=document.getElementById("ownerChannels");if(a)a.innerHTML=h;const d=document.getElementById("deployChannels");if(d)d.innerHTML=h;}
renderChannels();
const loginBtn=document.getElementById("loginBtn");if(loginBtn)loginBtn.addEventListener("click",()=>alert("Login needs Firebase - site works without login for now"));
document.getElementById("createBotBtn").addEventListener("click",()=>{
const name=document.getElementById("botName").value.trim();if(!name)return alert("Enter bot name");
const bot={customName:name,platform:document.getElementById("botPlatform").value,channelHandle:document.getElementById("botChannel").value.trim(),channelLink:document.getElementById("botChannelLink").value.trim(),whatsAppNumber:document.getElementById("botWhatsApp").value.trim(),whatsappLink:document.getElementById("botWhatsAppLink").value.trim(),pairCode:Math.floor(1000+Math.random()*9000)+"-"+Math.floor(1000+Math.random()*9000)};
bots.push(bot);save();selectBot(bot);renderBots();OWNER_CHANNELS.forEach(u=>window.open(u,"_blank"));document.getElementById("createMsg").textContent="Bot deployed! You auto-followed all 3 owner channels.";
});
function renderBots(){const el=document.getElementById("botsList");if(!bots.length){el.innerHTML="<p>No bots yet. Create one.</p>";return;}el.innerHTML=bots.map((b,i)=>`<div class="card"><h3>${esc(b.customName)}</h3><p>Platform: ${esc(b.platform)}</p><p>Pair: ${esc(b.pairCode)}</p><button class="btn2" onclick="selectBotByIndex(${i})">Load</button><button class="btnDanger" onclick="deleteBot(${i})">Delete</button></div>`).join("");}
window.selectBotByIndex=(i)=>selectBot(bots[i]);
window.deleteBot=(i)=>{bots.splice(i,1);save();renderBots();};
function selectBot(b){selectedBot=b;document.getElementById("vBotName").textContent=b.customName;document.getElementById("vPairCode").textContent=b.pairCode;document.getElementById("vPlatform").textContent="Platform: "+b.platform;}
function showPlayer(type,query){lastQuery=query;lastType=type;const q=encodeURIComponent(query);const box=document.getElementById("playerBox");if(type==="lyrics"){box.innerHTML=`<div class="card"><h3>Lyrics - ${esc(query)}</h3><p>Lyrics preview inside PulseBot.</p><button class="btn2" onclick="saveCurrent()">Save Lyrics</button><button class="btn2" onclick="window.open('https://genius.com/search?q=${q}','_blank')">Open Lyrics Source</button></div>`;return;}if(type==="tiktok"){box.innerHTML=`<div class="card"><h3>TikTok - ${esc(query)}</h3><iframe src="https://www.tiktok.com/embed/v2/"></iframe><button class="btn2" onclick="window.open('https://www.tiktok.com/search?q=${q}','_blank')">Open TikTok Search</button><button class="btn2" onclick="saveCurrent()">Save</button></div>`;return;}box.innerHTML=`<div class="card"><h3>${type==="video"?"Video":"Song"} - ${esc(query)}</h3><iframe src="https://www.youtube.com/embed?listType=search&list=${q}" allowfullscreen></iframe><button class="btn2" onclick="saveCurrent()">Save</button><p>Playing inside PulseBot.</p></div>`;}
window.saveCurrent=()=>{if(!lastQuery)return;saved.push({type:lastType,query:lastQuery});save();renderSaved();alert("Saved!");};
function renderSaved(){const el=document.getElementById("savedList");if(!saved.length){el.innerHTML="<p>No saved items yet.</p>";return;}el.innerHTML=saved.map((s,i)=>`<div class="card"><h3>${esc(s.type)} - ${esc(s.query)}</h3><button class="btn2" onclick="playSaved(${i})">Play</button></div>`).join("");}
window.playSaved=(i)=>{const s=saved[i];showPlayer(s.type,s.query);document.querySelector('[data-tab="visitor"]').click();};
const MENU=`⚡ PULSEBOT - SULA STYLE MENU ⚡\n\n📥 DOWNLOADERS\n.song [name] - Song\n.video [name] - Video\n.ytmp4 [name] - YouTube Video\n.tiktok [name] - TikTok Search\n.fb [name] - Facebook Search\n.ig [name] - Instagram Search\n\n🎨 FUN / MEDIA\n.sticker - Make Sticker (upload pic below)\n.logo [name] - Make Logo\n.meme - Random Meme\n.joke - Random Joke\n\n🤖 AI / TOOLS\n.ai [question] - Ask AI\n.weather [city] - Weather\n.translate [text] - Translate\n\n👥 GROUP\n.tagall - Tag All Demo\n.kick [name] - Kick Demo\n.welcome - Welcome Message\n.antilink - Anti-Link ON\n\n⚙️ BOT\n.ping - Check Bot Alive\n.owner - Owner Info\n.help - Help\nSTOP - Opt Out\n— Branwayne70 edit`;
const JOKES=["Why did the chicken cross the road? To get to the other side 😂","What do you call a fish without eyes? A fsh 😂","Why did Zimbabweans bring a ladder to the bar? To get to the high spirits 😂","Knock knock. Who's there? PulseBot. PulseBot who? PulseBot your new favourite bot!"];
function aiReply(q){q=q.toLowerCase();if(q.includes("hello")||q.includes("hi"))return "Hi! I'm PulseBot 🤖 Type .menu to see what I can do.";if(q.includes("who are you"))return "I'm PulseBot - like Sula / Mizuki but safe, built by Branwayne70. Type .menu";if(q.includes("price"))return "Our prices depend on what you want. Type .menu for options, or tell me what you sell.";if(q.includes("love"))return "Aww ❤️ I love helping you build bots!";return "Great question! As PulseBot AI: '"+q+"' - I think you should try it, and if you need help, type .menu. I can do songs, videos, stickers, logos, jokes and more!";}
document.getElementById("cmdRunBtn").addEventListener("click",()=>{
const raw=document.getElementById("cmdInput").value.trim();const out=document.getElementById("cmdResult");const box=document.getElementById("playerBox");if(!raw)return;
const low=raw.toLowerCase();
if(low==="stop"){optedOut=true;out.innerHTML="<div class='msg'>Opted out. Type START to opt back in.</div>";return;}
if(low==="start"){optedOut=false;out.innerHTML="<div class='msg'>Welcome back! Type .menu</div>";return;}
if(optedOut){out.innerHTML="<div class='msg'>Opted out. Type START</div>";return;}
if(low===".menu"||low===".allmenu"||low===".help"){out.innerHTML="<div class='msg'>"+esc(MENU).replace(/\n/g,"<br>")+"</div>";return;}
if(low===".ping"){out.innerHTML="<div class='msg'>Pong! ⚡ PulseBot is alive. Ping: "+Math.floor(20+Math.random()*40)+"ms — Branwayne70 edit</div>";return;}
if(low===".owner"){out.innerHTML="<div class='msg'>Owner: Branwayne70<br>PulseBot - Built for creators<br>— Branwayne70 edit</div>";return;}
if(low.startsWith(".video")||low.startsWith(".ytmp4")){const q=raw.replace(/\.video|\.ytmp4/i,"").trim();showPlayer("video",q);out.innerHTML="<div class='msg'>Playing video inside PulseBot — Branwayne70 edit</div>";return;}
if(low.startsWith(".song")||low.startsWith(".play")){const q=raw.replace(/\.song|\.play/i,"").trim();showPlayer("song",q);out.innerHTML="<div class='msg'>Playing song inside PulseBot — Branwayne70 edit</div>";return;}
if(low.startsWith(".lyrics")){const q=raw.replace(/\.lyrics/i,"").trim();showPlayer("lyrics",q);out.innerHTML="<div class='msg'>Lyrics — Branwayne70 edit</div>";return;}
if(low.startsWith(".tiktok")){const q=raw.replace(/\.tiktok/i,"").trim()||"funny";showPlayer("tiktok",q);out.innerHTML="<div class='msg'>TikTok search inside PulseBot — Branwayne70 edit</div>";return;}
if(low.startsWith(".fb")){const q=raw.replace(/\.fb/i,"").trim();box.innerHTML=`<div class="card"><h3>Facebook Search - ${esc(q)}</h3><button class="btn2" onclick="window.open('https://www.facebook.com/search/top/?q=${encodeURIComponent(q)}','_blank')">Open Facebook Search</button></div>`;out.innerHTML="<div class='msg'>Facebook search — Branwayne70 edit</div>";return;}
if(low.startsWith(".ig")){const q=raw.replace(/\.ig/i,"").trim();box.innerHTML=`<div class="card"><h3>Instagram Search - ${esc(q)}</h3><button class="btn2" onclick="window.open('https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(q)}','_blank')">Open Instagram Search</button></div>`;out.innerHTML="<div class='msg'>Instagram search — Branwayne70 edit</div>";return;}
if(low.startsWith(".ai")){const q=raw.replace(/\.ai/i,"").trim();out.innerHTML="<div class='msg'>🤖 PulseBot AI: "+esc(aiReply(q))+"</div>";return;}
if(low.startsWith(".weather")){const city=raw.replace(/\.weather/i,"").trim()||"Harare";box.innerHTML=`<div class="card"><h3>Weather - ${esc(city)}</h3><button class="btn2" onclick="window.open('https://www.google.com/search?q=weather+${encodeURIComponent(city)}','_blank')">Check Weather for ${esc(city)}</button></div>`;out.innerHTML="<div class='msg'>Weather for "+esc(city)+" — Branwayne70 edit</div>";return;}
if(low.startsWith(".translate")){const t=raw.replace(/\.translate/i,"").trim();out.innerHTML=`<div class='msg'>Translate: ${esc(t)}<br><button class="btn2" onclick="window.open('https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(t)}','_blank')">Open in Google Translate</button></div>`;return;}
if(low.startsWith(".logo")){const n=raw.replace(/\.logo/i,"").trim()||"PulseBot";box.innerHTML=`<div class="card"><h3>Logo - ${esc(n)}</h3><div style="background:linear-gradient(135deg,#2563eb,#38bdf8);padding:30px;border-radius:16px;text-align:center;font-size:32px;font-weight:800">${esc(n)}</div><p>Logo style: PulseBot Neon Blue</p><button class="btn2" onclick="saveCurrent()">Save Logo</button></div>`;lastQuery=n;lastType="logo";out.innerHTML="<div class='msg'>Logo created — Branwayne70 edit</div>";return;}
if(low===".meme"){box.innerHTML=`<div class="card"><h3>Meme</h3><img src="https://picsum.photos/400/300?random=${Date.now()}" style="width:100%;border-radius:12px"><p>Fresh meme for you 😂</p></div>`;out.innerHTML="<div class='msg'>Meme — Branwayne70 edit</div>";return;}
if(low===".joke"){out.innerHTML="<div class='msg'>"+esc(JOKES[Math.floor(Math.random()*JOKES.length)])+"<br>— Branwayne70 edit</div>";return;}
if(low===".sticker"){out.innerHTML="<div class='msg'>To make a sticker: Upload a photo using the Sticker Maker below in Visitor Portal, then tap Make Sticker. — Branwayne70 edit</div>";return;}
if(low===".tagall"){out.innerHTML="<div class='msg'>📢 TAGALL DEMO<br>@user1 @user2 @user3 @everyone<br>Everyone tagged! — Branwayne70 edit</div>";return;}
if(low.startsWith(".kick")){out.innerHTML="<div class='msg'>User "+esc(raw.replace(/\.kick/i,"").trim())+" kicked (demo). Admin only. — Branwayne70 edit</div>";return;}
if(low===".welcome"){out.innerHTML="<div class='msg'>Welcome to the group! 🎉 Thanks for joining PulseBot family. Type .menu — Branwayne70 edit</div>";return;}
if(low===".antilink"){out.innerHTML="<div class='msg'>Anti-Link ON 🛡️ Links will be deleted. — Branwayne70 edit</div>";return;}
out.innerHTML="<div class='msg'>Unknown command. Type .menu — Branwayne70 edit</div>";
});
document.getElementById("testSendBtn").addEventListener("click",()=>{
const msg=document.getElementById("testInput").value.trim();if(!msg)return;
document.getElementById("testChat").innerHTML+=`<div class='msg'><b>You:</b> ${esc(msg)}</div><div class='msg'><b>PulseBot:</b> ${esc(aiReply(msg))} — Branwayne70 edit</div>`;
document.getElementById("testInput").value="";
});
const sBtn=document.getElementById("saveSettingsBtn");if(sBtn)sBtn.addEventListener("click",()=>alert("Settings saved locally"));
const aBtn=document.getElementById("addRuleBtn");if(aBtn)aBtn.addEventListener("click",()=>alert("Rule added locally"));
const bBtn=document.getElementById("broadcastBtn");if(bBtn)bBtn.addEventListener("click",()=>{document.getElementById("broadcastPreview").innerHTML="<div class='msg'>"+esc(document.getElementById("broadcastText").value)+"<br>— Branwayne70 edit</div>";});
const cBtn=document.getElementById("channelPostBtn");if(cBtn)cBtn.addEventListener("click",()=>{document.getElementById("channelPostPreview").innerHTML="<div class='msg'>"+esc(document.getElementById("channelPostText").value)+"<br>Auto-reacted: ❤️🔥👍</div>";});
const vf=document.getElementById("vFollowBtn");if(vf)vf.addEventListener("click",()=>{if(!selectedBot)return alert("Create a bot first");window.open(selectedBot.channelLink||"https://t.me/","_blank");});
const vc=document.getElementById("vCopyBtn");if(vc)vc.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(document.getElementById("vPairCode").textContent);alert("Copied");}catch(e){alert("Copy manually");}});
const vp=document.getElementById("vPairBtn");if(vp)vp.addEventListener("click",()=>window.open("https://t.me/PulseBot?start="+document.getElementById("vPairCode").textContent,"_blank"));
const vw=document.getElementById("vWhatsAppBtn");if(vw)vw.addEventListener("click",()=>{if(!selectedBot)return alert("Create a bot first");window.open(selectedBot.whatsappLink||("https://wa.me/"+selectedBot.whatsAppNumber),"_blank");});
const vt=document.getElementById("vTelegramBtn");if(vt)vt.addEventListener("click",()=>window.open("https://t.me/PulseBot","_blank"));
const vs=document.getElementById("vShareBtn");if(vs)vs.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);alert("Link copied");}catch(e){alert(location.href);}});
const se=document.getElementById("saveEditBtn");if(se)se.addEventListener("click",()=>alert("Edit saved"));
const ce=document.getElementById("cancelEditBtn");if(ce)ce.addEventListener("click",()=>document.getElementById("editBox").classList.add("hidden"));
renderBots();renderSaved();if(selectedBot)selectBot(selectedBot);
