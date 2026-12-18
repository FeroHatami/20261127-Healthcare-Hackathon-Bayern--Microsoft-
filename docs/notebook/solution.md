# The team’s proposed solution

The team proposes three connected capabilities. A live topology tells an operator what is communicating, a simulation establishes what is typical for a given mission, and device policies define which actions the hospital permits. The first demonstration can follow one robot, one parcel and one lift from dispatch to receipt.

**The decision to demonstrate is whether RX-01 may call Lift 1 for this delivery to Ward B.** Grant the call when the trip, destination and current lift state agree. Refuse a known unauthorized destination. Hold a new call when evidence is missing, a floor label is ambiguous or facilities has reserved the lift for a patient transfer. Show the operator the reason and who can resolve it.

## 1. Live topology of devices and activity

Show the physical route and the communication links as two selectable views of the same delivery. On the floor plan, show the robot, its destination, lift state and current parcel holder. On the communication map, show the dispatch service, vendor fleet controller, AGV, managed Wi-Fi, lift adapter, lift controller and ward scanner. Track ownership and coverage as the inventory expands across the building.

For each device show its role, vendor or adapter, last observation, source and freshness. For each link show its direction, permitted operation, most recent observed operation and an explicit unknown state. Selecting a lift request should reveal its trip ID, policy decision, reason and the lift’s own acknowledgement. Distinguish simulated, reported and independently confirmed events. A lost link should age visibly on the map.

Record which peers each device is expected to contact. Show the dispatch order, the robot’s observation and the lift controller’s report side by side, including discrepancies. Two copies of a report from the same gateway count as one source. Give the ward a simpler view of delivery status, parcel holder and next action. Use opaque trip IDs and coarse locations in operational logs. Keep detailed evidence access-controlled and redact support exports.

This proposed topology shows where the hospital grants a trip, where the vendor requests the lift, and what the monitor can observe. The lift’s separately reported status is available only on installations that expose it.

```mermaid
flowchart TD
    dispatch[Hospital dispatcher] -->|Delivery order| fleet[Vendor fleet manager]
    fleet <-->|Mission and telemetry over Wi-Fi| robot[AGV]
    dispatch -->|Trip authorization| adapter[Lift adapter]
    fleet -->|Service request for this AGV| adapter
    adapter <-->|Approved service call and response| lift[Lift controller]
    facilities[Facilities] -->|Local priority| lift
    scanner[Ward scanner] -->|Parcel receipt| dispatch
    fleet -.->|Reported position| monitor[Read-only activity monitor]
    adapter -.->|Decision and reason| monitor
    lift -.->|Separate status if available| monitor
```

## 2. Simulation, a route heatmap and mission-aware anomaly detection

Generate a proposed 10,000 varied, reproducible simulated missions across tasks, robot types, floor pairs, traffic levels and Wi-Fi conditions. Establish ordinary variation with benign examples such as a porter diversion, a lift queue and a network handover. Keep the labeled evaluation runs separate from the runs used to learn and tune the baseline.

Overlay route usage on each floor. Use warm red for frequently travelled segments, blue for rarely travelled segments, and a separate pattern for a segment with no observations. Show the legend, units, observation window and mission count. A corridor unavailable to robots needs its own policy marking. Provide individual route playback so an operator can inspect why a region appears warm. An activity map alone cannot identify malicious intent.

Compare observations with the active assignment and a baseline for similar trips. A wrong-floor request has a policy answer even on the first day. A long dwell or unfamiliar detour merits a confidence-qualified alert, the expected range and a request for corroborating evidence. [Experiment design](evaluation.md)

Include a normal Wi-Fi handover, an occupied lift and an approved diversion among the benign cases. Compare the learned score with simple rules for each mission phase on the same held-out trips. Report missed incidents, time to first alert and false alerts per normal robot-hour. Let an operator see both the underlying evidence and the action already taken by the policy.

## 3. A standard policy for each device role

Give procurement, IT and facilities a common template for the AGV, fleet manager, wireless network, lift adapter/controller and scanner. Record the owner, trusted identity, permitted peers, operations, required mission context, data fields, offline behavior, priority rules, incident lead and recovery criteria. Record variations by vendor and building, including what can actually be enforced.

A lift request should be attributable to a commissioned robot and an active trip, bound to an allowed floor pair and valid for a short interval. Facilities retains authority over lift priority and the manufacturer’s controller retains authority over physical movement and interlocks. A ward confirms receipt once and can see the current parcel holder while a trip is paused. [Proposed policy profiles](device-policies.md)

Use individual device identities for Wi-Fi admission where supported and separately authenticate the fleet-to-adapter connection. Check the dispatcher’s trip grant at the adapter. On reconnect, reconcile the existing reservation before issuing another request. Affected deliveries can switch to a named porter while facilities handles the lift’s current physical state. Ask suppliers how they rotate identities, verify updates, restore service and restrict time-limited maintenance access. [Evidence behind the first eight additions](research.md)

## Five additions from the final research round

| Proposed addition | How it works in this hospital scenario | When to use it |
| --- | --- | --- |
| **Match vendor floor names to one physical landing.** | Facilities approves a table for each lift and map revision. “Upper” on the robot and “01” on the lift can both mean hospital landing L2. An unfamiliar revision holds a new trip until facilities verifies the translation. | **First demo.** The same authorized robot can make a correct request or encounter an ambiguous map. [VDA 5050 map distribution](https://github.com/VDA5050/VDA5050/blob/main/VDA5050_EN.md) · [Open-RMF lift state](https://github.com/open-rmf/rmf_internal_msgs/blob/main/rmf_lift_msgs/msg/LiftState.msg) |
| **Preview a policy change.** | Replay the same trips under the current and proposed rules before activating a change. Show which ward deliveries would gain or lose access and who needs to review the change. | **First build check.** A candidate that accidentally blocks the routine Ward B delivery should be caught while the working rule is still active. [Policy Simulator precedent](https://docs.cloud.google.com/policy-intelligence/docs/iam-simulator-overview) |
| **Share lift capacity across vendors.** | Bound outstanding routine requests across fleets, merge retries and show the age of each waiting job. A patient-priority call prevents new robot boarding. Logistics can assign a porter when a delivery cannot wait. | **Next option if lift availability matters most.** Test three robots waiting at once and measure recovery after facilities clears the lift. [Hospital elevator congestion study](https://journals.sagepub.com/doi/full/10.1177/20552076261437181) |
| **Verify the parcel carried by a reusable tote.** | Bind the parcel to the tote for this trip. A tote seen at the ward is evidence of location. The matching parcel receipt closes the job. Staff can reconcile a wrong receipt and link a correction to the original record. | **Next option if custody matters most.** Reuse the same tote for two jobs and try yesterday’s parcel scan on today’s job. [GS1 EPCIS event guidance](https://ref.gs1.org/guidelines/epcis-cbv/2.0.0/) |
| **Check device integrity after maintenance.** | Before accepting a new dispatch, a verifier checks fresh device-bound evidence against approved software measurements. The console shows which components were covered and when. | **Partner pilot.** Use simulated results for discussion until the vendor confirms measurement and verification support. [IETF remote attestation architecture](https://www.rfc-editor.org/rfc/rfc9334.html) |

Each addition has a source, a test the team can run and a limit to what that test can establish. [Final research and acceptance tests](research.md#final-research-round)

## Three-minute audience exercise

Ask the audience to vote **Allow**, **Hold** or **Deny** on each new robot lift call. One person plays dispatch and another plays facilities. A judge can be the duty operator and ask to reveal one piece of evidence before voting.

| Time | What the audience sees | Reveal after the vote |
| --- | --- | --- |
| 0:00–0:40 | RX-01 is taking a pharmacy parcel to Ward B. The dispatch says L2, the fleet says “Upper” and the lift says “01”. | **Allow.** Reveal the facilities-approved mapping for this lift, the matching active revisions and a fresh available state. Different names describe the same landing. |
| 0:40–1:25 | Reset the same request with a newly reported fleet-map revision. The route still looks normal on the heatmap. | **Hold.** The current translation is unverified. Show zero forwarded calls and the facilities owner who can resolve the mismatch. |
| 1:25–2:10 | Reset with verified mappings. The same authenticated robot now asks for L1 as its delivery destination. | **Deny.** L1 is a known landing outside this trip’s permission. Retain the decision and expected destination in the evidence view. |
| 2:10–3:00 | Replay the routine request while facilities signals an urgent patient transfer. Ask the ward representative who has the parcel now. | **Hold the new robot call.** Facilities keeps priority. If logistics assigns a porter, record acceptance and the ward receipt. Show only the fields each role needs. |

Each round starts from a declared state. The scorecard is one line per round with the audience’s choice, the adapter’s reason, the number of calls forwarded and the current parcel holder. The routine, denied and priority stories have counterparts in the current fixtures. The aliases, changed revision and audience scorecard are proposed additions. [Existing scenario inputs](../../output/simulation/smart-roboward-scenarios.json)

## Questions to take to Tiffany

- Would you choose a confusing floor name, a patient waiting behind robots, or a ward unsure who has the parcel for the first demo? What would make the outcome convincing?
- Who could confirm which physical landing a vendor label means and sign off after a map or lift configuration change? What evidence would they use?
- If a legitimate trip is held, who needs the first notification, what action can they take and when does logistics give the parcel to a porter?

Record Tiffany’s selected scenario, the evidence she wants to see and the person who can verify the remaining site assumptions. Her answers are pending. Until then, the proposed first build is the floor-mapping check on the existing two-floor route, with the policy preview guarding the routine delivery.

These are design proposals. The existing prototype already supplies the clinic geometry, local fleet controller, scripted cases and a custody replay. [Project handoff](../history/first-prototype-README.md)
