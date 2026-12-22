import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'

/** Ports that fetch refuses to connect to (the WHATWG "bad ports" from 1024 up). Windows hands these out for port 0. */
const BAD = new Set([1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080])

/** Listen on a free local port that fetch will connect to. */
export async function listenSafe(server: Server): Promise<number> {
  for (;;) {
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
    const port = (server.address() as AddressInfo).port
    if (!BAD.has(port)) return port
    await new Promise<void>((ok) => server.close(() => ok()))
  }
}

/** A free local port that fetch will connect to, for servers that take a port number. */
export async function safePort(): Promise<number> {
  const s = createServer()
  const port = await listenSafe(s)
  await new Promise<void>((ok) => s.close(() => ok()))
  return port
}
