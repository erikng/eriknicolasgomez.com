import { preview, bindPreviews } from "./previews.js";
const canvas = document.querySelector("canvas"),
  gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
const motion = matchMedia("(prefers-reduced-motion: reduce)"),
  tabs = [...document.querySelectorAll("[role=tab]")];
let seed = 253,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
let cloud = [],
  shapes = [],
  N = 36000;
function pt(x, y, z, c = 0) {
  cloud.push([x, y, z, c]);
}
function segment(a, b, c, step = 1.8) {
  let n = Math.ceil(Math.hypot(...a.map((v, i) => b[i] - v)) / step);
  for (let i = 0; i < n; i++)
    pt(...a.map((v, k) => v + ((b[k] - v) * i) / n), c);
}
function quad(a, b, c, d, color, step) {
  segment(a, b, color, step);
  segment(b, c, color, step);
  segment(c, d, color, step);
  segment(d, a, color, step);
}
function save() {
  let pts = cloud.sort((a, b) => a[0] - b[0]);
  let arr = new Float32Array(4 * N);
  for (let i = 0; i < N; i++)
    arr.set(pts[Math.floor((i * pts.length) / N)], i * 4);
  shapes.push(arr);
  cloud = [];
}
function device(x, y, w, h, ry, rx, depth, kind) {
  function pos(u, v, z = 0) {
    let t = v * cos(rx) - z * sin(rx),
      k = v * sin(rx) + z * cos(rx);
    return [
      x + u * cos(ry) + k * sin(ry),
      y + t,
      k * cos(ry) - u * sin(ry) + depth,
    ];
  }
  function round(w, h, r, z, color) {
    for (let i = 0; i < 4; i++) {
      let a = (pi * i) / 2,
        xx = (w / 2 - r) * [1, -1, -1, 1][i],
        yy = (h / 2 - r) * [1, 1, -1, -1][i],
        q = 0;
      for (; q < 22; q++)
        pt(
          ...pos(
            xx + r * cos(a + (q * pi) / 44),
            yy + r * sin(a + (q * pi) / 44),
            z,
          ),
          color,
        );
      segment(
        pos(xx + r * cos(a), yy + r * sin(a), z),
        pos(
          (i % 2 ? -xx : xx) + r * cos(a),
          (i % 2 ? yy : -yy) + r * sin(a),
          z,
        ),
        color,
        1.5,
      );
    }
  }
  let r = kind === 2 ? 18 : 12;
  round(w, h, r, 0, 1);
  round(w - 4, h - 4, r - 2, -5, 0.4);
  round(w - 13, h - 13, r - 5, 1, 0.95);
  for (let j = 0; j < 36; j++) {
    for (let u = -w / 2 + 10; u < w / 2 - 9; u += 2.5) {
      let X = x + u,
        V =
          27 * sin(X * 0.012 + j * 0.045) +
          15 * sin(X * 0.021 - j * 0.069) +
          8 * cos(X * 0.005) +
          1.65 * (j - 18);
      if (Math.abs(V - y) < h / 2 - 12)
        pt(
          ...pos(u, V - y, 2 + 7 * sin(u * 0.012 + j * 0.08)),
          j % 10 === 0 ? 2 : 0,
        );
    }
  }
  for (let i = 0; i < Math.floor((w * h) / 180); i++)
    pt(...pos((rand() - 0.5) * (w - 16), (rand() - 0.5) * (h - 17), 1), -0.5);
  if (kind === 0) {
    let Y = h / 2;
    let base = (i, j, z = 0) => pos(i, Y + j * 0.21 + z, j);
    for (let v of [0, 6])
      quad(
        base(-w / 2, 0, v),
        base(w / 2, 0, v),
        base(w / 2, 154, v),
        base(-w / 2, 154, v),
        1,
      );
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 14; i++) {
        let x = -w * 0.455 + i * w * 0.065,
          y = j * 17 + 10;
        quad(
          base(x, y),
          base(x + 20, y),
          base(x + 20, y + 12),
          base(x, y + 12),
          0.44,
          3,
        );
      }
    quad(base(-63, 103), base(63, 103), base(63, 144), base(-63, 144), 0.9);
    segment(pos(-22, -h / 2 + 10), pos(22, -h / 2 + 10), 1);
  } else {
    segment(pos(-w * 0.18, h / 2 - 13), pos(w * 0.18, h / 2 - 13), 0.85);
    if (kind === 2) segment(pos(-13, -h / 2 + 13), pos(13, -h / 2 + 13), 1);
  }
}
device(-193, -18, 410, 246, -0.25, -0.065, -10, 0);
device(137, -5, 194, 268, 0.22, 0.02, 5, 1);
device(346, 43, 99, 201, 0.32, 0.02, 22, 2);
save();
function finger() {
  for (let k = 0; k < 28; k++) {
    let r = 4 + k * 4.8,
      base = -37 + k * 0.72;
    function ridge(u, v, t) {
      if (
        (k % 6 === 2 && Math.abs(t - 0.65) < 0.055) ||
        (k % 7 === 0 && Math.abs(t - 0.26) < 0.06) ||
        (k % 5 === 3 && Math.abs(t - 0.85) < 0.072)
      )
        return;
      let x = u + 6 * sin(v * 0.026) + 5 * cos(u * 0.02 + v * 0.021),
        y = v + 6 * sin(u * 0.032) + 4 * cos(0.03 * v + u * 0.01);
      let z = 35 * cos(x * 0.011) * cos(y * 0.007);
      pt(x - 0.2 * y, y + 0.2 * x, z, k % 9 === 3 ? 2 : k % 4 === 1 ? 0.8 : 0);
    }
    for (let a = 0; a < pi; a += 1.48 / r)
      ridge(-r * cos(a), base - r * 1.12 * sin(a), a / pi);
    for (let side of [-1, 1]) {
      let L = 174 - r * 0.54 + 10 * sin(k * 1.7 + side);
      for (let j = 0; j < L; j += 1.55) {
        let h = j / 177;
        let x =
          side * r * (1 - 0.17 * h * h) +
          sin(h * 5) * 10 -
          30 * h * h +
          side * 15 * h * h;
        if (k === 0 && side === 1 && h > 0.18) continue;
        ridge(x, base + j, j / L + side * 0.1);
      }
    }
  }
  for (let side of [-1, 1])
    for (let k = 0; k < 16; k++)
      for (let j = 0; j < 95; j++) {
        let u = j / 95,
          x = side * (195 + u * 244),
          y = (k - 8) * 10 + sin(u * 6 + k * 0.13) * 22;
        if (rand() > 0.68 + u * 0.26)
          pt(x, y, 20 * sin(k + u), j % 32 === 0 ? 2 : -0.5);
      }
}
finger();
save();
function switchModel() {
  function iso(x, y, z) {
    return [(x - z) * 0.85, y + (x + z) * 0.315, (x + z) * 0.69 - y * 0.25];
  }
  function box(y, w, h, t, color) {
    for (let i = 0; i < 4; i++) {
      let face = (a, b) => {
        let l = w + t * b;
        return iso(
          l * (a * cos((i * pi) / 2) - sin((i * pi) / 2)),
          y + h * b,
          l * (cos((i * pi) / 2) + a * sin((i * pi) / 2)),
        );
      };
      quad(face(-1, 0), face(1, 0), face(1, 1), face(-1, 1), color, 1.2);
      for (let j = 0; j < 13; j++)
        segment(face(-1, j / 13), face(1, j / 13), j % 4 === 0 ? 0.52 : 0, 3);
    }
  }
  box(-130, 62, 47, 22, 1);
  box(-20, 32, 28, 0, 2);
  box(63, 82, 40, 0, 1);
  box(103, 68, 18, 0, 0.8);
  for (let a = 0; a < pi * 10; a += 0.024)
    pt(...iso(24 * cos(a), 8 + a * 1.7, 24 * sin(a)), 2);
  for (let k of [-1, 1])
    for (let j = 0; j < 7; j++)
      segment(iso(k * 41 + j, 120, 0), iso(k * 41 + j, 148, 0), 2);
  for (let s of [-1, 1])
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 80; j++) {
        let a = j / 80;
        if (rand() > 0.71 + a * 0.23)
          pt(
            s * (165 + a * 270),
            18 * sin(a * 8 + i * 0.1) + (i - 16) * 6,
            0,
            -0.5,
          );
      }
  save();
}
switchModel();
// The perspective of the aisle comes from depth, not a screen-space scale.
function aisle() {
  for (let i = 0; i < shapes[1].length; i += 16) {
    let f = shapes[1];
    pt(
      f[i] * 0.46,
      f[i + 1] * 0.46,
      f[i + 2] * 0.4 - 80,
      f[i + 3] === 2 ? 2 : 0.42,
    );
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 6; row++) {
      let z = 108 - row * 120;
      function pos(u, v, d = 0) {
        return [side * (126 + u * 180), v, z - u * 100 - d];
      }
      for (let u of [0, 1])
        quad(
          pos(u, -151),
          pos(u, 151),
          pos(u, 151, 112),
          pos(u, -151, 112),
          0.46,
          3.4,
        );
      quad(pos(0, -151), pos(1, -151), pos(1, 151), pos(0, 151), 1, 2.2);
      for (let k = 0; k < 18; k++) {
        let y = k * 16 - 140;
        segment(pos(0.025, y), pos(0.97, y), k % 5 === 0 ? 0.77 : 0.25, 3);
        for (let n = 0; n < 6; n++)
          pt(...pos(0.08 + n * 0.038, y + 7), rand() > 0.65 ? 3 : 0);
        for (let n = 0; n < 12; n++) pt(...pos(0.45 + n * 0.04, y + 7), -0.5);
        segment(pos(0, y, 8), pos(0, y, 75), -0.5, 6);
      }
      segment(pos(0.02, -148), pos(0.02, 148), 2, 3);
    }
    for (let x of [18, 76, 114])
      for (let y of [-155, 155])
        segment([x * side, y, 120], [x * side, y, -680], x === 76 ? 2 : 0.6, 3);
    for (let z = 120; z > -700; z -= 68)
      for (let y of [-155, 155])
        segment([0, y, z], [114 * side, y, z], 0.15, 3);
    for (let k = 0; k < 9; k++)
      for (let t = 0; t < 1; t += 0.005) {
        let a = pi * t;
        pt(
          side * (102 + 250 * t),
          -141 - 25 * sin(a) + k * 1.9,
          20 - 350 * t,
          k % 4 === 0 ? 2 : 0,
        );
      }
  }
  save();
}
aisle();
function brew() {
  const x0 = -189;
  function around(y, r, a, c) {
    pt(x0 + r * cos(a), y + sin(a) * r * 0.205, r * sin(a), c);
  }
  function rim(y, r, c) {
    for (let a = 0; a < pi * 2; a += 1.2 / r) around(y, r, a, c);
  }
  for (let [y, r, c] of [
    [-128, 112, 1],
    [-121, 111, 0.48],
    [-18, 34, 1],
    [-12, 77, 1],
    [-6, 76, 0.6],
    [0, 52, 1],
    [17, 46, 0.6],
    [127, 95, 1],
    [134, 89, 1],
    [73, 76, 2],
  ])
    rim(y, r, c);
  for (let k = 0; k < 41; k++) {
    let a = (k * 2 * pi) / 41;
    for (let j = 0; j < 76; j++) {
      let t = j / 76;
      around(-120 + 101 * t, 109 - 74 * t, a + t * 0.55, k % 5 === 0 ? 0.7 : 0);
      around(126 - 108 * t, 95 - 49 * t, a, k % 7 === 1 ? 0.6 : -0.5);
    }
  }
  for (let j = 0; j < 12; j++)
    rim(76 + j * 4, 75 + j * 1.6, j % 4 === 0 ? 2 : 0);
  for (let a = -pi / 2; a <= pi / 2; a += 0.018)
    for (let r of [43, 51])
      pt(x0 + 67 + r * cos(a) + sin(a) * 21, 65 + r * sin(a), 6, 0.97);
  for (let i = 0; i < 115; i++) pt(x0 + rand() * 5 - 2, rand() * 65, 0, 3);
  for (let i = 0; i < 480; i++) {
    let t = rand();
    pt(
      x0 + sin(t * 7) * 14 + ((i % 3) - 1) * 36 + rand() * 3,
      -103 - t * 81,
      15,
      -0.5,
    );
  }
  device(137, -5, 194, 268, 0.22, 0.02, 5, 1);
  device(346, 43, 99, 201, 0.32, 0.02, 22, 2);
  save();
}
brew();

const vertex = `precision highp float;
attribute vec4 from,to;attribute vec3 noise;
uniform float lightMode,strengthScale,device,t,mixVal,ratio,scale,mobile,cur,still;uniform vec2 mouse;
varying vec4 color;
void main(){
float q=smoothstep(noise.y*.22,.78+noise.y*.22,mixVal),s=sin(q*3.14159);
vec3 p=mix(from.xyz,to.xyz,q);float c=mix(from.w,to.w,q);
p+=s*vec3((noise.x-.5)*250.,(noise.y-.5)*310.,(noise.z-.5)*350.);
if(c<.1 && c>-.1)p.y+=device*8.*sin(p.x*.013+t*1.65+p.y*.025);
float yaw=(mouse.x*.00032+.043*sin(t*.6))*(1.-still)+s*.35;
float pitch=(mouse.y*.0005+.022*cos(t*.72))*(1.-still);
p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*p.yz;
float dist=length(p.xy-mouse);
float pulse=exp(-.00019*dist*dist)*cur*(1.-still);
float halo=exp(-.000092*dist*dist)*cur*(1.-still);
float wave=sin(.10*dist-t*5.+noise.z*.5);
p.xy+=pulse*(p.xy-mouse)*.52+halo*(noise.xy-.5)*vec2(48.,64.)*(.64+.36*wave);
p.xy+=halo*vec2(sin(noise.z*18.+t*3.),cos(noise.z*29.+t*2.))*13.;
p.z+=pulse*(35.+noise.z*96.);
if(c>2.9)p.y+=sin(t*2.+noise.x*17.)*1.35;
float scan=pow(max(0.,cos(p.x*.009-t*1.18+p.y*.004)),22.);
float f=1000./(1000.-p.z);
gl_Position=vec4((p.x+21.*device)*scale*f,-p.y*scale*ratio*f,0.,1.);
vec3 a=mix(vec3(.25,.13,.78),vec3(.69,.58,1.),.5+.5*sin(p.x*.015+p.y*.012+t*.4));
if(c>.05)a=mix(a,vec3(.94,.93,1.),min(c,1.));if(c>1.25)a=vec3(1.,.65,.13);if(c>2.9)a*=.48+2.3*pow(abs(sin(t*1.6+noise.y*41.)),8.);
a=mix(a,vec3(1.,.77,.35),max(pulse,scan*.54));float strength=c<-.1?.18:c>.72?.88:.51;
// Dark mode adds light. On a light surface, layer violet ink and amber highlights.
if(lightMode>.5){
  a=mix(vec3(.34,.13,.74),vec3(.10,.05,.25),clamp(c,0.,1.));
  a=mix(a,vec3(.77,.34,.015),c>1.25?1.:max(pulse,scan*.62));
  strength*=1.38;
}
color=vec4(a,strengthScale*(strength+scan*.25+pulse*.32)*(.65+noise.z*.42)*(1.-s*.52));
gl_PointSize=(1.44+noise.x*.87+scan*.8+pulse*1.9+step(2.9,c)*1.75)*mobile*f;
}`;
const fragment = `precision mediump float;varying vec4 color;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.15,.5,r)));}`;
let index = 0,
  target = 0,
  time = 0,
  last = 0,
  start = -9999,
  point = [0, 0],
  desired = [0, 0],
  cur = 0,
  present = 0,
  paused = motion.matches,
  frame = 0,
  unit = 1,
  width = 0,
  height = 0;
const pause = document.querySelector("#pause"),
  stage = document.querySelector(".stage");
let render, bind;
if (gl) {
  let program = gl.createProgram();
  for (let [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    let sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffers = {};
  function set(name, arr, size = 4) {
    let n = gl.getAttribLocation(program, name);
    let buf = (buffers[name] ??= gl.createBuffer());
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(n);
    gl.vertexAttribPointer(n, size, gl.FLOAT, false, 0, 0);
  }
  set("noise", Float32Array.from({ length: N * 3 }, rand), 3);
  bind = () => {
    set("from", shapes[index]);
    set("to", shapes[target]);
  };
  bind();
  gl.enable(gl.BLEND);

  const loc = {};
  for (let name of [
    "lightMode",
    "strengthScale",
    "device",
    "t",
    "mixVal",
    "ratio",
    "scale",
    "mobile",
    "cur",
    "still",
    "mouse",
  ])
    loc[name] = gl.getUniformLocation(program, name);
  render = (q) => {
    const light = document.documentElement.dataset.theme === "light";
    // Keep the alpha of fine ink strokes linear on a light background.
    if (light)
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA,
      );
    else gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (let [k, v] of Object.entries({
      lightMode: +light,
      strengthScale: Math.min(1, Math.max(0.29, unit * 1.28 - 0.18)),
      device: (index === 0 ? 1 - q : 0) + (target === 0 ? q : 0),
      t: time,
      mixVal: q,
      scale: (unit * 2) / width,
      ratio: width / height,
      mobile: (Math.max(0.72, unit) * canvas.width) / width,
      cur,
      still: +paused,
    }))
      gl.uniform1f(loc[k], v);
    gl.uniform2f(loc.mouse, ...point);
    gl.drawArrays(gl.POINTS, 0, N);
  };
} else {
  const ctx = canvas.getContext("2d");
  bind = () => {};
  render = (q) => {
    const light = document.documentElement.dataset.theme === "light";
    let r = canvas.width / width;
    ctx.setTransform(
      r * unit,
      0,
      0,
      r * unit,
      canvas.width / 2,
      canvas.height / 2,
    );
    ctx.clearRect(-1200, -800, 2400, 1600);
    for (let i = 0; i < N * 4; i += 8) {
      let a = shapes[index],
        b = shapes[target],
        x = a[i] * (1 - q) + b[i] * q,
        y = a[i + 1] * (1 - q) + b[i + 1] * q,
        c = b[i + 3];
      ctx.fillStyle = light
        ? c > 1
          ? "#b45309"
          : c > 0.5
            ? "#25174c"
            : "#6244bbaa"
        : c > 1
          ? "#ffc14c"
          : c > 0.5
            ? "#e6e0ff"
            : "#8963e6aa";
      ctx.fillRect(x, y, 1.7, 1.7);
    }
  };
  paused = true;
  pause.hidden = true;
}
new MutationObserver(wake).observe(document.documentElement, {
  attributeFilter: ["data-theme"],
});
let visible = true;
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible) wake();
}).observe(stage);
function tick(now) {
  frame = 0;
  let dt = Math.min(50, now - last);
  last = now;
  if (!paused) time += dt * 0.001;
  point = point.map((v, i) => v + (desired[i] - v) * 0.11);
  cur += (present - cur) * 0.15;
  if (paused) start = -9999;
  let q = paused ? 1 : Math.max(0, Math.min(1, (now - start) / 1250));
  render(q);
  screens(q, dt);
  if (q === 1) index = target;
  if (!paused && visible) wake();
}
function wake() {
  if (!frame) frame = requestAnimationFrame(tick);
}
function resize() {
  let r = canvas.getBoundingClientRect();
  width = r.width;
  height = r.height;
  let d = Math.min(devicePixelRatio, 2);
  canvas.width = width * d;
  canvas.height = height * d;
  unit = Math.min(width / 1010, height / 422);
  wake();
}
new ResizeObserver(resize).observe(stage);
resize();
const $ = (s) => document.querySelector(s),
  mac = $("#mac"),
  pad = $("#pad"),
  phone = $("#phone"),
  win = $("#window"),
  dock = $("#dock"),
  zoom = $("#zoom");
const projects = [
  [
    "InstallApplications",
    "install",
    "https://github.com/macadmins/installapplications",
    "I wrote InstallApplications at Pinterest. When we needed to add an app to Mac setup, we could change the list on the server and leave the installer alone.",
    "Enrollment · Installing packages",
  ],
  [
    "UMAD",
    "U",
    "https://github.com/macadmins/umad",
    "At Uber we had to enroll Macs that people were already using. I wrote UMAD to walk them through it. You can probably guess how it got its name.",
    "Device management · Enrollment approved",
  ],
  [
    "hello",
    "hello",
    "https://github.com/erikng/hello",
    "Is setup stuck, or is Xcode still installing? I built hello, a SwiftUI prototype, so you can see what your new Mac is doing.",
  ],
  [
    "Nudge",
    "nudge",
    "https://github.com/macadmins/nudge",
    "If your Mac keeps reminding you to update, you may have met Nudge. That one’s partly my fault. Sorry, not sorry!",
  ],
  [
    "gnes",
    "G",
    "https://blog.eriknicolasgomez.com/2022/03/16/Introducing-gnes-Reverse-engineering-the-NetworkExtension-API/",
    "A Mac can load a network extension and still leave it disabled. I wrote gnes because I needed to know if the network filter was actually on.",
    "Network extension status · Enabled",
  ],
  [
    "Mac Admins Python",
    "Py",
    "https://github.com/macadmins/python",
    "Apple removed /usr/bin/python in macOS 12.3. I worked on Mac Admins Python so admins could count on having a signed copy of Python 3 in a known location.",
    "Managed Python · Interpreter installed",
  ],
];
const icons = {
  U: "/umad.png",
  G: "/gnes.png",
  Py: "/macadminspython.png",
  hello: "/hello.png",
  install: "/install.png",
  nudge: "/nudge.png",
  bloom: "/bloom.png",
  water: "/water.png",
  fff: "/fff.png",
};
function icon(k) {
  return icons[k]
    ? '<img alt="" src="' + icons[k] + '">'
    : "<span class=ico aria-hidden=true>" + k + "</span>";
}
const links = (url, name) => '<a href="' + url + '">' + name + "</a>";
let selected = 0,
  sub = 3,
  auto = true,
  elapsed = 0,
  shown = false;
dock.innerHTML = projects.map((p) => icon(p[1])).join("");
// Simulated versions only. Calendar months follow the visitor's local time.
function demoVersion(date) {
  return [27 + date.getFullYear() - 2026, date.getMonth() + 1].join(".");
}
function nudgeDates(now = new Date()) {
  let due = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 12);
  let prev = new Date(now.getFullYear(), now.getMonth() - 1, 1, 12);
  let fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return {
    required: demoVersion(now),
    current: demoVersion(prev),
    today: fmt.format(now),
    deadline: fmt.format(due),
  };
}
// Web adaptation of macadmins/nudge at fec66c6. Only the demo has state.
let deferrals = 0,
  remindAt = 0,
  dismissed = false,
  reminderTimer;
function nudgeDemo(now = new Date()) {
  const d = nudgeDates(now);
  return `<div class="nudge">
 <div class="ndMain">
  <div class="ndLeft">
   <button type="button" class="ndHelp" aria-label="Additional device information" data-action="info">?</button>
   <div class="ndLogo" aria-hidden="true"><svg viewBox="0 0 122 150" fill="currentColor"><path d="M88 0c1 10-4 20-10 26-5 6-14 10-22 10-1-10 4-20 9-25C71 5 81 1 88 0ZM102 79c0 21 18 28 20 29-3 9-7 18-13 26-6 8-10 16-20 16-9 0-15-6-27-6-11 0-18 6-26 6-10 0-16-10-22-18C1 114-9 75 10 51c8-10 19-15 30-15 9 0 18 7 24 7 6 0 16-8 28-8 6 0 19 2 28 15-2 1-18 10-18 29Z"/></svg></div>
   <div class="ndRows">
    <b>Required OS Version:</b><b data-date="required">${d.required}</b>
    <span>Required Date:</span><span data-date="deadline">${d.deadline}</span>
    <span>Current OS Version:</span><span data-date="current">${d.current}</span>
    <span>Days Remaining To Update:</span><span>7</span>
    <span>Deferred Count:</span><span>${deferrals}</span>
   </div>
  </div>
  <div class="ndRight">
   <div class="ndHead">Your device requires a security update</div>
   <b class="ndSub">A friendly reminder from your local IT team</b>
   <div class="ndCard">
    <div class="ndRestart"><div><b>Your device will restart during this update</b><br>Updates can take around 30 minutes to complete</div><button class="ndPrimary" data-action="update">Update Device</button></div>
    <b class="ndNotes">Important Notes</b>
    <div class="ndCopy">Ember, if you’re reading this, I love you.<br><br>You’re the only person who can click Later as many times as you want and still get a hug from the IT department.<br><br>Love, Dad <span aria-label="love">♥</span><br><br>If you’re not Ember, thanks for zooming in. Now go update your Mac.</div>
   </div>
  </div>
 </div>
 <div class="ndFoot"><a href="https://github.com/macadmins/nudge" target="_blank" rel="noopener">More Info</a>
 <button type="button" class="ndLater" data-action="later">Later</button></div>
 </div>`;
}
function dismissNudge() {
  deferrals++;
  dismissed = true;
  auto = false;
  shown = false;
  remindAt = Date.now() + 4000;
  if (zoom.open) zoom.close();
  win.replaceChildren();
  win.removeAttribute("tabindex");
  win.removeAttribute("aria-label");
  win.removeAttribute("role");
  dock.children[3].classList.remove("active");
  let trigger = panels[0].querySelectorAll(".choices button")[3];
  trigger.setAttribute("aria-pressed", "false");
  trigger.focus({ preventScroll: true });
  clearTimeout(reminderTimer);
  reminderTimer = setTimeout(checkReminder, 4000);
}
function checkReminder() {
  if (
    dismissed &&
    remindAt &&
    Date.now() >= remindAt &&
    selected === 0 &&
    sub === 3 &&
    !zoom.open &&
    !document.hidden
  )
    choose(0, 3);
}
document.addEventListener("visibilitychange", checkReminder);
function nudgeSheet(action) {
  let d = nudgeDates(),
    body;
  if (action === "info") {
    body =
      "<b>Additional Device Information</b><p>Demo Mac · macOS " +
      d.current +
      "</p><p>Today is " +
      d.today +
      ". The demo deadline is " +
      d.deadline +
      ".</p>";
  } else {
    body =
      "<b>Software Update</b><p>macOS " +
      d.required +
      " is available for this demo Mac.</p><p>Your own Mac won’t restart. This is just a demo.</p>";
  }
  const sheet = document.createElement("div");
  sheet.className = "ndSheet";
  sheet.innerHTML =
    '<div><button type="button" aria-label="Back to Nudge" class="ndBack">×</button>' +
    body +
    "</div>";
  let parent = $("#detail .nudge");
  parent.inert = true;
  $("#detail").append(sheet);
  const close = () => {
    sheet.remove();
    parent.inert = false;
    parent.querySelector('[data-action="' + action + '"]').focus();
  };
  sheet.querySelector("button").onclick = close;
  sheet.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };
  sheet.querySelector("button").focus();
}
for (let root of [win, $("#detail")]) {
  root.addEventListener("click", (e) => {
    let button = e.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "later") {
      dismissNudge();
      return;
    }
    if (!zoom.open) detail(app(3), "Nudge");
    nudgeSheet(button.dataset.action);
  });
}
function updateDates() {
  let d = nudgeDates();
  document.querySelectorAll("[data-date]").forEach((el) => {
    el.textContent = d[el.dataset.date];
  });
}
let midnight;
function scheduleDates() {
  clearTimeout(midnight);
  updateDates();
  let now = new Date(),
    next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  midnight = setTimeout(scheduleDates, next - now + 200);
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) scheduleDates();
});
window.addEventListener("pageshow", scheduleDates);
scheduleDates();
function app(i) {
  const [, key] = projects[i];
  if (key === "nudge") return nudgeDemo();
  return preview(key);
}
bindPreviews($("#detail"), zoom);
function launch(i) {
  if (i === 3) {
    dismissed = false;
    remindAt = 0;
    clearTimeout(reminderTimer);
  }
  win.setAttribute("role", i === 3 ? "group" : "button");

  win.innerHTML = app(i);
  win.tabIndex = 0;
  win.setAttribute("aria-label", "Enlarge " + projects[i][0] + " preview");
  [...dock.children].forEach((el, n) => el.classList.toggle("active", i === n));
  shown = true;
  if (!paused)
    win.animate(
      [
        { opacity: 0, transform: "translateY(45%) scale(.18)" },
        { opacity: 1, transform: "translateY(0) scale(1)" },
      ],
      { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" },
    );
}
function recipe(i) {
  let lotus = i === 0;
  return (
    "<div class=recipe>" +
    icon(lotus ? "bloom" : "water") +
    "<strong>" +
    (lotus ? "Blossom Rain" : "empirical water") +
    "</strong><small>" +
    (lotus ? "Bright &amp; Juicy" : "Glacial") +
    "</small>" +
    (lotus
      ? [
          ["Calcium", "36"],
          ["Magnesium", "36"],
          ["Potassium", "9"],
          ["Sodium", "9"],
        ]
      : [
          ["Light Roast", "✓"],
          ["Medium Roast", ""],
          ["Dark Roast", ""],
          ["Espresso", ""],
        ]
    )
      .map((row) => "<div>" + row[0] + "<i>" + row[1] + "</i></div>")
      .join("") +
    (lotus ? "<small>ppm as CaCO₃</small>" : "") +
    "</div>"
  );
}
function detail(html, label) {
  $("#zoom > div:first-child strong").textContent = projects.some(
    ([name]) => name === label,
  )
    ? label + " · Interactive demo"
    : label;
  $("#detail").innerHTML = html;
  zoom.showModal();
}
$("#zoom button").onclick = () => zoom.close();
let data = [
  projects.map(([n, k]) => [n, k, 0]),
  [
    ["Data centers", "▥", 3],
    ["Identity", "◎", 1],
  ],
  [
    ["Blossom Rain", "bloom", 4],
    ["empirical water", "water", 4],
    ["Fidgets", "fff", 2],
  ],
];
let panels = [...document.querySelectorAll("article")];
data.forEach((group, tab) =>
  group.forEach(([name, key, model], i) => {
    let b = document.createElement("button");
    b.title = name;
    b.setAttribute("aria-label", name);
    b.innerHTML = icon(key) + (tab ? "<span>" + name + "</span>" : "");
    b.onclick = () => {
      auto = false;
      choose(tab, i);
    };
    panels[tab].querySelector(".choices").append(b);
  }),
);
function choose(tab, i) {
  let panel = panels[tab],
    heading = panel.querySelector("h1"),
    story = panel.querySelector(".story"),
    [title, k, model] = data[tab][i];
  selected = tab;
  sub = i;
  go(model);
  panel
    .querySelectorAll(".choices button")
    .forEach((el, n) => el.setAttribute("aria-pressed", i === n));
  if (tab === 0) {
    let [name, key, url, text] = projects[i];
    story.innerHTML = text.replace(name, links(url, name));
    if (!auto || paused) launch(i);
  } else if (tab === 1) {
    heading.textContent = i
      ? "Who gets access?"
      : "Who’s looking after the servers?";
    story.innerHTML = i
      ? '<p>At Uber I led the rollout of hardware security keys across more than 100,000 devices. At CoreWeave I work on giving people access when they need it and taking it away when they’re done.</p><p>On the Mac side, I wanted to know whether a security tool’s network filter was actually on. That’s why I wrote <a href="https://blog.eriknicolasgomez.com/2022/03/16/Introducing-gnes-Reverse-engineering-the-NetworkExtension-API/">gnes</a>.</p>'
      : "<p>At Uber I led the rollout of endpoint detection and response on more than 210,000 production servers, both in the cloud and in our data centers.</p><p>At CoreWeave I started with the computers behind a data center’s badge readers and cameras. One system could only send logs in plain text. I wrote an agent to encrypt them on disk and on the way to our monitoring systems.</p>";
  } else {
    heading.textContent = [
      "What’s in the water?",
      "How much concentrate do I need?",
      "I just wanted the click.",
    ][i];
    story.innerHTML = [
      '<p>I don’t want to redo the math for every mineral just because I’m making half a batch of coffee water. I built <a href="https://github.com/erikng/Blossom-Rain">Blossom Rain</a> to tell me how many drops of each Lotus Water mineral to add.</p><p>That’s Blossom Rain on the iPad. On the iPhone is my <a href="https://github.com/erikng/empirical-water">empirical water</a> app for coffee and tea.</p>',
      '<p>After Blossom Rain, I built the official <a href="https://github.com/erikng/empirical-water">empirical water app</a>. Pick a water profile and what you’re brewing, then tell it how much water you need.</p><p>It works out how much concentrate to add for your coffee or tea.</p>',
      '<p>I built <a href="https://funfidgetfactory.com/">Fun Fidget Factory</a> to put mechanical keyboard switches inside 3D prints. The trick is getting the switch to sit deep enough to click without poking through the other side of the model.</p>',
    ][i];
    if (i < 2) {
      pad.innerHTML = recipe(0);
      phone.innerHTML = recipe(1);
    }
  }
  canvas.setAttribute(
    "aria-label",
    [
      "Laptop, tablet and phone with a project Dock",
      "Fingerprint in violet and gold",
      "Exploded mechanical keyboard switch",
      "Illustrated data center with two rows of servers",
      "A pour-over brewer, iPad and iPhone",
    ][model] +
      ". " +
      title,
  );
}
function select(i) {
  tabs.forEach((b, j) => {
    b.setAttribute("aria-selected", i === j);
    b.tabIndex = i === j ? 0 : -1;
    panels[j].hidden = i !== j;
  });
  if (i !== 0) auto = false;
  if (i === 0 && dismissed && (!remindAt || Date.now() < remindAt)) {
    selected = 0;
    sub = 3;
    go(0);
    shown = false;
    win.replaceChildren();
    win.removeAttribute("tabindex");
    win.removeAttribute("role");
    win.removeAttribute("aria-label");
    for (let el of dock.children) el.classList.remove("active");
    panels[0]
      .querySelectorAll(".choices button")
      .forEach((b) => b.setAttribute("aria-pressed", "false"));
    panels[0].querySelector(".story").innerHTML = projects[3][3].replace(
      "Nudge",
      links(projects[3][2], "Nudge"),
    );
  } else choose(i, i === 0 ? 3 : 0);
}
function go(i) {
  if (target !== i) {
    index = target;
    target = i;
    bind();
    start = performance.now();
    wake();
  }
}
function screens(q, dt) {
  if (auto && !shown && target === 0) {
    elapsed += dt;
    if (elapsed > 3100 || paused) launch(3);
  }
  let strength = paused ? 0 : 1;
  let yaw = (point[0] * 0.00032 + 0.043 * sin(time * 0.6)) * strength,
    pitch = (point[1] * 0.0005 + 0.022 * cos(time * 0.72)) * strength;
  function place(el, x, y, ry, rx, z, model, opacity) {
    let amount =
      index === target
        ? target === model
          ? 1
          : 0
        : target === model
          ? Math.max(0, (q - 0.78) / 0.22)
          : index === model
            ? Math.max(0, 1 - q / 0.16)
            : 0;
    el.style.opacity = amount * opacity;
    el.style.visibility = amount > 0.01 ? "visible" : "hidden";
    if (amount === 0) return;
    function map(u, v) {
      let k = v * sin(rx),
        X = x + u * cos(ry) + k * sin(ry),
        Y = y + v * cos(rx),
        Z = z - u * sin(ry) + k * cos(ry);
      let U = X * cos(yaw) - Z * sin(yaw),
        W = X * sin(yaw) + Z * cos(yaw),
        V = Y * cos(pitch) - W * sin(pitch);
      return [
        (U + (model === 0 ? 21 : 0)) * unit,
        V * unit,
        0,
        1 - (Y * sin(pitch) + W * cos(pitch)) * 0.001,
      ];
    }
    let origin = map(-el.offsetWidth / 4, -el.offsetHeight / 4),
      dx = map(-el.offsetWidth / 4 + 0.5, -el.offsetHeight / 4),
      dy = map(-el.offsetWidth / 4, -el.offsetHeight / 4 + 0.5);
    let diff = (a) => a.map((v, i) => v - origin[i]);
    el.style.transform =
      "matrix3d(" +
      [...diff(dx), ...diff(dy), 0, 0, 1, 0, ...origin].join(",") +
      ")";
  }
  place(mac, -193, -18, -0.25, -0.065, -10, 0, 1);
  place(pad, 137, -5, 0.22, 0.02, 5, 4, 1);
  place(phone, 346, 43, 0.32, 0.02, 22, 4, 1);
}
tabs.forEach((b, i) => {
  b.onclick = () => {
    if (i === selected && i === 0) {
      auto = false;
      choose(0, sub);
    } else select(i);
  };
  b.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      let k =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? 2
            : (i + (e.key === "ArrowRight" ? 1 : 2)) % 3;
      select(k);
      tabs[k].focus();
    }
  };
  b.onpointermove = (e) => {
    if (!paused && e.pointerType === "mouse") {
      let r = b.getBoundingClientRect();
      b.firstElementChild.style.transform =
        "translate(" +
        (e.clientX - r.left - r.width / 2) * 0.12 +
        "px," +
        (e.clientY - r.top - r.height / 2) * 0.2 +
        "px)";
    }
  };
  b.onpointerleave = () => (b.firstElementChild.style.transform = "");
});
select(0);
function state() {
  pause.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
  pause
    .querySelector("path")
    .setAttribute(
      "d",
      paused ? "M5 2 18 10 5 18Z" : "M5 3h3.5v14H5zm6.5 0H15v14h-3.5z",
    );
  wake();
}
state();
pause.onclick = () => {
  paused = !paused;
  state();
};
motion.onchange = () => {
  paused = motion.matches;
  state();
};
function setPointer(e) {
  let rect = stage.getBoundingClientRect();
  desired = [
    (e.clientX - rect.left - width / 2) / unit,
    (e.clientY - rect.top - height / 2) / unit,
  ];
  present = 1;
}
stage.onpointermove = setPointer;
stage.onpointerleave = () => {
  desired = [0, 0];
  present = 0;
};
let swipe = null;
stage.onpointerdown = (e) => {
  swipe = e.clientX;
  setPointer(e);
};
stage.onpointerup = (e) => {
  if (swipe !== null && Math.abs(e.clientX - swipe) > 42)
    select((selected + (swipe > e.clientX ? 1 : 2)) % 3);
  else if (e.target.closest("#dock>*") && target === 0) {
    let i = [...dock.children].indexOf(e.target.closest("#dock>*"));
    auto = false;
    choose(0, i);
  } else if (
    e.target.closest("#window button,#window a,#window select,#window label")
  ) {
  } else if (e.target.closest("#window") && target === 0 && shown)
    detail(app(sub), projects[sub][0]);
  else if (e.target.closest("#pad,#phone") && target === 4)
    openCoffee(e.target.closest("#phone") ? 1 : 0);
  else if (target === 3 && Math.abs(desired[0]) < 96) choose(1, 1);
  swipe = null;
  if (e.pointerType !== "mouse") {
    present = 0;
    desired = [0, 0];
  }
};
stage.onpointercancel = () => {
  swipe = null;
  present = 0;
  desired = [0, 0];
};
for (let [i, el] of [...dock.children].entries()) el.title = projects[i][0];
function openCoffee(i) {
  detail(recipe(i), data[2][i][0] + " · illustrated preview");
}
mac.removeAttribute("aria-hidden");
dock.setAttribute("aria-hidden", "true");
for (let [i, el] of [pad, phone, win].entries()) {
  el.removeAttribute("aria-hidden");
  el.setAttribute("role", "button");
  if (i < 2) {
    el.tabIndex = 0;
    el.setAttribute("aria-label", "Enlarge " + data[2][i][0] + " preview");
  }
  el.onkeydown = (e) => {
    if (e.target !== el) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (i === 2) detail(app(sub), projects[sub][0]);
      else openCoffee(i);
    }
  };
}
