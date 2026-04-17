import api from './client'

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)           => api.post('/auth/register', data),
  login:    (data)           => api.post('/auth/login', data),
  logout:   ()               => api.post('/auth/logout'),
  getProfile: ()             => api.get('/auth/profile'),
  getProfileById: (id)       => api.get(`/auth/profile/${id}`),
  updateProfile: (data)      => api.put('/auth/profile', data),
  changePassword: (data)     => api.put('/auth/password', data),
  deactivateAccount: ()      => api.delete('/auth/deactivate'),
  searchUsers: (query)       => api.get(`/auth/search?query=${query}`),
}

// ── POSTS ─────────────────────────────────────────────────────────────────────
export const postAPI = {
  create:       (data)       => api.post('/posts', data),
  createWithMedia: (form)    => api.post('/posts/with-media', form, {
                                  headers: { 'Content-Type': 'multipart/form-data' } }),
  getById:      (id)         => api.get(`/posts/${id}`),
  getByUser:    (id)         => api.get(`/posts/user/${id}`),
  getFeed:      ()           => api.get('/posts/feed'),
  getPublic:    ()           => api.get('/posts/public'),
  search:       (kw)         => api.get(`/posts/search?keyword=${kw}`),
  update:       (id, data)   => api.put(`/posts/${id}`, data),
  delete:       (id)         => api.delete(`/posts/${id}`),
  changeVisibility: (id, v)  => api.put(`/posts/${id}/visibility`, { visibility: v }),
  getCount:     (userId)     => api.get(`/posts/count/${userId}`),
}

// ── COMMENTS ──────────────────────────────────────────────────────────────────
export const commentAPI = {
  add:          (data)       => api.post('/comments', data),
  getByPost:    (postId)     => api.get(`/comments/post/${postId}/threaded`),
  getTopLevel:  (postId)     => api.get(`/comments/post/${postId}/top-level`),
  getReplies:   (commentId)  => api.get(`/comments/${commentId}/replies`),
  update:       (id, content) => api.put(`/comments/${id}`, { content }),
  delete:       (id)         => api.delete(`/comments/${id}`),
  getCount:     (postId)     => api.get(`/comments/count/${postId}`),
}

// ── LIKES ─────────────────────────────────────────────────────────────────────
export const likeAPI = {
  like:         (targetId, targetType, reactionType = 'LIKE') =>
                  api.post('/likes', { targetId, targetType, reactionType }),
  unlike:       (targetId, targetType) =>
                  api.delete(`/likes?targetId=${targetId}&targetType=${targetType}`),
  hasLiked:     (userId, targetId, targetType) =>
                  api.get(`/likes/has-liked?userId=${userId}&targetId=${targetId}&targetType=${targetType}`),
  getSummary:   (targetId, targetType) =>
                  api.get(`/likes/summary?targetId=${targetId}&targetType=${targetType}`),
  changeReaction: (targetId, targetType, reactionType) =>
                  api.put('/likes/reaction', { targetId, targetType, reactionType }),
}

// ── FOLLOWS ───────────────────────────────────────────────────────────────────
export const followAPI = {
  follow:       (followeeId) => api.post(`/follows/${followeeId}`),
  unfollow:     (followeeId) => api.delete(`/follows/${followeeId}`),
  isFollowing:  (followerId, followeeId) =>
                  api.get(`/follows/is-following?followerId=${followerId}&followeeId=${followeeId}`),
  getFollowers: (userId)     => api.get(`/follows/${userId}/followers`),
  getFollowing: (userId)     => api.get(`/follows/${userId}/following`),
  getFollowerCount: (userId) => api.get(`/follows/${userId}/follower-count`),
  getFollowingCount:(userId) => api.get(`/follows/${userId}/following-count`),
  getSuggested: ()           => api.get('/follows/suggested'),
}

// ── NOTIFICATIONS ─────────────────────────────────────────────────────────────
export const notifAPI = {
  getAll:       (recipientId) => api.get(`/notifications/recipient/${recipientId}`),
  getUnread:    (recipientId) => api.get(`/notifications/unread-count/${recipientId}`),
  markRead:     (id)          => api.put(`/notifications/${id}/read`),
  markAllRead:  (recipientId) => api.put(`/notifications/recipient/${recipientId}/read-all`),
  delete:       (id)          => api.delete(`/notifications/${id}`),
}

// ── MEDIA / STORIES ───────────────────────────────────────────────────────────
export const mediaAPI = {
  upload:       (file)        => {
    const form = new FormData(); form.append('file', file)
    return api.post('/media/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getByPost:    (postId)      => api.get(`/media/post/${postId}`),
  delete:       (mediaId)     => api.delete(`/media/${mediaId}`),
  createStory:  (file, caption) => {
    const form = new FormData()
    form.append('file', file)
    if (caption) form.append('caption', caption)
    return api.post('/stories', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getStoriesFeed: ()          => api.get('/stories/feed'),
  getStoriesByUser: (userId)  => api.get(`/stories/user/${userId}`),
  viewStory:    (storyId)     => api.post(`/stories/${storyId}/view`),
  deleteStory:  (storyId)     => api.delete(`/stories/${storyId}`),
}

// ── SEARCH / HASHTAGS ─────────────────────────────────────────────────────────
export const searchAPI = {
  posts:        (keyword)     => api.get(`/search/posts?keyword=${keyword}`),
  users:        (query)       => api.get(`/search/users?query=${query}`),
  hashtags:     (query)       => api.get(`/search/hashtags?query=${query}`),
  trending:     (limit = 20)  => api.get(`/hashtags/trending?limit=${limit}`),
  postsByTag:   (tag)         => api.get(`/hashtags/${tag}/posts`),
  hashtagCount: (tag)         => api.get(`/hashtags/${tag}/count`),
}