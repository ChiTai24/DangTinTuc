import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate, Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context";
import { getLocalStorageSize, cleanupLocalStorage } from "../utils/storage";
import {
  FiHeart,
  FiHome,
  FiPlusCircle,
  FiUser,
  FiSearch,
  FiCompass,
  FiLogOut,
  FiDatabase,
  FiEdit,
  FiShield,
  FiPlusSquare,
  FiFileText,
  FiMenu,
  FiX,
} from "react-icons/fi";


export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const {
    categories,
    searchKeyword,
    setSearchKeyword,
    selectedCategory,
    setSelectedCategory,
    currentUser,
    logout,
    isAuthenticated,
    isAuthChecked,
    login,
    register,
    fetchProfile,
  } = useApp();

  // Rào chắn bảo vệ: Nếu là Admin, không cho "lượn lờ" ở trang người dùng
  useEffect(() => {
    if (currentUser?.role === "admin" && !location.pathname.startsWith("/admin")) {
      navigate("/admin");
    }
  }, [currentUser, location.pathname, navigate]);

  function handleSubmit(e) {
    e.preventDefault();
    navigate("/");
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  // Hàm hiển thị thông tin localStorage
  function showStorageInfo() {
    const storageInfo = getLocalStorageSize();
    alert(
      `Thông tin localStorage:\nDung lượng: ${storageInfo.totalSizeMB}MB\nSố keys: ${storageInfo.keysCount}`,
    );
  }

  // Hàm cleanup localStorage
  function handleCleanup() {
    if (
      confirm(
        "Bạn có chắc muốn dọn dẹp localStorage? Điều này sẽ xóa một số dữ liệu cũ.",
      )
    ) {
      cleanupLocalStorage();
      alert("Đã dọn dẹp localStorage thành công!");
      window.location.reload(); // Reload để cập nhật UI
    }
  }

  // Chỉ redirect sau khi đã kiểm tra xong token và xác nhận không có quyền
  if (isAuthChecked && !isAuthenticated) return <Navigate to="/login" replace />;
  
  // Nếu chưa kiểm tra xong thì hiện trạng thái loading nhẹ
  if (!isAuthChecked) return <div className="auth-loading">Đang xác thực...</div>;

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-left">
          <Link to="/" className="brand">
            Tin Tức 24H
          </Link>
          
          {/* Desktop Navigation Links */}
          <div className="nav-links desktop-only">
            {currentUser?.role !== "admin" && (
              <>
                <Link to="/" className={`nav-item ${location.pathname === "/" ? "active" : ""}`}>
                  <FiHome /> <span>Trang chủ</span>
                </Link>
                <Link to="/dang-bai" className={`nav-item ${location.pathname === "/dang-bai" ? "active" : ""}`}>
                  <FiPlusSquare /> <span>Đăng bài</span>
                </Link>
                <Link to="/yeu-thich" className={`nav-item ${location.pathname === "/yeu-thich" ? "active" : ""}`}>
                  <FiHeart /> <span>Yêu thích</span>
                </Link>
                {currentUser && (
                  <>
                    <Link to="/ho-so" className={`nav-item ${location.pathname === "/ho-so" ? "active" : ""}`}>
                      <FiUser /> <span>Hồ sơ</span>
                    </Link>
                    <Link to="/bai-viet-cua-toi" className={`nav-item ${location.pathname === "/bai-viet-cua-toi" ? "active" : ""}`}>
                      <FiFileText /> <span>Bài viết của tôi</span>
                    </Link>
                  </>
                )}
              </>
            )}

            {currentUser?.role === "admin" && (
              <Link to="/admin" className="nav-item active admin-portal-link">
                <FiShield /> <span>Bảng Quản trị</span>
              </Link>
            )}
          </div>
        </div>

        {/* Desktop Search & Actions */}
        <div className="navbar-right desktop-only" style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <form className="search" onSubmit={handleSubmit}>
            <div className="search-input">
              <FiSearch />
              <input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Tìm kiếm bài viết..."
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="Tất cả">Tất cả chuyên mục</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </form>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "var(--muted)",
            }}
          >
            <span>Xin chào, {currentUser.username}</span>
            <button
              onClick={handleLogout}
              style={{
                background: "none",
                border: "none",
                color: "var(--muted)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
              title="Đăng xuất"
            >
              <FiLogOut />
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Button */}
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          className="mobile-menu-btn"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </header>

      {/* Mobile Menu Drawer Overlay */}
      {menuOpen && (
        <div 
          className="mobile-drawer-overlay"
          onClick={() => setMenuOpen(false)}
        ></div>
      )}

      {/* Mobile Menu Drawer Panel */}
      <aside className={`mobile-drawer ${menuOpen ? "open" : ""}`}>
        <div className="mobile-drawer-header">
          <span className="brand">Tin Tức 24H</span>
          <button onClick={() => setMenuOpen(false)} className="mobile-drawer-close">
            <FiX size={24} />
          </button>
        </div>

        <div className="mobile-drawer-body">
          {/* Search Form inside drawer */}
          <form className="search-mobile" onSubmit={(e) => { handleSubmit(e); setMenuOpen(false); }}>
            <div className="search-input-mobile">
              <FiSearch />
              <input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Tìm kiếm bài viết..."
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setMenuOpen(false); }}
              className="select-mobile"
            >
              <option value="Tất cả">Tất cả chuyên mục</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </form>

          {/* Navigation Links inside drawer */}
          <div className="nav-links-mobile">
            {currentUser?.role !== "admin" && (
              <>
                <Link to="/" onClick={() => setMenuOpen(false)} className={`nav-item-mobile ${location.pathname === "/" ? "active" : ""}`}>
                  <FiHome /> <span>Trang chủ</span>
                </Link>
                <Link to="/dang-bai" onClick={() => setMenuOpen(false)} className={`nav-item-mobile ${location.pathname === "/dang-bai" ? "active" : ""}`}>
                  <FiPlusSquare /> <span>Đăng bài</span>
                </Link>
                <Link to="/yeu-thich" onClick={() => setMenuOpen(false)} className={`nav-item-mobile ${location.pathname === "/yeu-thich" ? "active" : ""}`}>
                  <FiHeart /> <span>Yêu thích</span>
                </Link>
                {currentUser && (
                  <>
                    <Link to="/ho-so" onClick={() => setMenuOpen(false)} className={`nav-item-mobile ${location.pathname === "/ho-so" ? "active" : ""}`}>
                      <FiUser /> <span>Hồ sơ</span>
                    </Link>
                    <Link to="/bai-viet-cua-toi" onClick={() => setMenuOpen(false)} className={`nav-item-mobile ${location.pathname === "/bai-viet-cua-toi" ? "active" : ""}`}>
                      <FiFileText /> <span>Bài viết của tôi</span>
                    </Link>
                  </>
                )}
              </>
            )}

            {currentUser?.role === "admin" && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="nav-item-mobile active admin-portal-link">
                <FiShield /> <span>Bảng Quản trị</span>
              </Link>
            )}
          </div>
        </div>

        {/* User Greeting & Logout inside drawer */}
        <div className="mobile-drawer-footer">
          <div className="user-greeting-mobile">
            <span>Xin chào, <strong>{currentUser.username}</strong></span>
          </div>
          <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="logout-btn-mobile">
            <FiLogOut /> <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
      <footer className="footer">
        © {new Date().getFullYear()} Tin Tức 24H
      </footer>
    </div>
  );
}
