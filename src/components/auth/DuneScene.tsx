/** Decorative desert sunrise for the sign-in pages. */
export default function DuneScene() {
  return (
    <svg
      className="absolute left-0 w-full -top-[42vw] h-[125vw] lg:top-0 lg:h-full"
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dune-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b120d" />
          <stop offset="0.3" stopColor="#3a1f13" />
          <stop offset="0.5" stopColor="#7c3d1b" />
          <stop offset="0.66" stopColor="#c9793a" />
          <stop offset="0.74" stopColor="#e6ab69" />
        </linearGradient>
        <radialGradient id="dune-glow">
          <stop offset="0" stopColor="#ffdca3" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#f0ae66" stopOpacity="0.35" />
          <stop offset="1" stopColor="#e08a45" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dune-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9682f" />
          <stop offset="1" stopColor="#8a4720" />
        </linearGradient>
        <linearGradient id="dune-lit" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c57435" />
          <stop offset="1" stopColor="#6b3518" />
        </linearGradient>
        <linearGradient id="dune-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d2714" />
          <stop offset="1" stopColor="#2a170e" />
        </linearGradient>
        <linearGradient id="dune-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2e1a10" />
          <stop offset="1" stopColor="#1b120d" />
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#dune-sky)" />
      <g className="dune-sun">
        <circle cx="560" cy="650" r="300" fill="url(#dune-glow)" />
        <circle cx="560" cy="650" r="58" fill="#ffe3b4" />
      </g>
      <path d="M0 742C90 716 170 700 262 722C350 743 420 724 500 706C600 684 700 716 800 702V1000H0Z" fill="url(#dune-far)" />
      <path d="M0 838C120 806 230 752 350 744C470 760 620 812 800 806V1000H0Z" fill="url(#dune-lit)" />
      <path d="M350 744C330 786 384 812 352 856C322 898 250 930 226 1000H0V838C120 806 230 752 350 744Z" fill="url(#dune-shade)" />
      <path d="M0 942C160 936 300 902 452 878C590 858 700 872 800 896V1000H0Z" fill="url(#dune-near)" />
    </svg>
  )
}
