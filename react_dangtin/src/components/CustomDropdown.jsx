import { useState, useRef, useEffect } from "react";
import { FiChevronDown, FiSearch, FiCheck } from "react-icons/fi";

export default function CustomDropdown({ options, value, onChange, placeholder = "Chọn chuyên mục..." }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);

  const filteredOptions = options.filter(opt => 
    (typeof opt === 'string' ? opt : opt.name)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Đóng khi click ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="custom-dropdown" ref={dropdownRef}>
      <div 
        className={`dropdown-selected ${isOpen ? 'active' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={!value ? "placeholder" : ""}>{value || placeholder}</span>
        <FiChevronDown className={`chevron ${isOpen ? 'rotated' : ''}`} />
      </div>

      {isOpen && (
        <div className="dropdown-menu animate-in-down">
          <div className="dropdown-search">
            <FiSearch className="search-icon" />
            <input 
              autoFocus
              placeholder="Tìm nhanh..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <ul className="dropdown-list custom-scrollbar">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, i) => {
                const name = typeof opt === 'string' ? opt : opt.name;
                const isSelected = value === name;
                return (
                  <li 
                    key={i} 
                    className={isSelected ? "selected" : ""}
                    onClick={() => {
                      onChange(name);
                      setIsOpen(false);
                      setSearch("");
                    }}
                  >
                    {name}
                    {isSelected && <FiCheck className="check-icon" />}
                  </li>
                );
              })
            ) : (
              <li className="no-results">Không tìm thấy kết quả</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
