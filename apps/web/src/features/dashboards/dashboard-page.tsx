import { useQuery } from '@tanstack/react-query';
import { FolderKanban, Users, FileText, Activity } from 'lucide-react';
import { api } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data: projects } = useQuery({
    queryKey: ['projects', 'dashboard'],
    queryFn: () => api.get('/projects?limit=5&sortBy=updatedAt&sortOrder=desc').then((r) => r.data),
  });

  const { data: users } = useQuery({
    queryKey: ['users', 'dashboard'],
    queryFn: () => api.get('/users?limit=100').then((r) => r.data),
  });

  const totalProjects = projects?.meta?.total ?? 0;
  const totalUsers = users?.meta?.total ?? 0;

  const stageCounts: Record<string, number> = {};
  if (projects?.data) {
    for (const p of projects.data) {
      stageCounts[p.currentStage] = (stageCounts[p.currentStage] || 0) + 1;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.fullName?.split(' ')[0]}</h1>
        <p className="text-muted-foreground">
          Here is an overview of your {user?.tenant?.name} portfolio.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProjects}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Stages</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Object.keys(stageCounts).length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {projects?.data?.reduce((s: number, p: { _count?: { documents?: number } }) => s + (p._count?.documents ?? 0), 0) ?? 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Projects</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {projects?.data?.map((p: Record<string, unknown>) => (
              <Link
                key={p.id as string}
                to={`/projects/${p.id}`}
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground">
                      {p.projectNumber as string}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {(p.currentStage as string).replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="mt-1 font-medium truncate">{p.name as string}</p>
                  <p className="text-sm text-muted-foreground">{p.clientName as string}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-medium">{formatCurrency(p.proposedAmountUsd as string)}</p>
                  <p className="text-muted-foreground">{formatDate(p.createdAt as string)}</p>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
