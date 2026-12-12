import { AlertIcon } from './Icons.jsx';

// Shows an API error plus any field-level validation messages returned by the server.
export default function ErrorBox({ error }) {
  if (!error) return null;
  const details = Array.isArray(error.details) ? error.details : [];
  return (
    <div className="error" role="alert">
      <span className="error-icon">
        <AlertIcon size={16} />
      </span>
      <div className="error-content">
        <strong>{error.message}</strong>
        {details.length > 0 && (
          <ul>
            {details.map((d, i) => (
              <li key={`${d.field || 'err'}-${i}`}>
                {d.field ? `${d.field}: ` : ''}
                {d.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
