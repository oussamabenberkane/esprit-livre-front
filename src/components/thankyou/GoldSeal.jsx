// Fine gold seal that draws itself once (about 0.85 s); static when the visitor prefers less motion.
export default function GoldSeal({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      <circle className="ty-seal-ring" cx="30" cy="30" r="26" fill="none" stroke="var(--ty-gold)" strokeWidth="1.25" />
      <circle cx="30" cy="30" r="21.5" fill="none" stroke="var(--ty-gold)" strokeOpacity="0.35" strokeWidth="0.75" />
      <path
        className="ty-seal-check"
        d="M21 30.5 L27.5 37 L39.5 24"
        fill="none"
        stroke="var(--ty-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
