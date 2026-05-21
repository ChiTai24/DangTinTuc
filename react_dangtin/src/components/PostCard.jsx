import { Link } from "react-router-dom";
import { FiClock, FiHeart, FiMessageCircle, FiUser, FiEdit, FiTrash2 } from "react-icons/fi";
import { useApp } from "../context";

// Helper function để cắt ngắn text
function truncateText(text, maxLength) {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).replace(/\s+\S*$/, "") + "...";
}

export default function PostCard({ post, compact = false }) {
  const { favorites, toggleFavorite, currentUser, deletePost } = useApp();
  const isFavorited = favorites.has(post._id || post.id);


  // Xử lý content - cắt ngắn cho hiển thị
  const displayContent = truncateText(
    post.content || post.excerpt,
    compact ? 60 : 100,
  );

  return (
    <div className={`${compact ? "bg-white rounded-xl shadow-sm overflow-hidden mb-6" : "post-card bg-white rounded-2xl shadow-sm border border-outline-variant/10"}`}>
      {/* Main Content Area - Wrapped in Link */}
      <Link
        to={`/bai-viet/${post._id || post.id}`}
        className="flex flex-col h-full group"
        style={{ textDecoration: "none", color: "inherit" }}
      >

        {post.image && (
          <div className={`${compact ? "w-full h-32" : "w-full h-52"} overflow-hidden shrink-0 mb-3 relative`}>
            <img 
              src={post.image} 
              alt={post.title} 
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => { e.target.src = "https://via.placeholder.com/400x250?text=Khong+co+Anh"; }}
            />
            {post.isApproved === false && (
              <div className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-black px-2 py-1 rounded-md shadow-lg flex items-center gap-1 z-20">
                <FiClock size={10} /> ĐANG CHỜ DUYỆT
              </div>
            )}
          </div>
        )}
        <div className={`flex flex-col flex-1 min-w-0 ${compact ? "px-4 pb-4" : "px-6 pb-6"}`}>
          {!compact && (
            <div className="post-category text-xs font-bold text-primary uppercase mb-2">
              {typeof post.category === 'object' ? post.category?.name : (post.category || "Tin tức")}
            </div>
          )}
          <h3 className={`font-bold text-on-surface line-clamp-2 ${compact ? "text-sm mb-1" : "text-lg mb-2"}`}>{post.title}</h3>
          {!compact && <p className="post-description text-sm text-on-surface-variant line-clamp-2">{displayContent}</p>}

          {!compact && post.tags && post.tags.length > 0 && (
            <div className="post-tags">
              {post.tags.slice(0, 2).map((tag, index) => (
                <span key={index} className="tag">
                  #{typeof tag === 'object' ? tag.name : tag}
                </span>
              ))}
              {post.tags.length > 2 && (
                <span className="tag tags-overflow">
                  +{post.tags.length - 2}
                </span>
              )}
            </div>
          )}


          {!compact && (
            <div className="post-meta" style={{ marginBottom: "12px" }}>
              <div className="post-time">
                <FiClock size={14} />
                <span>
                  {post.createdAt
                    ? new Date(post.createdAt).toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                      })
                    : "N/A"}
                </span>
              </div>

              <div className="post-footer">
                <div className="author-info">
                  {post.user?.avatar ? (
                    <img
                      src={post.user.avatar}
                      alt={post.user.username}
                      className="author-avatar"
                    />
                  ) : (
                    <div className="author-avatar placeholder">
                      <FiUser size={12} />
                    </div>
                  )}
                  <span className="author-name">
                    {post.user?.username || "Ẩn danh"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Link>

      {/* Interactive Actions - Chỉ hiện khi KHÔNG phải compact */}
      {!compact && (
        <div className="post-card-actions" style={{ padding: "0 24px 24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div className="comments-count" style={{ display: "flex", alignItems: "center", gap: "4px", color: "var(--muted)", fontSize: "14px" }}>
                <FiMessageCircle size={14} />
                <span>{post.comments?.length || 0}</span>
              </div>
            </div>

            <button
              className={`favorite-btn ${isFavorited ? "active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                toggleFavorite(post._id || post.id);
              }}
              style={{ background: "none", border: "none", cursor: "pointer", color: isFavorited ? "#ef4444" : "var(--muted)" }}
            >
              <FiHeart
                size={18}
                fill={isFavorited ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>
      )}


    </div>
  );
}
