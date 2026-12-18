# Smart RoboWard planning notebook

**IFOHRA Challenge 9 · Healthcare Hackathon Bayern · 27 November 2026**

The team is designing a way for a hospital to answer three questions about a robot at a shared lift. Which device is asking? Does the current delivery authorize that request? What evidence and fallback does a member of staff have when something goes wrong?

| Note | Start here when you need to… |
| --- | --- |
| [Problem](problem.md) | Explain the challenge, the affected people and the limits of the first demonstration. |
| [Team solution](solution.md) | Present the team’s three ideas together with both rounds of research, run the audience exercise and prepare the questions for Tiffany. |
| [End-to-end implementation plan](implementation-plan.md) | Start building from the verified baseline, follow the engineering phases, and check the release criteria for the demo, study, hospital pilot and operational handover. |
| [Research and alternatives](research.md) | Compare real deployments and the initial eight defenses. The [final research round](research.md#final-research-round) adds five proposals with evidence, tests and limitations. |
| [Device policies](device-policies.md) | Review the Wi-Fi, AGV, lift and scanner rules, owners, permitted data and outage behavior. |
| [Simulation and evaluation](evaluation.md) | Plan the 10,000 missions, red/blue heatmap, detector comparison and judging metrics. |
| [First prototype](../history/first-prototype-README.md) | Open the existing simulation or reproduce its original tests. |

## Current status

The supplied prototype has a browser-based fleet controller, two clinic floors, three robots, a shared lift and fictional policy replays. The saved results cover 20 cases. This notebook proposes the live communication topology, new policies at the lift boundary, independent telemetry and the 10,000-mission evaluation. No hospital equipment or deployment partner has been identified in this handoff. [Original results](../../output/simulation/simulation-results.json)

## Questions for the next team meeting

| Decision | Suggested lead | What to bring back |
| --- | --- | --- |
| Which delivery is most important to keep moving during an outage? | Product lead with pharmacy, receiving ward and logistics | A named owner of parcel custody at each step and a practical manual delivery path. |
| What can the installed lift actually report, and who can approve a robot call? | Robot developer with facilities and lift supplier | Supported functions, interface/cabinet or API model, supported safety modes, source of physical confirmation and a vendor-approved recovery path. |
| What does the hospital network support along the whole route? | Integration lead with hospital IT | Device enrollment method, old-device exceptions, approved networks and peers, and what happens at the corridor-to-cabin handover. |
| How many alerts can staff investigate and how fast must they see one? | Data scientist with duty operator | A false-alert budget, incident detection windows, evidence requirements and a small set of benign look-alikes. |
| What may the dashboard, lift and support export reveal? | Product lead with the hospital privacy lead | A field list per role, access controls, retention criteria and a plain-language incident record. |

## Suggested build order after the team review

The [implementation plan](implementation-plan.md) is the working sequence for engineering. The starting workflow below can proceed while Tiffany reviews the scenarios.

1. Discuss the [three questions for Tiffany](solution.md#questions-to-take-to-tiffany) and record the selected workflow, operator decision and evidence. The proposed starting point is a pharmacy delivery to Ward B.
2. Model the floor-label mapping at the lift adapter and preview a policy change on the saved cases. Demonstrate an allowed call, an unverified mapping on hold and a known unauthorized destination refused. Keep facilities priority and the ward’s custody view visible.
3. Record varied missions, validate the heatmap on a hand-counted trace and evaluate the advisory detector on unseen workloads. Preserve the existing suite as a regression check.
4. Review results with a facilities engineer, ward representative and network/security lead before proposing a physical pilot. Record which safety, interoperability and privacy assumptions each person can verify.

The suggested leads are responsibilities for discussion. A hospital partner would appoint the operational owners.
