'use client'

import { useSyncExternalStore } from 'react'

let supported: boolean | undefined
function detect() {
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    supported = !!context
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}
const never = () => () => {}
/** False while rendering on the server, so 3D is only ever an addition to a working page. */
export const useWebGL = () => useSyncExternalStore(never, detect, () => false)
