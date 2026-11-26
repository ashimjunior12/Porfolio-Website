// The old single-file site used hash routes (#blog, #read/<id>, #admin); rewrite them to real paths.
// Imported first in main.tsx: the router reads the URL as soon as its module is evaluated.
const legacy = location.hash.match(/^#(about|blog|notes|tech|search|admin|read\/.+)$/)
if (legacy && location.pathname === "/") {
  history.replaceState(null, "", legacy[1] === "about" ? "/" : `/${legacy[1]}`)
}
