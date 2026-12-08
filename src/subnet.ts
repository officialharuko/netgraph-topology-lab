export interface SubnetInfo {
  network: string;
  broadcast: string;
  netmask: string;
  firstHost: string;
  lastHost: string;
  usableHosts: number;
}

function ipToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) return null;
    value = (value << 8) | octet;
  }
  return value >>> 0;
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join(".");
}

/**
 * Parse an IPv4 CIDR string (e.g. "192.168.4.0/24") into subnet properties.
 */
export function calculateSubnet(cidr: string): SubnetInfo | null {
  const [ipPart, prefixPart] = cidr.trim().split("/");
  if (!ipPart || prefixPart === undefined) return null;

  const ipInt = ipToInt(ipPart);
  const prefix = Number(prefixPart);
  if (ipInt === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return null;
  }

  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hostBits = 32 - prefix;
  const total = 2 ** hostBits;
  const usableHosts = prefix >= 31 ? total : Math.max(0, total - 2);

  return {
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    netmask: intToIp(mask),
    firstHost: prefix >= 31 ? intToIp(network) : intToIp(network + 1),
    lastHost: prefix >= 31 ? intToIp(broadcast) : intToIp(broadcast - 1),
    usableHosts
  };
}
