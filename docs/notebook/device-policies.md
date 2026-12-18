# Device policies and the shared lift

These are proposed profiles for a hospital to review with its suppliers. They describe the operations the hospital wants to allow, evidence it needs, and behavior staff expect when communication fails. Record the responsible owner, applicable model and software version, approved peers, review date and outstanding exceptions on each installation’s profile.

## Who may do what

| Device or service | Owner to confirm | Permitted operation and minimum data | Acceptance example |
| --- | --- | --- | --- |
| Hospital dispatcher | Logistics with hospital IT | Create or cancel a trip with an opaque ID, robot, pickup, destination, time window and service class. Record the current parcel holder. | A revoked trip loses permission for new lift calls. The ward can still find the responsible delivery role. |
| Vendor fleet manager and AGV | Fleet engineering and vendor | Accept assigned jobs, report robot identity, position/zone, mission phase and heartbeat using supported authenticated interfaces. Preserve local motion safety during communication loss. | Robot A can report its own position. It cannot approve a trip, give itself patient priority, speak for Robot B or reopen a closed job. |
| Wi-Fi infrastructure | Hospital network team | Admit commissioned devices to the robotics network. Permit only necessary peers and services. Record connection and handover events with time and device identity. | A robot roams between approved access points and retains its permissions. Guest Wi-Fi has no path to lift control. A device with a revoked credential cannot reconnect under that identity. |
| Lift adapter | Facilities with lift supplier and IT | Accept a trip-scoped service request from a known client. Check the mission, floor pair, expiry, cancellation, duplicate state, lift availability and facilities priority before forwarding. | A trusted robot asking for an unauthorized floor receives a recorded refusal and the lift interface receives zero calls. A repeated accepted request returns its prior status. |
| Lift controller / approved interface | Facilities and lift manufacturer | Expose only supported service requests and the status that the model actually provides. The local controller owns car movement, doors, interlocks and applicable emergency modes. | An active priority or emergency mode precludes new robot reservations. Verify the behavior for a robot already waiting, boarding or in the cabin with the supplier. |
| Ward scanner / handoff station | Ward or logistics | Confirm custody for the right trip at the right station. Store the minimum receipt information needed by the ward. | A lift acknowledgement leaves the parcel in transit. A duplicate ward scan has one effect. A porter handoff records both transfer and eventual ward receipt. |
| Monitoring console and maintenance workstation | Security operations and fleet engineering | Monitoring reads redacted status and decisions. A named service engineer may obtain separately approved, time-limited maintenance access. | Viewing a route confers no motion or configuration privileges. Expiry ends the maintenance session and the audit identifies the reviewer and affected asset. |

A vendor gateway can attest to its connection with the hospital. If it represents several older robots behind a shared controller, record that group-level identity and the limits of per-robot attribution. Certificate enrollment, rotation, replacement of lost devices, support expiry, signed software updates and a tested restoration path belong in the supplier discussion. [NIST device capability baseline](https://csrc.nist.gov/pubs/ir/8259/a/final) · [ENISA hospital procurement guidance](https://www.enisa.europa.eu/publications/procurement-guidelines-for-the-cybersecurity-of-hospitals-and-healthcare-providers)

## One decision at the lift boundary

1. **Identify both parties.** Check the connection against the commissioned fleet client and the intended lift adapter. Use a vendor-supported authenticated channel. The dispatcher or a hospital-controlled authorization service issues the mission grant separately from the robot’s request.
2. **Match the operation to the trip.** Bind the grant to the requester, operation, named lift or authorized group, floors, validity window and mission state. Check revocation and patient priority at the point of use. Use a stable request ID bound to the trip and its parameters to recognize retries.
3. **Return one of three answers.** *Allow* a valid, timely request. *Deny* a known policy violation. *Hold* a new request when the adapter lacks fresh status or patient transport has priority. Explain the decision to the operator. A permanent denial and temporary unavailability need different recovery steps.
4. **Confirm the result.** Track requested, accepted, car assigned, verified arrival and receipt separately, where those signals exist. After a reconnect or ambiguous timeout, reconcile the outstanding trip with the lift adapter before resubmitting. When the outcome is unknown, show that state to the dispatcher.
5. **Record evidence and return control.** Log trip and request ID, authenticated party, adapter, expected and observed state, timestamp, freshness, policy version, decision, acknowledgement and operator action. Restrict detailed evidence and keep the clinical order mapping with its authorized owner.

**Example operator message for a simulated refusal**

> RX-01 requested Floor 1 as its next destination. Dispatch authorized a delivery to Ward B on Floor 2. The adapter refused the request and sent zero calls to the lift. Logistics should check whether dispatch changed the destination. The cause is under review.

The operator can distinguish a decision enforced by the adapter from a mismatch still being investigated. The ward sees the delivery status and current parcel holder.

## Wi-Fi, hardware and software boundaries

- **Approved network handover.** Use enterprise Wi-Fi with per-device certificate authentication where the equipment supports it. Validate the authentication server and use a separately authenticated application session for the robot or vendor gateway. Changing access point or IP address does not by itself grant new rights. Confirm coverage and roaming behavior on the route, particularly near lift doors and inside the car. [IETF EAP-TLS](https://www.rfc-editor.org/rfc/rfc9190.html) · [NIST industrial wireless deployment guide](https://www.nist.gov/publications/guide-industrial-wireless-systems-deployments)
- **Separate trust zones.** Give clinical systems, guest access, vendor maintenance, robotics and lift automation distinct access rules. Inventory expected connections from facilities records and approved passive observations. Mark assumed and unobserved connections. Test authorized maintenance access separately from routine dispatch. [Joint OT asset inventory guidance](https://www.cyber.gov.au/publication/foundations-for-ot-cybersecurity-asset-inventory-guidance-for-owners-and-operators) · [NIST OT security guide](https://csrc.nist.gov/pubs/sp/800/82/r3/final)
- **Modern and older lifts.** First request the exact model’s integration documentation, supported operations, physical status feedback, emergency semantics, network dependencies and support arrangement. A modern lift may offer a service-robot API. An older lift may have an approved discrete interface or an installer-supported gateway with limited status. Use a staffed handoff if facilities cannot confirm an automatic interface. Demonstrate the decision in software with a mock adapter until the site and manufacturer validate the connection. [Open Robotics lift integration](https://osrf.github.io/ros2multirobotbook/integration_lifts.html) · [SS 713 public scope](https://www.singaporestandardseshop.sg/Product/SSPdtDetail/4bc72ff7-951f-4a5e-b85f-edafe36a8a3d)

## An alert during a trip

| Observation | Immediate decision | Recovery evidence |
| --- | --- | --- |
| Two sources report mutually inconsistent floors | Flag a discrepancy, include source and age, and hold new dependent robot actions while facilities checks the lift. | A fresh, authoritative lift state and confirmed robot location. Two copies of one gateway report count as one source. |
| Robot loses telemetry during a Wi-Fi handover | Show the last known state and age. Defer new reservations requiring fresh evidence and use the approved local continuation or safe waiting procedure for the current phase. | Reauthenticate, retrieve the active reservation and reconcile custody before resuming. |
| Robot is boarding or already in the cabin when priority changes | Facilities and the lift controller apply the site-approved procedure for that physical phase. The console can inhibit future robot jobs. A remote stop in a doorway can create a new hazard. | An operator confirms the cabin/doorway is clear or the robot is at the approved handoff position. |
| Service remains unavailable and a delivery is urgent | Logistics assigns a porter, records the transfer and tells the ward who has the parcel. | Ward receipt is recorded once and logistics reconciles the manual and automatic queues. |

Facilities should exercise all three physical phases against the installed controller and hospital emergency plan. The simulator’s immediate priority acknowledgement measures a software response. Door clearance, passenger wait and physical travel require separate observations. [Existing project limits](../history/first-prototype-README.md) · [Team incident-response notes](../../output/pdf/hospital-agv-incident-response.pdf)
