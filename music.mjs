const $=id=>document.getElementById(id);
const message=text=>{$("musicStatus").textContent=text;};
let current=null, history=[];
try { const saved=JSON.parse(localStorage.getItem("desk-spotify-recent")||"[]"); history=saved.filter(x=>typeof x.link==="string"&&typeof x.title==="string").slice(0,8); } catch {}
function parseSpotifyLink(value){
 let url; try{url=new URL(value.trim())}catch{throw Error("Spotifyの共有リンクを貼り付けてください。")}
 if(url.protocol!=="https:"||!['open.spotify.com','spotify.link'].includes(url.hostname)||url.username||url.password||url.port) throw Error("open.spotify.com のSpotify共有リンクを入力してください。");
 if(url.hostname==='spotify.link') throw Error("短縮リンクではなく、Spotifyアプリの「共有」→「リンクをコピー」で取得したリンクを貼ってください。");
 const parts=url.pathname.split('/').filter(Boolean), type=parts[0], id=parts[1];
 if(!['track','album','playlist','artist','show','episode'].includes(type)||!id||!/^[A-Za-z0-9]+$/.test(id)) throw Error("曲・アルバム・プレイリストなどのSpotifyリンクを確認してください。");
 const embed=new URL('https://open.spotify.com/embed/'+type+'/'+id); return {link:'https://open.spotify.com/'+type+'/'+id,embed:embed.href,type,id};
}
function setOptions(select,items,prompt){select.replaceChildren(new Option(prompt,''),...items.map(x=>new Option(x.title,x.link)));}
function renderHistory(){const select=$("musicRecent"),wrap=$("recentWrap");if(!select||!wrap)return;setOptions(select,history,'リンクを選択');wrap.hidden=!history.length;}
function remember(link,title){history=[{link,title},...history.filter(x=>x.link!==link)].slice(0,8);try{localStorage.setItem('desk-spotify-recent',JSON.stringify(history))}catch{}renderHistory();}
function closePlayer(){$("frameSlot").replaceChildren();$("deskPlayer").hidden=true;$("musicCard").classList.remove('is-playing');$("recordTransport").textContent='再生';}
function choose(link,title=''){let parsed;try{parsed=parseSpotifyLink(link)}catch(e){message(e.message);return false;}current={...parsed,title:title||parsed.type};$("musicURL").value=current.link;$("musicCaption").textContent=title||({track:'Spotifyの曲',album:'Spotifyのアルバム',playlist:'Spotifyのプレイリスト',artist:'Spotifyのアーティスト',show:'Spotifyの番組',episode:'Spotifyのエピソード'}[parsed.type]||'Spotify');$("recordTransport").hidden=false;$("musicCard").classList.remove('is-playing');remember(current.link,title||current.type);message('リンクを読み込みました。再生はSpotifyプレーヤー内のボタンを使ってね。');return true;}
function openPlayer(){if(!current){$("musicPanel").showModal();return;}const frame=document.createElement('iframe');frame.title='Spotify プレーヤー';frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.src=current.embed;$("frameSlot").replaceChildren(frame);$("deskPlayer").hidden=false;$("musicCard").classList.add('is-playing');$("playerNotice").textContent='Spotifyプレーヤー内の再生ボタンを押してください。';}
function stopPlayer(){closePlayer();$("playerNotice").textContent='プレーヤーを閉じました。';}
function openPicker(){if(!$("deskPlayer").hidden)closePlayer();$("musicURL").value=current?.link||history[0]?.link||'';message('');$("musicPanel").showModal();}
$("musicToggle").onclick=openPicker;$("musicClose").onclick=()=>$("musicPanel").close();
$("musicForm").onsubmit=e=>{e.preventDefault();if(choose($("musicURL").value)){$("musicPanel").close();openPlayer();}};
$("recordLink").onclick=()=>{$("deskPlayer").hidden?openPlayer():stopPlayer();};$("recordTransport").onclick=()=>{$("deskPlayer").hidden?openPlayer():stopPlayer();};$("stopDeskPlayer").onclick=stopPlayer;
$("musicRecent").onchange=e=>{const item=history.find(x=>x.link===e.target.value);if(item&&choose(item.link,item.title)){$("musicPanel").close();openPlayer();}};
renderHistory();if(history.length)choose(history[0].link,history[0].title);
