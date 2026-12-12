let auth=null,db=null,firebaseReady=false;
let currentUser=null;
let settings={watermarkEnabled:true,awayMode:false,videoEnabled:true,songEnabled:true,lyricsEnabled:true,autoReact:true,autoReaction:"❤️🔥👍",channelJoinGate:false,customerAwayText:"Thanks for messaging. We are away, we will reply soon.",friendAwayText:"Hey, I'm away right now. Will reply soon."};
let bots=JSON.parse(localStorage.getItem("pulsebot_bots")||"[]");
let selectedBot=bots[0]||null;
let rules=JSON.parse(localStorage.getItem("pulsebot_rules")||"[]");
let saved=JSON.parse(localStorage.getItem("pulsebot_saved")||"[]");
let optedOut=localStorage.getItem("pulsebot_opted_out")==="1";
let editingIndex=-1;
let cloudUnsub=null;
let lastQuery="";
let lastType="song";
const WATERMARK="— Branwayne70 edit";
const BOT_USERNAME=(window.PULSEBOT_TELEGRAM_USERNAME||"BrandPals").replace("@","");
const OWNER_CHANNELS=window.PULSEBOT_OWNER_CHANNELS||[];
function ping(){const s=performance.now();requestAnimationFrame(()=>{const ms=Math.max(1,Math.round(performance.now()-s));document.getElementById("pingText").textContent="Ping: "+ms+"ms";});}
setInterval(ping,3000);ping();
function isConfigValid(c){return c&&c.apiKey&&!c.apiKey.includes("PASTE");}
try{const cfg=window.PULSEBOT_FIREBASE_CONFIG;if(isConfigValid(cfg)){firebase.initializeApp(cfg);auth=firebase.auth();db=firebase.firestore();firebaseReady=true;}else{document.getElementById("configWarning").classList.remove("hidden");}}catch(e){document.getElementById("configWarning").classList.remove("hidden");}
function applyWatermark(t){if(!settings.watermarkEnabled)return t;if(String(t).trim().endsWith(WATERMARK))return t;return t+"\n"+WATERMARK;}
function applyCaption(t){if(!settings.watermarkEnabled)return t;if(String(t).includes(WATERMARK))return t;const full=t+"\n"+WATERMARK;return full.length>1024?t.slice(0,1024-WATERMARK.length-1)+"\n"+WATERMARK:full;}
function escapeHtml(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function cleanPhone(p){return String(p||"").replace(/\D/g,"");}
function platformLabel(p){return p==="whatsapp"?"WhatsApp":p==="both"?"Telegram + WhatsApp":"Telegram";}
function whatsappLink(bot,msg){const num=cleanPhone(bot?.whatsAppNumber||bot?.whatsappNumber||"");if(bot?.whatsappLink&&bot.whatsappLink.includes("chat.whatsapp.com"))return bot.whatsappLink;if(num)return "https://wa.me/"+num+"?text="+encodeURIComponent(msg||("Hi "+(bot?.customName||"")+"! My Pair Code: "+(bot?.pairCode||"")));return "https://wa.me/?text="+encodeURIComponent(msg||"Hi!");}
function telegramLink(bot){if(bot?.channelLink)return bot.channelLink;return "https://t.me/"+BOT_USERNAME+"?start="+encodeURIComponent(bot?.pairCode||"");}
function saveLocal(){localStorage.setItem("pulsebot_bots",JSON.stringify(bots));localStorage.setItem("pulsebot_rules",JSON.stringify(rules));localStorage.setItem("pulsebot_settings",JSON.stringify(settings));localStorage.setItem("pulsebot_opted_out",optedOut?"1":"0");localStorage.setItem("pulsebot_saved",JSON.stringify(saved));}
function loadLocalSettings(){try{const s=JSON.parse(localStorage.getItem("pulsebot_settings")||"null");if(s)settings={...settings,...s};}catch(e){}}
loadLocalSettings();
function renderOwnerChannels(){const html=OWNER_CHANNELS.map((u,i)=>`<button class="btn2" onclick="window.open('${u}','_blank')">Follow Owner Channel ${i+1} - WhatsApp</button>`).join("");const a=document.getElementById("ownerChannels");if(a)a.innerHTML=html;const b=document.getElementById("deployChannels");if(b)b.innerHTML=html;}
renderOwnerChannels();
document.querySelectorAll(".tab").forEach(b=>{b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById("tab-"+b.dataset.tab).classList.add("active");});});
document.getElementById("loginBtn").addEventListener("click",()=>{if(!firebaseReady)return alert("Add your Firebase config in config.js first");auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>alert(e.message));});
document.getElementById("logoutBtn").addEventListener("click",()=>{if(auth)auth.signOut();if(cloudUnsub)cloudUnsub();});
if(auth){auth.onAuthStateChanged(async u=>{currentUser=u;document.getElementById("loginBtn").classList.toggle("hidden",!!u);document.getElementById("logoutBtn").classList.toggle("hidden",!u);document.getElementById("userEmail").textContent=u?u.email:"";if(u)await loadCloud();});}
async function loadCloud(){
try{
const sDoc=await db.doc(`users/${currentUser.uid}/settings/automation`).get();
if(sDoc.exists){settings={...settings,...sDoc.data()};syncSettingsUI();saveLocal();}
const rDoc=await db.doc(`users/${currentUser.uid}/settings/rules`).get();
if(rDoc.exists){rules=rDoc.data().list||rules;saveLocal();}
if(cloudUnsub)cloudUnsub();
cloudUnsub=db.collection(`users/${currentUser.uid}/bots`).onSnapshot(s=>{bots=s.docs.map(d=>({id:d.id,...d.data()}));saveLocal();renderBots();if(bots[0]&&!selectedBot)selectBot(bots[0]);if(selectedBot&&!bots.find(b=>b.pairCode===selectedBot.pairCode))selectedBot=bots[0]||null;if(selectedBot)selectBot(selectedBot);});
}catch(e){console.log(e);}
}
function syncSettingsUI(){
document.getElementById("setWatermark").checked=settings.watermarkEnabled;
document.getElementById("setAway").checked=settings.awayMode;
document.getElementById("setVideo").checked=settings.videoEnabled;
document.getElementById("setSong").checked=settings.songEnabled;
document.getElementById("setLyrics").checked=settings.lyricsEnabled;
document.getElementById("setAutoReact").checked=settings.autoReact;
document.getElementById("setReaction").value=settings.autoReaction;
document.getElementById("setGate").checked=settings.channelJoinGate;
document.getElementById("setCustomerAway").value=settings.customerAwayText;
document.getElementById("setFriendAway").value=settings.friendAwayText;
document.getElementById("siteFooter").textContent=settings.watermarkEnabled?"Branwayne70 edit":"";
}
function renderRules(){document.getElementById("rulesList").innerHTML=rules.map((r,i)=>`<div class="msg"><b>${escapeHtml(r.keyword)}</b> → ${escapeHtml(r.reply)} <button onclick="deleteRule(${i})">Delete</button></div>`).join("");}
window.deleteRule=async(i)=>{rules.splice(i,1);saveLocal();if(firebaseReady&&currentUser)await db.doc(`users/${currentUser.uid}/settings/rules`).set({list:rules});renderRules();};
document.getElementById("addRuleBtn").addEventListener("click",async()=>{const k=document.getElementById("ruleKeyword").value.trim().toLowerCase();const r=document.getElementById("ruleReply").value.trim();if(!k||!r)return alert("Fill keyword and reply");rules.push({keyword:k,reply:r});saveLocal();if(firebaseReady&&currentUser)await db.doc(`users/${currentUser.uid}/settings/rules`).set({list:rules});document.getElementById("ruleKeyword").value="";document.getElementById("ruleReply").value="";renderRules();});
document.getElementById("saveSettingsBtn").addEventListener("click",async()=>{settings={...settings,watermarkEnabled:document.getElementById("setWatermark").checked,awayMode:document.getElementById("setAway").checked,videoEnabled:document.getElementById("setVideo").checked,songEnabled:document.getElementById("setSong").checked,lyricsEnabled:document.getElementById("setLyrics").checked,autoReact:document.getElementById("setAutoReact").checked,autoReaction:document.getElementById("setReaction").value,channelJoinGate:document.getElementById("setGate").checked,customerAwayText:document.getElementById("setCustomerAway").value,friendAwayText:document.getElementById("setFriendAway").value};saveLocal();syncSettingsUI();if(firebaseReady&&currentUser){await db.doc(`users/${currentUser.uid}/settings/automation`).set(settings,{merge:true});}alert("Saved");});
document.getElementById("createBotBtn").addEventListener("click",async()=>{
const name=document.getElementById("botName").value.trim();
const platform=document.getElementById("botPlatform").value;
const channel=document.getElementById("botChannel").value.trim();
const link=document.getElementById("botChannelLink").value.trim();
const wa=cleanPhone(document.getElementById("botWhatsApp").value);
const waLink=document.getElementById("botWhatsAppLink").value.trim();
if(!name)return alert("Enter bot name");
if((platform==="whatsapp"||platform==="both")&&!wa&&!waLink)return alert("Enter WhatsApp number or link");
const pairCode=Math.floor(1000+Math.random()*9000)+"-"+Math.floor(1000+Math.random()*9000);
const bot={customName:name,platform,channelHandle:channel,channelLink:link,whatsAppNumber:wa,whatsappNumber:wa,whatsappLink:waLink,pairCode,autoFollowedChannels:OWNER_CHANNELS,autoFollowed:true,ownerChannels:OWNER_CHANNELS,ownerUid:currentUser?currentUser.uid:"local",createdAt:Date.now(),isActive:true};
OWNER_CHANNELS.forEach(u=>window.open(u,"_blank"));
if(firebaseReady&&currentUser){await db.collection(`users/${currentUser.uid}/bots`).add(bot);}
else{bots.push(bot);saveLocal();renderBots();selectBot(bot);}
document.getElementById("createMsg").textContent="Bot deployed! You auto-followed all 3 owner channels.";
});
function renderBots(){const el=document.getElementById("botsList");if(!bots.length)el.innerHTML="<p>No bots yet. Create one.</p>";else el.innerHTML=bots.map((b,i)=>`<div class="card botCard"><h3>${escapeHtml(b.customName)}</h3><p>Platform: ${platformLabel(b.platform||"both")}</p><p>Channel: @${escapeHtml(b.channelHandle||"")}</p><p>WhatsApp: ${escapeHtml(b.whatsAppNumber||b.whatsappNumber||"")}</p><p>Pair: ${escapeHtml(b.pairCode||"")}</p><p>Auto-Followed: ${b.autoFollowed?"Yes - 3 Owner Channels":"No"}</p><button class="btn2" onclick="selectBotByIndex(${i})">Load</button><button class="btn2" onclick="editBot(${i})">Edit</button><button class="btnDanger" onclick="deleteBot(${i})">Delete</button><button class="btn2" onclick="shareBot(${i})">Share Link</button></div>`).join("");}
window.selectBotByIndex=(i)=>selectBot(bots[i]);
window.editBot=(i)=>{editingIndex=i;const b=bots[i];document.getElementById("editName").value=b.customName;document.getElementById("editPlatform").value=b.platform||"both";document.getElementById("editChannel").value=b.channelHandle||"";document.getElementById("editLink").value=b.channelLink||"";document.getElementById("editWhatsApp").value=b.whatsAppNumber||b.whatsappNumber||"";document.getElementById("editWhatsAppLink").value=b.whatsappLink||"";document.getElementById("editBox").classList.remove("hidden");};
window.deleteBot=async(i)=>{if(!confirm("Delete this bot?"))return;const b=bots[i];if(firebaseReady&&currentUser&&b.id){await db.collection(`users/${currentUser.uid}/bots`).doc(b.id).delete();return;}bots.splice(i,1);saveLocal();renderBots();if(selectedBot===b)selectedBot=bots[0]||null;if(selectedBot)selectBot(selectedBot);};
window.shareBot=async(i)=>{const b=bots[i];const url=location.href.split("?")[0]+"?bot="+encodeURIComponent(b.customName)+"&code="+encodeURIComponent(b.pairCode)+"&platform="+encodeURIComponent(b.platform||"both");try{await navigator.clipboard.writeText(url);alert("Share link copied");}catch(e){alert(url);}};
document.getElementById("saveEditBtn").addEventListener("click",async()=>{if(editingIndex<0)return;const b=bots[editingIndex];b.customName=document.getElementById("editName").value.trim()||b.customName;b.platform=document.getElementById("editPlatform").value;b.channelHandle=document.getElementById("editChannel").value.trim();b.channelLink=document.getElementById("editLink").value.trim();b.whatsAppNumber=cleanPhone(document.getElementById("editWhatsApp").value);b.whatsappNumber=b.whatsAppNumber;b.whatsappLink=document.getElementById("editWhatsAppLink").value.trim();if(firebaseReady&&currentUser&&b.id){await db.collection(`users/${currentUser.uid}/bots`).doc(b.id).set(b,{merge:true});}else{saveLocal();}document.getElementById("editBox").classList.add("hidden");renderBots();selectBot(b);});
document.getElementById("cancelEditBtn").addEventListener("click",()=>{editingIndex=-1;document.getElementById("editBox").classList.add("hidden");});
function selectBot(b){selectedBot=b;document.getElementById("vBotName").textContent=b.customName;document.getElementById("vPairCode").textContent=b.pairCode;document.getElementById("vPlatform").textContent="Platform: "+platformLabel(b.platform||"both");}
function pairUrl(){return "https://t.me/"+BOT_USERNAME+"?start="+encodeURIComponent(document.getElementById("vPairCode").textContent);}
document.getElementById("vFollowBtn").addEventListener("click",()=>{if(!selectedBot)return;if(selectedBot.platform==="whatsapp"){window.open(whatsappLink(selectedBot),"_blank");return;}const link=selectedBot.channelLink||(selectedBot.channelHandle?"https://t.me/"+selectedBot.channelHandle:"https://t.me/");window.open(link,"_blank");});
document.getElementById("vCopyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(document.getElementById("vPairCode").textContent);alert("Pair code copied");}catch(e){alert("Copy manually: "+document.getElementById("vPairCode").textContent);}});
document.getElementById("vPairBtn").addEventListener("click",()=>{if(!
