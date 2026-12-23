/** Site işareti: karşıda üç kişi, arada masa, bu tarafta sen. Amblemdeki sahnenin sade hâli. */
export function Isaret({ boy = 30, className }: { boy?: number; className?: string }) {
  return (
    <svg width={boy} height={boy} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <circle cx="6" cy="7" r="3.6" fill="currentColor" />
      <circle cx="16" cy="7" r="3.6" fill="currentColor" />
      <circle cx="26" cy="7" r="3.6" fill="currentColor" />
      <rect x="1" y="14" width="30" height="4.4" rx="1" fill="currentColor" />
      <circle cx="16" cy="25.4" r="4.4" fill="#F5B32E" />
    </svg>
  )
}
