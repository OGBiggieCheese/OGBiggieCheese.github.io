import { tr } from '../i18n'
import { useSyncExternalStore } from 'react'
import { sound } from '../sound'
import { Icon } from './Icon'

export function SoundButton({ className, solid }: { className?: string; solid?: boolean }) {
  const on = useSyncExternalStore(sound.subscribe, sound.isOn)
  return (
    <button type="button" className={className} onClick={sound.toggle} aria-pressed={on} aria-label={tr('Sonido', 'Sound')} title={on ? tr('Apagar el sonido', 'Turn sound off') : tr('Prender el sonido', 'Turn sound on')}>
      <Icon name={`${on ? 'sound' : 'mute'}${solid ? '-solid' : ''}`} />
    </button>
  )
}
