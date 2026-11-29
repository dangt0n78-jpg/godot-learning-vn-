/* =========================================================
   Zero-Bug Field Guide: Common Godot 4 Pitfalls & Fixes
   ========================================================= */
(function (global) {
  "use strict";

  const BUG_GUIDE = [
    {
      title: "1. Lỗi 'Invalid call / Too many arguments' trên move_and_slide()",
      tag: "Godot 3 -> 4",
      explain: "Ở Godot 4, CharacterBody2D và CharacterBody3D đã tích hợp sẵn thuộc tính velocity. Hàm move_and_slide() KHÔNG nhận bất kỳ đối số nào!",
      bad: `velocity = move_and_slide(velocity, Vector2.UP) # SAI o Godot 4!`,
      good: `velocity = dir * speed\nmove_and_slide() # DUNG! Tu doc velocity`
    },
    {
      title: "2. Lỗi 'Attempt to index null' với @onready và $Node",
      tag: "Scene Tree",
      explain: "Gán var sprite = $Sprite2D ở ngoài hàm mà thiếu @onready sẽ chạy trước khi Node con kịp vào cây, dẫn đến giá trị null!",
      bad: `var sprite = $Sprite2D # NULL luc khoi tao!`,
      good: `@onready var sprite: Sprite2D = $Sprite2D # Doi _ready()`
    },
    {
      title: "3. Quên nhân delta hoặc đi chéo nhanh hơn 41%",
      tag: "Chuyển động 2D",
      explain: "Không nhân delta làm game chạy nhanh gấp đôi trên màn hình 144Hz; không normalize làm đi chéo có độ dài √2 ≈ 1.414.",
      bad: `position.x += Input.get_axis("left","right") * 5\nposition.y += Input.get_axis("up","down") * 5`,
      good: `var dir := Input.get_vector("left", "right", "up", "down")\nvelocity = dir * speed\nmove_and_slide()`
    },
    {
      title: "4. Sửa CollisionShape2D trong Signal va chạm làm Godot báo lỗi đỏ",
      tag: "Physics Server",
      explain: "Không được tắt CollisionShape2D trực tiếp khi Physics đang tính toán va chạm; phải dùng set_deferred() hoặc queue_free()!",
      bad: `func _on_body_entered(body):\n\t$CollisionShape2D.disabled = true # BAO LOI!`,
      good: `func _on_body_entered(body):\n\t$CollisionShape2D.set_deferred("disabled", true)\n\tqueue_free()`
    },
    {
      title: "5. Lỗi xoay nhân vật 2D bằng rotation = 90 thay vì Radian",
      tag: "Toán học",
      explain: "rotation dùng Radian (2π ≈ 6.28 là 1 vòng). Gán 90 tương đương xoay hơn 14 vòng!",
      bad: `rotation = 90`,
      good: `rotation_degrees = 90\n# Hoac: rotation = deg_to_rad(90)`
    },
    {
      title: "6. Quên Local to Scene trên ShaderMaterial / Resource",
      tag: "Shader & Resource",
      explain: "Mọi Resource trong Godot đều dùng chung bộ nhớ giữa các bản sao! Đánh 1 con Slime nhưng cả bầy Slime cùng nhấp nháy trắng!",
      bad: `# Chinh shader_parameter khi Resource dang dung chung`,
      good: `# Bat Resource -> Local to Scene = true trong Inspector\n$Sprite2D.material.set_shader_parameter("flash", 1.0)`
    },
    {
      title: "7. Lưu file Save Game vào res:// thay vì user://",
      tag: "Save/Load",
      explain: "res:// bị khóa chỉ-đọc sau khi đóng gói game ra file .exe / APK! Mọi dữ liệu người chơi bắt buộc ghi vào user://.",
      bad: `FileAccess.open("res://save.json", FileAccess.WRITE)`,
      good: `FileAccess.open("user://save.json", FileAccess.WRITE)`
    },
    {
      title: "8. Nhầm dấu trọng lực & hướng tiến giữa 2D và 3D",
      tag: "2D vs 3D",
      explain: "Trong 2D: +Y hướng XUỐNG (trọng lực +=, nhảy âm). Trong 3D: +Y hướng LÊN (trọng lực -=, nhảy dương) và hướng tới là -Z!",
      bad: `# Trong CharacterBody3D:\nvelocity.y += gravity * delta # Nhan vat bay len troi!`,
      good: `# Trong CharacterBody3D:\nvelocity.y -= gravity * delta\nvar forward = -transform.basis.z`
    }
  ];

  global.BUG_GUIDE = BUG_GUIDE;
})(window);
