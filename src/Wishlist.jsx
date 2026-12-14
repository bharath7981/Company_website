import Dialog from "./Dialog";
import {minimum} from "./enquiry";
import React from "react";
import { X, Plus, ClipboardList, Trash2, Minus } from "lucide-react";
import { EnquiryForm } from "./Enquiries.jsx";
export function RfqDrawer({ onClose, cart, onUpdateQty, onRemoveItem }) {
  return (
    <Dialog className="rfq-drawer" label="Quote list" onClose={onClose}>
        <div className="rfq-drawer-header">
          <div className="rfq-dh-title">
            <ClipboardList size={20} color="var(--color-primary)" />
            <h3>Quote list</h3>
            <span className="rfq-dh-badge">{cart.length} {cart.length === 1 ? "Product" : "Products"}</span>
          </div>
          <button className="rfq-drawer-close" onClick={onClose} aria-label="Close quote list">
            <X size={18} />
          </button>
        </div>
        <div className="rfq-drawer-body">
          {cart.length === 0 ? (
            <div className="rfq-drawer-empty">
              <div className="rfq-empty-icon">
                <ClipboardList size={32} />
              </div>
              <h4>Your quote list is empty</h4>
              <p>
                Use the bookmark on a product to save it here. Request prices for several parts together.
              </p>
              <a className="btn gold" href="/">Browse products</a>
            </div>
          ) : (
            <>
              <div className="rfq-items-list">
                {cart.map((item) => (
                  <div className="rfq-item-card" key={item.product.id}>
                    <img
                      src={item.product.views?.[0]?.src}
                      alt={item.product.name}
                      className="rfq-item-img"
                    />
                    <div className="rfq-item-info">
                      <div className="rfq-item-title" title={item.product.name}>
                        {item.product.name}
                      </div>
                      <div className="rfq-item-meta">
                        <span>{item.product.price} {item.product.unit}</span>
                        <span>·</span>
                        <span>Min. {item.product.minOrder}</span>
                      </div>
                      <div className="rfq-item-qty-row">
                        <button
                          type="button"
                          className="rfq-qty-btn"
                          onClick={() => onUpdateQty(item.product.id, -1)}
                          disabled={item.quantity <= minimum(item.product)}
                          title="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="rfq-qty-display">{item.quantity}</span>
                        <button
                          type="button"
                          className="rfq-qty-btn"
                          onClick={() => onUpdateQty(item.product.id, 1)}
                          title="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="rfq-item-remove-btn"
                      onClick={() => onRemoveItem(item.product.id)}
                      title="Remove from quote list"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <EnquiryForm cart={cart} />
            </>
          )}
        </div>
    </Dialog>
  );
}
