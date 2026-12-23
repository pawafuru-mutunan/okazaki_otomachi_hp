(() => {
  const htmlEl = document.documentElement;

  // スクロール進行度バー
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.prepend(progressBar);

  // 1. 文字サイズ切り替え（標準 / 大きめ）
  const fontBtn = document.getElementById("fontToggleBtn");
  let largeFont = false;
  fontBtn?.addEventListener("click", () => {
    largeFont = !largeFont;
    htmlEl.classList.toggle("large-font", largeFont);
    fontBtn.setAttribute("aria-pressed", String(largeFont));
    fontBtn.textContent = largeFont ? "文字サイズ：大きめ" : "文字サイズ：標準";
  });

  // 2. 動きの演出ON/OFF
  const motionBtn = document.getElementById("motionToggleBtn");
  let reduceMotion = false;
  motionBtn?.addEventListener("click", () => {
    reduceMotion = !reduceMotion;
    htmlEl.classList.toggle("reduce-motion", reduceMotion);
    motionBtn.setAttribute("aria-pressed", String(reduceMotion));
    motionBtn.textContent = reduceMotion ? "動きの演出：OFF" : "動きの演出：ON";
    if (reduceMotion) {
      document.querySelectorAll(".tilt-card").forEach((c) => {
        c.style.transform = "";
      });
    }
  });

  // 3. マウス追従スポットライト
  window.addEventListener("pointermove", (e) => {
    if (reduceMotion) return;
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    htmlEl.style.setProperty("--mx", `${x}%`);
    htmlEl.style.setProperty("--my", `${y}%`);
  });

  // 4. 3Dチルト
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (reduceMotion) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(950px) rotateY(${px * 8}deg) rotateX(${py * -8}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  // 5. 活動・企画の絞り込み（#activities）
  const filterBtns = document.querySelectorAll(".filter-btn");
  const activityCards = document.querySelectorAll(".activity-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      activityCards.forEach((card) => {
        const cat = card.dataset.category;
        card.hidden = !(filter === "all" || cat === filter);
      });
    });
  });

  // 6. カウントダウン（2027年8月14日 09:00 JST）
  const target = new Date("2027-08-14T09:00:00+09:00").getTime();
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-mins");
  const sEl = document.getElementById("cd-secs");

  function tick() {
    const diff = Math.max(0, target - Date.now());
    if (dEl) dEl.textContent = String(Math.floor(diff / 86400000));
    if (hEl) hEl.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
    if (mEl) mEl.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
    if (sEl) sEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
  }
  tick();
  setInterval(tick, 1000);

  // 7. スクロール進行度＆ナビ現在地ハイライト
  const navLinks = document.querySelectorAll(".nav a");
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${currentId}`);
    });
  }
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 8. スクロール出現
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // 9. 参画モーダル開閉 & Escキー対応
  const modal = document.getElementById("joinModal");
  const openBtn = document.getElementById("openJoinModalBtn");
  const closeBtn = document.getElementById("closeJoinModalBtn");

  openBtn?.addEventListener("click", () => {
    if (!modal) return;
    modal.hidden = false;
    closeBtn?.focus();
  });
  closeBtn?.addEventListener("click", () => {
    if (!modal) return;
    modal.hidden = true;
    openBtn?.focus();
  });
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.hidden = true;
      openBtn?.focus();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      modal.hidden = true;
      openBtn?.focus();
    }
  });
})();
