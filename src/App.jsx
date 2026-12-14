import React, {useState, useEffect} from "react";
import {Header, Footer} from "./Shell";
import Compare from "./Compare";
import {minimum} from "./enquiry";
import Home from "./Home";
import ProductsPage from "./Catalog";
import ProductPage from "./ProductPage";
import {EnquiryModal} from "./Enquiries";
import {RfqDrawer} from "./Wishlist";
import {familyOf} from "./catalogTools";
import {productPath} from "./paths";

export default function App({products, path}) {
  const [quote, setQuote] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [rfqCart, setRfqCart] = useState([]);
  const [rfqDrawerOpen, setRfqDrawerOpen] = useState(false);

  const detailProduct = products.find(p => productPath(p) === path);
  const [quantity,setQuantity] = useState(minimum(detailProduct));
  const [recent,setRecent] = useState([]);
  const [compareIds,setCompareIds] = useState([]);
  const [comparing,setComparing] = useState(false);
  const qty = Number.isSafeInteger(Math.floor(Number(quantity)))
    ? Math.max(minimum(detailProduct), Math.floor(Number(quantity))) : minimum(detailProduct);
  function openCompare(product) {
    if (product) setCompareIds(ids=>ids.includes(product.id) ? ids : [...ids,product.id]);
    setComparing(true);
  }
  const page = path === "/home/" ? "home" : "products";
  const hasRatings = Boolean(detailProduct) || ["/", "/home/", "/products/"].includes(path);
  const categories = [...new Set(products.map(p=>p.categoryGroup))];
  const isCatalog = path === "/" || path === "/products/";
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("");
  const [list, setList] = useState(false);
  const [sort, setSort] = useState("featured");
  const openList = () => setRfqDrawerOpen(true);
  const requestQuote = (product = null) => {
    setSelectedProduct(product);
    setQuote(true);
  };
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const items = JSON.parse(localStorage.getItem("pu-wishlist") || "[]");
      setRfqCart(items.map(({id,quantity})=>({product:products.find(p=>p.id===id),quantity}))
        .filter(i=>i.product && Number.isSafeInteger(i.quantity) && i.quantity>0)
        .map(i=>({...i,quantity:Math.max(i.quantity,minimum(i.product))})));
    } catch {}
    function storedIds(key) {
      try {
        const values=JSON.parse(localStorage.getItem(key));
        if (Array.isArray(values)) return [...new Set(values)].filter(id=>products.some(p=>p.id===id));
      } catch {}
      return [];
    }
    function restorePage(event) {
      if (!event.persisted) return;
      setRecent(storedIds("pu-recent"));
      setCompareIds(storedIds("pu-compare"));
    }
    window.addEventListener("pageshow",restorePage);
    let viewed=storedIds("pu-recent");
    if (detailProduct) viewed=[detailProduct.id,...viewed.filter(id=>id!==detailProduct.id)].slice(0,6);
    setRecent(viewed);
    try { localStorage.setItem("pu-recent",JSON.stringify(viewed)); } catch {}
    setCompareIds(storedIds("pu-compare"));
    setLoaded(true);
    const params = new URLSearchParams(location.search);
    if (isCatalog) {
      setQuery(params.get("q") || "");
      setList(params.get("view")==="list");
      const requestedType = params.get("type");
      if(products.some(p=>familyOf(p)===requestedType)) setFamily(requestedType);
      if (categories.includes(params.get("category"))) setActiveCategory(params.get("category"));
      if (["low","high","name"].includes(params.get("sort"))) setSort(params.get("sort"));
    }
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return ()=>window.removeEventListener("pageshow",restorePage);
  }, [products,detailProduct]);
  useEffect(() => {
    if (loaded) {
      try { localStorage.setItem("pu-wishlist", JSON.stringify(rfqCart.map(({product,quantity})=>({id:product.id,quantity})))); } catch {}
    }
  }, [rfqCart,loaded]);

  useEffect(() => {
    if (!loaded || !isCatalog) return;
    const url = new URL(location.href);
    for (const [key,value] of Object.entries({q:query,type:family,view:list?"list":"",category:activeCategory==="All"?"":activeCategory,sort:sort==="featured"?"":sort})) {
      if (value) url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    history.replaceState(history.state,"",url);
  }, [loaded, isCatalog, query, family, activeCategory, sort, list]);

  const handleAddToRfq = (product, qty = 1) => {
    setRfqCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, quantity: Math.max(minimum(product),qty) }];
    });
    setRfqDrawerOpen(true);
  };

  const handleUpdateRfqQty = (productId, delta) => {
    setRfqCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return { ...item, quantity:Math.max(minimum(item.product),newQty) };
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleRemoveFromRfq = (productId) => {
    setRfqCart((prev) => prev.filter((item) => item.product.id !== productId));
  };


  useEffect(()=>{
    if (loaded) {
      try { localStorage.setItem("pu-compare",JSON.stringify(compareIds)); } catch {}
    }
  },[compareIds,loaded]);
  const commerce = {products, requestQuote, onAdd:handleAddToRfq, cart:rfqCart, openList, openCompare, compareIds, recent};
  return <div className="app" id="top">
    <Header {...{products,query,isCatalog,page,openList,hasRatings}} count={rfqCart.length} onSearch={setQuery}/>
    <main>
      {detailProduct ? <ProductPage {...commerce} product={detailProduct} {...{quantity,setQuantity,qty}}/> :
        isCatalog ? <ProductsPage {...commerce} {...{query,setQuery,activeCategory,setActiveCategory,family,setFamily,sort,setSort,list,setList}}/> :
        page==="home" ? <Home products={products} onQuote={()=>requestQuote()}/> :
        <section className="wrap empty"><h1>Page unavailable</h1><a className="btn gold" href="/">Browse products</a></section>}

    </main>
    <Footer {...{categories,openList}} count={rfqCart.length} product={detailProduct} quantity={qty}/>
    {comparing && <Compare products={products} ids={compareIds} setIds={setCompareIds} onClose={()=>setComparing(false)}/>}
    {quote && <EnquiryModal product={selectedProduct} onClose={()=>{setQuote(false);setSelectedProduct(null)}}/>}
    {rfqDrawerOpen && <RfqDrawer onClose={()=>setRfqDrawerOpen(false)} cart={rfqCart}
      onUpdateQty={handleUpdateRfqQty} onRemoveItem={handleRemoveFromRfq}/>}
  </div>;
}
