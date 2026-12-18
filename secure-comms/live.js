// Live simulation: ten robots, a pharmacist and an attacker in the 3D clinic, with one of the nine pipelines in force.
// The robots and their movement are an illustration. Every attack result is computed here, when it is shown,
// by SecureAttacks (attacks.js) against SecureComms (comms.js): the same code as the measured comparison.
(function () {
  "use strict";
  const A = SecureAttacks, INFO = SecureInfo, IDS = "ABCDEFGHI".split("");
  const $ = id => document.getElementById("lv-" + id);
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const SWEEP_MS = 75, REPLAY_MS = 620;

  // Everyday names for the feed, and what a successful attack does on the map: theft, lift, flood, robot, data, log or nothing.
  const META = {
    T25: ["Reroute a medication robot", "theft"], T26: ["Take the lift hostage", "lift"], T01: ["Listen in on a delivery", "data"],
    T08: ["Genuine robot asks for the wrong floor", "robot", "WRONG FLOOR"], T02: ["Call the lift from outside", "lift"],
    T03: ["Replay a recorded lift call", "lift"], T04: ["Change the floor in transit", "robot", "WRONG FLOOR"],
    T05: ["One robot poses as another", "lift"], T06: ["Lift call with no delivery", "lift"], T07: ["Hacked fleet server invents a call", "lift"],
    T09: ["A retired robot keeps working", "lift"], T10: ["Steal a credential off the network", "lift"],
    T11: ["Hold a call and release it later", "lift"], T12: ["Forge the lift's answer", "robot", "FOOLED"], T13: ["Pose as the lift", "robot", "FOOLED"],
    T14: ["Flood from one hacked robot", "flood"], T15: ["Decrypt recordings with stolen keys", "data"], T16: ["Rewrite the audit log", "log"],
    T17: ["Patient data sent along", "data"], T18: ["Hide the lift's status", "lift"], T19: ["Call the lift from far away", "lift"],
    T22: ["Lock out a genuine robot", "robot", "LOCKED OUT"], T29: ["Use a replaced server's credentials", "lift"],
    T20: ["Hacked dispatcher issues a wrong grant", "lift"], T21: ["Watch message timing", ""], T23: ["Fleet server reads deliveries", "data"],
    T24: ["Flood the lift directly", "flood"], T27: ["Fleet server stops relaying", ""], T28: ["Flood from the wired network", "flood"]
  };
  const CORE = Object.keys(META).map(id => A.ATTACKS.find(a => a.id === id)).filter(a => a && !a.limit);
  const LIMITS = A.ATTACKS.filter(a => a.limit);
  const CHIPS = [
    ["Guest list", "B"], ["Single-use ticket", "C"], ["Signed messages", "DFGHI"], ["Encrypted hops", "EGHI"],
    ["Trip grant", "FGHI"], ["Only needed data", "GHI"], ["Breaker per robot", "GHI"],
    ["Lift situation check", "GHI"], ["Signed log", "GHI"], ["Second signature", "HI"],
    ["Sealed end to end", "I"], ["Signed missions", "I"]];
  // Short forms of the everyday names in info.js, sized for the rail.
  const RAIL = {A: ["Open network", "An unlocked door"], B: ["Guest list at the entrance", "Inside, nobody checks again"],
    C: ["Single-use tickets", "A copied ticket still works"], D: ["A badge on every message", "Who is asking, not if they may"],
    E: ["Armoured van between stops", "The server in the middle reads it"], F: ["Boarding pass for one trip", "One robot, one floor, ten minutes"],
    G: ["Van, pass and a guard", "Combined, plus a check of the lift"], H: ["Two signatures", "No system orders a trip alone"],
    I: ["Sealed envelope", "Nothing in the middle is trusted"]};
  // The picture from daily life for each approach, shortened from info.js to one line.
  const LIKE = {A: "An unlocked door.", B: "A guest list at the entrance. Once you are inside, nobody checks again.",
    C: "A cinema ticket. Valid once, but whoever holds it gets in.", D: "A staff badge. It proves who you are, not where you may go.",
    E: "An armoured van between stops. But the depot in the middle opens every parcel.", F: "A boarding pass in your name, for one flight, checked at the gate.",
    G: "The armoured van, the boarding pass, and a guard who checks the lift is really free.", H: "Two signatures on the cheque, on top of the van, the pass and the guard.",
    I: "A sealed envelope. The courier in the middle carries it and cannot open it."};
  const FIELD_WORDS = {patient: "patient", order: "medication", ward: "ward", trip: "trip", floor: "floor"};

  // ---------- message path strip ----------
  const strip = $("strip");
  const NODES = {pharm: [62, 26, "Pharmacist", 104], disp: [190, 26, "Dispatcher", 104], fleet: [345, 26, "Fleet server", 110],
    adapter: [515, 26, "Lift adapter", 110], lift: [655, 26, "Lift", 70], robots: [205, 88, "10 robots", 104], atk: [520, 88, "Attacker", 104]};
  const WIRE = [268, 60];
  const TARGET = {PATH: WIRE, LEAK: WIRE, OUT: NODES.adapter, DEV: NODES.robots, FLEET: NODES.fleet, DISPATCHER: NODES.disp, LOG: NODES.adapter, NONE: NODES.adapter};
  const NODE_OF = {OUT: "adapter", DEV: "robots", FLEET: "fleet", DISPATCHER: "disp", LOG: "adapter", NONE: "adapter"};
  const sv = {};
  function buildStrip() {
    const link = (a, b, key) => { sv[key] = el("line", {class: "sv-link", x1: a[0], y1: a[1], x2: b[0], y2: b[1]}, strip); };
    sv.seal = el("path", {class: "sv-seal", d: "M205 88 L296 40 L345 26 L515 26"}, strip);
    link([114, 26], [138, 26], "l0"); link([242, 26], [290, 26], "l1"); link([400, 26], [460, 26], "l2"); link([570, 26], [620, 26], "l3");
    link([240, 76], [296, 40], "l4");
    sv.capHop = el("text", {class: "sv-cap", x: 430, y: 16}, strip, "");
    sv.capWifi = el("text", {class: "sv-cap", x: 262, y: 104, style: "text-anchor:start"}, strip, "");
    sv.capFleet = el("text", {class: "sv-sub", x: 322, y: 57, style: "text-anchor:start"}, strip, "");
    for (const k in NODES) {
      const [x, y, label, w] = NODES[k];
      const g = el("g", {class: "sv-node" + (k === "atk" ? " atk" : "")}, strip);
      el("rect", {x: x - w / 2, y: y - 14, width: w, height: 28, rx: 14}, g);
      el("text", {x, y: y + 4}, g, label);
      sv[k] = g;
    }
    sv.pulses = el("g", {}, strip);
  }
  function paintStrip(id) {
    const enc = "EGHI".includes(id);
    sv.l2.setAttribute("class", "sv-link" + (enc ? " enc" : "")); sv.l4.setAttribute("class", "sv-link" + (enc ? " enc" : ""));
    sv.seal.setAttribute("class", "sv-seal" + (id === "I" ? " on" : ""));
    sv.capHop.textContent = id === "I" ? "sealed" : enc ? "encrypted" : "readable"; sv.capHop.setAttribute("class", "sv-cap" + (enc ? " enc" : ""));
    sv.capWifi.textContent = enc ? "Wi-Fi, encrypted" : "Wi-Fi, readable"; sv.capWifi.setAttribute("class", "sv-cap" + (enc ? " enc" : ""));
    sv.capFleet.textContent = id === "I" ? "carries it, cannot read it" : enc ? "opens every message" : "";
  }
  function pulse(from, to, color, ms, then) {
    const c = el("circle", {r: 4.5, fill: color, cx: from[0], cy: from[1]}, sv.pulses), t0 = performance.now();
    const go = now => {
      const k = Math.min(1, (now - t0) / ms);
      c.setAttribute("cx", from[0] + (to[0] - from[0]) * k); c.setAttribute("cy", from[1] + (to[1] - from[1]) * k);
      if (k < 1) requestAnimationFrame(go); else { c.remove(); if (then) then(); }
    };
    requestAnimationFrame(go);
  }
  function burst(at, color) {
    const c = el("circle", {r: 5, cx: at[0], cy: at[1], fill: "none", stroke: color, "stroke-width": 2.5}, sv.pulses), t0 = performance.now();
    const go = now => { const k = Math.min(1, (now - t0) / 420); c.setAttribute("r", 5 + 13 * k); c.setAttribute("opacity", 1 - k); if (k < 1) requestAnimationFrame(go); else c.remove(); };
    requestAnimationFrame(go);
  }
  function flashNode(key, cls) { const g = sv[key]; if (!g) return; g.classList.add(cls); clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove("hit", "held"), 520); }
  function orderPulse() {
    const p = k => [NODES[k][0], NODES[k][1]];
    pulse(p("pharm"), p("disp"), "#08664f", 220, () => pulse(p("disp"), p("fleet"), "#08664f", 240, () => pulse(p("fleet"), p("robots"), "#08664f", 260)));
  }
  function liftPulse() { const p = k => [NODES[k][0], NODES[k][1]]; pulse(p("robots"), p("fleet"), "#08664f", 200, () => pulse(p("fleet"), p("adapter"), "#08664f", 220, () => pulse(p("adapter"), p("lift"), "#08664f", 180))); }

  // ---------- 3D clinic ----------
  // The building is the team's clinic model (Clinic-World.glb) and the robots drive on its lane network (clinic3d/network.json).
  const T = THREE, NET = JSON.parse(document.getElementById("lv-network").textContent), ND = NET.nodes;
  const stage = $("stage3d"), canvas = $("canvas"), pinsEl = $("pins");
  const SPEED = 6.4, RIDE = 9, SLOT = 2.1, SCALE = 2.1, LANE = 0.62;
  const STN = {
    PHARM: {node: "L1/384", name: "Pharmacy"}, COLL: {node: "L1/398", name: "Specimen desk"}, STORES: {node: "L1/409", name: "Supply store"},
    BAY: {node: "L1/390", name: "Robot bay"}, EXIT: {node: "L1/415", name: "Exit"},
    WARDA: {node: "L2/297", name: "Ward A"}, WARDB: {node: "L2/294", name: "Ward B"}, WARDC: {node: "L2/304", name: "Ward C"},
    LABO: {node: "L2/299", name: "Lab intake"}, ICU: {node: "L2/313", name: "Intensive care"}};
  const FLEET = [
    ["RX-01", "rx", "PHARM"], ["RX-02", "rx", "PHARM"], ["RX-03", "rx", "PHARM"], ["RX-04", "rx", "PHARM"],
    ["LAB-05", "lab", "COLL"], ["LAB-06", "lab", "COLL"], ["LAB-07", "lab", "LABO"],
    ["SUP-08", "sup", "STORES"], ["SUP-09", "sup", "STORES"], ["SUP-10", "sup", "STORES"]];
  const LOOK = {rx: {color: "#08664f", shape: "cabinet"}, lab: {color: "#285f91", shape: "pod"}, sup: {color: "#8a6a12", shape: "shelves"}};
  const DESTS = {rx: ["WARDA", "WARDB", "WARDC", "ICU"], "LAB-07": ["WARDA", "WARDB", "WARDC", "ICU"], lab: ["LABO", "LABO", "WARDB"],
    sup: ["BAY", "COLL", "PHARM", "BAY", "WARDB"]};
  const ADJ = {}; for (const [a, b] of NET.edges) (ADJ[a] = ADJ[a] || []).push(b);
  const CAB = new Set(NET.cabins), PRE = {};                       // PRE: the lane node in front of the lift on each floor
  for (const c of NET.cabins) PRE[ND[c].floor] = ADJ[c].find(k => !CAB.has(k));
  const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const cost = (a, b) => CAB.has(a) && CAB.has(b) ? 8 : gap(ND[a], ND[b]);
  function pathNodes(from, to) {
    const d = {[from]: 0}, prev = {}, open = new Set([from]), seen = new Set();
    while (open.size) {
      let u = null; for (const k of open) if (u === null || d[k] < d[u]) u = k;
      open.delete(u); if (u === to) break; seen.add(u);
      for (const v of ADJ[u] || []) { if (seen.has(v)) continue; const nd = d[u] + cost(u, v); if (d[v] === undefined || nd < d[v]) { d[v] = nd; prev[v] = u; open.add(v); } }
    }
    const out = [to]; while (out[0] !== from) { if (!(out[0] in prev)) return [from]; out.unshift(prev[out[0]]); }
    return out;
  }
  // The lane leading away from a node, as a line robots can queue or park along.
  function laneFrom(start) {
    const ids = [start]; let prev = null, cur = start, len = 0;
    while (len < 16) { const nx = (ADJ[cur] || []).find(k => k !== prev && !CAB.has(k) && !ids.includes(k)); if (!nx) break; len += cost(cur, nx); ids.push(nx); prev = cur; cur = nx; }
    return ids.map(k => ND[k]);
  }
  function along(poly, s) {
    for (let i = 1; i < poly.length; i++) {
      const a = poly[i - 1], b = poly[i], l = gap(a, b);
      if (s <= l || i === poly.length - 1) { const k = Math.min(1, s / l); return {x: a.x + (b.x - a.x) * k, y: a.y, z: a.z + (b.z - a.z) * k}; }
      s -= l;
    }
    return {x: poly[0].x, y: poly[0].y, z: poly[0].z};
  }
  for (const k in STN) { STN[k].lane = laneFrom(STN[k].node); STN[k].floor = ND[STN[k].node].floor; }

  const robots = [], lift = {occ: null, heldUntil: 0, label: ""}, queue = {L1: [], L2: []};
  let clock = 0, orders = 0, done = 0, lastOrder = 0, sayUntil = 0;
  let renderer, scene, camera, controls, liftBox, sayPin, liftPin, hacker, hackerGlass, rageUntil = 0, far = 77, userMoved = false, ok3d = false;
  const fx = [], pins = [];

  function readModel(bytes) {                                              // same glTF subset as clinic3d/viewer.js
    const data = new DataView(bytes.buffer), jsonLength = data.getUint32(12, true);
    const gltf = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))), binary = 28 + jsonLength;
    const types = {5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}, widths = {SCALAR: 1, VEC3: 3, VEC4: 4};
    const attribute = index => {
      const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView], width = widths[a.type];
      return new T.BufferAttribute(new types[a.componentType](bytes.buffer, binary + (view.byteOffset || 0) + (a.byteOffset || 0), a.count * width), width, !!a.normalized);
    };
    const geometries = gltf.meshes.map(mesh => {
      const p = mesh.primitives[0], g = new T.BufferGeometry();
      g.setAttribute("position", attribute(p.attributes.POSITION)); g.setAttribute("normal", attribute(p.attributes.NORMAL));
      g.setAttribute("color", attribute(p.attributes.COLOR_0)); g.setIndex(attribute(p.indices)); g.computeBoundingSphere();
      return g;
    });
    const solid = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.87, metalness: 0});
    const glass = solid.clone(); glass.transparent = true; glass.opacity = 0.3; glass.depthWrite = false;   // the upper floor is see-through
    for (const root of gltf.scenes[gltf.scene].nodes) {
      const floor = gltf.nodes[root], group = new T.Group(), placements = new Map(), material = floor.name === "L2" ? glass : solid;
      group.position.fromArray(floor.translation);
      for (const index of floor.children) {
        const part = gltf.nodes[index], pose = new T.Object3D();
        if (part.translation) pose.position.fromArray(part.translation);
        if (part.rotation) pose.quaternion.fromArray(part.rotation);
        pose.updateMatrix();
        if (!placements.has(part.mesh)) placements.set(part.mesh, []);
        placements.get(part.mesh).push(pose.matrix);
      }
      for (const [index, poses] of placements) {
        let object;
        if (poses.length === 1) { object = new T.Mesh(geometries[index], material); object.applyMatrix4(poses[0]); }
        else { object = new T.InstancedMesh(geometries[index], material, poses.length); poses.forEach((m, i) => object.setMatrixAt(i, m)); object.instanceMatrix.needsUpdate = true; }
        if (floor.name === "L2") object.renderOrder = 2;
        group.add(object);
      }
      scene.add(group);
    }
  }
  function pin(cls, text) {
    const e = document.createElement("span"); e.className = "lv-pin " + cls; e.textContent = text; pinsEl.appendChild(e);
    const p = {e, at: new T.Vector3(), lift: 0, shown: true}; pins.push(p); return p;
  }
  const ATK = new T.Vector3(-4, 0, 22), HOME_DIR = new T.Vector3(0.34, 0.74, 1).normalize(), AIM = new T.Vector3(1, 5, 2.5), FAR = 77;
  function buildMap() {
    try {
      scene = new T.Scene(); scene.background = new T.Color(0xeef3ee);
      renderer = new T.WebGLRenderer({canvas, antialias: true, powerPreference: "high-performance"});
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      readModel(Uint8Array.from(atob(document.getElementById("lv-glb").textContent.trim()), c => c.charCodeAt(0)));
      scene.add(new T.HemisphereLight(0xf6fcff, 0xb5ad97, 1.6));
      const sun = new T.DirectionalLight(0xfff3dc, 2.1); sun.position.set(-36, 73, 36); scene.add(sun);
      const ground = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({color: 0xe3ebe3, roughness: 1})); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; scene.add(ground);
      camera = new T.PerspectiveCamera(30, 2, 1, 700);
      controls = new T.OrbitControls(camera, canvas); controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 20; controls.maxDistance = 220; controls.enablePan = false;
      controls.target.copy(AIM); camera.position.copy(AIM).addScaledVector(HOME_DIR, FAR); controls.update();
      controls.addEventListener("start", () => { userMoved = true; });
      ok3d = true;
    } catch (error) { console.warn("3D view:", error); $("msg3d").hidden = false; return; }
    const cab = ND[NET.cabins[0]];
    liftBox = new T.Mesh(new T.BoxGeometry(4.2, 14, 4.2), new T.MeshBasicMaterial({color: 0x17674c, transparent: true, opacity: 0.2, depthWrite: false}));
    liftBox.position.set(cab.x, 7, cab.z); liftBox.renderOrder = 3; scene.add(liftBox);
    liftPin = pin("lift", "Shared lift"); liftPin.at.set(cab.x, 14.6, cab.z);
    for (const k in STN) { const n = ND[STN[k].node], p = pin("place" + (k === "EXIT" ? " exit" : ""), STN[k].name); p.at.set(n.x, n.y + 0.2, n.z); p.lift = -14; }
    // The attacker and the pharmacist are the hacker and the nurse of the live hack demo (gate/hacker/fleet-layer.js).
    const ph = ND[STN.PHARM.node], nurse = window.LiveCharacters.makeNurse();
    nurse.scale.setScalar(0.8); nurse.position.set(ph.x - 2.6, 0, ph.z - 1.2); nurse.rotation.y = 0.5; scene.add(nurse);
    pin("who", "Pharmacist").at.set(ph.x - 2.6, 3.4, ph.z - 1.2);
    sayPin = pin("say", ""); sayPin.at.set(ph.x - 2.6, 5.4, ph.z - 1.2); sayPin.shown = false;
    hacker = window.LiveCharacters.makeHacker(); hackerGlass = window.LiveCharacters.glass();
    hacker.scale.setScalar(1.25); hacker.position.copy(ATK); scene.add(hacker);
    const pad = new T.Mesh(new T.CylinderGeometry(5, 5, 0.12, 48), new T.MeshStandardMaterial({color: 0xd9cfcb})); pad.position.set(ATK.x, 0.02, ATK.z + 1.2); scene.add(pad);
    pin("who bad", "Attacker").at.set(ATK.x, 5.3, ATK.z);
    const slots = {};
    for (const [id, kind, home] of FLEET) {
      const n = slots[home] = (slots[home] || 0) + 1, at = along(STN[home].lane, (n - 1) * SLOT), root = new T.Group();
      const body = window.LiveRobotModel(LOOK[kind], NET.courierSize); body.scale.setScalar(SCALE);
      const ring = new T.Mesh(new T.RingGeometry(1.5, 1.95, 40), new T.MeshBasicMaterial({color: 0xc0281b, side: T.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false}));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; ring.visible = false;
      root.add(body, ring); root.position.set(at.x, at.y, at.z); scene.add(root);
      robots.push({id, kind, home, slot: n - 1, root, ring, pin: pin("bot " + kind, id), x: at.x, y: at.y, z: at.z, yaw: 0, floor: STN[home].floor, at: home, node: STN[home].node,
        state: "idle", next: 0.3 + robots.length * 0.45, pts: [], i: 0, bad: false, badUntil: 0, safeUntil: 0, tag: "", job: null, dest: home, inLift: false});
    }
    // The page opens in the middle of a shift: half the fleet is already out.
    for (const [id, key] of [["RX-02", "WARDA"], ["RX-04", "ICU"], ["LAB-06", "LABO"], ["SUP-09", "BAY"], ["SUP-10", "COLL"]]) {
      const r = robots.find(x => x.id === id), n = ND[STN[key].node];
      Object.assign(r, {x: n.x, y: n.y, z: n.z, floor: n.floor, at: key, dest: key, node: STN[key].node, job: "out", state: "dwell", until: 0.4 + Math.random() * 2.4});
      r.root.position.set(n.x, n.y, n.z);
    }
    new ResizeObserver(resize).observe(stage); resize();
  }
  function resize() {
    if (!ok3d || !stage.clientWidth) return;
    renderer.setSize(stage.clientWidth, stage.clientHeight, false); camera.aspect = stage.clientWidth / stage.clientHeight; camera.updateProjectionMatrix();
    far = Math.max(74, 67 / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));   // keep the whole building in a narrow stage
  }

  // ---------- robots ----------
  const unqueue = r => { for (const f of ["L1", "L2"]) { const i = queue[f].indexOf(r); if (i >= 0) queue[f].splice(i, 1); } };
  function routeTo(r, key, slot) {
    const st = STN[key], ids = pathNodes(r.node, st.node), pts = [];
    for (let i = 0; i < ids.length; i++) {
      const n = ND[ids[i]], p = {x: n.x, y: n.y, z: n.z, id: ids[i]};
      if (CAB.has(ids[i])) { if (i > 0 && CAB.has(ids[i - 1])) p.ride = true; else if (CAB.has(ids[i + 1])) p.lift = true; }
      if (i > 1 && CAB.has(ids[i - 1]) && CAB.has(ids[i - 2])) p.out = true;
      pts.push(p);
    }
    // Skip a first lane node that lies behind a robot parked further out on the lane, and a last one beyond its parking place.
    while (pts.length > 1 && !pts[0].lift && !pts[1].ride && gap(r, pts[1]) < gap(pts[0], pts[1])) pts.shift();
    if (slot > 0) {
      const end = along(st.lane, slot * SLOT);
      while (pts.length > 1 && !pts[pts.length - 1].out && !pts[pts.length - 1].ride && gap(end, pts[pts.length - 2]) < gap(pts[pts.length - 1], pts[pts.length - 2])) pts.pop();
      pts.push(end);
    }
    unqueue(r); r.pts = pts; r.i = 0; r.at = null; r.dest = key; r.state = "move";
  }
  function start(r, key, job) {
    r.job = job;
    const busy = robots.filter(o => o !== r && (o.dest === key || o.at === key)).length;
    routeTo(r, key, job === "home" ? r.slot : job === "theft" ? 0 : Math.min(busy, 3));
  }
  function order(manual) {
    const free = robots.filter(r => r.kind === "rx" && r.state === "idle" && r.at === r.home && !r.bad);
    if (!free.length) return false;
    const r = free[0], dest = pick(DESTS.rx);
    orders++; $("orders").textContent = orders; lastOrder = clock;
    if (sayPin) { sayPin.e.textContent = "Pharmacist: " + r.id + " to " + STN[dest].name; sayUntil = clock + 1.9; }
    orderPulse();
    r.next = Infinity; setTimeout(() => { if (r.state === "idle" && !r.bad) start(r, dest, "out"); }, manual ? 250 : 500);
    return true;
  }
  function arrive(r) {
    if (r.job === "out") { r.at = r.dest; r.state = "dwell"; r.until = clock + 1.2; }
    else if (r.job === "theft") { r.at = "EXIT"; r.state = "stolen"; r.until = clock + 2.6; r.tag = "GONE"; }
    else { r.at = r.home; r.state = "idle"; r.next = r.kind === "rx" ? Infinity : clock + 1.2 + Math.random() * 2.8; r.job = null; }
  }
  function home(r) { r.bad = false; r.tag = ""; if (r.inLift) return; start(r, r.home, "home"); }
  function step(r, dt) {
    if (r.state === "idle") { if (r.kind !== "rx" && clock >= r.next) start(r, pick((DESTS[r.id] || DESTS[r.kind]).filter(d => d !== r.at)), "out"); return; }
    if (r.state === "dwell") { if (clock >= r.until) { done++; $("done").textContent = done; start(r, r.home, "home"); } return; }
    if (r.state === "stolen") { if (clock >= r.until) home(r); return; }
    let left = (r.pts[r.i] && r.pts[r.i].ride ? RIDE : SPEED * (r.bad ? 1.15 : 1)) * dt;
    while (left > 0 && r.i < r.pts.length) {
      const p = r.pts[r.i], nextUp = r.pts[r.i + 1];
      if (!r.inLift && (p.lift || (nextUp && nextUp.lift))) {
        const q = queue[r.floor], pre = ND[PRE[r.floor]];
        if (!q.includes(r) && gap(r, pre) < 11) q.push(r);
        const qi = q.indexOf(r);
        if (qi > 0 && gap(r, pre) <= qi * SLOT + 0.2) { r.state = "wait"; return; }                       // hold a place in the queue
        if (p.lift) {
          if (clock < lift.heldUntil || lift.occ || qi !== 0) { r.state = "wait"; return; }
          lift.occ = r; r.inLift = true; unqueue(r); liftPulse();
        }
      }
      r.state = "move";
      const dx = p.x - r.x, dy = p.y - r.y, dz = p.z - r.z, d = Math.hypot(dx, dy, dz);
      if (Math.hypot(dx, dz) > 0.05) r.yawTo = Math.atan2(dx, dz);
      if (d <= left) {
        r.x = p.x; r.y = p.y; r.z = p.z; left -= d; r.i++; if (p.id) r.node = p.id;
        if (p.ride) { r.floor = ND[p.id].floor; lift.occ = null; left = 0; }
        if (p.out) r.inLift = false;
      } else { r.x += dx / d * left; r.y += dy / d * left; r.z += dz / d * left; left = 0; }
    }
    if (r.i >= r.pts.length) { r.inLift = false; arrive(r); }
  }
  const v3 = new T.Vector3();
  function draw(r) {
    const yawTo = r.yawTo == null ? r.yaw : r.yawTo, turn = Math.atan2(Math.sin(yawTo - r.yaw), Math.cos(yawTo - r.yaw));
    r.yaw += turn * 0.22;
    const side = r.state === "idle" || r.state === "dwell" || r.state === "stolen" || r.inLift ? 0 : LANE;   // keep right, so opposing robots pass each other
    const tx = r.x - Math.cos(r.yaw) * side, tz = r.z + Math.sin(r.yaw) * side, pos = r.root.position;
    pos.x += (tx - pos.x) * 0.3; pos.z += (tz - pos.z) * 0.3; pos.y = r.y; r.root.rotation.y = r.yaw;
    const bad = r.bad || clock < r.badUntil, safe = clock < r.safeUntil;
    r.ring.visible = bad || safe; if (r.ring.visible) { r.ring.material.color.set(bad ? 0xc0281b : 0x08a36f); r.ring.scale.setScalar(1 + 0.18 * Math.sin(clock * 9)); }
    r.pin.at.set(pos.x, pos.y + 3.6, pos.z);
    const text = bad && r.tag ? r.tag : r.id; if (r.pin.e.textContent !== text) r.pin.e.textContent = text;
    r.pin.e.className = "lv-pin bot " + r.kind + (bad ? " bad" : "") + (r.state === "wait" ? " wait" : "");
  }
  // An attack flies from the attacker to its target in the building, then flashes green (held) or red (through).
  function shot(to, blocked) {
    if (!ok3d) return;
    const ball = new T.Mesh(new T.SphereGeometry(0.75, 14, 10), new T.MeshBasicMaterial({color: 0xe5384f}));
    const from = new T.Vector3(ATK.x, 2.4, ATK.z + 3.4), end = to.clone(); scene.add(ball);
    fx.push({t: 0, dur: 0.3, run(k) { ball.position.lerpVectors(from, end, k); ball.position.y += Math.sin(k * Math.PI) * 9; }, done() {
      scene.remove(ball);
      const ring = new T.Mesh(new T.RingGeometry(1.2, 1.9, 36), new T.MeshBasicMaterial({color: blocked ? 0x08a36f : 0xe5384f, side: T.DoubleSide, transparent: true, depthWrite: false}));
      ring.rotation.x = -Math.PI / 2; ring.position.copy(end); ring.position.y += 0.3; ring.renderOrder = 4; scene.add(ring);
      fx.push({t: 0, dur: 0.5, run(k) { ring.scale.setScalar(1 + 2.6 * k); ring.material.opacity = 1 - k; }, done() { scene.remove(ring); }});
    }});
  }
  function place(p) {
    v3.copy(p.at).project(camera);
    const show = p.shown && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
    if (p.e.hidden === show) p.e.hidden = !show;
    if (show) p.e.style.transform = "translate(" + ((v3.x * 0.5 + 0.5) * stage.clientWidth).toFixed(1) + "px," + ((-v3.y * 0.5 + 0.5) * stage.clientHeight - p.lift).toFixed(1) + "px) translate(-50%,-100%)";
  }
  let last = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt;
    if (clock - lastOrder > 2.3) { lastOrder = clock; order(false); }
    for (const r of robots) { step(r, dt); if (ok3d) draw(r); }
    if (ok3d) {
      const held = clock < lift.heldUntil;
      liftBox.material.color.set(held ? 0xe5384f : 0x17674c); liftBox.material.opacity = held ? 0.42 + 0.12 * Math.sin(clock * 10) : lift.occ ? 0.3 : 0.16;
      const t = held ? "Shared lift: " + lift.label : lift.occ ? "Shared lift: " + lift.occ.id : "Shared lift";
      if (liftPin.e.textContent !== t) { liftPin.e.textContent = t; liftPin.e.className = "lv-pin lift" + (held ? " bad" : ""); }
      sayPin.shown = clock < sayUntil;
      const u = hacker.userData, rage = Math.max(0, rageUntil - clock) / 0.7;                // he types while attacking and rages when stopped
      u.arms.forEach((arm, i) => { arm.rotation.x = -1.0 + (attackOn ? Math.sin(clock * 22 + i * 2) * 0.28 : 0); });
      u.head.rotation.z = Math.sin(clock * 1.5) * 0.04 + Math.sin(rage * 45) * 0.16 * rage;
      u.glow.material.opacity = attackOn ? 0.45 + Math.sin(clock * 20) * 0.2 : 0.2;
      hackerGlass.color.setHex(rage > 0.55 ? 0xffffff : 0xe5384f);
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; f.run(Math.min(1, f.t / f.dur)); if (f.t >= f.dur) { fx.splice(i, 1); f.done(); } }
      if (!userMoved) {                                                     // a slow sway until someone takes the camera
        const a = 0.27 * Math.sin(clock * 0.25), d = v3.copy(HOME_DIR).applyAxisAngle(T.Object3D.DEFAULT_UP, a);
        camera.position.copy(AIM).addScaledVector(d, far); camera.lookAt(AIM);
      } else controls.update();
      camera.updateMatrixWorld(); renderer.render(scene, camera);
      for (const p of pins) place(p);
    }
    requestAnimationFrame(frame);
  }

  // ---------- what a successful attack does on the map ----------
  const gains = {theft: 0, lift: 0, log: false};
  function moving() { return robots.filter(r => (r.state === "move" || r.state === "wait") && !r.inLift && !r.bad); }
  function effect(a, res) {
    const [, kind, tag] = META[a.id], cab = ND[NET.cabins[0]], m = moving();
    const target = new T.Vector3(1.5, 13, -2);                            // the network, shown above the building
    if (kind === "lift" || kind === "flood") target.set(cab.x, 1.2, cab.z);
    if (res.blocked) {
      if ((kind === "theft" || kind === "robot") && m.length) { const r = pick(m); r.safeUntil = clock + 0.9; target.copy(r.root.position); }
      shot(target, true); rageUntil = clock + 0.7;
      return;
    }
    if (kind === "theft") {
      const pool = robots.filter(r => !r.inLift && !r.bad && r.state !== "stolen"), near = pool.filter(r => r.floor === "L1" && r.kind === "rx");
      const r = near.length ? pick(near) : pool.filter(x => x.floor === "L1")[0] || pool[0];
      if (r) { r.bad = true; r.tag = "REROUTED"; start(r, "EXIT", "theft"); gains.theft++; target.copy(r.root.position); }
    } else if (kind === "lift" || kind === "flood") {
      lift.heldUntil = Math.max(lift.heldUntil, clock + 0.95); lift.label = kind === "flood" ? "flooded" : "forged call"; gains.lift++;
    } else if (kind === "robot") {
      if (m.length) { const r = pick(m); r.badUntil = clock + 1.6; r.tag = tag; target.copy(r.root.position); }
    } else if (kind === "log") gains.log = true;
    shot(target, false);
    paintGains();
  }
  function paintGains() {
    const set = (id, text, bad) => { const e = $(id); e.textContent = text; e.className = bad ? "bad" : "ok"; };
    set("g-theft", gains.theft, gains.theft > 0); set("g-lift", gains.lift, gains.lift > 0);
    set("g-log", gains.log ? "Rewritten, unnoticed" : "Intact", gains.log);
  }

  // ---------- pipelines, sweep and score ----------
  let cur = "A", gen = 0, attackOn = false, touring = false;
  const scores = {};
  // Colour follows what got through so far, so a strong approach never looks weak while its count is still rising.
  const level = (through, of) => through === 0 ? "top" : through * 2 < of ? "mid" : "low";
  function buildRail() {
    $("rail").innerHTML = IDS.map(id => {
      return '<li><button type="button" data-id="' + id + '" aria-pressed="false"><span class="l">' + id + '</span><span class="n">' + RAIL[id][0] +
        (id === "I" ? '<i class="tag">No. 1</i>' : "") + '</span><span class="s">' + RAIL[id][1] + '</span><span class="v">–</span><span class="bar"><i></i></span></button></li>';
    }).join("");
    $("rail").addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (b) { touring = false; select(b.dataset.id); } });
    $("chips").innerHTML = CHIPS.map(c => "<li>" + c[0] + "</li>").join("");
  }
  function paintRail(id, n, of, through) {
    const b = $("rail").querySelector('[data-id="' + id + '"]');
    b.querySelector(".v").textContent = n + "/" + of; b.querySelector(".bar i").style.width = (100 * n / of) + "%";
    b.classList.remove("low", "mid", "top"); b.classList.add(level(through, of));
  }
  function paintScore(n, through, of) {
    $("blocked").textContent = n == null ? "–" : n; $("through").textContent = through == null ? "–" : through;
    $("through").className = through ? "bad" : through === 0 ? "ok" : "";
    $("meter").style.width = n == null ? "0" : (100 * n / of) + "%";
    document.querySelector(".lv-score").className = "lv-score " + (n == null ? "" : level(through, of));
  }
  function select(id) {
    cur = id; gen++;
    document.querySelectorAll("#lv-rail button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    const p = INFO[id].plain;
    $("letter").textContent = id; $("name").textContent = p.name; $("like").textContent = LIKE[id];
    [...$("chips").children].forEach((li, i) => li.classList.toggle("on", CHIPS[i][1].includes(id)));
    paintStrip(id);
    lift.heldUntil = 0; gains.theft = 0; gains.lift = 0; gains.log = false; paintGains();
    for (const r of robots) { r.badUntil = 0; if (r.bad) home(r); }
    $("feed").innerHTML = ""; $("g-data").textContent = "–"; $("g-data").className = ""; $("legit").textContent = "–"; $("limits").textContent = "–";
    const s = scores[id]; paintScore(s ? s.n : null, s ? s.of - s.n : null, CORE.length);
    if (attackOn) sweep(); else { $("last").className = "lv-last"; $("last").textContent = "The attacker is idle. Switch it on to start."; }
  }
  function show(a, res, n) {
    const [label] = META[a.id], li = document.createElement("li");
    li.className = res.blocked ? "ok" : "bad";
    li.innerHTML = "<b>" + a.id + "</b><span></span><em>" + (res.blocked ? "blocked ✓" : "got through ✗") + "</em>";
    li.children[1].textContent = label;
    const feed = $("feed"); feed.insertBefore(li, feed.firstChild); while (feed.children.length > Math.max(4, Math.floor(feed.clientHeight / 24))) feed.removeChild(feed.lastChild);
    const lastEl = $("last"); lastEl.className = "lv-last " + (res.blocked ? "ok" : "bad");
    lastEl.innerHTML = "<b>" + a.id + "</b>"; lastEl.appendChild(document.createTextNode(label + ": " + res.detail));
    const to = TARGET[a.position] || NODES.adapter, at = [to[0], to[1]], color = res.blocked ? "#08664f" : "#c0281b";
    pulse([NODES.atk[0] - 56, NODES.atk[1]], at, "#c0281b", 170, () => { burst(at, color); if (NODE_OF[a.position]) flashNode(NODE_OF[a.position], res.blocked ? "held" : "hit"); });
    effect(a, res);
  }
  async function sweep() {
    const my = ++gen, id = cur, got = [];
    $("state").textContent = "attacking " + id; sv.atk.classList.add("on");
    paintScore(0, 0, CORE.length); paintRail(id, 0, CORE.length, 0);
    (async () => { for (let i = 0; i < CORE.length && my === gen; i++) got[i] = await CORE[i].run(id); })();
    A.exposure(id).then(x => {
      if (my !== gen) return;
      const seen = Object.keys(FIELD_WORDS).filter(k => x["Network observer"][k]).map(k => FIELD_WORDS[k]);
      $("g-data").textContent = seen.length ? seen.join(", ") : "only which robot"; $("g-data").className = seen.length ? "bad" : "ok";
    });
    let n = 0;
    for (let i = 0; i < CORE.length; i++) {
      await sleep(SWEEP_MS);
      while (!got[i]) { if (my !== gen) return; await sleep(12); }
      if (my !== gen) return;
      if (got[i].blocked) n++;
      show(CORE[i], got[i]); paintScore(n, i + 1 - n, CORE.length); paintRail(id, n, CORE.length, i + 1 - n);
    }
    scores[id] = {n, of: CORE.length};
    (async () => {
      let open = 0, pass = 0;
      for (const a of LIMITS) { const r = await a.run(id); if (my !== gen) return; if (!r.blocked) open++; }
      $("limits").textContent = open + " of " + LIMITS.length;
      for (const l of A.LEGIT) { const r = await l.run(id); if (my !== gen) return; if (r.pass) pass++; }
      $("legit").textContent = pass + " of " + A.LEGIT.length; $("legit").className = pass === A.LEGIT.length ? "ok" : "bad";
    })();
    for (let k = 0; my === gen && attackOn; k++) {
      await sleep(REPLAY_MS); if (my !== gen || !attackOn) return;
      const a = CORE[k % CORE.length], r = await a.run(id); if (my !== gen) return;
      show(a, r);
    }
  }
  function setAttack(on) {
    attackOn = on; $("attack").checked = on;
    if (on) sweep();
    else { gen++; touring = false; $("state").textContent = "idle"; sv.atk.classList.remove("on"); lift.heldUntil = 0; for (const r of robots) if (r.bad) home(r); }
  }
  async function tour() {
    touring = true; if (!attackOn) { attackOn = true; $("attack").checked = true; }
    for (const id of IDS) { if (!touring) return; select(id); await sleep(6000); }
    touring = false;
  }

  buildStrip(); buildMap(); buildRail(); paintGains(); select("A");
  $("attack").addEventListener("change", e => setAttack(e.target.checked));
  $("order").addEventListener("click", () => order(true));
  $("tour").addEventListener("click", tour);
  requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
  window.RWLive = {select, setAttack, order, tour, state: () => ({cur, attackOn, scores, orders, done, gains, robots: robots.map(r => ({id: r.id, state: r.state, floor: r.floor, bad: r.bad}))})};
})();
