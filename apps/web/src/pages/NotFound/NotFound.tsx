import { isRouteErrorResponse, useRouteError } from 'react-router-dom';

type NotFoundPageProps = {
  error?: unknown;
  status?: number;
  message?: string;
};

export function NotFoundPage({
  error,
  status = 404,
  message = 'Something went wrong.',
}: NotFoundPageProps) {
  const isDev = import.meta.env.DEV;

  return (
    <div>
      <h1>{status}</h1>
      <p>{message}</p>

      {isDev && error !== undefined && (
        <details>
          <summary>Debug info</summary>
          <pre>{JSON.stringify(error, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}

function NotFound() {
  const error = useRouteError();
  const isDev = import.meta.env.DEV;

  let message = 'Something went wrong.';
  let status: number | undefined;

  if (isRouteErrorResponse(error)) {
    status = error.status;
    message = error.statusText;
  }

  return (
    <NotFoundPage error={isDev ? error : undefined} status={status ?? 404} message={message} />
  );
}

export default NotFound;
