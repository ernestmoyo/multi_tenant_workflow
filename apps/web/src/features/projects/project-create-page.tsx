import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { InstrumentType, ESCategory } from '@gatekeeper/shared';

export function ProjectCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: '',
    clientName: '',
    countryCodes: '',
    sector: '',
    subSector: '',
    instrumentType: '',
    proposedAmountUsd: '',
    totalProjectCostUsd: '',
    esCategory: '',
  });
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post('/projects', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate(`/projects/${res.data.data.id}`);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message || 'Failed to create project';
      setError(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const countryCodes = form.countryCodes
      .split(',')
      .map((c) => c.trim().toUpperCase())
      .filter(Boolean);

    mutation.mutate({
      name: form.name,
      clientName: form.clientName,
      countryCodes,
      sector: form.sector || undefined,
      subSector: form.subSector || undefined,
      instrumentType: form.instrumentType,
      proposedAmountUsd: form.proposedAmountUsd || undefined,
      totalProjectCostUsd: form.totalProjectCostUsd || undefined,
      esCategory: form.esCategory || undefined,
    });
  };

  const updateField = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <h1 className="text-2xl font-bold">Create New Project</h1>
        <p className="text-muted-foreground">Fill in the details to create a new investment project.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Project Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  value={form.clientName}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="countryCodes">Country Codes * (comma-separated, 3-letter)</Label>
                <Input
                  id="countryCodes"
                  value={form.countryCodes}
                  onChange={(e) => updateField('countryCodes', e.target.value)}
                  placeholder="KEN, TZA, UGA"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Instrument Type *</Label>
                <Select
                  value={form.instrumentType}
                  onValueChange={(v) => updateField('instrumentType', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select instrument type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(InstrumentType).map((t) => (
                      <SelectItem key={t} value={t}>
                        {t.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sector">Sector</Label>
                <Input
                  id="sector"
                  value={form.sector}
                  onChange={(e) => updateField('sector', e.target.value)}
                  placeholder="e.g. Energy, Infrastructure"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subSector">Sub-Sector</Label>
                <Input
                  id="subSector"
                  value={form.subSector}
                  onChange={(e) => updateField('subSector', e.target.value)}
                  placeholder="e.g. Solar, Ports"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="proposedAmountUsd">Proposed Amount (USD)</Label>
                <Input
                  id="proposedAmountUsd"
                  value={form.proposedAmountUsd}
                  onChange={(e) => updateField('proposedAmountUsd', e.target.value)}
                  placeholder="e.g. 25000000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalProjectCostUsd">Total Project Cost (USD)</Label>
                <Input
                  id="totalProjectCostUsd"
                  value={form.totalProjectCostUsd}
                  onChange={(e) => updateField('totalProjectCostUsd', e.target.value)}
                  placeholder="e.g. 100000000"
                />
              </div>
              <div className="space-y-2">
                <Label>E&S Category</Label>
                <Select
                  value={form.esCategory}
                  onValueChange={(v) => updateField('esCategory', v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(ESCategory).map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Creating...' : 'Create Project'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/projects')}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
