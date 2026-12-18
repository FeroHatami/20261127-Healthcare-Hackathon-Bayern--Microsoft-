"use strict";
// Builds site/live-simulation.html: ten robots, a pharmacist and an attacker in the 3D clinic, with one of the nine pipelines in force.
// The page carries the same protocol and attack code as the comparison page and runs each attack when it is shown. Works offline.
// Usage: node secure-comms/build-live.cjs
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, name), "utf8");

// Three.js and OrbitControls as classic scripts, the same way clinic3d/build_model.py inlines them.
function vendorScripts() {
  const three = read("../clinic3d/vendor/three.min.js");
  let controls = read("../clinic3d/vendor/OrbitControls.js");
  const imports = /import \{([\s\S]*?)\} from 'three';/;
  if (!imports.test(controls) || !controls.includes("export { OrbitControls };")) throw new Error("Unexpected OrbitControls module");
  controls = controls.replace(imports, "const {$1} = THREE;").replace("export { OrbitControls };", "THREE.OrbitControls = OrbitControls;");
  return ["/* Three.js r160 and OrbitControls, MIT.\n" + read("../clinic3d/vendor/THREE-LICENSE.txt") + "\n*/\n" + three, "(() => {\n" + controls + "\n})();"];
}
// The robot bodies are the fleet console's own: robotModel() is lifted out of clinic3d/fleet-scene.js, which stays unchanged.
function robotModelSource() {
  const src = read("../clinic3d/fleet-scene.js"), a = src.indexOf("  function robotModel(profile, size) {"), b = src.indexOf("  function thumbnails(units) {");
  const mat = src.match(/^  const mat = .*$/m);
  if (a < 0 || b < a || !mat) throw new Error("robotModel() not found in clinic3d/fleet-scene.js");
  return "window.LiveRobotModel = (function () {\n  const T = THREE;\n" + mat[0] + "\n" + src.slice(a, b) + "  return robotModel;\n})();";
}

// The attacker and the pharmacist are the hacker and the nurse of the live hack demo: their builders are lifted out of
// gate/hacker/fleet-layer.js, which stays unchanged.
function charactersSource() {
  const src = read("../gate/hacker/fleet-layer.js"), cut = (from, to) => {
    const a = src.indexOf(from), b = src.indexOf(to, a);
    if (a < 0 || b < a) throw new Error("Character code not found in gate/hacker/fleet-layer.js: " + from);
    return src.slice(a, b);
  };
  const colours = src.match(/^  const GREEN = .*$/m);
  if (!colours) throw new Error("Colour constants not found in gate/hacker/fleet-layer.js");
  return "window.LiveCharacters = (function () {\n  const T = THREE, V = T.Vector3;\n" + colours[0] + "\n  let hackerGlass = null;\n" +
    cut("  const M = c =>", "  function roundRect(") + cut("  function face(group, z, glasses) {", "  // ---------- world ----------") +
    "  return {makeHacker, makeNurse, glass: () => hackerGlass};\n})();";
}

function buildLive() {
  const sources = [...vendorScripts(), robotModelSource(), charactersSource(), read("../clinic3d/fleet.js"), require("../gate/build-hacker.cjs").gateBrowserSource(), read("../ward-safety/controller.js"),
    read("comms.js"), read("attacks.js"), read("info.js"), read("live.js")];
  const scripts = sources.map(s => "<script>\n" + s.replace(/<\/script/gi, "<\\/script") + "\n</script>").join("\n");
  const network = JSON.stringify(JSON.parse(read("../clinic3d/network.json"))).replace(/</g, "\\u003c");
  const glb = fs.readFileSync(path.join(__dirname, "../output/visualizations/Clinic-World.glb")).toString("base64");
  const data = '<script type="application/json" id="lv-network">' + network + '</script>\n<script type="application/octet-stream" id="lv-glb">' + glb + "</script>";
  // A full-screen page for projecting: it takes the shared theme's styles but not the site header.
  return read("live-template.html").replace("/*__THEME__*/", () => read("../site/theme.css"))
    .replace("/*__PAGE_CSS__*/", () => read("live.css")).replace("<!--__DATA__-->", () => data).replace("<!--__SCRIPTS__-->", () => scripts);
}
if (require.main === module) {
  const html = buildLive();
  fs.writeFileSync(path.join(__dirname, "../site/live-simulation.html"), html);
  console.log("wrote site/live-simulation.html", html.length, "bytes");
}
module.exports = {buildLive};
