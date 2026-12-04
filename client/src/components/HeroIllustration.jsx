// client/src/components/HeroIllustration.jsx
// Original illustration: a woman climbing steps toward a rising sun.
// The two cards are statements about ReStartHer, not data.

function HeroIllustration() {
  return (
    <div className="h-art">
      <svg
        className="h-art__svg"
        viewBox="0 0 480 420"
        role="img"
        aria-label="Illustration of a woman climbing steps toward a rising sun"
      >
        {/* soft background shapes */}
        <circle cx="250" cy="200" r="175" fill="#ead7f2" />
        <circle cx="400" cy="90" r="46" fill="#fbd5db" />
        <circle cx="70" cy="330" r="30" fill="#fbd5db" />

        {/* sun and rays */}
        <g transform="translate(330 120)">
          <circle r="46" fill="#e8667a" />
          <g stroke="#e8667a" strokeWidth="5" strokeLinecap="round">
            <line x1="0" y1="-66" x2="0" y2="-80" />
            <line x1="47" y1="-47" x2="57" y2="-57" />
            <line x1="66" y1="0" x2="80" y2="0" />
            <line x1="-47" y1="-47" x2="-57" y2="-57" />
            <line x1="-66" y1="0" x2="-80" y2="0" />
          </g>
        </g>

        {/* steps */}
        <rect x="60" y="330" width="360" height="30" rx="6" fill="#35123f" />
        <rect x="130" y="300" width="290" height="30" rx="6" fill="#4a1d5c" />
        <rect x="200" y="270" width="220" height="30" rx="6" fill="#6b2c82" />
        <rect x="270" y="240" width="150" height="30" rx="6" fill="#8d4aa6" />

        {/* woman: dress */}
        <path d="M312 160 C300 190 292 215 288 240 L336 240 C334 215 328 190 322 160 Z" fill="#e8667a" />
        {/* arm raised toward the sun */}
        <path d="M322 168 C336 160 346 146 350 130" stroke="#8a4b34" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* other arm */}
        <path d="M312 168 C302 182 298 194 296 204" stroke="#8a4b34" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* legs */}
        <line x1="302" y1="240" x2="300" y2="268" stroke="#8a4b34" strokeWidth="7" strokeLinecap="round" />
        <line x1="322" y1="240" x2="324" y2="268" stroke="#8a4b34" strokeWidth="7" strokeLinecap="round" />
        {/* head and hair */}
        <circle cx="317" cy="144" r="16" fill="#8a4b34" />
        <path d="M301 142 C300 122 330 118 334 140 C328 132 312 130 301 142 Z" fill="#231a29" />
        <path d="M303 146 C296 160 298 176 304 184" stroke="#231a29" strokeWidth="9" strokeLinecap="round" fill="none" />

        {/* floating cards */}
        <g>
          <rect x="20" y="96" width="176" height="58" rx="12" fill="#ffffff" stroke="#e5dde9" />
          <circle cx="46" cy="125" r="10" fill="#1f7a4d" />
          <text x="66" y="121" fontSize="14" fontWeight="700" fill="#231a29">Skills matched</text>
          <text x="66" y="140" fontSize="12" fill="#6b5f73">and explained</text>
        </g>
        <g>
          <rect x="14" y="190" width="196" height="58" rx="12" fill="#ffffff" stroke="#e5dde9" />
          <circle cx="40" cy="219" r="10" fill="#e8667a" />
          <text x="60" y="215" fontSize="14" fontWeight="700" fill="#231a29">Learn what is next</text>
          <text x="60" y="234" fontSize="12" fill="#6b5f73">your skill-gap plan</text>
        </g>
      </svg>
    </div>
  );
}

export default HeroIllustration;