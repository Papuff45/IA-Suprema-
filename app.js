(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const grid = $("#videoGrid");
  const modal = $("#uploadDialog");
  const form = $("#uploadForm");
  const fileInput = $("#videoFile");
  const toastNode = $("#toast");

  if (!grid || !modal || !form || !fileInput || !toastNode) {
    console.error("IA Suprema: faltan elementos necesarios en index.html.");
    return;
  }

  const demoVideos = [
    { id:"d1", title:"Un mundo fantástico", creator:"@ia_creator", category:"Realismo IA", image:"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=700&q=85" },
    { id:"d2", title:"Sueños de neón", creator:"@futurevisuals", category:"Animación", image:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700&q=85" },
    { id:"d3", title:"Un viaje imposible", creator:"@story.lab", category:"Historias IA", image:"https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=700&q=85" },
    { id:"d4", title:"Naturaleza imaginaria", creator:"@dreamframes", category:"Otros", image:"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=700&q=85" }
  ];
  let userPreviews = [];
  let activeFilter = "Todos";
  let selectedFile = null;
  let toastTimer = null;

  function toast(message) {
    toastNode.textContent = message;
    toastNode.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastNode.classList.remove("show"), 3200);
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "video-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function render() {
    const search = ($("#searchInput")?.value || "").trim().toLocaleLowerCase("es");
    const videos = [...userPreviews, ...demoVideos].filter((video) => {
      const categoryMatches = activeFilter === "Todos" || video.category === activeFilter;
      const textMatches = [video.title, video.creator, video.category].join(" ").toLocaleLowerCase("es").includes(search);
      return categoryMatches && textMatches;
    });

    grid.replaceChildren();
    if (!videos.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No encontramos videos con esa búsqueda.";
      grid.append(empty);
      return;
    }

    videos.forEach((videoData) => {
      const card = document.createElement("article");
      card.className = "video-card";
      const thumb = document.createElement("div");
      thumb.className = "video-thumb";

      if (videoData.url) {
        const video = document.createElement("video");
        video.src = videoData.url;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        thumb.append(video);
      } else {
        const image = document.createElement("img");
        image.src = videoData.image;
        image.alt = videoData.title;
        image.loading = "lazy";
        thumb.append(image);
        const play = document.createElement("span");
        play.className = "play";
        play.textContent = "▶";
        thumb.append(play);
      }

      const info = document.createElement("div");
      info.className = "video-info";
      const title = document.createElement("h3");
      title.textContent = videoData.title;
      const meta = document.createElement("div");
      meta.className = "video-meta";
      const creator = document.createElement("span");
      creator.textContent = videoData.creator;
      const category = document.createElement("span");
      category.textContent = videoData.category;
      meta.append(creator, category);

      const actions = document.createElement("div");
      actions.className = "video-actions";
      const view = document.createElement("button");
      view.type = "button";
      view.className = "small-btn";
      view.textContent = "Ver video";
      view.addEventListener("click", () => {
        if (videoData.url) {
          const player = thumb.querySelector("video");
          if (player) {
            player.scrollIntoView({ behavior:"smooth", block:"center" });
            player.play().catch(() => toast("Pulsa reproducir en el video."));
          }
        } else {
          toast("Esta tarjeta es un ejemplo visual, no un video publicado.");
        }
      });

      const download = document.createElement("button");
      download.type = "button";
      download.className = "small-btn primary";
      download.textContent = "↓ Descargar";
      download.addEventListener("click", () => {
        if (!videoData.url) {
          toast("La descarga estará disponible para videos publicados con permiso del creador.");
          return;
        }
        const link = document.createElement("a");
        link.href = videoData.url;
        link.download = (videoData.title || "video-ia") + ".mp4";
        document.body.append(link);
        link.click();
        link.remove();
      });

      actions.append(view, download);
      info.append(title, meta, actions);
      card.append(thumb, info);
      grid.append(card);
    });
  }

  function openUpload() {
    if (typeof modal.showModal === "function") modal.showModal();
    else {
      modal.setAttribute("open", "");
      modal.style.display = "block";
    }
  }

  document.querySelectorAll("#openUploadTop, #openUploadHero, #openUploadSection").forEach((button) => {
    button.addEventListener("click", openUpload);
  });

  $("#filters")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item === button));
    render();
  });

  $("#searchInput")?.addEventListener("input", render);

  fileInput.addEventListener("change", (event) => {
    selectedFile = event.target.files && event.target.files[0] ? event.target.files[0] : null;
    const name = $("#fileName");
    if (name) name.textContent = selectedFile ? selectedFile.name + " · " + (selectedFile.size / 1048576).toFixed(1) + " MB" : "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!selectedFile) {
      toast("Primero selecciona un video.");
      return;
    }
    if (!window.URL || typeof URL.createObjectURL !== "function") {
      toast("Este navegador no permite crear una vista previa del archivo.");
      return;
    }
    const title = $("#videoTitle").value.trim();
    const creator = $("#creatorName").value.trim();
    if (!title || !creator || !$("#rightsCheck").checked) {
      toast("Completa los datos y confirma que tienes permiso para compartirlo.");
      return;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    userPreviews.unshift({
      id: makeId(),
      title,
      creator,
      category: $("#videoCategory").value,
      url: objectUrl
    });

    if (typeof modal.close === "function") modal.close();
    else {
      modal.removeAttribute("open");
      modal.style.display = "";
    }
    form.reset();
    selectedFile = null;
    $("#fileName").textContent = "";
    activeFilter = "Todos";
    document.querySelectorAll(".filter").forEach((item) => item.classList.toggle("active", item.dataset.filter === "Todos"));
    render();
    toast("Vista previa creada en este dispositivo. Todavía no es pública.");
    $("#explorar")?.scrollIntoView({ behavior:"smooth" });
  });

  $("#connectTikTok")?.addEventListener("click", () => {
    toast("La conexión oficial requiere registrar y aprobar IA Suprema en TikTok for Developers.");
  });

  $("#year").textContent = new Date().getFullYear();
  render();
})();