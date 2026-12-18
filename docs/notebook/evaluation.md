# How to evaluate 10,000 simulated missions

**Proposal for the next phase.** One observation unit is a complete delivery mission with a reproducible scenario family, map/configuration version and random seed. A workload can contain several robots and missions. Record both the workload and mission IDs so that interacting robots and repeated routes stay together during evaluation.

## Baseline already available

| Existing evidence | What it measures |
| --- | --- |
| Python replay, 20 fictional cases and 100 input events | 10/10 unauthorized cases stopped and 10/10 legitimate robot deliveries completed. The saved report includes policy decisions and custody outcomes. Case U02 serves the ward through a porter. |
| Browser fleet controller and six JavaScript tests | Directed lanes, lift sharing, receipt handling, retry behavior and three example anomaly rules. The controller can hold one robot and record expected and observed values. |
| Two-floor clinic map and route replay | A map, station graph and timed poses in the live simulation. Existing floor-plan case playback illustrates travel between scripted events. |

The Python cases and the fleet tests exercise different engines. Keep both as regression checks. A successful scripted security case measures its specified policy outcome. It supplies no measured accuracy for a learned detector. The proposed 10,000-mission study has yet to run. [Scenario inputs](../../output/simulation/smart-roboward-scenarios.json) · [Saved results](../../output/simulation/simulation-results.json) · [Fleet tests](../../clinic3d/fleet.test.cjs) · [Lane graph](../../clinic3d/network.json)

## Workloads and evidence

Vary floor pairs, robot roles, direction, shift, task mix, approved diversions, lift demand, doorway waiting, traffic, roaming delays, missing telemetry and fleet concurrency. Vary genuine causes independently where plausible. Distinguish an expected trip, an approved exception, an equipment/network fault and a policy violation. Give an independent scenario generator the ground truth, onset time and expected operator action. An actual compromise that behaves exactly like an authorized trip may be invisible to motion monitoring.

For each event retain simulator time, observation time, receive time, source identity, trip and request ID, coarse zone or graph edge, mission phase, commanded state, observed state, data age, current health and policy version. Keep scenario labels, incident onset, future receipts and built-in example or alert flags out of the detector’s features. Where all evidence comes from one simulator, give streams separate failure behavior and identify the shared origin. Seed distinct benign cases and verify the generator actually produces different route and traffic combinations.

| Proposed split | Purpose |
| --- | --- |
| 6,000 benign missions | Learn ordinary transitions, dwell times and speeds by mission phase and traffic level. Include known legitimate variation. |
| 2,000 calibration missions | Set the advisory threshold on mixed normal and labeled cases. Choose the alarm budget with an operator before opening the final set. |
| 2,000 untouched test missions | Example mix of 1,600 routine, 200 approved unusual trips, 100 faults and 100 out-of-policy trips. Include held-out scenario families or shift patterns and new seeds. Report results separately by class. |

Keep a workload, route variants derived from the same trace, and all its robots in one split. If hospital data later becomes available with permission, reserve a later period and a different vendor or site for validation. The proposed class counts are design choices, and the measured precision will depend on the proportion of incidents. [Grouped and time-ordered evaluation](https://scikit-learn.org/stable/modules/cross_validation.html)

## Compare three designs on the same held-out missions

1. **Current rules.** Keep the existing checks as the baseline on all variants.
2. **Mission and state checks.** Add the expected next state, permitted floor pair, request freshness and independent confirmation where the simulator models it. Compare a request to the active dispatch even when the route is common.
3. **Rules plus advisory scoring.** Compare dwell, route transitions and speed with similar trips. Start with robust ranges or quantiles by phase. A scarce route should show insufficient baseline coverage. Run the scorer in parallel without granting, denying or stopping motion. Keep the fixed safety and access policies active throughout.

Use identical workload seeds across alternatives. Record what additional incidents the advisory score surfaces, what it misses and how many extra false alerts it creates per shift. A reviewer can then judge whether a learned model earns its place. [Robot task-progress study](https://pidipidi.github.io/publication/icra_2016_ad/) · [NIST OT monitoring guidance](https://csrc.nist.gov/pubs/sp/800/82/r3/final)

## Two heatmap layers with different questions

| Layer | Calculation | How an operator reads it |
| --- | --- | --- |
| Where do robots routinely travel? | For each directed lane and floor, count distinct filtered missions traversing it per 100 filtered missions. Optionally switch to robot-minutes in each zone to see waiting. Keep denominator, units, period and filters visible. | Red means frequent use, blue means rare use. Give observed zero traversals a distinct label and no coverage a hatch. Outline forbidden zones separately. Long lift waits should appear in dwell time without inflating traffic counts. |
| Where do we investigate repeated exceptions? | Count distinct alert episodes beginning in a zone per observed robot-hour there. Display the numerator and exposure, and mark low-exposure zones as uncertain. | A busy lift can have the most alerts by count while a quieter location has the higher rate. Provide the individual trip and supporting events behind each cell. |

To check the calculation, use a small trace with known edges, one lift wait and a telemetry gap. Count each mission once per lane, count a sustained alert once and exclude the unobserved period from exposure. Show the lift cabin separately during floor changes. Provide a text legend and values so the red/blue color scheme is usable without color perception.

## Scorecard for the judges

| Question | Measure |
| --- | --- |
| Did the gate prevent unauthorized actions? | Count unauthorized cases with no forwarded prohibited call / all unauthorized cases. Separately count legitimate missions completed with one ward receipt / all legitimate missions. Proposed acceptance is zero prohibited forwarded calls and zero duplicate receipts in the declared test suite. |
| Did the detector identify incidents promptly? | For each labeled type, count episodes detected within a response window agreed before testing / all episodes. Report missed episodes and median and 95th-percentile delay from first observable evidence to first alert among detections. Report faults separately from policy violations. |
| How often will staff receive unnecessary alarms? | Report false alert episodes per 100 benign missions and per benign robot-hour, plus alert precision, raw event counts and exposure. A continuing alarm is one episode under a declared reset rule. |
| Can care continue during isolation? | Report unaffected deliveries completed, extra lift-priority acknowledgement time against the same workload without robot requests, time to human handoff and duplicate/missing receipts after recovery. Measure physical patient wait separately in an approved field trial. |
| Did data stay in the right place? | Plant a fictional private marker in a test order and count occurrences across a defined inventory of lift requests, fleet logs, support exports and shared dashboards. The demo target is zero appearances at those destinations. |

Report results by route, device type, load and network condition alongside overall counts. Use workload-level uncertainty intervals when runs share traffic, and avoid filling an entire incident with successful detections after one late alert. Publish the seed manifest, assumptions, simulator and policy versions with the scores. A partner pilot would need new measurements of radio handover, lift behavior and alert workload. [Kim et al., AAAI evaluation study](https://cdn.aaai.org/ojs/20680/20680-13-24693-1-2-20220628.pdf)
