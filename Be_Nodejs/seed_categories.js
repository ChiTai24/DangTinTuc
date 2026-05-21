const mongoose = require('mongoose');
const Category = require('./Category'); // Đảm bảo đường dẫn đúng tới Model Category

const MONGO_URI = 'mongodb://localhost:27017/dangtin_db';

const categories = [
  'Bất động sản', 'Việc làm', 'Ô tô - Xe máy', 'Điện tử - Điện máy', 
  'Đồ gia dụng', 'Thời trang - Mỹ phẩm', 'Mẹ và Bé', 'Sức khỏe - Y tế', 
  'Giáo dục - Đào tạo', 'Dịch vụ - Du lịch', 'Thực phẩm - Đồ uống', 
  'Thú cưng - Cây cảnh', 'Thể thao - Giải trí', 'Nội thất - Trang trí', 
  'Văn phòng phẩm', 'Nhạc cụ - Phụ kiện', 'Sách - Truyện', 
  'Công nghiệp - Nông nghiệp', 'Xây dựng - Vật tư', 'Tài chính - Ngân hàng', 
  'Bảo hiểm - Pháp luật', 'Công nghệ - Phần mềm', 'Game - Ứng dụng', 
  'Quà tặng - Đồ lưu niệm', 'Đồ cũ - Thanh lý', 'Việc làm bán thời gian', 
  'Cho thuê phòng trọ', 'Sang nhượng cửa hàng', 'Tìm người thân - Đồ rơi', 'Khác'
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Đã kết nối MongoDB thành công.');

    for (const name of categories) {
      const exists = await Category.findOne({ name });
      if (!exists) {
        await new Category({ name }).save();
        console.log(`+ Đã thêm: ${name}`);
      } else {
        console.log(`- Đã tồn tại: ${name}`);
      }
    }

    console.log('--- HOÀN TẤT ---');
    process.exit(0);
  } catch (err) {
    console.error('Lỗi khi seed dữ liệu:', err);
    process.exit(1);
  }
}

seed();
