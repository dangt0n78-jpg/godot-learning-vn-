/* =========================================================
   Simulator Catalog & Lifecycle Host (25 Interactive Labs)
   ========================================================= */
(function (global) {
  "use strict";

  const SIM_CATALOG = [
    { id: "scene_transform", title: "1. Node2D Transform (Local vs Global)", desc: "Xoay, dời, scale Node Cha và xem Node Con kế thừa tọa độ." },
    { id: "inspector_export", title: "2. @export & Godot Inspector", desc: "Chỉnh biến @export trong Inspector để cập nhật nhân vật trực tiếp." },
    { id: "delta_loop", title: "3. Vòng lặp _process(delta) 60 vs 144 FPS", desc: "So sánh xe không nhân delta (lệch tốc độ) và xe có nhân delta." },
    { id: "array_dict_lab", title: "4. Array (Túi đồ) & Dictionary (Chỉ số)", desc: "Thêm, xóa, duyệt mảng Array và sửa Dictionary trực quan." },
    { id: "signal_connect_lab", title: "5. Custom Signal (emit & .connect)", desc: "Bật/tắt dây .connect() giữa Coin/Player với HUD, Audio, Camera2D." },
    { id: "vector_movement", title: "6. Vector2 & Input.get_vector()", desc: "Kiểm chứng lỗi đi chéo nhanh hơn 41% khi thiếu .normalized()." },
    { id: "platformer_physics", title: "7. Platformer, Coyote Time & Game Feel", desc: "Chơi thử nhảy Platformer, Coyote Time, Dash, Hitstop & Knockback." },
    { id: "four_bodies_arena", title: "8. Bộ 4 PhysicsBody2D & PinJoint2D", desc: "So sánh StaticBody2D, AnimatableBody2D, RigidBody2D, CharacterBody2D." },
    { id: "collision_editor_lab", title: "9. Collision Layer & Mask (Inspector)", desc: "Tích chọn Layer/Mask trong bảng Inspector giống hệt Godot Editor." },
    { id: "hitbox_hurtbox_lab", title: "10. Area2D Hitbox vs Hurtbox", desc: "Vung kiếm bật Hitbox va vào Hurtbox (area_entered) & nhặt Xu." },
    { id: "raycast_ai", title: "11. RayCast2D & ShapeCast2D", desc: "Kéo Player quanh tường xem tia laser mảnh và khối ShapeCast2D." },
    { id: "animation_timeline", title: "12. AnimationPlayer, Tween & StateMachine", desc: "Thanh timeline bật tắt Hitbox + đồ thị Tween + AnimationTree." },
    { id: "camera2d_lab", title: "13. Camera2D (Limits, Drag & Shake)", desc: "Kéo Player kiểm tra Drag Margin, Limit Map và Trauma Screen Shake." },
    { id: "tilemap_ysort", title: "14. TileMapLayer, Parallax2D & Y-Sort", desc: "Click vẽ gạch, cuộn nền Parallax2D và thử Y-Sort trước/sau cây." },
    { id: "lighting_2d_lab", title: "15. Ánh Sáng 2D & GPUParticles2D", desc: "CanvasModulate, PointLight2D, bóng đổ LightOccluder2D & Hạt GPU." },
    { id: "audio_2d_lab", title: "16. AudioStreamPlayer2D & Audio Bus", desc: "Kéo Player xem loa Trái/Phải và chỉnh Master/SFX/BGM Bus Dock." },
    { id: "ui_anchors", title: "17. Control Anchors & Containers", desc: "Co giãn khung game với CenterContainer, PanelContainer, MarginContainer." },
    { id: "hud_pause_lab", title: "18. CanvasLayer HUD & Process Mode", desc: "Thử Pause game và đổi Mode (Inherit vs Always) cho Pause Menu." },
    { id: "fsm_visualizer", title: "19. Finite State Machine (FSM)", desc: "Chuyển trạng thái IDLE/RUN/JUMP/DASH/ATTACK và xem log enter/exit." },
    { id: "resource_save_lab", title: "20. Custom Resource & Save user://save.json", desc: "Thêm Item .tres vào túi đồ, lưu ra JSON và nạp lại từ ổ cứng." },
    { id: "autoload_tree_lab", title: "21. Scene Tree: Autoload & EventBus", desc: "Chuyển màn Level_1 -> Level_2 xem Autoload vẫn sống sót." },
    { id: "nav_tree_lab", title: "22. Scene Tree: Path2D & Navigation2D", desc: "Bake NavMesh, bật tắt tường chắn và kéo mục tiêu cho AI né." },
    { id: "pooling_multimesh_lab", title: "23. Object Pooling & MultiMeshInstance2D", desc: "Theo dõi mảng đạn tái sử dụng và Draw Call 1 vs 4000." },
    { id: "shader_editor_lab", title: "24. ShaderMaterial, lerp() & BackBufferCopy", desc: "Gắn Material trên Scene Tree và bật/tắt BackBufferCopy." },
    { id: "space_3d", title: "25. Không Gian 3D (Dành cho Từ Điển 3D)", desc: "Xoay Node3D, trục -Z, FOV, SpringArm3D & DirectionalLight3D." },
    { id: "hollow_knight_feel", title: "26. Hollow Knight Game Feel Sandbox", desc: "Chạy mượt Accel/Decel, Coyote, Jump Buffer, Apex, Wall Slide, Dash & Pogo Slash." },
    { id: "editor_workspace_lab", title: "27. Godot Editor: Viewport Q/W/E/R, Snap & Import Nearest/Linear", desc: "Công cụ chọn/di chuyển/xoay trong Editor và so sánh bộ lọc Pixel Art." },
    { id: "editor_inspector_lab", title: "28. Godot Inspector: Revert, Unique Resource & Window Stretch", desc: "Hoàn tác thuộc tính Revert, tách Sub-Resource và tỉ lệ màn hình." },
    { id: "editor_tileset_theme_lab", title: "29. TileSet Auto-Tile, Animation Curves & StyleBoxFlat", desc: "Vẽ Terrain không code, đường cong Cubic/Bezier và bo góc UI Theme." },
    { id: "editor_audio_shader_export_lab", title: "30. Audio Bus Dock, VisualShader Graph & Debugger/Export", desc: "Thanh trượt dB + Reverb FX, đồ thị VisualShader và preset Export." }
  ];

  const SimulatorHost = {
    activeCleanup: null,
    rafId: null,

    unmount() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.activeCleanup) {
        try { this.activeCleanup(); } catch (e) {}
        this.activeCleanup = null;
      }
    },

    mount(container, simId) {
      this.unmount();
      if (!container) return;
      const builders = global.SIM_BUILDERS || {};
      const builder = builders[simId] || builders.scene_transform;
      const instance = builder(container);
      const canvas = container.querySelector("canvas");
      this.activeCleanup = instance.cleanup || null;

      let lastTs = performance.now();
      const loop = (now) => {
        if (!canvas || !canvas.isConnected) {
          this.unmount();
          return;
        }
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        const rectW = canvas.clientWidth || 640;
        const rectH = canvas.clientHeight || 430;
        if (canvas.width !== rectW || canvas.height !== rectH) {
          canvas.width = rectW;
          canvas.height = rectH;
        }
        const ctx = canvas.getContext("2d");
        instance.draw(ctx, canvas.width, canvas.height, dt);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
  };

  global.SIM_CATALOG = SIM_CATALOG;
  global.SimulatorHost = SimulatorHost;
})(window);
