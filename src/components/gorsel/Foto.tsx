interface Props {
  ad: string
  className?: string
  /** Ekranda kapladığı genişlik; tarayıcı doğru boyu buna göre seçer */
  sizes?: string
  oncelikli?: boolean
}

/** public/gorsel altındaki fotoğraflar. Süs amaçlıdır, ekran okuyucuya söylenmez. */
export function Foto({ ad, className, sizes = '100vw', oncelikli }: Props) {
  return (
    <img
      src={`/gorsel/${ad}.webp`}
      srcSet={`/gorsel/${ad}-k.webp 960w, /gorsel/${ad}.webp 1920w`}
      sizes={sizes}
      alt=""
      className={className}
      loading={oncelikli ? 'eager' : 'lazy'}
      fetchPriority={oncelikli ? 'high' : undefined}
      decoding="async"
    />
  )
}
