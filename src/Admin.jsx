import React,{useState} from "react";
import "./admin.css";

const empty = {name:"",id:"",cat:"",categoryGroup:"",minOrder:"1 Piece",unit:"/Piece",price:"₹ ",description:"",views:[],specs:[],features:[]};
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90);

async function photo(file) {
  if(!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>5000000)
    throw Error("Choose a JPEG, PNG or WebP photo under 5 MB.");
  const img=await createImageBitmap(file);
  const canvas=document.createElement("canvas");
  const scale=Math.min(1,1440/Math.max(img.width,img.height));
  canvas.width=img.width*scale;
  canvas.height=img.height*scale;
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
  img.close();
  return {label:file.name.split(".")[0] || "Photo",src:canvas.toDataURL("image/webp",0.85)};
}

export default function Admin(){
  const [key,setKey]=useState("");
  const [data,setData]=useState(null);
  const [editing,edit]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const rows=data ? [...data.drafts,...data.published.filter(p=>!data.drafts.some(d=>d.id===p.id))] : [];
  async function request(action,product){
    setBusy(true);setError("");setNotice("");
    try{
      const res=await fetch("/__owner",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
        body:JSON.stringify({action,product,revision:data?.revision})});
      const result=await res.json();
      if(!res.ok) throw Error(result.error);
      setData(result); edit(null);
      setNotice(({publish:"Published locally. Refresh the catalog to see your changes.",draft:"Draft saved.",delete:"Product removed locally.",discard:"Draft discarded."})[action]);
    }catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  function save(e){
    e.preventDefault();
    const values=Object.fromEntries(new FormData(e.currentTarget));
    if(!editing.id && rows.some(p=>p.id===values.id)) return setError("That URL is in use. Choose another slug.");
    const specs=values.specs.split("\n").filter(s=>s.trim()).map(line=>{
      const [label,...rest]=line.split(":");
      return {label:label.trim(),value:rest.join(":").trim()};
    });
    if(specs.some(s=>!s.label || !s.value)) return setError("Use one specification per line, e.g. Material: PU.");
    const features=values.features.split("\n").map(s=>s.trim()).filter(Boolean);
    request(e.nativeEvent.submitter?.value || "draft",{...values,views:editing.views,specs,features});
  }
  async function upload(files){
    setBusy(true);setError("");
    try{const views=await Promise.all([...files].map(photo)); edit({...editing,views:[...editing.views,...views]})}
    catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  return <main className="owner">
    <div className="owner-top"><strong>Lakshmi PU Components · Local preview</strong>
      <a href="/" target="_blank" rel="noreferrer">View catalog ↗</a>
      {data && <button onClick={()=>location.reload()}>Sign out</button>}</div>
    {!data ? <form className="login" onSubmit={e=>{e.preventDefault();request("read")}}>
      <h1>Owner sign in</h1><p>Use the access key shown in your local development terminal.</p>
      <input required type="password" aria-label="Access key" placeholder="Access key" value={key} onChange={e=>setKey(e.target.value.trim())}/>
      <button className="accent" disabled={busy}>Sign in</button></form>
    : editing ? <form onSubmit={save}>
      <h1>{editing.id?"Edit product":"New product"}</h1>
      <div className="owner-grid">
        {Object.entries({name:"Product name",id:"URL slug",categoryGroup:"Catalog group",cat:"Category",price:"Display price (₹)",unit:"Price unit",minOrder:"Minimum order"}).map(([k,label])=>
          <label key={k}>{label}<input name={k} defaultValue={editing[k]} required maxLength={k==="id"?90:140}
            list={k==="categoryGroup"?"groups":undefined}
            readOnly={k==="id" && !!editing.id} pattern={k==="id"?"[a-z0-9]+(-[a-z0-9]+)*":undefined}
            onChange={e=>{if(k==="name"&&!editing.id)e.target.form.elements.namedItem("id").value=slug(e.target.value)}}/></label>)}
        <datalist id="groups">{[...new Set(rows.map(p=>p.categoryGroup))].map(g=><option key={g}>{g}</option>)}</datalist>
      </div>
      <label>Description<textarea name="description" required rows="4" defaultValue={editing.description}/></label>
      <label>Specifications · one per line<textarea name="specs" placeholder="Material: Polyurethane" rows="4" defaultValue={editing.specs.map(s=>s.label+": "+s.value).join("\n")}/></label>
      <label>Features · one per line<textarea name="features" defaultValue={editing.features.join("\n")}/></label>
      <label>Product photos · first photo appears in the catalog<input type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>upload(e.target.files)}/></label>
      <div className="owner-photos">{editing.views.map((v,i)=><div key={i}><img src={v.src} alt={v.label}/><button type="button" onClick={()=>edit({...editing,views:editing.views.filter((_,j)=>i!==j)})}>Remove</button></div>)}</div>
      <div className="owner-actions">
        <button type="button" disabled={busy} onClick={()=>{edit(null);setError("")}}>Cancel</button>
        <button disabled={busy} value="draft">Save draft</button>
        <button className="accent" disabled={busy} value="publish">Publish locally</button>
      </div>
    </form> : <>
      <div className="owner-top"><h1>Products</h1><button className="accent" onClick={()=>{edit(empty);setNotice("")}}>+ Add product</button></div>
      <p>{data.published.length} published · {data.drafts.length} drafts</p>
      <p role="status">{notice}</p>
      {rows.map(p=><div className="owner-row" key={p.id}>
        <img src={p.views[0].src} alt=""/><div><strong>{p.name}</strong><p>{p.price} {p.unit} · {data.drafts.includes(p)?"Draft":"Published"}</p></div>
        <button disabled={busy} onClick={()=>{edit(p);setNotice("")}}>Edit</button>
        {data.drafts.includes(p) && <button disabled={busy} onClick={()=>confirm("Discard draft?") && request("discard",{id:p.id})}>Discard draft</button>}
        <button disabled={busy} className="danger" onClick={()=>confirm("Delete "+p.name+" and any draft from the local catalog?") && request("delete",{id:p.id})}>Delete</button>
      </div>)}
    </>}
    {error && <p role="alert" className="danger">{error}</p>}
  </main>
}
