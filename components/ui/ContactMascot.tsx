import PartyPoppers from "@/components/ui/PartyPoppers"

const sides = [-1, 1] as const

function Sparkle({
  x,
  y,
  size,
  color,
}: {
  x: number
  y: number
  size: number
  color: string
}) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 -1.25 Q.13 -.16 .97 0 Q.13 .14 0 1.25 Q-.13 .14 -.97 0 Q-.13 -.16 0 -1.25Z"
      fill={color}
      stroke="none"
    />
  )
}

function Gem() {
  return (
    <g transform="translate(0 -92) rotate(-3.4)">
      <path
        d="M-26 -5 L-15 -17 H15 L26 -5 0 21Z"
        fill="var(--sky)"
        strokeWidth="3.5"
      />
      <path
        d="M-23 -5 L-14 -15 -8 -5 0 -15 9 -5Z"
        fill="var(--cream)"
        stroke="none"
      />
      <path d="M-8 -5 H9 L0 18Z" fill="var(--mint)" stroke="none" />
      <path d="M9 -5 L15 -15 23 -5 0 18Z" fill="var(--violet)" stroke="none" />
      <path
        d="M-24 -5 H24 M-14 -15 L-8 -5 0 18 9 -5 15 -15 M-8 -5 L0 -16 9 -5"
        fill="none"
        strokeWidth="1.55"
      />
      <Sparkle x={-17} y={-12} size={6.5} color="var(--cream)" />
    </g>
  )
}

function Raccoon() {
  return (
    <g fill="var(--fur)" strokeWidth="4">
      <ellipse cy="50" rx="50" ry="42" />
      <path d="M-43 30 Q0 58 43 30 L37 49 -7 60 -40 45Z" fill="var(--pink)" />
      {sides.map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M28 -28 Q50 -67 69 -60 Q79 -56 66 -13Z" />
          <path
            d="M43 -32 Q56 -52 65 -51 Q68 -45 61 -26Z"
            fill="var(--mask)"
            stroke="none"
          />
          <path
            d="M49 -31 Q59 -41 62 -42 L58 -30Z"
            fill="var(--pink)"
            stroke="none"
          />
        </g>
      ))}
      <path
        d="M-66 -7 Q-48 -51 0 -48 Q48 -51 66 -7 L78 -1 71 4 81 14 71 15 Q56 52 0 51 Q-56 52 -71 15 L-81 14 -71 4 -78 -1Z"
        strokeWidth="4.4"
      />
      <g stroke="none" fill="var(--cream)">
        <path d="M-69 10 C-46 18 -24 9 0 2 Q40 19 69 10 Q54 48 0 49 Q-58 49 -69 10" />
        {sides.map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              d="M8 -1 Q12 -19 32 -21 C49 -23 66 -6 72 2 Q70 20 47 25 Q26 31 8 12Z"
              fill="var(--mask)"
            />
            <path d="M15 -15 Q31 -34 54 -18 Q29 -24 15 -7Z" />
            <path
              d="M20 7 Q30 -9 42 5"
              fill="none"
              stroke="var(--cream)"
              strokeWidth="4.7"
            />
            <ellipse
              cx="48"
              cy="15"
              rx="7.8"
              ry="3.7"
              transform="rotate(-7 48 15)"
              fill="var(--pink)"
            />
            <Sparkle x={43} y={-88} size={7} color="var(--gold)" />
          </g>
        ))}
        <ellipse cy="19" rx="21" ry="16" />
        <path
          d="M-12 20 Q0 26 12 20 Q10 38 0 37 Q-10 38 -12 20Z"
          fill="var(--ink)"
          stroke="var(--ink)"
          strokeWidth="2.5"
        />
        <path d="M-7 30 Q0 26 7 30 Q1 41 -7 30" fill="var(--pink)" />
        <path
          d="M-9 11 Q-9 6 0 7 Q9 6 9 11 Q4 18 0 18 Q-5 18 -9 11"
          fill="var(--ink)"
        />
        <ellipse cx="-3" cy="10" rx="2.7" ry="1.3" />
        <Sparkle x={-103} y={-34} size={10} color="var(--gold)" />
        <Sparkle x={103} y={-10} size={10} color="var(--mint)" />
      </g>
      <Gem />
    </g>
  )
}

export default function ContactMascot() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="-160 -111 320 122"
      width="320"
      height="122"
      preserveAspectRatio="xMidYMax meet"
      className="contact-mascot relative z-10 mx-auto -mb-[min(0.6875rem,2.8dvh)] block h-auto max-h-[34dvh] min-h-0 w-80 max-w-full overflow-visible"
      stroke="var(--ink)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <PartyPoppers />
      <svg
        x="-80"
        y="-111"
        width="160"
        height="111"
        viewBox="-127 -176 254 176"
        className="overflow-hidden"
      >
        <g className="mapache-peek" transform="translate(0 -41) rotate(-3.4)">
          <Raccoon />
        </g>
      </svg>
      {sides.map((side) => (
        <g key={side} transform={`translate(${side * 36.5} -0.63) scale(.63)`}>
          <g className="mapache-paw">
            <ellipse rx="18.5" ry="13.5" fill="var(--mask)" strokeWidth="3.6" />
            <path d="M-6 11V5M5 11V5" strokeWidth="2.7" />
          </g>
        </g>
      ))}
    </svg>
  )
}
