const sharp = require("sharp"),
  fs = require("fs");
const svg = (s, w = 1024, h = w, v = "0 0 256 256") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${v}">${s}</svg>`;
const grad = (id, colors, x = 0) =>
  `<linearGradient id="${id}" x2="${x}" y2="1">${colors
    .split(" ")
    .map(
      (c, i, a) => `<stop offset="${i / (a.length - 1)}" stop-color="#${c}"/>`,
    )
    .join("")}</linearGradient>`;
const layers = [];
const mask =
  "M128 1C182 1 208 0 231 21S255 71 255 128 256 208 234 231 185 255 128 255 48 256 25 234 1 185 1 128 0 48 22 25 71 1 128 1Z";
function icon(name, bg, parts) {
  fs.mkdirSync(name, { recursive: true });
  const defs =
    grad("base", bg) +
    grad("rim", "ffffff d7d9e0 78788f") +
    '<filter id="shadow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>';
  const art = parts
    .map(([id, colors, shape, alpha = 1]) => {
      const s =
        grad(id, colors, 0.28) +
        `<g fill="url(#${id})" opacity="${alpha}">${shape}</g>`;
      fs.writeFileSync(name + "/" + id + ".svg", svg(s));
      return (
        `<g transform="translate(0 5)" opacity=".17" filter="url(#shadow)">${shape}</g>` +
        s
      );
    })
    .join("");
  const source = svg(
    defs +
      `<path d="${mask}" fill="url(#base)" stroke="url(#rim)" stroke-opacity=".42" stroke-width="2"/>` +
      art,
  );
  fs.writeFileSync(name + ".svg", source);
  layers.push([name, source]);
}
const silver = "bcc0ca 858692 555761",
  dark = "222d44 0a1021",
  red = "ffac42 ff5231 dd1539",
  pale = "ffffff dce4ee",
  black = "363e50 141b2a",
  blue = "77efff 129ef7 2854e8",
  mint = "a2ffbd 1ade99 04b793";
const rect = (x, y, w, h, r) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const circ = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const path = (d) => `<path d="${d}"/>`;
const line = (d, w) =>
  `<path d="${d}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const face = path(
  "M72 93Q75 85 84 89L116 104Q122 108 118 115C108 135 76 125 72 93ZM184 93Q181 85 172 89L140 104Q134 108 138 115C148 135 180 125 184 93Z",
);
const group = (t, s) => `<g transform="${t}">${s}</g>`;
const shackle =
  path("M63 127V111C63 81 105 81 105 111V127H94V111C94 96 74 96 74 111V127Z") +
  rect(56, 117, 56, 45, 10);
const graph =
  path("M75 135L121 96L171 136L159 149L121 117L86 148Z") +
  rect(112, 105, 17, 63, 8) +
  circ(80, 142, 17) +
  circ(121, 105, 20) +
  circ(163, 142, 17) +
  circ(121, 169, 17);
const angry =
  face +
  path(
    "M100 155Q128 128 156 155Q160 165 150 164Q128 153 106 164Q96 165 100 155Z",
  );
function mac(name, bg, badge, mood) {
  const shift = (s) => group("translate(-2 10) scale(.98)", s);
  icon(name, bg, [
    ["chassis", "ffffff b5bac5", shift(rect(25, 46, 206, 149, 17))],
    ["screen", "ffb445 ff7021 f1321e", shift(rect(31, 52, 194, 136, 12))],
    [
      "chin",
      "ffffff bdc5d3",
      shift(path("M14 188H242Q240 205 222 205H34Q16 205 14 188Z")),
    ],
    [
      "notch",
      "777c8a 555966",
      shift(path("M103 188H153Q151 195 144 195H112Q105 195 103 188Z")),
    ],
    ["glare", mood, shift(angry)],
    ["badge", badge, circ(207, 55, 34)],
    [
      "lock",
      pale,
      group("translate(207 54) scale(.585) translate(-84 -126)", shackle),
    ],
  ]);
}
mac("UMAD", "e4e6ef 959ba6", "ff6141 e80722", "392139 190d1c");
const check = path(
  "M-18 0Q-14 -5 -10 -1L-4 5 10 -11Q14 -16 18 -11Q20 -8 17 -5L0 15Q-4 19 -8 15L-18 6Q-21 3 -18 0Z",
);
const ring = (x, y, r, h) =>
  `<path fill-rule="evenodd" d="M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 -${r * 2} 0m${r - h} 0a${h} ${h} 0 1 0 ${h * 2} 0a${h} ${h} 0 1 0 -${h * 2} 0"/>`;
const trace = path(
  "M68 121H94L110 64C112 55 123 55 125 64L145 158 156 117C158 110 166 109 170 116L175 125H187V140H172L168 139 151 194C149 202 138 202 136 193L116 99 107 130Q105 136 99 136H68Z",
);
icon("gnes", dark, [
  ["pulse", "68fbdd 1ae7af 1ab7df", trace],
  [
    "links",
    "82e8ff 3c94fa",
    path("M35 81L80 122V135L35 176 27 164 65 128 27 92Z") +
      rect(31, 122, 47, 13, 6),
  ],
  [
    "network",
    "b8f9ff 47c4ff 187aff",
    circ(34, 87, 14) +
      circ(34, 128, 14) +
      circ(34, 169, 14) +
      circ(77, 128, 17),
  ],
  ["endpoint", "65ffcf 00be99", ring(207, 132, 29, 14)],
  ["badge", "51f4bc 00b585", rect(211, 138, 30, 30, 8)],
  ["check", pale, group("translate(226 153) scale(.53)", check)],
]);
icon("gnes-inset", dark, [
  ["pulse", "68fbdd 1ae7af 1ab7df", trace],
  [
    "links",
    "82e8ff 3c94fa",
    path("M35 81L80 122V135L35 176 27 164 65 128 27 92Z") +
      rect(31, 122, 47, 13, 6),
  ],
  [
    "network",
    "b8f9ff 47c4ff 187aff",
    circ(34, 87, 14) +
      circ(34, 128, 14) +
      circ(34, 169, 14) +
      circ(77, 128, 17),
  ],
  ["endpoint", "65ffcf 00be99", ring(207, 132, 29, 16)],
  ["check", pale, group("translate(207 132) scale(.55)", check)],
]);
(async () => {
  const tiles = [];
  for (let i = 0; i < 3; i++) {
    const [name, source] = layers[i],
      png = await sharp(Buffer.from(source)).png().toBuffer();
    fs.writeFileSync(name + ".png", png);
    for (let [size, offset, y] of [
      [204, 0, 62],
      [48, -27, 290],
      [24, 26, 302],
    ])
      tiles.push({
        input: await sharp(png).resize(size).png().toBuffer(),
        left: 150 + i * 300 + offset - size / 2,
        top: y,
      });
  }
  const board = svg(
    `<rect width="900" height="362" fill="#eeeef4"/><rect y="278" width="900" height="84" fill="#100f1b"/>` +
      ["UMAD", "gnes · Corner", "gnes · Inset"]
        .map(
          (t, i) =>
            `<text x="${150 + i * 300}" y="39" text-anchor="middle" font-family="Helvetica" font-size="20" font-weight="bold" fill="#292837">${t}</text>`,
        )
        .join(""),
    900,
    362,
    "0 0 900 362",
  );
  await sharp(Buffer.from(board))
    .composite(tiles)
    .png()
    .toFile("../round4.png");
})();
