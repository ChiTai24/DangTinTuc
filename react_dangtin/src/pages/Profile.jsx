import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context";
import { useToast } from "../context/ToastContext";
import { FiCheckCircle, FiClock, FiAlertCircle, FiStar, FiShield, FiMail, FiEdit3, FiFileText, FiMessageCircle, FiHeart } from "react-icons/fi";
import * as api from "../utils/api";

export default function Profile() {
  const { currentUser, updateUser, applyForVerification } = useApp();
  const { notify } = useToast();

  const [username, setUsername] = useState(currentUser?.username || "Người dùng");
  const [avatar, setAvatar] = useState(currentUser?.avatar || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [stats, setStats] = useState({
    postCount: 0,
    approvedCount: 0,
    pendingCount: 0,
    totalComments: 0,
    totalFavorites: 0
  });
  const [verificationText, setVerificationText] = useState("");
  const [isSubmittingVIP, setIsSubmittingVIP] = useState(false);

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const res = await api.getUserProfile();
        const data = res.data;
        if (data.success && data.data) {
          const profileInfo = data.data;
          
          if (profileInfo.stats) {
            setStats(profileInfo.stats);
          }
          
          if (!isEditing) {
            const userData = profileInfo.user || profileInfo;
            setUsername(userData.username || "");
            setAvatar(userData.avatar || "");
            setBio(userData.bio || "");
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu hồ sơ:", err);
      }
    };
    
    if (currentUser?._id || currentUser?.id) {
      loadProfileData();
    }
  }, [currentUser, isEditing]);

  function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify("File quá lớn. Vui lòng chọn file dưới 5MB", { type: "error" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result));
      setAvatar(String(reader.result));
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!username.trim()) {
      notify("Vui lòng nhập tên hiển thị", { type: "error" });
      return;
    }
    
    setIsLoading(true);
    try {
      await updateUser({ username: username.trim(), avatar, bio });
      notify("Đã lưu hồ sơ thành công!");
      setIsEditing(false);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || "Không thể cập nhật hồ sơ";
      notify(errorMsg, { type: "error" });
    } finally {
      setIsLoading(false);
      setPreviewUrl("");
    }
  }

  async function handleVIPRequest(e) {
    e.preventDefault();
    if (!verificationText.trim()) {
      notify("Vui lòng nhập lý do hoặc thông tin xác thực", { type: "info" });
      return;
    }

    setIsSubmittingVIP(true);
    const res = await applyForVerification(verificationText);
    setIsSubmittingVIP(false);

    if (res.ok) {
      notify(res.message);
      setVerificationText("");
    } else {
      notify(res.error, { type: "error" });
    }
  }

  return (
    <div className="min-h-[calc(100vh-120px)] bg-[#f8fafc] text-[#0f172a] font-body p-4 md:p-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 items-stretch">
        {/* Sidebar / Left Section */}
        <aside className="w-full md:w-72 lg:w-80 space-y-6 flex flex-col">
          <div className="bg-[#10b981] text-white py-10 px-8 flex flex-col gap-10 rounded-3xl shadow-2xl shadow-emerald-500/10">
            <div>
              <h1 className="text-2xl font-black tracking-tighter text-white mb-4">Editorial Grove</h1>
              <p className="text-white/80 text-sm leading-relaxed font-light">
                Nền tảng lưu trữ và chia sẻ những bài viết chất lượng cao dành cho cộng đồng.
              </p>
            </div>
            <nav className="flex flex-col gap-2">
              <Link to="/" className="text-white/70 px-4 py-3 hover:bg-white/10 rounded-xl flex items-center gap-4 transition-all" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span className="material-symbols-outlined">grid_view</span>
                <span className="text-sm font-medium">Bảng tin</span>
              </Link>
              <div className="text-[#10b981] font-bold bg-white rounded-xl px-4 py-3 flex items-center gap-4 shadow-lg shadow-black/5">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>person_book</span>
                <span className="text-sm font-bold">Lưu trữ hồ sơ</span>
              </div>
              <Link to="/bai-viet-cua-toi" className="text-white/70 px-4 py-3 hover:bg-white/10 rounded-xl flex items-center gap-4 transition-all" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span className="material-symbols-outlined">auto_stories</span>
                <span className="text-sm font-medium">Bộ sưu tập</span>
              </Link>
            </nav>
            <div className="pt-4">
              <Link to="/dang-bai" className="w-full py-4 bg-white text-[#10b981] rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-xl transition-all scale-95 active:scale-90 shadow-lg shadow-black/10" style={{ textDecoration: 'none' }}>
                <span className="material-symbols-outlined">add</span>
                Tạo bài mới
              </Link>
            </div>
          </div>

          <div className="bg-[#0f172a] text-white p-6 rounded-3xl shadow-xl relative overflow-hidden flex-1">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4 block">Thống kê hoạt động</span>
            
            <div className="flex items-center gap-4 mb-6 border-b border-white/5 pb-6">
               <h4 className="text-5xl font-black tracking-tighter text-white leading-none">{stats.postCount || 0}</h4>
               <div>
                  <div className="text-[10px] uppercase font-black text-slate-400 leading-none mb-1">Tổng cộng</div>
                  <div className="text-xs font-bold text-emerald-400">BÀI VIẾT</div>
               </div>
            </div>
            
            <div className="space-y-4">
                <div className="flex justify-between items-center group">
                    <span className="text-[px] uppercase font-bold text-slate-400 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        Đã duyệt
                    </span>
                    <span className="text-lg font-black text-white">{stats.approvedCount || 0}</span>
                </div>
                <div className="flex justify-between items-center group">
                    <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                        Chờ duyệt
                    </span>
                    <span className="text-lg font-black text-amber-500">{stats.pendingCount || 0}</span>
                </div>
                <div className="flex justify-between items-center group">
                    <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-2">
                        <FiMessageCircle className="text-sky-400" />
                        Bình luận
                    </span>
                    <span className="text-lg font-black text-sky-400">{stats.totalComments || 0}</span>
                </div>
                <div className="flex justify-between items-center group">
                    <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-2">
                        <FiHeart className="text-rose-400" />
                        Yêu thích
                    </span>
                    <span className="text-lg font-black text-rose-400">{stats.totalFavorites || 0}</span>
                </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#e2e8f0] space-y-4">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-emerald-50 text-[#10b981] rounded-xl flex items-center justify-center">
                 <FiMail />
               </div>
               <div className="overflow-hidden">
                 <span className="block text-[10px] uppercase font-black text-slate-400 leading-none mb-1">Email liên hệ</span>
                 <span className="text-xs font-bold text-[#0f172a] truncate block">{currentUser?.email}</span>
               </div>
             </div>
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-emerald-50 text-[#10b981] rounded-xl flex items-center justify-center">
                 <FiFileText />
               </div>
               <div>
                 <span className="block text-[10px] uppercase font-black text-slate-400 leading-none mb-1">Thành viên từ</span>
                 <span className="text-xs font-bold text-[#0f172a]">
                   {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                 </span>
               </div>
             </div>
          </div>
        </aside>

        {/* Right Content Area */}
        <section className="flex-1 flex flex-col gap-8">
          {/* Profile Header Block */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#e2e8f0] flex flex-col md:flex-row items-center md:items-end gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -mr-32 -mt-32"></div>
            
            <div className="relative group z-10">
              <div className="w-40 h-40 rounded-full overflow-hidden shadow-2xl bg-slate-50 ring-8 ring-slate-50 transition-transform duration-500 group-hover:scale-105">
                <img
                  alt="Profile"
                  className="w-full h-full object-cover"
                  src={previewUrl || avatar || "https://ui-avatars.com/api/?name=" + username + "&background=10b981&color=fff&size=160"}
                />
              </div>
              {isEditing ? (
                <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="material-symbols-outlined text-white text-3xl">photo_camera</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                </label>
              ) : currentUser?.isVerified && (
                <div className="absolute bottom-1 right-1 w-10 h-10 bg-[#10b981] rounded-full flex items-center justify-center border-4 border-white shadow-lg text-white" title="Tài khoản đã xác thực">
                  <FiCheckCircle size={20} />
                </div>
              )}
            </div>
            
            <div className="flex-1 text-center md:text-left z-10">
              <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                <h2 className="text-4xl font-black text-[#0f172a] tracking-tight">{username || currentUser?.username}</h2>
                {currentUser?.role === 'admin' && (
                  <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-200">Admin</span>
                )}
              </div>
              <p className="text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2">
                <span className="material-symbols-outlined text-sm">mail</span>
                {currentUser?.email}
              </p>
            </div>

            <div className="flex gap-4 z-10">
              {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-3 bg-[#e2e8f0] text-[#0f172a] rounded-2xl font-bold flex items-center gap-2 transition-all hover:bg-[#cbd5e1] border-none cursor-pointer"
                >
                  <FiEdit3 />
                  Sửa hồ sơ
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={handleSave}
                    disabled={isLoading}
                    className="px-6 py-3 bg-[#10b981] text-white rounded-2xl font-bold flex items-center gap-2 transition-all hover:opacity-90 shadow-lg shadow-emerald-500/20 border-none cursor-pointer disabled:opacity-50"
                  >
                    Lưu hồ sơ
                  </button>
                  <button 
                    onClick={() => { setIsEditing(false); setPreviewUrl(""); }}
                    className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold flex items-center gap-2 transition-all hover:bg-slate-200 border-none cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bento Content Grid Stretched */}
          <div className="flex-1 flex flex-col gap-8">
              {/* Account Info Card */}
              {/* Account Info Card */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#e2e8f0] space-y-10 group">
                <div className="flex items-center justify-between border-b border-slate-50 pb-6">
                    <h3 className="text-xl font-bold text-[#0f172a] flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                            <FiShield className="text-[#10b981]" size={20} />
                        </div>
                        Thông tin cá nhân
                    </h3>
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Cơ bản</div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                  <div className="md:col-span-4 space-y-4">
                    <div className="flex items-center gap-2 px-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></div>
                        <label className="text-[11px] font-black uppercase tracking-widest text-[#64748b]">Tên hiển thị</label>
                    </div>
                    <input
                      className={`w-full bg-[#f8fafc] border-2 border-slate-100 rounded-2xl px-6 py-4 text-[#0f172a] font-bold focus:border-[#10b981] focus:bg-white focus:shadow-xl focus:shadow-emerald-500/5 transition-all outline-none ${!isEditing ? 'cursor-not-allowed opacity-80' : 'hover:border-slate-200'}`}
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      readOnly={!isEditing}
                    />
                  </div>
                  <div className="md:col-span-8 space-y-4">
                    <div className="flex items-center gap-2 px-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></div>
                        <label className="text-[11px] font-black uppercase tracking-widest text-[#64748b]">Tiểu sử</label>
                    </div>
                    <textarea
                      className={`w-full bg-[#f8fafc] border-2 border-slate-100 rounded-2xl px-6 py-4 text-[#0f172a] font-medium focus:border-[#10b981] focus:bg-white focus:shadow-xl focus:shadow-emerald-500/5 transition-all outline-none resize-none ${!isEditing ? 'cursor-not-allowed opacity-80' : 'hover:border-slate-200'}`}
                      placeholder={isEditing ? "Chia sẻ với mọi người về bạn..." : "Chưa có tiểu sử"}
                      rows="4"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      readOnly={!isEditing}
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* VIP / Verification Section - NOW STRETCHED */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#e2e8f0] relative overflow-hidden flex-1 flex flex-col">
                <h3 className="text-xl font-bold text-[#0f172a] flex items-center gap-3 mb-6">
                  <FiStar className="text-amber-500" />
                  Xác thực tài khoản & VIP
                </h3>

                <div className="flex-1 flex flex-col justify-center">
                    {currentUser?.isVerified ? (
                    <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl flex items-center gap-6">
                        <div className="w-16 h-16 bg-[#10b981] text-white rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
                        <FiCheckCircle size={32} />
                        </div>
                        <div>
                        <h4 className="font-bold text-emerald-900 text-lg">Tài khoản đã được xác thực</h4>
                        <p className="text-emerald-700 text-sm mt-1">Bạn đang sở hữu quyền lợi VIP: Bài viết sẽ được duyệt tự động ngay sau khi đăng bài.</p>
                        </div>
                    </div>
                    ) : currentUser?.verificationStatus === 'pending' ? (
                    <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl flex items-center gap-6">
                        <div className="w-16 h-16 bg-amber-500 text-white rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                        <FiClock size={32} />
                        </div>
                        <div>
                        <h4 className="font-bold text-amber-900 text-lg">Yêu cầu đang chờ xử lý</h4>
                        <p className="text-amber-700 text-sm mt-1">Hồ sơ xác thực của bạn đã được gửi đi. Admin sẽ sớm xem xét và nâng cấp tài khoản cho bạn.</p>
                        </div>
                    </div>
                    ) : (
                    <div className="space-y-6">
                        <div className="p-4 bg-slate-50 rounded-2xl flex items-start gap-4">
                        <FiAlertCircle className="text-[#10b981] mt-1 shrink-0" size={20} />
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Gửi thông tin giới thiệu bản thân để Admin xác thực. Sau khi được xác thực, bạn sẽ trở thành thành viên **VIP** và bài viết sẽ được tự động hiển thị mà không cần duyệt.
                        </p>
                        </div>
                        <form onSubmit={handleVIPRequest} className="space-y-4">
                        <textarea
                            className="w-full bg-[#f8fafc] border-2 border-transparent rounded-2xl px-4 py-4 text-[#0f172a] font-medium focus:border-[#10b981] transition-all outline-none resize-none"
                            placeholder="Nhập thông tin xác thực tại đây..."
                            rows="3"
                            value={verificationText}
                            onChange={(e) => setVerificationText(e.target.value)}
                        ></textarea>
                        <button 
                            type="submit"
                            disabled={isSubmittingVIP}
                            className="w-full py-4 bg-[#10b981] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-xl transition-all active:scale-[0.98] border-none cursor-pointer disabled:opacity-50"
                        >
                            <FiStar />
                            {isSubmittingVIP ? "Đang gửi..." : "Gửi yêu cầu xác thực VIP"}
                        </button>
                        </form>
                    </div>
                    )}
                </div>
              </div>
          </div>
        </section>
      </div>
    </div>
  );
}
