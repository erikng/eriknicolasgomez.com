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
const ice = "ffffff f6f9fe",
  ink = "292b31 0b0c10";
const tile = '<rect x="52" y="52" width="152" height="152" rx="31"/>';
const check =
  '<path d="M80 128 Q87 121 94 128L116 149 161 91Q168 82 177 89Q185 96 178 105L126 171Q118 180 109 172L80 144Q72 136 80 128"/>';
icon("UMAD", ice, [
  [
    "profile",
    "64eeff 0cabc9 005aca",
    `<g transform="rotate(45 128 128)">${tile}</g>`,
  ],
  ["enrolled", "29baff 0064dc 042a93", tile, 0.84],
  ["approval", "ffffff e2faff", check],
]);
const wave = "M40 164C97 164 97 92 154 92H210";
const node = (x, y) =>
  `<path fill-rule="evenodd" d="M${x - 35} ${y}a35 35 0 1 0 70 0a35 35 0 1 0-70 0m21 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0"/>`;
icon("gnes", ice, [
  [
    "route",
    "55e6ff 007dff 4333d6",
    '<path d="M84 143C108 137 98 78 166 75L169 109C128 114 151 164 93 178Z"/>',
  ],
  ["source", "74f6fe 09c1e6 0476d9", node(69, 164)],
  ["destination", "8f83ff 5240ec 381aab", node(187, 92)],
]);
const snake =
  '<path fill-rule="evenodd" d="M128 43C93 43 88 52 88 70V86H127V92H69C49 92 42 106 42 129S52 165 69 165H81V146Q81 125 103 125H151Q168 125 168 106V69C168 51 161 43 128 43ZM105 63a7 7 0 1 0 14 0a7 7 0 1 0-14 0Z"/>';
const prompt =
  '<path d="M37 97Q42 91 49 97L78 122Q84 128 78 134L49 159Q42 165 37 159Q31 153 37 147L60 128 37 109Q31 103 37 97Z"/>';
const python = (t) => [
  ["blue", "64ceff 328bdb 1662ae", `<g transform="${t}">${snake}</g>`],
  [
    "yellow",
    "ffb218 ffd43a ffee8c",
    `<g transform="${t} rotate(180 128 128)">${snake}</g>`,
  ],
];
icon("MacAdminsPython", ink, [
  ["prompt", "ffffff c6d2dd", prompt],
  ...python("translate(57 28) scale(.78)"),
]);
icon("UMAD-alt", "a3a8b5 676977", [
  ["diamond", "ffffff d8dbe4", `<g transform="rotate(45 128 128)">${tile}</g>`],
  ["profile", "ffffff dfecf9", tile, 0.84],
  ["approval", "47bbff 0062ee", check],
]);
icon("gnes-alt", "172646 08091b", [
  [
    "flow",
    "40ffd5 32caff 6170ff",
    '<path d="M79 143C104 124 96 81 169 82L170 105C114 103 128 147 92 168Z"/>',
  ],
  ["a", "b9ffff 09adec", node(65, 165)],
  ["b", "65ffcf 00be99", node(191, 94)],
]);
icon("MacAdminsPython-alt", ink, [
  ...python("translate(1 -7) scale(.92)"),
  [
    "cursor",
    "ffffff ced3d8",
    '<rect x="164" y="191" width="55" height="14" rx="4"/>',
  ],
]);
(async () => {
  const board = svg(
    `<rect width="900" height="650" fill="#f1f2f6"/><rect y="321" width="900" height="329" fill="#100f1b"/>` +
      ["UMAD", "gnes", "Mac Admins Python"]
        .map(
          (t, i) =>
            `<text x="${150 + i * 300}" y="43" text-anchor="middle" font-family="Helvetica" font-size="21" font-weight="bold" fill="#25252a">${t}</text>`,
        )
        .join(""),
    900,
    650,
    "0 0 900 650",
  );
  const tiles = [];
  for (let i = 0; i < 6; i++) {
    const [name, source] = layers[i],
      png = await sharp(Buffer.from(source)).png().toBuffer();
    fs.writeFileSync(name + ".png", png);
    for (let [size, offset, y] of [
      [180, 0, 67],
      [42, -24, 264],
      [24, 24, 273],
    ])
      tiles.push({
        input: await sharp(png).resize(size).png().toBuffer(),
        left: 150 + (i % 3) * 300 + offset - size / 2,
        top: y + Math.floor(i / 3) * 301,
      });
  }
  await sharp(Buffer.from(board))
    .composite(tiles)
    .png()
    .toFile("../concepts.png");
})();
