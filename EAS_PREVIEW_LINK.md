# EAS Build Preview Link - Simple Contacts

**Sinh viên**: Trần Đoàn Khỏe - 22002715  
**Ngày**: 2025-11-15

## Hướng dẫn build preview

### 1. Login vào Expo
```bash
eas login
```

### 2. Build Preview cho Android (APK)
```bash
eas build --profile preview --platform android
```

### 3. Build Preview cho iOS (Simulator)
```bash
eas build --profile preview --platform ios
```

## Thông tin cấu hình

### eas.json
```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      },
      "ios": {
        "simulator": true
      }
    }
  }
}
```

## Link Preview Build

> **Lưu ý**: Để tạo build preview, chạy lệnh trên và đợi build hoàn thành (~5-10 phút)

Sau khi build thành công, link preview sẽ có dạng:
```
https://expo.dev/accounts/[username]/projects/trandoankhoe_22002715_tk2_simplecontacts/builds/[build-id]
```

### Cách sử dụng:
1. **Development**: Chạy `npx expo start` và scan QR code
2. **Preview Build**: Download APK từ link EAS build
3. **Share**: Chia sẻ link với người khác để test

## Tính năng đã hoàn thành

✅ **Câu 1**: Khởi tạo Expo project + SQLite setup  
✅ **Câu 2**: Tạo bảng contacts và seed dữ liệu mẫu  
✅ **Câu 3**: Màn hình danh sách với FlatList + empty state  
✅ **Câu 4**: Modal thêm contact với validation  
✅ **Câu 5**: Toggle favorite (UPDATE)  
✅ **Câu 6**: Sửa contact qua modal (EDIT)  
✅ **Câu 7**: Xóa contact với Alert confirm (DELETE)  
✅ **Câu 8**: Search real-time + Filter favorites  
✅ **Câu 9**: Import contacts từ API với deduplication  
✅ **Câu 10**: Custom hook `useContacts` + UI/UX improvements  
✅ **Câu 11**: EAS build configuration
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
