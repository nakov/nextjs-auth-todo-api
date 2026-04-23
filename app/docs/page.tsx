const endpoints = [
  {
    method: "POST",
    path: "/api/auth/register",
    summary: "Create a user account and return a JWT token.",
    request: JSON.stringify({ username: "alex", password: "secret123" }, null, 2),
    response: JSON.stringify({ token: "<jwt>", user: { username: "alex" } }, null, 2)
  },
  {
    method: "POST",
    path: "/api/auth/login",
    summary: "Validate credentials and return a JWT token.",
    request: JSON.stringify({ username: "alex", password: "secret123" }, null, 2),
    response: JSON.stringify({ token: "<jwt>", user: { username: "alex" } }, null, 2)
  },
  {
    method: "GET",
    path: "/api/todos",
    summary: "List the authenticated user's TODO items.",
    request: "Authorization: Bearer <jwt>",
    response: JSON.stringify(
      {
        todos: [
          {
            id: "todo_id",
            title: "Buy milk",
            isCompleted: false,
            createdDate: "2026-04-23T12:00:00.000Z"
          }
        ]
      },
      null,
      2
    )
  },
  {
    method: "POST",
    path: "/api/todos",
    summary: "Create a TODO item for the authenticated user.",
    request: JSON.stringify({ title: "Buy milk", isCompleted: false }, null, 2),
    response: JSON.stringify(
      {
        todo: {
          id: "todo_id",
          title: "Buy milk",
          isCompleted: false,
          createdDate: "2026-04-23T12:00:00.000Z"
        }
      },
      null,
      2
    )
  }
];

export default function DocsPage() {
  return (
    <main className="docs">
      <section className="hero">
        <div>
          <div className="callout">
            <strong>Auth header:</strong> send <span className="token-path">Authorization: Bearer &lt;jwt&gt;</span> on every TODO request.
          </div>
        </div>

        <aside className="card auth-card">
          <h2>Core Model</h2>
          <p>Users store a password hash and a private TODO list.</p>
          <table>
            <tbody>
              <tr>
                <th>User</th>
                <td>username, passwordHash, todos[]</td>
              </tr>
              <tr>
                <th>TODO</th>
                <td>id, title, isCompleted, createdDate</td>
              </tr>
            </tbody>
          </table>
          <p className="endpoint-path">JWT expires in 1 day by default</p>
        </aside>
      </section>

      <section className="section-grid docs" aria-label="API documentation">
        <article className="card">
          <h2>Auth Endpoints</h2>
          <div className="endpoint-grid">
            {endpoints.slice(0, 2).map((endpoint) => (
              <section className="endpoint" key={`${endpoint.method}-${endpoint.path}`}>
                <h3>
                  {endpoint.method} {endpoint.path}
                </h3>
                <p>{endpoint.summary}</p>
                <strong>Request</strong>
                <pre>{endpoint.request}</pre>
                <strong>Response</strong>
                <pre>{endpoint.response}</pre>
              </section>
            ))}
          </div>
        </article>

        <article className="card">
          <h2>Todo Endpoints</h2>
          <div className="endpoint-grid">
            {endpoints.slice(2).map((endpoint) => (
              <section className="endpoint" key={`${endpoint.method}-${endpoint.path}`}>
                <h3>
                  {endpoint.method} {endpoint.path}
                </h3>
                <p>{endpoint.summary}</p>
                <strong>Request</strong>
                <pre>{endpoint.request}</pre>
                <strong>Response</strong>
                <pre>{endpoint.response}</pre>
              </section>
            ))}
          </div>
        </article>
      </section>

      <section className="section-grid docs">
        <article className="card">
          <h2>Other TODO Operations</h2>
          <table>
            <tbody>
              <tr>
                <th>GET /api/todos/[id]</th>
                <td>View one TODO item for the current user.</td>
              </tr>
              <tr>
                <th>PUT /api/todos/[id]</th>
                <td>Edit the title or completion state.</td>
              </tr>
              <tr>
                <th>DELETE /api/todos/[id]</th>
                <td>Remove a TODO item.</td>
              </tr>
            </tbody>
          </table>
        </article>

        <article className="card">
          <h2>Notes</h2>
          <p>
            The server writes to a single JSON file, so it is intentionally simple and best suited
            for local use or single-instance deployments.
          </p>
          <p>
            Set <strong>JWT_SECRET</strong> in production to replace the built-in development
            secret.
          </p>
        </article>
      </section>
    </main>
  );
}
