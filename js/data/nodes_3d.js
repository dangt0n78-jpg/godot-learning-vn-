/* =========================================================
   Complete Godot 4 Node3D Encyclopedia (44 Nodes)
   Covers Core, Meshes, CSG, Physics, Joints, Cameras,
   Lights, GI, Particles, Navigation, Skeleton & Audio 3D
   ========================================================= */
(function (global) {
  "use strict";

  const NODES_3D = [
    // --- CORE ---
    {
      name: "Node3D",
      dim: "3D",
      category: "Cốt lõi",
      inherits: ["Object", "Node", "Node3D"],
      summary: "Node nền tảng cho mọi đối tượng trong không gian 3 chiều (X, Y, Z). Lưu Transform3D gồm Basis (xoay/scale) và Origin (vị trí).",
      whenToUse: "Làm gốc Scene 3D, thư mục nhóm các vật thể, hoặc điểm xoay trục (Pivot) cho cửa và Camera.",
      pitfall: "Trục +Y hướng LÊN TRỜI, còn hướng NHÌN TỚI (Forward) của Godot 3D là -Z (-transform.basis.z)!",
      props: [
        ["position / global_position", "Vector3", "Tọa độ (X, Y, Z) cục bộ và toàn cục"],
        ["rotation / rotation_degrees", "Vector3", "Góc xoay Euler (Radian / Độ) theo X, Y, Z"],
        ["quaternion", "Quaternion", "Xoay 3D không bị kẹt Gimbal Lock"],
        ["basis / transform", "Basis / Transform3D", "Ma trận hướng 3 trục local X, Y, Z của Node"]
      ],
      signals: ["visibility_changed"],
      methods: ["look_at(target, up)", "rotate_y(angle)", "rotate_object_local(axis, angle)", "translate(offset)"],
      code: `extends Node3D\n\nfunc _process(delta: float) -> void:\n\tvar forward: Vector3 = -global_transform.basis.z\n\tposition += forward * 3.0 * delta`,
      simId: "space_3d"
    },
    {
      name: "Marker3D",
      dim: "3D",
      category: "Cốt lõi",
      inherits: ["Node", "Node3D", "Marker3D"],
      summary: "Điểm đánh dấu 3 trục trong không gian 3D (chỉ hiện trong Editor).",
      whenToUse: "Đánh dấu vị trí Spawn quái, đầu nòng súng 3D, điểm đặt chân hay vị trí gắn Camera.",
      pitfall: "Nhớ lấy global_position / global_transform khi sinh đạn 3D từ nòng súng!",
      props: [["gizmo_extents", "float", "Độ dài hiển thị 3 trục trong Editor"]],
      signals: [],
      methods: [],
      code: `var bullet = Bullet3D.instantiate()\nbullet.global_transform = $MuzzleMarker3D.global_transform`,
      simId: "space_3d"
    },
    {
      name: "RemoteTransform3D",
      dim: "3D",
      category: "Cốt lõi",
      inherits: ["Node", "Node3D", "RemoteTransform3D"],
      summary: "Đồng bộ vị trí/xoay/scale của chính nó sang một Node3D ở nhánh khác trong cây cảnh.",
      whenToUse: "Gắn bóng giả dưới chân nhân vật, điều khiển Camera3D hoặc đồng bộ vũ khí ở tầng khác.",
      pitfall: "Tắt update_rotation khi chỉ muốn bóng tròn đi theo vị trí X/Z của nhân vật.",
      props: [["remote_path", "NodePath", "Đường dẫn tới Node3D đích"]],
      signals: [],
      methods: ["force_update_cache()"],
      code: `$RemoteTransform3D.remote_path = $"/root/World/FollowCam".get_path()`,
      simId: "space_3d"
    },

    // --- GEOMETRY, MESHES & PROTOTYPING ---
    {
      name: "MeshInstance3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "MeshInstance3D"],
      summary: "Node hiển thị mô hình 3D (BoxMesh, SphereMesh, hoặc file .glb/.gltf từ Blender).",
      whenToUse: "Hiển thị mọi mô hình nhân vật, nhà cửa, cây cối, vũ khí 3D.",
      pitfall: "MeshInstance3D chỉ là hình ảnh rỗng, không cản đường! Để có va chạm, bấm nút 'Mesh' trên thanh công cụ Editor -> Create Trimesh/Convex Static Body!",
      props: [
        ["mesh", "Mesh", "Mô hình khối 3D"],
        ["material_override", "Material", "Ghi đè vật liệu StandardMaterial3D / ShaderMaterial"],
        ["cast_shadow", "ShadowCastingSetting", "Bật tắt đổ bóng 3D"]
      ],
      signals: [],
      methods: ["set_surface_override_material(idx, mat)", "create_trimesh_collision()", "create_convex_collision()"],
      code: `$MeshInstance3D.material_override.albedo_color = Color.CORAL`,
      simId: "space_3d"
    },
    {
      name: "MultiMeshInstance3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "MultiMeshInstance3D"],
      summary: "Vẽ hàng chục nghìn cây cối, ngọn cỏ, viên đá hoặc ngôi sao 3D trong 1 Draw Call GPU duy nhất.",
      whenToUse: "Phủ thảm cỏ, rừng cây, đám đông hoặc mảnh vỡ vụ nổ 3D cực mượt.",
      pitfall: "Phải đặt transform_format = TRANSFORM_3D trước khi gán instance_count trong code!",
      props: [["multimesh", "MultiMesh", "Tài nguyên quản lý mesh gốc và Transform3D của từng bản sao"]],
      signals: [],
      methods: ["multimesh.set_instance_transform(idx, xform)"],
      code: `var mm = $MultiMeshInstance3D.multimesh\nmm.transform_format = MultiMesh.TRANSFORM_3D\nmm.instance_count = 500`,
      simId: "space_3d"
    },
    {
      name: "GridMap",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "GridMap"],
      summary: "Phiên bản 3D của TileMap — lắp ghép hầm ngục, lâu đài, đường phố 3D theo lưới khối từ MeshLibrary.",
      whenToUse: "Xây dựng level theo phong cách block/modular (Minecraft, Dungeon Crawler, Thành phố).",
      pitfall: "Để GridMap có va chạm, hãy tạo StaticBody3D + CollisionShape3D bên trong Scene gốc trước khi Export thành MeshLibrary!",
      props: [
        ["mesh_library", "MeshLibrary", "Bộ thư viện các khối mô hình 3D + va chạm"],
        ["cell_size", "Vector3", "Kích thước mỗi ô lưới (mặc định 2x2x2m)"]
      ],
      signals: ["cell_size_changed"],
      methods: ["set_cell_item(position, item, orientation)", "get_cell_item(position)"],
      code: `$GridMap.set_cell_item(Vector3i(0, 0, -2), 0)`,
      simId: "space_3d"
    },
    {
      name: "CSGBox3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "CSGShape3D", "CSGPrimitive3D", "CSGBox3D"],
      summary: "Khối hộp dựng màn chơi siêu nhanh (Greyboxing) có thể đục lỗ/hàn khối và bật va chạm chỉ bằng 1 tích chọn (cùng họ với CSGSphere3D, CSGCylinder3D, CSGPolygon3D).",
      whenToUse: "Phác thảo nhanh màn chơi 3D (Level Prototyping), tạo cầu thang, hành lang có lỗ cửa sổ trước khi đưa vào Blender.",
      pitfall: "CSG tốn hiệu năng hơn MeshInstance3D thường khi dựng hình phức tạp; nên bật use_collision = true khi thử nghiệm và chuyển sang Mesh khi hoàn thiện!",
      props: [
        ["size", "Vector3", "Kích thước rộng, cao, sâu của khối hộp"],
        ["operation", "Operation", "Union (Gộp), Intersection (Giao), Subtraction (Đục lỗ!)"],
        ["use_collision", "bool", "Tự động tạo CollisionShape cản nhân vật ngay lập tức!"]
      ],
      signals: [],
      methods: ["bake_static_mesh()"],
      code: `$CSGBox3D.use_collision = true\n$CSGBox3D.size = Vector3(10, 0.5, 10)`,
      simId: "space_3d"
    },
    {
      name: "CSGCombiner3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "CSGShape3D", "CSGCombiner3D"],
      summary: "Gom nhóm nhiều khối CSG con để thực hiện phép toán Boolean (ví dụ đặt 1 CSGBox3D chế độ Subtraction làm con để đục lỗ cửa vào bức tường!).",
      whenToUse: "Tạo phòng ốc, cửa vòm, hang động nhanh ngay trong Godot Editor.",
      pitfall: "Đặt use_collision = true trên chính CSGCombiner3D cha (không cần bật từng khối con).",
      props: [["use_collision", "bool", "Tạo va chạm tổng hợp sau khi đã đục/gộp toàn bộ con"]],
      signals: [],
      methods: ["bake_static_mesh()"],
      code: `$CSGCombiner3D.use_collision = true`,
      simId: "space_3d"
    },
    {
      name: "Sprite3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "SpriteBase3D", "Sprite3D"],
      summary: "Đưa hình ảnh Sprite 2D (và cả AnimatedSprite3D) vào trong thế giới 3D — nền tảng của phong cách HD-2D (như Octopath Traveler).",
      whenToUse: "Nhân vật pixel art sống trong môi trường 3D, icon mũi tên nhiệm vụ lơ lửng, hiệu ứng khói/lửa 2D trong cảnh 3D.",
      pitfall: "Bật billboard = BILLBOARD_ENABLED để Sprite luôn xoay mặt thẳng về phía Camera3D, và chỉnh alpha_cut = Discard để bóng đổ 3D cắt đúng theo viền trong suốt!",
      props: [
        ["texture", "Texture2D", "Hình ảnh 2D hiển thị trong 3D"],
        ["billboard", "BillboardMode", "Disabled / Enabled (luôn hướng về Camera) / Y-Billboard"],
        ["texture_filter", "TextureFilter", "Chọn Nearest nếu dùng Pixel Art để ảnh nét căng"]
      ],
      signals: ["frame_changed"],
      methods: [],
      code: `$Sprite3D.billboard = BaseMaterial3D.BILLBOARD_ENABLED`,
      simId: "space_3d"
    },
    {
      name: "AnimatedSprite3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node3D", "VisualInstance3D", "GeometryInstance3D", "SpriteBase3D", "AnimatedSprite3D"],
      summary: "Phát hoạt ảnh 2D SpriteFrames trực tiếp trong không gian 3D (hoàn hảo cho game Doom-like hoặc HD-2D).",
      whenToUse: "Quái vật 2D, ngọn đuốc, đồng xu xoay trong thế giới 3D.",
      pitfall: "Cũng như Sprite3D, chọn Texture Filter = Nearest cho Pixel Art và bật Alpha Cut để đổ bóng đẹp.",
      props: [
        ["sprite_frames", "SpriteFrames", "Danh sách animation giống hệt AnimatedSprite2D"],
        ["billboard", "BillboardMode", "Luôn quay mặt về phía người chơi"]
      ],
      signals: ["animation_finished"],
      methods: ["play(name)", "stop()"],
      code: `$AnimatedSprite3D.play("walk")`,
      simId: "space_3d"
    },
    {
      name: "Label3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "Label3D"],
      summary: "Hiển thị chữ viết sắc nét trực tiếp trong không gian 3D (tên NPC, số sát thương bay lên, biển chỉ đường).",
      whenToUse: "Bảng tên trên đầu người chơi Multiplayer, số damage nổi, hướng dẫn gắn trên tường 3D (Diegetic UI).",
      pitfall: "Bật billboard = Enabled nếu muốn tên NPC luôn dễ đọc từ mọi góc quay Camera3D.",
      props: [
        ["text", "String", "Nội dung văn bản hiển thị"],
        ["font_size / pixel_size", "int / float", "Độ phân giải chữ và kích thước thực (mét) trong 3D"],
        ["billboard / outline_size", "Enum / int", "Hướng về camera & độ dày viền chữ"]
      ],
      signals: [],
      methods: [],
      code: `$Label3D.text = "HP: %d" % hp`,
      simId: "space_3d"
    },
    {
      name: "Decal",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "Decal"],
      summary: "Máy chiếu 3D dán hình ảnh (vết đạn, vệt máu, vũng nước, rêu bám) ôm khít lên bề mặt tường/sàn 3D cong hay góc cạnh.",
      whenToUse: "Dấu vết chiến đấu, vệt bánh xe, logo dán lên thùng hàng, bóng tròn mềm dưới chân nhân vật.",
      pitfall: "Chỉnh cull_mask để Decal chỉ bám lên tường/sàn (Layer 1) chứ không dán nhầm lên người nhân vật đi ngang qua!",
      props: [
        ["size", "Vector3", "Khung hộp vùng chiếu Decal"],
        ["texture_albedo / texture_normal", "Texture2D", "Hình màu & độ nổi bề mặt chiếu lên vật"],
        ["cull_mask", "int", "Lọc các lớp VisualInstance3D nhận Decal"]
      ],
      signals: [],
      methods: [],
      code: `var d = Decal.new()\nd.size = Vector3(0.4, 0.4, 0.4)`,
      simId: "space_3d"
    },

    // --- PHYSICS, COLLISIONS & JOINTS 3D ---
    {
      name: "Area3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "CollisionObject3D", "Area3D"],
      summary: "Vùng cảm biến 3D phát hiện Player/vật thể bước vào hoặc ghi đè trọng lực, tiếng vang (Audio Reverb Bus) trong hang động.",
      whenToUse: "Điểm hồi sinh, kích hoạt cắt cảnh, vùng nước bơi lội, Hitbox kiếm/vụ nổ 3D.",
      pitfall: "Phải có con là CollisionShape3D và gán Layer/Mask chính xác.",
      props: [
        ["monitoring / monitorable", "bool", "Phát hiện đối tượng khác và cho phép bị phát hiện"],
        ["gravity_space_override", "SpaceOverride", "Tạo vùng không trọng lực hoặc nước trong không gian 3D"],
        ["audio_bus_override / reverb_bus_enabled", "bool", "Tự động tạo tiếng vang khi bước vào phòng lớn!"]
      ],
      signals: ["body_entered(body)", "body_exited(body)", "area_entered(area)"],
      methods: ["get_overlapping_bodies()", "get_overlapping_areas()"],
      code: `func _on_body_entered(body: Node3D) -> void:\n\tif body.is_in_group("player"):\n\t\topen_door()`,
      simId: "collision_editor_lab"
    },
    {
      name: "StaticBody3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "CollisionObject3D", "PhysicsBody3D", "StaticBody3D"],
      summary: "Vật thể 3D đứng yên bất động (sàn, tường, núi đá, bàn ghế cố định).",
      whenToUse: "Làm địa hình tĩnh và kiến trúc cố định trong màn chơi 3D.",
      pitfall: "Không di chuyển StaticBody3D liên tục; nếu là thang máy hay bệ trượt hãy dùng AnimatableBody3D!",
      props: [
        ["constant_linear_velocity", "Vector3", "Tạo băng chuyền 3D đẩy nhân vật đi"],
        ["physics_material_override", "PhysicsMaterial", "Ma sát / độ nảy (băng trơn trượt)"]
      ],
      signals: [],
      methods: [],
      code: `$IceFloor.physics_material_override.friction = 0.05`,
      simId: "space_3d"
    },
    {
      name: "AnimatableBody3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node3D", "CollisionObject3D", "PhysicsBody3D", "StaticBody3D", "AnimatableBody3D"],
      summary: "Khối va chạm 3D di chuyển qua AnimationPlayer hoặc code mà vẫn kéo CharacterBody3D đứng trên nó đi theo mượt mà.",
      whenToUse: "Thang máy 3D, bệ đá bay, cửa xoay, tàu điện trong game Platformer 3D.",
      pitfall: "Bật sync_to_physics = true khi điều khiển chuyển động qua AnimationPlayer.",
      props: [["sync_to_physics", "bool", "Đồng bộ tính toán vật lý với chuyển động"]],
      signals: [],
      methods: [],
      code: `func _physics_process(delta: float) -> void:\n\tposition.y = 2.0 + sin(Time.get_ticks_msec() * 0.002) * 1.5`,
      simId: "space_3d"
    },
    {
      name: "RigidBody3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "CollisionObject3D", "PhysicsBody3D", "RigidBody3D"],
      summary: "Vật thể 3D mô phỏng trọng lực, quán tính, va đập lăn lộn thực tế.",
      whenToUse: "Thùng gỗ, quả bóng, xe đẩy, bom ném theo quỹ đạo, đồ vật có thể nhặt và ném (như Half-Life / Portal).",
      pitfall: "Tránh dùng ConcavePolygonShape3D (Trimesh) trên RigidBody3D di chuyển — hãy dùng Box/Sphere/Capsule/ConvexShape3D!",
      props: [
        ["mass / gravity_scale", "float", "Khối lượng (kg) và hệ số trọng lực"],
        ["linear_velocity / angular_velocity", "Vector3", "Vận tốc dài và vận tốc góc"],
        ["freeze", "bool", "Đóng băng vật lý tạm thời (khi nhân vật đang cầm đồ trên tay)"]
      ],
      signals: ["body_entered(body)"],
      methods: ["apply_central_impulse(impulse)", "apply_impulse(impulse, pos)", "apply_torque(torque)"],
      code: `$CrateRigidBody.apply_central_impulse(Vector3(0, 5, -8))`,
      simId: "space_3d"
    },
    {
      name: "CharacterBody3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "CollisionObject3D", "PhysicsBody3D", "CharacterBody3D"],
      summary: "Node chuẩn điều khiển nhân vật 3D (FPS, Third-Person, Quái vật) — leo dốc, trượt tường mượt bằng move_and_slide().",
      whenToUse: "Tất cả nhân vật người chơi và NPC đi bộ/bay trong game 3D.",
      pitfall: "Trong 3D, trọng lực làm velocity.y GIẢM (velocity.y -= gravity * delta), và nhảy là velocity.y DƯƠNG!",
      props: [
        ["velocity", "Vector3", "Vận tốc 3D (mét/giây)"],
        ["up_direction", "Vector3", "Hướng 'trên trời' (mặc định Vector3.UP = (0,1,0))"],
        ["floor_max_angle / floor_snap_length", "float", "Góc leo dốc tối đa & bám cầu thang không bị khựng"]
      ],
      signals: [],
      methods: ["move_and_slide()", "is_on_floor()", "is_on_wall()", "get_floor_normal()"],
      code: `velocity.y -= 9.8 * delta\nmove_and_slide()`,
      simId: "space_3d"
    },
    {
      name: "VehicleBody3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node3D", "CollisionObject3D", "PhysicsBody3D", "RigidBody3D", "VehicleBody3D"],
      summary: "Node vật lý ô tô 3D có sẵn mô phỏng động cơ, phanh và lái; phối hợp với 4 bánh xe VehicleWheel3D làm con.",
      whenToUse: "Game đua xe 3D, xe tải chở hàng vật lý.",
      pitfall: "Đầu xe phải hướng theo trục +Z của VehicleBody3D (hoặc kiểm tra hướng trục bánh xe) và nhớ hạ thấp trọng tâm của CollisionShape3D để xe không bị lật khi cua gấp!",
      props: [
        ["engine_force", "float", "Lực đẩy động cơ tiến/lùi"],
        ["brake", "float", "Lực phanh"],
        ["steering", "float", "Góc đánh lái bánh trước (Radian)"]
      ],
      signals: [],
      methods: [],
      code: `engine_force = Input.get_axis("back", "forward") * 150.0\nsteering = lerp(steering, Input.get_axis("right", "left") * 0.4, 5 * delta)`,
      simId: "space_3d"
    },
    {
      name: "VehicleWheel3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "VehicleWheel3D"],
      summary: "Bánh xe RayCast + hệ thống giảm xóc lò xo gắn làm con của VehicleBody3D.",
      whenToUse: "Tạo 4 bánh xe cho VehicleBody3D (bật use_as_traction cho bánh dẫn động, use_as_steering cho bánh lái).",
      pitfall: "Không thêm CollisionShape3D cho bánh xe! VehicleWheel3D tự bắn tia RayCast xuống đất để tính độ nhún và ma sát.",
      props: [
        ["use_as_traction / use_as_steering", "bool", "Bánh truyền động & bánh bẻ lái"],
        ["wheel_radius / wheel_friction_slip", "float", "Bán kính bánh và độ bám đường (thấp -> dễ Drift!)"],
        ["suspension_stiffness / travel", "float", "Độ cứng và hành trình phuộc nhún"]
      ],
      signals: [],
      methods: ["is_in_contact()", "get_rpm()"],
      code: `$FrontLeftWheel.use_as_steering = true`,
      simId: "space_3d"
    },
    {
      name: "CollisionShape3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "CollisionShape3D"],
      summary: "Cung cấp khối hình học Shape3D (Box, Sphere, Capsule, Cylinder, Convex/Concave) cho PhysicsBody3D và Area3D.",
      whenToUse: "Bắt buộc cho mọi đối tượng va chạm 3D (dùng CapsuleShape3D cho nhân vật để leo cầu thang và trượt góc mượt nhất).",
      pitfall: "Không scale không đều (VD scale(2,1,1)) trên CollisionShape3D; hãy chỉnh trực tiếp size / radius trong Shape resource!",
      props: [
        ["shape", "Shape3D", "Hình khối va chạm 3D"],
        ["disabled", "bool", "Tạm tắt va chạm"]
      ],
      signals: [],
      methods: [],
      code: `$CollisionShape3D.set_deferred("disabled", true)`,
      simId: "space_3d"
    },
    {
      name: "RayCast3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "RayCast3D"],
      summary: "Bắn tia vô hình trong 3D để kiểm tra bắn súng FPS (Hitscan), tương tác đồ vật trước mặt, hay dò mặt đất dưới chân.",
      whenToUse: "Súng bắn tia, nhấn E mở cửa khi nhìn vào cửa, kiểm tra khoảng cách tới mặt đất khi nhảy dù.",
      pitfall: "Khi gắn dưới Camera3D, hướng chiếu về phía trước PHẢI là target_position = Vector3(0, 0, -10) (trục -Z âm)!",
      props: [
        ["target_position", "Vector3", "Vector đích tính từ gốc Node (thường là (0, 0, -length))"],
        ["collide_with_areas / collide_with_bodies", "bool", "Bật tắt tương tác với Area3D / PhysicsBody3D"]
      ],
      signals: [],
      methods: ["is_colliding()", "get_collider()", "get_collision_point()", "get_collision_normal()"],
      code: `if $RayCast3D.is_colliding():\n\tvar obj = $RayCast3D.get_collider()`,
      simId: "space_3d"
    },
    {
      name: "ShapeCast3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "ShapeCast3D"],
      summary: "Quét cả một khối Shape3D (hình cầu, hộp) dọc theo một đoạn đường 3D — chính xác hơn tia mảnh RayCast3D.",
      whenToUse: "Kiểm tra trần nhà trên đầu khi nhân vật đang ngồi muốn đứng dậy, hoặc quét vùng đòn chém cận chiến 3D.",
      pitfall: "Giữ hình dạng đơn giản (SphereShape3D hoặc BoxShape3D) để tính toán nhanh.",
      props: [
        ["shape", "Shape3D", "Khối hình dùng để quét"],
        ["target_position", "Vector3", "Hướng và quãng đường quét"]
      ],
      signals: [],
      methods: ["is_colliding()", "get_collider(idx)", "get_collision_point(idx)"],
      code: `var can_stand_up = not $HeadShapeCast3D.is_colliding()`,
      simId: "space_3d"
    },
    {
      name: "SpringArm3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "SpringArm3D"],
      summary: "Cánh tay đòn thông minh giữ Camera3D ở góc nhìn thứ 3: tự động thu ngắn chiều dài khi gặp tường để Camera không bị xuyên tường!",
      whenToUse: "Mọi game góc nhìn thứ 3 (Third-Person Action, RPG, Đua xe).",
      pitfall: "Nhớ bỏ Collision Mask của chính nhân vật (Player Layer) khỏi SpringArm3D -> Collision Mask, nếu không Camera sẽ tự đụng trúng lưng nhân vật và zoom sát rạt vào gáy!",
      props: [
        ["spring_length", "float", "Khoảng cách mong muốn từ tâm tới Camera3D (VD 4.0m)"],
        ["shape", "Shape3D", "Hình cầu nhỏ bọc quanh camera (thường dùng SphereShape3D bán kính 0.2m)"],
        ["collision_mask", "int", "Chỉ bật lớp Tường/Địa hình, TẮT lớp Player!"]
      ],
      signals: [],
      methods: ["get_hit_length()", "add_excluded_object(rid)"],
      code: `$SpringArm3D.add_excluded_object(player.get_rid())`,
      simId: "space_3d"
    },
    {
      name: "HingeJoint3D",
      dim: "3D",
      category: "Khớp nối (Joint)",
      inherits: ["Node", "Node3D", "Joint3D", "HingeJoint3D"],
      summary: "Khớp bản lề 3D xoay quanh 1 trục Z cục bộ (cùng họ với PinJoint3D, SliderJoint3D, ConeTwistJoint3D, Generic6DOFJoint3D).",
      whenToUse: "Cánh cửa mở quay vật lý, cầu bật, bập bênh; dùng ConeTwistJoint3D cho khớp vai/hông ragdoll 3D và SliderJoint3D cho piston trượt thẳng!",
      pitfall: "Trong HingeJoint3D, trục xoay luôn là trục Z cục bộ của Joint — nhớ xoay chính Node HingeJoint3D để hướng trục bản lề đúng chiều!",
      props: [
        ["node_a / node_b", "NodePath", "Hai PhysicsBody3D được nối"],
        ["angular_limit/enable", "bool", "Giới hạn góc mở cửa (VD -90° đến +90°)"],
        ["motor/enable", "bool", "Gắn động cơ tự quay"]
      ],
      signals: [],
      methods: [],
      code: `$HingeJoint3D.set_flag(HingeJoint3D.FLAG_USE_LIMIT, true)`,
      simId: "space_3d"
    },

    // --- CAMERA, LIGHTS, ENVIRONMENT & PARTICLES ---
    {
      name: "Camera3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "Camera3D"],
      summary: "Ống kính quan sát thế giới 3D hỗ trợ góc chiếu Perspective (phối cảnh), Orthogonal (đẳng cự/chiến thuật) và chuyển tọa độ chuột sang tia 3D.",
      whenToUse: "Mọi góc nhìn game 3D (FPS, TPS, Isometric RTS).",
      pitfall: "Dùng project_ray_origin(mouse_pos) và project_ray_normal(mouse_pos) để xác định vị trí chuột click vào mặt đất trong game RTS/MOBA!",
      props: [
        ["projection", "ProjectionType", "Perspective (FPS/TPS) hoặc Orthogonal (Isometric/2.5D)"],
        ["fov / size", "float", "Góc mở ống kính (75° mặc định) hoặc kích thước khung Orthogonal"],
        ["near / far", "float", "Mặt cắt gần/xa (đừng đặt near quá nhỏ như 0.001 gây lỗi Z-fighting nhấp nháy mặt phẳng!)"],
        ["current", "bool", "Kích hoạt làm camera chính đang hiển thị"]
      ],
      signals: [],
      methods: ["make_current()", "project_ray_origin(screen_point)", "project_ray_normal(screen_point)", "unproject_position(world_point)"],
      code: `var origin = cam.project_ray_origin(mouse_pos)\nvar dir = cam.project_ray_normal(mouse_pos)`,
      simId: "space_3d"
    },
    {
      name: "DirectionalLight3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node3D", "VisualInstance3D", "Light3D", "DirectionalLight3D"],
      summary: "Ánh sáng mặt trời/mặt trăng song song chiếu khắp toàn bản đồ 3D với bóng đổ Cascaded Shadow Map.",
      whenToUse: "Ánh sáng chính cho cảnh ngoài trời ban ngày/ban đêm.",
      pitfall: "Vị trí X/Y/Z của DirectionalLight3D không ảnh hưởng gì — CHỈ CÓ GÓC XOAY (Rotation) quyết định hướng nắng!",
      props: [
        ["light_energy / light_color", "float / Color", "Cường độ và màu nắng (vàng ấm lúc hoàng hôn)"],
        ["shadow_enabled", "bool", "Bật đổ bóng mặt trời 3D"],
        ["directional_shadow_max_distance", "float", "Khoảng cách tối đa còn nhìn thấy bóng đổ (mặc định 100m)"]
      ],
      signals: [],
      methods: [],
      code: `$Sun.rotation_degrees.x = -45 # Nang xien 45 do`,
      simId: "space_3d"
    },
    {
      name: "OmniLight3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node3D", "VisualInstance3D", "Light3D", "OmniLight3D"],
      summary: "Bóng đèn điểm 3D tỏa sáng đều mọi hướng 360° trong bán kính omni_range.",
      whenToUse: "Đuốc treo tường, bóng đèn trong phòng, cầu lửa phép thuật, tinh thể phát sáng.",
      pitfall: "Bật shadow_enabled trên quá nhiều OmniLight3D cùng lúc rất nặng GPU (vì phải render 6 mặt cubemap mỗi đèn) — chỉ bật shadow cho những ngọn đèn chính!",
      props: [
        ["omni_range", "float", "Bán kính chiếu sáng tối đa (mét)"],
        ["omni_attenuation", "float", "Độ suy giảm ánh sáng theo khoảng cách"],
        ["shadow_enabled", "bool", "Bật bóng đổ đa hướng"]
      ],
      signals: [],
      methods: [],
      code: `$TorchOmni.omni_range = 8.0`,
      simId: "space_3d"
    },
    {
      name: "SpotLight3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node3D", "VisualInstance3D", "Light3D", "SpotLight3D"],
      summary: "Đèn pha / đèn pin 3D chiếu chùm sáng hình nón hướng dọc theo trục -Z.",
      whenToUse: "Đèn pin gắn trước Camera trong game kinh dị, đèn pha ô tô, đèn rọi sân khấu.",
      pitfall: "Luôn nhớ hướng chiếu của SpotLight3D là trục -Z, giống Camera3D.",
      props: [
        ["spot_range", "float", "Độ xa chùm sáng"],
        ["spot_angle", "float", "Góc mở hình nón (0° - 180°)"],
        ["spot_angle_attenuation", "float", "Độ mềm mờ ở viền vòng tròn ánh sáng"]
      ],
      signals: [],
      methods: [],
      code: `$Flashlight.spot_angle = 32.0`,
      simId: "space_3d"
    },
    {
      name: "WorldEnvironment",
      dim: "Companion",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "WorldEnvironment"],
      summary: "[3D Environment Node] Điều chỉnh Bầu trời (Sky), Sương mù (Fog / Volumetric Fog), Glow/Bloom, SSAO và Tonemapping cho toàn thế giới 3D.",
      whenToUse: "Bắt buộc có trong mọi game 3D để ánh sáng bầu trời tự nhiên (Ambient Light) chiếu vào vùng tối và màu sắc có chiều sâu điện ảnh.",
      pitfall: "Đừng quên chỉnh Tonemap -> Mode = ACES (hoặc AgX) để các vùng quá sáng không bị cháy trắng bệch!",
      props: [
        ["environment", "Environment", "Tài nguyên chứa Sky, Tonemap, Fog, SSAO, Glow"],
        ["camera_attributes", "CameraAttributes", "Chỉnh Depth of Field (làm mờ hậu cảnh) & Phơi sáng tự động"]
      ],
      signals: [],
      methods: [],
      code: `$WorldEnvironment.environment.fog_enabled = true`,
      simId: "space_3d"
    },
    {
      name: "LightmapGI",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "VisualInstance3D", "LightmapGI"],
      summary: "Nướng (Bake) ánh sáng gián tiếp và bóng đổ tĩnh cực kỳ chân thực vào Lightmap Texture giúp game 3D chạy siêu nhẹ trên Mobile/Laptop yếu.",
      whenToUse: "Các màn chơi kiến trúc nội thất/hầm ngục cố định cần ánh sáng nảy (Global Illumination) đẹp mà FPS vẫn cao.",
      pitfall: "Chỉ các MeshInstance3D có bật Global Illumination -> Mode = Static (và có UV2!) mới nhận được Lightmap bake.",
      props: [
        ["quality", "BakeQuality", "Low / Medium / High / Ultra"],
        ["bounces", "int", "Số lần tia sáng nảy bật qua tường"]
      ],
      signals: [],
      methods: [],
      code: `# Bam nut 'Bake Lightmaps' tren thanh cong cu tren cung Editor sau khi dat den tinh`,
      simId: "space_3d"
    },
    {
      name: "VoxelGI",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "VisualInstance3D", "VoxelGI"],
      summary: "Chiếu sáng toàn cục (Global Illumination) thời gian thực dùng lưới Voxel — ánh sáng đổi màu ngay khi mở cửa hay tắt đèn!",
      whenToUse: "Game PC/Console cần ánh sáng phản xạ gián tiếp động (Dynamic GI) trong không gian vừa.",
      pitfall: "Cần bấm Bake VoxelGI trên khối hộp bao trùm căn phòng trước khi chạy; chú ý hiệu năng nếu đặt size quá lớn.",
      props: [["size", "Vector3", "Kích thước hộp lưới Voxel bao quanh cảnh"]],
      signals: [],
      methods: ["bake()"],
      code: `$VoxelGI.size = Vector3(30, 12, 30)`,
      simId: "space_3d"
    },
    {
      name: "ReflectionProbe",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "VisualInstance3D", "ReflectionProbe"],
      summary: "Chụp ảnh phản chiếu môi trường xung quanh để các bề mặt kim loại, kính, vũng nước 3D phản chiếu đúng căn phòng đó.",
      whenToUse: "Đặt 1 ReflectionProbe trong mỗi phòng có sàn bóng, gương, giáp kim loại hoặc xe ô tô bóng loáng.",
      pitfall: "Mở rộng size hộp của ReflectionProbe bao phủ cả căn phòng (nhưng đừng để lọt xuyên quá nhiều qua tường sang phòng khác).",
      props: [
        ["size", "Vector3", "Phạm vi ảnh hưởng phản chiếu"],
        ["update_mode", "UpdateMode", "Once (nhẹ nhất) hoặc Always (phản chiếu động)"]
      ],
      signals: [],
      methods: [],
      code: `$ReflectionProbe.intensity = 1.0`,
      simId: "space_3d"
    },
    {
      name: "GPUParticles3D",
      dim: "3D",
      category: "Hiệu ứng Hạt",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "GPUParticles3D"],
      summary: "Hệ thống hạt 3D bằng GPU hỗ trợ va chạm vật lý thật với sàn (qua GPUParticlesCollisionBox3D) và lực hút xoáy (GPUParticlesAttractorSphere3D)!",
      whenToUse: "Lửa trại, tuyết rơi đọng trên mái nhà, tia lửa hàn bắn nảy trên sàn, vòng xoáy phép thuật.",
      pitfall: "Bắt buộc phải gán một Draw Pass (Draw Passes -> Pass 1 = QuadMesh hoặc SphereMesh) thì hạt mới hiện hình!",
      props: [
        ["emitting / amount", "bool / int", "Trạng thái phát & số lượng hạt"],
        ["process_material", "ParticleProcessMaterial", "Vật lý hạt (trọng lực, xoáy, màu sắc)"],
        ["draw_pass_1", "Mesh", "Hình khối cho mỗi hạt (thường là QuadMesh quay Billboard)"]
      ],
      signals: ["finished"],
      methods: ["restart()"],
      code: `$FireParticles3D.emitting = true`,
      simId: "space_3d"
    },
    {
      name: "CPUParticles3D",
      dim: "3D",
      category: "Hiệu ứng Hạt",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GeometryInstance3D", "CPUParticles3D"],
      summary: "Hệ thống hạt 3D chạy trên CPU — tương thích tốt với các thiết bị dùng Compatibility Renderer / WebGL.",
      whenToUse: "Game 3D trên trình duyệt Web hoặc thiết bị Android đời cũ.",
      pitfall: "Cũng phải gán một Mesh cho thuộc tính mesh (ví dụ BoxMesh hoặc QuadMesh nhỏ) mới nhìn thấy hạt.",
      props: [["mesh", "Mesh", "Mesh dùng để vẽ từng hạt"], ["emitting", "bool", "Bật tắt phát hạt"]],
      signals: ["finished"],
      methods: ["restart()"],
      code: `$CPUParticles3D.restart()`,
      simId: "space_3d"
    },
    {
      name: "FogVolume",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "VisualInstance3D", "FogVolume"],
      summary: "Tạo khối sương mù thể tích cục bộ 3D (đám khói độc, sương đầm lầy, màn sương dưới đáy vực).",
      whenToUse: "Tạo không khí huyền bí tại một khu vực cụ thể thay vì phủ sương mù cả bản đồ.",
      pitfall: "Phải bật Volumetric Fog = true bên trong WorldEnvironment thì FogVolume mới hiển thị!",
      props: [
        ["size", "Vector3", "Kích thước hộp sương mù"],
        ["shape", "FogVolumeShape", "Ellipsoid (hình cầu mềm) hoặc Box"],
        ["material", "FogMaterial", "Chỉnh mật độ (density) và màu sương"]
      ],
      signals: [],
      methods: [],
      code: `$FogVolume.material.density = 0.8`,
      simId: "space_3d"
    },
    {
      name: "VisibleOnScreenNotifier3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node", "Node3D", "VisualInstance3D", "VisibleOnScreenNotifier3D"],
      summary: "Phát signal screen_entered / screen_exited khi hộp AABB 3D của nó lọt vào hoặc rời khỏi tầm ngắm Camera3D (cùng VisibleOnScreenEnabler3D).",
      whenToUse: "Ngủ đông quái vật ở xa, xóa đạn bay mất hút, hoặc dừng anim NPC khi người chơi quay lưng đi.",
      pitfall: "Chỉnh vùng AABB bao khít đối tượng 3D để không bị tắt quá sớm khi phần rìa vẫn đang hiện trên màn hình.",
      props: [["aabb", "AABB", "Hộp bao kiểm tra tầm nhìn Camera3D"]],
      signals: ["screen_entered", "screen_exited"],
      methods: ["is_on_screen()"],
      code: `func _on_screen_exited() -> void:\n\tset_process(false)`,
      simId: "space_3d"
    },
    {
      name: "OccluderInstance3D",
      dim: "3D",
      category: "Hình ảnh",
      inherits: ["Node", "Node3D", "VisualInstance3D", "OccluderInstance3D"],
      summary: "Loại bỏ (Occlusion Culling) toàn bộ các vật thể 3D bị che khuất đằng sau bức tường lớn để tăng mạnh FPS!",
      whenToUse: "Các game thành phố, tòa nhà nhiều phòng ốc hoặc hang động quanh co.",
      pitfall: "Nhớ bật Rendering -> Occlusion Culling -> Use Occlusion Culling trong Project Settings và bấm nút Bake Occluders!",
      props: [["occluder", "Occluder3D", "Khối che khuất đơn giản (BoxOccluder3D, QuadOccluder3D, ArrayOccluder3D)"]],
      signals: [],
      methods: [],
      code: `# Dung QuadOccluder3D hoac BoxOccluder3D ben trong tuong lon`,
      simId: "space_3d"
    },

    // --- PATHS, NAVIGATION, SKELETON & AUDIO 3D ---
    {
      name: "Path3D",
      dim: "3D",
      category: "Đường đi & AI",
      inherits: ["Node", "Node3D", "Path3D"],
      summary: "Đường cong Curve3D trong không gian 3 chiều làm đường ray cho Camera flythrough, tàu lượn, rồng bay.",
      whenToUse: "Kết hợp PathFollow3D làm con để trượt dọc theo quỹ đạo 3D mượt mà.",
      pitfall: "Chỉnh Tilt (độ nghiêng) của các điểm trên Curve3D nếu muốn máy bay lượn nghiêng cánh khi vào cua!",
      props: [["curve", "Curve3D", "Các điểm điều khiển đường cong 3D"]],
      signals: ["curve_changed"],
      methods: [],
      code: `var total_len = $Path3D.curve.get_baked_length()`,
      simId: "space_3d"
    },
    {
      name: "PathFollow3D",
      dim: "3D",
      category: "Đường đi & AI",
      inherits: ["Node", "Node3D", "PathFollow3D"],
      summary: "Node con bám theo Path3D bằng progress (mét) hoặc progress_ratio (0.0 -> 1.0).",
      whenToUse: "Camera giới thiệu màn chơi, xe chạy theo đường ray, trùm bay lượn trên không.",
      pitfall: "Chọn rotation_mode phù hợp (VD Oriented để bám cả độ nghiêng hoặc Y-Only để nhân vật không bị chúi đầu).",
      props: [
        ["progress / progress_ratio", "float", "Vị trí trên đường cong"],
        ["rotation_mode", "RotationMode", "Cách xoay Node theo tiếp tuyến đường cong"],
        ["loop", "bool", "Lặp lại vòng đường ray"]
      ],
      signals: [],
      methods: [],
      code: `$Path3D/PathFollow3D.progress += 4.0 * delta`,
      simId: "space_3d"
    },
    {
      name: "NavigationRegion3D",
      dim: "3D",
      category: "Đường đi & AI",
      inherits: ["Node", "Node3D", "NavigationRegion3D"],
      summary: "Vùng lưới tìm đường 3D (NavMesh) tự động né tường, leo bậc thang cho NavigationAgent3D (cùng NavigationLink3D & NavigationObstacle3D).",
      whenToUse: "Tất cả AI quái vật, đồng đội, lính đi bộ trong game 3D.",
      pitfall: "Cấu hình đúng Agent Radius & Agent Max Climb trong NavigationMesh rồi bấm 'Bake NavigationMesh' mỗi khi sửa địa hình!",
      props: [
        ["navigation_mesh", "NavigationMesh", "Lưới bề mặt đi được 3D"],
        ["enabled", "bool", "Bật tắt vùng tìm đường"]
      ],
      signals: ["bake_finished"],
      methods: ["bake_navigation_mesh(on_thread)"],
      code: `$NavigationRegion3D.bake_navigation_mesh()`,
      simId: "raycast_ai"
    },
    {
      name: "NavigationAgent3D",
      dim: "Companion",
      category: "Đường đi & AI",
      inherits: ["Node", "NavigationAgent3D"],
      summary: "[Companion Node] Bộ dẫn đường gắn trên CharacterBody3D để tìm đường thông minh trên NavigationRegion3D.",
      whenToUse: "Điều khiển AI đuổi theo Player vòng qua chướng ngại vật, leo cầu thang và tự né các AI khác.",
      pitfall: "Nhớ kiểm tra is_navigation_finished() trước khi gọi get_next_path_position() và chỉ gán target_position sau frame vật lý đầu tiên.",
      props: [
        ["target_position", "Vector3", "Tọa độ đích cần tới"],
        ["avoidance_enabled", "bool", "Bật tính năng RVO2 né các AI khác"]
      ],
      signals: ["target_reached", "velocity_computed(safe_velocity)"],
      methods: ["get_next_path_position()", "is_navigation_finished()"],
      code: `var next = $NavAgent3D.get_next_path_position()\nvar dir = global_position.direction_to(next)\nvelocity.x = dir.x * speed\nvelocity.z = dir.z * speed`,
      simId: "raycast_ai"
    },
    {
      name: "Skeleton3D",
      dim: "3D",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "Node3D", "Skeleton3D"],
      summary: "Hệ thống bộ xương nhân vật 3D nhập từ file .glb/.gltf để chạy Animation khung xương, Ragdoll vật lý (PhysicalBone3D) hoặc IK.",
      whenToUse: "Tất cả nhân vật 3D có khớp cử động (Humanoid, Quái vật, Rồng).",
      pitfall: "Không đặt MeshInstance3D lệch khỏi Skeleton3D khi xuất từ Blender; dùng BoneAttachment3D để gắn thêm vũ khí.",
      props: [["animate_physical_bones", "bool", "Kết hợp animation với xương vật lý"]],
      signals: ["pose_updated"],
      methods: ["find_bone(name)", "get_bone_global_pose(bone_idx)", "physical_bones_start_simulation()"],
      code: `# Bat che do Ragdoll khi nhan vat guc nga:\n$Skeleton3D.physical_bones_start_simulation()`,
      simId: "space_3d"
    },
    {
      name: "BoneAttachment3D",
      dim: "3D",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "Node3D", "BoneAttachment3D"],
      summary: "Gắn bất kỳ Node3D nào (thanh kiếm, cái khiên, chiếc mũ, ngọn đuốc) dính chặt theo chuyển động của một xương cụ thể trong Skeleton3D!",
      whenToUse: "Đặt làm con của Skeleton3D, chọn Bone Name là 'RightHand' rồi nhét Scene Thanh Kiếm vào làm con của nó.",
      pitfall: "Phải đặt BoneAttachment3D làm con trực tiếp của Skeleton3D mới chọn được danh sách bone_name!",
      props: [
        ["bone_name", "String", "Tên xương muốn bám theo (VD Hand.R, Head)"],
        ["use_external_skeleton", "bool", "Bật nếu muốn trỏ tới Skeleton3D ở nhánh khác"]
      ],
      signals: [],
      methods: [],
      code: `$Skeleton3D/SwordAttachment.bone_name = "Hand.R"`,
      simId: "space_3d"
    },
    {
      name: "AudioStreamPlayer3D",
      dim: "3D",
      category: "Âm thanh & Hệ thống",
      inherits: ["Node", "Node3D", "AudioStreamPlayer3D"],
      summary: "Phát âm thanh không gian 3D chân thực (âm lượng nhỏ dần theo khoảng cách, âm thanh vòm 360°, hiệu ứng Doppler khi xe phóng ngang qua!).",
      whenToUse: "Tiếng bước chân quái sau lưng, tiếng động cơ xe, tiếng thác nước, thoại NPC trong không gian 3D.",
      pitfall: "Nhớ đặt max_distance hợp lý (VD 20-40m) để âm thanh ở quá xa tự ngắt giúp tiết kiệm kênh âm thanh.",
      props: [
        ["stream", "AudioStream", "File âm thanh"],
        ["max_distance / unit_size", "float", "Khoảng cách nghe tối đa và bán kính chuẩn 0dB"],
        ["doppler_tracking", "DopplerTracking", "Bật hiệu ứng còi xe hú biến đổi cao độ khi chạy ngang qua!"]
      ],
      signals: ["finished"],
      methods: ["play(from_position)", "stop()"],
      code: `$EngineSFX.play()`,
      simId: "space_3d"
    },
    {
      name: "AudioListener3D",
      dim: "3D",
      category: "Âm thanh & Hệ thống",
      inherits: ["Node", "Node3D", "AudioListener3D"],
      summary: "Định vị 'đôi tai' của người chơi trong game 3D (mặc định tai nằm tại Camera3D).",
      whenToUse: "Trong game góc nhìn thứ 3 (TPS) hoặc Top-Down 3D, gắn AudioListener3D lên đầu nhân vật và gọi make_current() để tiếng bước chân được tính từ vị trí nhân vật thay vì camera trên cao!",
      pitfall: "Phải gọi make_current() trong code hoặc tick Current = true trong Inspector.",
      props: [],
      signals: [],
      methods: ["make_current()", "is_current()"],
      code: `$Player/Head/AudioListener3D.make_current()`,
      simId: "space_3d"
    },
    {
      name: "SubViewport",
      dim: "Companion",
      category: "Âm thanh & Hệ thống",
      inherits: ["Node", "Viewport", "SubViewport"],
      summary: "[Companion Node] Tạo một thế giới Camera phụ độc lập — cực kỳ mạnh để làm Minimap, Màn hình TV/Camera an ninh trong 3D, hoặc tránh súng FPS xuyên tường!",
      whenToUse: "Bọc trong SubViewportContainer để hiển thị trên UI 2D, hoặc gán ViewportTexture lên MeshInstance3D để chiếu lên TV trong game 3D!",
      pitfall: "Đặt own_world_3d = true nếu muốn thế giới nhỏ bên trong SubViewport (VD mô hình 3D xoay trong màn hình Inventory) không lẫn với ánh sáng bản đồ chính.",
      props: [
        ["size", "Vector2i", "Độ phân giải ảnh render ra"],
        ["transparent_bg", "bool", "Nền trong suốt để lồng mô hình 3D vào giao diện 2D"],
        ["render_target_update_mode", "UpdateMode", "Always / When Visible / Once"]
      ],
      signals: [],
      methods: ["get_texture()"],
      code: `$TVScreenMesh.material_override.albedo_texture = $SecuritySubViewport.get_texture()`,
      simId: "ui_anchors"
    },
    {
      name: "PinJoint3D",
      dim: "3D",
      category: "Khớp nối (Joint)",
      inherits: ["Node", "Node3D", "Joint3D", "PinJoint3D"],
      summary: "Khớp cầu 3D gắn 2 RigidBody3D tại một điểm cố định, cho phép xoay tự do mọi hướng (dây xích, đèn chùm 3D).",
      whenToUse: "Làm dây xích 3D, bóng tạ treo, nối toa xe.",
      pitfall: "Nhớ chỉnh bias và damping để khớp không bị rung giật khi vật nặng kéo căng.",
      props: [["node_a / node_b", "NodePath", "Hai PhysicsBody3D được nối"]],
      signals: [],
      methods: [],
      code: `$PinJoint3D.node_a = $Anchor.get_path()\n$PinJoint3D.node_b = $ChainLink.get_path()`,
      simId: "space_3d"
    },
    {
      name: "SliderJoint3D",
      dim: "3D",
      category: "Khớp nối (Joint)",
      inherits: ["Node", "Node3D", "Joint3D", "SliderJoint3D"],
      summary: "Khớp trượt thẳng 3D giới hạn vật thể B trượt dọc theo trục X cục bộ của Joint (cửa trượt, piston).",
      whenToUse: "Cửa tự động trượt ngang, piston thủy lực, thang nâng vật lý 3D.",
      pitfall: "Trục trượt mặc định là trục X của SliderJoint3D — xoay Node Joint để hướng đúng chiều trượt.",
      props: [["linear_limit/upper_distance", "float", "Quãng đường trượt tối đa"]],
      signals: [],
      methods: [],
      code: `$SliderJoint3D.set_param(SliderJoint3D.PARAM_LINEAR_LIMIT_UPPER, 2.5)`,
      simId: "space_3d"
    },
    {
      name: "ConeTwistJoint3D",
      dim: "3D",
      category: "Khớp nối (Joint)",
      inherits: ["Node", "Node3D", "Joint3D", "ConeTwistJoint3D"],
      summary: "Khớp cầu giới hạn góc xoay trong một hình nón (rất hợp cho khớp vai, khớp hông nhân vật Ragdoll 3D).",
      whenToUse: "Mô phỏng Ragdoll tự nhiên không bị vặn ngược khớp tay/chân.",
      pitfall: "Đặt swing_span và twist_span hợp lý (VD 45°–75°) để xương không bị xoắn dị dạng.",
      props: [["swing_span / twist_span", "float", "Góc lắc hình nón và góc xoắn tối đa"]],
      signals: [],
      methods: [],
      code: `$ConeTwistJoint3D.swing_span = deg_to_rad(50)`,
      simId: "space_3d"
    },
    {
      name: "Generic6DOFJoint3D",
      dim: "3D",
      category: "Khớp nối (Joint)",
      inherits: ["Node", "Node3D", "Joint3D", "Generic6DOFJoint3D"],
      summary: "Khớp 6 bậc tự do (khóa/mở/lò xo riêng từng trục tịnh tiến X,Y,Z và xoay X,Y,Z).",
      whenToUse: "Cơ chế cơ khí phức tạp, hệ thống treo lò xo 3D tùy biến.",
      pitfall: "Mặc định mọi trục bị khóa; hãy bật tắt linear_limit / angular_limit hoặc spring trên từng trục bạn cần.",
      props: [["linear_spring_x/enabled", "bool", "Bật lò xo theo trục X"]],
      signals: [],
      methods: [],
      code: `$Generic6DOFJoint3D.set_flag_y(Generic6DOFJoint3D.FLAG_ENABLE_LINEAR_LIMIT, false)`,
      simId: "space_3d"
    },
    {
      name: "CollisionPolygon3D",
      dim: "3D",
      category: "Vật lý & Va chạm",
      inherits: ["Node", "Node3D", "CollisionPolygon3D"],
      summary: "Tạo khối va chạm 3D bằng cách vẽ đa giác 2D rồi đùn (extrude) theo độ dày depth.",
      whenToUse: "Tạo nhanh dốc nghiêng, bức tường cong hay vách đá 2.5D trong không gian 3D.",
      pitfall: "Chỉ nên dùng cho StaticBody3D / Area3D; nhân vật di chuyển nên dùng CollisionShape3D (Capsule/Box).",
      props: [["polygon / depth", "PackedVector2Array / float", "Đa giác mặt cắt và độ dày đùn theo trục Z"]],
      signals: [],
      methods: [],
      code: `$CollisionPolygon3D.depth = 2.0`,
      simId: "space_3d"
    },
    {
      name: "NavigationLink3D",
      dim: "3D",
      category: "Đường đi & AI",
      inherits: ["Node", "Node3D", "NavigationLink3D"],
      summary: "Nối hai vùng NavigationRegion3D rời rạc (ví dụ nhảy qua hố, leo thang, cổng dịch chuyển 3D).",
      whenToUse: "Giúp AI 3D biết nhảy từ mái nhà này sang mái nhà kia hoặc đi vào cổng Warp.",
      pitfall: "Nhớ bật signal link_reached trên NavigationAgent3D để tự kích hoạt animation nhảy qua cầu nối!",
      props: [["start_position / end_position", "Vector3", "Điểm đầu và cuối cầu nối 3D"], ["bidirectional", "bool", "Đi 2 chiều hay 1 chiều"]],
      signals: [],
      methods: [],
      code: `$NavigationLink3D.enabled = true`,
      simId: "raycast_ai"
    },
    {
      name: "NavigationObstacle3D",
      dim: "3D",
      category: "Đường đi & AI",
      inherits: ["Node", "Node3D", "NavigationObstacle3D"],
      summary: "Vật cản động 3D giúp các AI dùng NavigationAgent3D né tránh theo thời gian thực.",
      whenToUse: "Gắn lên Player, xe cộ hoặc thùng đẩy được để quái vật tránh va phải.",
      pitfall: "Phải bật Avoidance trên cả NavigationObstacle3D lẫn NavigationAgent3D.",
      props: [["radius / height", "float", "Bán kính và chiều cao trụ né tránh"]],
      signals: [],
      methods: [],
      code: `$NavigationObstacle3D.radius = 0.8`,
      simId: "raycast_ai"
    },
    {
      name: "VisibleOnScreenEnabler3D",
      dim: "3D",
      category: "Camera & Ánh sáng",
      inherits: ["Node3D", "VisualInstance3D", "VisibleOnScreenNotifier3D", "VisibleOnScreenEnabler3D"],
      summary: "Tự động tắt/mở Node cha 3D dựa theo việc vật thể có nằm trong tầm nhìn Camera3D hay không.",
      whenToUse: "Ngủ đông AI, máy móc, hiệu ứng ở xa tít để game 3D giữ vững 60 FPS.",
      pitfall: "Chú ý kích thước AABB đủ lớn để đèn/hạt không bị tắt đột ngột khi vừa liếc camera tới mép.",
      props: [["enable_mode", "EnableMode", "Inherit (tắt logic của Node cha)"]],
      signals: ["screen_entered", "screen_exited"],
      methods: [],
      code: `# Tu dong dung xu ly AI khi khong nam trong khung hinh Camera3D`,
      simId: "space_3d"
    },
    {
      name: "PhysicalBone3D",
      dim: "3D",
      category: "Xương & Hoạt ảnh",
      inherits: ["Node", "Node3D", "CollisionObject3D", "PhysicsBody3D", "PhysicalBone3D"],
      summary: "Đốt xương vật lý 3D nằm trong Skeleton3D để biến nhân vật thành Ragdoll 3D thật khi ngã xuống.",
      whenToUse: "Tạo tự động bằng nút 'Create Physical Skeleton' trên thanh công cụ khi chọn Skeleton3D.",
      pitfall: "Luôn gọi $Skeleton3D.physical_bones_start_simulation() khi nhân vật bị hạ gục!",
      props: [["joint_type", "JointType", "Kiểu khớp (Pin/Cone/Hinge/Slider/6DOF)"]],
      signals: [],
      methods: ["apply_central_impulse(impulse)"],
      code: `$Skeleton3D.physical_bones_start_simulation()`,
      simId: "space_3d"
    },
    {
      name: "GPUParticlesCollisionBox3D",
      dim: "3D",
      category: "Hiệu ứng Hạt",
      inherits: ["Node", "Node3D", "VisualInstance3D", "GPUParticlesCollision3D", "GPUParticlesCollisionBox3D"],
      summary: "Khối va chạm 3D giúp các hạt của GPUParticles3D (tuyết, mưa, tia lửa) nảy hoặc đọng lại trên sàn/mái nhà (cùng GPUParticlesAttractorSphere3D hút hạt).",
      whenToUse: "Tạo tuyết rơi đọng trên mặt đất và không bay xuyên qua mái nhà vào trong phòng!",
      pitfall: "Trong ParticleProcessMaterial của GPUParticles3D, nhớ chỉnh Collision -> Mode = Rigid hoặc Hide On Contact!",
      props: [["size", "Vector3", "Kích thước hộp chặn hạt 3D"]],
      signals: [],
      methods: [],
      code: `$GPUParticlesCollisionBox3D.size = Vector3(20, 1, 20)`,
      simId: "space_3d"
    }
  ];

  global.NODES_3D = NODES_3D;
})(window);
