'use client';

import React, { useState, useEffect } from 'react';
import { commentService, type Comment } from '~/lib/collaboration/collaborationService';
import { Button } from '~/components/ui/button';
import { MessageSquare, Send, Check, Trash2, X } from 'lucide-react';

interface CommentsPanelProps {
  onCommentAdded?: (comment: Comment) => void;
}

/**
 * Comments and feedback panel for collaboration
 */
export const CommentsPanel: React.FC<CommentsPanelProps> = ({
  onCommentAdded,
}) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showUnresolved, setShowUnresolved] = useState(true);

  // Load comments
  useEffect(() => {
    const loadComments = async () => {
      setIsLoading(true);
      const loadedComments = await commentService.getComments();
      setComments(loadedComments);
      setIsLoading(false);
    };

    loadComments();
  }, []);

  const handleAddComment = async () => {
    if (!newCommentText.trim()) return;

    try {
      const comment = await commentService.addComment(
        newCommentText,
        0, // Timeline position (would be actual position)
        'current-user',
        'You',
      );
      setComments([...comments, comment]);
      setNewCommentText('');
      onCommentAdded?.(comment);
    } catch (error) {
      console.error('[v0] Failed to add comment:', error);
    }
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    try {
      const reply = await commentService.replyToComment(
        commentId,
        replyText,
        'current-user',
        'You',
      );

      setComments(
        comments.map(c =>
          c.id === commentId
            ? { ...c, replies: [...c.replies, reply] }
            : c,
        ),
      );
      setReplyText('');
      setReplyingToId(null);
    } catch (error) {
      console.error('[v0] Failed to reply:', error);
    }
  };

  const handleResolveComment = async (commentId: string) => {
    await commentService.resolveComment(commentId);
    setComments(
      comments.map(c =>
        c.id === commentId ? { ...c, resolved: true } : c,
      ),
    );
  };

  const handleDeleteComment = async (commentId: string) => {
    if (confirm('Delete this comment?')) {
      await commentService.deleteComment(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    }
  };

  const displayedComments = showUnresolved
    ? comments.filter(c => !c.resolved)
    : comments;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="p-3 border-b border-border bg-muted/30">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <MessageSquare className="w-4 h-4" />
          Comments
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {displayedComments.length} comment{displayedComments.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Filter toggle */}
      <div className="px-3 pt-2 pb-2 border-b border-border/50 flex gap-2">
        <Button
          onClick={() => setShowUnresolved(!showUnresolved)}
          variant={showUnresolved ? 'default' : 'outline'}
          size="sm"
          className="h-7 text-xs"
        >
          {showUnresolved ? 'Unresolved' : 'All'}
        </Button>
      </div>

      {/* Comments list */}
      <div className="flex-1 overflow-y-auto space-y-2 p-2">
        {isLoading ? (
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">Loading comments...</p>
          </div>
        ) : displayedComments.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">
              {showUnresolved ? 'No unresolved comments' : 'No comments yet'}
            </p>
          </div>
        ) : (
          displayedComments.map(comment => (
            <div
              key={comment.id}
              className={`p-2 rounded-lg border ${
                comment.resolved
                  ? 'bg-muted/20 border-border/50 opacity-60'
                  : 'bg-muted/30 border-border/50'
              }`}
            >
              {/* Comment header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium">
                    {comment.authorName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    @ {formatTime(comment.timestamp)}
                  </p>
                </div>
                <div className="flex gap-1">
                  {!comment.resolved && (
                    <>
                      <Button
                        onClick={() => handleResolveComment(comment.id)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                      >
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteComment(comment.id)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0 text-destructive"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Comment content */}
              <p className="text-xs mt-1 text-foreground">{comment.content}</p>

              {/* Replies */}
              {comment.replies.length > 0 && (
                <div className="mt-2 space-y-1 border-l-2 border-border/50 pl-2 ml-1">
                  {comment.replies.map(reply => (
                    <div key={reply.id} className="text-xs">
                      <p className="font-medium">{reply.authorName}</p>
                      <p className="text-muted-foreground text-xs">
                        {reply.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply box */}
              {!comment.resolved && replyingToId === comment.id ? (
                <div className="mt-2 space-y-1">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Reply..."
                    className="w-full h-12 p-1 rounded border border-border bg-background text-xs resize-none"
                    autoFocus
                  />
                  <div className="flex gap-1">
                    <Button
                      onClick={() => handleAddReply(comment.id)}
                      disabled={!replyText.trim()}
                      size="sm"
                      className="h-6 text-xs flex-1"
                    >
                      <Send className="w-3 h-3 mr-1" />
                      Reply
                    </Button>
                    <Button
                      onClick={() => {
                        setReplyingToId(null);
                        setReplyText('');
                      }}
                      variant="outline"
                      size="sm"
                      className="h-6 text-xs"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                !comment.resolved && (
                  <Button
                    onClick={() => setReplyingToId(comment.id)}
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs mt-2"
                  >
                    Reply
                  </Button>
                )
              )}
            </div>
          ))
        )}
      </div>

      {/* New comment box */}
      <div className="border-t border-border bg-muted/30 p-3 space-y-2">
        <textarea
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          placeholder="Add a comment..."
          className="w-full h-12 p-2 rounded border border-border bg-background text-xs resize-none"
        />
        <Button
          onClick={handleAddComment}
          disabled={!newCommentText.trim()}
          className="w-full h-8 text-xs"
          size="sm"
        >
          <Send className="w-3 h-3 mr-1" />
          Comment
        </Button>
      </div>
    </div>
  );
};
