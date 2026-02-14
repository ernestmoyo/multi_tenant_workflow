import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Upload, Download, Star, History } from 'lucide-react';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate, formatFileSize } from '@/lib/utils';
import { DocumentUploadDialog } from './document-upload-dialog';

interface DocumentListProps {
  projectId: string;
}

export function DocumentList({ projectId }: DocumentListProps) {
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [newVersionDocId, setNewVersionDocId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['documents', projectId],
    queryFn: () =>
      api.get(`/projects/${projectId}/documents?limit=50`).then((r) => r.data),
  });

  const canonicalMutation = useMutation({
    mutationFn: (docId: string) => api.patch(`/documents/${docId}/canonical`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', projectId] });
    },
  });

  const documents = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Documents</h3>
        <Button size="sm" onClick={() => setUploadOpen(true)}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Document
        </Button>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-muted-foreground">Loading documents...</div>
      ) : documents.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FileText className="mx-auto mb-3 h-10 w-10" />
            <p>No documents uploaded yet.</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setUploadOpen(true)}
            >
              Upload First Document
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {documents.map((doc: Record<string, unknown>) => (
            <Card key={doc.id as string}>
              <CardContent className="py-4">
                <div className="flex items-center gap-4">
                  <FileText className="h-8 w-8 flex-shrink-0 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{doc.fileName as string}</p>
                      {doc.isCanonical && (
                        <Badge className="bg-green-600 text-white text-xs">Canonical</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span>{(doc.documentType as string).replace(/_/g, ' ')}</span>
                      <span>v{doc.version as number}</span>
                      <Badge variant="outline" className="text-xs">
                        {(doc.versionLabel as string).replace(/_/g, ' ')}
                      </Badge>
                      <span>{formatFileSize(Number(doc.fileSizeBytes))}</span>
                      <span>{(doc as { owner?: { fullName?: string } }).owner?.fullName}</span>
                      <span>{formatDate(doc.uploadedAt as string)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Download"
                      onClick={async () => {
                        const res = await api.get(`/documents/${doc.id}/download`);
                        window.open(res.data.data.url, '_blank');
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Upload New Version"
                      onClick={() => setNewVersionDocId(doc.id as string)}
                    >
                      <History className="h-4 w-4" />
                    </Button>
                    {!doc.isCanonical && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Mark as Canonical"
                        disabled={canonicalMutation.isPending}
                        onClick={() => canonicalMutation.mutate(doc.id as string)}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Dialog */}
      <DocumentUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        projectId={projectId}
        mode="new"
      />

      {/* New Version Dialog */}
      {newVersionDocId && (
        <DocumentUploadDialog
          open={!!newVersionDocId}
          onOpenChange={(open) => {
            if (!open) setNewVersionDocId(null);
          }}
          projectId={projectId}
          mode="version"
          predecessorId={newVersionDocId}
        />
      )}
    </div>
  );
}
