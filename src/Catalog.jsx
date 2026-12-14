import React, {useEffect, useState} from "react";
import {ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight,
  Factory, Ruler, MessageCircle, Grid2X2, LayoutGrid, List, MoveRight, SearchX, SlidersHorizontal, Columns3, X} from "lucide-react";
import {ChatIcon} from "./Shell";
import {productPath} from "./paths";
import {minimum, whatsapp} from "./enquiry";
import {familyOf, filterProducts, materialOf} from "./catalogTools";
import Ratings, {reviewStats, Stars} from "./Ratings";
import {previewPhoto} from "./photos";
import RecentlyViewed from "./RecentlyViewed";

export function ProductCard({product:p, requestQuote, onAdd, cart, openList, openCompare}) {
  const [index,setIndex] = useState(0);
  const saved = cart.some(i=>i.product.id===p.id);
  const {average,total}=reviewStats(p);
  const material=materialOf(p);
  const url = productPath(p);
  return <article className="item-card">
    <div className="item-visual">
      <a href={url} aria-label={"View "+p.name}>
        <img src={previewPhoto(p.views[index].src)} loading="lazy" alt={p.name}/>
      </a>
      <button className="save-item" aria-label={saved?"View quote list":"Add "+p.name+" to quote list"}
        title={saved?"View quote list":"Add to quote list"} aria-pressed={saved}
        onClick={()=>saved?openList():onAdd(p,minimum(p))}>
        {saved?<Check size={18}/>:<Bookmark size={18}/>}
      </button>
      {p.views.length>1 && <>
        {[-1,1].map(dir=><button key={dir} className={dir===1?"next-photo":"prev-photo"}
          onClick={()=>setIndex((index+dir+p.views.length)%p.views.length)}
          aria-label={dir===1?"Next photo":"Previous photo"}>
          {dir===1?<ChevronRight size={18}/>:<ChevronLeft size={18}/>}
        </button>)}
        <div className="dot-row">{p.views.map((view,i)=><button key={i}
          aria-label={"Show "+view.label} aria-pressed={index===i} onClick={()=>setIndex(i)}/>)}</div>
      </>}
    </div>
    <div className="item-copy">
      <div className="item-group">{familyOf(p)}

      </div>
      <h3><a href={url}>{p.name}</a></h3>
      {total>0 && <a className="card-rating" href={url+"#ratings"}><Stars score={Math.round(average)}/>{average.toFixed(1)} ({total})</a>}
      <div className="cost"><strong>{p.price}</strong> <span>{p.unit}</span></div>
      <p>Min. order <b>{p.minOrder}</b></p>
      {material && <p className="card-material">Material <b>{material}</b></p>}
      <div className="item-buttons">
        <button className="btn gold" onClick={()=>requestQuote(p)}>Get best price</button>
        <a className="btn chat-light" aria-label={"Enquire on WhatsApp about "+p.name} title="WhatsApp"
          href={whatsapp(p.name+" × "+minimum(p))} target="_blank" rel="noreferrer"><ChatIcon size={21}/></a>
      </div>
      <div className="card-links"><a className="details-link" href={url}>View details <ArrowRight size={15}/></a>
        <button onClick={()=>openCompare(p)} aria-label={"Compare "+p.name}><Columns3 size={15}/>Compare</button></div>
    </div>
  </article>;
}

export default function ProductsPage(props) {
  const {products,query,setQuery,sort,setSort,activeCategory,setActiveCategory,family,setFamily,requestQuote} = props;
  const {list,setList} = props;
  const [filtersOpen,setFiltersOpen]=useState(false);
  const groups = new Map();
  for (const p of products) {
    const type = familyOf(p);
    if (!groups.has(type)) groups.set(type, p);
  }
  const results = filterProducts(products,props);
  const filtered = query.trim() || family || activeCategory!=="All";
  function choose(type) {
    setActiveCategory("All");
    setFamily(type);
  }
  function reset() {
    choose("");
    setQuery("");
  }
  useEffect(()=>{
    if (query.trim() && window.scrollY > 250) window.scrollTo(0,0);
  },[query]);

  return <>
    {filtered && <h1 className="visually-hidden">Polyurethane components</h1>}
    {!filtered && <section className="store-banner">
      <img src={previewPhoto("/hero.jpg")} alt="Polyurethane components on the workshop bench"/>
      <div className="wrap">
        <h1>Industrial polyurethane<br/><span>components &amp; wear parts</span></h1>
        <p>Wear parts for mining, construction and material handling.</p>
        <button className="btn gold" onClick={()=>requestQuote()}>Get a custom quote <ArrowUpRight size={17}/></button>
      </div>
    </section>}

    <div id="browse" className="wrap browse">
      <h2 className="browse-title">Shop by category</h2>
      <div className="types" role="group" aria-label="Filter products">
        <button aria-pressed={!family && activeCategory==="All"} onClick={()=>choose("")}><LayoutGrid size={21}/>All products</button>
        {[...groups].map(([type, sample])=>{
          return <button key={type} aria-pressed={family===type} onClick={()=>choose(type)}>
            <img alt="" src={previewPhoto(sample.views[0].src)}/>{type}
          </button>;
        })}
      </div>
      <div className="toolbar">
        <div role="status">
          <h2>{query.trim()?"Search results":family || (activeCategory==="All"?"Our products":activeCategory)}</h2>
          <span>{results.length}</span>
        </div>
        <div className="tools">
          <label><SlidersHorizontal size={15}/><select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}>
            <option value="featured">Featured</option><option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option><option value="name">Name: A to Z</option>
          </select><ChevronDown size={16}/></label>
          {props.compareIds.length>0 && <button className="filter-trigger" onClick={()=>props.openCompare()}><Columns3 size={16}/>Compare ({props.compareIds.length})</button>}
          <button className="filter-trigger" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={()=>setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={16}/>Filter</button>
          <div className="view-toggle">
            <button aria-pressed={!list} aria-label="Grid view" onClick={()=>setList(false)}><Grid2X2 size={18}/></button>
            <button aria-pressed={list} aria-label="List view" onClick={()=>setList(true)}><List size={19}/></button>
          </div>
        </div>
      </div>
      {filtersOpen && <div id="catalog-filters" className="catalog-filters">
        <label>Product type<select value={family} onChange={e=>setFamily(e.target.value)}>
          <option value="">All types</option>{[...groups.keys()].map(type=><option key={type}>{type}</option>)}
        </select></label>
        <label>Industry category<select value={activeCategory} onChange={e=>setActiveCategory(e.target.value)}>
          <option>All</option>{[...new Set(products.map(p=>p.categoryGroup))].map(c=><option key={c}>{c}</option>)}
        </select></label>
        <button onClick={reset}>Reset filters</button>
      </div>}
      {filtered && <div className="filter-note">
        {query.trim() && <span>“{query.trim()}”</span>}
        {activeCategory!=="All" && query.trim() && <span>{activeCategory}</span>}
        {family && query.trim() && <span>{family}</span>}
        <button onClick={reset}><X size={14}/>Clear filters</button>
      </div>}
      <div className={"items"+(list?" as-list":"")}>
        {results.map(p=><ProductCard key={p.id} product={p} {...props}/>)}
      </div>
      {!results.length && <div className="empty">
        <SearchX size={34}/><h2>No matches found</h2>
        <p>Try another keyword or ask us about a custom part.</p>
        <button className="btn gold" onClick={()=>requestQuote()}>Request a custom part</button>
      </div>}
      <RecentlyViewed {...props}/>
      <h2 className="benefits-title">Why choose Lakshmi PU Components?</h2>
      <section className="benefits" aria-label="Working with Lakshmi PU Components">
        <div><Factory/><div><h3>Direct supply</h3><p>Enquire directly with our Hyderabad manufacturing team.</p></div></div>
        <div><Ruler/><div><h3>Custom moulding</h3><p>Request parts to match your dimensions or sample.</p></div></div>
        <div><MessageCircle/><div><h3>One quote for multiple parts</h3><p>Save products to your quote list and send one enquiry.</p></div></div>
      </section>
    </div>
    <Ratings products={products}/>
    <div className="wrap"><section className="special">
        <div><h2>Need a part made to size?</h2>
          <p>Share your equipment model, dimensions and quantity for a custom quote.</p></div>
        <button className="btn gold" onClick={()=>requestQuote()}>Request a quote <MoveRight size={18}/></button>
      </section>
    </div>
  </>;
}
