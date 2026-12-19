import { drawHubs } from "./globe.js";
import { scaleStory } from "./scale.js";
// Points in local 3D space. Ink indices are lavender, ceramic, amber, shadow and cyan.
const count = 9600;
const tau = Math.PI * 2;
export function model(scene) {
  const points = [];
  function dot(x, y, z, c = 0) {
    points.push([x, y, z, c]);
  }
  function edge(a, b, c = 1, gap = 2) {
    const length = Math.ceil(Math.hypot(...a.map((v, k) => v - b[k])) / gap);
    for (let i = 0; i < length; i++)
      dot(...a.map((v, k) => v + ((b[k] - v) * i) / length), c);
  }
  function line(x, y, X, Y, z = 0, c = 1) {
    edge([x, y, z], [X, Y, z], c);
  }
  function frame(x, y, z, w, h, c = 1, r = 3) {
    for (let i = 0; i < 4; i++) {
      const dx = [1, -1, -1, 1][i],
        dy = [1, 1, -1, -1][i],
        cx = x + dx * (w / 2 - r),
        cy = y + dy * (h / 2 - r);
      for (let j = 0; j <= 10; j++) {
        const a = ((i + j / 10) * tau) / 4;
        dot(cx + r * Math.cos(a), cy + r * Math.sin(a), z, c);
      }
      if (i % 2) line(cx, cy + dy * r, 2 * x - cx, cy + dy * r, z, c);
      else line(cx + dx * r, cy, cx + dx * r, 2 * y - cy, z, c);
    }
  }
  function box(x, y, z, w, h, d, c = 1) {
    frame(x, y, z, w, h, c);
    frame(x, y, z - d, w, h, 3);
    for (const dx of [-1, 1])
      for (const dy of [-1, 1])
        edge(
          [x + (w / 2) * dx, y + (h / 2) * dy, z],
          [x + (w / 2) * dx, y + (h / 2) * dy, z - d],
          0,
        );
  }
  function circle(x, y, z, r, c = 1, tilt = 1) {
    for (let i = 0; i < r * 5; i++)
      dot(
        x + r * Math.cos((i * tau) / (r * 5)),
        y + tilt * r * Math.sin((i * tau) / (r * 5)),
        z,
        c,
      );
  }
  function link(a, b, c = 2) {
    for (let i = 0; i < a.length - 1; i++) edge(a[i], a[i + 1], c, 1.2);
  }
  function ribbon(x, y, w, h, z) {
    for (let j = -7; j <= 7; j++)
      for (let i = 0; i < w; i += 1.8) {
        const a = i / w;
        dot(
          x + i - w / 2,
          y +
            h *
              (Math.sin(a * 6.3 + j * 0.06) * 0.55 +
                Math.sin(a * 3.14) * j * 0.042),
          z + Math.sin(a * 3.14) * j * 0.6,
          j === -6 || j === 6 ? 2 : j === 0 ? 4 : 0,
        );
      }
  }
  function monitor(x, y, z, w, h) {
    box(x, y, z, w, h, 10);
    frame(x, y, z + 1, w - 8, h - 10, 0);
    line(x, y + h / 2, x, y + h / 2 + 12, z, 1);
    line(x - w / 5, y + h / 2 + 12, x + w / 5, y + h / 2 + 12, z, 1);
  }
  function keyboard(x, y, z, w, d) {
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 15; i++) {
        const x1 = x + ((i - 7.4) * w) / 15,
          z1 = z + (r * d) / 6;
        edge(
          [x1, y, z1],
          [x1 + w / 19, y, z1],
          r === 5 && i > 3 && i < 10 ? 2 : 1,
        );
        edge([x1, y, z1], [x1, y, z1 + d / 8], 0);
      }
  }
  function rack(x, y, z, w, h, slots) {
    box(x, y, z, w, h, w * 0.75);
    for (let i = 0; i < slots; i++) {
      let v = y - h / 2 + ((i + 0.5) * h) / slots;
      frame(x, v, z + 2, w - 9, h / slots - 3, i % 4 === 0 ? 1 : 0, 1);
      line(x - w * 0.34, v, x + w * 0.1, v, z + 3, 3);
      for (let k = 0; k < 3; k++)
        dot(x + w * 0.25 + 4 * k, v, z + 4, (i + k) % 3 === 0 ? 2 : 4);
    }
  }
  switch (scene) {
    case "policies":
      for (let i = -1; i <= 1; i++) {
        let x = i * 99,
          z = 40 - Math.abs(i) * 70;
        box(x, 0, z, 87, 130, 8);
        circle(x, -36, z + 2, 12, 2);
        frame(x, -14, z + 2, 36, 12, 0, 6);
        for (let j = 1; j < 5; j++)
          line(
            x - 30,
            j * 11,
            x + 30 - (i + j) * 4,
            j * 11,
            z + 2,
            j === 2 ? 4 : 0,
          );
      }
      break;
    case "enroll":
      // A device serial passes through the enrollment scanner.
      for (let z of [-33, 33]) {
        for (let a of [-1, 1])
          for (let b of [-1, 1])
            link(
              [
                [a * 90, b * 115, z],
                [a * 149, b * 115, z],
                [a * 149, b * 67, z],
              ],
              0,
            );
      }
      frame(0, 0, 0, 203, 117, 1, 15);
      for (let i = -24; i <= 24; i++)
        if (i % 5 !== 0) line(i * 3.4, -34, i * 3.4, 26, 2, i % 3 ? 1 : 4);
      for (let i = 0; i < 8; i++) line(i * 21 - 80, 39, i * 21 - 68, 39, 2, 0);
      for (let j = -2; j <= 2; j++) line(-123, j, 123, j, 22, 2);
      break;
    case "upgrade":
      monitor(0, 0, 0, 270, 170);
      for (let i = -2; i <= 2; i++) {
        const dir = -1;
        link(
          [
            [-38, dir * 8, i],
            [0, dir * 46, i],
            [38, dir * 8, i],
          ],
          2,
        );
        line(i, -dir * 42, i, dir * 42, 3, 2);
      }
      circle(0, 0, 4, 63, 4);

      break;
    case "dock":
      monitor(0, -8, 0, 286, 176);
      for (let i = -4; i <= 4; i++)
        line(-120, i * 6 - 19, 120, i * 6 - 55, 2, 3);
      frame(0, 53, 16, 246, 40, 0, 12);
      for (let i = -3; i <= 3; i++) {
        let d = i === 0 ? 55 : 26;
        frame(
          i * 34,
          53 - (d - 26),
          i === 0 ? 46 : 19,
          d,
          d,
          i === 0 ? 2 : 1,
          d / 4,
        );
        circle(i * 34, 53 - (d - 26), i === 0 ? 48 : 21, d / 4, 4);
      }
      break;
    case "cache":
      // Daily traffic report, one bar per hour.
      for (let i = 0; i < 24; i++) {
        const h = 26 + 135 * Math.sin(i * 0.14) ** 2 + 26 * Math.sin(i * 1.7);
        box(i * 14 - 161, 88 - h / 2, 9, 9, h, 18, i % 5 ? 0 : 4);
      }
      line(-178, 96, 178, 96, 0, 1);
      for (let i = 0; i < 345; i++)
        dot(i - 172, 71 - 155 / (1 + Math.exp((156 - i) * 0.027)), 28, 2);
      break;
    case "district":
      // Nine groups of 200 devices before the district-wide rollout.
      for (let row = -1; row <= 1; row++)
        for (let col = -1; col <= 1; col++) {
          const x = col * 86,
            y = row * 96,
            z = col * col * 16;
          frame(x, y, z, 64, 83, 1, 7);
          frame(x, y, z, 57, 69, 0, 3);
          line(x - 8, y + 38, x + 8, y + 38, z, 4);
        }
      break;
    case "world":
      // Laptops on latitude rings. Set the sampling density explicitly so
      // even the smallest polar rows keep their hinges and keyboard decks.
      for (let row = -5; row <= 5; row++) {
        const lat = row * 0.26,
          r = 142 * Math.cos(lat),
          n = Math.round(r * 0.18);
        for (let j = 0; j < n; j++) {
          const a = (tau * (j + 0.5 * (row % 2))) / n;
          const at = (u, v, w) => [
            (r + w) * Math.sin(a) + u * Math.cos(a),
            135 * Math.sin(lat) + v * Math.cos(lat) + w * Math.sin(lat),
            (r + w) * Math.cos(a) - u * Math.sin(a),
          ];
          const body = [
            at(-11, 7, 0),
            at(-11, -7, 0),
            at(11, -7, 0),
            at(11, 7, 0),
            at(-11, 7, 0),
          ];
          for (let i = 1; i < body.length; i++)
            edge(body[i - 1], body[i], (j + row) % 6 === 0 ? 2 : 1, 2.2);
          edge(at(-12, 8, 6), at(12, 8, 6), 4, 1.8);
        }
      }
      break;
    case "cookbooks": {
      // Dependent cookbooks are bound volumes, with an open recipe at the center.
      const books = [];
      for (let ring = 0; ring < 2; ring++) {
        const count = ring ? 18 : 10;
        for (let i = 0; i < count; i++) {
          const a = (tau * (i + 0.25)) / count;
          const x = (ring ? 170 : 104) * Math.cos(a),
            y = (ring ? 120 : 72) * Math.sin(a),
            z = 33 * Math.sin(a * 3) - ring * 34;
          books.push([x, y, z]);
          const w = ring ? 20 : 27,
            h = ring ? 27 : 36;
          frame(x, y, z, w, h, ring ? 0 : 1, 2);
          line(x - w / 2 + 4, y - h / 2, x - w / 2 + 4, y + h / 2, z, 4);
          line(x - 3, y - 4, x + w / 2 - 3, y - 4, z, 2);
          line(x - 3, y, x + w / 2 - 5, y, z, 1);
        }
      }
      books.forEach((p, i) => {
        const parent =
          i < 10 ? [0, 0, 46] : books[Math.floor(((i - 10) * 10) / 18)];
        edge(parent, p, 3);
        edge(p, books[i < 10 ? (i + 1) % 10 : 10 + ((i - 9) % 18)], 3);
        if (i >= 10)
          edge(p, books[(Math.floor(((i - 10) * 10) / 18) + 1) % 10], 4);
      });
      for (let s of [-1, 1]) {
        for (let k = 0; k < 4; k++)
          link(
            [
              [0, 32, 50 - k * 3],
              [s * 52, 22 + k * 2, 60 - k * 3],
              [s * 52, -33 + k * 2, 60 - k * 3],
              [0, -23, 50 - k * 3],
              [0, 32, 50 - k * 3],
            ],
            k === 0 ? 1 : 0,
          );
        for (let i = 0; i < 6; i++)
          edge(
            [s * 7, -15 + i * 7, 51],
            [s * (42 - (i % 3) * 5), -22 + i * 7, 60],
            i === 0 ? 2 : 1,
          );
      }
      break;
    }
    case "handoff": {
      // Three repositories fan out to independent maintainers and their forks.
      for (let i = -1; i <= 1; i++) {
        const y = i * 66;
        circle(-144, y, 0, 19, 1);
        circle(-144, y, 0, 12, 2);
        link(
          [
            [-125, y, 0],
            [-99, y, 0],
            [-50, i * 24, 24],
            [-32, i * 20, 25],
          ],
          4,
        );
      }
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6,
          b = (tau * (i + 1)) / 6;
        for (let z of [0, 25])
          edge(
            [39 * Math.cos(a), 39 * Math.sin(a), z],
            [39 * Math.cos(b), 39 * Math.sin(b), z],
            z ? 1 : 0,
          );
      }
      for (let i = -2; i <= 2; i++) {
        const hub = [87, i * 44, 32 * Math.cos(i * 2)];
        edge([30, i * 10, 25], hub, 0);
        circle(...hub, 9, 1);
        for (let j = -2; j <= 2; j++) {
          const fork = [
            155 + 14 * Math.cos(j),
            i * 52 + j * 10,
            42 * Math.sin(j + i),
          ];
          edge(hub, fork, 3);
          circle(...fork, 4, 4);
          for (let k = -1; k <= 1; k += 2)
            edge(fork, [fork[0] + 14, fork[1] + k * 4, fork[2] + k * 13], 2);
        }
      }
      break;
    }
    case "engineering":
      // A provisioning conveyor, from a bare board to a configured machine.
      for (let z of [-38, 38]) {
        frame(0, 66, z, 332, 42, 1, 21);
        for (let i = -4; i <= 4; i++) circle(i * 36, 66, z, 13, 0);
      }
      for (let i = -1; i <= 1; i++) {
        let x = i * 109;
        box(x, 0, 21, 88, 76, 42);
        if (i === -1)
          for (let k = -2; k <= 2; k++)
            line(x - 29, k * 10, x + 29, k * 10, 23, 0);
        if (!i) for (let k = 0; k < 3; k++) frame(0, -59 - k * 19, 0, 64, 9, 4);
        if (i === 1)
          link([
            [x - 24, -1, 24],
            [x - 7, 16, 24],
            [x + 24, -17, 24],
          ]);
        circle(x, 66, 39, 6, 2);
      }
      break;
    case "staff":
      // A sixth step for the first L6 individual contributor.
      for (let i = 0; i < 6; i++) {
        const h = 30 + i * 34,
          x = i * 49 - 122;
        box(x, 102 - h / 2, 45, 43, h, 88, i === 5 ? 2 : 0);
        for (let j = 0; j <= i; j++)
          line(x - 14, 87 - j * 34, x + 14, 87 - j * 34, 46, 1);
      }
      link(
        [
          [-156, 44, 52],
          [122, -145, 52],
          [88, -144, 52],
          [122, -145, 52],
          [111, -113, 52],
        ],
        4,
      );
      break;
    case "swift":
      // The rewrite: folded paper swift emerging from lines of source.
      for (let i = -6; i <= 6; i++)
        line(
          -180 + Math.abs(i) * 9,
          i * 13,
          -60 - (i % 3) * 17,
          i * 13,
          -42,
          i % 3 ? 3 : 4,
        );
      for (let s of [-1, 1]) {
        const nose = [153, -26, 0],
          tail = [-86, 27, 0],
          tip = [-94, s * 118, 55],
          fold = [-15, s * 20, 35];
        link([nose, tip, fold, nose, tail, fold], 1);
        for (let i = 1; i < 27; i++) {
          const p = tip.map((v, k) => v + ((fold[k] - v) * i) / 27);
          edge(nose, p, i % 5 ? 0 : 2);
        }
      }
      break;
    case "security":
      for (let i = 0; i < 6; i++) {
        const k = 1 - i * 0.052,
          z = i * 7;
        link(
          [
            [0, -122 * k, z],
            [105 * k, -83 * k, z],
            [96 * k, 18 * k, z],
            [69 * k, 71 * k, z],
            [0, 126 * k, z],
            [-69 * k, 71 * k, z],
            [-96 * k, 18 * k, z],
            [-105 * k, -83 * k, z],
            [0, -122 * k, z],
          ],
          i === 0 ? 1 : 0,
        );
      }
      for (let i = -6; i <= 6; i++)
        link(
          [
            [-56, i, 47],
            [-15, 39 + i, 52],
            [55, -42 + i, 47],
          ],
          4,
        );
      for (let i = -6; i <= 6; i++)
        line(
          -115 + Math.abs(i) * 9,
          i * 15,
          115 - Math.abs(i) * 9,
          i * 15,
          -12,
          3,
        );
      break;
    case "team":
      for (let i = 0; i < 9; i++) {
        let a = (i * tau) / 9,
          x = 148 * Math.sin(a),
          z = 95 * Math.cos(a),
          y = 56 * Math.cos(a);
        circle(x, y - 31, z, 16, i === 0 ? 2 : 1);
        frame(x, y, z, 48, 21, 0, 10);
        edge([x, y + 10, z], [0, 12, 0], 3);
      }
      for (let i = 0; i < 4; i++)
        circle(0, 13 + i * 4, 0, 100, i === 0 ? 4 : 0, 0.44);
      break;
    case "minerals":
      // A graduated mineral concentrate bottle and the cup it goes into.
      for (let y of [-116, -108, -82]) circle(-95, y, 0, 24, 1, 0.25);
      for (let s of [-1, 1])
        link(
          [
            [-95 + s * 24, -116, 0],
            [-95 + s * 24, -82, 0],
            [-95 + s * 48, -58, 0],
            [-95 + s * 48, 91, 0],
          ],
          1,
        );
      for (let y of [-58, 91]) circle(-95, y, 0, 48, 0, 0.25);
      for (let i = 0; i < 11; i++)
        line(-115, 69 - i * 10, i % 2 ? -95 : -78, 69 - i * 10, 33, 4);
      for (let i = 0; i < 6; i++)
        circle(
          68,
          25 + i * 15,
          0,
          77 - i * 5,
          i === 0 || i === 5 ? 1 : 0,
          0.26,
        );
      for (let s of [-1, 1]) line(68 + s * 77, 25, 68 + s * 52, 100);
      circle(145, 56, -5, 32, 1);
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 6; j++)
          circle(68 + i * 18, -107 + j * 22, i * 4, 3, 2);
      break;
    case "releases":
      // Nested release tracks and a rotating scanner.
      for (let i = 1; i <= 5; i++) circle(0, 0, 0, i * 24, i === 5 ? 1 : 3);
      for (let i = 0; i < 12; i++)
        line(
          0,
          0,
          120 * Math.sin((i * tau) / 12),
          120 * Math.cos((i * tau) / 12),
          0,
          3,
        );
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          r = 25 + ((i * 37) % 84);
        circle(
          r * Math.cos(a),
          r * Math.sin(a),
          3,
          i % 4 ? 4 : 8,
          i % 4 ? 4 : 1,
        );
      }
      for (let i = 0; i < 26; i++)
        line(
          0,
          0,
          119 * Math.cos(i * 0.016),
          119 * Math.sin(i * 0.016),
          4,
          i < 24 ? 0 : 2,
        );
      break;
    case "protocol":
      for (let s of [-1, 1]) {
        box(123 * s, 0, 20, 79, 172, 40);
        for (let i = -5; i <= 5; i++) {
          for (let t of [-1, 1])
            line(123 * s + t * 40, i * 15, 123 * s + t * 50, i * 15, 4, 2);
          for (let k = 0; k < 5; k++)
            frame(
              123 * s + k * 11 - 22,
              i * 13,
              21,
              5,
              8,
              (k * i + s) % 3 ? 0 : 4,
              1,
            );
        }
      }
      for (let i = -3; i <= 3; i++)
        link(
          [
            [-73, i * 15, 4],
            [-43, i * 15, 4],
            [-13, i * 23, 4],
            [13, i * 23, 4],
            [43, i * 15, 4],
            [73, i * 15, 4],
          ],
          i % 2 ? 1 : 4,
        );
      break;
    case "buffer":
      for (let i = 0; i < 9; i++) {
        const x = -121 + i * 22,
          z = 50 - i * 12;
        frame(x, 0, z, 64, 121, 1, 6);
        for (let j = -4; j <= 4; j++)
          line(x - 21, j * 11, x + 15 - (j % 3) * 4, j * 11, z, 0);
      }
      for (let i = -2; i <= 2; i++) line(99, i * 12, 175, i * 12, -50, 3);
      for (let i = 0; i < 4; i++) box(96 + i * 22, 0, -46, 12, 12, 12, 2);
      break;
    case "lock":
      for (let r = 44; r < 55; r += 3) circle(0, -32, 0, r, 0);
      box(0, 36, 30, 150, 115, 54);
      circle(0, 22, 31, 13, 2);
      for (let x = -4; x <= 4; x++) line(x, 35, x, 60, 31, 2);
      break;
    case "signal":
      for (let i = 0; i < 4; i++)
        for (let r = 27 + i * 31; r < 34 + i * 31; r += 2)
          for (let a = -0.94; a < 0.94; a += 0.012)
            dot(r * Math.sin(a), 65 - r * Math.cos(a), -i * 6, i === 0 ? 2 : 1);
      circle(0, 65, 0, 9, 2);
      break;
    case "terminal":
      for (let i = 0; i < 3; i++)
        frame(0, 0, -i * 16, 280 - i * 14, 137 - i * 12, i ? 0 : 1, 19);
      {
        for (let x = -97; x <= -95; x++)
          for (let i = 0; i < 3; i++)
            link(
              [
                [x + i * 31, -18, 3],
                [x + 18 + i * 31, 1, 3],
                [x + i * 31, 20, 3],
              ],
              4,
            );
        frame(24, 22, 3, 27, 5, 2, 2);
      }
      break;
    case "welcome":
      box(0, 0, 0, 260, 164, 10);
      for (let x = -110; x <= -80; x += 15) circle(x, -68, 2, 4, 2);
      line(-130, -54, 130, -54, 1, 0);
      {
        for (let i = 0; i < 3; i++) {
          let y = -29 + i * 36;
          frame(-92, y, 4, 23, 23, 1, 6);
          line(-65, y, 94, y, 4, 3);
          line(-65, y, 94 - i * 43, y, 5, i === 2 ? 2 : 4);
          if (i < 2)
            link([
              [-99, y, 5],
              [-94, y + 5, 5],
              [-84, y - 6, 5],
            ]);
        }
      }
      break;
    case "pulse":
      for (let i = -1; i <= 1; i++) {
        circle(-133, i * 51, 0, 10, 4);
        link(
          [
            [-123, i * 51, 0],
            [-95, i * 51, 0],
            [-72, 0, 0],
          ],
          4,
        );
      }
      link(
        [
          [-72, 0, 0],
          [-38, 0, 0],
          [-18, -64, 0],
          [7, 55, 0],
          [29, -18, 0],
          [44, 0, 0],
          [76, 0, 0],
        ],
        4,
      );
      circle(111, 0, 0, 35, 1);
      link([
        [93, 0, 3],
        [107, 14, 3],
        [129, -13, 3],
      ]);
      break;
    case "badge":
      frame(0, 12, 0, 147, 185, 1, 14);
      frame(0, -62, 1, 43, 9, 0);
      link(
        [
          [-13, -62, 3],
          [-68, -126, -8],
        ],
        2,
      );
      link(
        [
          [13, -62, 3],
          [68, -126, -8],
        ],
        2,
      );
      circle(0, -12, 1, 24, 4);
      frame(0, 31, 1, 80, 25, 4, 12);
      for (let x = -48; x < 49; x += 4) line(x, 63, x, 83, 1, x % 3 ? 0 : 2);
      break;
    case "clock":
      circle(0, 0, 0, 105);
      circle(0, 0, -15, 105, 0);
      for (let i = 0; i < 60; i++) {
        let a = (i * tau) / 60,
          x = Math.cos(a),
          y = Math.sin(a),
          r = i % 5 ? 92 : 81;
        line(x * r, y * r, x * 97, y * 97, 0, i % 5 ? 0 : 1);
      }
      link([
        [-45, -29, 4],
        [0, 0, 4],
        [59, -42, 4],
      ]);
      circle(0, 0, 5, 6, 2);
      break;
    case "chat":
      for (let i of [-1, 1]) {
        let x = i * 45,
          y = i * 54,
          z = i * 35;
        frame(x, y, z, 196, 80, i < 0 ? 1 : 4, 17);
        link(
          [
            [x + 56 * i, y + 40, z],
            [x + 75 * i, y + 58, z],
            [x + 75 * i, y + 40, z],
          ],
          i < 0 ? 1 : 4,
        );
        if (i < 0)
          for (let j = -1; j <= 1; j++)
            line(x - 69, y + j * 16, x + 55 - j * j * 22, y + j * 16, z, 0);
        else for (let j = -1; j <= 1; j++) circle(x + j * 26, y, z, 6, 2);
      }
      break;
    case "switch":
      box(0, -76, 55, 130, 39, 110);
      box(0, -31, 17, 39, 40, 34, 2);
      box(0, 10, 59, 146, 36, 118, 0);
      for (let a = 0; a < tau * 6; a += 0.045)
        dot(28 * Math.cos(a), 29 + a * 1.55, 28 * Math.sin(a), 2);
      box(0, 78, 63, 146, 32, 126, 1);
      for (let i of [-1, 1]) box(i * 38, 107, 12, 9, 25, 9, 2);
      break;
    case "orbit":
      for (let i = 0; i < 3; i++) {
        let a = (i * tau) / 3;
        for (let t = 0; t < tau; t += 0.007) {
          let x = 150 * Math.cos(t),
            y = 42 * Math.sin(t);
          dot(
            x * Math.cos(a) - y * Math.sin(a),
            x * Math.sin(a) + y * Math.cos(a),
            85 * Math.sin(t),
            [4, 0, 1][i],
          );
        }
        circle(150 * Math.cos(a), 150 * Math.sin(a), 0, 8, 2);
      }
      for (let i = -30; i <= 30; i += 4)
        circle(0, 0, i, Math.sqrt(961 - i * i), 2);
      break;
    case "bench":
      box(-54, -32, 32, 220, 166, 43);
      frame(-54, -32, 34, 213, 159, 0, 9);
      frame(-54, -38, 36, 190, 128, 1, 9);
      frame(-54, -38, 37, 182, 120, 0, 10);
      for (let j = 0; j < 7; j++)
        line(
          -130,
          -84 + j * 12,
          -56 + ((j * 23) % 62),
          -84 + j * 12,
          40,
          j === 6 ? 2 : 4,
        );
      frame(-54, 10, 40, 150, 9, 0);
      line(-125, 10, -24, 10, 41, 2);
      box(-54, 69, 3, 72, 32, 33);
      box(-54, 86, 33, 132, 7, 90);
      box(117, -16, 21, 90, 207, 130);
      frame(117, -16, 23, 81, 198, 0);
      for (let i = 0; i < 3; i++) frame(117, -94 + i * 17, 25, 68, 14, 1);
      line(88, -94, 126, -94, 26, 2);
      circle(117, -8, 24, 12, 2);
      circle(117, -8, 24, 8, 2);
      for (let i = 0; i < 9; i++) line(89, 25 + i * 5, 145, 25 + i * 5, 25, 0);
      keyboard(-37, 93, 63, 201, 69);
      for (let r = 0; r < 22; r += 2)
        circle(103, 93 - r * 0.5, 101, Math.sqrt(484 - r * r) * 0.7, 0, 0.34);
      break;
    case "laptop":
      box(0, -28, 0, 300, 190, 9);
      frame(0, -28, 2, 288, 176, 0, 7);
      frame(-59, -31, 4, 122, 118, 1);
      circle(-86, -57, 5, 16, 2);
      link(
        [
          [-120, 16, 5],
          [-72, -26, 5],
          [-48, -9, 5],
          [-29, -35, 5],
          [2, 8, 5],
        ],
        4,
      );
      for (let j = 0; j < 8; j++)
        line(
          18,
          -81 + 14 * j,
          116 - (j % 3) * 10,
          -81 + 14 * j,
          4,
          j === 0 ? 2 : 0,
        );
      for (let z = 0; z <= 140; z += 140) line(-150, 69, 150, 69, z, 1);
      for (let x of [-150, 150]) edge([x, 69, 0], [x, 69, 140], 1);
      keyboard(0, 67, 16, 270, 70);
      for (let z of [89, 136]) line(-53, 68, 53, 68, z, 0);
      for (let x of [-53, 53]) edge([x, 68, 89], [x, 68, 136], 0);
      break;
    case "ticket":
      for (let k = 2; k >= 0; k--) {
        const x = 30 * k - 32,
          y = 20 * k - 18,
          z = 45 - 50 * k;
        frame(x, y, z, 268, 192, k ? 0 : 1, 10);
        line(x - 134, y - 65, x + 134, y - 65, z, 0);
        for (let i = 0; i < 3; i++) circle(x - 116 + 14 * i, y - 80, z, 3, 2);
        if (k === 0) {
          for (let i = 0; i < 3; i++) {
            const Y = y - 35 + i * 43;
            frame(x - 98, Y, z, 22, 22, 1);
            line(x - 70, Y - 5, x + 83 - i * 17, Y - 5, z, 1);
            line(x - 70, Y + 5, x + 17 - i * 9, Y + 5, z, 0);
            if (i < 2)
              link([
                [x - 105, Y, z],
                [x - 99, Y + 5, z],
                [x - 90, Y - 5, z],
              ]);
          }
        }
      }
      break;
    case "database":
      for (let k = 0; k < 3; k++) {
        const y = k * 75 - 90;
        for (let i = 0; i <= 53; i += 3)
          circle(0, y + i, 0, 125, i === 0 ? 1 : i === 51 ? 2 : 3, 0.245);
        for (let x of [-125, 125]) line(x, y, x, y + 51, 0, 1);
        for (let i = 0; i < 3; i++) circle(28 + i * 15, y + 55, 10, 3, 4);
      }
      break;
    case "classroom":
      for (let row = 0; row < 3; row++)
        for (let col = -1; col <= 1; col++) {
          const x = col * 130,
            y = row * 73 - 90,
            z = row * 44 - 44;
          monitor(x, y, z, 103, 56);
          for (let k = 0; k < 3; k++)
            frame(
              x - 27 + k * 27,
              y,
              z + 2,
              17,
              18,
              (row + k + col + 2) % 3 === 0 ? 2 : 4,
              4,
            );
        }
      break;
    case "server":
      rack(-79, 0, 0, 147, 230, 9);
      rack(79, 0, 0, 147, 230, 9);
      break;
    case "tablets":
      for (let i = -3; i <= 3; i++) {
        let x = i * 48,
          z = -Math.abs(i) * 40;
        box(x, 0, z, 115, 196, 6);
        frame(x, 0, z, 108, 166, 0);
        circle(x, 90, z, 4, 2);
        if (i === 0)
          for (let row = -2; row <= 2; row++)
            for (let col = -1; col <= 1; col++)
              frame(col * 31, row * 29, 5, 19, 19, row === col ? 2 : 4, 5);
      }
      break;
    case "profile":
      for (let i = 0; i < 8; i++) {
        let a = (i * tau) / 8,
          x = Math.sin(a) * 163,
          y = Math.cos(a) * 126;
        frame(x, y, 0, 24, 36, 1);
        edge([0, 0, 0], [x, y, 0], 3);
      }
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 4; j++) {
          let a = ((i + j * 2) * tau) / 8;
          edge(
            [82 * Math.cos(a), 82 * Math.sin(a), 35 * i],
            [82 * Math.cos(a + tau / 4), 82 * Math.sin(a + tau / 4), 35 * i],
            i ? 1 : 0,
          );
        }
      link([
        [-32, 0, 42],
        [-9, 23, 42],
        [35, -32, 42],
      ]);
      break;
    case "schools":
      for (let i = -1; i <= 1; i++) {
        let x = i * 124;
        box(x, i ? 33 : 9, 0, 122, i ? 94 : 142, 45);
        for (let k = -2; k <= 2; k++)
          for (let j = 0; j < 3; j++)
            if (i || j === 0 || k * k > 1)
              frame(x + k * 22, j * 25 + 4, 2, 12, 16, j === 0 ? 2 : 0, 1);
      }
      frame(0, 55, 3, 42, 50, 1);
      circle(0, -31, 2, 19, 2);
      link([
        [0, -45, 2],
        [0, -31, 2],
        [9, -25, 2],
      ]);
      link(
        [
          [-80, -62, 0],
          [0, -110, 0],
          [80, -62, 0],
        ],
        1,
      );
      break;
    case "package":
      box(0, 47, 86, 165, 121, 172);
      for (let s of [-1, 1]) {
        let x = s * 82;
        link(
          [
            [x, -14, 86],
            [x * 1.92, -46, 86],
            [x * 1.92, -46, -86],
            [x, -14, -86],
          ],
          1,
        );
      }
      for (let i = 0; i < 11; i++) {
        let x = (i - 5) * 8;
        line(x, -150, x, -45, 0, 2);
        link(
          [
            [x - 48, -80, 0],
            [x, -27, 0],
            [x + 48, -80, 0],
          ],
          0,
        );
      }
      for (let i = 0; i < 10; i++)
        line(-10 + i * 2, -10, -10 + i * 2, 101, 89, 2);
      break;
    case "nudge":
      monitor(0, -5, -25, 333, 202);
      frame(0, -7, 5, 239, 124, 1, 7);
      line(-40, -69, -40, 55, 6, 0);
      circle(-81, -19, 7, 22, 1);
      link([
        [-81, -7, 8],
        [-81, -30, 8],
        [-91, -20, 8],
        [-81, -30, 8],
        [-71, -20, 8],
      ]);
      for (let i = 0; i < 6; i++)
        line(
          -25,
          -47 + i * 12,
          98 - (i % 3) * 12,
          -47 + i * 12,
          6,
          i === 0 ? 1 : 0,
        );
      frame(76, 37, 7, 47, 12, 2);
      circle(111, -63, 15, 24, 2);
      line(111, -74, 111, -52, 15, 2);
      break;
    case "key":
      for (let i = -2; i <= 2; i++)
        frame(-35, 0, i * 4, 222, 109, i === 2 ? 1 : 0, 50);
      for (let r = 25; r < 36; r += 2) circle(-87, 0, 10, r, 2);
      box(116, 0, 9, 80, 84, 18, 2);
      frame(113, -21, 10, 17, 12, 0);
      frame(113, 21, 10, 17, 12, 0);
      circle(13, 0, 10, 22, 4);
      break;
    case "seal":
      for (let r of [90, 102, 108]) circle(0, -15, 0, r, r === 90 ? 0 : 1);
      for (let i = 0; i < 48; i++) {
        const a = (i * tau) / 48;
        line(
          108 * Math.cos(a),
          -15 + 108 * Math.sin(a),
          116 * Math.cos(a),
          -15 + 116 * Math.sin(a),
          0,
          0,
        );
      }
      for (let i = -5; i <= 5; i++)
        link([
          [-50, -18 + i, 10],
          [-14, 17 + i, 10],
          [56, -54 + i, 10],
        ]);
      break;
    case "drop":
      for (let j = 0; j < 64; j++) {
        const a = (j * tau) / 64;
        for (let i = 0; i < 122; i++) {
          let u = i / 121,
            r = 91 * Math.sin(Math.pow(u, 1.43) * Math.PI);
          dot(r * Math.cos(a), u * 196 - 126, r * Math.sin(a), j % 7 ? 0 : 4);
        }
      }
      for (let r of [46, 86, 129, 161])
        circle(0, 94, 0, r, r === 86 ? 2 : 4, 0.17);
      break;
    case "devices":
      // Return to the three devices in the original portfolio artwork.
      box(-80, -17, 0, 198, 130, 7);
      frame(-80, -17, 1, 188, 119, 1, 6);
      ribbon(-80, -15, 181, 48, 3);
      for (const x of [-179, 19]) edge([x, 48, 0], [x, 48, 96], 1);
      line(-179, 48, 19, 48, 96, 1);
      keyboard(-80, 46, 10, 179, 56);
      for (const [x, w, h] of [
        [90, 85, 130],
        [168, 39, 80],
      ]) {
        box(x, 48 - h / 2, 0, w, h, 5);
        frame(x, 48 - h / 2, 2, w - 7, h - 9, 1, 5);
        ribbon(x, 48 - h / 2, w - 10, h * 0.24, 4);
      }
      break;
    case "aisle":
      for (let i = 0; i < 5; i++)
        for (let side of [-1, 1])
          rack(side * (77 + i * 21), 0, 120 - i * 92, 62, 198, 11);
      for (let i = -2; i <= 2; i++)
        edge([i * 22, 100, 148], [i * 22, 100, -290], 2);
      break;
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const positions = new Float32Array(count * 4);
  for (let i = 0; i < count; i++)
    positions.set(points[Math.floor((i * points.length) / count)], i * 4);
  return positions;
}

// Each point takes a curved path to its matching point in the next model.
export function renderer(canvas) {
  const ctx = canvas.getContext("2d");
  let from,
    to,
    age = 0,
    phase = 0,
    angle = 0,
    tilt = 0,
    mouse = 0,
    vertical = 0;
  const gold = ["#ac95ff", "#f1ebff", "#ffc058", "#6245bb", "#6edfff"];
  const ink = ["#6032b1", "#261746", "#ac5400", "#ac95cd", "#1873a2"];
  const noise = Float32Array.from(
    { length: count * 3 },
    () => Math.random() - 0.5,
  );
  let w,
    h,
    scale,
    ox,
    oy,
    current,
    story,
    storyTime = 0,
    globeTime = 0;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    let dpr = Math.min(devicePixelRatio, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let stacked = matchMedia("(max-width:800px)").matches;
    ox = w * (stacked ? 0.5 : 0.744);
    oy = h * 0.5;
    scale = Math.min((w * (stacked ? 0.96 : 0.51)) / 440, (h * 0.93) / 340);
  }
  canvas.onpointermove = (e) => {
    let r = canvas.getBoundingClientRect();
    mouse = Math.max(
      -1,
      Math.min(1, (e.clientX - r.left - ox) / (180 * scale)),
    );
    vertical = (e.clientY - r.top - oy) / h;
  };
  canvas.onpointerleave = () => {
    mouse = vertical = 0;
  };
  function draw(dt, still, rate = 1) {
    // Speed up the narrative while idle rotation stays on real time.
    const step = dt * rate;
    age += step;
    if (story) {
      if (!still && age >= 1450) {
        storyTime += Math.min(step, age - 1450) / 1000;
        if (storyTime > 6.15) globeTime += dt / 1000;
      }
      to = story.update(storyTime, still, phase).points;
    }
    if (!still) phase += dt / 1000;
    const light = document.documentElement.dataset.theme === "light";
    const palette = light ? ink : gold;
    const t = still ? 1 : Math.min(1, age / 1450);
    angle += (mouse - angle) * 0.08;
    tilt += (vertical - tilt) * 0.08;
    let yaw =
      -0.27 + (still ? 0 : 0.31 * Math.sin(phase * 0.62) + angle * 0.32);
    if (!still && current === "world") yaw = phase * 0.32 + angle * 0.5;
    const beat = 0.5 + 0.5 * Math.sin(phase * 2);
    const spinX = Math.cos(phase * 1.7),
      spinY = Math.sin(phase * 1.7);
    const slowX = Math.cos(phase * 0.42),
      slowY = Math.sin(phase * 0.42);
    const sweep = (value, speed, extent) =>
      Math.max(
        0,
        1 - Math.abs(value - (((phase * speed) % (extent * 2)) - extent)) / 28,
      );
    if (story) yaw *= 1 - story.spread * 0.55;
    let pitch =
      0.22 + (still ? 0 : 0.115 * Math.cos(phase * 0.62) + tilt * 0.44);
    if (current === "aisle")
      pitch += (0.91 - pitch) * Math.min(1, story.spread * 2);
    const globe = story?.globe ?? 0;
    if (globe) {
      const turn = still ? -0.1 : -0.1 + globeTime * 0.27 + angle * 0.55;
      yaw += (turn - yaw) * globe;
      pitch += (0.14 + (still ? 0 : tilt * 0.25) - pitch) * globe;
    }
    const centerY =
      oy -
      (story ? Math.min(h * 0.06, 26) : 0) +
      (still ? 0 : scale * 5 * Math.sin(phase * 1.1));
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pitch),
      sx = Math.sin(pitch);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    // Many edges have different lengths. Keep a common point budget when morphing.
    for (let j = 0; j < count; j++) {
      const i = j * 4,
        n = noise[j * 3],
        m = noise[j * 3 + 1],
        k = noise[j * 3 + 2];
      const u = Math.max(0, Math.min(1, t * 1.48 - (n + 0.5) * 0.48)),
        q = u * u * (3 - 2 * u),
        wave = 4 * q * (1 - q);
      let x = from[i] + (to[i] - from[i]) * q + wave * (n * 335 - 130);
      let y =
        from[i + 1] +
        (to[i + 1] - from[i + 1]) * q +
        wave * (m * 408 + 45 * Math.sin(x * 0.025));
      let z = from[i + 2] + (to[i + 2] - from[i + 2]) * q + wave * k * 390;
      const c = q < 0.5 ? from[i + 3] : to[i + 3];
      if (c < 0) continue; // Park unlaunched groups without pooling light at the origin.
      // Local movement belongs to the object. Keep its silhouette intact during
      // the particle transition, and leave reduced-motion views fully assembled.
      let glow = 0;
      if (!still && q > 0) {
        switch (current) {
          case "bench":
            if (z === 41) x = -125 + (x + 125) * (0.85 + 0.5 * beat);
            if (z === 40) glow = sweep(y, 67, 100);
            if (c === 2 && x > 80) glow = beat;
            break;
          case "laptop":
            if (z === 5 && c === 2) y -= q * 12 * beat;
            if (z === 4 && x > 12) glow = sweep(y, 85, 115);
            break;
          case "ticket":
            x += q * 14 * Math.sin(phase * 1.6 + z * 0.038);
            if (c === 2) glow = sweep(y, 80, 95);
            break;
          case "database":
            if (c === 2) glow = sweep(x, 115, 155);
            y *= 1 + q * 0.055 * beat;
            break;
          case "classroom":
            if (c === 4 || c === 2 || c === 0)
              glow = sweep(x + Math.round(y / 73) * 63, 120, 270);
            break;
          case "policies":
            if (Math.abs(x) < 45) z += q * 32 * beat;
            else z -= q * 20 * beat;
            if (c === 4) glow = beat;
            break;
          case "server":
            if (c === 2 || c === 4)
              glow =
                0.5 + 0.5 * Math.sin(Math.round(y / 8) * 8 + phase * 6 + x);
            else if (z > 0) glow = sweep(x < 0 ? y : -y, 90, 160);
            break;
          case "upgrade":
            if (c === 2) y -= q * 15 * Math.sin(phase * 2.7);
            if (c === 4) glow = sweep(-y, 96, 100);
            break;
          case "tablets":
            x *= 1 + q * 0.13 * Math.cos(phase * 1.55);
            if (z < 0) z *= 1 + q * 0.22 * Math.sin(phase * 1.55);
            break;
          case "profile":
            if (c === 3) glow = sweep(Math.sqrt(x * x + y * y), 85, 200);
            if (c === 2) z += q * 17 * beat;
            break;
          case "schools":
            if (z === 2 && y > -7)
              glow = Math.max(
                0,
                Math.sin(
                  Math.round(x / 22) * 0.9 +
                    Math.round(y / 25) * 2 -
                    phase * 1.8,
                ),
              );
            break;
          case "dock":
            if (z >= 19) {
              const lift = Math.max(
                0,
                1 - Math.abs(Math.round(x / 34) - 3 * Math.sin(phase * 1.2)),
              );
              y -= q * lift * 16;
              glow = lift;
            }
            break;
          case "cache":
            if (c !== 2 && y <= 88)
              y =
                88 +
                (y - 88) *
                  (1 +
                    q *
                      0.13 *
                      Math.sin(phase * 2 + Math.round((x + 161) / 14)));
            glow = sweep(x, 115, 203);
            break;
          case "district":
            glow = sweep(x + y * 0.3, 92, 220);
            break;
          case "engineering":
            if (c === 4 && y < 0) y += q * 19 * beat;
            else if (y > 42) glow = sweep(x, 145, 188);
            break;
          case "enroll":
            if (z === 22) y += q * 52 * Math.sin(phase * 2);
            else if (z === 2)
              glow = Math.max(
                0,
                1 - Math.abs(y - 52 * Math.sin(phase * 2)) / 15,
              );
            break;
          case "package":
            if (z === 0 && y < -25) y += q * 27 * beat;
            if (z === 89) glow = sweep(y, 112, 130);
            break;
          case "cookbooks": {
            const radius = Math.sqrt(x * x + 1.75 * y * y);
            const pulse = Math.max(
              0,
              1 - Math.abs(radius - ((phase * 85) % 220)) / 30,
            );
            glow = pulse;
            z += q * (radius < 68 ? 6 * beat : 13 * pulse);
            break;
          }
          case "staff":
            if (c === 4) glow = sweep(x, 126, 188);
            else {
              const step = Math.round((x + 122) / 49);
              glow = Math.max(0, 1 - Math.abs(step - (((phase * 2) % 8) - 1)));
              y -= q * glow * 9;
            }
            break;
          case "world":
            glow = Math.max(0, Math.cos(phase * 2 - y * 0.035)) ** 6;
            break;
          case "lock":
            if (z === 0 && c === 0) y -= q * 17 * beat;
            if (c === 2) glow = 1 - beat;
            break;
          case "nudge":
            if (z === 15) {
              const bounce = Math.max(0, Math.sin(phase * 3)) ** 4;
              y -= q * 15 * bounce;
              glow = bounce;
            }
            break;
          case "signal":
            glow = sweep(65 - y, 97, 180);
            break;
          case "handoff":
            glow = sweep(x - 12 * Math.sin(y * 0.055), 144, 211);
            if (x > 140) z += q * 14 * Math.sin(phase * 2 + y * 0.06);
            break;
          case "swift":
            if (z === -42) glow = sweep(x, 180, 200);
            else {
              z += q * Math.abs(y) * 0.29 * Math.sin(phase * 2.8);
              x += q * 13 * Math.sin(phase * 1.4);
            }
            break;
          case "welcome":
            if (z === 5 && y > 35)
              x = -65 + (x + 65) * (1 + q * (beat - 0.5) * 1.6);
            if (c === 2) glow = beat;
            break;
          case "security":
            glow = sweep(y + Math.abs(x) * 0.35, 100, 165);
            if (c === 4) z += q * 10 * beat;
            break;
          case "aisle":
            glow = globe
              ? c === 4
                ? sweep(x + y * 0.3, 105, 175)
                : 0
              : sweep(z + Math.abs(x) * 0.23, 185, 315);
            break;
          case "key":
            if (c === 4) {
              x = 13 + (x - 13) * (1 + q * 0.25 * beat);
              y *= 1 + q * 0.25 * beat;
              glow = beat;
            }
            break;
          case "terminal":
            if (z === 3 && c === 2) {
              x += q * 21 * Math.floor(beat * 4);
              glow = 0.5 + 0.5 * Math.sin(phase * 9);
            }
            break;
          case "pulse":
            if (c === 4) y *= 1 + q * 0.22 * Math.sin(phase * 4);
            glow = sweep(x, 165, 185);
            break;
          case "seal":
            if (c === 0)
              glow = Math.max(0, (x * spinX + (y + 15) * spinY) / 116) ** 6;
            if (c === 2) z += q * 18 * (1 - beat) ** 4;
            break;
          case "team":
            if (c === 3) glow = sweep(-Math.sqrt(x * x + z * z), 90, 160);
            else if (c === 1 || c === 2)
              glow = Math.max(0, (x * spinX + z * spinY) / 140) ** 3;
            break;
          case "drop":
            if (y > 60) {
              y += 4 * Math.cos(x * 0.043 - phase * 3) * q;
              glow = sweep(Math.abs(x), 94, 170);
            } else y += q * 9 * beat;
            break;
          case "minerals":
            if (c === 2)
              y += q * (((y + 120 + phase * 48 + x * 0.5) % 132) - 120 - y);
            if (c === 0 && x > 0) glow = sweep(-y, 45, 100);
            break;
          case "releases":
            if (z === 4) {
              const dx = x * spinX - y * spinY;
              y += q * (x * spinY + y * spinX - y);
              x += q * (dx - x);
            }
            if (z === 3) glow = Math.max(0, (x * spinX + y * spinY) / 95) ** 2;
            break;
          case "badge":
            if (z === 1 && y >= 63) glow = sweep(x, 100, 72);
            else if (z === 1) glow = sweep(-y, 77, 65) * 0.5;
            break;
          case "protocol":
            glow = sweep(Math.round(y / 18) % 2 ? x : -x, 145, 185);
            if (Math.abs(x) < 70) z += q * 9 * Math.sin(x * 0.07 + phase * 4);
            break;
          case "buffer":
            if (c === 2) x += q * ((phase * 42) % 22);
            else if (x < 90) {
              z += q * 12 * Math.sin(phase * 2 - z * 0.04);
              glow = sweep(-z, 68, 97);
            }
            break;
          case "clock":
            if (z === 4) {
              const a = x < 0 ? slowX : spinX,
                b = x < 0 ? slowY : spinY,
                dx = x * a - y * b;
              y += q * (x * b + y * a - y);
              x += q * (dx - x);
            }
            break;
          case "chat":
            if (c === 2)
              y -= q * 12 * Math.max(0, Math.sin(phase * 4 - x * 0.06));
            if (c === 0) glow = sweep(x, 135, 140);
            break;
          case "switch": {
            const press = q * 18 * Math.max(0, Math.sin(phase * 2.9)) ** 3;
            if (y < -9) y += press;
            else if (c === 2) y += (press * (58 - y)) / 29;
            break;
          }
          case "devices":
            if (c === 4 || c === 2) {
              glow = sweep(x, 130, 204);
              y += q * 3 * Math.sin(x * 0.04 - phase * 2);
            }
            break;
          case "orbit":
            if (c !== 2 || Math.abs(x) + Math.abs(y) > 60) {
              const dx = x * slowX - y * slowY;
              y += q * (x * slowY + y * slowX - y);
              x += q * (dx - x);
            } else z += q * 17 * Math.cos(x * 0.025 + phase * 2);
            break;
        }
      }
      const X = x * cy + z * sy,
        Z = z * cy - x * sy,
        Y = y * cx + Z * sx;
      const f = (scale * (story ? 0.91 : 1) * 830) / (830 - Z * cx + y * sx);
      const flare = Math.min(1, glow * q);
      ctx.fillStyle = palette[flare > 0.7 ? 2 : c];
      ctx.globalAlpha =
        Math.min(1, (c === 3 ? 0.26 : 0.66) + m * 0.31 + flare * 0.48) *
        (1 - wave * 0.45);
      if (globe) {
        const depth = Z * cx - y * sx;
        ctx.globalAlpha *=
          1 - globe + globe * Math.max(0.06, Math.min(1, (depth + 25) / 60));
      }
      const bright =
        current === "aisle" || current === "database" || current === "server";
      const size = Math.max(
        0.96,
        f * ((bright ? 1.7 : 1.14) + k * 0.7 + flare * 0.95),
      );
      if (bright && (c === 2 || c === 4) && (!story || story.spread < 0.05)) {
        ctx.globalAlpha *= 0.14;
        ctx.fillRect(
          ox + X * f - size,
          centerY + Y * f - size,
          size * 3,
          size * 3,
        );
        ctx.globalAlpha = 0.96;
      }
      ctx.fillRect(ox + X * f, centerY + Y * f, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (globe > 0.5)
      drawHubs(
        ctx,
        palette,
        ox,
        centerY,
        scale * 0.91,
        cy,
        sy,
        cx,
        sx,
        (globe - 0.5) * 2 * t,
        still ? 0 : phase,
      );
    if (story && t > 0.65) {
      ctx.font =
        "600 " +
        Math.min(17, Math.max(11, h * 0.044)) +
        "px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = palette[2];
      ctx.globalAlpha = (t - 0.65) / 0.35;
      ctx.fillText(story.label, ox, oy + Math.min(h * 0.43, scale * 174));
      ctx.globalAlpha = 1;
    }
  }
  return {
    draw,
    resize,
    set(scene) {
      current = scene;
      from = to;
      to = model(scene);
      story = scaleStory(scene, to);
      storyTime = 0;
      globeTime = 0;
      if (story) to = story.update(0, false).points;
      age = from ? 0 : 1500;
      from ??= to;
    },
  };
}
