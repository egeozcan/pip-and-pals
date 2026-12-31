// Expressive cut-paper Pip the Fox mascot with breathing, blinking eyes, and joyful poses.

export type PipPose = 'idle' | 'happy' | 'cheer' | 'talk'

export function Pip({
  pose = 'idle',
  width = 68,
  height = 61,
  className = '',
}: {
  pose?: PipPose
  width?: number
  height?: number
  className?: string
}) {
  const happyEyes = pose === 'happy' || pose === 'cheer'
  const talking = pose === 'talk'
  const cheering = pose === 'cheer'
  return (
    <svg
      viewBox="0 0 96 90"
      width={width}
      height={height}
      fill="none"
      aria-hidden="true"
      className={`pip-fox pip-${pose} ${className}`}
    >
      <g className="pip-body">
        <path
          d="M7 39C5 23 7 6 12 4c4-2 17 6 24 13a45 45 0 0 1 24 0C68 9 81 1 85 4s6 21 4 35l4 4c1 2-1 4-4 5l4 3c-1 10-19 27-44 30C23 79 5 64 3 52l5-3-5-4z"
          fill="#ed722c"
        />
        <path
          d="M10 41C6 28 8 4 12 4c6-1 18 7 25 15 4-3 7-5 12-6l-1 4c2-2 6-4 9-4l-2 4 7 2C70 9 82 2 85 4s6 22 2 37L74 57 46 72 22 61z"
          fill="#ff9133"
        />
        <path
          d="M16 31c-2-9-3-17-1-18s9 4 14 10a34 34 0 0 0-13 8m64 0c-2-9 3-17 1-18s-9 4-14 10a34 34 0 0 1 13 8"
          fill="#903e2b"
        />
        <path
          d="M8 49C24 43 40 48 48 56c10-9 23-12 40-7l-4 3 5 2C84 67 64 78 48 80 28 77 13 68 7 54l5-2z"
          fill="#fff5df"
        />
        {happyEyes ? (
          <g stroke="#402c36" strokeWidth="3.5" strokeLinecap="round">
            <path d="M24 44q6-8 12 0" />
            <path d="M60 44q6-8 12 0" />
          </g>
        ) : (
          <g className="pip-eyes" fill="#402c36">
            <ellipse cx="30" cy="43" rx="4.1" ry="5.6" />
            <ellipse cx="66" cy="43" rx="4.1" ry="5.6" />
            <circle cx="28.6" cy="40.8" r="1.5" fill="#fff" />
            <circle cx="64.6" cy="40.8" r="1.5" fill="#fff" />
          </g>
        )}
        <path d="M41 54c0-5 14-5 14 0 0 3-4 7-7 7s-7-4-7-7Z" fill="#402c36" />
        {cheering ? (
          <path d="M40 62q8 13 16 0Z" fill="#e85861" stroke="#402c36" strokeWidth="2.4" strokeLinejoin="round" />
        ) : talking ? (
          <ellipse className="pip-talk-mouth" cx="48" cy="65" rx="5.5" ry="4.5" fill="#e85861" stroke="#402c36" strokeWidth="2.2" />
        ) : (
          <path d="M42 63q6 8 12 0" stroke="#402c36" strokeWidth="2.8" strokeLinecap="round" />
        )}
        <g fill="#ff9a76">
          <ellipse cx="22" cy="53" rx="6.2" ry="3.8" />
          <ellipse cx="74" cy="53" rx="6.2" ry="3.8" />
        </g>
        <path d="M24 33l5-2m43 2-5-2" stroke="#ffdda5" strokeWidth="3" strokeLinecap="round" />
        {cheering && (
          <g className="pip-stars" fill="#FFC83D">
            <path d="M12 10l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
            <path d="M84 12l1.8 3.5 3.5 1.8-3.5 1.8-1.8 3.5-1.8-3.5-3.5-1.8 3.5-1.8Z" />
          </g>
        )}
      </g>
    </svg>
  )
}
