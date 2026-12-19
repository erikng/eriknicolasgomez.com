// Stylized land silhouettes and illustrative hosting regions, not facility coordinates.
const land = [
  [
    [-168, 66],
    [-147, 71],
    [-127, 69],
    [-112, 73],
    [-85, 70],
    [-96, 57],
    [-79, 52],
    [-78, 62],
    [-53, 49],
    [-68, 45],
    [-81, 30],
    [-81, 25],
    [-89, 30],
    [-98, 26],
    [-90, 18],
    [-83, 16],
    [-77, 8],
    [-85, 9],
    [-105, 20],
    [-124, 46],
    [-131, 55],
    [-152, 61],
    [-165, 56],
  ],
  [
    [-73, 79],
    [-24, 83],
    [-17, 73],
    [-45, 59],
    [-57, 66],
  ],
  [
    [-80, 9],
    [-68, 12],
    [-50, 4],
    [-48, -1],
    [-34, -6],
    [-41, -21],
    [-54, -34],
    [-67, -55],
    [-75, -48],
    [-71, -20],
    [-81, -6],
  ],
  [
    [-18, 15],
    [-10, 34],
    [10, 37],
    [32, 31],
    [43, 12],
    [52, 12],
    [42, -3],
    [39, -17],
    [28, -34],
    [18, -35],
    [8, -10],
    [9, 3],
    [-10, 5],
  ],
  [
    [-10, 36],
    [-9, 44],
    [3, 50],
    [10, 55],
    [4, 60],
    [23, 71],
    [40, 65],
    [62, 71],
    [100, 77],
    [121, 70],
    [170, 66],
    [179, 58],
    [161, 54],
    [145, 59],
    [136, 47],
    [122, 37],
    [121, 22],
    [107, 15],
    [103, 3],
    [96, 18],
    [87, 22],
    [78, 7],
    [68, 24],
    [58, 27],
    [49, 14],
    [43, 13],
    [33, 33],
    [25, 40],
    [14, 46],
    [11, 42],
    [0, 44],
  ],
  [
    [112, -22],
    [136, -12],
    [142, -16],
    [145, -11],
    [154, -26],
    [148, -38],
    [132, -32],
    [114, -35],
  ],
  [
    [96, 5],
    [118, 4],
    [134, -6],
    [117, -9],
    [105, -6],
  ],
  [
    [130, 32],
    [145, 45],
    [142, 36],
  ],
  [
    [-8, 50],
    [-5, 59],
    [2, 52],
  ],
  [
    [46, -25],
    [44, -17],
    [51, -13],
  ],
];
const rad = Math.PI / 180;
function sphere([lon, lat], r = 126) {
  const a = lon * rad,
    b = lat * rad;
  return [
    r * Math.cos(b) * Math.sin(a),
    -r * Math.sin(b),
    r * Math.cos(b) * Math.cos(a),
  ];
}
const sites = [
  [-121, 38],
  [-78, 36],
  [-48, -22],
  [-3, 52],
  [26, 46],
  [24, -28],
  [76, 20],
  [104, 3],
  [139, 36],
  [149, -32],
].map((p) => sphere(p, 131));
const routes = [
  [0, 1],
  [1, 2],
  [1, 3],
  [2, 5],
  [3, 4],
  [4, 5],
  [4, 6],
  [5, 7],
  [6, 7],
  [7, 8],
  [7, 9],
  [8, 0],
  [9, 8],
];
function inside(poly, x, y) {
  let hit = false,
    [a, b] = poly.at(-1);
  for (const [c, d] of poly) {
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
    a = c;
    b = d;
  }
  return hit;
}
export function globeModel(length) {
  const dots = [];
  for (let lat = -78; lat <= 78; lat += 2.25) {
    const step = 2.25 / Math.cos(lat * rad);
    for (let lon = -180; lon < 180; lon += step)
      if (land.some((poly) => inside(poly, lon, lat)))
        dots.push([...sphere([lon, lat]), 0]);
  }
  for (let lon = -180; lon < 180; lon += 20)
    for (let lat = -90; lat < 90; lat += 2)
      dots.push([...sphere([lon, lat], 125), 3]);
  for (let lat = -75; lat <= 75; lat += 15)
    for (let lon = -180; lon < 180; lon += 2)
      dots.push([...sphere([lon, lat], 125), 3]);
  for (const [a, b] of routes) {
    for (let i = 0; i < 100; i++) {
      const t = i / 100;
      const v = sites[a].map((n, k) => n + (sites[b][k] - n) * t);
      const r = (131 + 34 * Math.sin(t * Math.PI)) / Math.hypot(...v);
      dots.push([...v.map((n) => n * r), 4]);
    }
  }
  dots.sort((a, b) => a[0] - b[0]);
  const points = new Float32Array(length);
  for (let j = 0; j < length; j += 4)
    points.set(dots[Math.floor((j * dots.length) / length)], j);
  return points;
}

// Project the racks at each visible hub, keeping the server faces readable.
export function drawHubs(
  ctx,
  palette,
  ox,
  oy,
  scale,
  cy,
  sy,
  cx,
  sx,
  fade,
  time,
) {
  sites.forEach(([x, y, z], index) => {
    const depth = z * cy - x * sy;
    const front = depth * cx - y * sx;
    if (front < 0) return;
    const f = (scale * 830) / (830 - front);
    const px = ox + (x * cy + z * sy) * f,
      py = oy + (y * cx + depth * sx) * f;
    ctx.globalAlpha = fade * Math.min(1, front / 38);
    ctx.fillStyle = palette[2];
    const radius = 4 + 3 * (1 + Math.sin(time * 3 + index));
    for (let i = 0; i < 28; i++)
      ctx.fillRect(
        px + Math.cos(i * 0.225) * radius * f,
        py + Math.sin(i * 0.225) * radius * f,
        f,
        f,
      );
    ctx.fillRect(px - 2 * f, py - 2 * f, 4 * f, 4 * f);
    const dx = px + Math.tanh((px - ox) / (45 * f)) * 25 * f,
      dy = py + (y < 0 ? -1 : 1) * 22 * f;
    for (let j = 0; j < 12; j++)
      ctx.fillRect(px + ((dx - px) * j) / 12, py + ((dy - py) * j) / 12, 1, 1);
    for (let col = -1; col <= 1; col++) {
      const left = dx + (col * 10 - 4) * f,
        top = dy - (col === 0 ? 13 : 8) * f;
      ctx.fillStyle = palette[1];
      ctx.fillRect(left, top, 8 * f, 19 * f);
      ctx.fillStyle = palette[3];
      ctx.fillRect(left + f, top + f, 6 * f, 17 * f);
      for (let slot = 0; slot < 5; slot++) {
        ctx.fillStyle = palette[0];
        ctx.fillRect(left + f, top + (2 + slot * 3) * f, 4 * f, f);
        ctx.fillStyle =
          palette[
            (Math.floor(time * 3) + slot + index + col) % 5 === 0 ? 2 : 4
          ];
        ctx.fillRect(left + 5 * f, top + (2 + slot * 3) * f, 1.6 * f, 1.6 * f);
      }
    }
  });
  ctx.globalAlpha = 1;
}
