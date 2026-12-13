/*
 * Builds the banner artwork from the photography already in the project,
 * rather than pulling in stock pictures. Each banner is a soft, blurred field
 * taken from the same photograph, with the unmirrored subject set to one side
 * so the headline has a clear run on the other. Two of each: the subject sits
 * opposite the reading edge, which swaps between LTR and RTL.
 */
/* eslint-disable @typescript-eslint/no-require-imports --
   A plain Node script, run with `node scripts/build-banners.js`. It is not
   bundled with the app, so it is CommonJS rather than ESM. */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const W = 1920;
const H = 720;
const SRC = path.join(__dirname, "..", "public", "images");
const OUT = path.join(__dirname, "..", "public", "images", "banners");

const SLIDES = [
  { file: "product_1.jpeg", name: "banner-1" },
  { file: "product_3.jpeg", name: "banner-2" },
  { file: "product_6.jpeg", name: "banner-3" },
];

async function build(file, name, subjectSide) {
  const src = path.join(SRC, file);

  /* A heavily blurred cover crop: the colour of the photograph, none of its
     detail, so headline type stays readable over it. */
  const field = await sharp(src)
    .resize(W, H, { fit: "cover", position: "attention" })
    .blur(60)
    .modulate({ brightness: 0.82, saturation: 0.85 })
    .toBuffer();

  /* The subject at full banner height, kept the right way round.
     The source photographs carry a retail tag block down their left side —
     brand board, style number, "Premium Collection" rosette. That reads as a
     marketplace listing rather than a banner, so only the right of the frame,
     which is garment and backdrop, is taken. */
  const meta = await sharp(src).metadata();
  const srcW = meta.width ?? 1067;
  const srcH = meta.height ?? 1474;
  const region = {
    left: Math.round(srcW * 0.31),
    top: Math.round(srcH * 0.04),
    width: Math.round(srcW * 0.55),
    height: Math.round(srcH * 0.8),
  };

  /* The extract keeps its own proportions, so the garment is never squashed
     and never cropped a second time. */
  const subjectW = Math.round((region.width / region.height) * H);
  const subject = await sharp(src)
    .extract(region)
    .resize(subjectW, H, { fit: "fill" })
    .toBuffer();

  const left = subjectSide === "end" ? W - subjectW - 200 : 200;

  /* A feathered edge so the subject sits in the field instead of on it. */
  const feather = Buffer.from(
    `<svg width="${subjectW}" height="${H}">
       <defs>
         <linearGradient id="f" x1="0" x2="1">
           <stop offset="0" stop-color="#fff" stop-opacity="0"/>
           <stop offset="0.18" stop-color="#fff" stop-opacity="1"/>
           <stop offset="0.82" stop-color="#fff" stop-opacity="1"/>
           <stop offset="1" stop-color="#fff" stop-opacity="0"/>
         </linearGradient>
       </defs>
       <rect width="${subjectW}" height="${H}" fill="url(#f)"/>
     </svg>`,
  );

  const masked = await sharp(subject)
    .composite([{ input: feather, blend: "dest-in" }])
    .png()
    .toBuffer();

  const out = path.join(OUT, `${name}-${subjectSide === "end" ? "ltr" : "rtl"}.jpg`);
  await sharp(field)
    .composite([{ input: masked, left, top: 0 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  return out;
}

(async () => {
  for (const slide of SLIDES) {
    for (const side of ["end", "start"]) {
      const out = await build(slide.file, slide.name, side);
      const meta = await sharp(out).metadata();
      console.log(path.basename(out), `${meta.width}x${meta.height}`, `${Math.round(fs.statSync(out).size / 1024)}KB`);
    }
  }
})();
