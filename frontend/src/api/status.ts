import { request } from './http'

export type PiStatus = {
  temperatureCelsius?: number
  uptimeSeconds: number
  cpuPercent: number
  memoryUsedBytes: number
  memoryTotalBytes: number
}

export function fetchStatus(): Promise<PiStatus> {
  return request('/api/status')
}
