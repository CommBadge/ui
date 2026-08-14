interface Props {
  current: number
  max: number
}

export function CharacterCounter({ current, max }: Props) {
  const pct = (current / max) * 100
  const nearLimit = pct > 80
  const atLimit = pct >= 100

  return (
    <span className={`char-counter${nearLimit ? ' char-counter--warn' : ''}${atLimit ? ' char-counter--limit' : ''}`}>
      {current}/{max}
    </span>
  )
}
