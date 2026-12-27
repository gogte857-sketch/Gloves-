"use strict";
(() => {
  const css = document.createElement("style");
  css.textContent = `
#hud{display:none}
#stage{bottom:auto;height:calc(var(--tg-viewport-stable-height,100dvh)*.62)!important}
#again{bottom:auto;top:10px;right:10px}
#ide{position:fixed;left:0;right:0;top:calc(var(--tg-viewport-stable-height,100dvh)*.62);bottom:0;display:flex;flex-direction:column;
  background:#1e1e1e;border-top:1px solid #333;border-radius:12px 12px 0 0;overflow:hidden;font:11px/17px Menlo,Consolas,monospace;color:#d4d4d4}
.bar{display:flex;justify-content:space-between;background:#252526;color:#969696;font-size:11px;flex:none}
.tab{padding:6px 14px;background:#1e1e1e;color:#fff;border-top:1px solid #ff69aa}
.info{padding:6px 12px}
#code{flex:1;overflow:hidden;min-height:0;padding:4px 0}
.ln{display:flex;white-space:pre;border-left:2px solid transparent}
.ln i{flex:none;width:34px;padding-right:10px;text-align:right;font-style:normal;color:#6e7681}
.ln.on{background:#ffffff12;border-left-color:#ff69aa}.ln.on i{color:#fff}
.k{color:#569cd6}.s{color:#ce9178}.n{color:#b5cea8}.c{color:#6a9955}.f{color:#dcdcaa}
#term{flex:none;height:72px;overflow:hidden;border-top:1px solid #333;background:#181818;padding:4px 12px calc(4px + env(safe-area-inset-bottom));display:flex;flex-direction:column;justify-content:flex-end}
#term div{white-space:nowrap;flex:none}#live{color:#4ec9b0}
#love{position:fixed;left:0;right:0;top:calc(var(--tg-viewport-stable-height,100dvh)*.62 - 84px);text-align:center;pointer-events:none;opacity:0;transition:opacity 3s;
  color:#fff0f7;text-shadow:0 0 6px #040203,0 0 14px #ff3d94,0 0 28px #ff3d94;font:italic 30px/36px Georgia,serif}
#love small{display:block;font:italic 15px/22px Georgia,serif}
#love.on{opacity:1}`;
  document.head.append(css);
  const ide = document.createElement("div");
  ide.id = "ide";
  ide.innerHTML = '<div class="bar"><span class="tab">JS  app.js</span><span class="info">diamondart.dev</span></div><div id="code"></div><div id="term"><div id="log"></div><div id="live">загрузка сцены…</div></div>';
  document.body.append(ide);
  const love = document.createElement("div");
  love.id = "love";
  love.innerHTML = "Кисе от муси ♥<small>Даша, это не купленное. Рома делал для тебя</small>";
  document.body.append(love);
  dispatchEvent(new Event("resize"));

  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const RE = /(\/\/.*)|("[^"]*"|`[^`]*`)|\b(const|let|for|if|else|return|function|of|new)\b|\b(\d*\.?\d+)\b|\b([A-Za-z_$][\w$]*)(?=\()/g;
  const paint = line => {
    let out = "", at = 0;
    for (const m of line.matchAll(RE)) {
      const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "n" : "f";
      out += esc(line.slice(at, m.index)) + `<span class="${cls}">${esc(m[0])}</span>`;
      at = m.index + m[0].length;
    }
    return out + esc(line.slice(at));
  };
  // Показывается настоящий код, который сейчас рисует букет.
  const note = "// Для Даши, моей кисы ♥\n// Не из магазина: делал для тебя. Твой муся\n";
  const src = (note + [frame, lily].map(String).join("\n\n")).split("\n");
  const code = document.getElementById("code");
  code.innerHTML = src.map((l, i) => `<div class="ln"><i>${i + 1}</i><span>${paint(l) || " "}</span></div>`).join("");

  let cur = 0;
  setInterval(() => {
    if (document.hidden) return;
    code.children[cur].classList.remove("on");
    do cur = (cur + 1) % src.length; while (!src[cur].trim());
    const row = code.children[cur];
    row.classList.add("on");
    code.scrollTop += row.getBoundingClientRect().top - code.getBoundingClientRect().top - code.clientHeight / 2;
  }, 220);

  const log = document.getElementById("log"), live = document.getElementById("live");
  const say = text => {
    const d = document.createElement("div");
    d.textContent = text; log.append(d);
    while (log.children.length > 3) log.firstChild.remove();
  };
  const STEPS = [[0, "▶ букет запущен"], [5, "  бутоны раскрываются…"], [50, "  лепестки расходятся…"], [100, "✓ лилии раскрылись"], [100, "♥ Даша, я тебя люблю. Рома"]];
  let frames = 0, step = 0, text = "", prev = 0;
  const stat = document.getElementById("stat");
  new MutationObserver(() => {
    text = stat.textContent; frames++;
    const m = text.match(/bloom (\d+)/);
    if (!m) { live.textContent = text; return; }
    const bloom = +m[1];
    if (bloom < prev) { step = 0; log.textContent = ""; }
    prev = bloom;
    love.classList.toggle("on", bloom === 100);
    while (step < STEPS.length && bloom >= STEPS[step][0]) say(STEPS[step++][1]);
  }).observe(stat, {childList: true});
  setInterval(() => {
    if (frames) live.textContent = `fps ${frames} · ${text.replace("\n", " · ").replace(/letters/, "символов").replace(/\s+/g, " ")}`;
    frames = 0;
  }, 1000);
})();
