import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ProjectStage } from '@gatekeeper/shared';

const stageColors: Record<string, string> = {
  PIPELINE: 'bg-stage-pipeline text-white',
  CONCEPT: 'bg-stage-concept text-white',
  APPRAISAL: 'bg-stage-appraisal text-white',
  IC_REVIEW: 'bg-stage-ic-review text-white',
  NEGOTIATION: 'bg-stage-negotiation text-white',
  BOARD: 'bg-stage-board text-white',
  COMMITMENT: 'bg-stage-commitment text-white',
  SUPERVISION: 'bg-stage-supervision text-white',
  EVALUATION: 'bg-stage-evaluation text-white',
};

export function ProjectListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState<string>('all');
  const [page, setPage] = useState(1);

  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', '20');
  params.set('sortBy', 'updatedAt');
  params.set('sortOrder', 'desc');
  if (search) params.set('search', search);
  if (stage && stage !== 'all') params.set('currentStage', stage);

  const { data, isLoading } = useQuery({
    queryKey: ['projects', search, stage, page],
    queryFn: () => api.get(`/projects?${params}`).then((r) => r.data),
  });

  const projects = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage investment projects across the lifecycle.
          </p>
        </div>
        <Button onClick={() => navigate('/projects/new')}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                className="pl-9"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <Select
              value={stage}
              onValueChange={(v) => {
                setStage(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Stages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {Object.values(ProjectStage).map((s) => (
                  <SelectItem key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Project Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {meta ? `${meta.total} project${meta.total !== 1 ? 's' : ''}` : 'Loading...'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <p>No projects found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-3 pr-4 font-medium">Project</th>
                    <th className="py-3 pr-4 font-medium">Stage</th>
                    <th className="py-3 pr-4 font-medium">Instrument</th>
                    <th className="py-3 pr-4 font-medium text-right">Amount</th>
                    <th className="py-3 pr-4 font-medium">IO Lead</th>
                    <th className="py-3 font-medium">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p: Record<string, unknown>) => (
                    <tr key={p.id as string} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        <Link
                          to={`/projects/${p.id}`}
                          className="hover:text-primary transition-colors"
                        >
                          <span className="text-xs font-mono text-muted-foreground block">
                            {p.projectNumber as string}
                          </span>
                          <span className="font-medium">{p.name as string}</span>
                          <span className="block text-xs text-muted-foreground">
                            {p.clientName as string}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          className={
                            stageColors[p.currentStage as string] ?? 'bg-muted text-foreground'
                          }
                        >
                          {(p.currentStage as string).replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">{p.instrumentType as string}</td>
                      <td className="py-3 pr-4 text-right font-medium">
                        {formatCurrency(p.proposedAmountUsd as string)}
                      </td>
                      <td className="py-3 pr-4">
                        {(p as Record<string, Record<string, string>>).ioLead?.fullName ?? '-'}
                      </td>
                      <td className="py-3 text-muted-foreground">
                        {formatDate(p.updatedAt as string)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
