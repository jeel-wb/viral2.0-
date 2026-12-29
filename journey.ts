import "./compact.css";
export const labels = Array.from(
  document.querySelectorAll<HTMLElement>("article[data-world]"),
  (a) => a.dataset.title!,
);
export const compact = matchMedia(
  "(max-width: 1100px), (orientation: portrait), (pointer: coarse) and (max-width: 1366px)",
);
// Scene indices remain stable for saved links and desktop orbits.
export const sequence = [0,1,2,4,5,6,7,8,9,3];
const adjacent=(i:number,d:number)=>sequence[(sequence.indexOf(i)+d+sequence.length)%sequence.length];
export const journey = {
  index: 0,
  overview: false,
  select: (_i: number) => {},
};
export function controls(nodes: HTMLAnchorElement[], refresh: () => void) {
  const body = document.body;
  document.getElementById("experience")!.insertAdjacentHTML(
    "beforeend",
    `<div id="world-stage">
       <section id="world-copy" aria-live="polite" aria-atomic="true">
        <div id="world-kind"></div><h1 id="world-title"></h1><p id="world-text"></p>
       </section>
       <nav id="world-switch" aria-label="Worlds">
        <button id="prev" type="button"></button>
        <a id="featured"></a>
        <button id="next" type="button"></button>
       </nav>
     </div>`,
  );
  const descriptions = [
    "Marketing is about people. We never forget that.",
    "Everything your brand needs to be noticed, trusted and chosen.",
    "What we offer is marketing that feels right to your audience and is checked against real numbers.",
    "Have a brand you believe in? Let’s grow it together.",
    "We start by listening: your product, your industry and the people you want to reach.",
    "From printed materials to outdoor advertising, choose a format that fits your audience.",
    "Content people actually stop for. Websites that feel good and convert.",
    "Tell us where you are and where you want to be, and we’ll build the path.",
    "Before the logo and the colours, we work out who you are and why anyone should care.",
    "Data finds your people. Emotion wins them.",
  ];
  const el = (s: string) => document.getElementById(s)!;
  const current = el("featured") as HTMLAnchorElement;
  const explore = el("explore"),
    original = explore.innerHTML;
  function sync() {
    const small = compact.matches;
    const grid = small && journey.overview;
    if(grid)body.classList.remove("returning");
    if (grid!==body.classList.contains("grid")) {
      el("targets").append(...(grid?sequence.map(n=>nodes[n]):nodes));
    }
    body.classList.toggle("grid", grid);
    body.classList.toggle("single", small && !grid);
    current.href = nodes[journey.index].href;
    const i = journey.index;
    const home=i===0;
    current.textContent = home?"About Us →":"Open section →";
    current.setAttribute("aria-label", "Open " + labels[i]);
    el("world-title").textContent = home?"The Viral Theory":labels[i];
    el("world-title").classList.toggle("long", labels[i].length > 14);
    el("world-kind").textContent =
      (i===0?"Home · ":"")+String(sequence.indexOf(i)+1).padStart(2,"0")+" / 10";
    el("world-text").textContent = home?descriptions[9]:descriptions[i];
    for (const side of ["prev", "next"]) {
      const name = nodes[adjacent(i, side === "prev" ? -1 : 1)].hash.slice(1);
      const btn = el(side) as HTMLButtonElement;
      btn.disabled=home && side==="prev";
      if(btn.disabled){btn.replaceChildren();continue}
      if (small && !grid) btn.innerHTML =
        '<img alt="" src="/worlds/' + name + '.webp"><span>' + labels[nodes.findIndex(n=>n.hash==="#"+name)] + "</span>";
      btn.setAttribute(
        "aria-label",
        (side === "prev" ? "Previous" : "Next") + " section: " + labels[nodes.findIndex(n=>n.hash==="#"+name)],
      );
    }
    explore.innerHTML = small
      ? grid
        ? "Journey"
        : "Overview"
      : original;
    nodes.forEach((a, i) => {
      // Only fetch posters that replace WebGL on this screen.
      if ((grid || (body.matches(".fallback") && small && journey.index === i)) && !a.querySelector("img")) {
        const image = new Image();
        image.alt = "";
        a.classList.add("pending-image");
        image.onload=image.onerror=()=>a.classList.remove("pending-image");
        image.src = "/worlds/" + a.hash.slice(1) + ".webp";
        a.prepend(image);
      }
      a.classList.toggle("active", journey.index === i);
      a.tabIndex = small && !grid ? -1 : 0;
    });
    refresh();
  }
  journey.select = (i) => {
    journey.index = i;
    sync();
  };
  function step(d: number) {
    if (
      document.querySelector("dialog[open]") || !body.classList.contains("single") ||
      location.hash ||
      document.getElementById("cinema")
    )
      return;
    if(journey.index===0 && d<0)return;
    journey.index = adjacent(journey.index,d);
    sync();
    if (!body.matches(".still")) {
      document
        .querySelector(body.matches(".fallback")?"#targets .active":"canvas")
        ?.animate([{ opacity: 0.38 }, { opacity: 1 }], {
          duration: 320,
          easing: "ease-out",
        });
      el("world-copy").animate(
        [
          { opacity: 0.3, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 360 },
      );
    }
  }
  el("prev").onclick = () => step(-1);
  el("next").onclick = () => step(1);
  explore.onclick = () => {
    if (compact.matches) {
      journey.overview = !journey.overview;
      sync();
    } else location.hash = "directory";
  };
  nodes.forEach((a, i) =>
    a.addEventListener("click", () => {
      journey.index = i;
      sync();
    }),
  );
  compact.addEventListener("change", sync);
  let last = 0,
    dx = 0,
    dy = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (
        !e.ctrlKey &&
        Math.abs(e.deltaY) > 5 &&
        performance.now() - last > 520
      ) {
        step(Math.sign(e.deltaY));
        last = performance.now();
      }
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow") && !e.repeat)
      step(["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1);
  });
  addEventListener(
    "touchstart",
    (e) => {
      dx = e.touches[0].clientX;
      dy = e.touches[0].clientY;
    },
    { passive: true },
  );
  addEventListener(
    "touchend",
    (e) => {
      const x = dx - e.changedTouches[0].clientX,
        y = dy - e.changedTouches[0].clientY,
        d = Math.abs(x) > Math.abs(y) ? x : y;
      // Some touch browsers suppress the first synthetic click after a swipe.
      const control = (e.target as Element).closest<HTMLElement>(
        "#prev,#next,#featured,#explore",
      );
      if (
        control &&
        compact.matches &&
        !location.hash &&
        Math.abs(d) < 12 &&
        e.cancelable &&
        e.touches.length === 0
      ) {
        e.preventDefault();
        control.click();
        return;
      }
      if (
        Math.abs(d) > 38 &&
        compact.matches &&
        !journey.overview &&
        !location.hash
      ) {
        if (e.cancelable) e.preventDefault();
        step(Math.sign(d));
      }
    },
    { passive: false },
  );
  sync();
}
