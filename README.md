# Smart RoboWard

**Keeping hospitals safe when their delivery robots get hacked.**

🏆 Winner of the **Highest Level of Innovation** award at Healthcare Hackathon Bayern 2026.

[![Live simulation at 2x speed](docs/media/demo.gif)](demo/smart-roboward-live-simulation.mp4)

*The live simulation at 2x speed. Click the GIF to watch the full video.*

## At a glance

| | |
| --- | --- |
| **Event** | Healthcare Hackathon Bayern, Microsoft Munich, 26–28 Nov 2026 |
| **Challenge** | #9 Secure robots in hospitals (IFOHRA and OTH Amberg-Weiden) |
| **Result** | Highest Level of Innovation award |
| **My role** | Built the whole prototype: security designs, attacks, simulations and demo pages |
| **Stack** | Node.js, Python, plain HTML/JS, Three.js. No packages to install |
| **Status** | Finished hackathon prototype. Simulated robots, real cryptography |

## The problem

Hospital robots carry medicine and lab samples, and they ride the lifts on their own. They ask for a lift over the network, often through software in the cloud.

**That network link is a new door into the hospital.** A hacker who gets in could send every lift to the top floor while a patient needs to reach the heart lab, reroute a robot that carries medicine, or read which patient gets which drug.

![Where attackers get in](presentation/pitch/slide-04.png)

## The solution

We didn't guess which protection works best. We **built 9 different designs, attacked each one with the same 29 attacks, and let the results decide.**

The winner is a **"sealed envelope"** (zero-trust relay):

- 🔏 The robot only accepts jobs signed by the hospital.
- 🎫 Each lift call needs a pass for *this robot, this lift, this floor, for 10 minutes*.
- ✉️ Robot and lift talk in a sealed message that the cloud server carries but **can't open**.
- 🛗 The lift makes the final decision itself and logs it.
- 🚧 A hacked robot is cut off on its own, and everything else keeps working.

### Before and after

| Open network: 1 of 23 attacks blocked | Sealed envelope: 23 of 23 attacks blocked |
| --- | --- |
| ![Open network](docs/media/screenshots/live-open-network.jpg) | ![Sealed envelope](docs/media/screenshots/live-zero-trust.jpg) |
| The attacker reroutes robots and forges lift calls, and patient data can be read on the network. | Every attack is blocked, normal work keeps going, and the audit log stays intact. |

### What's in the project

| Part | What it does | Code | Tests |
| --- | --- | --- | --- |
| Security designs | The 9 ways for a robot to call a lift | [`secure-comms/comms.js`](secure-comms/comms.js) | 14 |
| Attack suite | 29 attacks plus 9 normal cases, run against every design | [`secure-comms/attacks.js`](secure-comms/attacks.js) | 9 |
| Real network demo | The winning design over real network sockets, with a separate attacker | [`secure-comms/network-demo.cjs`](secure-comms/network-demo.cjs) | 2 |
| Request gate | Stops fake or replayed orders from the ward | [`gate/gate.cjs`](gate/gate.cjs) | 11 |
| Ward safety | Tells the nurse: may this robot use the lift now? | [`ward-safety/`](ward-safety/) | 22 |
| 3D fleet console | Robots, lifts and alerts on a real clinic map | [`clinic3d/`](clinic3d/) | 6 |
| Live simulation | The demo shown above | [`secure-comms/live.js`](secure-comms/live.js) | checked in browser |

## How it works

```mermaid
flowchart LR
    P[Hospital order system] -- signed job + lift pass --> F[Cloud fleet server<br/>not trusted]
    F <-. sealed: can carry, can't read .-> R[Robot]
    F <-. sealed .-> A[Lift adapter]
    A -- checks pass, patient priority,<br/>lift status --> L[Lift]
    A --> Log[(Signed log)]
    X[Hacker] -. forge, replay, reroute, flood .-> F
```

**Key design decision:** trust nothing in the middle. Even if the cloud server is hacked, it can't read, change or invent a lift call, because only the robot and the lift hold the keys.

## Screenshots

![3D fleet console](output/visualizations/Clinic-World-3D.png)
*3D fleet console: three robots on a real two-floor clinic map, with live missions and a communication log.*

![Hacker demo](docs/media/screenshots/hacker-demo.jpg)
*Hacker demo: the hacker tries 6 attacks and all 6 are stopped. The robot zone is cut off, and the nurse is asked to approve a cross-ward task.*

![Comparison page](docs/media/screenshots/security-pipelines.jpg)
*Comparison page: all 9 designs ranked. Click any row to see what it stops and what it leaves open.*

![Ward safety](docs/media/screenshots/ward-safety.jpg)
*Ward safety: pick a situation and get a clear answer: Allowed, Wait or Refused.*

![Award](docs/media/award-highest-level-of-innovation.jpg)
*The Highest Level of Innovation award.*

## Results

Measured by the code in this repo:

| Design | Attacks blocked |
| --- | --- |
| A · Open network | 1 / 23 |
| B · Guest list at the entrance | 3 / 23 |
| C · Single-use tickets | 8 / 23 |
| D · A badge on every message | 13 / 23 |
| E · Armoured van between stops | 12 / 23 |
| F · Boarding pass for one trip | 15 / 23 |
| G · Van, pass and a guard | 22 / 23 |
| H · Two signatures | 22 / 23 |
| **I · Sealed envelope (chosen)** | **23 / 23** |

- All 9 designs still handle all 9 normal deliveries correctly.
- In the real network demo, the attacker caused **0 lift calls**.
- All **64 automated tests** pass.
- Still open, even for the winner: someone watching traffic patterns, a hacked server that stops passing messages on, and flooding the lift from inside the hospital network.

Check the numbers yourself:

```sh
node secure-comms/run.cjs            # runs every attack on every design
node secure-comms/network-demo.cjs   # the real network demo
```

The full table per attack is in [secure-comms/RESULTS.md](secure-comms/RESULTS.md). We wrote the attacks ourselves, so these numbers aren't an independent audit.

## Run it

You need **Node.js 20+** and **Python 3.9+**. There's nothing to install, and everything works offline.

```sh
git clone https://github.com/FeroHatami/20261127-Healthcare-Hackathon-Bayern--Microsoft-.git
cd 20261127-Healthcare-Hackathon-Bayern--Microsoft-
node --test clinic3d/fleet.test.cjs ward-safety/*.test.cjs gate/*.test.cjs secure-comms/*.test.cjs
```

Then open these files in your browser:

- [`site/live-simulation.html`](site/live-simulation.html): the live simulation
- [`site/security-pipelines.html`](site/security-pipelines.html): the comparison
- [`ward-safety/index.html`](ward-safety/index.html): ward safety
- [`site/hacker-demo.html`](site/hacker-demo.html): the hacker demo (needs WebGL)
- [`presentation/pitch/index.html`](presentation/pitch/index.html): the pitch

**Environment variables:** none, and no API keys or accounts are needed. See [`.env.example`](.env.example).

To rebuild the pages, see [docs/DETAILS.md](docs/DETAILS.md#secure-communication-pipelines).

## Deploy

The site is plain static files. The GitHub Pages workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) only runs when you start it by hand, under **Actions → Deploy site to GitHub Pages → Run workflow**.

## Repository map

| Folder | What's inside |
| --- | --- |
| `secure-comms/` | The 9 designs, the attacks, the measurements and the live simulation |
| `gate/` | Request gate and the hacker demo |
| `ward-safety/` | Ward safety controller and page |
| `clinic3d/` | 3D fleet console |
| `site/` | The website |
| `output/` | Built 3D console, clinic map, simulation data |
| `experiments/` | First experiments with the request gate |
| `presentation/` | Pitch slides, talk script, results deck |
| `demo/` | The demo video |
| `docs/` | [Details](docs/DETAILS.md), [research notes](docs/notebook/README.md), [the challenge](docs/challenge/README.md), images |

## Real vs. simulated

- ✅ **Real:** the cryptography, the attacks, the measurements, the network demo and the tests.
- 🧪 **Simulated:** robots, lifts, sensors and the hospital network.
- 🎭 **Made up:** all patients, orders and wards. No real patient data is used.
- ❌ **Not done:** no physical robot and no independent security audit. Some early code was AI-generated, as listed in [NOTICE.md](NOTICE.md).

## Next steps

- Close the three remaining gaps of the winning design.
- Connect to a real lift controller or the Open-RMF robot simulator.
- Get an independent security review.

## Licence

[MIT](LICENSE): free to use, change and share, as long as the licence notice stays with it. Three.js (MIT) and the Open-RMF clinic map (Apache-2.0) keep their own licences. See [NOTICE.md](NOTICE.md).
