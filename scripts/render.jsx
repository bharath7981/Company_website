import React from "react";
import { renderToString } from "react-dom/server";
import App from "../src/App";
export const render = (products,path) => renderToString(<App products={products} path={path}/>);
