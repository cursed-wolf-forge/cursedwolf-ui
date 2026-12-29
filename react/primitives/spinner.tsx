export function Spinner({ label }: { label: string }) {
  return (
    <span className="cw-spinner" role="status">
      {label}
    </span>
  );
}
