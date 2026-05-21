import { useId, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context";
import { useToast } from "../context/ToastContext";
import { FiSave, FiX, FiArrowLeft, FiEdit3 } from "react-icons/fi";
import CustomDropdown from "../components/CustomDropdown";

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { posts, updatePost, categories, currentUser, hashtags } = useApp();
  const { notify } = useToast();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [tags, setTags] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const post = posts.find(p => p.id === id);
    if (post) {
      setTitle(post.title);
      setCategory(typeof post.category === 'object' ? post.category.name : post.category);
      setContent(post.content);
      setImage(post.image);
      setTags(post.tags?.map(t => typeof t === 'object' ? t.name : t).join(", ") || "");
      setIsLoading(false);
    } else {
      // Nếu không tìm thấy trong sate, có thể fetch từ API (Backend đã hỗ trợ getPostById)
      setIsLoading(false); 
    }
  }, [id, posts]);

  const isFormValid = title.trim().length >= 5 && content.trim().length >= 50;

  function compressImage(file) {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const maxHeight = 600;
        let { width, height } = img;
        if (width > maxWidth) { height = (height * maxWidth) / width; width = maxWidth; }
        if (height > maxHeight) { width = (width * maxHeight) / height; height = maxHeight; }
        canvas.width = width; canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = URL.createObjectURL(file);
    });
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { notify("Ảnh quá lớn! Dưới 5MB", { type: "error" }); return; }
    const compressedImage = await compressImage(file);
    setImage(compressedImage);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      notify("Vui lòng điền đủ thông tin", { type: "error" });
      return;
    }

    const tagsArray = tags.split(",").map(t => t.trim()).filter(t => t);

    const updatedData = {
      title: title.trim(),
      content: content.trim(),
      image,
      category,
      tags: tagsArray
    };

    const ok = await updatePost(id, updatedData);
    if (ok) {
      notify("Cập nhật bài viết thành công!");
      navigate(`/bai-viet/${id}`);
    } else {
      notify("Cập nhật thất bại!", { type: "error" });
    }
  }

  if (isLoading) return <div className="loading">Đang tải dữ liệu...</div>;

  return (
    <div className="edit-post-container" style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
      <button onClick={() => navigate(-1)} className="back-link" style={{ display: "flex", alignItems: "center", gap: "8px", background: "none", border: "none", color: "#94a3b8", cursor: "pointer", marginBottom: "24px" }}>
        <FiArrowLeft /> Quay lại
      </button>

      <div className="edit-header" style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#f8fafc", display: "flex", alignItems: "center", gap: "12px" }}>
          <FiEdit3 style={{ color: "#38bdf8" }} /> Chỉnh sửa bài viết
        </h1>
      </div>

      <form className="create-post-form" onSubmit={handleSubmit}>
        <div className="create-post-group">
          <label>Tiêu đề *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <div className="create-post-group">
          <CustomDropdown 
            options={categories}
            value={category}
            onChange={(val) => setCategory(val)}
            placeholder="Chọn chuyên mục chính..."
          />
        </div>

        <div className="create-post-group">
          <label>Ảnh bài viết</label>
          <input type="file" accept="image/*" onChange={handleUpload} />
          {image && (
            <div className="preview-container" style={{ marginTop: "12px" }}>
              <img src={image} alt="preview" style={{ maxWidth: "100%", borderRadius: "8px" }} />
            </div>
          )}
        </div>

        <div className="create-post-group">
          <label>Nội dung *</label>
          <textarea rows={15} value={content} onChange={(e) => setContent(e.target.value)} required style={{ resize: 'none' }} />
        </div>

        <div className="create-post-group">
          <label>Tags (cách nhau bằng dấu phẩy)</label>
          <input value={tags} onChange={(e) => setTags(e.target.value)} />
          {hashtags && hashtags.length > 0 && (
            <div className="tag-suggestions" style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {hashtags.slice(0, 10).map((h, i) => (
                <button key={i} type="button" onClick={() => {
                  const currentTags = tags ? tags.split(",").map(t => t.trim()) : [];
                  if (!currentTags.includes(h)) {
                    setTags([...currentTags, h].filter(t => t).join(", "));
                  }
                }} style={{ background: "#1e293b", border: "1px solid #334155", color: "#38bdf8", padding: "4px 10px", borderRadius: "16px", fontSize: "12px", cursor: "pointer" }}>
                  #{h}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="edit-actions" style={{ display: "flex", gap: "16px", marginTop: "40px" }}>
          <button type="submit" className="btn btn-primary" disabled={!isFormValid} style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: "8px" }}>
            <FiSave /> Lưu thay đổi
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary" style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: "8px" }}>
            <FiX /> Hủy bỏ
          </button>
        </div>
      </form>
    </div>
  );
}
