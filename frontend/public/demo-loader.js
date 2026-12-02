// Plain script outside the Vite pipeline: Vite dev refuses to import files from /public.
window.__importDemo = (url) => import(url);
