(() => {
  "use strict";

  // 1. Confetti Engine
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  const colors = ["#d92638", "#f59e0b", "#10b981", "#38bdf8", "#a855f7", "#fde047"];
  let particles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function spawnConfetti(count = 90, originX = window.innerWidth / 2, originY = window.innerHeight * 0.35) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        life: 110 + Math.random() * 50,
      });
    }
    if (!animId) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      p.life -= 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.min(1, p.life / 35);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(animateConfetti);
    } else {
      animId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  document.getElementById("confetti-btn").addEventListener("click", () => {
    spawnConfetti(120);
  });

  // Gentle welcome burst
  setTimeout(() => spawnConfetti(65), 400);

  // 2. Web Audio Birthday Synth
  let audioCtx = null;
  let isPlayingMusic = false;
  let musicTimer = null;
  const musicBtn = document.getElementById("music-toggle");

  // Happy Birthday melody (Hz, duration in ms)
  const melody = [
    [261.63, 250], [261.63, 200], [293.66, 450], [261.63, 450], [349.23, 450], [329.63, 800],
    [261.63, 250], [261.63, 200], [293.66, 450], [261.63, 450], [392.0, 450], [349.23, 800],
    [261.63, 250], [261.63, 200], [523.25, 450], [440.0, 450], [349.23, 450], [329.63, 450], [293.66, 700],
    [466.16, 250], [466.16, 200], [440.0, 450], [349.23, 450], [392.0, 450], [349.23, 900],
  ];

  function stopMusic() {
    isPlayingMusic = false;
    clearTimeout(musicTimer);
    musicBtn.textContent = "🎵 Play Birthday Anthem";
    musicBtn.setAttribute("aria-pressed", "false");
  }

  function playNote(freq, duration) {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, audioCtx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration / 1000 + 0.02);
  }

  function stepMelody(index = 0) {
    if (!isPlayingMusic) return;
    if (index >= melody.length) {
      stopMusic();
      return;
    }
    const [freq, dur] = melody[index];
    playNote(freq, dur * 0.9);
    musicTimer = setTimeout(() => stepMelody(index + 1), dur);
  }

  musicBtn.addEventListener("click", () => {
    if (isPlayingMusic) {
      stopMusic();
    } else {
      isPlayingMusic = true;
      musicBtn.textContent = "🔇 Stop Birthday Anthem";
      musicBtn.setAttribute("aria-pressed", "true");
      stepMelody(0);
    }
  });

  // 3. Funny Wishes / Prophecy Generator
  const prophecies = [
    "May your chai always be hot, your Wi-Fi never buffer, and nobody ask a question you literally just answered.",
    "Forecast for Palak Yadav Ma'am: 100% chance of iconic red-sweater moments and zero tolerance for nonsense.",
    "Happy Birthday Ma'am! Technically you're one year wiser, which legally means extra cake and zero guilt.",
    "May all your deadlines extend themselves automatically and every group photo capture your best angle.",
    "Official Birthday Verdict: Palak Ma'am doesn't get older—she just upgrades her patience firmware.",
    "Wishing you a year filled with loud laughs, peaceful mornings, and people actually paying attention on the first try!",
  ];
  let prophecyIdx = -1;
  const fortuneText = document.getElementById("fortune-text");

  document.getElementById("roast-btn").addEventListener("click", () => {
    prophecyIdx = (prophecyIdx + 1) % prophecies.length;
    fortuneText.textContent = prophecies[prophecyIdx];
    spawnConfetti(35, window.innerWidth * 0.3, window.innerHeight * 0.45);
  });

  // 4. Photo Mode & Funny Captions
  const maamPhoto = document.getElementById("maam-photo");
  const modeButtons = document.querySelectorAll(".chip-btn");
  const photoCaption = document.getElementById("photo-caption");
  const stickerBadge = document.getElementById("sticker-badge");

  const captions = [
    '"Walking away from responsibilities like..."',
    '"POV: Everyone smiled because Ma\'am arrived."',
    '"Red sweater season? No, Palak Ma\'am season."',
    '"When you pretend not to hear someone asking for extra marks."',
    '"Main character strutting through the hallway."',
  ];
  let captionIdx = 0;

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const mode = btn.dataset.mode;
      maamPhoto.classList.remove("mode-zoom", "mode-retro");
      if (mode === "zoom") {
        maamPhoto.classList.add("mode-zoom");
        stickerBadge.textContent = "VIP CLOSEUP";
      } else if (mode === "retro") {
        maamPhoto.classList.add("mode-retro");
        stickerBadge.textContent = "VINTAGE ICON";
      } else {
        stickerBadge.textContent = "100% ICON";
      }
    });
  });

  document.getElementById("caption-cycle-btn").addEventListener("click", () => {
    captionIdx = (captionIdx + 1) % captions.length;
    photoCaption.textContent = captions[captionIdx];
  });

  // 5. Interactive Birthday Cake Candles
  const candles = Array.from(document.querySelectorAll(".candle"));
  const cakeStatus = document.getElementById("cake-status");

  function updateCakeStatus() {
    const litCount = candles.filter((c) => !c.classList.contains("out")).length;
    if (litCount === 0) {
      cakeStatus.textContent =
        "🎉 All candles blown out! Your wish is officially locked in—now go eat real cake, Ma'am!";
    } else if (litCount === candles.length) {
      cakeStatus.textContent =
        "Click individual flames or smash the button below. Warning: blowing them out legally binds this year to extra happiness!";
    } else {
      cakeStatus.textContent = `${litCount} candle${litCount === 1 ? "" : "s"} still burning! Finish the job, Ma'am!`;
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      candle.classList.toggle("out");
      updateCakeStatus();
      if (candles.every((c) => c.classList.contains("out"))) {
        spawnConfetti(100);
      }
    });
  });

  document.getElementById("blow-all-btn").addEventListener("click", () => {
    candles.forEach((c) => c.classList.add("out"));
    updateCakeStatus();
    spawnConfetti(120);
  });

  document.getElementById("relight-btn").addEventListener("click", () => {
    candles.forEach((c) => c.classList.remove("out"));
    updateCakeStatus();
  });

  // 5b. Real Microphone Blow Detection
  const micBlowBtn = document.getElementById("mic-blow-btn");
  const micMeterWrap = document.getElementById("mic-meter-wrap");
  const micFill = document.getElementById("mic-fill");
  const micLabel = document.getElementById("mic-label");
  let micStream = null;
  let micRaf = null;
  let blowCooldown = 0;

  function stopMicListening() {
    if (micRaf) cancelAnimationFrame(micRaf);
    micRaf = null;
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    micBlowBtn.textContent = "🎙️ Enable Mic & Blow!";
  }

  micBlowBtn.addEventListener("click", async () => {
    if (micStream) {
      stopMicListening();
      micMeterWrap.classList.add("hidden");
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micMeterWrap.classList.remove("hidden");
      micLabel.textContent = "Mic isn't supported in this browser—click candles or use 'Blow All Candles!'";
      return;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const micCtx = new AudioContextClass();
      const source = micCtx.createMediaStreamSource(micStream);
      const analyser = micCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      micMeterWrap.classList.remove("hidden");
      micLabel.textContent = "🎙️ Listening... blow into your mic to put out the candles!";
      micBlowBtn.textContent = "🛑 Stop Mic";

      const checkBlow = () => {
        if (!micStream) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
        const pct = Math.min(100, Math.round((avg / 75) * 100));
        micFill.style.width = `${pct}%`;

        if (avg > 32 && blowCooldown <= 0) {
          const nextLit = candles.find((c) => !c.classList.contains("out"));
          if (nextLit) {
            nextLit.classList.add("out");
            updateCakeStatus();
            blowCooldown = 14;
            if (candles.every((c) => c.classList.contains("out"))) {
              spawnConfetti(130);
              micLabel.textContent = "🎉 Awesome lungs, Ma'am! All candles blown out!";
              stopMicListening();
              return;
            }
          }
        }
        if (blowCooldown > 0) blowCooldown -= 1;
        micRaf = requestAnimationFrame(checkBlow);
      };
      checkBlow();
    } catch {
      micMeterWrap.classList.remove("hidden");
      micLabel.textContent = "Mic permission skipped—no worries, click the candles or 'Blow All Candles!'";
      stopMicListening();
    }
  });

  // 5c. Floating Poppable Balloons
  const balloonsLayer = document.getElementById("balloons-layer");
  const balloonColors = ["#d92638", "#f59e0b", "#10b981", "#38bdf8", "#a855f7"];

  function spawnBalloon() {
    if (document.hidden || balloonsLayer.childElementCount >= 7) return;
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.left = `${6 + Math.random() * 88}%`;
    b.style.background = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    const duration = 9 + Math.random() * 5;
    b.style.animationDuration = `${duration}s`;

    b.addEventListener("click", (e) => {
      spawnConfetti(28, e.clientX, e.clientY);
      b.remove();
    });
    b.addEventListener("animationend", () => b.remove());
    balloonsLayer.appendChild(b);
  }

  setTimeout(spawnBalloon, 800);
  setInterval(spawnBalloon, 2400);

  // 5d. Interactive Secret Envelope + Typewriter Reveal
  const envelopeBox = document.getElementById("envelope-box");
  const letterCard = document.getElementById("letter-card");
  const letterBody = document.getElementById("letter-body");
  const closeLetterBtn = document.getElementById("close-letter-btn");
  const fullLetter =
    "Dear Palak Yadav Ma'am,\n\nHappy Birthday to the one person who can stay effortlessly cool, rock a red sweater better than any magazine cover, and still keep everyone laughing even on chaotic days.\n\nMay this year bring you huge wins, zero headaches, endless reasons to smile, and at least one day where everyone agrees without arguing!";
  let typeTimer = null;

  function typeLetter() {
    clearInterval(typeTimer);
    letterBody.textContent = "";
    let i = 0;
    typeTimer = setInterval(() => {
      letterBody.textContent += fullLetter.charAt(i);
      i += 1;
      if (i >= fullLetter.length) {
        clearInterval(typeTimer);
      }
    }, 22);
  }

  envelopeBox.addEventListener("click", () => {
    const isOpen = envelopeBox.classList.toggle("open");
    envelopeBox.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      letterCard.classList.remove("hidden");
      typeLetter();
      spawnConfetti(60);
    } else {
      clearInterval(typeTimer);
      letterCard.classList.add("hidden");
    }
  });

  closeLetterBtn.addEventListener("click", () => {
    clearInterval(typeTimer);
    envelopeBox.classList.remove("open");
    envelopeBox.setAttribute("aria-expanded", "false");
    letterCard.classList.add("hidden");
  });

  // 6. Runaway "No Treat" Button Trap
  const arena = document.getElementById("trap-arena");
  const noBtn = document.getElementById("no-treat-btn");
  const yesBtn = document.getElementById("yes-treat-btn");
  const trapSub = document.getElementById("trap-sub");
  const voucherBox = document.getElementById("voucher-box");

  const dodgeMessages = [
    "Nice try, Ma'am! That button has trust issues.",
    "Error 404: 'No Treat' permission denied!",
    "Whoa—too slow! The party button is right next to it!",
    "Server policy requires cake & samosas today.",
    "Even the browser refuses to click 'No'!",
  ];
  let dodgeCount = 0;

  function dodgeNoButton() {
    const arenaRect = arena.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();

    const maxX = Math.max(12, arenaRect.width - btnRect.width - 16);
    const maxY = Math.max(12, arenaRect.height - btnRect.height - 16);

    const randX = Math.floor(Math.random() * maxX);
    const randY = Math.floor(Math.random() * maxY);

    noBtn.style.position = "absolute";
    noBtn.style.left = `${randX}px`;
    noBtn.style.top = `${randY}px`;

    trapSub.textContent = dodgeMessages[dodgeCount % dodgeMessages.length];
    dodgeCount += 1;
  }

  noBtn.addEventListener("mouseenter", dodgeNoButton);
  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    dodgeNoButton();
  }, { passive: false });
  noBtn.addEventListener("click", (e) => {
    e.preventDefault();
    dodgeNoButton();
  });

  yesBtn.addEventListener("click", () => {
    voucherBox.classList.remove("hidden");
    trapSub.textContent = "Best decision all year! Screenshot this voucher immediately 📸";
    noBtn.style.display = "none";
    spawnConfetti(150);
  });

  // 7. Fan Club Wishes Wall (with localStorage)
  const STORAGE_KEY = "palak_maam_birthday_wishes_v1";
  const defaultWishes = [
    {
      author: "The Whole Squad",
      message: "Happy Birthday Palak Ma'am! Thanks for always keeping the vibe iconic and never losing it (mostly).",
    },
    {
      author: "Red Sweater Fan Club",
      message: "Honestly, that sweater deserves its own birthday party too. Have the happiest year ahead!",
    },
    {
      author: "Backbenchers Association",
      message: "We promise to behave for at least 15 minutes today as our official birthday gift to you!",
    },
    {
      author: "Chai & Cake Committee",
      message: "Wishing you endless laughter, zero stress, and a treat that doesn't dodge like the 'No' button!",
    },
  ];

  function loadWishes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors in private browsing
    }
    return defaultWishes;
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage errors
    }
  }

  const wishesGrid = document.getElementById("wishes-grid");
  let wishes = loadWishes();

  function renderWishes() {
    wishesGrid.textContent = "";
    for (const item of wishes) {
      const card = document.createElement("article");
      card.className = "wish-note";

      const p = document.createElement("p");
      p.textContent = `"${item.message}"`;

      const span = document.createElement("span");
      span.className = "wish-author";
      span.textContent = `— ${item.author}`;

      card.append(p, span);
      wishesGrid.appendChild(card);
    }
  }

  renderWishes();

  document.getElementById("wish-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const authorInput = document.getElementById("wish-author");
    const msgInput = document.getElementById("wish-message");

    const author = authorInput.value.trim();
    const message = msgInput.value.trim();
    if (!author || !message) return;

    wishes = [{ author, message }, ...wishes];
    saveWishes(wishes);
    renderWishes();

    authorInput.value = "";
    msgInput.value = "";
    spawnConfetti(60);
  });
})();
