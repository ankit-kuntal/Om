'use client';

import React, { useState, useEffect } from 'react';
import { collaborationService, type TeamMember } from '~/lib/collaboration/collaborationService';
import { Button } from '~/components/ui/button';
import { Users, Plus, Trash2, Shield, Edit2, Check, X } from 'lucide-react';

interface TeamPanelProps {
  projectId?: string;
  onMembersLoaded?: (members: TeamMember[]) => void;
}

/**
 * Team management panel for project collaboration
 */
export const TeamPanel: React.FC<TeamPanelProps> = ({
  projectId,
  onMembersLoaded,
}) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'viewer' | 'editor'>('editor');
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingRole, setEditingRole] = useState<'viewer' | 'editor' | 'owner'>('editor');

  // Load team members
  useEffect(() => {
    const loadMembers = async () => {
      setIsLoading(true);
      const loadedMembers = await collaborationService.getTeamMembers();
      setMembers(loadedMembers);
      onMembersLoaded?.(loadedMembers);
      setIsLoading(false);
    };

    loadMembers();
  }, [projectId, onMembersLoaded]);

  const handleInviteMember = async () => {
    if (!inviteEmail) return;

    try {
      const newMember = await collaborationService.addTeamMember(inviteEmail, inviteRole);
      setMembers([...members, newMember]);
      setInviteEmail('');
      setInviteRole('editor');
      setShowInvite(false);
    } catch (error) {
      console.error('[v0] Failed to invite member:', error);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (confirm('Remove this team member?')) {
      await collaborationService.removeTeamMember(memberId);
      setMembers(members.filter(m => m.id !== memberId));
    }
  };

  const handleSaveRole = async (memberId: string) => {
    await collaborationService.updateMemberRole(memberId, editingRole);
    setMembers(
      members.map(m =>
        m.id === memberId ? { ...m, role: editingRole } : m,
      ),
    );
    setEditingMemberId(null);
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Users className="w-4 h-4" />
          Team Members
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {members.length} member{members.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center">
            <p className="text-xs text-muted-foreground">Loading team...</p>
          </div>
        ) : members.length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-xs text-muted-foreground">No team members yet</p>
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {members.map(member => (
              <div
                key={member.id}
                className="p-2 rounded-lg bg-muted/30 border border-border/50 space-y-2"
              >
                {/* Member info */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {member.email}
                    </p>
                  </div>
                </div>

                {/* Role and actions */}
                <div className="flex items-center gap-2">
                  {editingMemberId === member.id ? (
                    <>
                      <select
                        value={editingRole}
                        onChange={(e) =>
                          setEditingRole(
                            e.target.value as 'viewer' | 'editor' | 'owner',
                          )
                        }
                        className="flex-1 h-6 px-2 rounded border border-border bg-background text-xs"
                        disabled={member.role === 'owner'}
                      >
                        <option value="viewer">Viewer</option>
                        <option value="editor">Editor</option>
                        <option value="owner">Owner</option>
                      </select>
                      <Button
                        onClick={() => handleSaveRole(member.id)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                      >
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button
                        onClick={() => setEditingMemberId(null)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <div className="text-xs text-muted-foreground bg-background px-2 py-1 rounded capitalize flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        {member.role}
                      </div>
                      {member.role !== 'owner' && (
                        <>
                          <Button
                            onClick={() => {
                              setEditingMemberId(member.id);
                              setEditingRole(member.role);
                            }}
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            onClick={() => handleRemoveMember(member.id)}
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </>
                  )}
                </div>

                {/* Last active */}
                {member.lastActive && (
                  <p className="text-xs text-muted-foreground">
                    Active{' '}
                    {Math.round(
                      (Date.now() - member.lastActive.getTime()) / (1000 * 60),
                    )}{' '}
                    min ago
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invite form */}
      <div className="border-t border-border bg-muted/30 p-3 space-y-2">
        {!showInvite ? (
          <Button
            onClick={() => setShowInvite(true)}
            className="w-full h-8 text-xs"
            size="sm"
          >
            <Plus className="w-3 h-3 mr-1" />
            Invite Member
          </Button>
        ) : (
          <>
            <input
              type="email"
              placeholder="Email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full h-8 rounded border border-border bg-background px-2 text-xs"
              autoFocus
            />
            <select
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as 'viewer' | 'editor')
              }
              className="w-full h-8 rounded border border-border bg-background px-2 text-xs"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
            <div className="flex gap-2">
              <Button
                onClick={handleInviteMember}
                disabled={!inviteEmail}
                className="flex-1 h-7 text-xs"
                size="sm"
              >
                Send Invite
              </Button>
              <Button
                onClick={() => {
                  setShowInvite(false);
                  setInviteEmail('');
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
