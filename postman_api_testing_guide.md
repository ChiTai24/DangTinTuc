# Hướng dẫn kiểm thử API chuẩn bằng Postman - Dự án Đăng Tin

Tài liệu này hướng dẫn chi tiết cách thiết lập, nhập (import) và thực hiện kiểm thử tự động toàn bộ hệ thống API trong dự án Đăng Tin bằng ứng dụng Postman.

Để tiết kiệm thời gian, các tài nguyên kiểm thử sẵn sàng sử dụng đã được tạo ra trong thư mục dự án của bạn:
*   **Postman Collection JSON:** `DangTin_Postman_Collection.json`
*   **Postman Environment JSON:** `DangTin_Postman_Environment.json`

---

## 🚀 1. Hướng dẫn Import vào Postman

Bạn chỉ cần thực hiện 3 bước đơn giản sau để thiết lập môi trường test:

1.  **Mở Postman** và chọn nút **Import** ở góc trên cùng bên trái.
2.  Chọn và tải lên file **Postman Collection** và **Postman Environment** nằm trong thư mục gốc của dự án:
    *   File Collection: `DangTin_Postman_Collection.json`
    *   File Environment: `DangTin_Postman_Environment.json`
3.  Chọn môi trường hoạt động:
    *   Ở góc trên cùng bên phải Postman, chọn dropdown menu quản lý môi trường (mặc định là *No Environment*).
    *   Chọn môi trường **"DangTin - Local"**.

---

## 🛠️ 2. Các biến Môi trường (Environment Variables)

Bộ test case sử dụng các biến động để đồng bộ hóa dữ liệu giữa các API. Dưới đây là các biến được khai báo sẵn:

| Biến | Giá trị mặc định | Mô tả |
| :--- | :--- | :--- |
| `{{baseUrl}}` | `http://localhost:5000/api` | Địa chỉ URL cơ sở của Server Backend. |
| `{{accessToken}}` | *(Tự động điền)* | JWT Token dùng để xác thực quyền truy cập các Route Private. |
| `{{refreshToken}}` | *(Tự động điền)* | Token dùng để gia hạn lại Access Token khi hết hạn. |
| `{{userId}}` | *(Tự động điền)* | ID của User vừa tạo hoặc vừa đăng nhập. |
| `{{postId}}` | *(Tự động điền)* | ID của Bài viết mới được tạo từ request POST. |
| `{{categoryId}}` | *(Tự động điền)* | ID của Danh mục (Category) phục vụ tạo/sửa/xóa. |
| `{{commentId}}` | *(Tự động điền)* | ID của Bình luận mới được tạo từ request POST. |

> **Mẹo:** Bạn không cần copy-paste các ID hay Token này một cách thủ công. Hệ thống Script của Postman được cài đặt sẵn sẽ tự động trích xuất các giá trị này từ Response JSON và cập nhật thẳng vào biến môi trường của bạn.

---

## 🔑 3. Cơ chế xác thực tự động (Automated Auth Flow)

Bộ sưu tập này được cấu hình **Authorization kế thừa ở cấp thư mục cha (Collection level)**:

*   Phương thức xác thực: **Bearer Token**
*   Token nhận giá trị: `{{accessToken}}`

### Cách hoạt động:
1.  Khi bạn chạy request **Register** hoặc **Login**, Postman sẽ thực thi đoạn mã ở tab **Tests**:
    ```javascript
    const response = pm.response.json();
    if (response.success) {
        if (response.token) pm.environment.set("accessToken", response.token);
        if (response.refreshToken) pm.environment.set("refreshToken", response.refreshToken);
        if (response.data && response.data._id) pm.environment.set("userId", response.data._id);
    }
    ```
2.  Sau khi chạy thành công, biến `{{accessToken}}` sẽ tự động cập nhật.
3.  Các request khác như *Tạo bài viết*, *Đăng bình luận*, *Duyệt bài viết của admin* sẽ **tự động** đính kèm Header `Authorization: Bearer <token>` mà bạn không cần phải làm gì thêm.

---

## 📂 4. Danh sách các API và Kịch bản Kiểm thử

Collection được sắp xếp có khoa học thành 7 thư mục chức năng chính:

### 1. Authentication & Users
*   **Register User** (`POST /users/register`): Đăng ký tài khoản. Chứa dữ liệu mẫu trong Body raw JSON.
*   **Login User** (`POST /users/login`): Đăng nhập để nhận token.
*   **Refresh Token** (`POST /users/refresh-token`): Lấy Access Token mới khi hết hạn sử dụng `{{refreshToken}}`.
*   **Get Profile / Get Me** (Hỗ trợ cả 2 định dạng đường dẫn `/api/profile` và `/api/users/profile`): Lấy thông tin tài khoản hiện tại kèm thống kê hoạt động bài viết.
*   **Update Profile Me** (`PUT /users/me`): Cập nhật thông tin email/avatar cá nhân.
*   **Request Verification (VIP)** (`POST /users/request-verification`): Gửi yêu cầu xác thực tài khoản để có thể đăng bài duyệt tự động.
*   **Get User by ID** (`GET /users/:id`): Xem thông tin công khai của user khác.
*   **Get User's Posts** (`GET /users/:id/posts`): Xem danh sách bài đăng của user cụ thể.
*   **Update/Delete User** (`PUT/DELETE /users/:id`): Cập nhật hoặc xóa tài khoản (chỉ admin hoặc chủ tài khoản mới được thực hiện).

### 2. Posts Management (Quản lý Bài viết)
*   **Create Post** (`POST /posts`): Tạo bài viết mới.
    *   *Body JSON mẫu:*
        ```json
        {
          "title": "Cần bán căn hộ chung cư 2 phòng ngủ",
          "content": "Bán căn hộ chung cư giá rẻ đầy đủ nội thất tại Quận 1, Tp.HCM",
          "category": "Bất động sản",
          "tags": ["chungcu", "quan1", "bannha"],
          "expiresAt": "2026-12-31T23:59:59Z"
        }
        ```
    *   *Tự động hóa:* Tự động gán biến `{{postId}}` từ response trả về.
*   **Get All Posts** (`GET /posts`): Lấy danh sách bài viết. (Nếu truyền Token của Admin, hệ thống sẽ trả về cả bài chưa duyệt. Nếu là khách hoặc thành viên thường, chỉ trả về bài đã duyệt hoặc bài do chính mình viết).
*   **Get Post by ID** (`GET /posts/:id`): Lấy chi tiết bài viết kèm danh sách bình luận liên quan.
*   **Update/Delete Post** (`PUT/DELETE /posts/:id`): Sửa hoặc xóa bài viết dựa trên `{{postId}}`.

### 3. Category Management (Quản lý Danh mục)
*   **Get All Categories** (`GET /categories`): Xem danh sách toàn bộ các chuyên mục bài đăng (Bất động sản, Đồ điện tử, v.v.).
*   **Create/Update/Delete Category** (`POST/PUT/DELETE /categories`): Chỉ Admin mới thực hiện được.

### 4. Favorites (Yêu thích)
*   **Toggle Favorite** (`POST /favorites/:postId`): Lưu/Bỏ lưu bài viết yêu thích bằng cách nhấn thích.
*   **Get My Favorites** (`GET /favorites`): Lấy danh sách toàn bộ các bài đăng mà tài khoản hiện tại đã lưu yêu thích.

### 5. Comments (Bình luận)
*   **Create Comment** (`POST /comments/:postId`): Thêm bình luận vào bài viết. Tự động lưu `{{commentId}}`.
*   **Get Comments For Post** (`GET /comments/:postId`): Lấy danh sách bình luận của bài viết.
*   **Update/Delete Comment** (`PATCH/DELETE /comments/:id`): Quản lý nội dung bình luận của bạn.

### 6. Suggestions
*   **Get Suggestions** (`GET /suggestions`): Lấy nhanh gợi ý tên danh mục và top 10 hashtag thịnh hành nhất.

### 7. Admin Moderation (Phê duyệt của Admin)
> **Quan trọng:** Tất cả API trong nhóm này yêu cầu tài khoản đăng nhập phải có vai trò (role) là `admin`. 
> Bạn có thể cập nhật trực tiếp trường `role: "admin"` của người dùng trong cơ sở dữ liệu MongoDB của mình để thực hiện kiểm thử quyền Admin.

*   **Get Pending Posts** (`GET /admin/pending-posts`): Danh sách bài đăng đang đợi duyệt.
*   **Get All Posts** (`GET /admin/all-posts`): Quản lý toàn bộ bài đăng trong hệ thống.
*   **Approve Post** (`POST /admin/posts/:id/approve`): Phê duyệt bài viết lên công khai.
*   **Reject Post** (`POST /admin/posts/:id/reject`): Từ chối bài viết.
*   **Get Pending Verifications** (`GET /admin/pending-verifications`): Danh sách các yêu cầu xác thực VIP từ người dùng.
*   **Approve/Reject User Verification** (`POST /admin/users/:id/approve` hoặc `/reject`): Duyệt hoặc từ chối trạng thái VIP của người dùng.
*   **Get Moderation History** (`GET /admin/history`): Nhật ký duyệt bài và xử lý thành viên của hệ thống.

---

## ⚡ 5. Hướng dẫn chạy thử nghiệm nhanh (Quick Walkthrough)

Để kiểm chứng hệ thống hoạt động chính xác từ đầu đến cuối, hãy chạy theo chuỗi request sau:

1.  Chạy **Register User** (tạo tài khoản test).
2.  Chạy **Login User** (nhận Token tự động).
3.  Chạy **Create Category** (tạo một chuyên mục nếu DB chưa có danh mục tương ứng).
4.  Chạy **Create Post** (tạo bài đăng đầu tiên).
5.  Chạy **Toggle Favorite** (lưu bài viết vừa tạo).
6.  Chạy **Create Comment** (đăng bình luận vào bài đăng).
7.  *Tùy chọn:* Đăng nhập bằng tài khoản **Admin** và chạy các API phê duyệt trong thư mục **Admin Moderation** để duyệt bài viết đó.
