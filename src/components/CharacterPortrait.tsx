import type { CharacterDefinition } from '../types/world'

interface CharacterPortraitProps {
  character: CharacterDefinition
  size?: 'small' | 'large'
}

export function CharacterPortrait({
  character,
  size = 'large',
}: CharacterPortraitProps) {
  const dimensions = size === 'large' ? 'h-40 w-36' : 'h-16 w-14'
  const headClipId = `head-${character.id}`
  const shirtClipId = `shirt-${character.id}`
  const shirtShape =
    'M42 70 48 64h24l8 6q8 1 11 8l9 21q3 6-3 9-5 3-9-3l-6-12v39q0 4-4 4H46q-4 0-4-4V93l-5 12q-4 6-9 3-6-3-3-9l9-21q3-7 11-8Z'
  const isStriped =
    character.outfitStyle === 'blue-stripes' ||
    character.outfitStyle === 'tan-stripes'

  return (
    <svg
      viewBox="0 0 120 135"
      role="img"
      aria-label={`Personaje ${character.name} con su ropa`}
      className={`${dimensions} drop-shadow-xl`}
    >
      <defs>
        <clipPath id={headClipId}>
          <ellipse cx="60" cy="34" rx="31" ry="31" />
        </clipPath>
        <clipPath id={shirtClipId}>
          <path d={shirtShape} />
        </clipPath>
      </defs>

      <g transform="translate(60 60) scale(0.84 0.65) translate(-60 -60)">
      <ellipse cx="60" cy="167" rx="34" ry="7" fill="#26344f" opacity=".16" />

      <path
        d="M39 126h42l-3 32H61l-1-20-2 20H40z"
        fill={character.pantsColor}
        stroke="#26344f"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M41 132h38"
        fill="none"
        stroke="#26344f"
        strokeWidth="2"
      />
      <path
        d="M35 155h24v10H35zM61 155h24v10H61z"
        fill="#55483d"
        stroke="#26344f"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <path
        d={shirtShape}
        fill={character.primaryColor}
        stroke="#26344f"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {isStriped && (
        <g clipPath={`url(#${shirtClipId})`}>
          {[82, 98, 114].map((y) => (
            <path
              key={y}
              d={`M20 ${y}h80v9H20z`}
              fill={character.detailColor}
            />
          ))}
        </g>
      )}

      {character.outfitStyle === 'cardigan' && (
        <g>
          <path
            d="M60 69v60"
            stroke={character.detailColor}
            strokeWidth="2"
          />
          {[82, 96, 110].map((y) => (
            <circle
              key={y}
              cx="63"
              cy={y}
              r="2"
              fill={character.detailColor}
            />
          ))}
        </g>
      )}

      <circle cx="29" cy="109" r="4" fill="#f1c59d" stroke="#26344f" strokeWidth="2" />
      <circle cx="91" cy="109" r="4" fill="#f1c59d" stroke="#26344f" strokeWidth="2" />
      </g>

      <path
        d="m49 61 11 8 11-8 5 8-7 6H51l-7-6z"
        fill={character.primaryColor}
        stroke="#26344f"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="34" r="31" fill="#f1c59d" />
      <image
        href={character.portraitUrl}
        x="25"
        y="1"
        width="70"
        height="66"
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${headClipId})`}
      />
    </svg>
  )
}
