// Display groups supplement the broader industry groups from the owner editor.
const types = {
  "rock-breaker-parts":"Breaker pads", "pu-buffer-pads":"Breaker pads",
  "screen-panels":"Screens", "m-sand-dewatering":"Screens", "pu-dewatering-deck-assembly":"Screens",
  "pu-coated-rollers":"Rollers", "pu-belt-scraper":"Scrapers",
  "pu-hydrocyclone":"Cyclones", "pu-cyclone-spigot":"Cyclones", "pu-wear-sheet":"Sheets"
};
export const familyOf = p => p.family || types[p.id] || p.cat;
export const materialOf = product => product.specs.find(s => /material/i.test(s.label))?.value;
export const applicationOf = product => product.specs.find(s => /application|usage/i.test(s.label))?.value;

export function filterProducts(products, {query="", family="", activeCategory="All", sort="featured"}) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  const found = products.filter(p => {
    if (family && familyOf(p)!==family) return false;
    if (activeCategory!=="All" && p.categoryGroup!==activeCategory) return false;
    const haystack = [p.name, p.cat, familyOf(p), p.categoryGroup, p.description,
      ...p.specs.flatMap(s=>[s.label,s.value])].join(" ").toLowerCase();
    return terms.every(word=>haystack.includes(word));
  });
  const price = p => Number.parseFloat(p.price.replace(/[^0-9.]/g,""));
  if (sort==="name") found.sort((a,b)=>a.name.localeCompare(b.name));
  if (sort==="low" || sort==="high") found.sort((a,b)=>{
    const left=price(a), right=price(b);
    if (!Number.isFinite(left) || !Number.isFinite(right)) return Number.isFinite(right)-Number.isFinite(left);
    return sort==="low" ? left-right : right-left;
  });
  return found;
}
