
export function intro(prepare: () => void) {
  const stage = document.querySelector<HTMLElement>("#cinema")!;
  const film = stage.querySelector("video")!;
  const skip = stage.querySelector("button")!;
  const app = document.getElementById("experience")!;
  let seen=false;
  try { seen=sessionStorage.getItem("tvt-film")==="1"; } catch {}
  if (seen || (navigator as any).connection?.saveData || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage.remove();
    prepare();
    return;
  }
  stage.hidden = false;
  app.inert = true;
  let timer = 0,
    finished = false,
    branded = false;
  function finish() {
    if (finished) return;
    finished = true;
    try { sessionStorage.setItem("tvt-film","1"); } catch {}
    prepare();
    clearTimeout(timer);
    film.pause();
    stage.classList.add("exit");
    app.inert = false;
    if (stage.contains(document.activeElement))
      document.getElementById("menu")?.focus({ preventScroll: true });
    setTimeout(() => {
      stage.remove();
      film.removeAttribute("src");
      film.load();
    }, 500);
    removeEventListener("keydown", escape);
    removeEventListener("hashchange", finish);
  }
  function escape(e: KeyboardEvent) {
    if (e.key === "Escape") finish();
  }
  function reveal(duration = 900) {
    if (branded || finished) return;
    branded = true;
    film.pause();
    film.style.opacity="0";
    film.onplaying = null;
    window.setTimeout(prepare, 750);
    clearTimeout(timer);
    stage.classList.add("reveal");
    timer = window.setTimeout(finish, duration);
  }
  skip.onclick = finish;
  addEventListener("hashchange", finish);
  addEventListener("keydown", escape);
  film.muted = true;
  film.preload="auto";
  film.poster="/opening28.webp";
  film.style.opacity="1";
  film.onended = finish;
  film.onerror = () => reveal();
  film.onwaiting = () => {
    if (!finished && !branded && film.currentTime>0) {
      clearTimeout(timer);
      timer=window.setTimeout(()=>reveal(800),1000);
    }
  };
  film.onplaying = () => {
    if (!finished && !branded) {
      stage.classList.add("playing");
      clearTimeout(timer);
      timer = window.setTimeout(finish, 8500 - film.currentTime*1000);
    }
  };
  timer = window.setTimeout(()=>reveal(800), 3000);
  const net=(navigator as any).connection;
  const hd=innerWidth>=1200 && (!net || (net.downlink>=8 && net.effectiveType==="4g"));
  film.src = (hd?"/":"/light/") + (innerHeight * 1.33 > innerWidth ? "intro-tall.mp4" : "intro-wide.mp4");
  window.setTimeout(()=>{if(!finished)finish()},10500);
  film.play().catch(() => reveal());
}
