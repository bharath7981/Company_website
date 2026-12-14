import React from "react";
import {previewPhoto} from "./photos";
import {productPath} from "./paths";

export default function RecentlyViewed({recent,products,current}) {
  const items=recent.filter(id=>id!==current).map(id=>products.find(p=>p.id===id)).filter(Boolean);
  if (!items.length) return null;
  return <section className="recent-products">
    <h2>Recently viewed</h2>
    <div>{items.map(p=><a key={p.id} href={productPath(p)}>
      <img src={previewPhoto(p.views[0].src)} loading="lazy" alt=""/><span>{p.name}<small>{p.price} {p.unit}</small></span>
    </a>)}</div>
  </section>;
}
