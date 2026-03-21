import Image from 'next/image'

interface PlayerSpriteProps {
  sprite: string
  name?: string
  size?: number
  className?: string
}

export function PlayerSprite({ sprite, name, size = 64, className = '' }: PlayerSpriteProps) {
  return (
    <Image
      src={sprite}
      alt={name ?? 'player'}
      width={size}
      height={size}
      className={className}
      style={{ imageRendering: 'pixelated', objectFit: 'contain' }}
    />
  )
}
