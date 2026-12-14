import React, {useRef, useState} from "react";
import {ArrowUp, ArrowUpRight, ClipboardList, Download, LayoutGrid, Mail, MapPin, Menu, Phone, Search, X} from "lucide-react";
import {previewPhoto} from "./photos";
import {whatsapp} from "./enquiry";
import {productPath} from "./paths";

export function ChatIcon({size=19}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M4 17a9.8 9.8 0 1 1 3.5 3L2 21.5z"/>
    <path fill="currentColor" d="M8 6.8c.3-.2 1.1-.2 1.3.2l1.1 2.6c.2.5-.9 1.3-.9 1.7.7 1.4 1.8 2.5 3.5 3.2.5.2 1.1-1.6 1.7-1.4l2.5 1.2c.7.4.1 1.8-.5 2.3-1.3 1-3 .6-4.9-.4C9 14.7 5 10 7.1 7.6z"/>
  </svg>;
}

function SearchBox({query, onSearch, isCatalog, products}) {
  const input = useRef(null);
  const [show, setShow] = useState(false);
  const matches = !isCatalog && show && query.trim() ? products.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0,5) : [];
  function clear() {
    onSearch("");
    input.current.focus();
  }
  function submit(e) {
    e.preventDefault();
    if (!isCatalog) location.assign("/?q=" + encodeURIComponent(query.trim()));
    else {
      input.current.blur();
      document.getElementById("browse")?.scrollIntoView();
    }
  }
  return <form className="finder" role="search" onSubmit={submit}
    onBlur={e => {if (!e.currentTarget.contains(e.relatedTarget)) setShow(false);}}>
    <input type="search" name="q" autoComplete="off" placeholder="Search products or specifications" aria-label="Search products"
      ref={input} value={query} onChange={e => onSearch(e.target.value)} onFocus={()=>setShow(true)}
      onKeyDown={e => {if(e.key === "Escape") clear();}}/>
    {query && <button type="button" onClick={clear} aria-label="Clear search"><X size={17}/></button>}
    <button className="find-submit" aria-label="Search"><Search size={20}/></button>
    {matches.length > 0 && <div className="suggestions">
      {matches.map(p=><a key={p.id} href={productPath(p)}><img src={previewPhoto(p.views[0].src)} alt=""/>{p.name}</a>)}
    </div>}
  </form>;
}

export function Header({products, query, onSearch, isCatalog, page, count, openList, hasRatings}) {
  const [menu,setMenu] = useState(false);
  const navigation = <nav aria-label="Main navigation" onClick={()=>setMenu(false)}>
    <a href="/" aria-current={isCatalog?"page":undefined}>Products</a>
    <a href="/home/" aria-current={page==="home"?"page":undefined}>Home</a>
    <a href="/home/#about">About us</a>
    <a href={hasRatings?"#ratings":"/#ratings"}>Ratings</a>
    <a href="/home/#contact">Contact</a>
  </nav>;
  return <>
    <div className="utility">
      <div className="wrap">
        <span><MapPin/> Hyderabad, India</span>
        <a href="mailto:info@lakshmipupads.com"><Mail/>info@lakshmipupads.com</a>
        <a href="tel:+916301773432"><Phone/>+91 63017 73432</a>
      </div>
    </div>
    <header className="mast" onKeyDown={e=>{if(e.key==="Escape")setMenu(false)}}>
      <div className="wrap">
        <a href="/" className="brand"><img src={previewPhoto("/logo.png")} alt="Lakshmi PU Components"/></a>
        <SearchBox {...{query,onSearch,isCatalog,products}}/>
        <button className="btn list-trigger" onClick={openList}>
          <ClipboardList size={19}/>Quote list <b>{count}</b>
        </button>
        <a className="btn chat" href={whatsapp("polyurethane components.")} target="_blank" rel="noreferrer"><ChatIcon/> WhatsApp</a>
        <button className="menu-trigger" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      </div>
      <div className="desktop-nav"><div className="nav-inner">{navigation}<a href="/catalog.pdf" download><Download size={16}/> Catalog PDF</a></div></div>
      {menu && <div className="menu-panel">{navigation}<a href="/catalog.pdf" download>Download catalog PDF</a></div>}
    </header>
  </>;
}

export function Footer({categories, openList, count, product, quantity}) {
  return <>
    <footer className="store-foot">
      <div className="wrap">
        <div className="foot-content">
          <div><strong>Lakshmi <span>PU Components</span></strong>
            <p>Cast polyurethane components for mining, construction and material handling.</p>
            <a href="/home/#about">About our company <ArrowUpRight size={16}/></a>
          </div>
          <div><h3>Products</h3>
            {categories.map(category=><a key={category} href={"/?category="+encodeURIComponent(category)}>{category}</a>)}
            <a href="/">All products</a>
            <a href="/catalog.pdf" download><Download/>Download catalog PDF</a>
          </div>
          <div><h3>Contact</h3>
            <a href="tel:+916301773432"><Phone/>+91 63017 73432</a>
            <a href="mailto:info@lakshmipupads.com"><Mail/>info@lakshmipupads.com</a>
            <span><MapPin/>Hyderabad, Telangana, India</span>
            <span>Mon – Sat, 9 am – 7 pm IST</span>
          </div>
        </div>
        <div className="foot-end">© 2026 Sri Laxmi Ganapathi Enterprises
          <a href="#top">Back to top <ArrowUp/></a>
        </div>
      </div>
    </footer>
    <a className="floating-chat" aria-label="Enquire on WhatsApp" href={whatsapp(product ? product.name+" × "+quantity : "polyurethane components.")} target="_blank" rel="noreferrer"><ChatIcon size={24}/></a>
    <nav className="mobile-actions" aria-label="Quick actions">
      <a href="/"><LayoutGrid/>Products</a>
      <button onClick={openList}><ClipboardList/>Quote list ({count})</button>
      <a href="tel:+916301773432"><Phone/>Call</a>
      <a href={whatsapp(product ? product.name+" × "+quantity : "polyurethane components.")} target="_blank" rel="noreferrer"><ChatIcon size={21}/>WhatsApp</a>
    </nav>
  </>;
}
