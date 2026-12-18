# Smart RoboWard

**Hospital delivery robots call lifts over the network, and Smart RoboWard makes sure that only the right robot, carrying a hospital-signed order, can call the right lift to the right floor.**

## At a glance

| | |
| --- | --- |
| **Event** | Healthcare Hackathon Bayern München, hosted at Microsoft Deutschland, Munich, 26–28 November 2026 · Challenge #9 *Secure integration of robotics in clinical environments* (IFOHRA and OTH Amberg-Weiden) |
| **Result** | 🏆 **Highest Level of Innovation** award |
| **Role** | Built the prototype: the security pipelines, the attack suite, the simulations and the demo pages |
| **Stack** | Node.js 20+ (standard library only: `crypto`, `node:test`, `net`), Python 3.9+ (map and replay), plain HTML/CSS/JS, Three.js r160 |
| **Status** | Hackathon prototype, archived. Simulated devices, real cryptography, fictional data |

## Demo

[![Live simulation: nine security designs under the same attacks](docs/media/demo.gif)](demo/smart-roboward-live-simulation.mp4)

A 40-second loop from the real interface. Click it for the full 57-second recording ([demo/smart-roboward-live-simulation.mp4](demo/smart-roboward-live-simulation.mp4)).

## The problem

Robots in hospitals carry medication and specimens between wards, and they use the same lifts as patients and staff. To do that, the robot asks for a lift over the network, often through fleet software running in the cloud. That link is a new way into the hospital. Someone who can forge a lift call can reroute a robot, block a lift a patient needs, read which patient gets which medication, or flood the system until wards stop working. The challenge asked for simple, practical ways to keep patient data private and robot-supported processes safe.

## The solution

We didn't pick one defence and argue for it. We built nine ways for a robot to ask a lift for a floor, ran the same 29 attacks against each one, and let the measurements decide. The design we adopted is a **zero-trust relay**: nothing in the middle is trusted, and nothing moves without a signed order.

| Part | Problem it solves | How it is solved | Code | Tests |
| --- | --- | --- | --- | --- |
| Secure pipelines A–I | Which way of talking to the lift actually holds up? | Nine protocols, from an open network to the zero-trust relay, all with real Ed25519, X25519, HKDF, AES-256-GCM and HMAC-SHA-256 | [`secure-comms/comms.js`](secure-comms/comms.js) | [`secure-comms/comms.test.cjs`](secure-comms/comms.test.cjs) (14) |
| Attack suite | A fair comparison needs the same attacks on every design | 29 attacks (23 counted plus 6 known limits) and 9 normal-operation cases, run against every pipeline | [`secure-comms/attacks.js`](secure-comms/attacks.js), [`secure-comms/run.cjs`](secure-comms/run.cjs) | [`secure-comms/attacks.test.cjs`](secure-comms/attacks.test.cjs) (9) |
| Real-socket demo | Does it hold outside a simulation? | The adopted pipeline runs over TCP sockets, with the attacker as a separate process | [`secure-comms/network-demo.cjs`](secure-comms/network-demo.cjs) | [`secure-comms/network.test.cjs`](secure-comms/network.test.cjs) (2) |
| Request gate | Forged, replayed or over-sharing orders from the ward | Signed single-use tokens, role check, data-minimising schema and a circuit breaker | [`gate/gate.cjs`](gate/gate.cjs) | [`gate/*.test.cjs`](gate/) (11) |
| Ward safety controller | A nurse needs a clear answer: may this robot use the lift now? | Allow, wait or refuse, each with one reason and a next step for staff, plus porter handoff | [`ward-safety/controller.js`](ward-safety/controller.js), [`ward-safety/workflows.js`](ward-safety/workflows.js) | [`ward-safety/*.test.cjs`](ward-safety/) (22) |
| Fleet console | Show robots, lifts and alerts on a real clinic map | 3D console on the Open-RMF clinic map, with a local fleet controller | [`clinic3d/fleet.js`](clinic3d/fleet.js) | [`clinic3d/fleet.test.cjs`](clinic3d/fleet.test.cjs) (6) |
| Live simulation | Make the comparison visible to a jury in one minute | Ten robots, a live attacker, and a switch between the nine designs, with every attack result computed in the browser by the measured code | [`secure-comms/live.js`](secure-comms/live.js), [`secure-comms/build-live.cjs`](secure-comms/build-live.cjs) | Built output checked in the browser |

## Architecture

```mermaid
flowchart LR
    P[Pharmacist / clinical order system] -- "signed mission + countersigned trip grant" --> D[Dispatcher]
    D --> F[Fleet manager<br/>cloud, untrusted]
    F <-. "sealed session: carries it, cannot read it" .-> R[Robot]
    F <-. "sealed session" .-> A[Lift adapter]
    A -- "checks grant, patient priority,<br/>fresh lift status, lift sensor" --> L[Lift]
    A --> Log[(Signed audit log)]
    X[Attacker] -. "forge / replay / reroute / flood" .-> F
```

**The key design decision: trust nothing in the middle.** The robot only accepts a mission signed by the hospital. Every lift call needs a grant for *this robot, this lift, this floor, for ten minutes*, countersigned by the clinical order system. Robot and lift adapter talk in a sealed X25519/AES-256-GCM session that the fleet manager relays but cannot read or alter. The lift adapter makes the final decision locally and writes it to a signed log. A robot that floods or is compromised gets isolated on its own, and the rest of the hospital keeps running.

## Screenshots

![Live simulation](docs/media/screenshots/live-simulation.jpg)
*Live simulation: an attacker against design F ("boarding pass for one trip"). 15 of 23 attacks are blocked, and one robot gets rerouted to the shared lift.*

![Secure pipelines](docs/media/screenshots/security-pipelines.jpg)
*The comparison page: nine designs ranked by attacks blocked. Select any row or cell to rerun that attack in the browser and see the frames on the wire.*

![Ward safety](docs/media/screenshots/ward-safety.jpg)
*The ward safety control room asks one question per situation: may this robot use the lift? It answers allowed, wait or refused, with a reason.*

![Highest Level of Innovation award](docs/media/award-highest-level-of-innovation.jpg)
*The Highest Level of Innovation award at Healthcare Hackathon Bayern 2026.*

## Results

All numbers below are measured by the code in this repository against attacks we wrote ourselves. This is our own measurement, not an independent audit.

| | Design | Attacks blocked | Known limits closed | Normal operation |
| --- | --- | --- | --- | --- |
| A | Open network | 1 / 23 | 0 / 6 | 9 / 9 |
| B | Network admission only | 3 / 23 | 0 / 6 | 9 / 9 |
| C | Signed single-use tickets | 8 / 23 | 0 / 6 | 9 / 9 |
| D | Per-device signed messages | 13 / 23 | 0 / 6 | 9 / 9 |
| E | Encrypted channel, mutual authentication | 12 / 23 | 0 / 6 | 9 / 9 |
| F | Trip capability with proof of possession | 15 / 23 | 0 / 6 | 9 / 9 |
| G | Layered pipeline (**rule winner** among A–G) | 22 / 23 | 0 / 6 | 9 / 9 |
| H | G plus dual control | 22 / 23 | 1 / 6 | 9 / 9 |
| I | **Zero-trust relay (adopted)** | **23 / 23** | **3 / 6** | 9 / 9 |

- The winner rule was fixed before the first run: any design that breaks a normal case is out, then most attacks blocked wins, then fewer supplier requirements, then fewer bytes on the wire. G won. H and I were built on top of G to close what it left open.
- In the real-socket demo, the attacker process caused **0 lift calls**, and normal service kept running.
- All **64 automated tests** pass on Node.js 26.7.0.
- Three things still get through design I: traffic analysis, a compromised fleet manager that stops relaying, and a flood against the lift adapter from the wired network. These are listed in the matrix as known limits.

Reproduce the results:

```sh
node secure-comms/run.cjs            # writes secure-comms/results.json
node secure-comms/report.cjs         # writes secure-comms/RESULTS.md (full matrix per attack)
node secure-comms/network-demo.cjs   # real sockets, separate attacker process
```

Timing figures in [secure-comms/RESULTS.md](secure-comms/RESULTS.md) were measured once on one laptop, so treat them as an order of magnitude only.

## Run it

Requirements: **Node.js 20 or newer** (tested with 26.7.0) and **Python 3.9 or newer**. You don't install any packages, and everything runs offline.

```sh
git clone https://github.com/FeroHatami/20261127-Healthcare-Hackathon-Bayern--Microsoft-.git
cd 20261127-Healthcare-Hackathon-Bayern--Microsoft-
node --test clinic3d/fleet.test.cjs ward-safety/*.test.cjs gate/*.test.cjs secure-comms/*.test.cjs
node secure-comms/run.cjs
```

Then open these pages directly in a current browser. No server is needed.

| Page | What it shows |
| --- | --- |
| [`site/index.html`](site/index.html) | Overview and navigation |
| [`site/live-simulation.html`](site/live-simulation.html) | The live simulation from the demo |
| [`site/security-pipelines.html`](site/security-pipelines.html) | The attack matrix, rerunnable cell by cell |
| [`ward-safety/index.html`](ward-safety/index.html) | Ward safety control room |
| [`output/visualizations/Clinic-World.html`](output/visualizations/Clinic-World.html) | 3D fleet console (needs WebGL) |
| [`presentation/pitch/index.html`](presentation/pitch/index.html) | The final 7-slide pitch |

Rebuild every generated page:

```sh
node secure-comms/build-page.cjs && node secure-comms/build-live.cjs
node gate/run.cjs && node gate/build-page.cjs && node gate/build-hacker.cjs
node site/build-site.cjs && node ward-safety/build.cjs && node presentation/build-deck.cjs
```

**Environment variables:** none. The project needs no keys, accounts or cloud services. [`.env.example`](.env.example) exists only to make that explicit.

## Deploy

The site is static. [`.github/workflows/pages.yml`](.github/workflows/pages.yml) copies the pages into `_site/` and publishes them to GitHub Pages. In this archive it only runs when started by hand: enable Pages with the source "GitHub Actions", then go to **Actions → Deploy site to GitHub Pages → Run workflow**. Any other static host works too if you serve the repository root.

## Repository map

| Path | Contents |
| --- | --- |
| `secure-comms/` | The nine pipelines, the attack suite, measurement, report, real-socket demo, live simulation |
| `gate/` | Request gate, benchmark and the "live hack" demo |
| `ward-safety/` | Ward safety controller, workflows, 10,000-mission study and the control-room page |
| `clinic3d/` | 3D fleet console sources, fleet controller, vendored Three.js |
| `site/` | The static website (built pages and templates) |
| `output/` | Built 3D console, simulation fixtures and replay runner, Open-RMF map, research PDF |
| `experiments/` | The first request-gate experiments (five methods, test matrix, runs) |
| `presentation/` | Final pitch (`pitch/`), the results deck (`demo.html`, PDF), talk track, older demo video |
| `demo/` | The final demo recording |
| `docs/` | [Technical details](docs/DETAILS.md), [research notebook](docs/notebook/README.md), [challenge description](docs/challenge/README.md), design cards, German summary, planning board (`slides/*.jam`, FigJam), first prototype notes, media |
| `CHALLENGE-FIT.md`, `IMPLEMENTATION-PLAN.md`, `HACKATHON.md`, `SESSION-HANDOFF.md` | How the work answers the challenge, plan and decisions, hackathon control board, last handoff notes |
| `NOTICE.md` | Third-party code, licences and AI-assistance disclosure |

## What is real and what is not

- **Real:** the cryptography, the protocols, the attack code, the measurements, the TCP sockets in the network demo, and the tests.
- **Simulated:** robots, lifts, sensors, the fleet manager and the hospital network. Robot movement in the pages is an illustration. The attack results shown in the pages are computed live by the measured code.
- **Fictional:** all patients, orders, wards, devices and keys. There is no real patient data anywhere.
- **Not done:** no physical robot or lift and no independent security audit. The attacks were written by the same people who built the defences, though a second reviewer who didn't write the code attacked it twice. Some early code (3D console and replay fixtures) was AI-generated, as disclosed in [NOTICE.md](NOTICE.md).

## Next steps

- Close the three known limits of design I: pad or batch messages against traffic analysis, add a fallback relay path, and rate-limit the lift adapter on the wired side.
- Run the lift adapter against a real lift controller interface, or the native Open-RMF clinic simulation (see [docs/DETAILS.md](docs/DETAILS.md)).
- Get an independent security review of the protocol.

## Licence

No licence has been chosen, so all rights are reserved by default. Third-party components keep their own licences: Three.js (MIT) and the Open-RMF clinic map (Apache-2.0). See [NOTICE.md](NOTICE.md).
