'use client';

import React, { useState, useEffect } from 'react';
import { sharingService, type ShareLink } from '~/lib/collaboration/collaborationService';
import { Button } from '~/components/ui/button';
import { Link2, Copy, Trash2, Eye, RotateCcw } from 'lucide-react';

interface SharingPanelProps {
  projectId?: string;
  projectTitle?: string;
}

/**
 * Sharing panel for generating and managing share links
 */
export const SharingPanel: React.FC<SharingPanelProps> = ({
  projectId = 'demo-project',
  projectTitle = 'Untitled Project',
}) => {
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewLink, setShowNewLink] = useState(false);
  const [newLinkAccess, setNewLinkAccess] = useState<'viewer' | 'editor'>('viewer');
  const [newLinkExpiry, setNewLinkExpiry] = useState<number | undefined>();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load share links
  useEffect(() => {
    const loadLinks = async () => {
      setIsLoading(true);
      const links = await sharingService.getShareLinks(projectId);
      setShareLinks(links);
      setIsLoading(false);
    };

    loadLinks();
  }, [projectId]);

  const handleCreateShareLink = async () => {
    try {
      const newLink = await sharingService.generateShareLink(
        projectId,
        newLinkAccess,
        newLinkExpiry,
      );
      setShareLinks([...shareLinks, newLink]);
      setShowNewLink(false);
      setNewLinkAccess('viewer');
      setNewLinkExpiry(undefined);
    } catch (error) {
      console.error('[v0] Failed to create share link:', error);
    }
  };

  const handleRevokeLink = async (linkId: string) => {
    if (confirm('Revoke this share link?')) {
      await sharingService.revokeShareLink(linkId);
      setShareLinks(shareLinks.filter(l => l.id !== linkId));
    }
  };

  const handleCopyLink = (token: string) => {
    const shareUrl = `${window.location.origin}/shared/${token}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedId(token);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (date?: Date): string => {
    if (!date) return 'Never';
    const today = new Date();
    const diff = date.getTime() - today.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days < 0) return 'Expired';
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Link2 className="w-4 h-4" />
          Sharing
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {shareLinks.length} share link{shareLinks.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Share links list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Loading share links...</p>
          </div>
        ) : shareLinks.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-xs text-muted-foreground">
              No share links yet. Create one to share your project.
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-2">
            {shareLinks.map(link => {
              const isExpired =
                link.expiresAt && new Date(link.expiresAt).getTime() < Date.now();

              return (
                <div
                  key={link.id}
                  className={`p-2 rounded-lg border ${
                    isExpired
                      ? 'bg-muted/20 border-border/50 opacity-60'
                      : 'bg-muted/30 border-border/50'
                  }`}
                >
                  {/* Link info */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium capitalize">
                          {link.accessLevel} Link
                        </p>
                        <code className="text-xs text-muted-foreground bg-background px-1.5 py-0.5 rounded block mt-1 truncate">
                          /shared/{link.token}
                        </code>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {link.viewCount}
                        </p>
                      </div>
                    </div>

                    {/* Expiry info */}
                    <p className="text-xs text-muted-foreground">
                      Expires {formatDate(link.expiresAt)}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleCopyLink(link.token)}
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs flex-1"
                      >
                        {copiedId === link.token ? (
                          <>✓ Copied</>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-1" />
                            Copy
                          </>
                        )}
                      </Button>
                      {!isExpired && (
                        <Button
                          onClick={() => handleRevokeLink(link.id)}
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create new link section */}
      <div className="border-t border-border bg-muted/30 p-3 space-y-2">
        {!showNewLink ? (
          <Button
            onClick={() => setShowNewLink(true)}
            className="w-full h-8 text-xs"
            size="sm"
          >
            <Link2 className="w-3 h-3 mr-1" />
            Create Share Link
          </Button>
        ) : (
          <>
            {/* Access level selector */}
            <div className="space-y-1">
              <label className="text-xs font-medium">Access Level</label>
              <div className="grid grid-cols-2 gap-2">
                {(['viewer', 'editor'] as const).map(level => (
                  <button
                    key={level}
                    onClick={() => setNewLinkAccess(level)}
                    className={`p-2 rounded border text-xs font-medium transition ${
                      newLinkAccess === level
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted/30 border-border hover:bg-muted/50'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Expiry selector */}
            <div className="space-y-1">
              <label className="text-xs font-medium">Expires</label>
              <select
                value={newLinkExpiry || 7}
                onChange={(e) =>
                  setNewLinkExpiry(e.target.value === '0' ? undefined : parseInt(e.target.value))
                }
                className="w-full h-8 rounded border border-border bg-background px-2 text-xs"
              >
                <option value="1">Tomorrow</option>
                <option value="7">1 Week</option>
                <option value="30">1 Month</option>
                <option value="0">Never</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={handleCreateShareLink}
                className="flex-1 h-7 text-xs"
                size="sm"
              >
                Create
              </Button>
              <Button
                onClick={() => {
                  setShowNewLink(false);
                  setNewLinkAccess('viewer');
                  setNewLinkExpiry(7);
                }}
                variant="outline"
                className="flex-1 h-7 text-xs"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
