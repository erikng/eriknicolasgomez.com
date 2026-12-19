import { globeModel } from "./globe.js";
// Each group gets a contiguous slice of the existing particle budget.
// The close-up and the wide shot share the same particles, in either direction.
const smooth = (value) => {
  const v = Math.max(0, Math.min(1, value));
  return v * v * (3 - 2 * v);
};
const units = {
  schools: [20, 15],
  district: [15, 10],
  nudge: [7, 6],
  aisle: [15, 14],
};
function silhouette(scene, index) {
  const points = [];
  function line(x, y, X, Y, n, c = 1, z = 0) {
    for (let i = 0; i < n; i++)
      points.push([x + ((X - x) * i) / n, y + ((Y - y) * i) / n, z, c]);
  }
  function rect(x, y, w, h, n, c = 1) {
    line(x, y, x + w, y, n, c);
    line(x + w, y, x + w, y + h, n, c);
    line(x + w, y + h, x, y + h, n, c);
    line(x, y + h, x, y, n, c);
  }
  switch (scene) {
    case "schools":
      line(-8, -2, 0, -7, 5, 4);
      line(0, -7, 8, -2, 5, 4);
      line(-6, -3, -6, 5, 5);
      line(-6, 5, 6, 5, 6);
      line(6, 5, 6, -3, 5);
      line(0, 5, 0, 0, 4, 2);
      line(-3, 0, 4, 0, 2, 0);
      break;
    case "district":
      rect(-9, -12, 18, 24, 13);
      line(-3, 9, 3, 9, 5, 4);
      line(-4, -9, 4, -9, 7, 0);
      break;
    case "nudge":
      rect(-21, -15, 42, 30, 31);
      line(-21, -8, 21, -8, 24, 0);
      line(-18, -12, -8, -12, 3, 2);
      for (let i = 0; i < 3; i++)
        line(
          -14,
          i * 5 - 3,
          14 - ((index * 7 + i * 5) % 17),
          i * 5 - 3,
          20,
          1 + (index % 4),
        );
      break;
    case "aisle":
      rect(-8, -14, 16, 28, 8, 0);
      for (let i = -2; i <= 2; i++) {
        line(-5, 5 * i, 3, 5 * i, 2, 1);
        line(5, 5 * i, 6, 5 * i, 1, i === 0 ? 2 : 4);
      }
  }
  return points;
}
function layout(scene, cols, rows) {
  return Array.from({ length: cols * rows }, (_, i) => {
    const col = (i % cols) - (cols - 1) / 2,
      row = Math.floor(i / cols) - (rows - 1) / 2;
    switch (scene) {
      case "schools":
        return [
          col * 19,
          row * 16,
          18 * Math.sin(row * 0.55 + col * 0.38),
          Math.hypot(col, row),
        ];
      case "district":
        return [
          col * 25,
          row * 29,
          col * col * 0.9 - 20,
          Math.abs(col) + Math.abs(row) * 0.6,
        ];
      case "aisle":
        return [
          col * 22 + Math.trunc(col / 3) * 9,
          0,
          -row * 25,
          -row + Math.abs(col) * 0.8,
        ];
      case "nudge":
        return [
          col * 52,
          row * 43,
          45 * Math.cos(i * 2.4),
          Math.hypot(col, row),
        ];
    }
  }).sort((a, b) => a[3] - b[3]);
}

export function scaleStory(scene, base) {
  if (!Object.hasOwn(units, scene)) return null;
  const groups = layout(scene, ...units[scene]);
  const total = groups.length;
  const wide = new Float32Array(base.length);
  const close = new Float32Array(base.length);
  const bounds = Array.from(
    { length: total + 1 },
    (_, i) => 4 * Math.floor((base.length * i) / (4 * total)),
  );
  groups.forEach((_, i) => {
    const shape = silhouette(scene, i);
    for (let j = bounds[i]; j < bounds[i + 1]; j += 4) {
      const point = Math.floor(
        (shape.length * (j - bounds[i])) / (bounds[i + 1] - bounds[i]),
      );
      wide.set(shape[point], j);
      // Interleave samples so the close-up remains legible as groups break away.
      const src = 4 * (((j / 4) * 3191) % (base.length / 4));
      close.set(base.subarray(src, src + 4), j);
    }
  });
  const points = new Float32Array(base.length);
  const earth = scene === "aisle" ? globeModel(base.length) : null;
  const result = { points, label: "", spread: 0, globe: 0, update };
  function update(seconds, still, phase = seconds) {
    // Hold the opening long enough for the incoming morph to settle.
    const progress = still ? 1 : smooth((seconds - 1.25) / (earth ? 3.2 : 4.9));
    if (earth) {
      result.globe = still ? 1 : smooth((seconds - 4.45) / 1.7);
      if (result.globe === 1) {
        points.set(earth);
        result.spread = 1;
        result.label = "210,000+ servers";
        return result;
      }
    }
    const amount = scene === "nudge" ? 1 - progress : progress;
    result.spread = amount;
    const shrink = 1 - 0.94 * smooth(amount * 2.9);
    let visible = 0;
    for (let i = 0; i < total; i++) {
      const [x, y, z] = groups[i];
      const u = smooth((amount - (0.87 * i) / total) / 0.13);
      if (u > 0.5) visible++;
      const flight = u * (1 - u) * 4;
      const swell = u + flight * 0.28;
      const core = shrink * (1 - smooth(u * 5));
      const travel = 1 - (1 - u) ** 3;
      const twist = scene === "nudge" ? flight * 1.25 : 0;
      const dx = x * Math.cos(twist) - y * Math.sin(twist);
      const dy = y * Math.cos(twist) + x * Math.sin(twist);
      const lift = scene === "aisle" ? -45 * flight : 0;
      const wave = still ? 0 : Math.sin(phase * 2.2 - x * 0.026 - y * 0.02);
      const depth =
        scene === "district" ? wave * 12 : scene === "schools" ? wave * 6 : 0;
      for (let j = bounds[i]; j < bounds[i + 1]; j += 4) {
        points[j] = close[j] * core + dx * travel + wide[j] * swell;
        points[j + 1] =
          close[j + 1] * core + dy * travel + wide[j + 1] * swell + lift;
        points[j + 2] =
          close[j + 2] * core + (z + depth) * travel + flight * 54;
        points[j + 3] =
          u < 0.1 && shrink < 0.22
            ? -1
            : flight > 0.76
              ? 2
              : u > 0.2
                ? wide[j + 3]
                : close[j + 3];
      }
    }
    if (result.globe > 0) {
      const t = result.globe;
      for (let i = 0; i < points.length; i += 4) {
        for (let k = 0; k < 3; k++)
          points[i + k] += (earth[i + k] - points[i + k]) * t;
        if (t > 0.5) points[i + 3] = earth[i + 3];
      }
    }
    const format = (n) => n.toLocaleString("en-US");
    switch (scene) {
      case "schools":
        result.label =
          visible <= 1
            ? "1 site"
            : visible === 300
              ? "300+ sites"
              : visible + " sites";
        break;
      case "district":
        result.label =
          format(Math.max(9, visible) * 200) +
          (visible === 150 ? "+" : "") +
          " devices";
        break;
      case "aisle":
        result.label = visible
          ? format(visible * 1000) + (visible === 210 ? "+" : "") + " servers"
          : "1 aisle";
        break;
      case "nudge":
        result.label =
          visible >= 40
            ? "40+ macOS versions"
            : visible > 1
              ? visible + " versions"
              : "macOS 10.14.1";
        break;
    }
    return result;
  }
  return result;
}
