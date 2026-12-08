# NetGraph Architecture

## Canvas Rendering Loop

`src/main.ts` maintains two reactive arrays (`nodes: NetNode[]`, `links: NetLink[]`) and renders in three deterministic layers:

1. **Links**: Straight edges connecting node center coordinates.
2. **Packet Pulses**: Interpolated dots (`from + (to - from) * progress`) updated via `requestAnimationFrame`.
3. **Nodes**: Color-coded circular nodes with role badges, editable hostnames, and IPv4 labels.

## Bitwise IPv4 Subnet Calculator

`src/subnet.ts` converts dotted-quad IPv4 addresses into unsigned 32-bit integers (`>>> 0`) to derive:

- Subnet mask (`~0 << (32 - prefix)`)
- Network ID (`ip & mask`)
- Broadcast address (`network | ~mask`)
- First/last usable host and total usable host count (`2^(32 - prefix) - 2` for `/0`–`/30`).
