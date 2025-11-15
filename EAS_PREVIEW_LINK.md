# EAS Build Preview Link

## Simple Contacts App - Preview Build

### Build Instructions:
To create a preview build, run:
```bash
eas build --profile preview --platform android
```

### Preview Link:
Link preview sẽ được tạo sau khi chạy lệnh EAS build.

Sau khi build thành công, link preview sẽ có dạng:
- https://expo.dev/accounts/[username]/projects/trandoankhoe_22002715_tk2_simplecontacts/builds/[build-id]

### Notes:
- Cần đăng nhập EAS CLI: `eas login`
- Build preview cho Android sẽ tạo file APK có thể cài đặt trực tiếp
- Link preview có thể chia sẻ để người khác tải về và test app

### Installation:
1. Scan QR code từ Expo Go app (development)
2. Hoặc tải APK file từ build preview (production-like)

### App Features:
✅ SQLite database với bảng contacts
✅ Seed dữ liệu mẫu tự động
✅ Danh sách liên hệ với FlatList
✅ Thêm liên hệ mới (Modal + Validation)
✅ Đánh dấu yêu thích (Toggle favorite)
✅ Sửa liên hệ
✅ Xóa liên hệ có xác nhận
✅ Tìm kiếm real-time
✅ Filter yêu thích
✅ Import từ API (JSONPlaceholder)
✅ Custom hook useContacts
✅ UI/UX đẹp mắt với màu sắc gradient, shadow, icons
