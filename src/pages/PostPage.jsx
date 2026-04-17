import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { postAPI, commentAPI } from '../api'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/post/PostCard'
import CommentThread from '../components/comment/CommentThread'
import toast from 'react-hot-toast'
import { RiArrowLeftLine, RiSendPlane2Line } from 'react-icons/ri'

export default function PostPage() {
  const { id }    = useParams()
  const { user }  = useAuth()
  const navigate  = useNavigate()

  const [post, setPost]         = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading]   = useState(true)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadPost = useCallback(async () => {
    try {
      const [postRes, commentRes] = await Promise.all([
        postAPI.getById(id),
        commentAPI.getByPost(id),
      ])
      setPost(postRes.data)
      setComments(Array.isArray(commentRes.data) ? commentRes.data : [])
    } catch { toast.error('Post not found'); navigate('/') }
    finally { setLoading(false) }
  }, [id])

  useEffect(() => { loadPost() }, [loadPost])

  const handleComment = async () => {
    if (!newComment.trim()) return
    if (!user) { toast.error('Login to comment'); navigate('/login'); return }
    setSubmitting(true)
    try {
      await commentAPI.add({ postId: Number(id), content: newComment })
      setNewComment('')
      await loadPost()
      toast.success('Comment posted')
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to post comment')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (postId) => {
    if (!confirm('Delete this post?')) return
    try {
      await postAPI.delete(postId)
      toast.success('Post deleted')
      navigate('/')
    } catch { toast.error('Delete failed') }
  }

  if (loading) return (
    <div className="space-y-3">
      <div className="cs-card p-3 animate-pulse">
        <div className="flex gap-3">
          <div className="w-8 shrink-0 space-y-2">
            <div className="w-5 h-5 bg-bg-elevated rounded mx-auto" />
            <div className="w-6 h-3 bg-bg-elevated rounded mx-auto" />
            <div className="w-5 h-5 bg-bg-elevated rounded mx-auto" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-bg-elevated rounded w-1/3" />
            <div className="h-4 bg-bg-elevated rounded" />
            <div className="h-4 bg-bg-elevated rounded w-2/3" />
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Back */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs font-mono text-text-muted hover:text-text-secondary transition-colors">
        <RiArrowLeftLine className="w-4 h-4" /> Back
      </button>

      {/* Post */}
      {post && <PostCard post={post} onDelete={handleDelete} />}

      {/* Comment composer */}
      <div className="cs-card p-4">
        {user ? (
          <div className="space-y-2">
            <div className="text-xs font-mono text-text-muted mb-2">
              Commenting as{' '}
              <Link to={`/profile/${user.userId}`} className="text-brand hover:underline">
                u/{user.username}
              </Link>
            </div>
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="What are your thoughts?"
              className="cs-input resize-none h-24 text-sm"
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleComment() }}
            />
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-text-muted">Ctrl+Enter to submit</span>
              <button onClick={handleComment} disabled={submitting || !newComment.trim()}
                className="cs-btn-primary flex items-center gap-1.5 text-xs py-1.5">
                <RiSendPlane2Line className="w-3.5 h-3.5" />
                {submitting ? 'Posting...' : 'Comment'}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-2">
            <p className="text-sm font-mono text-text-muted mb-3">
              Log in to leave a comment
            </p>
            <div className="flex gap-2 justify-center">
              <Link to="/login"    className="cs-btn-outline text-xs py-1.5 px-4">Log In</Link>
              <Link to="/register" className="cs-btn-primary text-xs py-1.5 px-4">Sign Up</Link>
            </div>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="cs-card p-4">
        <div className="text-xs font-mono text-text-muted mb-4 flex items-center gap-2">
          <span className="text-text-secondary font-600">{comments.length}</span> Comments
        </div>

        {comments.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm font-mono text-text-muted">No comments yet. Be the first!</p>
          </div>
        ) : (
          <div className="divide-y divide-bg-border/50">
            {comments.map(comment => (
              <CommentThread
                key={comment.commentId}
                comment={comment}
                postId={Number(id)}
                onRefresh={loadPost}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}