export function Loader({ label = 'Loading...' }) {
  return (
    <div className="loader-center" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
