# Godot 2D Learning

Nền tảng học làm game 2D bằng **Godot 4** & **GDScript 4** trực quan bằng tiếng Việt, lấy cảm hứng thiết kế và trải nghiệm thực hành từ [GDQuest Learn GDScript](https://github.com/GDQuest/learn-gdscript).

## Điểm nổi bật

- **Giao diện gọn gàng kiểu YouTube với Danh mục sổ ra ngoài & Settings tùy chỉnh:** Thanh điều hướng gọn nhẹ (`Godot 2D Learning`), nút Menu sổ danh sách 8 khóa học / 18 khóa con / 34 bài học ra bên ngoài để tự do chuyển bài bất kỳ lúc nào, cùng bảng **Cài đặt** cho phép chỉnh cỡ chữ đọc bài (`14px`–`20px`) và âm thanh.
- **Lộ trình học 2 bước Đọc Lý Thuyết -> Thực Hành liền mạch:** Phần bài đọc trình bày chi tiết, thoáng rộng dễ đọc; phía dưới có nút chuyển sang **Thực hành** gồm Mô phỏng trực quan, Chạy Code & Kiểm tra, Trắc nghiệm — sau khi hoàn thành sẽ hiện nút chuyển sang bài học tiếp theo.
- **8 Khóa học 2D có tên theo chủ đề, chia thành 18 Khóa con & 34 Bài học chuyên sâu:** Từ nền tảng Cây Cảnh (`Scene Tree`), `Node2D`, `GDScript 4`, `Signal` (cả `emit` và `.connect`), 4 loại `PhysicsBody2D`, Collision Layers/Masks trong Editor, Hitbox/Hurtbox, `RayCast2D`, `AnimationPlayer` / `Tween` / `AnimationTree`, `Camera2D`, `TileMapLayer`, `Parallax2D`, `Y-Sort`, `CanvasModulate` + `PointLight2D` + `LightOccluder2D`, `AudioStreamPlayer2D` + Audio Bus, `Control` Containers, `CanvasLayer` + `Process Mode`, Finite State Machine (FSM), Custom `Resource`, Save/Load `JSON` trong `user://`, `Autoload` / `EventBus`, `Path2D`, `NavigationAgent2D`, Object Pooling, `MultiMeshInstance2D`, 2D Shaders + `BackBufferCopy` tới các hệ thống thực chiến & Export Game 2D.
- **Trình soạn thảo GDScript kiểu Godot IDE:** Số dòng, tô màu cú pháp chuẩn GDScript 4, tự căn lề sau dấu `:`, `Tab` / `Shift+Tab`, tự động đóng ngoặc `()` `[]` `{}` `""` `''`, khung stage `GODOT PRACTICE STAGE` kèm `Checks` và `Output Console` đồng nhất ở mọi bài học.
- **25 Trình mô phỏng trực quan tương tác bằng HTML5 Canvas:** Khớp đúng với từng bài học (Inspector `@export`, đua 60 vs 144 FPS với `delta`, túi đồ `Array`/`Dictionary`, nối dây `Signal`, Arena 4 `PhysicsBody2D`, bảng Inspector Layer/Mask, `AnimationPlayer` Timeline, `Camera2D` Drag/Limit/Shake, Ánh sáng & Bóng đổ 2D, Audio Bus Mixer, Anchors & Containers, Interactive Scene Tree cho Autoload / Navigation / ShaderMaterial + `BackBufferCopy`).
- **Bộ trắc nghiệm đa câu hỏi mỗi bài:** 3 câu hỏi trắc nghiệm mỗi bài (tổng 102 câu) có giải thích chi tiết.
- **Từ Điển Toàn Tập 112 Node (`Node2D` & `Node3D`):** Bao gồm toàn bộ `Node2D`, `Node3D` và các Node hỗ trợ trong Godot 4 kèm chuỗi kế thừa, bảng thuộc tính Inspector, Signals, Methods, lỗi cần tránh và code mẫu.

## Cách chạy nhanh

1. **Mở trực tiếp (không cần cài đặt):** Mở tệp `index.html` bằng trình duyệt bất kỳ.
2. **Hoặc chạy qua server nội bộ (Python 3):** Chạy `Start_Godot_Quest.bat` hoặc `python start_learning.py`.
