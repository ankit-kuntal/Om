/**
 * Collaboration Service for team editing and comments
 */

export type AccessLevel = 'viewer' | 'editor' | 'owner';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: AccessLevel;
  joinedAt: Date;
  lastActive?: Date;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timestamp: Date; // in timeline, e.g., 2.5 seconds
  resolved: boolean;
  replies: CommentReply[];
  threadId?: string;
}

export interface CommentReply {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timestamp: Date;
}

export interface ShareLink {
  id: string;
  projectId: string;
  token: string;
  accessLevel: AccessLevel;
  expiresAt?: Date;
  createdBy: string;
  createdAt: Date;
  viewCount: number;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: 'added' | 'removed' | 'edited' | 'commented' | 'exported';
  target: string; // e.g., "clip-1", "text-2"
  timestamp: Date;
  details?: Record<string, any>;
}

/**
 * Team collaboration service
 */
export const collaborationService = {
  /**
   * Add team member to project
   */
  addTeamMember: async (
    email: string,
    role: AccessLevel,
  ): Promise<TeamMember> => {
    console.log('[v0] Adding team member:', email, role);

    return {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email,
      role,
      joinedAt: new Date(),
    };
  },

  /**
   * Remove team member from project
   */
  removeTeamMember: async (userId: string): Promise<void> => {
    console.log('[v0] Removing team member:', userId);
  },

  /**
   * Update member access level
   */
  updateMemberRole: async (userId: string, newRole: AccessLevel): Promise<TeamMember> => {
    console.log('[v0] Updating member role:', userId, newRole);

    return {
      id: userId,
      name: 'Team Member',
      email: 'member@example.com',
      role: newRole,
      joinedAt: new Date(),
    };
  },

  /**
   * Get list of team members
   */
  getTeamMembers: async (): Promise<TeamMember[]> => {
    console.log('[v0] Fetching team members');

    return [
      {
        id: 'current-user',
        name: 'You',
        email: 'you@example.com',
        role: 'owner',
        joinedAt: new Date(),
        lastActive: new Date(),
      },
      {
        id: 'member-1',
        name: 'John Editor',
        email: 'john@example.com',
        role: 'editor',
        joinedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    ];
  },
};

/**
 * Comments and feedback service
 */
export const commentService = {
  /**
   * Add comment at timeline position
   */
  addComment: async (
    content: string,
    timelinePosition: number,
    authorId: string,
    authorName: string,
  ): Promise<Comment> => {
    console.log('[v0] Adding comment at', timelinePosition);

    return {
      id: `comment-${Date.now()}`,
      authorId,
      authorName,
      content,
      timestamp: timelinePosition,
      resolved: false,
      replies: [],
    };
  },

  /**
   * Reply to comment
   */
  replyToComment: async (
    commentId: string,
    content: string,
    authorId: string,
    authorName: string,
  ): Promise<CommentReply> => {
    console.log('[v0] Replying to comment:', commentId);

    return {
      id: `reply-${Date.now()}`,
      authorId,
      authorName,
      content,
      timestamp: new Date(),
    };
  },

  /**
   * Resolve comment
   */
  resolveComment: async (commentId: string): Promise<void> => {
    console.log('[v0] Resolving comment:', commentId);
  },

  /**
   * Delete comment
   */
  deleteComment: async (commentId: string): Promise<void> => {
    console.log('[v0] Deleting comment:', commentId);
  },

  /**
   * Get comments for project
   */
  getComments: async (): Promise<Comment[]> => {
    console.log('[v0] Fetching comments');

    return [
      {
        id: 'comment-1',
        authorId: 'user-1',
        authorName: 'John Editor',
        content: 'Can we make this transition slower?',
        timestamp: 5.2,
        resolved: false,
        replies: [
          {
            id: 'reply-1',
            authorId: 'current-user',
            authorName: 'You',
            content: 'Sure, I&apos;ll adjust the duration.',
            timestamp: new Date(),
          },
        ],
      },
    ];
  },
};

/**
 * Sharing service
 */
export const sharingService = {
  /**
   * Generate share link
   */
  generateShareLink: async (
    projectId: string,
    accessLevel: AccessLevel = 'viewer',
    expiresInDays?: number,
  ): Promise<ShareLink> => {
    console.log('[v0] Generating share link for project:', projectId);

    const token = Math.random().toString(36).substring(2, 15);

    return {
      id: `share-${Date.now()}`,
      projectId,
      token,
      accessLevel,
      expiresAt: expiresInDays
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
        : undefined,
      createdBy: 'current-user',
      createdAt: new Date(),
      viewCount: 0,
    };
  },

  /**
   * Revoke share link
   */
  revokeShareLink: async (linkId: string): Promise<void> => {
    console.log('[v0] Revoking share link:', linkId);
  },

  /**
   * Get share links for project
   */
  getShareLinks: async (projectId: string): Promise<ShareLink[]> => {
    console.log('[v0] Fetching share links for project:', projectId);

    return [
      {
        id: 'share-1',
        projectId,
        token: 'abc123xyz',
        accessLevel: 'viewer',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdBy: 'current-user',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        viewCount: 12,
      },
    ];
  },
};

/**
 * Activity and audit logging
 */
export const activityService = {
  /**
   * Log activity
   */
  logActivity: async (
    userId: string,
    userName: string,
    action: ActivityLog['action'],
    target: string,
    details?: Record<string, any>,
  ): Promise<void> => {
    console.log('[v0] Activity:', action, target);
  },

  /**
   * Get activity log
   */
  getActivityLog: async (): Promise<ActivityLog[]> => {
    console.log('[v0] Fetching activity log');

    return [
      {
        id: 'activity-1',
        userId: 'current-user',
        userName: 'You',
        action: 'added',
        target: 'clip-1',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        id: 'activity-2',
        userId: 'user-1',
        userName: 'John Editor',
        action: 'edited',
        target: 'text-2',
        timestamp: new Date(Date.now() - 60 * 60 * 1000),
      },
      {
        id: 'activity-3',
        userId: 'current-user',
        userName: 'You',
        action: 'commented',
        target: 'clip-2',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    ];
  },
};

/**
 * Version history service
 */
export const versionService = {
  /**
   * Create project snapshot/version
   */
  createVersion: async (
    projectId: string,
    name: string,
  ): Promise<{
    id: string;
    name: string;
    createdBy: string;
    timestamp: Date;
  }> => {
    console.log('[v0] Creating version:', name);

    return {
      id: `version-${Date.now()}`,
      name,
      createdBy: 'current-user',
      timestamp: new Date(),
    };
  },

  /**
   * List project versions
   */
  getVersions: async (projectId: string) => {
    console.log('[v0] Fetching versions for project:', projectId);

    return [
      {
        id: 'version-1',
        name: 'Final Draft',
        createdBy: 'current-user',
        timestamp: new Date(),
      },
      {
        id: 'version-2',
        name: 'Client Review - v2',
        createdBy: 'user-1',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    ];
  },

  /**
   * Restore project to version
   */
  restoreVersion: async (versionId: string): Promise<void> => {
    console.log('[v0] Restoring version:', versionId);
  },
};
