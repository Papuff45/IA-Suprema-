(() => {
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const feed=$("#videoFeed"), dialog=$("#uploadDialog"), form=$("#uploadForm"), fileInput=$("#videoFile"), toastNode=$("#toast");
if(!feed||!dialog||!form||!fileInput||!toastNode){console.error("Faltan elementos del feed.");return;}
const demos=[
{id:"a1",user:"@ia_creator",caption:"Un paisaje de otro planeta creado con inteligencia artificial. ✨",tags:"#IA #AIGenerated #ArteDigital",category:"Realismo IA",image:"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1080&q=90",likes:12800,comments:324},
{id:"a2",user:"@futurevisuals",caption:"La ciudad del futuro… ¿vivirías aquí? 🌆",tags:"#AIArt #Futurismo #IA",category:"Animación",image:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1080&q=90",likes:8600,comments:192},
{id:"a3",user:"@story.lab",caption:"Un universo que solo existe en nuestra imaginación. 🚀",tags:"#GenerativeAI #CineIA",category:"Historias IA",image:"https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1080&q=90",likes:21400,comments:501},
{id:"a4",user:"@dreamframes",caption:"La naturaleza también puede ser mágica. 🌿",tags:"#AIvideo #CreativeAI",category:"Otros",image:"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1080&q=90",likes:5300,comments:87}
];
let uploads=[],liked=new Set(),activeFeed="for-you",query="",selectedFile=null,timer;
function toast(msg){toastNode.textContent=msg;toastNode.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>toastNode.classList.remove("show"),2800);}
function fmt(n){return n>=1000000?(n/1000000).toFixed(1)+" M":n>=1000?(n/1000).toFixed(1)+" mil":String(n);}
function button(icon,count,label,fn,extra=""){const b=document.createElement("button");b.className="action-button "+extra;b.type="button";b.setAttribute("aria-label",label);const i=document.createElement("span");i.className="action-icon";i.textContent=icon;const c=document.createElement("span");c.textContent=count;b.append(i,c);b.addEventListener("click",fn);return b;}
function render(){
 const list=[...uploads,...demos].filter(v=>(v.user+" "+v.caption+" "+v.tags).toLowerCase().includes(query));
 feed.replaceChildren();
 if(!list.length){const e=document.createElement("div");e.className="empty-feed";e.textContent="No encontramos videos con esa búsqueda.";feed.append(e);return;}
 list.forEach(v=>{
  const card=document.createElement("article");card.className="feed-card";card.dataset.id=v.id;
  let media;
  if(v.url){media=document.createElement("video");media.src=v.url;media.className="feed-media";media.controls=false;media.loop=true;media.muted=true;media.playsInline=true;media.preload="metadata";media.addEventListener("click",()=>{media.muted=false;if(media.paused)media.play().catch(()=>{});else media.pause();});}
  else{media=document.createElement("div");media.className="feed-media placeholder";media.style.backgroundImage="linear-gradient(180deg,#0002,#0003),url('"+v.image+"')";}
  card.append(media);
  const shade=document.createElement("div");shade.className="feed-gradient";card.append(shade);
  if(!v.url){const demo=document.createElement("div");demo.className="demo-label";demo.textContent="IMAGEN DE EJEMPLO · NO ES UN VIDEO";card.append(demo);}
  const content=document.createElement("div");content.className="feed-content";
  const user=document.createElement("div");user.className="feed-user";user.textContent=v.user;
  const caption=document.createElement("p");caption.className="feed-caption";caption.textContent=v.caption;
  const tags=document.createElement("div");tags.className="feed-tags";tags.textContent=v.tags;
  const audio=document.createElement("div");audio.className="feed-audio";audio.textContent="♫ Sonido original · IA Suprema";
  content.append(user,caption,tags,audio);card.append(content);
  const actions=document.createElement("div");actions.className="feed-actions";
  const avatar=document.createElement("div");avatar.className="creator-avatar";avatar.textContent="✦";
  const plus=document.createElement("span");plus.className="follow-dot";plus.textContent="+";avatar.append(plus);avatar.addEventListener("click",()=>toast("Los perfiles estarán disponibles al activar las cuentas de usuario."));
  actions.append(avatar);
  const like=button("♥",fmt(v.likes+(liked.has(v.id)?1:0)),"Me gusta",()=>{if(liked.has(v.id))liked.delete(v.id);else liked.add(v.id);render();},liked.has(v.id)?"liked":"");actions.append(like);
  actions.append(button("▢",fmt(v.comments),"Comentarios",()=>toast("Los comentarios se activarán cuando conectemos la base de datos.")));
  actions.append(button("↗","Compartir","Compartir video",async()=>{const url=location.href.split("#")[0]+"#"+v.id;if(navigator.share){try{await navigator.share({title:"IA Suprema",text:v.caption,url});}catch(e){}}else if(navigator.clipboard){navigator.clipboard.writeText(url).then(()=>toast("Enlace copiado")).catch(()=>toast("No se pudo copiar el enlace."));}else toast("Comparte la dirección de esta página.");}));
  const disc=document.createElement("div");disc.className="disc";disc.textContent="✦";actions.append(disc);card.append(actions);feed.append(card);
 });
 // Reproduce únicamente el video visible; los videos locales quedan pausados al salir.
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{const video=$("video",entry.target);if(!video)return;if(entry.isIntersecting&&entry.intersectionRatio>.65)video.play().catch(()=>{});else video.pause();}),{root:feed,threshold:[.2,.65]});
 $$(".feed-card",feed).forEach(card=>observer.observe(card));
}
$("#openUploadTop").addEventListener("click",()=>dialog.showModal());
$("#uploadDialog .icon-btn").addEventListener("click",()=>dialog.close());
fileInput.addEventListener("change",()=>{selectedFile=fileInput.files?.[0]||null;$("#fileName").textContent=selectedFile?selectedFile.name+" · "+(selectedFile.size/1048576).toFixed(1)+" MB":"";});
form.addEventListener("submit",e=>{e.preventDefault();if(!selectedFile)return toast("Selecciona un video primero.");if(selectedFile.size>200*1024*1024)return toast("El archivo supera 200 MB.");const title=$("#videoTitle").value.trim(),user=$("#creatorName").value.trim();if(!title||!user||!$("#rightsCheck").checked)return toast("Completa los datos y confirma tus derechos.");const url=URL.createObjectURL(selectedFile);uploads.unshift({id:"local-"+Date.now(),user:user.startsWith("@")?user:"@"+user,caption:title,tags:"#IA #MiCreacion",url,file:selectedFile,likes:0,comments:0});dialog.close();form.reset();selectedFile=null;$("#fileName").textContent="";query="";$("#searchInput").value="";render();feed.scrollTo({top:0,behavior:"smooth"});toast("Vista previa añadida a tu feed. Solo está en este dispositivo.");});
$("#searchToggle").addEventListener("click",()=>$("#searchPanel").classList.toggle("open"));
$("#clearSearch").addEventListener("click",()=>{$("#searchPanel").classList.remove("open");$("#searchInput").value="";query="";render();});
$("#searchInput").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render();});
$$(".feed-tab").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.feed==="following"){toast("Conecta creadores para ver el feed Siguiendo.");return;}$$(".feed-tab").forEach(x=>x.classList.toggle("active",x===b));activeFeed=b.dataset.feed;}));
$("#navDiscover").addEventListener("click",()=>{$("#searchPanel").classList.add("open");$("#searchInput").focus();});
$("#navInbox").addEventListener("click",()=>toast("La actividad estará disponible al activar las cuentas."));
$("#navProfile").addEventListener("click",()=>toast("Los perfiles se activarán al conectar el sistema de usuarios."));
render();
})();