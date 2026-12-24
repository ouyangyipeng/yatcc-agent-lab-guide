"use strict";

const id = (name) => document.getElementById(name);
const selectAll = (selector) => Array.from(document.querySelectorAll(selector));
const toc = id("toc");
const tocButton = id("toc-toggle");
const links = selectAll(".rail > a");
const chapters = links.map((a) => id(a.hash.slice(1)));
const narrow = matchMedia("(max-width: 900px)");
const share = document.querySelector(".share");
const shareText = share.querySelector("span");
const shareIcon = share.querySelector("use");
let current = chapters[0];
let timer;
let scheduled = false;

function toggleToc(show) {
  toc.classList.toggle("opened", show);
  tocButton.setAttribute("aria-expanded", String(show));
}
function markCurrent() {
  scheduled = false;
  const anchorTop = (narrow.matches ? 104 : 76) + Math.min(136, innerHeight * 0.16);
  const end = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  let active = 0;
  chapters.forEach((el, i) => {
    if (el.getBoundingClientRect().top <= anchorTop || end) active = i;
  });
  links.forEach((a, i) => {
    if (i === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  current = chapters[active];
  id("here").textContent = links[active].lastChild.textContent;
}
function updatePosition() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(markCurrent);
  }
}
tocButton.addEventListener("click", () => toggleToc(!toc.classList.contains("opened")));
document.addEventListener("click", (event) => {
  if (toc.classList.contains("opened") && !tocButton.contains(event.target)) toggleToc(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toc.classList.contains("opened")) {
    toggleToc(false);
    tocButton.focus();
  }
});
narrow.addEventListener("change", () => toggleToc(false));
window.addEventListener("scroll", updatePosition, { passive: true });
window.addEventListener("resize", updatePosition);
window.addEventListener("pageshow", updatePosition);
markCurrent();

share.addEventListener("click", async () => {
  const url = new URL(location.href);
  url.hash = current.id === "overview" ? "" : current.id;
  try {
    await navigator.clipboard.writeText(url.href);
    shareText.textContent = "链接已复制";
    shareIcon.setAttribute("href", "#tick");
  } catch {
    window.prompt("请复制本节的链接", url.href);
    return;
  }
  clearTimeout(timer);
  timer = setTimeout(() => {
    shareText.textContent = "复制链接";
    shareIcon.setAttribute("href", "#link");
  }, 2000);
});

const demos = {
  solo: {
    "plan-name": "一人整理两份材料",
    "plan-line": "只启动执行员 A",
    "engine-name": "Pi Agent Core",
    "engine-line": "合并统计与原文核对",
    "resource-name": "两份原件都授予 A",
    "resource-line": "A 读表格和说明",
    "case-mode": "工作台 · 1 个角色",
    "case-desc": "A 在一个独立进程里读取 CSV 和 PDF，完成统计和引用。管理层直接验收，无单独的复核员。",
  },
  open: {
    "plan-name": "两人并行，另设复核",
    "plan-line": "先运行 A、B，再启动 C",
    "engine-name": "Pi Agent Core",
    "engine-line": "统计 · 原文核对 · 复核",
    "resource-name": "分别授权原件",
    "resource-line": "A 读表格 · B 读说明",
    "case-mode": "工作台 · 3 个角色",
    "case-desc": "A 汇总 CSV，B 从 PDF 提取维护记录。C 只拿结论和引用摘录，不能直接读取原件。",
  },
  sphere: {
    "plan-name": "分配工况与检查点",
    "plan-line": "雷诺数 · 步数 · 验收标准",
    "engine-name": "固定步骤执行器",
    "engine-line": "求解 · 采样 · 工况复核",
    "resource-name": "三维绕流求解器",
    "resource-line": "模型 · CPU · WASM · 资料库",
    "case-mode": "演示 · 需批准",
    "case-desc": "A、B 分别计算两组工况。宿主校验切片，两人通过数值检查后，C 对比两份指标摘要。",
  },
};
const decisions = {
  source: {
    "issue-name": "维护原因缺少原文依据",
    "issue-note": "报告引用了第 1 页的采样口径。管理层判定还需要核对维护记录，要求 B 补查第 2 页。",
    "a-action": "沿用统计",
    "b-action": "补查原文",
    "c-action": "复核新证据",
    decision: "重新验收",
    "decision-code": "revise",
    resolution: "A 的统计保留。B 提供带页号的摘录，C 再核对。原稿留在版本列表，新稿通过验收后交付。",
  },
  math: {
    "issue-name": "早班的第二批记录漏算了",
    "issue-note": "统计员只加了第一批的 13 条。管理层把计算问题交回 A，B 提供的维护原文仍然有效。",
    "a-action": "重算占比",
    "b-action": "沿用原文",
    "c-action": "复核新数字",
    decision: "重新验收",
    "decision-code": "revise",
    resolution: "A 补入漏掉的 6 条，重算得到早班占比 19 / 30 ≈ 63.3%。C 核对分母和取整方式，B 无需再读 PDF。",
  },
  input: {
    "issue-name": "用户还想比较每小时的采样效率",
    "issue-note": "材料里只有采样记录数和全站维护时长，缺少早晚班各自的有效采样时长。管理层判断需要用户补充。",
    "a-action": "保留统计",
    "b-action": "保留原文",
    "c-action": "保留结论",
    decision: "等待补充",
    "decision-code": "needs_input",
    resolution: "保留可核对的记录数和占比，交付部分成果，并提问“早班和晚班各自的有效采样时长是多少？”此时不再派工。",
  },
};
function writeFields(data) {
  for (const [key, value] of Object.entries(data)) id(key).textContent = value;
}
function bindSwitch(group, apply) {
  const buttons = selectAll("[data-" + group + "]");
  function choose(button) {
    buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    apply(button.dataset[group]);
    updatePosition();
  }
  buttons.forEach((button, i) => {
    button.addEventListener("click", () => choose(button));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
      event.preventDefault();
      const next = buttons[(i + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
      next.focus();
      choose(next);
    });
  });
}
bindSwitch("domain", (key) => {
  id("team-art").src = key === "solo" ? "../assets/solo.png" : "../assets/team.png";
  writeFields(demos[key]);
});
bindSwitch("issue", (key) => {
  writeFields(decisions[key]);
  document.querySelector(".revision-plate").dataset.path = key;
  const rerun = { source: ["B", "C"], math: ["A", "C"], input: [] };
  selectAll("[data-actor]").forEach((node) =>
    node.classList.toggle("again", rerun[key].includes(node.dataset.actor)),
  );
});
