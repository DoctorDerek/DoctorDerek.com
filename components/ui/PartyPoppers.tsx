import type { CSSProperties } from "react"

const streamers = [
  { drift: -64, rise: 60, color: "mint" },
  { drift: -50, rise: 93, color: "pink" },
  { drift: -33, rise: 45, color: "gold" },
  { drift: -26, rise: 114, color: "violet" },
  { drift: -12, rise: 73, color: "sky" },
  { drift: 0, rise: 96, color: "gold" },
  { drift: 9, rise: 52, color: "pink" },
  { drift: 21, rise: 82, color: "mint" },
  { drift: 31, rise: 38, color: "violet" },
] as const

function PartyPopper() {
  return (
    <g className="party-popper">
      {streamers.map(({ drift, rise, color }, index) => (
        <path
          key={drift}
          className="popper-streamer"
          fill={`var(--${color})`}
          stroke="none"
          d={
            index % 3 === 0
              ? "M0 -7 Q1 -1 6 0 Q1 1 0 7 Q-1 1 -6 0 Q-1 -1 0 -7Z"
              : "M-2 -4H2V4H-2Z"
          }
          style={
            {
              "--drift": `${drift}px`,
              "--rise": `${-rise}px`,
              animationDelay: `${240 + (index % 4) * 25}ms`,
              animationDuration: `${780 + rise * 6}ms`,
            } as CSSProperties
          }
        />
      ))}
      <g transform="rotate(-42) scale(.77)" strokeWidth="3.4">
        <path d="M-24 0 L-4 65 Q0 73 4 65 L24 0Z" fill="var(--gold)" />
        <path
          d="M-18 15 L14 0 H22 L19 11 -14 28Z M-10 43 L12 33 8 46 -6 54Z"
          fill="var(--pink)"
          stroke="none"
        />
        <ellipse rx="24" ry="7.2" fill="var(--violet)" />
        <path
          d="M-16 1 Q-10 -7 -15 -14 Q-19 -25 -9 -26 Q-2 -27 -4 -21 Q-7 -17 -11 -22 Q-14 -32 -3 -38"
          fill="none"
          stroke="var(--mint)"
        />
        <path
          d="M6 -2 L12 -14 6 -21 19 -29 17 -40"
          fill="none"
          stroke="var(--pink)"
          strokeWidth="3.8"
        />
      </g>
    </g>
  )
}

export default function PartyPoppers() {
  return (
    <>
      <g transform="translate(-122 -47) scale(-1 1)">
        <PartyPopper />
      </g>
      <g transform="translate(122 -47)">
        <PartyPopper />
      </g>
    </>
  )
}
