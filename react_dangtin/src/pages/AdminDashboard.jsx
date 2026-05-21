import { useState, useEffect, useCallback } from "react";
import { useApp } from "../context";
import * as api from "../utils/api";
import { useToast } from "../context/ToastContext";
import Swal from "sweetalert2";
import { 
  FiCheck, FiX, FiClock, FiUser, FiFileText, FiRefreshCw, 
  FiExternalLink, FiLayout, FiSettings, FiPlus, 
  FiTrash2, FiHome, FiArrowLeft, FiMoreVertical, FiEye,
  FiShield, FiDatabase, FiLogOut, FiCalendar, FiTag, FiSearch,
  FiMenu
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const { adminApprovePost, adminRejectPost, currentUser, logout } = useApp();
  const { notify } = useToast();
  const navigate = useNavigate();
  
  const [pendingPosts, setPendingPosts] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [history, setHistory] = useState({ posts: [], users: [] });
  
  const [activeTab, setActiveTab] = useState("pending-posts");
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null); 
  const [newCategoryName, setNewCategoryName] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // States for search and filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const normalizePosts = (posts) => {
    if (!Array.isArray(posts)) return [];
    return posts.map(p => ({
      ...p,
      category: typeof p.category === 'object' ? p.category?.name : p.category,
      tags: Array.isArray(p.tags) ? p.tags.map(t => typeof t === 'object' ? t.name : t) : []
    }));
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === "pending-posts") {
        const [postsRes, catsRes] = await Promise.all([
          api.adminGetPendingPosts(),
          api.getCategories()
        ]);
        setPendingPosts(normalizePosts(postsRes.data.data || postsRes.data));
        setCategories(catsRes.data.data || catsRes.data || []);
      } else if (activeTab === "all-posts") {
        const [postsRes, catsRes] = await Promise.all([
          api.adminGetAllPosts(),
          api.getCategories()
        ]);
        setAllPosts(normalizePosts(postsRes.data.data || postsRes.data));
        setCategories(catsRes.data.data || catsRes.data || []);
      } else if (activeTab === "pending-users") {
        const res = await api.adminGetPendingUsers();
        setPendingUsers(res.data.data || res.data || []);
      } else if (activeTab === "categories") {
        const res = await api.getCategories();
        setCategories(res.data.data || res.data || []);
      } else if (activeTab === "history") {
        const res = await api.adminGetHistory();
        const historyData = res.data.data || res.data || { posts: [], users: [] };
        setHistory({
          posts: normalizePosts(historyData.posts),
          users: historyData.users || []
        });
      }
    } catch (err) {
      notify("Không thể tải dữ liệu quản trị", { type: "error" });
    } finally {
      setLoading(false);
    }
  }, [activeTab, notify]);

  useEffect(() => {
    if (currentUser?.role === "admin") {
      loadData();
    }
  }, [currentUser, activeTab, loadData]);

  // Reset filters when changing tabs
  useEffect(() => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
  }, [activeTab]);

  const filteredPendingPosts = pendingPosts.filter(post => {
    const matchesSearch = 
      post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.user?.username?.toLowerCase().includes(searchQuery.toLowerCase());
      
    let matchesCategory = true;
    if (categoryFilter !== "all") {
      matchesCategory = post.category === categoryFilter;
    }
    
    return matchesSearch && matchesCategory;
  });

  const filteredAllPosts = allPosts.filter(post => {
    const matchesSearch = 
      post.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.user?.username?.toLowerCase().includes(searchQuery.toLowerCase());
      
    let matchesStatus = true;
    if (statusFilter === "approved") {
      matchesStatus = post.isApproved === true;
    } else if (statusFilter === "rejected") {
      matchesStatus = post.isRejected === true;
    } else if (statusFilter === "pending") {
      matchesStatus = !post.isApproved && !post.isRejected;
    }
    
    let matchesCategory = true;
    if (categoryFilter !== "all") {
      matchesCategory = post.category === categoryFilter;
    }
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleApprovePost = async (id) => {
    const success = await adminApprovePost(id);
    if (success) {
      notify("Đã duyệt bài viết thành công");
      loadData();
      setSelectedPost(null);
    }
  };

  const handleRejectPost = async (id) => {
    const success = await adminRejectPost(id);
    if (success) {
      notify("Đã chuyển bài viết vào lịch sử từ chối");
      loadData();
      setSelectedPost(null);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await api.adminCreateCategory({ name: newCategoryName });
      notify("Đã thêm chuyên mục mới");
      setNewCategoryName("");
      loadData();
    } catch (err) {
      notify("Lỗi khi thêm chuyên mục", { type: "error" });
    }
  };

  const handleDeleteCategory = async (id) => {
    Swal.fire({
      title: 'Xác nhận xóa?',
      text: "Các bài viết thuộc chuyên mục này sẽ bị mất phân loại. Bạn có chắc chắn muốn xóa không?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy',
      background: '#ffffff',
      borderRadius: '24px'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.adminDeleteCategory(id);
          notify("Đã xóa chuyên mục thành công");
          loadData();
        } catch (err) {
          const errorMsg = err.response?.data?.error || "Lỗi khi xóa chuyên mục";
          Swal.fire({
            title: 'Không thể xóa!',
            text: errorMsg,
            icon: 'warning',
            confirmButtonColor: '#10b981',
            confirmButtonText: 'Đã hiểu',
            background: '#ffffff',
            borderRadius: '24px'
          });
        }
      }
    });
  };

  const handleApproveUser = async (id) => {
    try {
      await api.adminApproveUser(id);
      notify("Đã xác thực VIP thành công");
      loadData();
    } catch (err) {
      notify("Lỗi xác thực", { type: "error" });
    }
  };

  if (currentUser?.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center p-12 bg-white shadow-2xl rounded-3xl">
          <FiX size={64} className="mx-auto mb-6 text-rose-500" />
          <h2 className="text-3xl font-black text-slate-800 mb-2">Truy cập bị từ chối</h2>
          <p className="text-slate-500 mb-8">Bạn cần quyền Admin để vào khu vực kiểm duyệt này.</p>
          <button onClick={() => navigate("/")} className="px-8 py-3 bg-slate-800 text-white rounded-xl font-bold border-none cursor-pointer">Quay về Trang chủ</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 font-body text-slate-900 overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden" 
          onClick={() => setMobileSidebarOpen(false)}
        ></div>
      )}

      {/* Mobile Sidebar (Drawer) */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-[#0f172a] text-white flex flex-col z-50 transform transition-transform duration-300 md:hidden ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8 pb-4">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <FiShield className="text-white" size={24} />
              </div>
              <h1 className="text-xl font-black tracking-tighter uppercase italic">MOD Portal</h1>
            </div>
            <button 
              onClick={() => setMobileSidebarOpen(false)}
              className="p-2 text-slate-400 hover:text-white bg-transparent border-none cursor-pointer flex items-center justify-center"
            >
              <FiX size={20} />
            </button>
          </div>
          
          <nav className="space-y-1.5">
             <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 block px-4 leading-none">Kiểm duyệt</span>
             <SidebarLink 
                active={activeTab === "pending-posts"} 
                onClick={() => { setActiveTab("pending-posts"); setMobileSidebarOpen(false); }} 
                icon={<FiFileText />} 
                label="Bài viết chờ" 
                badge={pendingPosts.length}
             />
             <SidebarLink 
                active={activeTab === "pending-users"} 
                onClick={() => { setActiveTab("pending-users"); setMobileSidebarOpen(false); }} 
                icon={<FiUser />} 
                label="Đăng ký VIP" 
                badge={pendingUsers.length}
             />

             <div className="h-4"></div>
             <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 block px-4 leading-none">Quản trị nội dung</span>
             <SidebarLink 
                active={activeTab === "all-posts"} 
                onClick={() => { setActiveTab("all-posts"); setMobileSidebarOpen(false); }} 
                icon={<FiLayout />} 
                label="Kho bài viết" 
             />
             <SidebarLink 
                active={activeTab === "categories"} 
                onClick={() => { setActiveTab("categories"); setMobileSidebarOpen(false); }} 
                icon={<FiTag />} 
                label="Chuyên mục" 
             />
             <SidebarLink 
                active={activeTab === "history"} 
                onClick={() => { setActiveTab("history"); setMobileSidebarOpen(false); }} 
                icon={<FiClock />} 
                label="Lịch sử duyệt" 
             />
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-slate-800/50">
           <button 
            onClick={() => { logout(); navigate("/login"); }}
            className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all font-bold text-sm border-none cursor-pointer"
           >
              <FiLogOut /> Đăng xuất Admin
           </button>
        </div>
      </aside>

      {/* Sidebar - Fix Cố định Desktop */}
      <aside className="w-72 bg-[#0f172a] text-white flex-col shrink-0 overflow-y-auto hidden md:flex">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <FiShield className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic">MOD Portal</h1>
          </div>
          
          <nav className="space-y-1.5">
             <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 block px-4 leading-none">Kiểm duyệt</span>
             <SidebarLink 
                active={activeTab === "pending-posts"} 
                onClick={() => setActiveTab("pending-posts")} 
                icon={<FiFileText />} 
                label="Bài viết chờ" 
                badge={pendingPosts.length}
             />
             <SidebarLink 
                active={activeTab === "pending-users"} 
                onClick={() => setActiveTab("pending-users")} 
                icon={<FiUser />} 
                label="Đăng ký VIP" 
                badge={pendingUsers.length}
             />

             <div className="h-4"></div>
             <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 block px-4 leading-none">Quản trị nội dung</span>
             <SidebarLink 
                active={activeTab === "all-posts"} 
                onClick={() => setActiveTab("all-posts")} 
                icon={<FiLayout />} 
                label="Kho bài viết" 
             />
             <SidebarLink 
                active={activeTab === "categories"} 
                onClick={() => setActiveTab("categories")} 
                icon={<FiTag />} 
                label="Chuyên mục" 
             />
             <SidebarLink 
                active={activeTab === "history"} 
                onClick={() => setActiveTab("history")} 
                icon={<FiClock />} 
                label="Lịch sử duyệt" 
             />
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-slate-800/50">
           <button 
            onClick={() => { logout(); navigate("/login"); }}
            className="w-full flex items-center justify-center gap-2 py-3 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all font-bold text-sm border-none cursor-pointer"
           >
              <FiLogOut /> Đăng xuất Admin
           </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
             <button 
               onClick={() => setMobileSidebarOpen(true)}
               className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl md:hidden border-none bg-transparent cursor-pointer flex items-center justify-center"
             >
                <FiMenu size={24} />
             </button>
             <h2 className="text-lg md:text-xl font-bold text-slate-800">
               {activeTab === "pending-posts" ? "Phê duyệt Bài viết" : 
                activeTab === "pending-users" ? "Xác thực danh tính VIP" : 
                activeTab === "all-posts" ? "Quản lý nội dung hệ thống" : 
                activeTab === "categories" ? "Điều chỉnh Chuyên mục" : "Nhật ký Hoạt động"}
             </h2>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={loadData} className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border-none cursor-pointer">
                <FiRefreshCw className={loading ? "animate-spin" : ""} />
             </button>
             <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
             <div className="flex items-center gap-3">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-black text-slate-800 leading-none mb-1">{currentUser?.username}</p>
                  <p className="text-xs text-emerald-500 font-bold uppercase tracking-tighter">Super Admin</p>
                </div>
                <img src={currentUser?.avatar || "https://ui-avatars.com/api/?name=Admin"} className="w-10 h-10 rounded-xl object-cover shadow-md" alt="" />
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 content-fade-in bg-[#f8fafc]">
          {loading ? (
             <div className="space-y-6">
                {[1,2,3,4].map(i => <div key={i} className="h-16 bg-white animate-pulse rounded-2xl border border-slate-100"></div>)}
             </div>
          ) : (
            <div className="max-w-[1400px] mx-auto">
              {(activeTab === "all-posts" || activeTab === "pending-posts") && (
                <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
                  {/* Left: Search input */}
                  <div className="relative w-full md:w-96">
                    <FiSearch className="text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" size={18} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo tiêu đề hoặc người đăng..."
                      className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl pl-12 pr-4 py-3 outline-none font-bold text-sm text-slate-700 transition-all placeholder:text-slate-400"
                    />
                  </div>
                  
                  {/* Right: Filters */}
                  <div className="flex flex-col sm:flex-row w-full md:w-auto items-center gap-4">
                    {/* Category Filter */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                      <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Chuyên mục:</span>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-4 py-2.5 outline-none font-bold text-sm text-slate-700 transition-all cursor-pointer min-w-[150px]"
                      >
                        <option value="all">Tất cả</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat.name}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Status Filter (Only for All Posts tab) */}
                    {activeTab === "all-posts" && (
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                        <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Trạng thái:</span>
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-4 py-2.5 outline-none font-bold text-sm text-slate-700 transition-all cursor-pointer min-w-[150px]"
                        >
                          <option value="all">Tất cả trạng thái</option>
                          <option value="approved">Hoạt động</option>
                          <option value="pending">Chờ xử lý</option>
                          <option value="rejected">Bị từ chối</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "pending-posts" && <ModerationTable data={filteredPendingPosts} onApprove={handleApprovePost} onReject={handleRejectPost} onPreview={setSelectedPost} />}
              
              {activeTab === "all-posts" && <AllPostsTable data={filteredAllPosts} onPreview={setSelectedPost} />}

              {activeTab === "pending-users" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pendingUsers.map(user => (
                    <UserVIPCard key={user._id} user={user} onApprove={handleApproveUser} onReject={() => {}} />
                  ))}
                  {pendingUsers.length === 0 && <EmptyState message="Không có yêu cầu xác thực nào" />}
                </div>
              )}

              {activeTab === "categories" && (
                 <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left: Table of categories (65%) */}
                    <div className="flex-[0.65] bg-white p-8 rounded-[32px] shadow-sm border border-slate-200">
                       <h4 className="font-black text-slate-800 mb-6 flex items-center gap-2">
                         <FiLayout className="text-emerald-500" /> Danh sách Chuyên mục ({categories.length})
                       </h4>
                       <div className="overflow-hidden border border-slate-100 rounded-2xl">
                          <div className="overflow-x-auto">
                             <table className="w-full text-left border-collapse min-w-[400px]">
                                <thead className="bg-slate-50">
                                   <tr>
                                      <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tên chuyên mục</th>
                                      <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Hành động</th>
                                   </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                   {categories.map(cat => (
                                     <tr key={cat._id} className="hover:bg-slate-50/50 transition-all group">
                                        <td className="px-6 py-4">
                                           <div className="flex items-center gap-3">
                                              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center font-bold text-xs uppercase italic border border-emerald-100">
                                                 {cat.name.charAt(0)}
                                              </div>
                                              <span className="font-bold text-slate-700">{cat.name}</span>
                                           </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                           <button onClick={() => handleDeleteCategory(cat._id)} className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all border-none cursor-pointer md:opacity-0 group-hover:opacity-100">
                                              <FiTrash2 size={18} />
                                           </button>
                                        </td>
                                     </tr>
                                   ))}
                                </tbody>
                             </table>
                          </div>
                          {categories.length === 0 && <div className="p-8 text-center text-slate-400 font-bold uppercase text-[10px]">Chưa có dữ liệu</div>}
                       </div>
                    </div>

                    {/* Right: Add Form (35%) */}
                    <div className="flex-[0.35] space-y-6">
                       <div className="bg-[#0f172a] p-8 rounded-[32px] shadow-xl text-white relative overflow-hidden">
                          <div className="relative z-10">
                             <h4 className="font-black text-xl mb-2 flex items-center gap-2">
                               <FiPlus /> Tạo mới
                             </h4>
                             <p className="text-slate-400 text-xs font-medium mb-8 leading-relaxed">Hãy nhập tên chuyên mục ngắn gọn, súc tích để tối ưu việc hiển thị trên Menu.</p>
                             <form onSubmit={handleAddCategory} className="space-y-4">
                                <input 
                                  value={newCategoryName}
                                  onChange={(e) => setNewCategoryName(e.target.value)}
                                  placeholder="Tên chuyên mục mới..."
                                  className="w-full bg-white/10 border border-white/10 focus:border-emerald-500 rounded-2xl px-6 py-4 outline-none font-bold transition-all text-white placeholder:text-slate-600"
                                />
                                <button className="w-full py-4 bg-emerald-500 text-white font-black rounded-2xl hover:shadow-lg hover:shadow-emerald-500/20 transition-all border-none cursor-pointer transform active:scale-95">Thêm ngay</button>
                             </form>
                          </div>
                          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl"></div>
                       </div>

                       <div className="bg-white p-8 rounded-[32px] border border-slate-200">
                          <h5 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-4">Gợi ý quản lý</h5>
                          <div className="space-y-4">
                             <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                                <p className="text-[14px] text-amber-700 font-bold leading-relaxed">Tránh đặt tên quá dài gây tràn Layout Header của người dùng.</p>
                             </div>
                             <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                <p className="text-[14px] text-blue-700 font-bold leading-relaxed">Xóa chuyên mục cũ sẽ biến các bài viết liên quan thành "Chưa có danh mục".</p>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              )}

              {activeTab === "history" && <HistoryTable history={history} />}
            </div>
          )}
        </div>
      </main>

      {/* Modal Preview - Giữ nguyên logic hiệu suất cao */}
      {selectedPost && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 md:p-8">
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedPost(null)}></div>
           <div className="relative w-full max-w-5xl max-h-[90vh] bg-white rounded-[40px] shadow-2xl flex flex-col overflow-hidden animate-in-up">
              <header className="p-8 border-b border-slate-100 flex items-center justify-between">
                 <div className="flex items-center gap-4">
                    <img src={selectedPost.user?.avatar || "https://ui-avatars.com/api/?name=User"} className="w-12 h-12 rounded-2xl object-cover" alt="" />
                    <div>
                       <h4 className="font-bold text-slate-800 mb-0.5">{selectedPost.user?.username}</h4>
                       <p className="text-xs text-slate-400">{new Date(selectedPost.createdAt).toLocaleString()}</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedPost(null)} className="w-12 h-12 bg-slate-100 text-slate-400 hover:text-slate-800 rounded-full flex items-center justify-center transition-all border-none cursor-pointer">
                    <FiX size={24} />
                 </button>
              </header>
              <div className="flex-1 overflow-y-auto p-10">
                 <div className="max-w-3xl mx-auto">
                    <div className="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-xs font-black uppercase mb-4 tracking-wider">
                      {selectedPost.category || "Tin tức"}
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 leading-[1.2] mb-8">{selectedPost.title}</h2>
                    {selectedPost.image && <img src={selectedPost.image} className="w-full h-[400px] object-cover rounded-[32px] mb-10 shadow-xl" alt="" />}
                    <div className="text-lg text-slate-600 leading-relaxed font-body whitespace-pre-wrap">{selectedPost.content}</div>
                 </div>
              </div>
              <footer className="p-8 bg-[#f8fafc] border-t border-slate-100 flex justify-center gap-4">
                 {activeTab === "pending-posts" && (
                   <>
                    <button onClick={() => handleApprovePost(selectedPost._id)} className="px-10 py-4 bg-emerald-500 text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/30 border-none cursor-pointer transition-all hover:scale-105 active:scale-95">
                      <FiCheck size={20} /> Duyệt bài này
                    </button>
                    <button onClick={() => handleRejectPost(selectedPost._id)} className="px-10 py-4 bg-white text-rose-500 border-2 border-rose-100 rounded-2xl font-bold flex items-center gap-2 border-none cursor-pointer transition-all hover:bg-rose-50">
                      <FiTrash2 size={20} /> Từ chối
                    </button>
                   </>
                 )}
              </footer>
           </div>
        </div>
      )}
    </div>
  );
}

// Subcomponents
function SidebarLink({ active, onClick, icon, label, badge }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all border-none cursor-pointer ${active ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
      <div className="flex items-center gap-3">
        <span className="text-lg">{icon}</span>
        <span className="text-sm font-bold">{label}</span>
      </div>
      {badge > 0 && <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${active ? 'bg-white text-emerald-500' : 'bg-rose-500 text-white'}`}>{badge}</span>}
    </button>
  );
}

function ModerationTable({ data, onApprove, onReject, onPreview }) {
  if (data.length === 0) return <EmptyState message="Không có bài viết nào cần phê duyệt" />;
  return (
    <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tiêu đề & Tác giả</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Chuyên mục</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Hết hạn</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right w-40">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.map(post => (
              <tr key={post._id} className="hover:bg-slate-50/50 transition-all group">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-2 rounded-full h-8 bg-amber-400"></div>
                    <div onClick={() => onPreview(post)} className="cursor-pointer">
                      <p className="font-bold text-slate-800 line-clamp-1 hover:text-emerald-500 transition-all">{post.title}</p>
                      <p className="text-xs text-slate-400">Tác giả: {post.user?.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-black rounded-lg uppercase">{post.category || "Chưa có"}</span>
                </td>
                <td className="px-6 py-5 text-center">
                   <span className="text-xs text-slate-400 font-bold">{post.expiresAt ? new Date(post.expiresAt).toLocaleDateString() : "--"}</span>
                </td>
                <td className="px-8 py-5 text-right w-40">
                  <div className="flex items-center justify-end gap-2 md:opacity-0 md:group-hover:opacity-100 transition-all">
                    <button onClick={() => onApprove(post._id)} className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center border-none cursor-pointer shadow-lg shadow-emerald-500/20">
                      <FiCheck size={18} />
                    </button>
                    <button onClick={() => onReject(post._id)} className="w-10 h-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center border-none cursor-pointer hover:bg-rose-100 transition-all">
                      <FiX size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AllPostsTable({ data, onPreview }) {
  if (data.length === 0) return <EmptyState message="Kho dữ liệu đang trống" />;
  return (
    <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tiêu đề</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Trạng thái</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tác giả</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.map(post => (
              <tr key={post._id} className="hover:bg-slate-50/50 transition-all group">
                <td className="px-8 py-5">
                  <p 
                    onClick={() => onPreview(post)} 
                    className="font-bold text-slate-800 line-clamp-1 cursor-pointer hover:text-emerald-500 transition-all"
                  >
                    {post.title}
                  </p>
                </td>
                <td className="px-6 py-5">
                  {post.isApproved ? <span className="text-emerald-500 text-[10px] font-black tracking-widest uppercase">Hoạt động</span> : 
                   post.isRejected ? <span className="text-rose-500 text-[10px] font-black tracking-widest uppercase">Bị từ chối</span> : 
                   <span className="text-amber-500 text-[10px] font-black tracking-widest uppercase">Chờ xử lý</span>}
                </td>
                <td className="px-6 py-5 text-sm font-medium text-slate-500">{post.user?.username}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UserVIPCard({ user, onApprove, onReject }) {
  return (
    <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all text-center relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full blur-[60px] -mr-16 -mt-16 group-hover:bg-emerald-50"></div>
      <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}`} className="w-20 h-20 rounded-[30px] object-cover mx-auto mb-6 relative z-10 shadow-lg shadow-slate-200" alt="" />
      <h3 className="text-xl font-black text-slate-800 relative z-10 leading-none mb-2">{user.username}</h3>
      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-6 relative z-10">{user.email}</p>
      <div className="p-4 bg-slate-50 rounded-3xl mb-8 text-left relative z-10">
         <p className="text-[10px] uppercase font-black text-slate-400 mb-2">Lý do xin VIP:</p>
         <p className="text-sm font-medium text-slate-600 italic leading-relaxed">"{user.verificationRequest || "Yêu cầu cấp quyền VIP"}"</p>
      </div>
      <div className="flex gap-3 relative z-10 mt-auto">
         <button onClick={() => onApprove(user._id)} className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all border-none cursor-pointer">Cấp quyền</button>
         <button onClick={() => onReject(user._id)} className="p-4 bg-slate-100 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all border-none cursor-pointer"><FiX size={18} /></button>
      </div>
    </div>
  );
}

function HistoryTable({ history }) {
  const merged = [
    ...(history.posts || []).map(p => ({ ...p, hType: 'bài viết' })),
    ...(history.users || []).map(u => ({ ...u, hType: 'tài khoản', moderatedAt: u.updatedAt }))
  ].sort((a, b) => new Date(b.moderatedAt) - new Date(a.moderatedAt));

  if (merged.length === 0) return <EmptyState message="Chưa có lịch sử kiểm duyệt nào" />;

  return (
    <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
       <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <h4 className="font-black text-slate-800 flex items-center gap-3">
             <FiClock className="text-blue-500" /> Nhật ký Hoạt động
          </h4>
          <div className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black">
             TỔNG CỘNG: {merged.length} QUYẾT ĐỊNH
          </div>
       </div>
       <div className="overflow-x-auto">
         <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-slate-50">
               <tr>
                  <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest w-48">Thời gian</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Đối tượng</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Loại</th>
                  <th className="px-8 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right w-40">Kết quả</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {merged.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-all">
                     <td className="px-8 py-5 w-48">
                        <div className="flex items-center gap-3 text-slate-400">
                           <FiCalendar size={14} />
                           <span className="text-xs font-bold">{new Date(item.moderatedAt).toLocaleString('vi-VN')}</span>
                        </div>
                     </td>
                     <td className="px-8 py-5">
                        <span className="font-black text-slate-700">{item.title || item.username}</span>
                     </td>
                     <td className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-tighter">
                        {item.hType}
                     </td>
                     <td className="px-8 py-5 text-right w-40">
                        <span className={`inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-center min-w-[100px] ${
                           item.isApproved || item.verificationStatus === 'verified' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'
                        }`}>
                           {item.isApproved || item.verificationStatus === 'verified' ? 'Chấp thuận' : 'Từ chối'}
                        </span>
                     </td>
                  </tr>
               ))}
            </tbody>
         </table>
       </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="w-full py-24 text-center">
       <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
          <FiDatabase size={32} />
       </div>
       <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{message}</p>
    </div>
  );
}
