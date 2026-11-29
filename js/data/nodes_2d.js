/* =========================================================
   Complete Godot 4 Node2D Encyclopedia (55 Nodes)
   Covers EVERY built-in Node2D subclass + essential 2D companions
   ========================================================= */
(function (global) {
  "use strict";

  const NODES_2D = [
    // --- CORE & TRANSFORM ---
    {
      name: "Node2D",
      dim: "2D",
      category: "Cốt lõi",
      inherits: ["Object", "Node", "CanvasItem", "Node2D"],
      summary: "Node gốc của mọi đối tượng có vị trí (X, Y), góc xoay và tỉ lệ trong không gian 2D.",
      whenToUse: "Dùng làm Node cha gom nhóm các Node con, hoặc làm root cho Scene trang trí, vật phẩm, trình quản lý không gian 2D.",
      pitfall: "Trục Y trong 2D hướng XUỐNG DƯỚI; thuộc tính rotation dùng Radian (muốn dùng Độ hãy dùng rotation_degrees).",
      props: [
        ["position", "Vector2", "Vị trí tương đối so với Node cha"],
        ["global_position", "Vector2", "Vị trí thực trên thế giới game"],
        ["rotation / rotation_degrees", "float", "Góc xoay (Radian / Độ)"],
        ["scale", "Vector2", "Hệ số phóng to/thu nhỏ (mặc định (1, 1))"],
        ["skew", "float", "Độ nghiêng xéo (Shear) của hệ tọa độ"],
        ["z_index / y_sort_enabled", "int / bool", "Thứ tự vẽ chồng lớp & tự sắp xếp theo chiều cao Y"]
      ],
      signals: ["draw", "visibility_changed"],
      methods: ["look_at(point)", "to_local(global_point)", "to_global(local_point)", "translate(offset)", "rotate(radians)"],
      code: `extends Node2D\n\nfunc _process(delta: float) -> void:\n\tlook_at(get_global_mouse_position())`,
      simId: "scene_transform"
    },
    {
      name: "Marker2D",
      dim: "2D",
      category: "Cốt lõi",
      inherits: ["Node", "CanvasItem", "Node2D", "Marker2D"],
      summary: "Điểm đánh dấu 2D có hình chữ thập hiển thị rõ trong Editor (không hiện khi chạy game).",
      whenToUse: "Đặt làm đầu nòng súng (Muzzle) để sinh đạn, điểm hồi sinh (SpawnPoint), hoặc điểm neo camera.",
      pitfall: "Nhớ đọc marker.global_position khi sinh viên đạn thay vì marker.position (vì position chỉ là khoảng cách so với cây súng).",
      props: [
        ["gizmo_extents", "float", "Độ dài nét chữ thập hiển thị trong Editor"]
      ],
      signals: [],
      methods: ["get_global_transform()"],
      code: `var bullet = BulletScene.instantiate()\nbullet.global_position = $MuzzleMarker2D.global_position\nget_tree().current_scene.add_child(bullet)`,
      simId: "scene_transform"
    },
    {
      name: "RemoteTransform2D",
      dim: "2D",
      category: "Cốt lõi",
      inherits: ["Node", "CanvasItem", "Node2D", "RemoteTransform2D"],
      summary: "Đẩy tọa độ, góc xoay và tỉ lệ của chính nó sang một Node2D khác nằm ở bất kỳ đâu trong Scene Tree.",
      whenToUse: "Cho Camera2D (đặt ở ngoài) đi theo Player mà không bị phá vỡ khi Player bị xóa (queue_free), hoặc gắn bóng đổ riêng layer.",
      pitfall: "Nếu quên tắt update_rotation hoặc update_scale khi gắn Camera, Camera sẽ bị lật ngược khi nhân vật xoay!",
      props: [
        ["remote_path", "NodePath", "Đường dẫn tới Node2D nhận biến đổi"],
        ["use_global_coordinates", "bool", "Đồng bộ tọa độ Global thay vì Local"],
        ["update_position / rotation / scale", "bool", "Bật tắt từng thành phần muốn đẩy sang"]
      ],
      signals: [],
      methods: ["force_update_cache()"],
      code: `$RemoteTransform2D.remote_path = $"/root/World/Camera2D".get_path()`,
      simId: "scene_transform"
    },
    {
      name: "BackBufferCopy",
      dim: "2D",
      category: "Cốt lõi",
      inherits: ["Node", "CanvasItem", "Node2D", "BackBufferCopy"],
      summary: "Sao chép vùng màn hình đã vẽ phía sau vào bộ đệm để Shader 2D đọc được pixel nền.",
      whenToUse: "Khi làm hiệu ứng kính lúp, khúc xạ mặt nước, mờ nhòe nền (Blur) cho các Shader dùng hint_screen_texture.",
      pitfall: "Chỉ đặt Copy Mode = Rect khi chỉ cần đọc một vùng nhỏ để tránh tốn băng thông GPU.",
      props: [
        ["copy_mode", "CopyMode", "Disabled / Rect / Viewport"],
        ["rect", "Rect2", "Vùng hình chữ nhật cần sao chép màn hình"]
      ],
      signals: [],
      methods: [],
      code: `# Trong Shader gan tren Sprite con cua BackBufferCopy:\n# uniform sampler2D SCREEN_TEXTURE : hint_screen_texture;`,
      simId: "shader_editor_lab"
    },

    // --- VISUALS & SPRITES ---
    {
      name: "Sprite2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "Sprite2D"],
      summary: "Node phổ biến nhất để hiển thị hình ảnh 2D hoặc cắt ô từ Spritesheet.",
      whenToUse: "Hiển thị nhân vật, đồ vật, icon trong thế giới 2D hoặc ảnh nền tĩnh.",
      pitfall: "Nếu ảnh Pixel Art bị mờ nhòe, vào Texture -> Filter chọn 'Nearest' (hoặc chỉnh mặc định trong Project Settings).",
      props: [
        ["texture", "Texture2D", "Tệp hình ảnh (.png, .webp, .svg)"],
        ["flip_h / flip_v", "bool", "Lật ảnh ngang hoặc dọc không làm đổi hướng con"],
        ["hframes / vframes / frame", "int", "Chia lưới Spritesheet và chọn ô frame hiện tại"],
        ["offset / centered", "Vector2 / bool", "Dịch tâm vẽ ảnh (rất quan trọng khi dùng Y-Sort)"],
        ["region_enabled / region_rect", "bool / Rect2", "Cắt một vùng nhỏ từ ảnh Atlas lớn"]
      ],
      signals: ["frame_changed", "texture_changed"],
      methods: ["get_rect()", "is_pixel_opaque(pos)"],
      code: `$Sprite2D.flip_h = velocity.x < 0\n$Sprite2D.frame = 2`,
      simId: "animation_timeline"
    },
    {
      name: "AnimatedSprite2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "AnimatedSprite2D"],
      summary: "Phát hoạt ảnh 2D theo từng khung hình thông qua tài nguyên SpriteFrames.",
      whenToUse: "Tạo nhanh animation Idle, Run, Jump, Explosion cho nhân vật/quái mà không cần setup AnimationPlayer.",
      pitfall: "Không điều khiển được thuộc tính của Node khác (như bật/tắt CollisionShape2D theo frame). Muốn làm việc đó hãy kết hợp AnimationPlayer hoặc bắt signal frame_changed!",
      props: [
        ["sprite_frames", "SpriteFrames", "Danh sách các animation và các frame ảnh"],
        ["animation", "StringName", "Tên animation đang chọn"],
        ["speed_scale", "float", "Tốc độ phát nhanh/chậm (1.0 là bình thường)"],
        ["flip_h / flip_v", "bool", "Lật hướng hoạt ảnh"]
      ],
      signals: ["animation_finished", "animation_looped", "frame_changed"],
      methods: ["play(name)", "play_backwards(name)", "pause()", "stop()", "is_playing()"],
      code: `$AnimatedSprite2D.play("attack")\nawait $AnimatedSprite2D.animation_finished\n$AnimatedSprite2D.play("idle")`,
      simId: "animation_timeline"
    },
    {
      name: "Polygon2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "Polygon2D"],
      summary: "Vẽ đa giác 2D bất kỳ có thể tô màu, dán texture, gán màu từng đỉnh và biến dạng theo xương Skeleton2D.",
      whenToUse: "Làm địa hình mềm, nhân vật cắt ghép uốn dẻo (2D mesh deformation), vùng ánh sáng giả hoặc vùng chọn.",
      pitfall: "Khi dán Texture lên Polygon2D nhớ bật Texture Repeat hoặc chỉnh UV chính xác nếu không ảnh sẽ bị kéo giãn.",
      props: [
        ["polygon", "PackedVector2Array", "Danh sách tọa độ các đỉnh đa giác"],
        ["color", "Color", "Màu phủ toàn bộ đa giác"],
        ["texture / uv", "Texture2D / PackedVector2Array", "Hình ảnh và tọa độ UV ánh xạ"],
        ["skeleton", "NodePath", "Liên kết tới Skeleton2D để uốn theo xương"]
      ],
      signals: [],
      methods: ["get_bone_weights(index)", "set_bone_weights(index, weights)"],
      code: `$Polygon2D.polygon = PackedVector2Array([Vector2(0,0), Vector2(60,0), Vector2(30,50)])`,
      simId: "scene_transform"
    },
    {
      name: "Line2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "Line2D"],
      summary: "Vẽ đường gấp khúc 2D có độ dày thay đổi theo Curve, dải màu Gradient và bo góc.",
      whenToUse: "Làm đường tia laser, vệt chém kiếm (Trail), dây câu, dây leo hoặc đường ngắm dự đoán quỹ đạo đạn!",
      pitfall: "Để làm Trail đi theo vật thể đang bay, nhớ bật top_level = true trên Line2D để các điểm cũ không bị dịch chuyển theo Node cha!",
      props: [
        ["points", "PackedVector2Array", "Các điểm tạo nên đường thẳng"],
        ["width / width_curve", "float / Curve", "Độ dày nét vẽ và biểu đồ thuôn nhọn"],
        ["gradient", "Gradient", "Chuyển sắc dọc theo chiều dài đường"],
        ["joint_mode / begin_cap_mode", "Enum", "Bo tròn góc nối và đầu mút"]
      ],
      signals: [],
      methods: ["add_point(position, index)", "remove_point(index)", "clear_points()"],
      code: `$Line2D.add_point(global_position)\nif $Line2D.get_point_count() > 20:\n\t$Line2D.remove_point(0)`,
      simId: "vector_movement"
    },
    {
      name: "MeshInstance2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "MeshInstance2D"],
      summary: "Hiển thị một 2D Mesh (như QuadMesh, SphereMesh, ArrayMesh) trong không gian 2D.",
      whenToUse: "Khi bạn tạo hình học 2D tùy chỉnh bằng code (SurfaceTool / ArrayMesh) cần hiệu năng cao hơn hàm _draw().",
      pitfall: "Không tự tạo va chạm — cần thêm StaticBody2D/CollisionShape2D riêng nếu muốn cản nhân vật.",
      props: [
        ["mesh", "Mesh", "Tài nguyên hình học 2D"],
        ["texture", "Texture2D", "Texture phủ lên Mesh"]
      ],
      signals: ["texture_changed"],
      methods: [],
      code: `var q = QuadMesh.new()\nq.size = Vector2(64, 64)\n$MeshInstance2D.mesh = q`,
      simId: "scene_transform"
    },
    {
      name: "MultiMeshInstance2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "MultiMeshInstance2D"],
      summary: "Vẽ hàng nghìn (hoặc hàng chục nghìn) Mesh 2D giống nhau chỉ bằng 1 Draw Call GPU duy nhất.",
      whenToUse: "Làm cánh đồng cỏ đung đưa, bầy đom đóm, mưa đạn Bullet-Hell, đám đông quái vật siêu đông.",
      pitfall: "Không phù hợp nếu mỗi vật thể cần Y-Sort đan xen riêng lẻ với nhân vật ở từng pixel (vì cả MultiMesh vẽ chung 1 lượt).",
      props: [
        ["multimesh", "MultiMesh", "Chứa mesh mẫu, instance_count và ma trận Transform2D từng bản sao"],
        ["texture", "Texture2D", "Texture dùng chung cho toàn bộ các bản sao"]
      ],
      signals: ["texture_changed"],
      methods: ["multimesh.set_instance_transform_2d(index, xform)"],
      code: `var mm = $MultiMeshInstance2D.multimesh\nmm.instance_count = 1000\nfor i in 1000:\n\tmm.set_instance_transform_2d(i, Transform2D(0, Vector2(i * 4, 0)))`,
      simId: "pooling_multimesh_lab"
    },
    {
      name: "TileMapLayer",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "TileMapLayer"],
      summary: "Node chuẩn mới của Godot 4.3+ để vẽ bản đồ gạch (TileMap), hỗ trợ Auto-tile Terrain, Physics, Navigation và Y-Sort.",
      whenToUse: "Xây dựng mọi màn chơi 2D (nền đất, tường hầm ngục, mái nhà) — tạo mỗi lớp thành một Node TileMapLayer riêng.",
      pitfall: "Ở Godot 4.3+, hãy dùng nhiều Node TileMapLayer thay vì Node TileMap cũ đã bị đánh dấu Deprecated!",
      props: [
        ["tile_set", "TileSet", "Bộ gạch chứa Texture, Collision, Navigation, Terrain"],
        ["y_sort_origin", "int", "Dịch điểm Y-Sort của toàn lớp gạch"],
        ["collision_enabled / navigation_enabled", "bool", "Bật tắt va chạm & tìm đường cho lớp này"]
      ],
      signals: ["changed"],
      methods: ["set_cell(coords, source_id, atlas_coords)", "get_cell_tile_data(coords)", "local_to_map(pos)", "map_to_local(coords)"],
      code: `var cell = $TileMapLayer.local_to_map(player.global_position)\nvar tile_data = $TileMapLayer.get_cell_tile_data(cell)`,
      simId: "tilemap_ysort"
    },
    {
      name: "TileMap",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "TileMap"],
      summary: "Node TileMap đa lớp kiểu cũ (Godot 4.0–4.2). Đã bị thay thế bởi TileMapLayer từ Godot 4.3 trở đi.",
      whenToUse: "Chỉ gặp khi mở dự án Godot 4.0–4.2 cũ. Với dự án mới, luôn chọn TileMapLayer!",
      pitfall: "Không nên dùng cho dự án Godot 4.3+ mới; có nút chuyển đổi tự động sang TileMapLayer ngay trong Editor.",
      props: [
        ["tile_set", "TileSet", "Tài nguyên bộ gạch dùng chung"]
      ],
      signals: ["changed"],
      methods: ["set_cell(layer, coords, source_id, atlas_coords)"],
      code: `# Khuyen nghi dung TileMapLayer thay cho TileMap trong Godot 4.3+`,
      simId: "tilemap_ysort"
    },
    {
      name: "Parallax2D",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "Parallax2D"],
      summary: "Node cuộn nền chiều sâu hiện đại (Godot 4.3+) thay thế cho cặp ParallaxBackground + ParallaxLayer cũ.",
      whenToUse: "Làm bầu trời, dãy núi xa, hàng cây gần trôi với tốc độ khác nhau khi Camera2D di chuyển, hoặc cuộn lặp vô tận (repeat_size).",
      pitfall: "Khi muốn lặp vô tận theo chiều ngang, đặt repeat_size.x đúng bằng chiều rộng bức ảnh (nhân với scale nếu có)!",
      props: [
        ["scroll_scale", "Vector2", "Tỉ lệ tốc độ cuộn (0.2 = xa tít, 1.0 = bằng Camera)"],
        ["repeat_size", "Vector2", "Kích thước lặp vô tận tự động"],
        ["autoscroll", "Vector2", "Tự động trôi (mây bay, thác nước) kể cả khi Camera đứng yên"],
        ["repeat_times", "int", "Số lần nhân bản gạch lặp che kín màn hình lớn"]
      ],
      signals: [],
      methods: [],
      code: `$CloudParallax2D.autoscroll = Vector2(-25, 0)\n$CloudParallax2D.repeat_size = Vector2(1280, 0)`,
      simId: "tilemap_ysort"
    },
    {
      name: "ParallaxBackground",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasLayer", "ParallaxBackground"],
      summary: "Node nền Parallax cổ điển (kết hợp cùng ParallaxLayer con). Vẫn chạy tốt nhưng Parallax2D mới gọn hơn.",
      whenToUse: "Dùng trong các dự án Godot 4.0–4.2 hoặc khi cần vẽ tách hẳn vào một CanvasLayer âm (-100) phía sau.",
      pitfall: "Phải đặt ParallaxLayer làm con trực tiếp của ParallaxBackground mới hoạt động.",
      props: [
        ["scroll_base_scale", "Vector2", "Hệ số tốc độ gốc cho toàn bộ các lớp con"],
        ["scroll_ignore_camera_zoom", "bool", "Không bị zoom theo Camera2D"]
      ],
      signals: [],
      methods: [],
      code: `$ParallaxBackground.scroll_offset.x -= 40 * delta`,
      simId: "tilemap_ysort"
    },
    {
      name: "ParallaxLayer",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "ParallaxLayer"],
      summary: "Một lớp hình ảnh con bên trong ParallaxBackground (tốc độ motion_scale & lặp motion_mirroring).",
      whenToUse: "Chứa Sprite2D của mây, núi, rừng cây đặt dưới ParallaxBackground.",
      pitfall: "motion_mirroring phải lớn hơn hoặc bằng chiều rộng màn hình (Viewport) nếu không sẽ bị hở khoảng trống khi lặp!",
      props: [
        ["motion_scale", "Vector2", "Tốc độ cuộn tương đối (0.0 đến 1.0+)"],
        ["motion_mirroring", "Vector2", "Kích thước lặp lại bức ảnh"]
      ],
      signals: [],
      methods: [],
      code: `$ParallaxLayer.motion_scale = Vector2(0.3, 0.3)`,
      simId: "tilemap_ysort"
    },
    {
      name: "CanvasGroup",
      dim: "2D",
      category: "Hình ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "CanvasGroup"],
      summary: "Gộp nhiều Node con 2D thành 1 lớp vẽ duy nhất trước khi áp dụng độ mờ (Alpha) hoặc Shader.",
      whenToUse: "Khi bạn có nhân vật ghép từ nhiều bộ phận (tay, chân, đầu) và muốn làm nhân vật mờ đi 50% (modulate.a = 0.5) hoặc viền Outline bao quanh cả người mà các khớp không bị lộ chồng mờ lên nhau!",
      pitfall: "Mỗi CanvasGroup tốn 1 lượt vẽ vào Texture đệm, nên chỉ dùng cho các nhóm thực sự cần gộp Alpha/Shader.",
      props: [
        ["fit_margin / clear_margin", "float", "Phần lề mở rộng bao quanh để không bị cắt mất hiệu ứng viền"],
        ["use_mipmaps", "bool", "Tạo mipmap khi thu nhỏ nhóm"]
      ],
      signals: [],
      methods: [],
      code: `# Giam Alpha cua ca nhan vat ghep nhieu Sprite ma khong bi lo khop noi:\n$CanvasGroup.self_modulate.a = 0.5`,
      simId: "shader_editor_lab"
    },

    // --- PHYSICS & COLLISIONS ---
    {
      name: "CollisionObject2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "CanvasItem", "Node2D", "CollisionObject2D"],
      summary: "Lớp cha trừu tượng của cả Area2D và PhysicsBody2D — chứa hệ thống Collision Layer/Mask và Mouse Pickable.",
      whenToUse: "Không thêm trực tiếp vào Scene; hãy dùng các lớp con (Area2D, CharacterBody2D, RigidBody2D, StaticBody2D).",
      pitfall: "Mọi lớp con đều cần CollisionShape2D hoặc CollisionPolygon2D đi kèm và cấu hình Layer/Mask đúng.",
      props: [
        ["collision_layer", "int (Bitmask)", "Các lớp vật lý mà đối tượng này ĐỨNG Ở ĐÓ"],
        ["collision_mask", "int (Bitmask)", "Các lớp vật lý mà đối tượng này QUÉT / VA CHẠM"],
        ["input_pickable", "bool", "Cho phép nhận sự kiện mouse_entered / input_event"]
      ],
      signals: ["mouse_entered", "mouse_exited", "input_event"],
      methods: ["set_collision_layer_value(layer_number, value)", "set_collision_mask_value(layer_number, value)"],
      code: `set_collision_mask_value(2, false) # Tat va cham voi Layer 2`,
      simId: "collision_editor_lab"
    },
    {
      name: "Area2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "Area2D"],
      summary: "Vùng cảm biến 2D phát hiện vật thể đi vào/ra (không cản trở di chuyển), dùng làm Hitbox, Hurtbox, Coin, Vùng trọng lực.",
      whenToUse: "Nhặt xu, vùng sát thương kiếm chém, bẫy gai, vùng chuyển màn chơi, vùng nước làm giảm trọng lực.",
      pitfall: "Tín hiệu body_entered chỉ bắt PhysicsBody2D; nếu muốn 2 Area2D (Hitbox & Hurtbox) đụng nhau phải dùng area_entered!",
      props: [
        ["monitoring", "bool", "Bật để phát hiện đối tượng khác đi vào"],
        ["monitorable", "bool", "Bật để các Area2D khác có thể phát hiện thấy nó"],
        ["gravity_space_override", "SpaceOverride", "Ghi đè trọng lực/lực cản trong vùng (VD: hồ nước, gió)"]
      ],
      signals: ["body_entered(body)", "body_exited(body)", "area_entered(area)", "area_exited(area)"],
      methods: ["get_overlapping_bodies()", "get_overlapping_areas()", "has_overlapping_bodies()"],
      code: `func _on_area_entered(area: Area2D) -> void:\n\tif area.is_in_group("hitbox"):\n\t\ttake_damage(area.damage)`,
      simId: "hitbox_hurtbox_lab"
    },
    {
      name: "PhysicsBody2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "PhysicsBody2D"],
      summary: "Lớp cha trừu tượng của các vật thể rắn có tính toán va chạm vật lý (StaticBody2D, AnimatableBody2D, RigidBody2D, CharacterBody2D).",
      whenToUse: "Hiểu tính năng dùng chung add_collision_exception_with(node) để tạm cho 2 vật đi xuyên qua nhau.",
      pitfall: "Không tạo trực tiếp PhysicsBody2D; luôn chọn 1 trong 4 lớp con cụ thể bên dưới.",
      props: [],
      signals: [],
      methods: ["add_collision_exception_with(body)", "remove_collision_exception_with(body)", "move_and_collide(motion)"],
      code: `# Cho vien dan bo qua chinh chu nhan ban ra:\nadd_collision_exception_with(shooter_body)`,
      simId: "platformer_physics"
    },
    {
      name: "StaticBody2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "PhysicsBody2D", "StaticBody2D"],
      summary: "Vật thể rắn đứng yên bất động (tường, sàn nhà, chướng ngại vật cố định), tiêu tốn cực ít hiệu năng.",
      whenToUse: "Làm tường, nền đất, trần nhà, các tảng đá cố định.",
      pitfall: "KHÔNG dùng StaticBody2D làm sàn di chuyển — nhân vật đứng trên đó sẽ không tự đi theo! Hãy dùng AnimatableBody2D.",
      props: [
        ["constant_linear_velocity", "Vector2", "Tạo băng chuyền (Conveyor belt) đẩy vật trên bề mặt mà thân không di chuyển"],
        ["physics_material_override", "PhysicsMaterial", "Chỉnh độ ma sát (friction) và độ nảy (bounce)"]
      ],
      signals: [],
      methods: [],
      code: `# Tao bang chuyen day nhan vat sang phai:\n$ConveyorStaticBody.constant_linear_velocity = Vector2(120, 0)`,
      simId: "four_bodies_arena"
    },
    {
      name: "AnimatableBody2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "PhysicsBody2D", "StaticBody2D", "AnimatableBody2D"],
      summary: "Vật thể rắn chuyển động theo AnimationPlayer hoặc code mà vẫn đẩy mượt mà CharacterBody2D đứng trên nó.",
      whenToUse: "Thang máy, sàn bay qua lại, cửa đóng mở, cối xay xoay tròn có thể đứng lên.",
      pitfall: "Bật sync_to_physics = true khi điều khiển nó bằng AnimationPlayer hoặc Tween để vật lý khớp với hình ảnh.",
      props: [
        ["sync_to_physics", "bool", "Đồng bộ biến đổi vị trí vào bước tính vật lý (mặc định true)"]
      ],
      signals: [],
      methods: [],
      code: `func _physics_process(delta: float) -> void:\n\tposition.x = 300 + sin(Time.get_ticks_msec() * 0.002) * 100`,
      simId: "four_bodies_arena"
    },
    {
      name: "RigidBody2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "PhysicsBody2D", "RigidBody2D"],
      summary: "Vật thể chịu mô phỏng vật lý thực 100% (trọng lực, lực đẩy, mô-men xoắn, va đập nảy tung).",
      whenToUse: "Thùng gỗ đẩy được, quả bóng nảy, mảnh vỡ vụ nổ, đạn pháo rơi theo parabol, game Angry Birds.",
      pitfall: "Không gán position hoặc velocity trực tiếp mỗi frame! Hãy dùng apply_central_impulse(), apply_force(), hoặc _integrate_forces().",
      props: [
        ["mass / gravity_scale", "float", "Khối lượng và hệ số nhân trọng lực"],
        ["linear_velocity / angular_velocity", "Vector2 / float", "Vận tốc tịnh tiến và vận tốc xoay"],
        ["lock_rotation", "bool", "Khóa không cho vật tự xoay lộn nhào"],
        ["contact_monitor / max_contacts_reported", "bool / int", "Phải bật nếu muốn dùng signal body_entered!"]
      ],
      signals: ["body_entered(body)", "body_exited(body)", "sleeping_state_changed"],
      methods: ["apply_central_impulse(impulse)", "apply_impulse(impulse, pos)", "apply_central_force(force)"],
      code: `func _on_explosion(force_vec: Vector2) -> void:\n\tapply_central_impulse(force_vec)`,
      simId: "four_bodies_arena"
    },
    {
      name: "CharacterBody2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "PhysicsBody2D", "CharacterBody2D"],
      summary: "Node tiêu chuẩn cho Player và NPC 2D: trượt mượt dọc tường và dốc bằng velocity + move_and_slide().",
      whenToUse: "Tất cả nhân vật chính, quái vật đi bộ, nhảy Platformer, di chuyển Top-Down.",
      pitfall: "Với game Top-Down (nhìn từ trên xuống), nhớ đổi Motion Mode trong Inspector từ 'Grounded' sang 'Floating' để is_on_wall() không bị nhầm với sàn!",
      props: [
        ["velocity", "Vector2", "Vận tốc hiện tại (pixel/giây) dùng cho move_and_slide()"],
        ["motion_mode", "MotionMode", "Grounded (Platformer) hoặc Floating (Top-Down / Bay)"],
        ["floor_max_angle", "float", "Góc dốc tối đa vẫn tính là sàn đi bộ được (mặc định 45°)"],
        ["floor_snap_length", "float", "Bám sát dốc xuống để không bị nảy tưng"]
      ],
      signals: [],
      methods: ["move_and_slide()", "is_on_floor()", "is_on_wall()", "is_on_ceiling()", "get_floor_normal()", "get_slide_collision(idx)"],
      code: `func _physics_process(delta: float) -> void:\n\tvelocity = Input.get_vector("left","right","up","down") * 220\n\tmove_and_slide()`,
      simId: "platformer_physics"
    },
    {
      name: "PhysicalBone2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node2D", "CollisionObject2D", "PhysicsBody2D", "RigidBody2D", "PhysicalBone2D"],
      summary: "Xương vật lý tự động điều khiển xương Bone2D của Skeleton2D để tạo hiệu ứng ragdoll 2D.",
      whenToUse: "Làm nhân vật 2D gục ngã mềm nhũn theo vật lý (ragdoll) hoặc tóc/áo choàng đung đưa theo trọng lực.",
      pitfall: "Cần gắn bên trong Skeleton2D và liên kết đúng bone_nodepath tới Bone2D tương ứng.",
      props: [
        ["bone2d_nodepath", "NodePath", "Đường dẫn tới Bone2D được điều khiển"],
        ["simulate_physics", "bool", "Bật tắt mô phỏng vật lý ragdoll"]
      ],
      signals: [],
      methods: ["is_simulating_physics()"],
      code: `$Skeleton2D/PhysicalBone2D.simulate_physics = true`,
      simId: "scene_transform"
    },
    {
      name: "CollisionShape2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "CanvasItem", "Node2D", "CollisionShape2D"],
      summary: "Cung cấp hình dạng hình học (Shape2D) cho Area2D hoặc PhysicsBody2D cha.",
      whenToUse: "Bắt buộc phải có bên dưới mọi Area2D và PhysicsBody2D (nếu không dùng CollisionPolygon2D).",
      pitfall: "KHÔNG BAO GIỜ scale CollisionShape2D bằng scale không đều (VD scale(2, 1)) — hãy chỉnh trực tiếp Size / Radius trên tài nguyên Shape! Khi bật/tắt trong hàm signal va chạm, dùng set_deferred('disabled', true)!",
      props: [
        ["shape", "Shape2D", "RectangleShape2D, CircleShape2D, CapsuleShape2D, SegmentShape2D, WorldBoundaryShape2D"],
        ["disabled", "bool", "Tạm tắt vùng va chạm"],
        ["one_way_collision", "bool", "Tạo bệ nhảy 1 chiều (nhảy từ dưới xuyên lên đứng được)"]
      ],
      signals: [],
      methods: [],
      code: `# Tat va cham an toan ben trong ham Signal:\n$CollisionShape2D.set_deferred("disabled", true)`,
      simId: "collision_editor_lab"
    },
    {
      name: "CollisionPolygon2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "CanvasItem", "Node2D", "CollisionPolygon2D"],
      summary: "Tạo vùng va chạm đa giác tự do gồm nhiều đỉnh cho địa hình phức tạp.",
      whenToUse: "Làm vách đá nghiêng, sườn đồi gồ ghề hoặc hình dạng vật thể không giống hình chữ nhật/tròn.",
      pitfall: "Chỉ dùng khi thực sự cần hình phức tạp; với nhân vật hoặc đạn, CollisionShape2D (Circle/Capsule) luôn nhanh và ít lỗi hơn.",
      props: [
        ["polygon", "PackedVector2Array", "Các đỉnh tạo thành vùng va chạm"],
        ["build_mode", "BuildMode", "Solids (đặc ruột) hoặc Segments (chỉ viền ngoài)"],
        ["disabled / one_way_collision", "bool", "Tạm tắt hoặc cho phép nhảy xuyên 1 chiều"]
      ],
      signals: [],
      methods: [],
      code: `$CollisionPolygon2D.set_deferred("disabled", true)`,
      simId: "collision_editor_lab"
    },
    {
      name: "RayCast2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "CanvasItem", "Node2D", "RayCast2D"],
      summary: "Bắn một tia thẳng vô hình để phát hiện vật thể đầu tiên chạm phải, điểm chạm và pháp tuyến bề mặt.",
      whenToUse: "Kiểm tra tầm nhìn địch qua tường, phát hiện mép vực, súng laser tức thời (Hitscan), dò mặt đất.",
      pitfall: "Godot 4 đổi 'cast_to' thành 'target_position'! Nếu mới xoay hoặc đổi target_position trong code, gọi force_raycast_update() trước khi đọc kết quả.",
      props: [
        ["target_position", "Vector2", "Điểm đích của tia so với gốc Node (mặc định (0, 50))"],
        ["enabled", "bool", "Bật/tắt quét tia mỗi physics tick"],
        ["collide_with_areas / collide_with_bodies", "bool", "Cho phép tia chạm vào Area2D hay PhysicsBody2D"],
        ["hit_from_inside", "bool", "Bắt va chạm kể cả khi điểm đầu tia nằm lọt bên trong vật thể"]
      ],
      signals: [],
      methods: ["is_colliding()", "get_collider()", "get_collision_point()", "get_collision_normal()", "force_raycast_update()"],
      code: `if $RayCast2D.is_colliding():\n\tvar hit_pos = $RayCast2D.get_collision_point()`,
      simId: "raycast_ai"
    },
    {
      name: "ShapeCast2D",
      dim: "2D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "CanvasItem", "Node2D", "ShapeCast2D"],
      summary: "Quét cả một khối Shape2D (tròn, chữ nhật...) dọc theo một đoạn đường — phiên bản 'mập' của RayCast2D.",
      whenToUse: "Kiểm tra xem phía trên đầu nhân vật có khoảng trống để đứng dậy từ tư thế cúi không, hoặc quét vùng chém/tia năng lượng lớn.",
      pitfall: "Tốn CPU hơn RayCast2D một chút, nên đặt max_results nhỏ gọn (VD 4-8) nếu không cần liệt kê quá nhiều vật.",
      props: [
        ["shape", "Shape2D", "Hình khối được quét dọc theo target_position"],
        ["target_position", "Vector2", "Khoảng cách dịch chuyển của khối quét"],
        ["max_results", "int", "Số lượng kết quả va chạm tối đa trả về"]
      ],
      signals: [],
      methods: ["is_colliding()", "get_collision_count()", "get_collider(index)", "force_shapecast_update()"],
      code: `if $ShapeCast2D.is_colliding():\n\tfor i in $ShapeCast2D.get_collision_count():\n\t\tprint($ShapeCast2D.get_collider(i).name)`,
      simId: "raycast_ai"
    },

    // --- JOINTS ---
    {
      name: "Joint2D",
      dim: "2D",
      category: "Khớp nối (Joint)",
      inherits: ["Node", "CanvasItem", "Node2D", "Joint2D"],
      summary: "Lớp cha trừu tượng của các khớp nối vật lý giữa 2 PhysicsBody2D.",
      whenToUse: "Dùng thông qua 3 lớp con: PinJoint2D, DampedSpringJoint2D, GrooveJoint2D.",
      pitfall: "Cả node_a và node_b phải trỏ tới PhysicsBody2D (thường là RigidBody2D hoặc StaticBody2D làm điểm neo).",
      props: [
        ["node_a / node_b", "NodePath", "Hai vật thể vật lý được nối với nhau"],
        ["disable_collision", "bool", "Tắt va chạm trực tiếp giữa A và B để khớp không bị kẹt rung"]
      ],
      signals: [],
      methods: [],
      code: `$PinJoint2D.node_a = $AnchorStaticBody.get_path()\n$PinJoint2D.node_b = $BallRigidBody.get_path()`,
      simId: "collision_editor_lab"
    },
    {
      name: "PinJoint2D",
      dim: "2D",
      category: "Khớp nối (Joint)",
      inherits: ["Node2D", "Joint2D", "PinJoint2D"],
      summary: "Khớp xoay bản lề đóng đinh 2 vật thể lại tại một điểm chung, cho phép xoay tự do quanh chốt.",
      whenToUse: "Dây xích đu đưa, cầu treo nhiều khúc, con lắc, bánh xe gắn vào thân xe.",
      pitfall: "Nếu thấy dây xích bị giãn hoặc rung lắc khi kéo mạnh, tăng softness nhẹ hoặc giảm số đốt xích quá dài.",
      props: [
        ["softness", "float", "Độ mềm dẻo đàn hồi tại chốt (0.0 là cứng tuyệt đối)"],
        ["motor_enabled / motor_target_velocity", "bool / float", "Biến khớp thành động cơ tự quay (bánh xe tự chạy!)"]
      ],
      signals: [],
      methods: [],
      code: `$PinJoint2D.motor_enabled = true\n$PinJoint2D.motor_target_velocity = 4.0`,
      simId: "four_bodies_arena"
    },
    {
      name: "DampedSpringJoint2D",
      dim: "2D",
      category: "Khớp nối (Joint)",
      inherits: ["Node2D", "Joint2D", "DampedSpringJoint2D"],
      summary: "Khớp lò xo nối hai vật thể với độ cứng (stiffness) và độ giảm chấn (damping).",
      whenToUse: "Hệ thống giảm xóc ô tô 2D, cầu nhún, dây thun bắn vật thể, đồ vật lơ lửng đàn hồi.",
      pitfall: "Chú ý thuộc tính length và rest_length nếu không muốn lò xo tự co giật mạnh ngay frame đầu tiên.",
      props: [
        ["length / rest_length", "float", "Chiều dài tối đa và chiều dài nghỉ của lò xo"],
        ["stiffness", "float", "Độ cứng lò xo (càng cao kéo về càng mạnh)"],
        ["damping", "float", "Độ giảm dao động (cao sẽ mau hết rung lắc)"]
      ],
      signals: [],
      methods: [],
      code: `$SpringJoint.stiffness = 35.0\n$SpringJoint.damping = 1.5`,
      simId: "four_bodies_arena"
    },
    {
      name: "GrooveJoint2D",
      dim: "2D",
      category: "Khớp nối (Joint)",
      inherits: ["Node2D", "Joint2D", "GrooveJoint2D"],
      summary: "Khớp thanh trượt giới hạn vật thể B chỉ trượt qua lại trên một rãnh thẳng gắn với vật thể A.",
      whenToUse: "Piston thủy lực, cửa trượt vật lý, bàn đạp nảy theo phương thẳng đứng.",
      pitfall: "Đặt initial_offset sao cho khớp với khoảng cách thực tế giữa A và B lúc bắt đầu.",
      props: [
        ["length", "float", "Độ dài rãnh trượt"],
        ["initial_offset", "float", "Vị trí điểm neo ban đầu của vật B dọc theo rãnh"]
      ],
      signals: [],
      methods: [],
      code: `$GrooveJoint2D.length = 120.0`,
      simId: "four_bodies_arena"
    },

    // --- CAMERA, LIGHT & VISIBILITY ---
    {
      name: "Camera2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "CanvasItem", "Node2D", "Camera2D"],
      summary: "Ống kính quan sát thế giới 2D, hỗ trợ làm mượt (Smoothing), giới hạn mép bản đồ (Limits), Zoom và rung lắc.",
      whenToUse: "Gắn làm con của Player, hoặc đặt độc lập trong Scene Boss Fight để zoom toàn cảnh.",
      pitfall: "Nếu có nhiều Camera2D trong Scene, nhớ gọi camera.make_current() cho camera muốn kích hoạt!",
      props: [
        ["zoom", "Vector2", "Độ phóng đại (Vector2(2, 2) là phóng to gấp đôi cho Pixel Art)"],
        ["offset", "Vector2", "Dịch chuyển tạm khung ngắm (dùng để Screen Shake!)"],
        ["position_smoothing_enabled / speed", "bool / float", "Độ trễ bám đuổi êm mượt"],
        ["limit_left / top / right / bottom", "int", "Chặn Camera không trượt ra khỏi mép bản đồ"]
      ],
      signals: [],
      methods: ["make_current()", "reset_smoothing()", "get_screen_center_position()"],
      code: `$Camera2D.zoom = Vector2(1.5, 1.5)\n$Camera2D.make_current()`,
      simId: "camera2d_lab"
    },
    {
      name: "Light2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "CanvasItem", "Node2D", "Light2D"],
      summary: "Lớp cha trừu tượng của PointLight2D và DirectionalLight2D.",
      whenToUse: "Hiểu cấu hình chung về Light Mask, Blend Mode (Add/Mix/Sub) và Shadow.",
      pitfall: "Nhớ chỉnh Light -> Range -> Item Cull Mask nếu muốn đèn chỉ chiếu sáng nhân vật mà bỏ qua nền trời.",
      props: [
        ["enabled / energy / color", "bool / float / Color", "Bật tắt, cường độ và màu ánh sáng"],
        ["blend_mode", "BlendMode", "Add (cộng sáng rực rỡ) hoặc Mix (pha trộn êm)"],
        ["shadow_enabled", "bool", "Bật tạo bóng đổ kết hợp với LightOccluder2D"]
      ],
      signals: [],
      methods: [],
      code: `$PointLight2D.energy = 1.5`,
      simId: "lighting_2d_lab"
    },
    {
      name: "PointLight2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node2D", "Light2D", "PointLight2D"],
      summary: "Nguồn sáng 2D tỏa ra từ 1 điểm theo Texture (thường là hình tròn mờ hoặc chùm đèn pin), có thể tạo bóng đổ.",
      whenToUse: "Đuốc lửa, phép thuật phát sáng, đèn pha ô tô, mắt quái vật trong hang tối.",
      pitfall: "Bắt buộc phải gán một Texture (VD tạo nhanh GradientTexture2D hình tròn) thì đèn mới phát sáng!",
      props: [
        ["texture", "Texture2D", "Hình dạng vùng sáng (hình tròn, hình nón...)"],
        ["texture_scale", "float", "Phóng to bán kính vùng sáng"],
        ["height", "float", "Độ cao giả lập cho Normal Map 2D"]
      ],
      signals: [],
      methods: [],
      code: `$PointLight2D.texture_scale = 2.0 + sin(t) * 0.1 # Ngon lua nhap nhay`,
      simId: "lighting_2d_lab"
    },
    {
      name: "DirectionalLight2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node2D", "Light2D", "DirectionalLight2D"],
      summary: "Ánh sáng song song toàn bản đồ 2D (như ánh nắng mặt trời hoặc ánh trăng) chiếu theo một góc xoay cố định.",
      whenToUse: "Tạo bóng đổ đồng loạt cho cây cối, nhà cửa theo hướng nắng trong game Top-Down / Isometric.",
      pitfall: "Bật shadow_enabled để các vật có LightOccluder2D đổ bóng dài xuống mặt đất; xoay Node này để đổi hướng nắng.",
      props: [
        ["max_distance", "float", "Độ dài tối đa bóng đổ vươn ra"],
        ["height", "float", "Góc nâng mặt trời (0.0 là hoàng hôn bóng dài, 1.0 là đỉnh đầu)"]
      ],
      signals: [],
      methods: [],
      code: `$DirectionalLight2D.rotation_degrees += 5.0 * delta # Chu ky ngay dem`,
      simId: "lighting_2d_lab"
    },
    {
      name: "LightOccluder2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "CanvasItem", "Node2D", "LightOccluder2D"],
      summary: "Vẽ đường viền đa giác OccluderPolygon2D cản tia sáng từ PointLight2D và DirectionalLight2D để tạo bóng đổ đen.",
      whenToUse: "Gắn lên các bức tường, cột đá, thùng gỗ trong màn chơi có ánh sáng 2D.",
      pitfall: "Nếu đặt LightOccluder2D bao trùm lên chính Sprite của bức tường, tường cũng bị tối theo bóng của chính nó — hãy chỉnh Light Mask hoặc để Occluder nhỏ vào bên trong lõi tường một chút!",
      props: [
        ["occluder", "OccluderPolygon2D", "Đa giác khép kín cản tia sáng"],
        ["occluder_light_mask", "int", "Lớp mặt nạ ánh sáng mà vật này cản"]
      ],
      signals: [],
      methods: [],
      code: `$LightOccluder2D.occluder_light_mask = 1`,
      simId: "lighting_2d_lab"
    },
    {
      name: "CanvasModulate",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "CanvasItem", "Node2D", "CanvasModulate"],
      summary: "Nhuộm màu toàn bộ lớp Canvas hiện tại (thường dùng màu tối để làm ban đêm/hầm ngục cho PointLight2D tỏa sáng).",
      whenToUse: "Chu kỳ ngày - đêm, cảnh hang động tối, làm tối màn hình khi tung tuyệt chiêu.",
      pitfall: "Chỉ cần 1 Node CanvasModulate trong mỗi CanvasLayer. Nhớ giữ UI trên CanvasLayer khác để thanh máu không bị tối thui theo!",
      props: [
        ["color", "Color", "Màu nhân lên toàn bộ không gian 2D"]
      ],
      signals: [],
      methods: [],
      code: `create_tween().tween_property($CanvasModulate, "color", Color("#1b2240"), 2.0)`,
      simId: "lighting_2d_lab"
    },
    {
      name: "GPUParticles2D",
      dim: "2D",
      category: "Hiệu ứng Hạt",
      inherits: ["Node", "CanvasItem", "Node2D", "GPUParticles2D"],
      summary: "Hệ thống hiệu ứng hạt tăng tốc bằng GPU, xử lý mượt hàng nghìn hạt bụi, lửa, tuyết, tia chớp.",
      whenToUse: "Vụ nổ, tia lửa phép thuật, khói bụi bước chân, lá rơi toàn màn hình.",
      pitfall: "Khi làm hiệu ứng bắn 1 lần (one_shot = true) như tia máu lúc trúng đòn, gọi restart() để phát lại và kết nối signal finished để tự xóa!",
      props: [
        ["emitting", "bool", "Đang phát hạt hay không"],
        ["amount", "int", "Số lượng hạt tồn tại đồng thời"],
        ["process_material", "ParticleProcessMaterial", "Quy tắc hướng bay, trọng lực, đổi màu, thu nhỏ"],
        ["one_shot / explosiveness", "bool / float", "Phát 1 lần rồi tắt; explosiveness=1.0 là nổ tung cùng lúc"]
      ],
      signals: ["finished"],
      methods: ["restart()", "emit_particle(...)"],
      code: `$HitParticles.one_shot = true\n$HitParticles.restart()`,
      simId: "lighting_2d_lab"
    },
    {
      name: "CPUParticles2D",
      dim: "2D",
      category: "Hiệu ứng Hạt",
      inherits: ["Node", "CanvasItem", "Node2D", "CPUParticles2D"],
      summary: "Hệ thống hạt tính toán trên CPU — tương thích 100% trên mọi điện thoại/trình duyệt WebGL cũ.",
      whenToUse: "Khi xuất game Web/Mobile máy cấu hình yếu hoặc chỉ cần số lượng hạt ít (< 100 hạt).",
      pitfall: "Không dùng chung ParticleProcessMaterial của GPUParticles2D; các thông số chỉnh trực tiếp trên Inspector của nó (có nút Convert từ GPU sang CPU rất tiện!).",
      props: [
        ["emitting / amount", "bool / int", "Trạng thái phát và số hạt"],
        ["direction / spread / initial_velocity_min", "Vector2 / float", "Hướng và tốc độ phun hạt"],
        ["color_ramp", "Gradient", "Biến đổi màu sắc theo vòng đời hạt"]
      ],
      signals: ["finished"],
      methods: ["restart()"],
      code: `$CPUParticles2D.emitting = true`,
      simId: "lighting_2d_lab"
    },
    {
      name: "VisibleOnScreenNotifier2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "CanvasItem", "Node2D", "VisibleOnScreenNotifier2D"],
      summary: "Phát tín hiệu ngay khi hình chữ nhật của nó lọt vào hoặc rời khỏi khung nhìn Camera.",
      whenToUse: "Tự động xóa (queue_free) viên đạn/kẻ địch bay ra khỏi màn hình, hoặc chỉ cho Boss thức dậy khi người chơi nhìn thấy!",
      pitfall: "Chỉnh hình chữ nhật rect vừa khít kích thước Sprite để không bị biến mất sớm khi mép ảnh vẫn còn trên màn hình.",
      props: [
        ["rect", "Rect2", "Vùng bao kiểm tra hiển thị trên màn hình"]
      ],
      signals: ["screen_entered", "screen_exited"],
      methods: ["is_on_screen()"],
      code: `func _on_screen_exited() -> void:\n\tqueue_free()`,
      simId: "pooling_multimesh_lab"
    },
    {
      name: "VisibleOnScreenEnabler2D",
      dim: "2D",
      category: "Camera & Ánh sáng",
      inherits: ["Node2D", "VisibleOnScreenNotifier2D", "VisibleOnScreenEnabler2D"],
      summary: "Kế thừa VisibleOnScreenNotifier2D và TỰ ĐỘNG tạm dừng (disable) Node cha khi nó nằm ngoài màn hình!",
      whenToUse: "Gắn vào 100 ngọn đuốc, quái vật hay bẫy máy cưa khắp bản đồ lớn để tiết kiệm CPU miễn phí không cần viết dòng code nào!",
      pitfall: "Không gắn lên những con Boss hoặc cơ chế cần vẫn tiếp tục chạy logic khi ở xa người chơi.",
      props: [
        ["enable_mode", "EnableMode", "Inherit (tắt process của cha) hoặc Always/WhenPaused"],
        ["enable_node_path", "NodePath", "Mặc định là '..' (Node cha)"]
      ],
      signals: ["screen_entered", "screen_exited"],
      methods: [],
      code: `# Gan lam con cua Enemy de tu dong ngu dong khi ra khoi man hinh!`,
      simId: "pooling_multimesh_lab"
    },

    // --- PATHS, NAVIGATION, SKELETON & AUDIO ---
    {
      name: "Path2D",
      dim: "2D",
      category: "Đường đi & AI",
      inherits: ["Node", "CanvasItem", "Node2D", "Path2D"],
      summary: "Vẽ đường cong Bézier (Curve2D) làm đường ray cho kẻ địch tuần tra, máy bay hoặc sàn di chuyển.",
      whenToUse: "Kết hợp cùng PathFollow2D làm con để trượt dọc theo đường vẽ sẵn.",
      pitfall: "Path2D chỉ chứa dữ liệu đường cong (vô hình khi chạy game); muốn hiện nét vẽ đường đi hãy chép curve.get_baked_points() sang Line2D.",
      props: [
        ["curve", "Curve2D", "Dữ liệu các điểm điều khiển đường cong"]
      ],
      signals: [],
      methods: [],
      code: `var points = $Path2D.curve.get_baked_points()\n$Line2D.points = points`,
      simId: "nav_tree_lab"
    },
    {
      name: "PathFollow2D",
      dim: "2D",
      category: "Đường đi & AI",
      inherits: ["Node", "CanvasItem", "Node2D", "PathFollow2D"],
      summary: "Node con của Path2D tự trượt dọc theo đường cong dựa vào progress (pixel) hoặc progress_ratio (0.0 -> 1.0).",
      whenToUse: "Lính canh đi tuần theo lộ trình cố định, tàu lượn, đạn bay xoắn ốc, sóng quái Tower Defense.",
      pitfall: "Nhớ đặt PathFollow2D làm con trực tiếp của Path2D! Tắt rotates = false nếu không muốn Sprite bị lộn ngược khi đường cong quay đầu.",
      props: [
        ["progress", "float", "Quãng đường đi được tính bằng pixel"],
        ["progress_ratio", "float", "Tỉ lệ hoàn thành đường đi từ 0.0 đến 1.0"],
        ["rotates", "bool", "Tự động xoay góc theo hướng đường cong"],
        ["loop", "bool", "Quay lại điểm đầu khi đi hết đường"]
      ],
      signals: [],
      methods: [],
      code: `func _process(delta: float) -> void:\n\t$Path2D/PathFollow2D.progress += 120.0 * delta`,
      simId: "nav_tree_lab"
    },
    {
      name: "NavigationRegion2D",
      dim: "2D",
      category: "Đường đi & AI",
      inherits: ["Node", "CanvasItem", "Node2D", "NavigationRegion2D"],
      summary: "Vùng mặt phẳng đi được (NavMesh 2D) giúp NavigationAgent2D tính đường đi ngắn nhất tránh tường.",
      whenToUse: "Đặt bao phủ bản đồ cho game Top-Down/RPG có nhiều chướng ngại vật để AI biết đường vòng qua.",
      pitfall: "Sau khi xếp tường vào nhóm/layer nguồn, nhớ bấm nút 'Bake NavigationPolygon' trên thanh công cụ để khoét lỗ phần tường ra khỏi NavMesh!",
      props: [
        ["navigation_polygon", "NavigationPolygon", "Dữ liệu đa giác đi được"],
        ["enabled", "bool", "Bật tắt vùng tìm đường (VD khi cầu sập hoặc cửa đóng)"],
        ["travel_cost / enter_cost", "float", "Chi phí đi qua (VD vùng đầm lầy đắt hơn đường nhựa)"]
      ],
      signals: ["navigation_polygon_changed", "bake_finished"],
      methods: ["bake_navigation_polygon(on_thread)"],
      code: `$NavigationRegion2D.bake_navigation_polygon()`,
      simId: "nav_tree_lab"
    },
    {
      name: "NavigationLink2D",
      dim: "2D",
      category: "Đường đi & AI",
      inherits: ["Node", "CanvasItem", "Node2D", "NavigationLink2D"],
      summary: "Nối hai vùng NavigationRegion2D rời nhau (như bục nhảy Platformer, cổng dịch chuyển, cầu thang).",
      whenToUse: "Giúp AI biết đi vào cổng dịch chuyển hoặc nhảy từ bệ A sang bệ B để đuổi theo Player.",
      pitfall: "Kiểm tra bidirectional: nếu là hố sâu chỉ nhảy xuống được mà không leo lên được thì đặt bidirectional = false!",
      props: [
        ["start_position / end_position", "Vector2", "Hai đầu cầu nối"],
        ["bidirectional", "bool", "Cho phép đi cả hai chiều hay chỉ 1 chiều"]
      ],
      signals: [],
      methods: [],
      code: `$NavigationLink2D.enabled = bridge_repaired`,
      simId: "nav_tree_lab"
    },
    {
      name: "NavigationObstacle2D",
      dim: "2D",
      category: "Đường đi & AI",
      inherits: ["Node", "CanvasItem", "Node2D", "NavigationObstacle2D"],
      summary: "Vật cản động để các AI đang dùng Avoidance né tránh nhau mà không cần Bake lại toàn bản đồ.",
      whenToUse: "Gắn lên Player, xe cộ di động hoặc các thùng đẩy được để quái vật tránh va vào.",
      pitfall: "Cần bật Avoidance trên cả NavigationAgent2D của quái thì quái mới tự né Obstacle này!",
      props: [
        ["radius", "float", "Bán kính vùng tránh"],
        ["vertices", "PackedVector2Array", "Đa giác cản tĩnh không cần bake lại"],
        ["avoidance_enabled", "bool", "Bật tính toán né tránh động"]
      ],
      signals: [],
      methods: [],
      code: `$NavigationObstacle2D.radius = 28.0`,
      simId: "nav_tree_lab"
    },
    {
      name: "Skeleton2D",
      dim: "2D",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "Skeleton2D"],
      summary: "Bộ khung chứa các xương Bone2D để làm hoạt ảnh khớp xương 2D mượt mà (kiểu Spine / DragonBones).",
      whenToUse: "Nhân vật có nhiều khớp tay chân uốn dẻo kết hợp cùng Polygon2D hoặc gắn Sprite2D lên từng xương.",
      pitfall: "Nhớ bấm 'Skeleton2D -> Overwrite Rest Pose' sau khi sắp xếp xong vị trí xương ban đầu!",
      props: [],
      signals: ["bone_setup_changed"],
      methods: ["get_bone(idx)", "get_bone_count()", "get_modification_stack()"],
      code: `var bone_count = $Skeleton2D.get_bone_count()`,
      simId: "scene_transform"
    },
    {
      name: "Bone2D",
      dim: "2D",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "CanvasItem", "Node2D", "Bone2D"],
      summary: "Một đốt xương đơn lẻ nằm trong cây Skeleton2D (Vai -> Khuỷu tay -> Bàn tay).",
      whenToUse: "Gắn Sprite cánh tay, cẳng chân hoặc làm xương điều khiển lưới Polygon2D.",
      pitfall: "Nếu thấy cảnh báo vàng về Rest Pose, chọn Skeleton2D -> Set Bone Rest ở thanh menu trên Viewport.",
      props: [
        ["rest", "Transform2D", "Tư thế nghỉ mặc định của xương"],
        ["auto_calculate_length_and_angle", "bool", "Tự tính độ dài xương tới xương con"]
      ],
      signals: [],
      methods: ["apply_rest()", "get_skeleton_rest()", "get_index_in_skeleton()"],
      code: `$Skeleton2D/Hip/Torso/Arm.rotation_degrees = -35.0`,
      simId: "scene_transform"
    },
    {
      name: "AudioStreamPlayer2D",
      dim: "2D",
      category: "Âm thanh & Hệ thống",
      inherits: ["Node", "CanvasItem", "Node2D", "AudioStreamPlayer2D"],
      summary: "Phát âm thanh định vị trong không gian 2D — tự động lớn nhỏ theo khoảng cách và lệch loa trái/phải theo Camera2D.",
      whenToUse: "Tiếng bước chân, thác nước, lò rèn, tiếng quái gầm gừ ở xa.",
      pitfall: "Đừng dùng để phát Nhạc nền hay tiếng click nút UI! (Nhạc nền dùng AudioStreamPlayer thường).",
      props: [
        ["stream", "AudioStream", "File âm thanh (.wav cho SFX ngắn, .ogg/.mp3 cho dài)"],
        ["max_distance", "float", "Khoảng cách tối đa còn nghe thấy tiếng (mặc định 2000px)"],
        ["attenuation", "float", "Độ dốc suy giảm âm lượng theo khoảng cách"],
        ["bus", "StringName", "Kênh âm thanh (VD 'SFX')"]
      ],
      signals: ["finished"],
      methods: ["play(from_position)", "stop()"],
      code: `$FootstepSFX.pitch_scale = randf_range(0.9, 1.1)\n$FootstepSFX.play()`,
      simId: "audio_2d_lab"
    },

    // --- ESSENTIAL 2D COMPANION NODES (Non-Node2D) ---
    {
      name: "CanvasLayer",
      dim: "Companion",
      category: "Âm thanh & Hệ thống",
      inherits: ["Node", "CanvasLayer"],
      summary: "[Companion Node] Tạo một lớp màn hình (Screen Space) tách biệt hoàn toàn khỏi Camera2D.",
      whenToUse: "Chứa HUD (thanh máu, điểm số), Pause Menu, Virtual Joystick trên điện thoại, hoặc hiệu ứng chuyển màn hình.",
      pitfall: "Node2D bên trong CanvasLayer không bị ảnh hưởng bởi Camera2D; đặt Layer >= 1 để đè lên game, Layer < 0 để nằm dưới nền.",
      props: [
        ["layer", "int", "Thứ tự lớp vẽ (-128 đến 128)"],
        ["follow_viewport_enabled", "bool", "Cho lớp này di chuyển nhẹ theo Viewport nếu cần"]
      ],
      signals: ["visibility_changed"],
      methods: ["show()", "hide()"],
      code: `$HUDCanvasLayer.visible = true`,
      simId: "hud_pause_lab"
    },
    {
      name: "NavigationAgent2D",
      dim: "Companion",
      category: "Đường đi & AI",
      inherits: ["Node", "NavigationAgent2D"],
      summary: "[Companion Node] Bộ não dẫn đường gắn vào CharacterBody2D để tính đường trên NavigationRegion2D.",
      whenToUse: "Giúp Enemy biết đi vòng qua tường, chướng ngại vật và tự né các Enemy khác (Avoidance).",
      pitfall: "Đừng gán target_position ngay trong _ready() ở frame đầu tiên trước khi NavigationServer kịp đồng bộ — hãy chờ 1 physics_frame!",
      props: [
        ["target_position", "Vector2", "Điểm đích cần tìm đường tới"],
        ["path_desired_distance / target_desired_distance", "float", "Ngưỡng khoảng cách coi như đã tới điểm mốc / đích"],
        ["avoidance_enabled", "bool", "Tránh đâm sầm vào các AI khác"]
      ],
      signals: ["navigation_finished", "target_reached", "velocity_computed(safe_velocity)"],
      methods: ["get_next_path_position()", "is_navigation_finished()", "set_velocity(velocity)"],
      code: `var next = $NavigationAgent2D.get_next_path_position()\nvelocity = global_position.direction_to(next) * speed`,
      simId: "nav_tree_lab"
    },
    {
      name: "AnimationPlayer",
      dim: "Companion",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "AnimationMixer", "AnimationPlayer"],
      summary: "[Companion Node] Công cụ hoạt ảnh vạn năng: animate bất kỳ thuộc tính nào của mọi Node và gọi hàm theo timeline.",
      whenToUse: "Đòn đánh bật tắt Hitbox đúng frame, cutscene mở cửa, nhấp nháy bất tử, rung lắc, hoạt ảnh Spritesheet chuyên sâu.",
      pitfall: "Đặt Animation 'RESET' trong AnimationPlayer để nhân vật tự quay về trạng thái bình thường sau khi chỉnh sửa.",
      props: [
        ["current_animation", "String", "Tên animation đang chạy"],
        ["speed_scale", "float", "Tốc độ phát (âm để chạy ngược)"]
      ],
      signals: ["animation_finished(anim_name)", "animation_started(anim_name)"],
      methods: ["play(name)", "play_backwards(name)", "queue(name)", "stop()"],
      code: `$AnimationPlayer.play("slash")\nawait $AnimationPlayer.animation_finished`,
      simId: "animation_timeline"
    },
    {
      name: "AnimationTree",
      dim: "Companion",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "AnimationMixer", "AnimationTree"],
      summary: "[Companion Node] Điều phối State Machine & BlendSpace hoạt ảnh dựa trên các thông số như vận tốc hay trạng thái.",
      whenToUse: "Khi game có nhiều animation chuyển tiếp phức tạp (Idle <-> Run <-> Jump <-> Attack) và muốn hòa trộn mượt.",
      pitfall: "Nhớ đặt active = true trong Inspector và trỏ anim_player tới AnimationPlayer thật!",
      props: [
        ["tree_root", "AnimationRootNode", "Thường dùng AnimationNodeStateMachine"],
        ["anim_player", "NodePath", "Trỏ tới AnimationPlayer nguồn"],
        ["active", "bool", "Bắt buộc bật true thì AnimationTree mới hoạt động"]
      ],
      signals: ["animation_finished(anim_name)"],
      methods: ["get(\"parameters/playback\")"],
      code: `var playback = $AnimationTree.get("parameters/playback")\nplayback.travel("Attack")`,
      simId: "animation_timeline"
    },
    {
      name: "Timer",
      dim: "Companion",
      category: "Cốt lõi",
      inherits: ["Node", "Timer"],
      summary: "[Companion Node] Bộ đếm thời gian gọn nhẹ để làm hồi chiêu (Cooldown), sinh đợt quái (Wave) hoặc Coyote Time.",
      whenToUse: "Mọi tác vụ lặp lại theo chu kỳ hoặc đếm ngược sau X giây.",
      pitfall: "Nhớ tick one_shot = true nếu bạn chỉ muốn Timer kêu 1 lần cho mỗi lần start() (như hồi chiêu đánh hoặc Coyote Time).",
      props: [
        ["wait_time", "float", "Thời gian đếm (giây)"],
        ["one_shot", "bool", "true = dừng sau 1 lần; false = tự lặp mãi"],
        ["autostart", "bool", "Tự chạy ngay khi vào Scene Tree"]
      ],
      signals: ["timeout"],
      methods: ["start(time_sec)", "stop()", "is_stopped()"],
      code: `$DashCooldown.start()\nawait $DashCooldown.timeout\ncan_dash = true`,
      simId: "signal_connect_lab"
    },
    {
      name: "AudioStreamPlayer",
      dim: "Companion",
      category: "Âm thanh & Hệ thống",
      inherits: ["Node", "AudioStreamPlayer"],
      summary: "[Companion Node] Phát âm thanh không gian phẳng (không đổi âm lượng theo vị trí Camera).",
      whenToUse: "Nhạc nền (BGM), tiếng bấm nút Menu, tiếng lên cấp hoặc hộp thoại UI.",
      pitfall: "Để nhạc nền không bị ngắt khi đổi màn, hãy đặt AudioStreamPlayer trong một Scene Autoload!",
      props: [
        ["stream", "AudioStream", "File nhạc hoặc SFX"],
        ["volume_db", "float", "Âm lượng tính theo Decibel (0 là gốc, -80 là tắt)"],
        ["bus", "StringName", "Kênh xuất (Master / BGM / SFX)"]
      ],
      signals: ["finished"],
      methods: ["play(from_position)", "stop()"],
      code: `$BGMPlayer.play()`,
      simId: "audio_2d_lab"
    }
  ];

  global.NODES_2D = NODES_2D;
})(window);
