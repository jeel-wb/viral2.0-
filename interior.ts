import { sequence } from "./journey";

function div(name:string){
  const d=document.createElement("div");
  d.className=name;
  return d;
}
const serial=(n:number)=>String(n+1).padStart(2,'0');
export function compose(articles:HTMLElement[],main:HTMLElement){
  const worlds=articles.filter(a=>a.dataset.world);
  const bar=div("chapterBar");
  const back=document.getElementById("back")!;
  main.prepend(bar);
  bar.append(back);
  bar.insertAdjacentHTML("beforeend",'<a class="wordmark" href="#"><img src="/mark.svg" alt="">The Viral Theory</a><a href="#directory">Menu &nbsp; ⠿</a><i></i>');
  const progress=bar.querySelector("i")!;
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      e.target.classList.add("shown");
      observer.unobserve(e.target);
    }
  },{root:main,rootMargin:"0px 0px 8% 0px"});
  for(const [i,article] of worlds.entries()){
    const {id}=article;
    const hero=div("chapter"),copy=div("lead"),art=div("sculpt");
    const heading=article.querySelector(".headline")!;
    const label=article.querySelector("small")!;
    const page=sequence.indexOf(i);
    const next=worlds[sequence[(page+1)%sequence.length]];
    copy.append(label,heading);
    if(id!=="process"&&article.querySelector(":scope > p"))copy.append(article.querySelector(":scope > p")!);
    art.setAttribute("aria-hidden","true");
    art.innerHTML='<div class="plane"><b></b><b></b><img width="720" height="720" decoding="async" alt=""></div>';
    hero.append(copy,art);
    article.prepend(hero);
    const paragraphs=Array.from(article.querySelectorAll<HTMLElement>(":scope > p"));
    if(["about","why","process"].includes(id)){
      const group=div(id==="process"?"steps":"insights");
      const rows=id==="about"?paragraphs.slice(2,5):paragraphs;
      rows[0].before(group);
      rows.forEach((p,n)=>{
        const text=p.textContent!.trim().replace(/^\d+\.\s*/,"").replace(/\s+/g," ");
        const end=text.indexOf(".")+1;
        const tile=div("point");
        const h=document.createElement("h4");
        h.textContent=text.slice(0,end);
        p.textContent=text.slice(end).trim();
        tile.dataset.number=serial(n);tile.append(h,p);group.append(tile);
      });
      if(id==="process"){
        const nav=document.createElement("nav");nav.className="phases";
        nav.setAttribute("aria-label","Process steps");
        group.querySelectorAll<HTMLElement>(".point").forEach((step,n)=>{
          const button=document.createElement("button");
          button.textContent=step.querySelector("h4")!.textContent!.replace(/\.$/,"");
          button.onclick=()=>{step.tabIndex=-1;step.focus({preventScroll:true});step.scrollIntoView({behavior:document.body.matches('.still')?'instant':'smooth',block:'center'})};
          nav.append(button);
        });
        copy.append(nav);
      }
    }
    if(id==="about"){
      const story=div("story");
      const photo=article.querySelector(".feature-art")!;
      photo.before(story);story.append(photo,paragraphs[0]);
    }
    if(id==="services"||id==="why"){
      const links=article.querySelectorAll<HTMLAnchorElement>(".categories a");
      links.forEach((a,n)=>{
        const target=n?"digital":"offline";
        a.insertAdjacentHTML("afterbegin",'<img loading="lazy" alt="" src="/sculptures/'+target+'.webp">');
        a.insertAdjacentHTML("beforeend","<span>↗</span>");
      });
    }
    if(id==="contact"){
      const form=article.querySelector('form')!;
      const title=document.createElement('h3');
      title.textContent='Tell us your story.';
      form.prepend(title);
      copy.querySelector('p')!.textContent='We’ll show you where it can go.';
    }
    const offers=article.querySelectorAll<HTMLElement>(".offer");
    offers.forEach((offer,n)=>{
      const image=offer.querySelector<HTMLElement>(".art")!;
      const body=div("brief");
      const title=offer.querySelector(".serviceTitle")!;
      image.prepend(title);
      for(const node of Array.from(offer.children))if(node!==image)body.append(node);
      offer.append(body);image.dataset.count=serial(n)+" / "+String(offers.length).padStart(2,"0");
    });
    const jump=document.createElement("button");
    jump.className="jump";
    jump.innerHTML='<span>↓</span>'+({contact:"Contact form",offline:"Explore 9 services",digital:"Explore 5 services",about:"Our story",services:"Choose a service",why:"Explore services",branding:"Brand strategy",solutions:"Our approach",theory:"Start a conversation"} as Record<string,string>)[id];
    if(id!=="process"){
      copy.append(jump);
      jump.onclick=()=>{
        const target=hero.nextElementSibling as HTMLElement;
        target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({behavior:document.body.matches('.still')?'instant':'smooth',block:'start'});
      };
    }
    article.insertAdjacentHTML("beforeend",'<a class="forward" href="#'+next.dataset.world+'"><span>Next &nbsp; / &nbsp; '+serial(sequence.indexOf(worlds.indexOf(next)))+'</span><strong>'+next.dataset.title+'</strong><i>↗</i></a>');
  }
  let current:HTMLElement|undefined;
  main.addEventListener('scroll',()=>{
    if(!current)return;
    progress.style.transform='scaleX('+Math.max(0,main.scrollTop/Math.max(1,main.scrollHeight-main.clientHeight))+')';
    if(!document.body.matches('.still') && main.scrollTop<innerHeight*1.2)
      current.style.setProperty('--offset',Math.min(85,main.scrollTop*.12)+'px');
  },{passive:true});
  return (item?:HTMLElement)=>{
    observer.disconnect();
    current=item?.dataset.world?item:undefined;
    if(!current){main.insertBefore(back,bar);bar.hidden=true;return}
    bar.hidden=false;bar.prepend(back);
    progress.style.transform='scaleX(0)';
    current.style.setProperty('--offset','0px');
    const img=current.querySelector<HTMLImageElement>(".sculpt img")!;
    if(!img.src)img.src="/sculptures/"+current.id+".webp";
    current.querySelectorAll<HTMLElement>(".offer,.point,.story,.categories,.forward,form,:scope > ul").forEach(el=>{
      el.classList.add("appear");el.classList.remove("shown");observer.observe(el);
    });
  }
}
