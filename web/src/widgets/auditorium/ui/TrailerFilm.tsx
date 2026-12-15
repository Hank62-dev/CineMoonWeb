'use client'

import { useEffect, useEffectEvent, useRef } from 'react'
import { FILM } from '../model/screen'

const PLAYER = 'https://www.youtube-nocookie.com'
const PLAYING = 1

const tell = (player: HTMLIFrameElement | null, message: object) => player?.contentWindow?.postMessage(JSON.stringify(message), PLAYER)
const command = (player: HTMLIFrameElement | null, func: string) => tell(player, { event: 'command', func, args: [] })

interface Props { youtubeId: string; running: boolean; muted: boolean; onStart: () => void; ref: React.Ref<HTMLDivElement> }

/** A trailer with no controls, sized like the cinema screen. It starts muted, because browsers only allow that. */
export function TrailerFilm({ youtubeId, running, muted, onStart, ref }: Props) {
  const player = useRef<HTMLIFrameElement>(null)
  const started = useEffectEvent(onStart)

  useEffect(() => {
    function hear({ origin, source, data }: MessageEvent) {
      if (origin !== PLAYER || source !== player.current?.contentWindow || typeof data !== 'string') return
      const { event, info } = JSON.parse(data) as { event?: string; info?: number | { playerState?: number } }
      const state = event === 'onStateChange' ? info : typeof info === 'object' ? info?.playerState : undefined
      if (state === PLAYING) started()
    }
    addEventListener('message', hear)
    return () => removeEventListener('message', hear)
  }, [])
  useEffect(() => command(player.current, running ? 'playVideo' : 'pauseVideo'), [running])
  useEffect(() => command(player.current, muted ? 'mute' : 'unMute'), [muted])

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute top-0 left-0 origin-top-left overflow-hidden bg-black" style={FILM}>
      {/* Taller than the screen, so the black bars and the player's own title fall outside. */}
      <iframe ref={player} title="Trailer trên màn chiếu" tabIndex={-1} className="absolute top-1/2 left-1/2 h-[900px] w-[1600px] -translate-1/2" allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin"
        src={`${PLAYER}/embed/${youtubeId}?autoplay=1&mute=1&controls=0&disablekb=1&loop=1&playlist=${youtubeId}&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1`}
        onLoad={() => { tell(player.current, { event: 'listening' }); tell(player.current, { event: 'command', func: 'addEventListener', args: ['onStateChange'] }) }} />
    </div>
  )
}
