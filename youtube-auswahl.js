// Einwilligung für YouTube-Videos: ein Hinweis für alle Seiten, Auswahl steht im lokalen Speicher ("youtube": "ja" oder "nein").
{
let wert='';try{wert=localStorage.getItem('youtube')||''}catch(e){}
document.head.insertAdjacentHTML('beforeend','<style>#yt{position:fixed;z-index:8;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 16px;padding:8px 16px;background:var(--panel);color:var(--ink);border-top:1px solid var(--bd);line-height:1.4}#yt[hidden]{display:none}#yt b{font-size:17px}#yt p{flex-basis:100%;margin:0;max-width:none;font-size:12px;line-height:1.4;text-align:center;color:var(--ink)}#yt div{display:flex;gap:8px}#yt .btn{min-height:36px;min-width:88px;padding:0 10px;font-size:14px}@media(max-width:760px){#yt{gap:6px 8px;padding:8px 12px;justify-content:space-between}#yt b{font-size:16px}#yt .btn{min-height:40px;min-width:82px;padding:0 8px}#yt p{text-align:left}}#ytw{padding:8px 0;border:0;background:none;color:var(--ink);font:inherit;text-decoration:underline;cursor:pointer}</style>');
document.querySelector('footer a[href="datenschutz.html"]').insertAdjacentHTML('afterend','<button type="button" id="ytw">YouTube-Auswahl</button>');
document.querySelector('footer').insertAdjacentHTML('afterend','<section id="yt" aria-label="YouTube-Auswahl" tabindex="-1" hidden><b>YouTube-Videos zulassen?</b><div><button type="button" class="btn" id="ytj">Zulassen</button><button type="button" class="btn" id="ytn">Ablehnen</button></div><p>Google kann dabei Cookies setzen und Daten in die USA übertragen. <a href="datenschutz.html#youtube">Datenschutz</a></p></section>');
const id=i=>document.getElementById(i),yt=id('yt'),
frage=()=>{yt.hidden=false;yt.focus({preventScroll:true})},
setze=w=>{try{localStorage.setItem('youtube',w)}catch(e){}yt.hidden=true;if(location.hash==='#youtube-auswahl')history.replaceState(null,'',location.pathname+location.search);dispatchEvent(new CustomEvent('youtube-auswahl',{detail:w}))};
id('ytj').onclick=()=>setze('ja');id('ytn').onclick=()=>setze('nein');id('ytw').onclick=frage;
const hash=()=>{if(location.hash==='#youtube-auswahl')frage()};addEventListener('hashchange',hash);
if(wert!=='ja'&&wert!=='nein')yt.hidden=false;hash();
}
