import { heroSet, icon } from "./ui.js";

const pause = [
  "Pause slideshow",
  "暂停轮播",
  "Pausar presentación",
  "Pausar apresentação",
  "Jeda tayangan",
  "إيقاف العرض مؤقتًا",
  "Suspendre le diaporama",
  "Diashow anhalten",
  "スライドショーを一時停止",
  "Diavoorstelling pauzeren",
  "Pausa presentazione",
  "슬라이드 일시 정지",
];
const play = [
  "Play slideshow",
  "播放轮播",
  "Reproducir presentación",
  "Iniciar apresentação",
  "Putar tayangan",
  "تشغيل العرض",
  "Lire le diaporama",
  "Diashow starten",
  "スライドショーを再生",
  "Diavoorstelling afspelen",
  "Avvia presentazione",
  "슬라이드 재생",
];

export function startCarousel(root, language) {
  const buttons = [...root.querySelectorAll("[data-slide]")];
  const captions = [...root.querySelectorAll("[data-img]")];
  const frame = root.querySelector(".backdrop");
  const controls = root.querySelector(".switch");
  const caption = root.querySelector(".caption");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "rotation";
  controls.prepend(toggle);
  const delay = 6000;
  let index = 0,
    wanted = 0,
    timer,
    inView = false,
    ticket = 0,
    hovering = false;
  let playing = !motion.matches && !navigator.connection?.saveData;
  let touch;

  function canRotate() {
    return (
      playing &&
      inView &&
      !document.hidden &&
      !hovering &&
      !touch &&
      !document.querySelector("dialog[open]")
    );
  }
  function schedule() {
    clearTimeout(timer);
    if (canRotate()) timer = setTimeout(() => show(index + 1, true), delay);
  }
  function setPlaying(value) {
    playing = value;
    const label = (playing ? pause : play)[language];
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle.innerHTML = icon(playing ? "pause" : "play");
    captions[0].parentElement.setAttribute(
      "aria-live",
      playing ? "off" : "polite",
    );
    schedule();
  }
  async function show(position, automatic = false) {
    const request = ++ticket;
    clearTimeout(timer);
    wanted = (position + buttons.length) % buttons.length;
    if (wanted === index) {
      schedule();
      return;
    }
    const target = captions[wanted];
    const id = target.dataset.img;
    const current = frame.querySelector("img");
    const next = new Image();
    next.className = "photo";
    next.alt = target.textContent;
    next.dataset.place = id;
    next.sizes = current.sizes;
    next.srcset = heroSet(id);
    next.src = "/photos/" + id + "760.webp";
    try {
      await next.decode();
    } catch {
      if (request === ticket) {
        wanted = index;
        if (automatic && canRotate())
          timer = setTimeout(() => show(position + 1, true), delay);
        else schedule();
      }
      return;
    }
    if (request !== ticket) return;
    if (automatic && !canRotate()) {
      wanted = index;
      schedule();
      return;
    }
    index = wanted;
    // Keep the old scene on screen until its replacement has decoded.
    const focalPoint = getComputedStyle(current).objectPosition;
    const previousUrl = current.currentSrc;
    current.replaceWith(next);
    if (!motion.matches) {
      frame.querySelector(".previous")?.remove();
      const previous = document.createElement("div");
      previous.className = "previous";
      previous.dataset.place = current.dataset.place || "wall";
      previous.style.backgroundImage = 'url("' + previousUrl + '")';
      previous.style.backgroundPosition = focalPoint;
      frame.prepend(previous);
      // The mobile panda photo fades into the dark lower edge of the hero.
      // Fade the outgoing layer there too, so it cannot show through the mask.
      if (id === "panda") {
        previous.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 500,
          easing: "ease-in",
          fill: "forwards",
        });
      }
      const fade = next.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 500,
        easing: "ease-out",
      });
      fade.onfinish = () => {
        if (next.isConnected) previous.remove();
      };
    }
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      captions[i].hidden = i !== index;
    });
    schedule();
  }
  toggle.onclick = () => {
    hovering = false;
    setPlaying(!playing);
  };
  buttons.forEach((button, i) => {
    button.onclick = () => show(i);
    button.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const to =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? buttons.length - 1
            : (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) %
              buttons.length;
      buttons[to].focus();
      show(to);
    };
  });
  caption.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      hovering = true;
      schedule();
    }
  });
  caption.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });
  root.addEventListener("focusin", (e) => {
    if (e.target !== toggle && e.target.matches(":focus-visible"))
      setPlaying(false);
  });
  root.addEventListener(
    "touchstart",
    (e) => {
      touch =
        e.touches.length === 1 && !e.target.closest("a,button")
          ? e.touches[0]
          : null;
      schedule();
    },
    { passive: true },
  );
  root.addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6)
        show(wanted + (dx < 0 ? 1 : -1));
      else schedule();
    },
    { passive: true },
  );
  root.addEventListener("touchcancel", () => {
    touch = null;
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  document.addEventListener("close", schedule, true);
  window.addEventListener("pageshow", schedule);
  motion.addEventListener("change", () => {
    if (motion.matches) setPlaying(false);
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }).observe(root);
  setPlaying(playing);
}
