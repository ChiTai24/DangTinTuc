import { useMemo, useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiClock, FiShare2, FiEdit, FiTrash2, FiUser } from "react-icons/fi";
import { useApp } from "../context";
import { shareLink } from "../utils/share";
import { useToast } from "../context/ToastContext";
import PostCard from "../components/PostCard";
import * as api from "../utils/api";
import Swal from 'sweetalert2';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { posts, addComment, updateComment, deleteComment, currentUser, deletePost } = useApp();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const { notify } = useToast();

  const loadFullPost = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getPostById(id);
      if (res.data && res.data.success) {
        const rawPost = res.data.data || res.data;
        const normalized = {
          ...rawPost,
          category: typeof rawPost.category === 'object' ? rawPost.category?.name : rawPost.category,
          tags: Array.isArray(rawPost.tags) ? rawPost.tags.map((t) => typeof t === 'object' ? t.name : t) : []
        };
        setPost(normalized);
      } else {
        setPost(res.data);
      }
    } catch (err) {
      console.error("Lỗi lấy chi tiết bài viết:", err);
      // Fallback nếu lỗi (có thể bài vừa bị xóa)
      const localPost = posts.find((p) => String(p._id || p.id) === String(id));
      if (localPost) setPost(localPost);
    } finally {
      setLoading(false);
    }
  }, [id, posts]);

  useEffect(() => {
    loadFullPost();
  }, [loadFullPost]);

  // Lấy các bài viết liên quan (cùng category, loại trừ bài hiện tại)
  const relatedPosts = useMemo(() => {
    if (!post) return [];
    return posts
      .filter((p) => (p._id || p.id) !== (post._id || post.id) && p.category === post.category)
      .slice(0, 3);
  }, [posts, post]);

  if (loading) return <div className="loading-state">Đang tải nội dung...</div>;
  if (!post) return <div className="empty">Bài viết không tồn tại</div>;

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const ok = await addComment(post._id || post.id, text.trim());
    if (ok) {
      setText("");
      loadFullPost(); // Tải lại để thấy bình luận mới
    }
  };

  const handleDeleteComment = (commentId) => {
    Swal.fire({
      title: 'Xác nhận xóa?',
      text: "Bạn có chắc chắn muốn xóa bình luận này không?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deleteComment(commentId);
        if (ok) {
          notify("Đã xóa bình luận thành công");
          loadFullPost();
        }
      }
    });
  };

  const handleStartEdit = (comment) => {
    setEditingCommentId(comment._id || comment.id);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditContent("");
  };

  const handleUpdateComment = async (commentId) => {
    if (!editContent.trim()) return;
    const ok = await updateComment(commentId, editContent.trim());
    if (ok) {
      notify("Cập nhật bình luận thành công");
      setEditingCommentId(null);
      loadFullPost();
    }
  };

  const handleDeletePost = () => {
    Swal.fire({
      title: 'Xác nhận xóa?',
      text: "Bạn có chắc chắn muốn xóa bài viết này không? Hành động này không thể hoàn tác.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy',
      background: '#ffffff',
      borderRadius: '24px'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const ok = await deletePost(post._id || post.id);
        if (ok) {
          notify("Đã xóa bài viết thành công!");
          navigate("/");
        }
      }
    });
  };

  return (
    <div className="post-detail-container">
      {/* Main Content - Left Column */}
      <div className="post-detail-main">
        <article className="post-detail">
          {/* Category Badge */}
          <div className="post-category-badge">
            {post.category || "Tin tức"}
          </div>

          {/* Title */}
          <h1 className="post-detail-title">{post.title}</h1>

          {/* Meta Information */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8 py-4 border-b border-outline-variant/10">
            <div className="flex items-center gap-4 flex-nowrap whitespace-nowrap">
              <span className="text-on-surface-variant font-medium text-sm flex items-center gap-2">
                <FiClock className="text-primary" />
                Đăng lúc {new Date(post.createdAt).toLocaleString("vi-VN")}
              </span>
              <button
                onClick={async () => {
                  const r = await shareLink(window.location.href, post.title);
                  if (r.ok)
                    notify(
                      r.method === "webshare"
                        ? "Đã mở chia sẻ hệ thống"
                        : "Đã copy link"
                    );
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#10b981] hover:bg-[#059669] text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-95 border-none cursor-pointer"
              >
                <FiShare2 /> <span>Chia sẻ</span>
              </button>
            </div>

            {/* Author Management Actions in Detail */}
            {currentUser && currentUser._id === post.user?._id && (
              <div className="owner-actions-bar">
                <button 
                  onClick={() => navigate(`/chinh-sua/${post._id || post.id}`)}
                  className="btn-tw-edit"
                >
                  <FiEdit /> Sửa bài viết
                </button>
                <button 
                  onClick={handleDeletePost}
                  className="btn-tw-delete"
                >
                  <FiTrash2 /> Xoá bài viết
                </button>
              </div>
            )}

          </div>


          {/* Thumbnail Image */}
          {post.image && (
            <img
              className="detail-thumb"
              src={post.image}
              alt={post.title}
            />
          )}

          {/* Content */}
          <div
            className="post-content"
            style={{ marginBottom: "24px" }}
            dangerouslySetInnerHTML={{
              __html: post.content?.replace(/\n/g, "<br/>"),
            }}
          />

          {/* Full Hashtags List in Detail */}
          {post.tags && post.tags.length > 0 && (
            <div className="post-detail-tags" style={{ display: "flex", flexWrap: "wrap", gap: "10px", padding: "20px 0", borderTop: "1px solid var(--border)", marginBottom: "24px" }}>
              {post.tags.map((tag, index) => (
                <span key={index} className="tag" style={{ background: "#f1f5f9", color: "#475569", padding: "6px 12px", borderRadius: "20px", fontSize: "14px", fontWeight: "500", border: "1px solid #e2e8f0" }}>
                  #{typeof tag === "object" ? tag.name : tag}
                </span>
              ))}
            </div>
          )}


          {/* Comments Section */}
          <section className="comments">
            <h2 className="comments-title">Bình luận của bạn</h2>
            <form onSubmit={handleAddComment} className="comment-form">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Viết bình luận..."
                rows={4}
                className="comment-textarea"
                style={{ resize: "none" }}
              />
              <button type="submit" className="comment-submit-btn">
                Bình Luận
              </button>
            </form>

            <div className="comment-list">
              {(post.comments || [])
                .slice()
                .reverse()
                .map((c) => (
                  <div className="comment" key={c._id || c.id} style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
                    {c.user?.avatar ? (
                      <img 
                        src={c.user.avatar} 
                        alt={c.user.username} 
                        style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                      />
                    ) : (
                      <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <FiUser size={18} className="text-slate-400" />
                      </div>
                    )}
                    <div className="bubble" style={{ flex: 1 }}>
                      <div className="meta" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <span className="name">
                            {c.user?.username || "Ẩn danh"}
                          </span>
                          <span className="date">
                            {new Date(c.createdAt).toLocaleDateString("vi-VN", { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        {/* Comment Actions (Edit/Delete) */}
                        {currentUser && (currentUser._id === c.user?._id || currentUser.role === 'admin') && (
                          <div className="comment-actions" style={{ display: "flex", gap: "8px" }}>
                             <button 
                              onClick={() => handleStartEdit(c)}
                              style={{ border: "none", background: "none", cursor: "pointer", color: "#64748b", padding: "4px" }}
                              title="Sửa"
                             >
                              <FiEdit size={14} />
                             </button>
                             <button 
                              onClick={() => handleDeleteComment(c._id || c.id)}
                              style={{ border: "none", background: "none", cursor: "pointer", color: "#ef4444", padding: "4px" }}
                              title="Xóa"
                             >
                              <FiTrash2 size={14} />
                             </button>
                          </div>
                        )}
                      </div>

                      {editingCommentId === (c._id || c.id) ? (
                        <div className="edit-comment-form" style={{ marginTop: "8px" }}>
                          <textarea 
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="comment-textarea"
                            rows={2}
                            style={{ width: "100%", padding: "8px", borderRadius: "8px", background: "#f8fafc" }}
                          />
                          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                            <button 
                              onClick={() => handleUpdateComment(c._id || c.id)}
                              style={{ padding: "4px 12px", background: "#10b981", color: "white", borderRadius: "6px", fontSize: "12px", border: "none", cursor: "pointer" }}
                            >
                              Lưu
                            </button>
                            <button 
                              onClick={handleCancelEdit}
                              style={{ padding: "4px 12px", background: "#94a3b8", color: "white", borderRadius: "6px", fontSize: "12px", border: "none", cursor: "pointer" }}
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text">{c.content}</div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        </article>
      </div>

      {/* Sidebar removed as requested */}
    </div>
  );
}
