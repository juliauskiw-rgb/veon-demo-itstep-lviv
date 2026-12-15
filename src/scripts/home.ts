// Інтерактив головної: прогрес лінійки дня, вкладки, меню, нижня панель. Без перехоплення прокрутки.
// 1. Лінійка дня: активна «зупинка» за секцією, що перетинає лінію на ~42% висоти екрана.
const rail = document.querySelector<HTMLElement>("[data-rail]");
const groups: Record<string, number> = { hero: 0, day: 0, it: 1, results: 1, formats: 2, price: 3, clubs: 3, trial: 3, contacts: 4 };
const at = [0.12, 0.32, 0.52, 0.72, 0.92];
const darkIds = new Set(["price", "clubs", "trial", "contacts"]);
const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));

function setStep(id: string): void {
  if (!rail) return;
  const g = groups[id] ?? 0;
  rail.style.setProperty("--p", String(at[g]));
  rail.dataset.tone = darkIds.has(id) ? "dark" : "light";
  rail.querySelectorAll<HTMLElement>("[data-mark]").forEach((m) => {
    if (Number(m.dataset.mark) <= g) m.setAttribute("data-on", ""); else m.removeAttribute("data-on");
  });
}
if (rail && "IntersectionObserver" in window) {
  setStep("hero");
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) setStep((e.target as HTMLElement).id);
  }, { rootMargin: "-42% 0px -57% 0px", threshold: 0 });
  sections.forEach((s) => io.observe(s));
}

// 2. Вкладки: формати (tablist + tabpanel) і перемикач оплати (керує таблицею).
function initTabs(list: HTMLElement, scope: HTMLElement): void {
  const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(scope.querySelectorAll<HTMLElement>("[data-panel]"));
  const table = scope.querySelector<HTMLElement>("[data-mode]");
  const select = (tab: HTMLButtonElement, focus: boolean): void => {
    const key = tab.dataset.tab;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      const on = p.dataset.panel === key;
      p.dataset.active = String(on);
      p.toggleAttribute("inert", !on);
    });
    if (table && key) table.dataset.mode = key;
    if (focus) tab.focus();
  };
  panels.forEach((p) => p.toggleAttribute("inert", p.dataset.active !== "true"));
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t, false));
    t.addEventListener("keydown", (ev) => {
      let n = -1;
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") n = (i + 1) % tabs.length;
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") n = (i - 1 + tabs.length) % tabs.length;
      else if (ev.key === "Home") n = 0;
      else if (ev.key === "End") n = tabs.length - 1;
      if (n >= 0) { ev.preventDefault(); select(tabs[n], true); }
    });
  });
}
document.querySelectorAll<HTMLElement>("#formats [data-tabs]").forEach((c) => {
  const list = c.querySelector<HTMLElement>('[role="tablist"]');
  if (list) initTabs(list, c);
});
const modeList = document.querySelector<HTMLElement>("[data-mode-switch]");
const priceSec = document.getElementById("price");
if (modeList && priceSec) initTabs(modeList, priceSec);

// 3. Мобільне меню: закриття по посиланню і Escape.
const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");
if (menu) {
  menu.querySelectorAll("a[href^='#'], a[href^='tel:']").forEach((a) => a.addEventListener("click", () => { menu.open = false; }));
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary")?.focus(); } });
}

// 4. Нижня панель дзвінка: з'являється після hero, ховається на trial і contacts.
const dock = document.querySelector<HTMLElement>("[data-dock]");
const hero = document.getElementById("hero");
if (dock && hero && "IntersectionObserver" in window) {
  let heroGone = false;
  const endVisible = new Set<Element>();
  const upd = (): void => dock.classList.toggle("is-on", heroGone && endVisible.size === 0);
  new IntersectionObserver((es) => { heroGone = !es[0].isIntersecting; upd(); }, { rootMargin: "-60% 0px 0px 0px" }).observe(hero);
  const endIo = new IntersectionObserver((es) => {
    for (const e of es) { if (e.isIntersecting) endVisible.add(e.target); else endVisible.delete(e.target); }
    upd();
  });
  ["trial", "contacts"].forEach((id) => { const el = document.getElementById(id); if (el) endIo.observe(el); });
  const foot = document.querySelector("footer"); if (foot) endIo.observe(foot);
  dock.classList.add("is-ready");
}
