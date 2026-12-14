import React from "react";
import {createRoot, hydrateRoot} from "react-dom/client";
import App from "./App";
import products from "virtual:catalog";
import "./styles.css";
import "./additions.css";
import "./home.css";
import "./store.css";
import "./product.css";
import "./responsive.css";
import "./marketplace.css";

const root = document.getElementById("root");
const path = location.pathname.replace(/\/*$/, "/");
if (import.meta.env.DEV && path === "/admin/") {
  import("./Admin").then(({default: Admin}) => createRoot(root).render(<Admin/>));
} else {
  if (path === "/" && ["#home", "#about", "#contact"].includes(location.hash)) {
    location.replace("/home/" + location.search + location.hash);
  }
  const app = <App products={products} path={path}/>;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
