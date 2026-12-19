# Portfolio icon history

Use [round 5](round5.png) for the site and any future project exports. Each approved icon in [round5](round5/) has a 1024 px PNG, a composite SVG and a folder of editable foreground layers. The backgrounds and preview shadows are in the composite. These are design sources, not compiled Icon Composer packages.

| Preview | Source | What changed |
| --- | --- | --- |
| [Early studies](original/app-icons.png) | [Original](original/AppIcons/) | ID card, inspection lens and stylized Python. Includes legacy iconsets. |
| [First round](concepts.png) | [Marks](marks/) | Enrollment seals, network connections and two interpreter designs. The prompt beside Python was selected. |
| [Second round](round2.png) | [Round 2](round2/) | Angry Mac, locked toggle, brackets, heartbeat, extension and inspection. |
| [Third round](round3.png) | [Round 3](round3/) | Orange screen, lock badge, branching network and pulse. |
| [Fourth round](round4.png) | [Round 4](round4/) | Approved UMAD with dark eyes and red badge. Compared corner and inset checks. |
| [Approved](round5.png) | [Round 5](round5/) | Inset check and a continuous mint-to-cyan trace across the gnes network. |

The archived CommonJS drawing scripts use sharp and relative output paths. To experiment, run a copy from its own round directory after installing the site's dependencies. Preserve the originals. Later rounds reuse unchanged icons from earlier rounds. The site only serves the three optimized copies in public. Regenerate them from the repo root with `node design/icons/export.cjs`.

## References

On the design Mac, the ignored `local-references/` directory beside this file holds the original desktop screenshots, Blossom Rain and empirical water artwork, and hello onboarding previews. Keep private screenshots out of public commits. The series draws on [Apple's app icon guidance](https://developer.apple.com/design/human-interface-guidelines/app-icons) and [Icon Composer](https://developer.apple.com/icon-composer/). See also the existing Nudge badge, hello, InstallApplications and coffee icons in [public](../../public/).
