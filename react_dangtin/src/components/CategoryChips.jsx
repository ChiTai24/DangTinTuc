import { useState } from "react";
import { useApp } from "../context";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

export default function CategoryChips() {
  const { categories, selectedCategory, setSelectedCategory } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);
  
  const all = ["Tất cả", ...categories];
  // Hiển thị 7 cái đầu + Tất cả = 8 cái (khoảng 1 dòng)
  const displayItems = isExpanded ? all : all.slice(0, 8);

  return (
    <div className="chips-container" style={{ marginBottom: "24px" }}>
      <div className="chips-bar" style={{ 
        display: "flex", 
        flexWrap: "wrap", 
        gap: "10px",
        transition: "all 0.3s ease" 
      }}>
        {displayItems.map((cat) => (
          <button
            key={typeof cat === 'object' ? cat._id || cat.name : cat}
            className={`chip ${selectedCategory === (typeof cat === 'object' ? cat.name : cat) ? "active" : ""}`}
            onClick={() => setSelectedCategory(typeof cat === 'object' ? cat.name : cat)}
          >
            {typeof cat === 'object' ? cat.name : cat}
          </button>
        ))}
        
        {all.length > 8 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="chip"
            style={{ 
              background: "rgba(16, 185, 129, 0.1)", 
              color: "#10b981",
              borderColor: "rgba(16, 185, 129, 0.2)",
              display: "flex",
              alignItems: "center",
              gap: "4px"
            }}
          >
            {isExpanded ? (
              <>Thu gọn <FiChevronUp /></>
            ) : (
              <>Xem thêm ({all.length - 8}) <FiChevronDown /></>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
