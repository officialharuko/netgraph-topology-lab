# NetGraph Topology Lab

An interactive **HTML5 Canvas** network topology designer, packet-flow visualizer, and **IPv4 CIDR subnet calculator** built with **TypeScript** and **Vite**.


## Screenshot

![NetGraph Topology Lab Screenshot](./docs/screenshot.png)

## Tech Stack

| Layer | Technology |
| --- | --- |
| Language | TypeScript 5 (strict mode) |
| Graphics | HTML5 `<canvas>` 2D Rendering API + `requestAnimationFrame` |
| UI & Styling | Semantic HTML5 + CSS3 Grid |
| Build Tool | Vite 6 |

## Features

- **Interactive Topology Canvas**: Add `Router`, `Switch`, `ESP32 / IoT`, and `Server` nodes and drag them freely
- **Link Builder Mode**: Connect any two nodes with bidirectional edges
- **Packet Flow Simulation**: Animate live packets traversing every link in the graph
- **Built-in IPv4 CIDR Calculator**: Computes network address, subnet mask, usable host range, broadcast, and host count
- **Topology Presets & JSON Export**: Includes `ESP-NOW Mesh` and `Campus VLAN` templates

## Project Structure

```text
netgraph-topology-lab/
├── docs/
│   └── ARCHITECTURE.md
├── src/
│   ├── main.ts
│   ├── style.css
│   └── subnet.ts
├── index.html
├── package.json
├── tsconfig.json
└── README.md
```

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
