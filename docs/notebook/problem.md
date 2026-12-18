# The problem

A pharmacy robot arrives at a shared lift. The lift receives a plausible request for Floor 2. Who sent it? Is Floor 2 part of this robot’s current delivery? Is the lift available for robots, or has a member of staff claimed priority for a patient transfer? A hospital needs answers before it grants robot access. The receiving ward also needs to know who holds the parcel if the trip pauses.

## What the hospital is trying to protect

- **People and service continuity.** Patients, staff and porters depend on the same corridors and lifts. A response to a suspicious robot must preserve emergency operation, accessible passenger service and a way to complete urgent deliveries.
- **Authority to act.** The dispatcher assigns the mission, the fleet manager directs its robot, and facilities controls access to the building systems. Different manufacturers supply the robots, fleet software, network and lift. A valid device can still request the wrong floor.
- **Patient and staff privacy.** A parcel label, a destination and a precise timeline can reveal sensitive information. The lift needs a floor and a service request. Investigators need a traceable sequence. The ward may need clinical details that neither of those parties needs.
- **Evidence an operator can trust.** Congestion, a Wi-Fi handover, a delayed message and a device fault can all look unusual. Staff need the expected action, observed action, source, age of the evidence and a safe next step. A finding of malicious intent needs corroboration.

## Questions to answer

| Team question | Evidence a convincing demonstration would provide |
| --- | --- |
| How do we identify a possible attack? | Trace one discrepancy from the assigned mission to an observation, show a plausible benign explanation and identify which independent source can confirm it. |
| How do we prevent an unauthorized action? | Show a floor request denied before forwarding to the lift and an ordinary delivery granted under the same policy. |
| How do heterogeneous devices communicate safely across Wi-Fi networks? | Show who authenticates each endpoint, which operations it may request, and how a handover or lost connection affects the mission. |
| How do we keep care moving? | Show facilities retaining lift priority, a porter taking custody when needed, and the receiving ward recording exactly one receipt. |

## Setting and scope

The wider ambition is a live inventory of connected equipment across the building. The proposed first demonstration covers one pharmacy-to-ward delivery, one shared lift, two floors, the supporting Wi-Fi and three simulated robots. Facilities, hospital IT, logistics, the receiving ward and the equipment suppliers would each need to validate parts of a real deployment. The current evidence comes from fictional cases and a browser simulation.

IFOHRA Challenge 9 asks for simple, practical ways to protect sensitive information and connected systems and to use data responsibly in robot-supported clinical workflows. The shared lift is the team’s chosen example. [Organizer brief](../challenge/challenge-brief.png) · [Team’s design cards](../C09-design-cards.md)
