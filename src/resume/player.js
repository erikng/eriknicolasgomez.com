import { renderer } from "./scenes.js";
const $ = (s) => document.querySelector(s);
const film = $("#film"),
  sheet = $("#sheet"),
  canvas = $("canvas"),
  chapter = [...document.querySelectorAll(".chapter")],
  stops = [...document.querySelectorAll(".stop")];
const play = $("#play"),
  speed = $("#speed"),
  timeline = $(".track"),
  motion = matchMedia("(prefers-reduced-motion: reduce)");
const art = renderer(canvas);
let index = 0,
  elapsed = 0,
  playing = false,
  last = 0,
  requested = 0;
const picker = $("#chapters");
const jumps = [...picker.querySelectorAll(".jump")];
const positions = chapter.map((el) => Number(el.dataset.position));
let duration = 0;
$("#browse").onclick = () => {
  setPlay(false);
  picker.showModal();
  jumps[index].focus({ preventScroll: true });
  jumps[index].scrollIntoView({ block: "center" });
};
$("#dismiss").onclick = () => picker.close();
jumps.forEach(
  (button, i) =>
    (button.onclick = () => {
      picker.close();
      select(i);
    }),
);
stops.forEach(
  (button, i) => (button.onclick = () => select(positions.indexOf(i))),
);

const pad = (n) => String(n).padStart(2, "0");
function schedule() {
  if (!requested && !film.hidden && !document.hidden)
    requested = requestAnimationFrame(render);
}
function render(now) {
  requested = 0;
  if (film.hidden || document.hidden) return;
  // A slow frame still counts toward the reader’s time on this chapter.
  // visibilitychange and setPlay reset last so hidden and paused time don't count.
  const delta = last ? now - last : 0;
  last = now;
  const rate = playing ? Number(speed.value) : 1;
  if (playing) {
    elapsed += delta * rate;
    if (elapsed >= duration) {
      if (index === chapter.length - 1) {
        setPlay(false);
        elapsed = duration;
      } else {
        const remainder = elapsed - duration;
        select(index + 1, false);
        elapsed = Math.min(remainder, duration);
      }
    }
  }
  art.draw(delta, motion.matches, rate);
  play.style.setProperty(
    "--chapter-progress",
    (elapsed / duration) * 360 + "deg",
  );
  timeline.style.setProperty(
    "--progress",
    100 *
      Math.min(
        1,
        (positions[index] +
          ((positions[index + 1] - positions[index] || 0) * elapsed) /
            duration) /
          (stops.length - 1),
      ) +
      "%",
  );
  // Pausing holds the story on this milestone while the illustration stays alive.
  if (playing || !motion.matches) schedule();
}
function setPlay(state) {
  playing = state;
  play.dataset.playing = String(playing);
  play.setAttribute(
    "aria-label",
    playing
      ? "Pause journey"
      : elapsed >= duration
        ? "Replay journey"
        : "Play journey",
  );
  play
    .querySelector("path")
    .setAttribute(
      "d",
      playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3l14 9-14 9z",
    );
  $("#copy").setAttribute("aria-live", playing ? "off" : "polite");
  last = 0;
  schedule();
}
function select(next, manual = true) {
  if (next < 0 || next >= chapter.length) return;
  index = next;
  elapsed = 0;
  duration =
    4200 +
    chapter[index].querySelector("p").textContent.trim().split(/\s+/).length *
      200;
  if (manual) setPlay(false);
  if (manual || (location.hash && location.hash !== "#journey"))
    history.replaceState(null, "", "#" + chapter[index].dataset.slug);
  stops.forEach((stop, i) => {
    if (i === Number(chapter[index].dataset.era))
      stop.setAttribute("aria-current", "step");
    else stop.removeAttribute("aria-current");
  });
  chapter.forEach((el, i) => {
    el.hidden = i !== index;
    if (i === index) jumps[i].setAttribute("aria-current", "step");
    else jumps[i].removeAttribute("aria-current");
  });
  $("#prev").disabled = index === 0;
  $("#next").disabled = index === chapter.length - 1;
  $("output").textContent = pad(index + 1) + " / " + pad(chapter.length);
  if (!motion.matches)
    chapter[index].animate(
      [
        { opacity: 0, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      {
        duration: playing ? 510 / Number(speed.value) : 510,
        easing: "ease-out",
      },
    );
  art.set(chapter[index].dataset.scene);
  schedule();
}
let resumeScroll = 0;
function show(list, anchor) {
  if (list) setPlay(false);
  sheet.hidden = !list;
  film.hidden = list;
  $("#browse").hidden = list;
  $("#print").hidden = !list;
  $("#showList").setAttribute("aria-pressed", list);
  $("#showFilm").setAttribute("aria-pressed", !list);
  if (list) {
    const target = anchor && document.getElementById(anchor);
    if (target && sheet.contains(target)) {
      const details = target.querySelector("details");
      if (details) details.open = true;
      target.scrollIntoView();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    } else window.scrollTo(0, 0);
    resumeScroll = scrollY;
  } else {
    window.scrollTo(0, 0);
    art.resize();
    select(index, false);
  }
}
function listAt(id) {
  history.pushState(null, "", "#" + (id || "resume"));
  show(true, id);
}
function route() {
  const id = location.hash.slice(1);
  const slide = chapter.findIndex((el) => el.dataset.slug === id);
  if (slide !== -1) {
    index = slide;
    show(false);
    setPlay(false);
    return;
  }
  const i = chapter.findIndex((el) => el.dataset.id === id);
  if (i !== -1 && chapter[index].dataset.id !== id) index = i;
  show(!!id && id !== "journey", id);
}
$("#showList").onclick = () => {
  if (sheet.hidden) listAt(index ? chapter[index].dataset.id : null);
};
$("#showFilm").onclick = () => {
  if (!film.hidden) return;
  const nearby = chapter
    .map((el, i) => [
      i,
      document.getElementById(el.dataset.id).getBoundingClientRect(),
    ])
    .filter(([, r]) => r.bottom > 75 && r.top < innerHeight * 0.62)
    .sort((a, b) => a[1].top - b[1].top);
  if (
    nearby.length &&
    Math.abs(scrollY - resumeScroll) > 90 &&
    chapter[nearby[0][0]].dataset.id !== chapter[index].dataset.id
  )
    index = nearby[0][0];
  history.pushState(null, "", "#" + chapter[index].dataset.slug);
  show(false);
};
window.addEventListener("popstate", route);
chapter.forEach((el, i) => {
  const link = el.querySelector("a");
  link.onclick = (e) => {
    e.preventDefault();
    listAt(el.dataset.id);
  };
});
timeline.style.setProperty("--count", stops.length - 1);
let dragging = false;
function scrub(event) {
  const rect = timeline.getBoundingClientRect();
  const at = ((event.clientX - rect.left) / rect.width) * (stops.length - 1);
  const n = positions.reduce(
    (best, pos, i) =>
      Math.abs(pos - at) < Math.abs(positions[best] - at) ? i : best,
    0,
  );
  if (index !== n) select(n);
}
timeline.onpointerdown = (e) => {
  if (e.button !== 0 || e.target.closest(".stop")) return;
  dragging = true;
  timeline.setPointerCapture(e.pointerId);
  setPlay(false);
  scrub(e);
};
timeline.onpointermove = (e) => {
  if (dragging) scrub(e);
};
timeline.onlostpointercapture = () => {
  dragging = false;
};
$("#prev").onclick = () => select(index - 1);
$("#next").onclick = () => select(index + 1);
play.onclick = () => {
  if (!playing && elapsed >= duration) select(0);
  setPlay(!playing);
};
document.addEventListener("keydown", (e) => {
  if (
    e.target === speed ||
    picker.open ||
    film.hidden ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    select(index + (e.key === "ArrowRight" ? 1 : -1));
    if (e.target.closest(".track")) stops[chapter[index].dataset.era].focus();
  }
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    play.click();
  }
});
let start;
canvas.addEventListener("pointerdown", (e) => {
  start = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointerup", (e) => {
  if (Math.abs(e.clientX - start) > 45)
    select(index + (e.clientX < start ? 1 : -1));
  start = null;
});
new ResizeObserver(() => {
  if (!film.hidden) {
    art.resize();
    schedule();
  }
}).observe(canvas);
new MutationObserver(schedule).observe(document.documentElement, {
  attributeFilter: ["data-theme"],
});
document.addEventListener("visibilitychange", () => {
  last = 0;
  schedule();
});
motion.onchange = () => setPlay(false);
const details = [...sheet.querySelectorAll("details")];
const expand = $("#expand");
function updateExpand() {
  expand.textContent = details.every((el) => el.open)
    ? "Collapse all"
    : "Expand all";
}
details.forEach((el) => (el.ontoggle = updateExpand));
expand.onclick = () => {
  const state = !details.every((el) => el.open);
  details.forEach((el) => (el.open = state));
  updateExpand();
};
let printState;
window.onbeforeprint = () => {
  printState = details.map((el) => el.open);
  details.forEach((el) => (el.open = true));
};
window.onafterprint = () =>
  details.forEach((el, i) => (el.open = printState[i]));
$("#print").onclick = () => window.print();
$("#views").hidden = expand.hidden = false;
route();
setPlay(
  !motion.matches &&
    !film.hidden &&
    (!location.hash || location.hash === "#journey"),
);
