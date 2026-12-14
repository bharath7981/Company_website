import React, { useState } from "react";
import { Star, PenLine } from "lucide-react";
import approved from "./approvedReviews.json";
import { whatsappDraft } from "./enquiry.js";

const scores = [1, 2, 3, 4, 5];

export function reviewStats(product) {
  const reviews = approved.filter(r => scores.includes(r.rating) && (!product || r.productId === product.id));
  const total = reviews.length;
  return {reviews, total, average:total ? reviews.reduce((sum,r)=>sum+r.rating,0)/total : 0};
}

export function Stars({ score }) {
  return <span className="scorecard-stars" aria-hidden="true">
    {scores.map(n => <Star key={n} size={20} color={n <= score ? "#d9960a" : "#94a3b8"}
      fill={n <= score ? "#F59E0B" : "none"} />)}
  </span>;
}

function ReviewForm({ subject }) {
  const [rating, setRating] = useState(0);
  function draft(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const message = [
      "Review for " + subject,
      "Rating: " + rating + "/5",
      fields.get("feedback").trim(),
      fields.get("name").trim(),
      fields.get("permission") ? "You may publish this review and display name." : "Private feedback only."
    ].filter(Boolean).join("\n");
    window.open(whatsappDraft(message), "_blank", "noopener,noreferrer");
  }
  return <form className="rating-editor" onSubmit={draft}>
    <fieldset>
      <legend>Your rating for {subject}</legend>
      {scores.map(n => <label key={n}>
        <input type="radio" name="stars" value={n} required checked={rating === n}
          onChange={() => setRating(n)} aria-label={n === 1 ? "1 star" : n + " stars"} />
        <Star size={28} color={n <= rating ? "#c88300" : "#64748b"} fill={n <= rating ? "#F59E0B" : "none"}/>
      </label>)}
    </fieldset>
    <label>Display name (optional)<input name="name" maxLength={60}/></label>
    <label>Your review<textarea required rows={3} name="feedback" maxLength={800}
      onChange={e => e.target.setCustomValidity(e.target.value.trim() ? "" : "Please enter your feedback.")}/></label>
    <label className="rating-permission"><input type="checkbox" name="permission"/> Allow the company to publish my review and display name.</label>
    <small>Press Send in WhatsApp to share your feedback with the company. Reviews are checked before publication.</small>
    <button className="wa">Continue to WhatsApp</button>
  </form>;
}

export default function Ratings({ product, products = [] }) {
  const [open, setOpen] = useState(false);
  const {reviews,total,average} = reviewStats(product);
  const subject = product?.name || "Lakshmi PU Components";

  return <section id="ratings" className="company-ratings-section" aria-labelledby="ratings-heading">
    <div className="ratings-scorecard-card">
      <div className="scorecard-left">
        <h2 id="ratings-heading">{product ? "Product ratings" : "Ratings & reviews"}</h2>
        <Stars score={Math.round(average)}/>
        <strong>{total ? average.toFixed(1) + " / 5 · " + total + (total === 1 ? " review" : " reviews") : "No reviews yet"}</strong>
      </div>
      <div className="scorecard-center distribution-rows">
        {[5,4,3,2,1].map(n => {
          const count = reviews.filter(r => r.rating === n).length;
          return <div key={n} className="dist-row">
            <span className="dist-label">{n} {n === 1 ? "star" : "stars"}</span>
            <div className="dist-bar-track"><div className="dist-bar-fill" style={{width: (total ? count / total * 100 : 0) + "%"}} /></div>
            <span className="dist-pct">{count}</span>
          </div>;
        })}
      </div>
      <div>
        <p>{total ? "Share your experience with " : "Be the first to review "}{subject}.</p>
        <button className="write-review-outline-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          <PenLine size={16}/>{open ? "Cancel review" : "Write a review"}
        </button>
      </div>
    </div>
    {open && <ReviewForm subject={subject}/>}
    {reviews.map((review, i) => <article key={i} className="pdm-review-card">
      <strong>{review.name || "Anonymous"} · {review.rating}/5</strong>
      {review.productId && <small>{(product || products.find(p=>p.id===review.productId))?.name}</small>}
      <p>{review.feedback}</p>
    </article>)}
  </section>;
}
