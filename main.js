/*
  Nuestra primera Navidad juntos — main.js

  Estructura de carpetas esperada:
    index.html
    styles.css
    main.js
    fotos/foto1.jpg, foto2.jpg, foto3.jpg, foto4.jpg   (coloca aquí tus fotos)
    musica/navidad.mp3                                  (opcional)

  Si una foto no existe se muestra un respaldo visual automáticamente.
  Si la música no existe o el navegador bloquea la reproducción, el
  botón de música se deshabilita solo, sin romper el resto de la página.
*/

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =================================================================
     1. Fondo animado: nieve + luces bokeh doradas
     ================================================================= */

  var canvas = document.getElementById("bg-canvas");
  var ctx = canvas.getContext("2d");
  var width = 0;
  var height = 0;
  var dpr = 1;
  var bokehParticles = [];
  var snowParticles = [];
  var rafId = null;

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

  function initParticles() {
    var isSmallScreen = width < 640;
    var density = prefersReducedMotion ? 0.35 : 1;
    createBokeh(Math.round((isSmallScreen ? 9 : 14) * density));
    createSnow(Math.round((isSmallScreen ? 55 : 130) * density));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    bokehParticles.forEach(function (b) {
      var gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      gradient.addColorStop(0, "rgba(241, 219, 163, " + b.alpha + ")");
      gradient.addColorStop(1, "rgba(241, 219, 163, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "rgba(255, 255, 255, 1)";
    snowParticles.forEach(function (s) {
      ctx.globalAlpha = s.alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function stepParticles() {
    bokehParticles.forEach(function (b) {
      b.y += b.speedY;
      b.x += b.speedX;
      if (b.y + b.r < 0) b.y = height + b.r;
      if (b.x < -b.r) b.x = width + b.r;
      if (b.x > width + b.r) b.x = -b.r;
    });

    snowParticles.forEach(function (s) {
      s.sway += s.swaySpeed;
      s.y += s.speedY;
      s.x += s.drift + Math.sin(s.sway) * 0.3;
      if (s.y - s.r > height) {
        s.y = -s.r;
        s.x = rand(0, width);
      }
      if (s.x < -5) s.x = width + 5;
      if (s.x > width + 5) s.x = -5;
    });
  }

  function loop() {
    stepParticles();
    drawFrame();
    rafId = window.requestAnimationFrame(loop);
  }

  function startAnimation() {
    if (rafId) return;
    if (prefersReducedMotion) {
      drawFrame();
    } else {
      loop();
    }
  }

  function stopAnimation() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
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
  });

  window.addEventListener("orientationchange", function () {
    window.setTimeout(function () {
      resizeCanvas();
      initParticles();
    }, 150);
  });

  resizeCanvas();
  initParticles();
  startAnimation();

  /* =================================================================
     2. Música navideña opcional (con respaldo seguro si no existe)
     ================================================================= */

  var musicToggle = document.getElementById("musicToggle");
  var musicIcon = document.getElementById("musicIcon");
  var musicLabel = document.getElementById("musicLabel");
  var audio = null;
  var musicAvailable = true;

  function disableMusic() {
    musicAvailable = false;
    musicToggle.disabled = true;
    musicToggle.title = "Música no disponible";
    musicLabel.textContent = "Música no disponible";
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

  musicToggle.addEventListener("click", function () {
    if (!musicAvailable || !audio) return;

    if (audio.paused) {
      var playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            musicToggle.classList.add("is-playing");
            musicToggle.setAttribute("aria-pressed", "true");
            musicIcon.textContent = "\u23F8";
            musicLabel.textContent = "Pausar música";
          })
          .catch(disableMusic);
      }
    } else {
      audio.pause();
      musicToggle.classList.remove("is-playing");
      musicToggle.setAttribute("aria-pressed", "false");
      musicIcon.textContent = "\u266A";
      musicLabel.textContent = "Reproducir música navideña";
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
  var photoFallback = document.getElementById("photoFallback");
  var photoCaption = document.getElementById("photoCaption");

  var activeImg = photoA;
  var inactiveImg = photoB;
  var currentPhotoIndex = -1;

  function showPhotoForSegment(segmentIndex) {
    var index = segmentIndex % photos.length;
    if (index === currentPhotoIndex) return;
    currentPhotoIndex = index;

    var photo = photos[index];
    photoFallback.hidden = true;

    inactiveImg.onload = function () {
      photoFallback.hidden = true;
      activeImg.classList.remove("is-active", "is-kenburns");
      inactiveImg.classList.add("is-active");
      void inactiveImg.offsetWidth; // fuerza reflow para reiniciar la animación
      inactiveImg.classList.add("is-kenburns");
      photoCaption.textContent = photo.caption || "";

      var temp = activeImg;
      activeImg = inactiveImg;
      inactiveImg = temp;
    };

    inactiveImg.onerror = function () {
      photoFallback.hidden = false;
      photoCaption.textContent = photo.caption || "";
      activeImg.classList.remove("is-active", "is-kenburns");
      inactiveImg.classList.remove("is-active");
    };

    inactiveImg.alt = photo.alt || "";
    inactiveImg.src = photo.src;
  }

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

  var typeState = {
    segmentIndex: 0,
    charIndex: 0,
    paused: false,
    finished: false,
    phase: "typing", // "typing" | "waiting"
    timerId: null,
    currentP: null,
  };

  function settlePreviousParagraphs() {
    var paragraphs = letterText.querySelectorAll("p");
    for (var i = 0; i < paragraphs.length - 1; i++) {
      paragraphs[i].classList.add("is-settled");
    }
  }

  function buildParagraph(segment) {
    var p = document.createElement("p");
    if (segment.isClosing) p.classList.add("letter-closing");
    letterText.appendChild(p);
    return p;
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
      settlePreviousParagraphs();
      typeState.currentP = buildParagraph(segments[typeState.segmentIndex]);
      window.requestAnimationFrame(function () {
        typeState.currentP.classList.add("is-in");
      });
      showPhotoForSegment(typeState.segmentIndex);
    }
    typeStep();
  }

  function typeStep() {
    if (typeState.paused || typeState.finished) return;

    var segment = segments[typeState.segmentIndex];
    var text = segment.text;

    if (typeState.charIndex < text.length) {
      typeState.charIndex++;
      typeState.currentP.textContent = text.slice(0, typeState.charIndex);
      var lastChar = text.charAt(typeState.charIndex - 1);
      var delay = 24 + Math.random() * 18;
      if (lastChar === "." || lastChar === "," || lastChar === ";" || lastChar === "…") {
        delay += 150;
      }
      typeState.timerId = window.setTimeout(typeStep, delay);
    } else {
      scheduleNextSegment(text);
    }
  }

  function finishLetter() {
    typeState.finished = true;
    pauseBtn.disabled = true;
    window.clearTimeout(typeState.timerId);
  }

  function resetLetter() {
    window.clearTimeout(typeState.timerId);
    typeState.segmentIndex = 0;
    typeState.charIndex = 0;
    typeState.paused = false;
    typeState.finished = false;
    typeState.phase = "typing";
    typeState.currentP = null;

    pauseBtn.disabled = false;
    pauseBtn.textContent = "Pausar";
    letterText.innerHTML = "";
    srAnnounce.textContent = "";
    currentPhotoIndex = -1;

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

    srAnnounce.textContent = fullText.join(" ");
    showPhotoForSegment(segments.length - 1);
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

  openGiftBtn.addEventListener("click", function () {
    introScreen.classList.add("is-leaving");
    window.setTimeout(
      function () {
        introScreen.hidden = true;
        letterScreen.hidden = false;

        if (prefersReducedMotion) {
          readAllNow();
        } else {
          startSegment();
        }
      },
      prefersReducedMotion ? 0 : 650
    );
  });
})();
