import Dialog from "./Dialog";
import {ChatIcon} from "./Shell";
import {Mail} from "lucide-react";
import React, { useState } from "react";
import { X } from "lucide-react";
import { enquiryText, whatsapp, minimum } from "./enquiry";

const formId = import.meta.env.VITE_FORMSPREE_ID;
export function EnquiryForm({cart, product, products}) {
  const [status, setStatus] = useState("");
  const [chosen,setChosen]=useState(product);
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const message = enquiryText(fields, cart);
    const channel = event.nativeEvent.submitter?.value;
    setStatus("");
    if (channel === "whatsapp") {
      window.open(whatsapp(message), "_blank", "noopener,noreferrer");
      setStatus("Press Send in WhatsApp to finish your enquiry.");
      return;
    }
    if (!formId) {
      window.location.href = "mailto:info@lakshmipupads.com?subject=Quotation%20request&body=" + encodeURIComponent(message);
      setStatus("Send the draft in your email app. If it did not open, contact info@lakshmipupads.com.");
      return;
    }
    setStatus("Sending…");
    try {
      const response = await fetch("https://formspree.io/f/" + formId, {
        method:"POST", headers:{"Content-Type":"application/json", Accept:"application/json"},
        body:JSON.stringify({name:fields.name,email:fields.email,phone:fields.phone,message})
      });
      if (!response.ok) throw Error();
      setStatus("Enquiry submitted. Thank you!");
    } catch {
      setStatus("Could not confirm submission. Please try again or use WhatsApp.");
    }
  }
  return <form className="quote-fields" onSubmit={submit}>
    {product && <div className="enquiry-item"><img src={product.views[0].src} alt=""/><div><strong>{product.name}</strong><br/>{product.price} {product.unit} · Min. {product.minOrder}</div></div>}
    {!cart && <>
      {products ? <select onChange={e=>setChosen(products.find(p=>p.name===e.target.value))} name="item" aria-label="Product" required defaultValue="">
        <option disabled value="">Choose a product</option>
        {products.map(p=><option key={p.id}>{p.name}</option>)}
        <option>Custom component</option>
      </select> : <input type="hidden" name="item" value={product?.name || "Custom components"}/>}
      <label className="qty">Quantity <input type="number" name="quantity" required key={chosen?.id} min={minimum(chosen)} defaultValue={product?.quantity || minimum(chosen)}/></label>
    </>}
    <div className="field-pair">
    <input aria-label="Name" name="name" placeholder="Your name" required pattern=".*\S.*" maxLength="80"/>
    <input aria-label="Company" name="company" placeholder="Company (optional)" maxLength="100"/>
    <input aria-label="Phone" type="tel" name="phone" required placeholder="Phone number" pattern="[+0-9 ]{7,18}" />
    <input aria-label="Email" type="email" name="email" placeholder="Email (optional)" />
    </div>
    <textarea rows={3} aria-label="Requirements" name="notes" placeholder="Requirements, sizes or delivery location" maxLength="750"/>
    <button className="wa" disabled={status==="Sending…"} value="whatsapp"><ChatIcon/>Continue to WhatsApp</button>
    <button className="primary-btn" disabled={status==="Sending…"} value="email"><Mail size={17}/>{formId ? "Send email enquiry" : "Open email draft"}</button>
    <small role="status">{status || "Your details will be shared through the channel you choose."}</small>
  </form>;
}

export function EnquiryModal({product, onClose}) {
  return <Dialog label="Request a quote" className="modal" onClose={onClose}>
    <button className="modal-close" aria-label="Close" onClick={onClose}><X size={19}/></button>
    <h2>{product ? "Get best price" : "Request a quote"}</h2>
    <EnquiryForm product={product}/>
  </Dialog>;
}
