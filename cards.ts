import "./cards.css";

const topics: Record<string, [string, string]> = {
  about: ["people-group", "We never forget that."],
  services: ["layer-group", "we do"],
  why: ["lightbulb", "emotion."],
  contact: ["earth-americas", "Let’s grow it together."],
  process: ["compass", "we work"],
  digital: ["digital-signal", "Services"],
  offline: ["pen-nib", "Offline Services"],
  solutions: ["wand-magic-sparkles", "Your plan should be too."],
  branding: ["pen-nib", "people believe in."],
  theory: ["rocket", "Emotion wins them."],
};
const illustration = (name:string) => {
  const offline = ["print","brand"].indexOf(name);
  const src = offline < 0 ? "/"+name+".svg" : "/physical-"+offline+".webp";
  return '<img loading="lazy" decoding="async" class="illustration" width="960" height="440" alt="" src="'+src+'">';
};
const icon = (name: string) =>
  '<i aria-hidden="true" class="glyph" style="--icon:url(/icons/' +
  name +
  '.svg)"></i>';
export function setupCards(articles: HTMLElement[]) {
  for (const el of articles) {
    if (!el.dataset.world) continue;
    const [symbol, accent] = topics[el.id];
    const title = el.querySelector<HTMLElement>("h1,h2,h3")!;
    title.classList.add("headline");
    const line = title.textContent!.trim().replace(/\s+/g, " ");
    if (line.endsWith(accent)) {
      const em = document.createElement("em");
      em.textContent = accent;
      title.replaceChildren(line.slice(0, -accent.length), em);
    }
    const label = el.querySelector("small")!;
    label.innerHTML = icon(symbol) + el.dataset.title;
    if (el.id === "about") {
      el.querySelector("p")!.insertAdjacentHTML("afterend",
        '<div class="feature-art"><div class="art"><img class="still-life" loading="lazy" decoding="async" src="/studio/studio.webp" alt="The Viral Theory notebook, camera lens and pen"></div></div>');
    }
    const offers = el.querySelectorAll<HTMLElement>(".offer");
    if (!offers.length) continue;
    const icons:Record<string,string> = {
      print:"print",brand:"pen-nib",social:"share-nodes",tech:"code",
      performance:"chart-line",search:"magnifying-glass",custom:"layer-group"
    };
    if(el.id==="digital") offers[0].insertAdjacentHTML("beforebegin",'<nav class="serviceIndex" aria-label="Digital services"></nav>');
    const indexes = document.querySelectorAll(
      el.id === "offline" ? "#offline .serviceIndex, #directory .serviceGroups > div:first-child nav" :
      "#digital .serviceIndex, #directory .serviceGroups > div:last-child nav"
    );
    offers.forEach((offer) => {
      const summary = offer.querySelector(".serviceTitle")!;
      const part = offer.dataset.part!;
      for (const index of indexes) {
        const link = document.createElement("a");
        link.href = "#" + el.id + "/" + part;
        link.textContent = summary.textContent;
        index.append(link);
      }
      if (!icons[part]) return;
      summary.insertAdjacentHTML("afterbegin", icon(icons[part]));
      summary.insertAdjacentHTML("afterend", '<div class="art">' + illustration(part) + "</div>");
    });
  }
}
export function showCard(item?: HTMLElement) {
  if (item?.dataset.world) document.title = item.dataset.title + " | The Viral Theory";
}
