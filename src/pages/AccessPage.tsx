import { Card } from '@/components/molecules/Card';
import { PageHeader } from '@/components/organisms/PageHeader';
import { can, ROLE_LABELS, ROLES, type Permission } from '@/features/authentication/permissions';
import { cn } from '@/utils/cn';

const CAPABILITIES: { label: string; permission: Permission }[] = [
  { label: 'Operational dashboard and live stream', permission: 'dashboard:view' },
  { label: 'View equipment', permission: 'equipment:view' },
  { label: 'Create and edit equipment', permission: 'equipment:edit' },
  { label: 'Delete, bulk actions and stress test', permission: 'equipment:delete' },
  { label: 'Site analytics', permission: 'analytics:view' },
  { label: 'Access and RBAC', permission: 'access:view' },
];

export function AccessPage() {
  return (
    <>
      <PageHeader
        title="Access & RBAC Governance"
        subtitle="Role permissions, session expiry and Microsoft Entra ID"
      />
      <section className="space-y-4 pt-4">
        <Card
          title="Role-based access control matrix"
          subtitle="Generated from the same rules that the API enforces"
        >
          <div className="overflow-auto rounded-lg border border-border">
            <table className="w-full min-w-max text-left text-sm">
              <thead className="bg-surface-low text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Capability</th>
                  {ROLES.map((role) => (
                    <th key={role} className="px-4 py-3 text-center font-medium">
                      {ROLE_LABELS[role]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CAPABILITIES.map(({ label, permission }) => (
                  <tr key={permission} className="border-t border-border">
                    <th scope="row" className="px-4 py-3 font-normal">
                      {label}
                    </th>
                    {ROLES.map((role) => (
                      <td
                        key={role}
                        className={cn(
                          'px-4 py-3 text-center text-xs font-semibold',
                          can(role, permission) ? 'text-status-active' : 'text-status-breakdown',
                        )}
                      >
                        {can(role, permission) ? 'Allowed' : 'Blocked'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Microsoft Entra ID (OAuth 2.0 + PKCE)" subtitle="Design, not implemented">
            <p>
              A single-page app signs in with the Authorization Code Flow and an S256 code
              challenge. The API validates the access token and maps its roles claim to this matrix.
            </p>
          </Card>
          <Card title="Session lifecycle" subtitle="As implemented with the mock API">
            <p>
              A session lasts 30 minutes by default. Reaching the expiry time, or a 401 response,
              signs out, clears the query cache and returns to the login screen.
            </p>
          </Card>
        </div>
      </section>
    </>
  );
}
