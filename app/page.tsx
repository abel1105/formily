import Link from 'next/link'

export default function HomePage() {
  return (
    <div style={{ padding: 40, maxWidth: 800, margin: '0 auto' }}>
      <h1>Central Form Service</h1>
      <p>A centralised form management service with visual drag-and-drop editor.</p>

      <div style={{ marginTop: 24 }}>
        <h2>Quick Links</h2>
        <ul style={{ lineHeight: 2 }}>
          <li>
            <Link href="/forms/[id]/edit">
              Open Form Editor (replace [id] with form ID)
            </Link>
          </li>
          <li>
            <Link href="/api/forms">List Forms API</Link>
          </li>
        </ul>
      </div>

      <div style={{ marginTop: 24 }}>
        <h2>API Endpoints</h2>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd' }}>
              <th style={{ textAlign: 'left', padding: 8 }}>Route</th>
              <th style={{ textAlign: 'left', padding: 8 }}>Auth</th>
              <th style={{ textAlign: 'left', padding: 8 }}>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: 8 }}>GET /api/forms/:id/schema</td>
              <td style={{ padding: 8 }}>SSO</td>
              <td style={{ padding: 8 }}>Production merged schema</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: 8 }}>GET /api/forms/:id/schema/edit</td>
              <td style={{ padding: 8 }}>SSO</td>
              <td style={{ padding: 8 }}>Editor schema with system markers</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: 8 }}>PUT /api/forms/:id/schema</td>
              <td style={{ padding: 8 }}>SSO</td>
              <td style={{ padding: 8 }}>Save schema with optimistic lock</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: 8 }}>GET /internal/forms/:id/schema</td>
              <td style={{ padding: 8 }}>Service Token</td>
              <td style={{ padding: 8 }}>Internal service schema bypass</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
