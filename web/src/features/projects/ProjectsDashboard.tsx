"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import styles from "../../app/page.module.css";

type Project = { _id: string; name: string; description: string; status: "active" | "paused" | "completed"; techStack: string[]; repositoryUrl: string; demoUrl: string };
type Milestone = { _id: string; title: string; startAt: string; milestoneStatus: "planned" | "in_progress" | "completed"; evidenceLinks: string[]; link?: string; notes?: string };
type ProjectSession = { _id: string; title: string; durationMinutes: number; occurredAt: string; link: string };
type ProjectForm = Omit<Project, "_id" | "techStack"> & { techStack: string };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4000/api";
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,10);
const blank = (): ProjectForm => ({ name:"",description:"",status:"active",techStack:"",repositoryUrl:"",demoUrl:"" });

export default function ProjectsDashboard() {
  const [projects,setProjects]=useState<Project[]>([]);
  const [selected,setSelected]=useState<Project|null>(null);
  const [milestones,setMilestones]=useState<Milestone[]>([]);
  const [sessions,setSessions]=useState<ProjectSession[]>([]);
  const [form,setForm]=useState<ProjectForm>(blank());
  const [editing,setEditing]=useState(false);
  const [error,setError]=useState("");
  const [saving,setSaving]=useState(false);
  const [mileTitle,setMileTitle]=useState("");
  const [mileDate,setMileDate]=useState(today());
  const [mileStatus,setMileStatus]=useState<Milestone["milestoneStatus"]>("planned");
  const [evidence,setEvidence]=useState("");
  const [editMile,setEditMile]=useState<string|null>(null);

  const loadProjects=useCallback(async()=>{
    const response=await fetch(`${api}/projects`);
    if(!response.ok) throw Error("Could not load projects.");
    const data=await response.json(); setProjects(data.projects);
  },[]);
  const loadSelected=useCallback(async(id:string)=>{
    const response=await fetch(`${api}/projects/${id}`);
    if(!response.ok) throw Error("Could not load project details.");
    const data=await response.json(); setSelected(data.project); setMilestones(data.milestones); setSessions(data.sessions);
  },[]);
  useEffect(()=>{queueMicrotask(()=>void loadProjects().catch(e=>setError(e.message)));},[loadProjects]);
  useEffect(()=>{
    const reload=()=>void loadProjects().catch(e=>setError(e.message));
    window.addEventListener("intern-tracker:projects-changed",reload);
    return ()=>window.removeEventListener("intern-tracker:projects-changed",reload);
  },[loadProjects]);

  async function saveProject(event:FormEvent){
    event.preventDefault(); setSaving(true); setError("");
    try{
      const payload={...form,techStack:form.techStack.split(",").map(x=>x.trim()).filter(Boolean)};
      const response=await fetch(editing&&selected? `${api}/projects/${selected._id}`:`${api}/projects`,{
        method:editing?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok) throw Error(data.error??"Could not save project.");
      setSelected(data.project); setEditing(true); setForm({...data.project,techStack:data.project.techStack.join(", ")});
      await loadProjects(); window.dispatchEvent(new Event("intern-tracker:projects-changed"));
    }catch(e){setError(e instanceof Error?e.message:"Could not save project.");}
    finally{setSaving(false);}
  }
  async function deleteProject(){
    if(!selected||!window.confirm("Delete this project?"))return;
    const response=await fetch(`${api}/projects/${selected._id}`,{method:"DELETE"});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){setError(data.error??"Could not delete project.");return;}
    setSelected(null);setMilestones([]);setEditing(false);setForm(blank());await loadProjects();window.dispatchEvent(new Event("intern-tracker:projects-changed"));window.dispatchEvent(new Event("intern-tracker:events-changed"));
  }
  function editMilestone(item:Milestone){
    setEditMile(item._id);setMileTitle(item.title);setMileDate(new Date(item.startAt).toISOString().slice(0,10));setMileStatus(item.milestoneStatus??"planned");setEvidence((item.evidenceLinks??[]).join("\n"));
  }
  async function saveMilestone(event:FormEvent){
    event.preventDefault();if(!selected)return;setError("");
    try{
      const payload={type:"project_milestone",projectId:selected._id,title:mileTitle,startAt:new Date(`${mileDate}T00:00:00`).toISOString(),isAllDay:true,status:mileStatus==="completed"?"completed":"upcoming",milestoneStatus:mileStatus,evidenceLinks:evidence.split("\n").map(x=>x.trim()).filter(Boolean)};
      const response=await fetch(editMile?`${api}/events/${editMile}`:`${api}/events`,{method:editMile?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(data.error??"Could not save milestone.");
      setEditMile(null);setMileTitle("");setEvidence("");await loadSelected(selected._id);window.dispatchEvent(new Event("intern-tracker:events-changed"));
    }catch(e){setError(e instanceof Error?e.message:"Could not save milestone.");}
  }
  async function deleteMilestone(id:string){
    if(!window.confirm("Delete this milestone?"))return;
    const response=await fetch(`${api}/events/${id}`,{method:"DELETE"});
    if(!response.ok){setError("Could not delete milestone.");return;}
    if(selected)await loadSelected(selected._id);window.dispatchEvent(new Event("intern-tracker:events-changed"));
  }

  return <section className={styles.projectsSection} id="projects">
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>Work with a longer arc</p><h2>Projects</h2></div><span className={styles.sectionIndex}>07 / BUILD</span></div>
    {error&&<p className={styles.formError} role="alert">{error}</p>}
    <div className={styles.projectsLayout}>
      <aside className={styles.projectPicker}><button className={styles.projectNew} onClick={()=>{setSelected(null);setEditing(false);setForm(blank());setMilestones([]);}}>＋ New project</button>
        {projects.map(p=><button className={selected?._id===p._id?styles.projectSelected:""} key={p._id} onClick={()=>{setSelected(p);setEditing(true);setForm({...p,techStack:p.techStack.join(", ")});void loadSelected(p._id);}}>{p.name}<small>{p.status}</small></button>)}
      </aside>
      <div className={styles.projectWorkspace}>
        {(!selected||editing)&&<form className={styles.projectForm} onSubmit={saveProject}>
          <h3>{selected?"Project details":"Start a project"}</h3>
          <label>Name<input required maxLength={120} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
          <label>Description<textarea rows={2} maxLength={5000} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
          <label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value as ProjectForm["status"]})}><option value="active">Active</option><option value="paused">Paused</option><option value="completed">Completed</option></select></label>
          <label>Tech stack <small>comma separated</small><input value={form.techStack} onChange={e=>setForm({...form,techStack:e.target.value})} placeholder="TypeScript, MongoDB"/></label>
          <label>Repository URL<input type="url" value={form.repositoryUrl} onChange={e=>setForm({...form,repositoryUrl:e.target.value})}/></label>
          <label>Demo URL<input type="url" value={form.demoUrl} onChange={e=>setForm({...form,demoUrl:e.target.value})}/></label>
          <div className={styles.eventActions}><button className={styles.saveButton} disabled={saving}>{saving?"Saving…":selected?"Save project":"Create project"}</button>{selected&&<button type="button" onClick={deleteProject}>Delete project</button>}</div>
        </form>}
        {selected&&<div className={styles.milestonesPanel}>
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{selected.status} project</p><h2>{selected.name} milestones</h2></div></div>
          {milestones.map(m=><article className={styles.projectMilestone} key={m._id}><div><strong>{m.title}</strong><span>{new Date(m.startAt).toLocaleDateString()} · {(m.milestoneStatus??"planned").replace("_"," ")}</span>{m.evidenceLinks?.map(link=><a key={link} href={link} target="_blank" rel="noreferrer">{link}</a>)}</div><button onClick={()=>editMilestone(m)}>Edit</button><button onClick={()=>void deleteMilestone(m._id)}>Delete</button></article>)}
          <form className={styles.projectForm} onSubmit={saveMilestone}>
            <h3>{editMile?"Edit milestone":"Add project milestone"}</h3>
            <label>Milestone<input required value={mileTitle} onChange={e=>setMileTitle(e.target.value)}/></label>
            <label>Date<input type="date" required value={mileDate} onChange={e=>setMileDate(e.target.value)}/></label>
            <label>Status<select value={mileStatus} onChange={e=>setMileStatus(e.target.value as Milestone["milestoneStatus"])}><option value="planned">Planned</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></label>
            <label>Evidence links <small>one URL per line</small><textarea rows={3} value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="https://…"/></label>
            <div className={styles.eventActions}><button className={styles.saveButton}>{editMile?"Save milestone":"Add milestone"}</button>{editMile&&<button type="button" onClick={()=>{setEditMile(null);setMileTitle("");setEvidence("");}}>Cancel</button>}</div>
          </form>
          <div className={styles.projectSessions}><h3>Linked development sessions</h3>{sessions.length?sessions.map(s=><article key={s._id}><a href={s.link} target="_blank" rel="noreferrer">{s.title}</a><span>{new Date(s.occurredAt).toLocaleDateString()} · {s.durationMinutes} min</span></article>):<p className={styles.formNotice}>DEV sessions linked to this project will appear here.</p>}</div>
        </div>}
        {!selected&&!editing&&projects.length===0&&<p className={styles.formNotice}>Create a project to collect its milestones and evidence here.</p>}
      </div>
    </div>
  </section>;
}
