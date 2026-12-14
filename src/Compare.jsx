import React from "react";
import {X} from "lucide-react";
import Dialog from "./Dialog";
import {previewPhoto} from "./photos";
import {productPath} from "./paths";

export default function Compare({products, ids, setIds, onClose}) {
  const selected = ids.map(id=>products.find(p=>p.id===id)).filter(Boolean);
  const available = products.filter(p=>!ids.includes(p.id));
  const specs = [...new Set(selected.flatMap(p=>p.specs.map(s=>s.label)))];
  return <Dialog label="Compare products" className="compare-dialog" onClose={onClose}>
    <div className="compare-head"><h2>Compare products</h2>
      <button aria-label="Close comparison" onClick={onClose}><X/></button>
    </div>
    {available.length>0 && <label className="compare-add">Add a product
      <select value="" onChange={e=>setIds([...ids,e.target.value])}>
        <option disabled value="">Choose a product</option>
        {available.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </label>}
    {selected.length>0 && <div className="comparison-scroll" tabIndex={0} aria-label="Product specifications comparison">
      <table><caption className="visually-hidden">Side-by-side product comparison</caption>
        <thead><tr><th scope="col">Product</th>{selected.map(p=><th key={p.id} scope="col">
          <img src={previewPhoto(p.views[0].src)} alt=""/><a href={productPath(p)}>{p.name}</a>
          <button onClick={()=>setIds(ids.filter(id=>id!==p.id))} aria-label={"Remove "+p.name}>Remove</button>
        </th>)}</tr></thead>
        <tbody>{[["Price",p=>p.price+" "+p.unit],["Minimum order",p=>p.minOrder],
          ...specs.map(label=>[label,p=>p.specs.find(s=>s.label===label)?.value || "—"])
        ].map(([label,value])=><tr key={label}><th scope="row">{label}</th>
          {selected.map(p=><td key={p.id}>{value(p)}</td>)}</tr>)}</tbody>
      </table>
    </div>}
  </Dialog>;
}
