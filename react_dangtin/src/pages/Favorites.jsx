import { useState, useMemo, useRef, useEffect } from "react";
import { useApp } from "../context";
import PostCard from "../components/PostCard";
import { FiFileText, FiSearch, FiFilter, FiChevronLeft, FiChevronRight, FiExternalLink } from "react-icons/fi";

export default function Favorites() {
  const { posts, favorites, favoriteExternalItems, categories } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("Tất cả");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollRef = useRef(null);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  // Tổng hợp tất cả bài viết yêu thích (Cả trong và ngoài)
  const { favoritePosts } = useApp();
  const allFavorites = useMemo(() => {
    const internal = favoritePosts.map(p => ({ ...p, isInternal: true }));
    
    const external = Object.entries(favoriteExternalItems).map(([url, data]) => ({
      ...data,
      url,
      isInternal: false,
      categoryName: data.category 
    }));

    return [...internal, ...external];
  }, [favoritePosts, favoriteExternalItems]);

  // Lọc theo tìm kiếm và chuyên mục
  const filteredFavorites = useMemo(() => {
    return allFavorites.filter(item => {
      const title = item.title || "";
      const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase());
      
      let itemCategory = "";
      if (item.isInternal) {
        itemCategory = item.category;
      } else {
        itemCategory = item.category;
      }

      const matchesCategory = filterCategory === "Tất cả" || itemCategory === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [allFavorites, searchTerm, filterCategory]);

  useEffect(() => {
    const timer = setTimeout(checkScroll, 500);
    return () => clearTimeout(timer);
  }, [filteredFavorites]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      // Cuộn đúng 1 trang (4 thẻ)
      const scrollAmount = (scrollRef.current.clientWidth - 4); 
      scrollRef.current.scrollBy({ left: scrollAmount * direction, behavior: "smooth" });
      setTimeout(checkScroll, 600);
    }
  };

  return (
    <div className="full-page-container">
      {/* Header & Controls - Same as MyPosts */}
      <div className="full-page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "24px" }}>
          <div>
            <h1 className="favorites-title" style={{ fontWeight: "900", color: "#0f172a", margin: "0 0 12px 0" }}>Bài viết yêu thích</h1>
            <p className="favorites-subtitle" style={{ color: "#64748b", fontWeight: "500" }}>Nơi lưu giữ những nội dung và kiến thức quý giá của bạn</p>
          </div>
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            {filteredFavorites.length > 0 && (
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
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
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
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
                  }}
                >
                  <FiChevronRight size={24} />
                </button>
              </div>
            )}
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
              placeholder="Tìm trong danh sách yêu thích..." 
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

      {filteredFavorites.length > 0 ? (
        <div 
          ref={scrollRef}
          onScroll={checkScroll}
          className="full-page-scroll-outer horizontal-scroll-container" 
        >
          {filteredFavorites.map((item) => (
            <div key={item._id || item.id} className="full-page-scroll-item">
              {item.isInternal ? (
                <PostCard post={item} />
              ) : (
                <article className="post-card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                  {item.thumbnailUrl && (
                    <a href={item.url} className="thumb" target="_blank" rel="noreferrer">
                      <img src={item.thumbnailUrl} alt={item.title} style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "12px" }} />
                    </a>
                  )}
                  <div className="post-content" style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column" }}>
                    <div className="post-meta" style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                      <span className="category" style={{ background: "#f1f5f9", color: "#475569", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" }}>
                        {item.category}
                      </span>
                      <a href={item.url} target="_blank" rel="noreferrer" title="Mở nguồn" style={{ color: "#10b981" }}>
                        <FiExternalLink size={18} />
                      </a>
                    </div>
                    <h3 className="post-title" style={{ fontSize: "18px", fontWeight: "700", marginBottom: "10px", lineHeight: "1.4" }}>
                      <a href={item.url} target="_blank" rel="noreferrer" style={{ color: "#0f172a" }}>{item.title}</a>
                    </h3>
                    <p className="excerpt" style={{ color: "#64748b", fontSize: "14px", lineHeight: "1.5", marginBottom: "16px", flex: 1 }}>{item.excerpt}</p>
                    <div className="author-row" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="author-meta">
                        <span className="name" style={{ fontWeight: "600", fontSize: "13px", color: "#475569" }}>{item.source}</span>
                        <div style={{ fontSize: "12px", color: "#94a3b8" }}>{new Date(item.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>
                </article>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="full-page-empty">
          <div className="empty-state" style={{ textAlign: "center", padding: "80px 20px", background: "#f8fafc", borderRadius: "24px", border: "2px dashed #e2e8f0" }}>
            <FiFileText size={56} style={{ color: "#94a3b8", marginBottom: "20px" }} />
            <h3 style={{ color: "#475569", fontSize: "20px", fontWeight: "700", marginBottom: "12px" }}>
              {searchTerm || filterCategory !== "Tất cả" ? "Không tìm thấy kết quả" : "Danh sách yêu thích trống"}
            </h3>
            <p style={{ color: "#64748b", marginBottom: "28px", fontSize: "16px" }}>
              {searchTerm || filterCategory !== "Tất cả" 
                ? "Thử thay đổi từ khóa hoặc bộ lọc của bạn."
                : "Hãy lưu lại những bài viết hay để xem lại sau nhé!"}
            </p>
            {(searchTerm || filterCategory !== "Tất cả") && (
              <button onClick={() => { setSearchTerm(""); setFilterCategory("Tất cả"); }} className="btn btn-secondary">Xóa bộ lọc</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
