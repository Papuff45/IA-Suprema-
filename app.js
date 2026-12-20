(()=>{"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const grid=$("#videoGrid"),toastEl=$("#toast"),tiktokDialog=$("#tiktokDialog"),uploadDialog=$("#uploadDialog");
let videos=[],liked=new Set(),filter="Todos",search="",timer=null,selectedFile=null;
const demo=[
{id:"demo1",title:"Un mundo creado con IA",user:"IA Suprema Studio",category:"Mundos IA",kind:"demo",symbol:"✧",desc:"Explora mundos que solo existen en la imaginación.",likes:1200},
{id:"demo2",title:"Cine del futuro",user:"Creative AI Lab",category:"Cine IA",kind:"demo",symbol:"◈",desc:"Historias visuales creadas con inteligencia artificial.",likes:890},
{id:"demo3",title:"Arte generativo",user:"Digital Dreams",category:"Arte IA",kind:"demo",symbol:"✦",desc:"Nuevas formas de arte digital.",likes:2400},
{id:"demo4",title:"Animación experimental",user:"Motion Neural",category:"Animación",kind:"demo",symbol:"⌁",desc:"Movimiento, color e imaginación.",likes:670}
];
function toast(m){toastEl.textContent=m;toastEl.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>toastEl.classList.remove("show"),3200)}
function loadLinks(){try{const x=JSON.parse(localStorage.getItem("iaSupremaTikTokLinks")||"[]");return Array.isArray(x)?x:[]}catch{return[]}}
function saveLinks(){try{localStorage.setItem("iaSupremaTikTokLinks",JSON.stringify(videos.filter(v=>v.kind==="tiktok")))}catch{toast("No se pudo guardar. El almacenamiento del navegador está lleno.")}}
function videoId(url){try{const u=new URL(url);if(!/(^|\\.)tiktok\\.com$/i.test(u.hostname))return null;const m=u.pathname.match(/\\/video\\/(\\d+)/);return m?m[1]:null}catch{return null}}
function render(){
 const all=[...videos,...demo],list=all.filter(v=>(filter==="Todos"||filter==="TikTok"&&v.kind==="tiktok"||v.category===filter)&&[v.title,v.user,v.desc,v.category].join(" ").toLowerCase().includes(search));
 grid.replaceChildren();$("#emptyHint").hidden=list.length>0;
 $("#feedHeading").textContent=filter==="TikTok"?"Videos de TikTok":filter==="Todos"?"Videos destacados":filter;
 $("#feedSubheading").textContent=filter==="TikTok"?"Videos públicos añadidos mediante su enlace oficial":"Una selección para inspirarte";
 list.forEach(v=>{
  const card=document.createElement("article");card.className="video-card";
  const frame=document.createElement("div");frame.className="video-frame";
  if(v.kind==="tiktok"){
   const iframe=document.createElement("iframe");iframe.src="https://www.tiktok.com/player/v1/"+encodeURIComponent(v.videoId)+"?&autoplay=0&controls=1&description=1";iframe.title="Video de TikTok";iframe.loading="lazy";iframe.allow="encrypted-media; fullscreen; picture-in-picture";iframe.referrerPolicy="strict-origin-when-cross-origin";iframe.allowFullscreen=true;frame.append(iframe);
  }else if(v.kind==="upload"){
   const video=document.createElement("video");video.src=v.url;video.controls=true;video.playsInline=true;video.preload="metadata";frame.append(video);
  }else{
   const p=document.createElement("div");p.className="video-placeholder";const inner=document.createElement("div");const s=document.createElement("span");s.textContent=v.symbol;const small=document.createElement("small");small.textContent="VISTA DE DEMOSTRACIÓN · NO ES UN VIDEO";inner.append(s,small);p.append(inner);frame.append(p);
  }
  const details=document.createElement("div");details.className="video-details";const h=document.createElement("h3");h.textContent=v.title;const meta=document.createElement("div");meta.className="video-meta";const user=document.createElement("span");user.textContent="@"+v.user.replace(/^@/,"");const source=document.createElement("span");source.className="source-tag";source.textContent=v.kind==="tiktok"?"TIKTOK":v.kind==="upload"?"TU VIDEO":"IA SUPREMA";meta.append(user,source);
  const actions=document.createElement("div");actions.className="video-actions";const like=document.createElement("button");like.textContent=(liked.has(v.id)?"♥ ":"♡ ")+Number(v.likes||0)+(liked.has(v.id)?1:0);like.addEventListener("click",()=>{liked.has(v.id)?liked.delete(v.id):liked.add(v.id);render()});const open=document.createElement("button");open.textContent=v.kind==="tiktok"?"Abrir en TikTok ↗":"Detalles";open.addEventListener("click",()=>{if(v.kind==="tiktok")window.open(v.shareUrl,"_blank","noopener,noreferrer");else toast(v.kind==="demo"?"Esta tarjeta es solo una demostración.":"Video local de vista previa.")});actions.append(like,open);
  if(v.kind==="tiktok"){const remove=document.createElement("button");remove.className="remove-link";remove.textContent="Quitar";remove.addEventListener("click",()=>{videos=videos.filter(x=>x.id!==v.id);saveLinks();render();toast("Video quitado de este navegador.")});actions.append(remove)}
  details.append(h,meta,actions);card.append(frame,details);grid.append(card);
 });
}
function setFilter(value){filter=value;$$(".category").forEach(b=>b.classList.toggle("active",b.dataset.category===value));render();window.scrollTo({top:0,behavior:"smooth"})}
function openDialog(d){if(d?.showModal)d.showModal();else toast("Tu navegador no admite esta ventana. Actualiza Safari.")}
function closeButtons(){ $$(".app-dialog .close-btn").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()))}
$("#tiktokForm").addEventListener("submit",e=>{e.preventDefault();const url=$("#tiktokUrl").value.trim(),id=videoId(url);if(!id)return toast("Pega un enlace completo de TikTok con /video/ y su número.");if(videos.some(v=>v.videoId===id))return toast("Ese video ya está en tu feed.");const caption=$("#tiktokCaption").value.trim();videos.unshift({id:"tt-"+id,videoId:id,shareUrl:"https://www.tiktok.com/@/video/"+id,title:caption||"Video de TikTok",desc:caption||"Video compartido desde TikTok",user:"Creador de TikTok",category:$("#tiktokCategory").value,kind:"tiktok",likes:0});saveLinks();e.target.reset();tiktokDialog.close();setFilter("TikTok");toast("Video de TikTok añadido. Se mostrará con su reproductor oficial.");});
function openTikTok(){openDialog(tiktokDialog)}
$("#openTikTokTop").addEventListener("click",openTikTok);$("#railAdd").addEventListener("click",openTikTok);$("#mobileAdd").addEventListener("click",openTikTok);$("#railTikTok").addEventListener("click",()=>setFilter("TikTok"));$("#mobileTikTok").addEventListener("click",()=>setFilter("TikTok"));
$("#railUpload").addEventListener("click",()=>openDialog(uploadDialog));$("#mobileUpload").addEventListener("click",()=>openDialog(uploadDialog));$("#uploadDialog .close-btn").addEventListener("click",()=>uploadDialog.close());closeButtons();
$("#videoFile").addEventListener("change",e=>{selectedFile=e.target.files?.[0]||null;$("#fileName").textContent=selectedFile?selectedFile.name+" · "+(selectedFile.size/1048576).toFixed(1)+" MB":""});
$("#uploadForm").addEventListener("submit",e=>{e.preventDefault();if(!selectedFile)return toast("Selecciona un video.");if(selectedFile.size>200*1024*1024)return toast("Máximo 200 MB para la vista previa.");if(!$("#rightsCheck").checked)return toast("Confirma que tienes derechos sobre el video.");const user=$("#creatorName").value.trim(),url=URL.createObjectURL(selectedFile);videos.unshift({id:"local-"+Date.now(),title:$("#videoTitle").value.trim(),user:user.replace(/^@/,""),desc:"Video propio",category:"Otros",kind:"upload",url,likes:0});uploadDialog.close();e.target.reset();selectedFile=null;$("#fileName").textContent="";render();toast("Vista previa añadida. No es pública ni permanente.")});
$("#searchToggle").addEventListener("click",()=>$("#searchPanel").classList.toggle("open"));$("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";search="";$("#searchPanel").classList.remove("open");render()});$("#searchInput").addEventListener("input",e=>{search=e.target.value.toLowerCase().trim();render()});$("#railDiscover").addEventListener("click",()=>{$("#searchPanel").classList.add("open");$("#searchInput").focus()});$("#mobileSearch").addEventListener("click",()=>{$("#searchPanel").classList.add("open");$("#searchInput").focus()});$("#railSaved").addEventListener("click",()=>toast("Los favoritos se sincronizarán cuando activemos las cuentas."));
$$(".category").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.category)));$$(".top-tab").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.tab==="tiktok")setFilter("TikTok");else setFilter("Todos");$$(".top-tab").forEach(x=>x.classList.toggle("active",x===b))}));
$("#year").textContent=new Date().getFullYear();videos=loadLinks();render();
})();