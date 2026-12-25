/*
  Nuestra primera Navidad juntos — main.js

  Estructura de carpetas esperada:
    index.html
    styles.css
    main.js
    fotos/foto1.jpg, foto2.jpg, foto3.jpg, foto4.jpg   (coloca aquí tus fotos)
    musica/navidad.mp3                                  (opcional)

  Si una foto no existe se muestra un respaldo visual automáticamente.
  La música intenta reproducirse sola; si el navegador bloquea el autoplay,
  se activa con el primer toque/clic/tecla. Si el archivo no existe, el
  botón de música se deshabilita solo, sin romper el resto de la página.
*/

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =================================================================
     1. Fondo animado: estrellas + nieve + luces bokeh doradas
     ================================================================= */

  var canvas = document.getElementById("bg-canvas");
  var ctx = canvas.getContext("2d");
  var width = 0;
  var height = 0;
  var dpr = 1;
  var bokehParticles = [];
  var snowParticles = [];
  var stars = [];
  var shootingStars = [];
  var sparkles = [];
  var twinkleTime = 0;
  var rafId = null;
  var lastFrameTime = 0;

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createBokeh(count) {
    bokehParticles = [];
    for (var i = 0; i < count; i++) {
      bokehParticles.push({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(40, 120),
        speedY: rand(-0.06, -0.015),
        speedX: rand(-0.03, 0.03),
        alpha: rand(0.03, 0.09),
      });
    }
  }

  function createSnow(count) {
    snowParticles = [];
    for (var i = 0; i < count; i++) {
      snowParticles.push({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(1, 3.2),
        speedY: rand(0.25, 0.9),
        drift: rand(-0.4, 0.4),
        sway: rand(0, Math.PI * 2),
        swaySpeed: rand(0.004, 0.012),
        alpha: rand(0.4, 0.9),
      });
    }
  }

  function createStars(count) {
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: rand(0, width),
        y: rand(0, height * 0.82),
        r: rand(0.5, 1.6),
        baseAlpha: rand(0.25, 0.85),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.015, 0.045),
        gold: Math.random() < 0.35,
      });
    }
  }

  function initParticles() {
    var isSmallScreen = width < 640;
    var density = prefersReducedMotion ? 0.35 : 1;
    createStars(Math.round((isSmallScreen ? 45 : 90) * density));
    createBokeh(Math.round((isSmallScreen ? 9 : 14) * density));
    createSnow(Math.round((isSmallScreen ? 55 : 130) * density));
    shootingStars = [];
  }

  function spawnShootingStar() {
    shootingStars.push({
      x: rand(width * 0.35, width * 1.05),
      y: rand(-20, height * 0.35),
      vx: rand(-8.5, -5) * (width < 640 ? 0.7 : 1),
      vy: rand(4, 6.5),
      length: rand(70, 140),
      lineWidth: rand(1.2, 2.2),
      alpha: rand(0.55, 0.9),
      life: 1,
    });
  }

  function spawnSparkles(x, y, count) {
    if (prefersReducedMotion) return;
    var total = count || 12;
    for (var i = 0; i < total; i++) {
      var angle = rand(0, Math.PI * 2);
      var speed = rand(0.8, 2.8);
      sparkles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        r: rand(1, 2.5),
        life: 1,
        decay: rand(0.014, 0.03),
        gold: Math.random() < 0.65,
      });
    }
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    // Estrellas titilando
    for (var i = 0; i < stars.length; i++) {
      var star = stars[i];
      var twinkle = prefersReducedMotion
        ? 0.85
        : 0.55 + 0.45 * Math.sin(star.phase + twinkleTime * star.speed);
      ctx.globalAlpha = star.baseAlpha * twinkle;
      ctx.fillStyle = star.gold ? "#f1dba3" : "#ffffff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Luces bokeh doradas
    bokehParticles.forEach(function (b) {
      var gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      gradient.addColorStop(0, "rgba(241, 219, 163, " + b.alpha + ")");
      gradient.addColorStop(1, "rgba(241, 219, 163, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Estrellas fugaces
    shootingStars.forEach(function (s) {
      var speed = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
      if (!speed) return;
      var tailX = s.x - (s.vx / speed) * s.length;
      var tailY = s.y - (s.vy / speed) * s.length;
      var trail = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      trail.addColorStop(0, "rgba(241, 219, 163, 0)");
      trail.addColorStop(0.7, "rgba(241, 219, 163, " + s.alpha * 0.45 + ")");
      trail.addColorStop(1, "rgba(255, 248, 225, " + s.alpha + ")");
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.strokeStyle = trail;
      ctx.lineWidth = s.lineWidth;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Destellos al tocar/hacer clic en la pantalla
    sparkles.forEach(function (sp) {
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.gold ? "#f1dba3" : "#fff8e1";
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Copos de nieve
    ctx.fillStyle = "rgba(255, 255, 255, 1)";
    snowParticles.forEach(function (s) {
      ctx.globalAlpha = s.alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function stepParticles(dt) {
    twinkleTime += dt;

    bokehParticles.forEach(function (b) {
      b.y += b.speedY * dt;
      b.x += b.speedX * dt;
      if (b.y + b.r < 0) b.y = height + b.r;
      if (b.x < -b.r) b.x = width + b.r;
      if (b.x > width + b.r) b.x = -b.r;
    });

    snowParticles.forEach(function (s) {
      s.sway += s.swaySpeed * dt;
      s.y += s.speedY * dt;
      s.x += (s.drift + Math.sin(s.sway) * 0.3) * dt;
      if (s.y - s.r > height) {
        s.y = -s.r;
        s.x = rand(0, width);
      }
      if (s.x < -5) s.x = width + 5;
      if (s.x > width + 5) s.x = -5;
    });

    if (!prefersReducedMotion && Math.random() < 0.0035 * dt) {
      spawnShootingStar();
    }
    for (var i = shootingStars.length - 1; i >= 0; i--) {
      var s = shootingStars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= 0.014 * dt;
      if (s.life <= 0 || s.y > height + 120 || s.x < -220) {
        shootingStars.splice(i, 1);
      }
    }

    for (var j = sparkles.length - 1; j >= 0; j--) {
      var sp = sparkles[j];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 0.035 * dt;
      sp.life -= sp.decay * dt;
      if (sp.life <= 0) {
        sparkles.splice(j, 1);
      }
    }
  }

  function loop(timestamp) {
    if (!lastFrameTime) lastFrameTime = timestamp;
    var dt = Math.min((timestamp - lastFrameTime) / 16.667, 3);
    if (dt > 0) {
      lastFrameTime = timestamp;
      stepParticles(dt);
    }
    drawFrame();
    rafId = window.requestAnimationFrame(loop);
  }

  function startAnimation() {
    if (rafId) return;
    if (prefersReducedMotion) {
      drawFrame();
    } else {
      lastFrameTime = 0;
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function stopAnimation() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTime = 0;
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  });

  window.addEventListener("resize", function () {
    resizeCanvas();
    initParticles();
    if (prefersReducedMotion) drawFrame();
  });

  window.addEventListener("orientationchange", function () {
    window.setTimeout(function () {
      resizeCanvas();
      initParticles();
      if (prefersReducedMotion) drawFrame();
    }, 150);
  });

  window.addEventListener(
    "pointerdown",
    function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      spawnSparkles(event.clientX, event.clientY);
    },
    { passive: true }
  );

  resizeCanvas();
  initParticles();
  startAnimation();

  /* =================================================================
     2. Música navideña con autoplay + respaldo por gesto del usuario
     ================================================================= */

  var musicToggle = document.getElementById("musicToggle");
  var musicIcon = document.getElementById("musicIcon");
  var musicLabel = document.getElementById("musicLabel");
  var musicHint = document.getElementById("musicHint");
  var audio = null;
  var musicAvailable = true;
  var musicStarting = false;
  var autoplayBlocked = false;
  var userPaused = false;
  var gestureUnlockArmed = false;
  var gestureEvents = ["pointerdown", "keydown", "touchstart", "click"];

  function setMusicPlayingUi() {
    musicToggle.classList.remove("is-hinting");
    musicToggle.classList.add("is-playing");
    musicToggle.setAttribute("aria-pressed", "true");
    musicIcon.textContent = "\u23F8";
    musicLabel.textContent = "Pausar música navideña";
    musicToggle.title = "Pausar música navideña";
  }

  function setMusicPausedUi() {
    musicToggle.classList.remove("is-playing");
    musicToggle.setAttribute("aria-pressed", "false");
    musicIcon.textContent = "\u266A";
    musicLabel.textContent = "Reproducir música navideña";
    musicToggle.title = "Reproducir música navideña";
  }

  function hideMusicHint() {
    if (musicHint) musicHint.hidden = true;
    musicToggle.classList.remove("is-hinting");
  }

  function showMusicHint() {
    musicToggle.classList.add("is-hinting");
    if (musicHint) musicHint.hidden = false;
  }

  function disarmGestureUnlock() {
    if (!gestureUnlockArmed) return;
    gestureUnlockArmed = false;
    for (var i = 0; i < gestureEvents.length; i++) {
      document.removeEventListener(gestureEvents[i], onGlobalGesture, false);
    }
  }

  function armGestureUnlock() {
    if (gestureUnlockArmed || !musicAvailable) return;
    gestureUnlockArmed = true;
    for (var i = 0; i < gestureEvents.length; i++) {
      document.addEventListener(gestureEvents[i], onGlobalGesture, false);
    }
  }

  function onGlobalGesture(event) {
    if (!gestureUnlockArmed) return;
    if (musicToggle && musicToggle.contains(event.target)) return;
    if (autoplayBlocked && !userPaused) {
      attemptPlay();
    }
  }

  function disableMusic() {
    if (!musicAvailable) return;
    musicAvailable = false;
    musicStarting = false;
    autoplayBlocked = false;
    disarmGestureUnlock();
    hideMusicHint();
    if (audio) {
      try {
        audio.pause();
      } catch (err) {
        // El audio no estaba disponible; no hay nada más que hacer.
      }
    }
    musicToggle.disabled = true;
    musicToggle.classList.remove("is-playing");
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.title = "Música no disponible";
    musicLabel.textContent = "Música no disponible";
    musicIcon.textContent = "\u266A";
  }

  function handlePlayFailure(err) {
    var name = err && err.name ? err.name : "";
    if (name === "NotSupportedError") {
      disableMusic();
      return;
    }
    if (musicAvailable && !userPaused) {
      autoplayBlocked = true;
      setMusicPausedUi();
      showMusicHint();
      armGestureUnlock();
    }
  }

  function attemptPlay() {
    if (!musicAvailable || !audio || !audio.paused || musicStarting) return;
    musicStarting = true;

    var playResult;
    try {
      playResult = audio.play();
    } catch (err) {
      musicStarting = false;
      handlePlayFailure(err);
      return;
    }

    if (playResult && typeof playResult.then === "function") {
      playResult
        .then(function () {
          musicStarting = false;
          autoplayBlocked = false;
          userPaused = false;
          setMusicPlayingUi();
          hideMusicHint();
          disarmGestureUnlock();
        })
        .catch(function (err) {
          musicStarting = false;
          handlePlayFailure(err);
        });
    } else {
      // Navegadores antiguos: play() no devuelve promesa.
      musicStarting = false;
      if (!audio.paused) {
        autoplayBlocked = false;
        userPaused = false;
        setMusicPlayingUi();
        hideMusicHint();
        disarmGestureUnlock();
      } else {
        handlePlayFailure({ name: "NotAllowedError" });
      }
    }
  }

  function setupAudio() {
    try {
      audio = new Audio("./musica/navidad.mp3");
      audio.loop = true;
      audio.volume = 0.5;
      audio.preload = "auto";
      audio.addEventListener("error", disableMusic);
    } catch (err) {
      disableMusic();
    }
  }

  setupAudio();
  setMusicPausedUi();
  if (musicAvailable && audio) {
    // Intento de reproducción automática al cargar; si el navegador lo
    // bloquea, el primer gesto del usuario la activa.
    attemptPlay();
  }

  musicToggle.addEventListener("click", function () {
    if (!musicAvailable || !audio) return;

    if (userPaused || audio.paused) {
      userPaused = false;
      autoplayBlocked = false;
      attemptPlay();
    } else {
      userPaused = true;
      autoplayBlocked = false;
      musicStarting = false;
      audio.pause();
      setMusicPausedUi();
      hideMusicHint();
      disarmGestureUnlock();
    }
  });

  /* =================================================================
     3. Galería de fotos (edita estas rutas y textos a tu gusto)
     ================================================================= */

  var photos = [
    {
      src: "./fotos/foto1.jpg",
      alt: "Nuestro primer recuerdo juntos",
      caption: "Donde todo comenzó",
    },
    {
      src: "./fotos/foto2.jpg",
      alt: "Un momento que guardamos en el corazón",
      caption: "Contigo, todo tiene sentido",
    },
    {
      src: "./fotos/foto3.jpg",
      alt: "Una sonrisa que lo cambió todo",
      caption: "La razón de seguir adelante",
    },
    {
      src: "./fotos/foto4.jpg",
      alt: "Nuestra primera Navidad juntos",
      caption: "Feliz Navidad, amor mío",
    },
  ];

  var photoA = document.getElementById("photoA");
  var photoB = document.getElementById("photoB");
  var photoFrame = document.getElementById("photoFrame");
  var photoFallback = document.getElementById("photoFallback");
  var photoCaption = document.getElementById("photoCaption");
  var photoCounter = document.getElementById("photoCounter");
  var photoPrevBtn = document.getElementById("photoPrevBtn");
  var photoNextBtn = document.getElementById("photoNextBtn");
  var photoExpandBtn = document.getElementById("photoExpandBtn");
  var photoThumbs = document.getElementById("photoThumbs");

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");

  var activeImg = photoB;
  var inactiveImg = photoA;
  var currentPhotoIndex = -1;
  var photoRequestId = 0;
  var photoThumbButtons = [];
  var galleryStarted = false;
  var galleryHoverPaused = false;
  var galleryTimer = null;
  var galleryInterval = prefersReducedMotion ? 6000 : 5200;
  var lightboxOpen = false;
  var lastFocusedElement = null;
  var suppressPhotoClick = false;
  var touchStartX = 0;
  var touchStartY = 0;
  var touchTracking = false;

  function normalizePhotoIndex(index) {
    return ((index % photos.length) + photos.length) % photos.length;
  }

  function updateThumbState() {
    photoThumbButtons.forEach(function (button, i) {
      if (i === currentPhotoIndex) {
        button.classList.add("is-current");
        button.setAttribute("aria-selected", "true");
      } else {
        button.classList.remove("is-current");
        button.setAttribute("aria-selected", "false");
      }
    });
  }

  function updateLightboxContent(index) {
    var photo = photos[index];
    if (!photo) return;
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt || "";
    lightboxCaption.textContent = photo.caption || "";
    lightboxCounter.textContent = index + 1 + " / " + photos.length;
  }

  function updatePhotoMeta(index) {
    var photo = photos[index];
    photoCaption.textContent = photo.caption || "";
    photoCounter.textContent = index + 1 + " / " + photos.length;

    photoCaption.classList.remove("is-revealing");
    photoCounter.classList.remove("is-revealing");
    void photoCaption.offsetWidth;
    photoCaption.classList.add("is-revealing");
    photoCounter.classList.add("is-revealing");

    updateThumbState();
    if (lightboxOpen) updateLightboxContent(index);
  }

  function showPhoto(index) {
    if (!photos.length) return;
    var targetIndex = normalizePhotoIndex(index);
    if (targetIndex === currentPhotoIndex) return;
    currentPhotoIndex = targetIndex;

    var photo = photos[targetIndex];
    var requestId = ++photoRequestId;
    var incoming = inactiveImg;
    var settled = false;

    updatePhotoMeta(targetIndex);

    function handlePhotoLoad() {
      if (settled || requestId !== photoRequestId) return;
      settled = true;
      incoming.onload = null;
      incoming.onerror = null;
      photoFallback.hidden = true;
      activeImg.classList.remove("is-active", "is-kenburns");
      incoming.classList.add("is-active");
      void incoming.offsetWidth; // fuerza reflow para reiniciar la animación
      incoming.classList.add("is-kenburns");

      var temp = activeImg;
      activeImg = incoming;
      inactiveImg = temp;
    }

    function handlePhotoError() {
      if (settled || requestId !== photoRequestId) return;
      settled = true;
      incoming.onload = null;
      incoming.onerror = null;
      photoFallback.hidden = false;
      activeImg.classList.remove("is-active", "is-kenburns");
      incoming.classList.remove("is-active", "is-kenburns");
    }

    incoming.onload = handlePhotoLoad;
    incoming.onerror = handlePhotoError;
    incoming.alt = photo.alt || "";

    var sameSrc = incoming.getAttribute("src") === photo.src;
    incoming.src = photo.src;

    // Si la imagen ya estaba cargada en este mismo <img>, aseguramos el cambio.
    if (sameSrc && incoming.complete) {
      window.setTimeout(function () {
        if (incoming.naturalWidth > 0) {
          handlePhotoLoad();
        } else {
          handlePhotoError();
        }
      }, 0);
    }
  }

  function goToPhoto(index, fromUser) {
    if (!photos.length) return;
    showPhoto(index);
    if (fromUser) restartGalleryTimer();
  }

  function nextPhoto(fromUser) {
    goToPhoto(currentPhotoIndex + 1, fromUser);
  }

  function prevPhoto(fromUser) {
    goToPhoto(currentPhotoIndex - 1, fromUser);
  }

  function stopGalleryTimer() {
    if (galleryTimer) {
      window.clearInterval(galleryTimer);
      galleryTimer = null;
    }
  }

  function startGalleryTimer() {
    stopGalleryTimer();
    if (!galleryStarted || galleryHoverPaused || lightboxOpen || document.hidden) {
      return;
    }
    galleryTimer = window.setInterval(function () {
      if (!lightboxOpen) showPhoto(currentPhotoIndex + 1);
    }, galleryInterval);
  }

  function restartGalleryTimer() {
    startGalleryTimer();
  }

  function openLightbox() {
    if (lightboxOpen || currentPhotoIndex < 0) return;
    lightboxOpen = true;
    lastFocusedElement = document.activeElement;
    stopGalleryTimer();
    updateLightboxContent(currentPhotoIndex);
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    if (lightboxClose && typeof lightboxClose.focus === "function") {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightboxOpen) return;
    lightboxOpen = false;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
    startGalleryTimer();
  }

  function buildThumbnails() {
    photoThumbs.innerHTML = "";
    photoThumbButtons = [];
    photos.forEach(function (photo, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "photo-thumb";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", "false");
      button.setAttribute(
        "aria-label",
        "Ver foto " +
          (index + 1) +
          " de " +
          photos.length +
          (photo.caption ? ": " + photo.caption : "")
      );

      var img = document.createElement("img");
      img.alt = "";
      img.src = photo.src;
      img.addEventListener("error", function () {
        button.classList.add("is-missing");
      });
      button.appendChild(img);

      var number = document.createElement("span");
      number.className = "photo-thumb-num";
      number.setAttribute("aria-hidden", "true");
      number.textContent = String(index + 1);
      button.appendChild(number);

      button.addEventListener("click", function () {
        goToPhoto(index, true);
      });

      photoThumbs.appendChild(button);
      photoThumbButtons.push(button);
    });
  }

  photoPrevBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    prevPhoto(true);
  });

  photoNextBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    nextPhoto(true);
  });

  photoExpandBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    openLightbox();
  });

  photoFrame.addEventListener("click", function (event) {
    var target = event.target;
    if (target && target.closest && target.closest("button")) return;
    if (suppressPhotoClick) {
      suppressPhotoClick = false;
      return;
    }
    openLightbox();
  });

  photoFrame.addEventListener(
    "touchstart",
    function (event) {
      if (event.touches.length !== 1) return;
      touchTracking = true;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  photoFrame.addEventListener(
    "touchend",
    function (event) {
      if (!touchTracking) return;
      touchTracking = false;
      if (!event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      var dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        suppressPhotoClick = true;
        window.setTimeout(function () {
          suppressPhotoClick = false;
        }, 350);
        if (dx < 0) {
          nextPhoto(true);
        } else {
          prevPhoto(true);
        }
      }
    },
    { passive: true }
  );

  photoFrame.addEventListener(
    "touchcancel",
    function () {
      touchTracking = false;
    },
    { passive: true }
  );

  photoFrame.addEventListener("pointerenter", function (event) {
    if (event.pointerType !== "mouse") return;
    galleryHoverPaused = true;
    stopGalleryTimer();
  });

  photoFrame.addEventListener("pointerleave", function (event) {
    if (event.pointerType !== "mouse") return;
    galleryHoverPaused = false;
    startGalleryTimer();
  });

  photoThumbs.addEventListener("pointerenter", function (event) {
    if (event.pointerType !== "mouse") return;
    galleryHoverPaused = true;
    stopGalleryTimer();
  });

  photoThumbs.addEventListener("pointerleave", function (event) {
    if (event.pointerType !== "mouse") return;
    galleryHoverPaused = false;
    startGalleryTimer();
  });

  lightboxClose.addEventListener("click", closeLightbox);

  lightboxPrev.addEventListener("click", function () {
    prevPhoto(false);
  });

  lightboxNext.addEventListener("click", function () {
    nextPhoto(false);
  });

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (lightboxOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        prevPhoto(false);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        nextPhoto(false);
      }
      return;
    }
    if (letterScreen && !letterScreen.hidden) {
      if (event.key === "ArrowLeft") {
        prevPhoto(true);
      } else if (event.key === "ArrowRight") {
        nextPhoto(true);
      }
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopGalleryTimer();
    } else {
      startGalleryTimer();
    }
  });

  // Precarga las fotos para que el cambio entre recuerdos sea fluido.
  photos.forEach(function (photo) {
    var preload = new Image();
    preload.src = photo.src;
  });

  buildThumbnails();
  showPhoto(0);

  /* =================================================================
     4. Carta con revelado progresivo (máquina de escribir + fade-in)
     ================================================================= */

  var segments = [
    {
      text:
        "Amor, primero ya que leíste la carta… amor, no queda más que " +
        "agradecerte por estar en mi vida, por aparecer acá, por estar " +
        "conmigo. Yo sé que tú eres la indicada; tú llegaste a mi vida " +
        "justo cuando más te necesitaba.",
    },
    {
      text:
        "Gracias, eres mi todo y siempre te cuidaré y te respetaré por " +
        "siempre y para siempre. Gracias por este año; conocerte fue el " +
        "milagro y el regalo que Dios me dio para enseñarme que la vida " +
        "es hermosa y que hay una razón por la cual superarse y seguir " +
        "adelante.",
    },
    {
      text:
        "Le diste color a mi vida, le diste sentido y dirección. Te amo, " +
        "gracias por ser tú, amo todo de ti, amor, nunca lo olvides.",
    },
    {
      text:
        "Feliz Navidad, primera Navidad juntos. Feliz Navidad, amor de mi vida.",
      isClosing: true,
    },
  ];

  var letterText = document.getElementById("letterText");
  var srAnnounce = document.getElementById("srAnnounce");
  var pauseBtn = document.getElementById("pauseBtn");
  var repeatBtn = document.getElementById("repeatBtn");
  var readAllBtn = document.getElementById("readAllBtn");
  var letterStep = document.getElementById("letterStep");
  var letterProgress = document.getElementById("letterProgress");
  var letterProgressFill = document.getElementById("letterProgressFill");
  var totalLetterChars = segments.reduce(function (sum, segment) {
    return sum + segment.text.length;
  }, 0);

  var typeState = {
    segmentIndex: 0,
    charIndex: 0,
    paused: false,
    finished: false,
    phase: "typing", // "typing" | "waiting"
    timerId: null,
    currentP: null,
    currentTextNode: null,
    currentCaret: null,
  };
  var lastLetterPercent = -1;

  function updateLetterProgress(segmentIndex, charIndex, finished) {
    var done = 0;
    for (var i = 0; i < segments.length; i++) {
      if (finished || i < segmentIndex) {
        done += segments[i].text.length;
      } else if (i === segmentIndex) {
        done += Math.min(charIndex, segments[i].text.length);
      }
    }
    var percent = totalLetterChars
      ? Math.min(100, Math.round((done / totalLetterChars) * 100))
      : 0;

    if (percent !== lastLetterPercent) {
      lastLetterPercent = percent;
      if (letterProgressFill) letterProgressFill.style.width = percent + "%";
      if (letterProgress) {
        letterProgress.setAttribute("aria-valuenow", String(percent));
      }
    }

    if (letterStep) {
      if (finished) {
        letterStep.textContent = "Carta completa";
      } else if (segmentIndex < segments.length) {
        letterStep.textContent =
          "Párrafo " + (segmentIndex + 1) + " / " + segments.length;
      }
    }
  }

  function settlePreviousParagraphs() {
    var paragraphs = letterText.querySelectorAll("p");
    for (var i = 0; i < paragraphs.length; i++) {
      paragraphs[i].classList.add("is-settled");
    }
  }

  function removeCaret() {
    if (typeState.currentCaret && typeState.currentCaret.parentNode) {
      typeState.currentCaret.parentNode.removeChild(typeState.currentCaret);
    }
    typeState.currentCaret = null;
  }

  function buildParagraph(segment) {
    var p = document.createElement("p");
    if (segment.isClosing) p.classList.add("letter-closing");

    var textNode = document.createTextNode("");
    var caret = document.createElement("span");
    caret.className = "caret";
    caret.setAttribute("aria-hidden", "true");

    p.appendChild(textNode);
    p.appendChild(caret);
    letterText.appendChild(p);

    typeState.currentP = p;
    typeState.currentTextNode = textNode;
    typeState.currentCaret = caret;
    return p;
  }

  function keepActiveParagraphVisible() {
    if (letterText.scrollHeight <= letterText.clientHeight + 2) return;
    var distanceFromBottom =
      letterText.scrollHeight - letterText.scrollTop - letterText.clientHeight;
    if (distanceFromBottom < 90) {
      letterText.scrollTop = letterText.scrollHeight;
    }
  }

  function scheduleNextSegment(fullText) {
    typeState.phase = "waiting";
    srAnnounce.textContent = fullText;
    typeState.timerId = window.setTimeout(function () {
      typeState.segmentIndex++;
      typeState.charIndex = 0;
      typeState.phase = "typing";
      startSegment();
    }, 1500);
  }

  function startSegment() {
    if (typeState.segmentIndex >= segments.length) {
      finishLetter();
      return;
    }
    if (typeState.charIndex === 0) {
      removeCaret();
      settlePreviousParagraphs();
      var paragraph = buildParagraph(segments[typeState.segmentIndex]);
      window.requestAnimationFrame(function () {
        paragraph.classList.add("is-in");
      });
    }
    updateLetterProgress(typeState.segmentIndex, typeState.charIndex, false);
    typeStep();
  }

  function typeStep() {
    if (typeState.paused || typeState.finished) return;

    var segment = segments[typeState.segmentIndex];
    if (!segment) return;
    var text = segment.text;

    if (typeState.charIndex < text.length) {
      typeState.charIndex++;
      if (typeState.currentTextNode) {
        typeState.currentTextNode.nodeValue = text.slice(0, typeState.charIndex);
      }
      updateLetterProgress(typeState.segmentIndex, typeState.charIndex, false);
      if (typeState.charIndex % 6 === 0 || typeState.charIndex === text.length) {
        keepActiveParagraphVisible();
      }
      var lastChar = text.charAt(typeState.charIndex - 1);
      var delay = 24 + Math.random() * 18;
      if (
        lastChar === "." ||
        lastChar === "," ||
        lastChar === ";" ||
        lastChar === "\u2026"
      ) {
        delay += 150;
      }
      typeState.timerId = window.setTimeout(typeStep, delay);
    } else {
      removeCaret();
      scheduleNextSegment(text);
    }
  }

  function finishLetter() {
    typeState.finished = true;
    removeCaret();
    pauseBtn.disabled = true;
    window.clearTimeout(typeState.timerId);
    updateLetterProgress(segments.length, 0, true);
  }

  function resetLetter() {
    window.clearTimeout(typeState.timerId);
    typeState.segmentIndex = 0;
    typeState.charIndex = 0;
    typeState.paused = false;
    typeState.finished = false;
    typeState.phase = "typing";
    typeState.currentP = null;
    typeState.currentTextNode = null;
    typeState.currentCaret = null;

    pauseBtn.disabled = false;
    pauseBtn.textContent = "Pausar";
    letterText.innerHTML = "";
    letterText.scrollTop = 0;
    srAnnounce.textContent = "";
    updateLetterProgress(0, 0, false);

    if (prefersReducedMotion) {
      readAllNow();
    } else {
      startSegment();
    }
  }

  function readAllNow() {
    window.clearTimeout(typeState.timerId);
    typeState.finished = true;
    typeState.paused = false;
    typeState.phase = "typing";
    typeState.currentP = null;
    typeState.currentTextNode = null;
    typeState.currentCaret = null;
    pauseBtn.disabled = true;
    pauseBtn.textContent = "Pausar";

    letterText.innerHTML = "";
    var fullText = [];
    segments.forEach(function (segment, i) {
      var p = document.createElement("p");
      p.classList.add("is-in");
      if (i < segments.length - 1) p.classList.add("is-settled");
      if (segment.isClosing) p.classList.add("letter-closing");
      p.textContent = segment.text;
      letterText.appendChild(p);
      fullText.push(segment.text);
    });
    letterText.scrollTop = 0;

    srAnnounce.textContent = fullText.join(" ");
    updateLetterProgress(segments.length, 0, true);
  }

  pauseBtn.addEventListener("click", function () {
    if (typeState.finished) return;

    typeState.paused = !typeState.paused;
    pauseBtn.textContent = typeState.paused ? "Reanudar" : "Pausar";

    if (typeState.paused) {
      window.clearTimeout(typeState.timerId);
    } else if (typeState.phase === "typing") {
      typeStep();
    } else {
      scheduleNextSegment(segments[typeState.segmentIndex].text);
    }
  });

  repeatBtn.addEventListener("click", resetLetter);
  readAllBtn.addEventListener("click", readAllNow);

  /* =================================================================
     5. Transición de la pantalla inicial a la carta
     ================================================================= */

  var introScreen = document.getElementById("introScreen");
  var letterScreen = document.getElementById("letterScreen");
  var openGiftBtn = document.getElementById("openGiftBtn");
  var introOpening = false;

  openGiftBtn.addEventListener("click", function () {
    if (introOpening) return;
    introOpening = true;
    openGiftBtn.disabled = true;
    var giftRect = openGiftBtn.getBoundingClientRect();
    if (!prefersReducedMotion) {
      spawnSparkles(
        giftRect.left + giftRect.width / 2,
        giftRect.top + giftRect.height / 2,
        28
      );
    }
    introScreen.classList.add("is-leaving");

    window.setTimeout(
      function () {
        introScreen.hidden = true;
        letterScreen.hidden = false;
        letterText.scrollTop = 0;
        galleryStarted = true;
        startGalleryTimer();

        if (prefersReducedMotion) {
          readAllNow();
        } else {
          startSegment();
        }
      },
      prefersReducedMotion ? 20 : 650
    );
  });
})();
