(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const grid = $("#videoGrid");
  const modal = $("#uploadDialog");
  const form = $("#uploadForm");
  const fileInput = $("#videoFile");
  const toastNode = $("#toast");

  const demoVideos = [
    { id:"d1", title:"Un mundo fantástico", creator:"@ia_creator", category:"Realismo IA", image:"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900&q=85" },
    { id:"d2", title:"Sueños de neón", creator:"@futurevisuals", category:"Animación", image:"https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&q=85" },
    { id:"d3", title:"Un viaje imposible", creator:"@story.lab", category:"Historias IA", image:"https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=900&q=85" },
    { id:"d4", title:"Naturaleza imaginaria", creator:"@dreamframes", category:"Otros", image:"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&q=85" }
  ];

  let userPreviews = [];
  let activeFilter = "Todos";
  let selectedFile = null;
  let toastTimer = null;

  function showFatal(message) {
    if (!grid) return;
    grid.replaceChildren();
    const box = document.createElement("div");
    box.className = "empty-state";
    box.setAttribute("role", "alert");
    box.textContent = message;
    grid.append(box);
  }

  if (!grid || !modal || !form || !fileInput || !toastNode) {
    console.error("IA Suprema: faltan elementos obligatorios en index.html.");
    showFatal("No se pudo iniciar la galería. Recarga la página; si el problema continúa, revisa que index.html y app.js sean de la misma versión.");
    return;
  }

  function toast(message) {
    toastNode.textContent = message;
    toastNode.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastNode.classList.remove("show"), 3400);
  }

  function makeId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : "video-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function makeButton(label, className, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", handler);
    return button;
  }

  function render() {
    const search = ($("#searchInput")?.value || "").trim().toLocaleLowerCase("es");
    const videos = [...userPreviews, ...demoVideos].filter(video => {
      const categoryMatches = activeFilter === "Todos" || video.category === activeFilter;
      const textMatches = [video.title, video.creator, video.category].join(" ").toLocaleLowerCase("es").includes(search);
      return categoryMatches && textMatches;
    });

    grid.replaceChildren();
    if (!videos.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No encontramos videos. Prueba otra búsqueda o categoría.";
      grid.append(empty);
      return;
    }

    videos.forEach(data => {
      const card = document.createElement("article");
      card.className = "video-card";
      const thumb = document.createElement("div");
      thumb.className = "video-thumb";

      if (data.url) {
        const player = document.createElement("video");
        player.src = data.url;
        player.controls = true;
        player.playsInline = true;
        player.preload = "metadata";
        player.setAttribute("aria-label", data.title);
        thumb.append(player);
      } else {
        const image = document.createElement("img");
        image.src = data.image;
        image.alt = data.title;
        image.loading = "lazy";
        image.onerror = () => { image.style.display = "none"; thumb.classList.add("image-unavailable"); };
        thumb.append(image);
        const play = document.createElement("span");
        play.className = "play";
        play.textContent = "▶";
        play.setAttribute("aria-hidden", "true");
        thumb.append(play);
      }

      const info = document.createElement("div");
      info.className = "video-info";
      const title = document.createElement("h3");
      title.textContent = data.title;
      const meta = document.createElement("div");
      meta.className = "video-meta";
      const creator = document.createElement("span");
      creator.textContent = data.creator;
      const category = document.createElement("span");
      category.textContent = data.category;
      meta.append(creator, category);

      const actions = document.createElement("div");
      actions.className = "video-actions";
      const view = makeButton("Ver video", "small-btn", () => {
        if (!data.url) {
          toast("Este elemento es una tarjeta de demostración, no un video publicado.");
          return;
        }
        const player = $("video", thumb);
        player?.scrollIntoView({ behavior:"smooth", block:"center" });
        if (player) player.play().catch(() => toast("Pulsa reproducir en el reproductor."));
      });
      const download = makeButton("↓ Descargar", "small-btn primary", () => {
        if (!data.url || !data.file) {
          toast("La descarga pública estará disponible cuando conectemos el almacenamiento del sitio.");
          return;
        }
        const link = document.createElement("a");
        link.href = data.url;
        link.download = data.file.name || "video-ia";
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

  function closeUpload() {
    if (typeof modal.close === "function" && modal.open) modal.close();
    else {
      modal.removeAttribute("open");
      modal.style.display = "";
    }
  }

  $$("#openUploadTop, #openUploadHero, #openUploadSection").forEach(button => {
    button.addEventListener("click", openUpload);
  });

  $("#filters")?.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter || "Todos";
    $$(".filter").forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
  });

  $("#searchInput")?.addEventListener("input", render);

  fileInput.addEventListener("change", () => {
    selectedFile = fileInput.files?.[0] || null;
    const name = $("#fileName");
    if (name) {
      if (!selectedFile) name.textContent = "";
      else {
        const size = (selectedFile.size / 1048576).toFixed(1);
        name.textContent = selectedFile.name + " · " + size + " MB";
      }
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!selectedFile) return toast("Primero selecciona un video.");
    const validType = ["video/mp4", "video/webm", "video/quicktime"].includes(selectedFile.type);
    const validExtension = /\.(mp4|webm|mov)$/i.test(selectedFile.name);
    if (!validType && !validExtension) return toast("Formato no compatible. Usa MP4, WebM o MOV.");
    if (selectedFile.size > 200 * 1024 * 1024) return toast("El video supera el límite de vista previa de 200 MB.");
    if (!window.URL || typeof URL.createObjectURL !== "function") return toast("Safari no pudo crear la vista previa de este archivo.");

    const title = $("#videoTitle")?.value.trim();
    const creator = $("#creatorName")?.value.trim();
    if (!title || !creator || !$("#rightsCheck")?.checked) {
      return toast("Completa los datos y confirma que tienes permiso para compartirlo.");
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    userPreviews.unshift({
      id: makeId(),
      title,
      creator: creator.startsWith("@") ? creator : "@" + creator,
      category: $("#videoCategory")?.value || "Otros",
      url: objectUrl,
      file: selectedFile
    });

    closeUpload();
    form.reset();
    selectedFile = null;
    if ($("#fileName")) $("#fileName").textContent = "";
    activeFilter = "Todos";
    $$(".filter").forEach(item => {
      const active = item.dataset.filter === "Todos";
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
    toast("Vista previa creada en este dispositivo. Aún no es pública.");
    $("#explorar")?.scrollIntoView({ behavior:"smooth" });
  });

  modal.addEventListener("click", event => {
    if (event.target === modal) closeUpload();
  });

  $("#connectTikTok")?.addEventListener("click", () => {
    toast("TikTok todavía no está conectado. Hace falta configurar Login Kit y los permisos oficiales de la aplicación.");
  });

  $$(".filter").forEach(item => item.setAttribute("aria-pressed", String(item.classList.contains("active"))));
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  window.addEventListener("error", event => {
    console.error("IA Suprema error:", event.message);
  });

  render();
})();