# Fabric

Fabric is a richly customizable 3D cloth and fabric studio. It lives at [fabric.barthkosi.com](https://fabric.barthkosi.com).

The default look matches the original Meji Meji `loop-green.html` cloth: the embedded browser artwork, Meji green stage, orthographic cropped framing, and the seamless **Meji Breeze** loop.

## What you can do

- Swap the moving surface: Meji Meji Browser, Editorial Poster, Gradient Silk, Swiss Grid, Solid Dyed Cloth, or an uploaded image
- Drop, upload, or paste artwork, then fit it with Cover / Contain / Stretch and round the cloth corners
- Inspect weaves up close: Plain, Twill, Herringbone, Linen, Corduroy, Burlap, Silk, or a smooth sheet
- Drive motion with Meji Breeze and other seamless loops, pinning modes, and optional cursor wind
- Light the stage, then export a PNG or one exact seamless loop video

## Local development

```bash
npm run watch
```

Open [http://localhost:5501/](http://localhost:5501/). The server serves the repo root and reloads when files change.

```bash
npm run build
```

`npm run build` checks that the static studio files and Wrangler config are in place. There is no bundler.

## Deploy

Cloudflare Workers Assets serve the repo root. `wrangler.jsonc` names the Worker `fabric` and sets `"directory": "."`.
