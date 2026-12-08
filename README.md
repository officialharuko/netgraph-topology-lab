# NetGraph Topology Lab

An interactive **HTML5 Canvas** network topology designer, packet-flow visualizer, and **IPv4 CIDR subnet calculator** built with **TypeScript** and **Vite**.

## Screenshot & UI Walkthrough

![NetGraph Topology Lab Screenshot](./docs/screenshot.png)

- **Topology Presets & Simulation Bar**: Load pre-built `ESP-NOW Mesh` or `Campus VLAN` topologies, click **Simulate Packet Flow** to animate cyan data packets across all edges, or export the graph as JSON.
- **Interactive Canvas**: Add `Router`, `Switch`, `ESP32 / IoT`, and `Server` nodes, drag them freely, toggle **Link Mode** to wire nodes together, and click any node to edit its hostname and IPv4 address.
- **IPv4 CIDR Subnet Calculator (Right Sidebar)**: Enter any CIDR block (such as `192.168.4.0/24`) to compute network ID, subnet mask, usable host range, broadcast address, and host capacity in real time.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Language | TypeScript 5 (strict mode) |
| Graphics | HTML5 `<canvas>` 2D Rendering API + `requestAnimationFrame` |
| UI & Styling | Semantic HTML5 + CSS3 Grid |
| Build Tool | Vite 6 |

## Getting Started

```bash
npm install
npm run dev
```

Type-check and build for production:

```bash
npm run build
```

## Documentation

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the rendering loop and IPv4 bitwise subnetting math.
