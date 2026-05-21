import { useState, useEffect, useMemo, useRef } from "react";
import { useApp } from "../context";
import PostCard from "../components/PostCard";
import { FiEdit, FiTrash2, FiFileText, FiPlus, FiSearch, FiFilter, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function MyPosts() {
  const { getUserPosts, currentUser, categories } = useApp();
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("Tất cả");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollRef = useRef(null);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
    }
  };

  useEffect(() => {
    if (!currentUser?._id && !currentUser?.id) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const posts = await getUserPosts(currentUser._id || currentUser.id);
        setUserPosts(posts || []);
        setTimeout(checkScroll, 100);
      } catch (err) {
        console.error("Lỗi khi tải bài viết của tôi:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [getUserPosts, currentUser]);

  const filteredPosts = useMemo(() => {
    return userPosts.filter(post => {
      const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === "Tất cả" || 
        (post.category === filterCategory);
      return matchesSearch && matchesCategory;
    });
  }, [userPosts, searchTerm, filterCategory]);

  useEffect(() => {
    setTimeout(checkScroll, 100);
  }, [filteredPosts]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      // Cuộn một khoảng đúng bằng chiều rộng hiển thị
      const scrollAmount = (scrollRef.current.clientWidth - 4); 
      scrollRef.current.scrollBy({ left: scrollAmount * direction, behavior: "smooth" });
      setTimeout(checkScroll, 500); 
    }
  };

  return (
    <div className="full-page-container">
      <div className="full-page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "24px" }}>
          <div>
            <h1 className="my-posts-title" style={{ fontWeight: "900", color: "#0f172a", margin: "0 0 12px 0" }}>Bài viết của tôi</h1>
            <p className="my-posts-subtitle" style={{ color: "#64748b", fontWeight: "500" }}>Khám phá và quản lý tất cả nội dung bạn đã chia sẻ với cộng đồng</p>
          </div>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            {filteredPosts.length > 0 && (
              <div style={{ display: "flex", gap: "8px" }}>
                <button 
                  onClick={() => scroll(-1)}
                  disabled={!canScrollLeft}
                  style={{ 
                    padding: "12px", 
                    borderRadius: "50%", 
                    border: "1px solid #e2e8f0", 
                    background: "white", 
                    cursor: canScrollLeft ? "pointer" : "default",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: canScrollLeft ? "#0f172a" : "#cbd5e1",
                    opacity: canScrollLeft ? 1 : 0.5,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    transition: "all 0.3s ease"
                  }}
                >
                  <FiChevronLeft size={24} />
                </button>
                <button 
                  onClick={() => scroll(1)}
                  disabled={!canScrollRight}
                  style={{ 
                    padding: "12px", 
                    borderRadius: "50%", 
                    border: "1px solid #e2e8f0", 
                    background: "white", 
                    cursor: canScrollRight ? "pointer" : "default",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: canScrollRight ? "#0f172a" : "#cbd5e1",
                    opacity: canScrollRight ? 1 : 0.5,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    transition: "all 0.3s ease"
                  }}
                >
                  <FiChevronRight size={24} />
                </button>
              </div>
            )}
            <Link to="/dang-bai" className="btn btn-primary" style={{ boxShadow: "0 10px 25px rgba(16, 185, 129, 0.4)", height: "fit-content" }}>
              <FiPlus size={20} /> Đăng bài mới
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div style={{ 
          marginTop: "32px", 
          display: "flex", 
          gap: "16px", 
          alignItems: "center",
          flexWrap: "wrap"
        }}>
          <div style={{ position: "relative", flex: "1", minWidth: "280px", maxWidth: "400px" }}>
            <FiSearch style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
            <input 
              type="text" 
              placeholder="Tìm kiếm tiêu đề bài viết..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ 
                width: "100%", 
                padding: "12px 12px 12px 40px", 
                borderRadius: "12px", 
                border: "1px solid #e2e8f0",
                background: "#f8fafc",
                fontSize: "15px"
              }}
            />
          </div>
          <div style={{ position: "relative", minWidth: "200px" }}>
            <FiFilter style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
            <select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{ 
                width: "100%", 
                padding: "12px 12px 12px 40px", 
                borderRadius: "12px", 
                border: "1px solid #e2e8f0",
                background: "#f8fafc",
                fontSize: "15px",
                appearance: "none"
              }}
            >
              <option value="Tất cả">Tất cả chuyên mục</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading" style={{ justifyContent: "flex-start", paddingLeft: "40px", color: "#64748b" }}>Đang tải dữ liệu...</div>
      ) : filteredPosts.length > 0 ? (
        <div 
          ref={scrollRef}
          className="full-page-scroll-outer horizontal-scroll-container" 
        >
          {filteredPosts.map((post) => (
            <div key={post._id || post.id} className="full-page-scroll-item">
              <PostCard post={post} />
            </div>
          ))}
        </div>
      ) : (
        <div className="full-page-empty">
          <div className="empty-state" style={{ textAlign: "center", padding: "80px 20px", background: "#f8fafc", borderRadius: "24px", border: "2px dashed #e2e8f0" }}>
            <FiFileText size={56} style={{ color: "#94a3b8", marginBottom: "20px" }} />
            <h3 style={{ color: "#475569", fontSize: "20px", fontWeight: "700", marginBottom: "12px" }}>
              {searchTerm || filterCategory !== "Tất cả" ? "Không tìm thấy bài viết" : "Bạn chưa có bài viết nào"}
            </h3>
            <p style={{ color: "#64748b", marginBottom: "28px", fontSize: "16px" }}>
              {searchTerm || filterCategory !== "Tất cả" 
                ? "Thử thay đổi từ khóa hoặc bộ lọc để tìm thấy bài viết bạn đang tìm."
                : "Hãy bắt đầu chia sẻ kiến thức của bạn với cộng đồng ngay hôm nay!"}
            </p>
            {!searchTerm && filterCategory === "Tất cả" ? (
              <Link to="/dang-bai" className="btn btn-primary">Viết bài đầu tiên</Link>
            ) : (
              <button onClick={() => { setSearchTerm(""); setFilterCategory("Tất cả"); }} className="btn btn-secondary">Xóa bộ lọc</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
