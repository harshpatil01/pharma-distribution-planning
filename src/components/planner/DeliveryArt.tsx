export function DeliveryArt() {
  return (
    <svg className="van" viewBox="0 0 510 256" aria-hidden="true">
      <defs>
        <linearGradient id="box-side" x2="0.2" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#e6f4ff" />
        </linearGradient>
        <g id="tyre">
          <circle r="23" fill="#11264c" />
          <circle r="14" fill="#a9caec" />
          <circle r="10" fill="#e1efff" />
          <circle r="5" fill="#4770ae" />
        </g>
        <g id="location">
          <path d="M0 0Q-25-24-25-39a25 25 0 1 1 50 0Q25-24 0 0" fill="#ff8956" />
          <circle cy="-40" r="10" fill="#fff5df" />
        </g>
        <pattern id="windows" width="17" height="19" patternUnits="userSpaceOnUse">
          <rect width="9" height="13" rx="1" fill="#f3fbff" opacity=".66" />
        </pattern>
      </defs>
      <circle cx="337" cy="127" r="120" fill="#c6e4ff" />
      <circle cx="365" cy="92" r="65" fill="#ffdb9c" />
      <path d="M20 183q64-78 147-40T320 133q87-68 181 29v45H20Z" fill="#9ccdf9" />
      {[62, 110, 164, 293, 360, 414].map((h, i) => (
        <g key={h} transform={"translate(" + h + " " + [111, 77, 122, 107, 74, 98][i] + ")"}>
          <rect width="54" height="105" fill={i % 2 ? "#8ebced" : "#add6fc"} />
          <path d="M54 0l11 9v96H54" fill="#76a6de" />
          <rect x="4" y="8" width="46" height="89" fill="url(#windows)" />
        </g>
      ))}
      <path
        d="M48 113Q128-12 234 50T448 69"
        stroke="#3678cc"
        strokeDasharray="5 7"
        strokeWidth="2.5"
        fill="none"
      />
      <use href="#location" transform="translate(48 113) scale(.67)" />
      <use href="#location" x="446" y="79" />
      <path
        d="M37 205q-10-66 17-62 11-27 32-3 13-9 24 6v60M377 207q10-70 40-48 18-56 46-22 31-4 18 70"
        fill="#478ecb"
      />
      <rect x="8" y="203" width="490" height="24" rx="12" fill="#759ecd" />
      <path d="M26 215h460" stroke="#e1f3ff" strokeDasharray="24 12" strokeWidth="3" />
      <ellipse cx="263" cy="224" rx="173" ry="9" fill="#335b97" opacity=".42" />
      <rect x="104" y="66" width="205" height="125" rx="8" fill="#a1bfe8" />
      <rect x="113" y="66" width="196" height="118" rx="7" fill="url(#box-side)" />
      <path d="M114 171h195v10H114Z" fill="#3c83f6" />
      <path
        d="M177 120h25v-25h20v25h25v20h-25v24h-20v-24h-25Z"
        fill="#1767d7"
        transform="translate(42 18) scale(.8)"
      />
      <path d="M108 184h285v20H108Z" fill="#193561" />
      <path d="M314 100q0-9 10-9h35q15 0 22 13l26 44 14 9q7 4 7 11v31H314Z" fill="#216ce4" />
      <path d="M328 103h33q7 0 12 9l21 35h-66Z" fill="#173866" />
      <path d="M337 103h24q7 0 12 9l21 35h-15Z" fill="#355886" />
      <rect x="327" y="155" width="17" height="5" rx="2" fill="#c8e5ff" />
      <rect x="410" y="168" width="18" height="9" rx="2" fill="#ffcf67" />
      <rect x="102" y="172" width="7" height="14" rx="2" fill="#ff885b" />
      <path d="M405 193h28v12h-28M102 193h30v12h-30" fill="#142e54" />
      <use href="#tyre" x="167" y="202" />
      <use href="#tyre" x="367" y="202" />
    </svg>
  );
}
