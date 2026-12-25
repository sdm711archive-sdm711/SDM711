document.addEventListener("DOMContentLoaded", async()=>{
  const grid=document.querySelector(".project-grid");if(!grid||!window.sdmFirebase)return;
  const status=document.querySelector(".filter-status"),buttons=[...document.querySelectorAll(".filter")];
  let projects=[];
  try{
    const snap=await window.sdmFirebase.db.collection("projects").where("published","==",true).get();
    projects=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));
  }catch(e){console.error("Gallery load:",e);if(status)status.textContent="PROJECT GALLERY IS TEMPORARILY UNAVAILABLE";return;}
  function render(filter="all"){
    grid.innerHTML="";const visible=projects.filter(p=>filter==="all"||p.category===filter);
    visible.forEach(p=>{
      const card=document.createElement("article");card.className="project-card";card.dataset.category=p.category||"";
      const media=p.mediaType==="video"?document.createElement("video"):document.createElement("img");
      media.src=p.mediaUrl;media.className="project-placeholder";media.style.width="100%";media.style.height="210px";media.style.objectFit="cover";
      if(media.tagName==="VIDEO"){media.controls=true;media.preload="metadata";media.playsInline=true;}
      else {media.alt=p.title||"SDM 711 project";media.loading="lazy";}
      const meta=document.createElement("div");meta.className="project-meta";
      const category=document.createElement("span");category.className="eyebrow";category.textContent=p.category||"PROJECT";
      const title=document.createElement("h3");title.textContent=p.title||"PROJECT";
      const desc=document.createElement("p");desc.textContent=p.description||"";
      meta.append(category,title,desc);card.append(media,meta);grid.append(card);
    });
    if(status)status.textContent="SHOWING "+visible.length+" PROJECT"+(visible.length===1?"":"S");
    if(!visible.length){const empty=document.createElement("p");empty.className="gallery-intro";empty.textContent="NO PUBLISHED PROJECTS IN THIS CATEGORY YET.";grid.append(empty);}
  }
  buttons.forEach(btn=>btn.addEventListener("click",()=>{
    const selected=btn.dataset.filter;buttons.forEach(b=>{b.classList.toggle("active",b===btn);b.setAttribute("aria-pressed",String(b===btn));});render(selected);
  }));
  render();
});