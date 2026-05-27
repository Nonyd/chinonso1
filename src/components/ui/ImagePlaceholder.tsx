export function ImagePlaceholder({
  label = "Photo",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center bg-navy-800 ${className}`}
      aria-hidden="true"
    >
      <div className="text-center">
        <div className="w-16 h-16 border border-half border-navy-600 rounded-full mx-auto mb-3 flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3d5278" strokeWidth="1">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </div>
        <p className="font-body text-label-xs text-navy-500 uppercase-track">{label}</p>
      </div>
    </div>
  );
}
