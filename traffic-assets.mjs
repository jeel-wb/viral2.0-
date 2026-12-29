import {readdirSync,writeFileSync} from "node:fs";
const files = readdirSync("dist/client",{recursive:true}).filter(s=>/^(assets\/.*\.(css|js)|light\/(.*\.webp|intro-wide\.mp4)|fonts\/.*woff2|dust.webp|halo.webp|stars_milky_way.jpg|client.svg|worlds\/saturn.webp)$/.test(s.replaceAll("\\","/")));
writeFileSync("traffic-assets.json",JSON.stringify(["/",...files.map(f=>"/"+f.replaceAll("\\","/"))]));
