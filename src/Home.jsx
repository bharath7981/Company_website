import {previewPhoto} from "./photos";
import Ratings from "./Ratings";
import React from "react";
import { ArrowRight, ArrowUpRight, MessageCircle, Phone, Mail, Layers, Settings2, Factory } from "lucide-react";
import { EnquiryForm } from "./Enquiries";
import { whatsapp } from "./enquiry";
import { productPath } from "./paths";

const featured = ["pu-buffer-pads", "screen-panels", "pu-coated-rollers", "pu-hydrocyclone"];

export default function Home({ products, onQuote }) {
  const byId = new Map(products.map(product => [product.id, product]));
  const selection = [...new Set([...featured.map(id => byId.get(id)), ...products])]
    .filter(Boolean).slice(0, 4);

  return <div className="landing">
    <section id="home" className="intro-pu">
      <img className="workbench" src={previewPhoto("/hero.jpg")} alt="Cast polyurethane pads, sheets and a roller on a workshop bench" />
      <div className="intro-copy">
        <div className="pu-label">Manufacturer in Hyderabad, India</div>
        <h1>Polyurethane<br/><span>wear parts</span></h1>
        <p>Cast PU pads, screens and rollers for mining, construction and material handling equipment.</p>
        <div className="intro-actions">
          <a href="/">Explore products <ArrowRight size={19}/></a>
          <button type="button" onClick={onQuote}>Request a quote</button>
        </div>
      </div>
    </section>

    {selection.length > 0 && <section className="range-pu">
      <div className="range-heading">
        <h2>Our product range</h2>
        <a href="/">View all products <ArrowRight size={18}/></a>
      </div>
      <div className="range-grid">
        {selection.map(product => <a key={product.id} href={productPath(product)}>
          <div><img src={previewPhoto(product.views[0].src)} alt="" loading="lazy"/></div>
          <h3>{product.name}<ArrowUpRight size={20}/></h3>
          <span>{product.price} {product.unit}</span>
        </a>)}
      </div>
    </section>}

    <section className="about-pu" id="about">
      <img src="/rock-breaker.png" alt="A selection of moulded polyurethane buffer pads" loading="lazy"/>
      <div>
        <div className="pu-label">About Lakshmi PU Components</div>
        <h2>Parts for your equipment</h2>
        <p>We manufacture cast polyurethane components in Hyderabad for quarries, sand plants and construction sites. We also make custom parts to match your drawing or sample.</p>
        <ul>
          <li><Layers/>Screen panels for sizing and dewatering</li>
          <li><Settings2/>Buffer pads for hydraulic rock breakers</li>
          <li><Factory/>Rollers and scrapers for conveyor systems</li>
        </ul>
        <a href="#contact">Discuss a custom part <ArrowRight size={18}/></a>
      </div>
    </section>

    <Ratings products={products}/>
    <section className="contact-pu" id="contact">
      <div>
        <div className="pu-label">Contact our team</div>
        <h2>Request a quote</h2>
        <p>Tell us which part you need, the quantity and where to deliver it. For custom sizes, include the dimensions or equipment model.</p>
        <a href="tel:+916301773432"><Phone/>+91 63017 73432</a>
        <a href="mailto:info@lakshmipupads.com"><Mail/>info@lakshmipupads.com</a>
        <a href={whatsapp("a custom polyurethane part.")} target="_blank" rel="noreferrer"><MessageCircle/>Chat on WhatsApp</a>
      </div>
      <EnquiryForm products={products}/>
    </section>
  </div>;
}
