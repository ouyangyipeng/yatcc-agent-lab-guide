"use strict";

const byId = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const narrow = window.matchMedia("(max-width: 780px)");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const scrollMode = () => (reduced.matches ? "instant" : "smooth");

const nav = byId("nav");
const menu = byId("menu");
const navLinks = all('#nav a[href^="#"]');
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "关闭目录" : "打开目录");
  menu.querySelector("use").setAttribute("href", open ? "#x-close" : "#bars");
  nav.classList.toggle("expanded", open);
}
menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("expanded")));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target) && nav.classList.contains("expanded")) toggleMenu(false);
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("expanded")) {
    toggleMenu(false);
    menu.focus();
  }
});
narrow.addEventListener("change", () => toggleMenu(false));
const chapters = navLinks.map((link) => byId(link.hash.slice(1)));
let frame = 0;
function markChapter() {
  frame = 0;
  const offset = window.innerHeight * 0.29;
  const pastEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1;
  const pos = pastEnd
    ? chapters.length - 1
    : Math.max(
        0,
        chapters.findLastIndex((el) => el.getBoundingClientRect().top <= offset),
      );
  navLinks.forEach((a, i) => {
    if (i === pos) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
function schedulePosition() {
  if (!frame) frame = requestAnimationFrame(markChapter);
}
window.addEventListener("scroll", schedulePosition, { passive: true });
window.addEventListener("resize", schedulePosition);
window.addEventListener("pageshow", schedulePosition);
markChapter();

const end = Date.parse(byId("trial-info").querySelector("time").dateTime);
function updateTrial() {
  const available = Date.now() < end;
  for (const link of all("[data-live]")) {
    const home = link.dataset.live === "home";
    if (available) {
      link.href = "https://agent.nexa-lang.com/" + (home ? "" : "demo");
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    } else {
      link.removeAttribute("target");
      link.removeAttribute("rel");
      link.href = home ? "#start" : "#faq";
      link.firstChild.textContent = home ? "查看示例 " : "本期体验已结束 ";
      link.querySelector("use").setAttribute("href", "#down");
    }
  }
  if (!available) {
    byId("trial-info").textContent = "本期云端体验已结束。你仍可在本页观看短片、下载材料、查看案例和对比绕流切片。";
  }
}
updateTrial();
window.addEventListener("pageshow", updateTrial);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateTrial();
});
for (const link of all("[data-live]")) link.addEventListener("click", updateTrial);

const shots = [
  ["request", "把两份材料和任务一起发送", "任务工作台中已添加采样记录和站点说明两份材料"],
  ["dispatch", "沿蓝线查看统计员 A 的配置", "统计员 A 拥有计算工具和采样记录的只读权限，复核员 C 等待分配"],
  ["citation", "点击页码后，原文与引用一起显示", "站点说明第 2 页原文写明周五例行维护一小时"],
  ["report", "从成果页对比版本、修改和导出", "站点观测周报中早班 19 条、晚班 11 条，维护记录有可点击的页码"],
];
const sheet = ["matrix", "分配明细", "A 和 B 同时工作，回收后启动 C 进行独立复核。表格列出工具和使用次数。"];
const steps = all(".step-select");
const shot = byId("shot");
let current = 0;
const capture = document.querySelector(".capture");
function placeShot() {
  const container = narrow.matches ? steps[current].closest(".step") : document.querySelector(".walk");
  if (capture.parentElement !== container) container.append(capture);
}
placeShot();
narrow.addEventListener("change", placeShot);
function selectStep(index) {
  if (index === current || !shots[index]) return;
  current = index;
  steps.forEach((button, i) => {
    button.setAttribute("aria-expanded", String(i === current));
    button.closest(".step").classList.toggle("chosen", i === current);
    byId(button.getAttribute("aria-controls")).hidden = i !== current;
  });
  const [key, title, alt] = shots[current];
  shot.src = "assets/" + key + ".png";
  shot.alt = alt;
  byId("shot-label").textContent = title;
  byId("step-number").textContent = "0" + (index + 1) + " / 04";
  byId("prev").disabled = index === 0;
  byId("next").disabled = index === steps.length - 1;
  placeShot();
  if (narrow.matches) {
    steps[index].scrollIntoView({ block: "start", behavior: scrollMode() });
  }
}
steps.forEach((el, i) => el.addEventListener("click", () => selectStep(i)));
byId("prev").addEventListener("click", () => selectStep(current - 1));
byId("next").addEventListener("click", () => selectStep(current + 1));
for (const button of all("[data-copy]")) {
  const span = button.querySelector("span");
  const label = span.textContent;
  span.setAttribute("aria-live", "polite");
  let timer;
  button.addEventListener("click", async () => {
    const source = byId(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.innerText);
      span.textContent = "已复制";
      button.querySelector("use").setAttribute("href", "#check");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      span.textContent = "已选中，请手动复制";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      span.textContent = label;
      button.querySelector("use").setAttribute("href", "#duplicate");
    }, 2200);
  });
}

const roles = [
  [
    "A",
    "统计员",
    "CSV 全表统计",
    "数据概览、表格统计、数值计算",
    "采样记录.csv",
    "统计员按班次汇总整张表，计算占比。它能读 CSV，读不到说明员负责的 PDF。",
  ],
  [
    "B",
    "说明员",
    "PDF 说明提取",
    "读取文件、文本计数",
    "站点说明.pdf",
    "说明员从第 1 页核对采样口径，从第 2 页提取维护说明并保留页码。它无需接触采样表。",
  ],
  [
    "C",
    "独立复核员",
    "交叉核对",
    "读取交付、数值计算",
    "A、B 的结论和引文摘录",
    "复核员检查占比、统计口径和引文是否一致。它没有原件的读取权限，遇到证据缺口时由管理层安排原执行员补查。",
  ],
];
const crew = all("[data-role]");
function selectRole(i) {
  const [letter, role, skill, tool, access, detail] = roles[i];
  document.querySelector(".schematic").dataset.focus = i;
  crew.forEach((el, j) => el.setAttribute("aria-pressed", String(i === j)));
  byId("role-code").textContent = "/ " + letter;
  byId("role-tag").textContent = letter + " / " + role;
  byId("skill").textContent = skill;
  byId("tool").textContent = tool;
  byId("access").textContent = access;
  byId("scope").textContent = detail;
}
crew.forEach((el, i) => el.addEventListener("click", () => selectRole(i)));
for (const a of all("[data-layer]")) {
  a.addEventListener("click", () => {
    const layer = byId(a.dataset.layer);
    const dest = narrow.matches ? layer : byId("layers");
    a.hash = dest.id;
    const group = document.querySelector(".reading");
    group.querySelectorAll("article").forEach((el) => el.classList.toggle("selected", el === layer));
  });
}

// Rounded reference values from step 800, computed at the same two probes for both runs.
const profiles = {
  20: [
    "+0.145",
    "+0.480",
    "未检出",
    "测点处的水流仍向前",
    "在球心下游一个球径处，流动方向与来流相同。这一帧的中心线上没有检测到连续回流区。",
  ],
  80: [
    "−0.109",
    "+0.251",
    "0.833 D",
    "测点处的水流反向了",
    "在球心下游一个球径处，轴向速度为负值，说明这个点的流动方向与来流相反。",
  ],
};
const reButtons = all("[data-re]");
function showProfile(re) {
  const [a, b, wake, heading, desc] = profiles[re];
  byId("fluid").src = "assets/wake-" + re + ".webp";
  byId("fluid").alt = "雷诺数 " + re + " 的中心速度切片。" + heading + "。";
  byId("re-label").textContent = "Re = " + re;
  byId("u1").textContent = a;
  byId("u2").textContent = b;
  byId("probe-value").textContent = a;
  byId("wake").textContent = wake;
  byId("wake-title").textContent = heading;
  byId("wake-body").textContent = desc;
  reButtons.forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.re === re)));
}
reButtons.forEach((el) => el.addEventListener("click", () => showProfile(el.dataset.re)));

const modal = byId("lightbox");
const large = byId("large");
const actual = byId("actual");
const film = byId("film");
const viewport = modal.querySelector(".viewport");
function zoomImage(full) {
  large.classList.toggle("full", full);
  actual.textContent = full ? "适合窗口" : "查看原图";
  actual.setAttribute("aria-pressed", String(full));
}
function showMedia(item) {
  const movie = !item;
  film.hidden = !movie;
  large.hidden = actual.hidden = movie;
  zoomImage(false);
  modal.classList.toggle("is-film", movie);
  byId("dialog-title").textContent = movie ? "一个目标，三层协作" : item[1];
  if (!movie) {
    large.src = "assets/" + item[0] + ".png";
    large.alt = item[2];
  }
  modal.showModal();
  viewport.scrollTo(0, 0);
  if (movie) {
    film.currentTime = 0;
    film.play().catch(() => {
      film.focus();
    });
  }
}
byId("zoom").addEventListener("click", () => showMedia(shots[current]));
document.querySelector('[data-image="matrix"]').addEventListener("click", () => showMedia(sheet));
byId("watch").addEventListener("click", () => showMedia());
function toggleZoom(event) {
  const full = !large.classList.contains("full");
  const box = large.getBoundingClientRect();
  const x = event.currentTarget === actual ? 0.5 : (event.clientX - box.left) / box.width;
  const y = event.currentTarget === actual ? 0.5 : (event.clientY - box.top) / box.height;
  zoomImage(full);
  viewport.scrollTo(
    large.clientWidth * x - viewport.clientWidth / 2,
    large.clientHeight * y - viewport.clientHeight / 2,
  );
}
large.addEventListener("click", toggleZoom);
actual.addEventListener("click", toggleZoom);
byId("close").addEventListener("click", () => modal.close());
modal.addEventListener("click", (event) => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
    modal.close();
});
modal.addEventListener("close", () => film.pause());
