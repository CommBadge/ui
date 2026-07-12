interface AvatarProps {
  src: string | null
  alt: string
  size?: number
}

export function Avatar({ src, alt, size = 32 }: AvatarProps) {
  const initials = alt
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (!src) {
    return (
      <div
        className="avatar avatar--fallback"
        style={{ width: size, height: size }}
        aria-label={alt}
      >
        {initials}
      </div>
    )
  }

  return (
    <img
      className="avatar"
      src={src}
      alt={alt}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
    />
  )
}
