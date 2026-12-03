export default function PhotoPlaceholder({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      className={`photo-placeholder ${className}`.trim()}
      role="img"
      aria-label={`${label} photo placeholder`}
    >
      <span className="photo-placeholder-mark" aria-hidden="true">BME.</span>
      <small>{label} photo coming soon</small>
    </div>
  );
}
