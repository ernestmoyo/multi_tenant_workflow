import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, MessageSquare, CheckSquare } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DocumentList } from '@/features/documents/document-list';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.get(`/projects/${id}`).then((r) => r.data.data),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center py-20 text-muted-foreground">Loading project...</div>;
  }
  if (error || !data) {
    return <div className="flex items-center justify-center py-20 text-destructive">Failed to load project.</div>;
  }

  const p = data;
  const teamMembers = Array.isArray(p.teamMembers) ? p.teamMembers : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-mono text-muted-foreground">{p.projectNumber}</p>
            <h1 className="text-2xl font-bold">{p.name}</h1>
            <p className="text-muted-foreground">{p.clientName}</p>
          </div>
          <Badge className="text-sm">{p.currentStage?.replace(/_/g, ' ')}</Badge>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="documents" className="gap-1">
            <FileText className="h-4 w-4" />
            Documents ({p._count?.documents ?? 0})
          </TabsTrigger>
          <TabsTrigger value="team">
            Team ({teamMembers.length + (p.ioLead ? 1 : 0)})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DetailRow label="Instrument Type" value={p.instrumentType} />
                <DetailRow label="Sector" value={p.sector ?? '-'} />
                <DetailRow label="Sub-Sector" value={p.subSector ?? '-'} />
                <DetailRow label="E&S Category" value={p.esCategory ?? '-'} />
                <DetailRow label="Countries" value={p.countryCodes?.join(', ') ?? '-'} />
                <DetailRow label="Status" value={p.status} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Financials</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <DetailRow label="Proposed Amount" value={formatCurrency(p.proposedAmountUsd)} />
                <DetailRow label="Total Project Cost" value={formatCurrency(p.totalProjectCostUsd)} />
                <DetailRow label="Created" value={formatDate(p.createdAt)} />
                <DetailRow label="Last Updated" value={formatDate(p.updatedAt)} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">IO Lead</CardTitle>
            </CardHeader>
            <CardContent>
              {p.ioLead ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {p.ioLead.fullName?.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-medium">{p.ioLead.fullName}</p>
                    <p className="text-sm text-muted-foreground">{p.ioLead.email} &middot; {p.ioLead.functionalRole}</p>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">No IO Lead assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Counts */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6 flex items-center gap-3">
                <FileText className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="text-2xl font-bold">{p._count?.documents ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Documents</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-3">
                <MessageSquare className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="text-2xl font-bold">{p._count?.comments ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Comments</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-3">
                <CheckSquare className="h-8 w-8 text-muted-foreground" />
                <div>
                  <p className="text-2xl font-bold">{p._count?.checklists ?? 0}</p>
                  <p className="text-sm text-muted-foreground">Checklists</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documents">
          <DocumentList projectId={id!} />
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Team Members</CardTitle>
            </CardHeader>
            <CardContent>
              {teamMembers.length === 0 && !p.ioLead ? (
                <p className="text-muted-foreground">No team members assigned.</p>
              ) : (
                <div className="space-y-3">
                  {p.ioLead && (
                    <div className="flex items-center gap-3 rounded-md border p-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {p.ioLead.fullName?.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{p.ioLead.fullName}</p>
                        <p className="text-sm text-muted-foreground">{p.ioLead.email}</p>
                      </div>
                      <Badge variant="secondary">IO Lead</Badge>
                    </div>
                  )}
                  {teamMembers.map((m: { userId: string; role: string; assignedAt?: string }, i: number) => (
                    <div key={i} className="flex items-center gap-3 rounded-md border p-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                        {m.userId.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{m.userId}</p>
                        {m.assignedAt && <p className="text-xs text-muted-foreground">Assigned {formatDate(m.assignedAt)}</p>}
                      </div>
                      <Badge variant="outline">{m.role}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
