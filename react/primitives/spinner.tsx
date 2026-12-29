/** Waiting for content whose shape is not known. If it is known, use `.cw-skeleton`. */
export function Spinner({ label }: { label: string }) {
  return (
    <span className="cw-spinner" role="status">
      {label}
    </span>
  );
}
