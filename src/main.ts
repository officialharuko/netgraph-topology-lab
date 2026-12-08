import { calculateSubnet } from "./subnet";

type NodeKind = "router" | "switch" | "iot" | "server";

interface NetNode {
  id: string;
  label: string;
  kind: NodeKind;
  ip: string;
  x: number;
  y: number;
}

interface NetLink {
  from: string;
  to: string;
}

interface PacketPulse {
  from: NetNode;
  to: NetNode;
  progress: number;
}

const COLORS: Record<NodeKind, string> = {
  router: "#38bdf8",
  switch: "#34d399",
  iot: "#fbbf24",
  server: "#a78bfa"
};

const PRESETS: Record<string, { nodes: NetNode[]; links: NetLink[] }> = {
  espnow: {
    nodes: [
      { id: "n1", label: "Cockpit AP", kind: "router", ip: "192.168.4.1", x: 450, y: 120 },
      { id: "n2", label: "SolarFlow Node", kind: "iot", ip: "192.168.4.10", x: 200, y: 310 },
      { id: "n3", label: "AquaCortex Node", kind: "iot", ip: "192.168.4.11", x: 450, y: 340 },
      { id: "n4", label: "Camera Node", kind: "iot", ip: "192.168.4.12", x: 700, y: 310 }
    ],
    links: [
      { from: "n1", to: "n2" },
      { from: "n1", to: "n3" },
      { from: "n1", to: "n4" },
      { from: "n2", to: "n3" }
    ]
  },
  campus: {
    nodes: [
      { id: "c1", label: "Core Router", kind: "router", ip: "10.0.0.1", x: 450, y: 90 },
      { id: "c2", label: "VLAN 10 Switch", kind: "switch", ip: "10.0.10.2", x: 250, y: 240 },
      { id: "c3", label: "VLAN 20 Switch", kind: "switch", ip: "10.0.20.2", x: 650, y: 240 },
      { id: "c4", label: "Telemetry DB", kind: "server", ip: "10.0.10.50", x: 210, y: 420 },
      { id: "c5", label: "Lab Sensor", kind: "iot", ip: "10.0.20.88", x: 690, y: 420 }
    ],
    links: [
      { from: "c1", to: "c2" },
      { from: "c1", to: "c3" },
      { from: "c2", to: "c4" },
      { from: "c3", to: "c5" }
    ]
  }
};

const canvas = document.getElementById("topologyCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const presetSelect = document.getElementById("presetSelect") as HTMLSelectElement;
const linkModeBtn = document.getElementById("linkModeBtn") as HTMLButtonElement;
const pingBtn = document.getElementById("pingBtn") as HTMLButtonElement;
const exportBtn = document.getElementById("exportBtn") as HTMLButtonElement;
const cidrInput = document.getElementById("cidrInput") as HTMLInputElement;
const subnetResults = document.getElementById("subnetResults") as HTMLDListElement;
const nodeInspector = document.getElementById("nodeInspector") as HTMLDivElement;

let nodes: NetNode[] = structuredClone(PRESETS.espnow.nodes);
let links: NetLink[] = structuredClone(PRESETS.espnow.links);
let selectedId: string | null = null;
let draggingId: string | null = null;
let linkMode = false;
let linkStartId: string | null = null;
let pulses: PacketPulse[] = [];

function getNode(id: string): NetNode | undefined {
  return nodes.find((n) => n.id === id);
}

function getCanvasPoint(evt: MouseEvent): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
    y: ((evt.clientY - rect.top) / rect.height) * canvas.height
  };
}

function hitTest(x: number, y: number): NetNode | undefined {
  return nodes.find((n) => Math.hypot(n.x - x, n.y - y) <= 28);
}

function renderInspector() {
  const node = selectedId ? getNode(selectedId) : undefined;
  if (!node) {
    nodeInspector.textContent = "Click any node on the canvas to inspect or rename it.";
    return;
  }

  nodeInspector.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:0.5rem;">
      <label class="field">
        <span>Label</span>
        <input id="editLabel" value="${node.label}" />
      </label>
      <label class="field">
        <span>IPv4 Address</span>
        <input id="editIp" value="${node.ip}" />
      </label>
      <small class="muted">Type: ${node.kind.toUpperCase()}</small>
    </div>
  `;

  const labelEl = document.getElementById("editLabel") as HTMLInputElement;
  const ipEl = document.getElementById("editIp") as HTMLInputElement;
  labelEl.addEventListener("input", () => {
    node.label = labelEl.value;
    draw();
  });
  ipEl.addEventListener("input", () => {
    node.ip = ipEl.value;
    draw();
  });
}

function renderSubnet() {
  const info = calculateSubnet(cidrInput.value);
  if (!info) {
    subnetResults.innerHTML = "<dt>Status</dt><dd>Invalid CIDR</dd>";
    return;
  }

  subnetResults.innerHTML = `
    <dt>Network</dt><dd>${info.network}</dd>
    <dt>Netmask</dt><dd>${info.netmask}</dd>
    <dt>First Host</dt><dd>${info.firstHost}</dd>
    <dt>Last Host</dt><dd>${info.lastHost}</dd>
    <dt>Broadcast</dt><dd>${info.broadcast}</dd>
    <dt>Usable Hosts</dt><dd>${info.usableHosts.toLocaleString()}</dd>
  `;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw links
  for (const link of links) {
    const a = getNode(link.from);
    const b = getNode(link.to);
    if (!a || !b) continue;
    ctx.strokeStyle = "#334d7d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Draw animated packets
  for (const pulse of pulses) {
    const px = pulse.from.x + (pulse.to.x - pulse.from.x) * pulse.progress;
    const py = pulse.from.y + (pulse.to.y - pulse.from.y) * pulse.progress;
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw nodes
  for (const node of nodes) {
    const isSelected = node.id === selectedId || node.id === linkStartId;
    ctx.fillStyle = "#10182b";
    ctx.strokeStyle = isSelected ? "#ffffff" : COLORS[node.kind];
    ctx.lineWidth = isSelected ? 3 : 2.5;
    ctx.beginPath();
    ctx.arc(node.x, node.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS[node.kind];
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(node.kind.toUpperCase(), node.x, node.y + 4);

    ctx.fillStyle = "#e8eefc";
    ctx.font = "600 12px Segoe UI, sans-serif";
    ctx.fillText(node.label, node.x, node.y + 44);

    ctx.fillStyle = "#8ca0c5";
    ctx.font = "11px Consolas, monospace";
    ctx.fillText(node.ip, node.x, node.y + 58);
  }
}

function animatePulses() {
  if (pulses.length === 0) return;
  pulses = pulses
    .map((p) => ({ ...p, progress: p.progress + 0.025 }))
    .filter((p) => p.progress <= 1);
  draw();
  if (pulses.length > 0) requestAnimationFrame(animatePulses);
}

canvas.addEventListener("mousedown", (e) => {
  const pt = getCanvasPoint(e);
  const hit = hitTest(pt.x, pt.y);

  if (linkMode) {
    if (!hit) return;
    if (!linkStartId) {
      linkStartId = hit.id;
    } else if (linkStartId !== hit.id) {
      const exists = links.some(
        (l) =>
          (l.from === linkStartId && l.to === hit.id) ||
          (l.from === hit.id && l.to === linkStartId)
      );
      if (!exists) links.push({ from: linkStartId, to: hit.id });
      linkStartId = null;
    }
    draw();
    return;
  }

  selectedId = hit ? hit.id : null;
  draggingId = hit ? hit.id : null;
  renderInspector();
  draw();
});

canvas.addEventListener("mousemove", (e) => {
  if (!draggingId) return;
  const node = getNode(draggingId);
  if (!node) return;
  const pt = getCanvasPoint(e);
  node.x = Math.max(40, Math.min(canvas.width - 40, pt.x));
  node.y = Math.max(40, Math.min(canvas.height - 65, pt.y));
  draw();
});

window.addEventListener("mouseup", () => {
  draggingId = null;
});

document.querySelectorAll<HTMLButtonElement>("[data-add]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const kind = btn.dataset.add as NodeKind;
    const index = nodes.length + 1;
    const node: NetNode = {
      id: `n_${Date.now()}_${index}`,
      label: `${kind.toUpperCase()} ${index}`,
      kind,
      ip: `192.168.4.${10 + index}`,
      x: 120 + ((index * 95) % 660),
      y: 120 + ((index * 65) % 320)
    };
    nodes.push(node);
    selectedId = node.id;
    renderInspector();
    draw();
  });
});

linkModeBtn.addEventListener("click", () => {
  linkMode = !linkMode;
  linkStartId = null;
  linkModeBtn.textContent = `Link Mode: ${linkMode ? "On" : "Off"}`;
  linkModeBtn.classList.toggle("active", linkMode);
  draw();
});

pingBtn.addEventListener("click", () => {
  pulses = [];
  for (const link of links) {
    const from = getNode(link.from);
    const to = getNode(link.to);
    if (from && to) pulses.push({ from, to, progress: 0 });
  }
  animatePulses();
});

presetSelect.addEventListener("change", () => {
  const preset = PRESETS[presetSelect.value];
  if (!preset) return;
  nodes = structuredClone(preset.nodes);
  links = structuredClone(preset.links);
  selectedId = null;
  linkStartId = null;
  renderInspector();
  draw();
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ nodes, links }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "netgraph-topology.json";
  a.click();
  URL.revokeObjectURL(url);
});

cidrInput.addEventListener("input", renderSubnet);

renderSubnet();
renderInspector();
draw();
