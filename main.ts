import { lite, balanced, adaptive } from "./quality";
import {setupCards,showCard} from "./cards";
import { controls, journey } from "./journey";
import { compose } from "./interior";
import { intro } from "./intro";
const sceneReady = new Promise<void>((resolve) => intro(resolve));
import type { start } from "./scene";
const $ = (id: string) => document.getElementById(id)!;
const main = document.querySelector("main")!,
  articles = [...document.querySelectorAll("article")];
setupCards(articles);
const interiors=compose(articles,main);
const homeTitle=document.title;
const nodes = articles.slice(0, 10).map(({ dataset }, i) => {
  const id = dataset.world!;
  const a = document.createElement("a");
  a.href = "#" + id;
  const x=[1.923,17.286,23.59,31.66,38.02,53.37,68.35,80.72,86.78,94.8][i];
  const y=[60.26,56.74,54.58,53.64,51.17,47.67,45.21,39.55,41.25,37.14][i];
  const size=[21.2,2.1,3.8,4.3,3,10.3,7.4,4.5,3.8,1.7][i];
  a.style.setProperty("--px",x+"%");
  a.style.setProperty("--py",y+"%");
  a.style.setProperty("--size",size+"vw");
  a.style.setProperty("--sx",-x+"vw");
  a.style.setProperty("--sy",-y*.5625+"vw");
  a.style.setProperty("--delay",-i*1.72+"s");
  a.innerHTML =
    "<span>" + dataset.title + "</span>";
  a.setAttribute("aria-label", dataset.title!);
  $("targets").append(a);

  return a;
});
let engine: ReturnType<typeof start> | undefined,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const icon = (path: string) =>
  '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>';
$("menu").setAttribute("aria-label","Menu");
$("menu").innerHTML =
  "Menu " + icon("M4 5h5v5H4zM15 5h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z");
$("back").innerHTML = icon("M19 12H5m6-6-6 6 6 6") + "Back";
$("full").innerHTML = icon("M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7");
function pause() {
  engine?.pause(paused);
  $("pause").innerHTML = icon(
    paused ? "M7 4l12 8-12 8z" : "M8 5h2v14H8zM15 5h2v14h-2z",
  );
  $("pause").ariaLabel = paused ? "Play motion" : "Pause motion";
  document.body.classList.toggle("still", paused);
}
$("pause").onclick = () => {
  paused = !paused;
  pause();
};
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
if (!document.fullscreenEnabled) $("full").hidden = true;
$("menu").onclick = () => (location.hash = "directory");
function leavePage() {
  location.hash = "";
}
$("back").onclick = leavePage;
onkeydown = (e) => {
  if (e.key === "Escape" && !document.querySelector("dialog[open]")) leavePage();
};
let previous = 0,
  version = 0;

let closing = 0;
function route() {
  clearTimeout(closing);
  if (
    !location.hash &&
    main.classList.contains("ready") &&
    !paused &&
    !main.classList.contains("flight")
  ) {
    main.classList.add("out");
    closing = window.setTimeout(renderRoute, 290);
  } else renderRoute();
}
function renderRoute() {
  main.classList.remove("out");
  const token = ++version,
    [key,part] = location.hash.slice(1).split("/"),
    item = articles.find((a) => a.id === key || a.dataset.world === key),
    i = item ? articles.indexOf(item) : -1;
  showCard(item);
  interiors(item);
  if(!item?.dataset.world)document.title=homeTitle;
  document.body.classList.toggle("returning",!!engine && !item && !document.body.matches(".grid,.fallback") && document.body.matches(".open,.returning"));
  document.body.classList.toggle("open", !!item);
  main.classList.remove("ready");
  document.body.classList.toggle("detail", !!item?.dataset.world);
  document.body.style.setProperty("--poster",item?.dataset.world ? "url(/worlds/"+item.dataset.world+".webp)" : "none");
  if (item?.classList.contains("category")) previous = -1;
  main.style.setProperty(
    "--accent",
    [
      "#ffd397",
      "#dccbb6",
      "#ffce84",
      "#78dceb",
      "#ff9c7c",
      "#ffd09a",
      "#ffe2a6",
      "#91f0ff",
      "#9abaff",
      "#f0cbb4",
    ][i] || "#ffd397",
  );
  main.classList.toggle("flight", key === "belt");
  articles.forEach((a) => (a.hidden = a !== item));
  const finish = () => {
    if (token !== version) return;
    if (item) {
      main.dataset.effect = String(i % 4);
      main.classList.add("ready");
      $("back").focus({ preventScroll: true });
      main.scrollTop = 0;
      if (part && part !== "read") {
        const section = 
          [...item.querySelectorAll<HTMLElement>(".offer")].find(d => d.dataset.part === part);
        if(section){ section.tabIndex=-1; section.focus({preventScroll:true}); section.scrollIntoView({block:"start"}); }
      }
      if (i < 10) { previous = i; journey.select(i); }
    } else if (token > 1)
      (previous < 0 ? $("menu") : document.body.classList.contains("single") ? $("featured") : nodes[previous]).focus({
        preventScroll: true,
      });
  };
  if (engine) {
    const warming=document.body.matches(".warming");
    engine.go(key === "belt" ? 10 : i < 10 ? i : -1, warming?()=>{}:finish);
    if(warming)finish();
  } else finish();
}
onhashchange = route;
function fail() {
  engine = undefined;
  document.body.classList.remove("warming","returning");
  document.body.classList.add("fallback","lite","balanced");
  journey.select(journey.index);
  $("pause").hidden = false;
  if(!main.classList.contains("ready") && location.hash)route();
}
pause();
document.body.classList.add("warming","fallback","lite");
let zoom=0;
addEventListener("wheel",e=>{
 if(document.body.matches(".fallback:not(.single,.open,.grid)")&&!document.querySelector("dialog[open]")&&!e.ctrlKey){
   zoom=Math.min(1,Math.max(0,zoom+e.deltaY*.001));
   document.body.style.setProperty("--travel",String(1+zoom*.08));
 }
},{passive:true});
controls(nodes, () => engine?.refresh());
route();
function startScene(){
const gl=lite?null:document.querySelector("canvas")!.getContext("webgl2",{antialias:!balanced,alpha:true});
if(!gl){fail();return}
const info=gl.getExtension("WEBGL_debug_renderer_info");
if(adaptive && info && /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))){
  fail();return;
}
  import("./scene")
    .then(async ({ start }) => {
      if(!document.body.matches(".warming"))return;
      engine = start(nodes, fail);
      engine.pause(paused);
      if(location.hash){
        const index=articles.findIndex(a=>!a.hidden);
        engine.go(index===11?10:index<10?index:-1,()=>{});
      }
    })
    .catch(fail);
}
const video=document.querySelector("video");
if(video && !lite){
  let started=false;
  const boot=()=>{if(!started){started=true;startScene();}};
  video.addEventListener("playing",()=>setTimeout(boot,balanced?2400:1200),{once:true});
  sceneReady.then(boot);
}else if(lite)fail();else requestAnimationFrame(()=>requestAnimationFrame(startScene));
const form = document.querySelector("form")!;
form.onsubmit = async (e) => {
  e.preventDefault();
  const out = form.querySelector("output")!,
    button = form.querySelector("button")!;
  button.disabled = true;
  out.textContent = "Sending…";
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok || !(await res.json()).sent) throw Error();
    form.reset();
    out.textContent = "Message sent.";
  } catch {
    out.textContent =
      "Message not sent. Please check your details or try again later.";
  } finally {
    button.disabled = false;
  }
};

document.addEventListener("pointermove", (e) => {
  if (balanced || paused || e.pointerType !== "mouse") return;
  const x = e.clientX / innerWidth - 0.5,
    y = e.clientY / innerHeight - 0.5;
  main.style.setProperty("--lean", x * 3 + "deg");
  main.style.setProperty("--pitch", -y * 2 + "deg");
  const button = (e.target as Element).closest<HTMLElement>("button,.cta");
  if (button) {
    const r = button.getBoundingClientRect();
    button.style.translate =
      (e.clientX - r.left - r.width / 2) * 0.06 +
      "px " +
      (e.clientY - r.top - r.height / 2) * 0.1 +
      "px";
    button.onpointerleave = () => (button.style.translate = "");
  }
});

import "./explore.css";
import "./interior.css";
const guide = $("guide") as HTMLDialogElement;
function explain(){
  $("instructions").textContent = document.body.matches(".single,.grid")
    ? "Swipe between sections and tap Open section, or pick a label in the overview."
    : "Select a planet or its label. You can also press Tab and Enter.";
  guide.showModal();
}
$("help").onclick = explain;
$("begin").onclick = () => guide.close();
guide.onclose = () => {
  try {localStorage.setItem("tvt-guide","seen")} catch {}
  if(!location.hash) $("menu").focus({preventScroll:true});
};
sceneReady.then(()=>{
  if(location.hash) return;
  try {if(localStorage.getItem("tvt-guide")) return} catch {}
  if(!document.getElementById("cinema")) explain();
  else {
    const observer = new MutationObserver(()=>{
      if(document.getElementById("cinema"))return;
      observer.disconnect();
      if(!location.hash) explain();
    });
    observer.observe(document.body,{childList:true});
  }
});
document.addEventListener("visibilitychange",()=>document.body.classList.toggle("sleep",document.hidden));
