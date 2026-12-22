// Package the authored game as a single file for a network-free demo.
import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync("dist/" + path, "utf8");
let html = read("index.html");
const js = read(html.match(/src="\/(assets\/[^"]+.js)"/)[1]).replace(
  /\/assets\/((?:doom|world-tree)-[A-Za-z0-9_-]+\.png)/g,
  (_, name) =>
    "data:image/png;base64," +
    readFileSync("dist/assets/" + name).toString("base64"),
);
const css = read(html.match(/href="\/(assets\/[^"]+.css)"/)[1]).replace(
  /\/assets\/([^)]*?\.(woff2?))/g,
  (_, path, format) =>
    "data:font/" +
    format +
    ";base64," +
    readFileSync("dist/assets/" + path).toString("base64"),
);
html = html
  .replace(/<script type="module".*?<\/script>/, "")
  .replace(/<link rel="stylesheet".*?>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      js.replaceAll("</script", "<\\/script") +
      "</script></body>",
  );
writeFileSync("dist/TOUCHGRASS.html", html);
