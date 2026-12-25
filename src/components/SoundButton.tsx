import { useSyncExternalStore } from 'react'
import { sound } from '../sound'
import { Icon } from './Icon'

export function SoundButton({ className }: { className?: string }) {
  const on = useSyncExternalStore(sound.subscribe, sound.isOn)
  return (
    <button type="button" className={className} onClick={sound.toggle} aria-pressed={on} aria-label="Sonido" title={on ? 'Apagar el sonido' : 'Prender el sonido'}>
      <Icon name={on ? 'sound' : 'mute'} />
    </button>
  )
}
