export default function ErrorState({
  title = 'Could not load data',
  message = 'Something went wrong. Please try again.',
  onRetry,
}) {
  return (
    <div className="state-box" role="alert">
      <h3>{title}</h3>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
