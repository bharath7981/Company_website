export const whatsappDraft = message =>
  "https://wa.me/916301773432?text=" + encodeURIComponent(message);

export const whatsapp = message =>
  whatsappDraft("Hello Lakshmi PU Components, please quote for " + message);

export function enquiryText({name, company, email, phone, notes, item, quantity}, cart) {
  const items = cart ? cart.map(i => i.product.name + " × " + i.quantity) : [item + " × " + quantity];
  return [...items, notes, name, company, phone, email].filter(Boolean).join("\n");
}

export function minimum(product) {
  const value=Number(product?.minOrder?.match(/\d[\d,]*/)?.[0].replaceAll(",",""));
  return Number.isSafeInteger(value) && value>0 ? value : 1;
}
