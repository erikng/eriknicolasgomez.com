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
icon("umad-mac", silver, [
  ["chassis", "ffffff b5bac5", rect(25, 46, 206, 149, 17)],
  ["screen", "293346 090d18", rect(31, 52, 194, 136, 12)],
  [
    "chin",
    "ffffff bdc5d3",
    path("M14 188H242Q240 205 222 205H34Q16 205 14 188Z"),
  ],
  [
    "notch",
    "777c8a 555966",
    path("M103 188H153Q151 195 144 195H112Q105 195 103 188Z"),
  ],
  [
    "glare",
    red,
    face +
      path(
        "M100 155Q128 128 156 155Q160 165 150 164Q128 153 106 164Q96 165 100 155Z",
      ),
  ],
]);
const shackle =
  path("M63 127V111C63 81 105 81 105 111V127H94V111C94 96 74 96 74 111V127Z") +
  rect(56, 117, 56, 45, 10);
icon("umad-switch", "f8f9fd ced2de", [
  ["switch", red, rect(17, 67, 222, 122, 61)],
  ["lock", pale, group("translate(-5 11) scale(.92)", shackle)],
  ["thumb", pale, circ(176, 128, 54)],
  [
    "mood",
    black,
    group("translate(95 49) scale(.635)", face + rect(99, 148, 58, 13, 6)),
  ],
]);
const jaw = path(
  "M77 40H53Q21 40 21 72V184Q21 216 53 216H77Q89 216 89 204Q89 192 77 192H55Q45 192 45 182V74Q45 64 55 64H77Q89 64 89 52Q89 40 77 40Z",
);
icon("umad-pinned", "3d404b 171924", [
  ["managed", pale, rect(36, 56, 184, 144, 36)],
  ["clamp", red, jaw + group("rotate(180 128 128)", jaw)],
  [
    "glare",
    black,
    path(
      "M69 98Q65 88 77 89L116 102Q125 106 118 115L84 132Q72 135 74 124L95 110Z",
    ) +
      rect(148, 91, 21, 39, 10) +
      path(
        "M95 158Q107 145 120 151Q134 157 148 148Q158 143 159 156Q146 170 128 165Q113 160 102 169Q90 170 95 158Z",
      ),
  ],
]);
const ring = (x, y, r, h) =>
  `<path fill-rule="evenodd" d="M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 -${r * 2} 0m${r - h} 0a${h} ${h} 0 1 0 ${h * 2} 0a${h} ${h} 0 1 0 -${h * 2} 0"/>`;
const pulse = path(
  "M67 127H84L101 76Q108 63 117 76L140 158L154 116Q161 104 169 116L178 127H189V144H174Q166 144 163 138L148 189Q141 203 131 189L108 108L98 137Q96 144 88 144H67Z",
);
icon("gnes-pulse", dark, [
  ["trace", "67fbea 19e59c 17adb6", pulse],
  ["in", blue, ring(51, 135, 29, 13)],
  ["out", mint, ring(205, 135, 29, 13)],
]);
const puzzle = path(
  "M65 63H104C111 63 109 57 106 50A24 24 0 1 1 150 50C147 57 145 63 152 63H178Q194 63 194 79V107C194 113 199 112 206 109A24 24 0 1 1 206 153C199 150 194 149 194 155V193Q194 211 176 211H65Q46 211 46 192V82Q46 63 65 63Z",
);
const graph =
  path("M75 135L121 96L171 136L159 149L121 117L86 148Z") +
  rect(112, 105, 17, 63, 8) +
  circ(80, 142, 17) +
  circ(121, 105, 20) +
  circ(163, 142, 17) +
  circ(121, 169, 17);
const check = path(
  "M163 185Q168 178 176 184L187 195 211 167Q219 161 225 170Q227 175 222 180L194 213Q187 220 181 213L164 196Q159 191 163 185Z",
);
icon("gnes-extension", dark, [
  ["extension", blue, puzzle],
  ["network", pale, group("translate(2 0) scale(.93)", graph)],
  ["status", mint, circ(192, 189, 45)],
  ["check", pale, check],
]);
const small = group("translate(-8 -27)", graph);
icon("gnes-inspect", "202441 100b29", [
  [
    "handle",
    "c1d7ff 8475ff 4e45cf",
    path("M154 173L175 153 229 206Q243 232 214 234Z"),
  ],
  ["lens", "8b89ff 3d36b4", circ(112, 110, 88)],
  ["rim", "f3ffff b2bdff", ring(112, 110, 89, 75)],
  ["network", "ffffff c9caff", small],
  ["status", mint, circ(182, 172, 40)],
  ["check", pale, group("translate(-10 -17)", check)],
]);
(async () => {
  const board = svg(
    `<rect width="900" height="690" fill="#f1f2f6"/><rect y="345" width="900" height="345" fill="#0d0d19"/>` +
      [
        "A   The Mac",
        "B   Always on",
        "C   Pinned",
        "D   Pulse",
        "E   Extension",
        "F   Inspect",
      ]
        .map(
          (t, i) =>
            `<text x="${150 + (i % 3) * 300}" y="${45 + 345 * Math.floor(i / 3)}" text-anchor="middle" font-family="Helvetica" font-size="20" font-weight="bold" fill="${i < 3 ? "#24232d" : "#eeeef7"}">${t}</text>`,
        )
        .join(""),
    900,
    690,
    "0 0 900 690",
  );
  const tiles = [];
  for (let i = 0; i < 6; i++) {
    const [name, source] = layers[i],
      png = await sharp(Buffer.from(source)).png().toBuffer();
    fs.writeFileSync(name + ".png", png);
    for (let [size, offset, y] of [
      [180, 0, 71],
      [42, -24, 272],
      [24, 24, 281],
    ])
      tiles.push({
        input: await sharp(png).resize(size).png().toBuffer(),
        left: 150 + (i % 3) * 300 + offset - size / 2,
        top: y + Math.floor(i / 3) * 345,
      });
  }
  await sharp(Buffer.from(board))
    .composite(tiles)
    .png()
    .toFile("../round2.png");
})();
