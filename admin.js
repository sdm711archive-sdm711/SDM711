document.addEventListener("DOMContentLoaded", () => {
  const {auth,db,storage}=window.sdmFirebase;
  const login=document.getElementById("admin-login"), app=document.getElementById("admin-app");
  const form=document.getElementById("project-form"), list=document.getElementById("project-list");
  const message=document.getElementById("admin-message"), save=document.getElementById("save-project");
  const cancel=document.getElementById("cancel-edit");
  let editingId=null, currentMediaUrl=null;
  const say=t=>message.textContent=t;
  const isAdmin=u=>!!u && u.email===window.SDM_ADMIN_EMAIL && u.emailVerified;
  auth.onAuthStateChanged(async user=>{
    const allowed=isAdmin(user); login.hidden=allowed; app.hidden=!allowed;
    if(user && !allowed) { await auth.signOut(); alert("This Google account is not authorised as SDM 711 administrator."); return; }
    if(allowed) loadProjects();
  });
  async function loadProjects(){
    try {
      const snap=await db.collection("projects").orderBy("createdAt","desc").get();
      list.innerHTML="";
      if(snap.empty){list.innerHTML='<p class="notice">No projects yet. Upload your first project above.</p>';return;}
      snap.forEach(doc=>{
        const p=doc.data(), item=document.createElement("article"); item.className="admin-item";
        const media=document.createElement(p.mediaType==="video"?"video":"img");
        media.src=p.mediaUrl; if(media.tagName==="VIDEO"){media.muted=true;media.playsInline=true;}
        const info=document.createElement("div");info.className="admin-item-info";
        const title=document.createElement("strong");title.textContent=p.title||"Untitled";
        const detail=document.createElement("p");detail.textContent=(p.category||"")+" · "+(p.published?"PUBLISHED":"DRAFT");
        info.append(title,detail);
        const actions=document.createElement("div");actions.className="admin-actions";
        const edit=document.createElement("button");edit.textContent="EDIT";edit.addEventListener("click",()=>startEdit(doc.id,p));
        const del=document.createElement("button");del.textContent="DELETE";del.className="danger";del.addEventListener("click",()=>deleteProject(doc.id,p));
        actions.append(edit,del);item.append(media,info,actions);list.append(item);
      });
    } catch(e){console.error(e);list.textContent="Could not load projects. Check Firestore setup and rules.";}
  }
  function startEdit(id,p){
    editingId=id;currentMediaUrl=p.mediaUrl;form.elements.title.value=p.title||"";
    form.elements.category.value=p.category||"ARCHITECTURE";form.elements.description.value=p.description||"";
    form.elements.published.value=String(!!p.published);form.elements.media.required=false;
    document.getElementById("form-heading").textContent="EDIT PROJECT";
    save.textContent="SAVE CHANGES";cancel.hidden=false;form.scrollIntoView({behavior:"smooth"});
    say("Choose a new file only if you want to replace the existing media.");
  }
  function resetForm(){editingId=null;currentMediaUrl=null;form.reset();form.elements.media.required=true;
    document.getElementById("form-heading").textContent="ADD NEW PROJECT";save.textContent="UPLOAD PROJECT";cancel.hidden=true;}
  cancel.addEventListener("click",resetForm);
  form.addEventListener("submit",async e=>{
    e.preventDefault();const user=auth.currentUser;if(!isAdmin(user)){say("Admin sign-in required.");return;}
    const f=new FormData(form), file=f.get("media");save.disabled=true;say("Uploading media securely…");
    let mediaUrl=currentMediaUrl, mediaPath=null;
    try{
      if(file && file.size){
        if(file.size>200*1024*1024)throw new Error("File is larger than the 200 MB limit.");
        if(!file.type.startsWith("image/")&&!file.type.startsWith("video/"))throw new Error("Please choose an image or video file.");
        mediaPath="project-media/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
        const ref=storage.ref().child(mediaPath);await ref.put(file,{contentType:file.type});mediaUrl=await ref.getDownloadURL();
      }
      if(!mediaUrl)throw new Error("Select a media file.");
      const data={title:String(f.get("title")).trim(),category:f.get("category"),description:String(f.get("description")||"").trim(),mediaUrl,mediaPath:mediaPath||null,mediaType:file&&file.size?(file.type.startsWith("video/")?"video":"image"):(currentMediaUrl?undefined:"image"),published:f.get("published")==="true",updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:user.email};
      if(editingId){if(!data.mediaType)delete data.mediaType;await db.collection("projects").doc(editingId).update(data);}
      else {data.createdAt=firebase.firestore.FieldValue.serverTimestamp();data.mediaType=file.type.startsWith("video/")?"video":"image";await db.collection("projects").add(data);}
      say("Project saved successfully.");resetForm();await loadProjects();
    }catch(err){console.error(err);say("Save failed: "+(err.message||"Check Firebase configuration and rules."));}
    finally{save.disabled=false;}
  });
  async function deleteProject(id,p){
    if(!confirm('Delete "'+(p.title||"this project")+'"? This cannot be undone.'))return;
    try{await db.collection("projects").doc(id).delete();if(p.mediaPath){try{await storage.ref().child(p.mediaPath).delete();}catch(e){console.warn("Media cleanup:",e);}}say("Project deleted.");await loadProjects();}
    catch(e){say("Delete failed: "+e.message);}
  }
});