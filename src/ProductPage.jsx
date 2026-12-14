import React, {useRef, useState, useEffect} from "react";
import {Columns3, Bookmark, Check, ChevronLeft, ChevronRight, Maximize2, Minus, Phone, Plus, Share2, X} from "lucide-react";
import {previewPhoto} from "./photos";
import {ChatIcon} from "./Shell";
import {ProductCard} from "./Catalog";
import {minimum, whatsapp} from "./enquiry";
import {familyOf, applicationOf} from "./catalogTools";
import Dialog from "./Dialog";
import Ratings, {Stars,reviewStats} from "./Ratings";
import RecentlyViewed from "./RecentlyViewed";

function Gallery({product}) {
  const [index,setIndex]=useState(0);
  const [zoom,setZoom]=useState(false);
  const [magnified,setMagnified]=useState(false);
  const start=useRef(null);
  const {views,name}=product;
  const image=views[index];
  function cycle(direction) {
    setIndex(i=>(i+direction+views.length)%views.length);
  }
  function key(e) {
    if (e.key==="ArrowLeft") cycle(-1);
    if (e.key==="ArrowRight") cycle(1);
  }
  const controls = views.length>1 && <>
    <button className="previous" aria-label="Previous photo" onClick={()=>cycle(-1)}><ChevronLeft/></button>
    <button className="next" aria-label="Next photo" onClick={()=>cycle(1)}><ChevronRight/></button>
  </>;
  return <div className="gallery" onKeyDown={key}>
    <div className="photo-stage"
      onTouchStart={e=>{start.current=e.touches[0].clientX}}
      onTouchEnd={e=>{
        if(start.current==null) return;
        const delta=e.changedTouches[0].clientX-start.current;
        if(Math.abs(delta)>45) cycle(delta>0?-1:1);
        start.current=null;
      }}>
      <button className="enlarge" onClick={()=>{setMagnified(false);setZoom(true)}} aria-label="Enlarge product photo">
        <img src={image.src} alt={name+" · "+image.label}/><Maximize2 size={19}/>
      </button>
      {controls}
    </div>
    {views.length>1 && <div className="thumbs">{views.map((v,i)=>
      <button key={i} aria-label={"Show "+v.label} aria-pressed={i===index} onClick={()=>setIndex(i)}>
        <img src={previewPhoto(v.src)} alt={v.label}/>
      </button>)}</div>}
    {zoom && <Dialog label={name} className="lightbox" onClose={()=>setZoom(false)}>
      <button className="modal-close" onClick={()=>setZoom(false)} aria-label="Close photo"><X/></button>
      <div className="zoom-frame"><button className={magnified?"magnified":""} aria-pressed={magnified}
        aria-label={magnified?"Reduce magnification":"Magnify photo"} onClick={()=>setMagnified(!magnified)}>
        <img src={image.src} alt={name+" · "+image.label}/></button></div>{controls}
      <div>{image.label} · {index+1} / {views.length}</div>
    </Dialog>}
  </div>;
}

const panels = [
  ["specifications","Specifications"], ["description","Description"],
  ["applications","Applications"], ["ratings","Reviews"]
];
function ProductInformation({product}) {
  const [active,setActive]=useState("specifications");
  const application=applicationOf(product);
  useEffect(()=>{
    function followHash() {
      const id=location.hash.slice(1);
      if (panels.some(([key])=>key===id)) {
        setActive(id);
        requestAnimationFrame(()=>document.getElementById("product-information")?.scrollIntoView());
      }
    }
    followHash();
    window.addEventListener("hashchange",followHash);
    return ()=>window.removeEventListener("hashchange",followHash);
  },[]);
  function select(id) {
    setActive(id);
    history.replaceState(history.state,"","#"+id);
  }
  function navigate(event,index) {
    const keys={ArrowRight:(index+1)%panels.length,ArrowLeft:(index+panels.length-1)%panels.length,Home:0,End:panels.length-1};
    if (!(event.key in keys)) return;
    event.preventDefault();
    const id=panels[keys[event.key]][0];
    select(id);
    document.getElementById("tab-"+id).focus();
  }
  const sections=[
    product.specs.length ? <dl>{product.specs.map((s,i)=><div key={i}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl> : <p>Contact us for specifications.</p>,
    <><p>{product.description}</p><ul>{product.features.map((f,i)=><li key={i}><Check size={17}/>{f}</li>)}</ul></>,
    <p>{application || "Contact us to confirm suitability for your equipment."}</p>,
    <Ratings product={product}/>
  ];
  return <section id="product-information" className="product-info">
    <div role="tablist" aria-label="Product information" className="detail-tabs">
      {panels.map(([id,label],i)=><button key={id} role="tab" aria-selected={active===id} aria-controls={"panel-"+id} id={"tab-"+id}
        tabIndex={active===id?0:-1} onKeyDown={e=>navigate(e,i)} onClick={()=>select(id)}>{label}</button>)}
    </div>
    {panels.map(([id],i)=><div role="tabpanel" key={id} id={"panel-"+id} tabIndex={0} aria-labelledby={"tab-"+id} hidden={active!==id}>
      {sections[i]}
    </div>)}
  </section>;
}

export default function ProductPage({product, quantity, setQuantity, qty, ...commerce}) {
  const {products, onAdd, requestQuote}=commerce;
  const min=minimum(product);
  const {average,total}=reviewStats(product);
  const [shareStatus,setShareStatus]=useState("");

  const related=products.filter(p=>p.id!==product.id)
    .sort((a,b)=>Number(b.categoryGroup===product.categoryGroup)-Number(a.categoryGroup===product.categoryGroup))
    .slice(0,4);
  async function share() {
    try {
      if (navigator.share) await navigator.share({title:product.name,url:location.href});
      else {
        await navigator.clipboard.writeText(location.href);
        setShareStatus("Link copied");
      }
    } catch (error) {
      if(error.name!=="AbortError") setShareStatus("Copy the page address to share");
    }
  }
  return <div className="wrap product-view">
    <div className="product-nav">
      <nav aria-label="Breadcrumb"><a href="/home/">Home</a><ChevronRight size={14}/><a href="/">Products</a>
        <ChevronRight size={14}/><span aria-current="page">{product.name}</span></nav>
      <button onClick={share}><Share2 size={16}/>{shareStatus || "Share"}</button>
    </div>
    <article className="product-sheet">
      <Gallery product={product}/>
      <div className="configure">
        <a className="item-group" href={"/?type="+encodeURIComponent(familyOf(product))}>{familyOf(product)} <ChevronRight size={15}/></a>
        <h1>{product.name}</h1>
        <a className="product-rating" href="#ratings"><Stars score={Math.round(average)}/>
          {total ? average.toFixed(1)+" / 5 · "+total+(total===1?" review":" reviews") : "No reviews yet"}</a>
        <div className="cost"><strong>{product.price}</strong> {product.unit}</div>
        <p>Minimum order <b>{product.minOrder}</b></p>
        <div className="stepper-row">
          <label htmlFor="order-quantity">Quantity</label>
          <div>
            <button disabled={qty===min} onClick={()=>setQuantity(qty-1)} aria-label="Decrease quantity"><Minus size={16}/></button>
            <input id="order-quantity" type="number" min={min} step="1" inputMode="numeric" value={quantity}
              onChange={e=>setQuantity(e.target.value)} onBlur={()=>setQuantity(qty)}/>
            <button onClick={()=>setQuantity(qty+1)} aria-label="Increase quantity"><Plus size={16}/></button>
          </div>
        </div>
        <div className="detail-buy">
          <button className="btn gold" onClick={()=>requestQuote({...product,quantity:qty})}>Get best price</button>
          <a className="btn chat" href={whatsapp(product.name+" × "+qty)} target="_blank" rel="noreferrer"><ChatIcon/>WhatsApp</a>
        </div>
        <button className="btn add-quote" onClick={()=>onAdd(product,qty)}><Bookmark size={17}/>Add {qty} to quote list</button>
        <div className="supplier-line"><Phone size={16}/> <a href="tel:+916301773432">+91 63017 73432</a> <button onClick={()=>commerce.openCompare(product)}><Columns3 size={16}/>Compare product</button></div>
      </div>
    </article>
    <ProductInformation product={product}/>
    {!!related.length && <section className="recommendations">
      <h2>Related products</h2>
      <div className="items">{related.map(p=><ProductCard key={p.id} product={p} {...commerce}/>)}</div>
    </section>}
    <RecentlyViewed {...commerce} current={product.id}/>
  </div>;
}
