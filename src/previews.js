import "./previews.css";

// These are local illustrations. No commands run or device settings change.
const apps = [
  ["Xcode_Command_Line_Tools_2", "Xcode Command Line Tools"],
  ["Visual_Studio_Code", "Visual Studio Code"],
  ["Slack", "Slack"],
  ["GitHub_Desktop", "GitHub Desktop"],
];
const action = (text) => `<button type="button" data-advance>${text}</button>`;
const logo = '<img alt="hello" class="welcomeLogo" src="/hello.png">';
const symbols = [
  '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><path d="M12 6v6l5 3M12 12l-5 3"/>',
  '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  '<circle cx="12" cy="12" r="10"/><circle fill="currentColor" cx="12" cy="9" r="2"/><path d="M12 11v6"/>',
];
function hello(step) {
  if (!step)
    return `${logo}<h2>Welcome to<br><span>hello</span></h2>
 <div class="welcomeList">${[
   ["Configurations", "We’ll tailor your settings for your first day."],
   ["Applications", "We’ll install the tools you need to get started."],
   ["Secure", "We’ll apply security policies to keep your Mac up to date."],
 ]
   .map(
     ([title, copy], i) =>
       `<div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${symbols[i]}</svg><div><b>${title}</b><br>${copy}</div></div>`,
   )
   .join("")}</div>${action("Continue")}`;
  if (step <= 5)
    return `${logo}<h2>Setting up your Mac…</h2>
 <p>Your Mac is being automatically configured by your organization. Please don’t restart or shut down during setup.</p>
 ${apps.map(([file, name], i) => `<div class="installRow"><img alt="" src="/hello/${file}.png"><b>${name}</b>${i + 1 < step ? '<span class="done">✓ Installed</span>' : i + 1 === step ? '<span class="busy">Installing</span>' : "<span>Pending</span>"}</div>`).join("")}
 <div class="demoFoot">${step === 5 ? "✓ Provisioning is complete" + action("Continue") : apps[step - 1][1] + " is installing…"}</div>`;
  return `${logo}<h2>Setup complete</h2><p>Your Mac has been successfully configured.</p><div class="resources">${["Self Service", "Mac Basics", "Wiki"].map((t, i) => `<div><img src="/hello/exitScreenItem${i + 1}.png" alt=""><b>${t}</b>${["Install apps and tools", "Get to know your Mac", "Find onboarding resources"][i]}</div>`).join("")}</div>${action("Quit")}`;
}
function installer(step) {
  const stages = [
    "Preflight",
    "Setup Assistant",
    "User session",
    "Bootstrap complete",
  ];
  return `<img class="package" src="/install.png" alt=""><h2>${stages[step]}</h2><p>${["Checking this Mac before enrollment.", "Installing the managed Python framework before login.", "The desktop is ready. Installing Nudge for the signed-in user.", "The installer has removed its bootstrap files."][step]}</p>
 <div class="pipeline">${stages
   .slice(0, 3)
   .map(
     (t, i) =>
       `<div class="${i <= step ? "lit" : ""}"><b>${i < step ? "✓" : i + 1}</b>${t}</div>`,
   )
   .join("")}</div>
 ${action(["Start setup", "Simulate sign-in", "Finish installation", "Replay"][step])}`;
}
function enrollment(step) {
  return `<div class="settingsTitle">Device Management</div><div class="profile"><svg viewBox="0 0 100 100"><rect x="18" y="18" width="64" height="64" rx="12"/><rect x="18" y="18" width="64" height="64" rx="12" transform="rotate(45 50 50)"/><path d="M33 49l13 14 22-29" fill="none" stroke="${step ? "#11825c" : "#777784"}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
 <h2>${step ? "This Mac is managed" : "Approve device management"}</h2>
 <p>${step ? "Your organization can now configure settings and install software on this Mac." : "Your organization requires enrollment to apply settings and keep this Mac up to date."}</p>
 <div class="profileRow">Management profile <b>${step ? "✓ Approved" : "Awaiting approval"}</b></div>${action(step ? "Replay" : "Approve in demo")}`;
}
function network(step) {
  return `<div class="shellTitle">gnes &nbsp; — &nbsp; Network Extension Status</div>
 <code>% gnes -identifier "com.crowdstrike.falcon.App" -type contentFilter -stdout-json</code>
 <div class="signal ${step ? "offline" : ""}"><i></i><span></span><i></i><span></span><i></i></div>
 <code>"applicationName" : "Falcon",<br>"contentFilter" : { "enabled" : <b>${!step}</b> }</code>
 <div class="demoFoot">Loaded · ${step ? "Disabled" : "Enabled"}${action(step ? "Show enabled" : "Show disabled")}</div>`;
}
function interpreter(step) {
  return `<div class="shellTitle">managed_python3 &nbsp; — &nbsp; Python 3</div>
 <code>% /usr/local/bin/managed_python3<br><span>Python 3.14.9 on darwin</span><br><br>
 <b>&gt;&gt;&gt;</b> from Foundation import NSProcessInfo<br>
 <b>&gt;&gt;&gt;</b> mac = NSProcessInfo.processInfo()<br>
 <b>&gt;&gt;&gt;</b> mac.${step ? "processorCount" : "hostName"}()<br>
 <em>${step ? "12" : "'Eriks-Mac.local'"}</em><br><b>&gt;&gt;&gt;</b> ▌</code>
 <div class="demoFoot">PyObjC${action(step ? "Read host name" : "Count processors")}</div>`;
}
const views = {
  hello,
  install: installer,
  U: enrollment,
  G: network,
  Py: interpreter,
};
export function preview(key, step = 0) {
  return `<div class="demoFrame"><section class="demo demo-${key}" data-key="${key}" data-step="${step}">${views[key](step)}</section></div>`;
}
export function bindPreviews(root, dialog) {
  let timer;
  function advance() {
    clearTimeout(timer);
    const panel = root.querySelector(".demo");
    if (!panel || !dialog.open) return;
    const key = panel.dataset.key;
    const step =
      (Number(panel.dataset.step) + 1) % ({ hello: 7, install: 4 }[key] || 2);
    if (key === "hello" && !step) {
      dialog.close();
      return;
    }
    root.innerHTML = preview(key, step);
    if (key === "hello" && step < 5) {
      dialog.querySelector("button").focus({ preventScroll: true });
      timer = setTimeout(advance, 950);
    } else root.querySelector("[data-advance]").focus({ preventScroll: true });
  }
  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-advance]")) advance();
  });
  dialog.addEventListener("close", () => clearTimeout(timer));
}
