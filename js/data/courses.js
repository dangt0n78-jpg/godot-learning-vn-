/* =========================================================
   Curriculum Architecture (2 Major Parts):
   PART 1 ("code"): 9 Coding Courses (B01 - B38, incl. Hollow Knight Game Feel)
   PART 2 ("editor"): 4 Non-Code Godot 4 Editor & Inspector Courses (E01 - E12)
   Translated directly from https://docs.godotengine.org/en/stable/
   ========================================================= */
(function (global) {
  "use strict";

  const COURSE_PARTS = [
    {
      id: "code",
      title: "Phần 1: Lập Trình Game 2D & GDScript 4",
      subtitle: "9 khóa học chuyên sâu về code GDScript 4, Vật lý, Kiến trúc & Hollow Knight Game Feel."
    },
    {
      id: "editor",
      title: "Phần 2: Godot 4 Editor, Inspector & Công Cụ Không Code",
      subtitle: "4 khóa học dịch trực tiếp từ tài liệu chính thức Godot Stable Docs — làm chủ 100% trình soạn thảo."
    }
  ];

  const COURSES = [
    // ================= PART 1: CODING COURSES (B01 - B38) =================
    {
      id: "c-foundations",
      partGroup: "code",
      level: "Cơ bản",
      levelClass: "badge-beginner",
      title: "Nền Tảng Godot & GDScript 4",
      description: "Tư duy Scene Tree, hệ tọa độ Node2D, viết script GDScript 4 chuẩn xác và giao tiếp Signal.",
      parts: [
        { id: "sub-scene-node2d", title: "Khóa con: Cây Cảnh & Tọa Độ Node2D", lessonIds: ["B01", "B02"] },
        { id: "sub-gdscript-core", title: "Khóa con: Ngôn Ngữ GDScript 4 Cốt Lõi", lessonIds: ["B03", "B04", "B05"] },
        { id: "sub-signal-group", title: "Khóa con: Giao Tiếp Signal & Group", lessonIds: ["B06"] }
      ]
    },
    {
      id: "c-physics-2d",
      partGroup: "code",
      level: "Cơ bản -> Trung cấp",
      levelClass: "badge-beginner",
      title: "Chuyển Động & Vật Lý Va Chạm 2D",
      description: "Điều khiển nhân vật Top-Down & Platformer, 4 loại Body 2D, Layer/Mask trong Editor, Hitbox/Hurtbox và RayCast2D.",
      parts: [
        { id: "sub-character-move", title: "Khóa con: Điều Khiển CharacterBody2D", lessonIds: ["B07", "B08"] },
        { id: "sub-collision-sensors", title: "Khóa con: Vật Lý, Hitbox & Cảm Biến", lessonIds: ["B09", "B10", "B11", "B12"] }
      ]
    },
    {
      id: "c-anim-feel",
      partGroup: "code",
      level: "Trung cấp",
      levelClass: "badge-intermediate",
      title: "Hoạt Ảnh, Camera & Game Feel Cơ Bản",
      description: "AnimatedSprite2D, Timeline AnimationPlayer, Tween nâng cao, AnimationTree, Camera2D và Hitstop/Knockback.",
      parts: [
        { id: "sub-animation-tween", title: "Khóa con: Hoạt Ảnh & Tween Nâng Cao", lessonIds: ["B13", "B14"] },
        { id: "sub-camera-gamefeel", title: "Khóa con: Camera2D & Game Feel Chiến Đấu", lessonIds: ["B15", "B16"] }
      ]
    },
    {
      id: "c-world-audio",
      partGroup: "code",
      level: "Trung cấp",
      levelClass: "badge-intermediate",
      title: "Bản Đồ, Ánh Sáng & Âm Thanh 2D",
      description: "Dựng màn chơi TileMapLayer & Y-Sort, ánh sáng đổ bóng 2D, GPUParticles2D và hệ thống Audio Bus.",
      parts: [
        { id: "sub-tilemap-ysort", title: "Khóa con: TileMapLayer, Parallax2D & Y-Sort", lessonIds: ["B17"] },
        { id: "sub-lighting-particles", title: "Khóa con: Ánh Sáng 2D & Hiệu Ứng Hạt", lessonIds: ["B18", "B19"] },
        { id: "sub-audio-2d", title: "Khóa con: Âm Thanh 2D & Audio Bus Editor", lessonIds: ["B20"] }
      ]
    },
    {
      id: "c-ui-hud",
      partGroup: "code",
      level: "Trung cấp",
      levelClass: "badge-intermediate",
      title: "Giao Diện Người Dùng (UI) & HUD",
      description: "Làm chủ Control Anchors, Center/Panel/Margin Containers, CanvasLayer HUD và Pause Menu.",
      parts: [
        { id: "sub-control-layout", title: "Khóa con: Control, Anchors & Containers", lessonIds: ["B21"] },
        { id: "sub-hud-pause", title: "Khóa con: CanvasLayer HUD & Process Mode", lessonIds: ["B22"] }
      ]
    },
    {
      id: "c-architecture",
      partGroup: "code",
      level: "Nâng cao",
      levelClass: "badge-advanced",
      title: "Kiến Trúc Game 2D Nâng Cao",
      description: "Finite State Machine (FSM), Custom Resource, lưu tải dữ liệu JSON trong user://, Autoload & EventBus.",
      parts: [
        { id: "sub-fsm-data", title: "Khóa con: State Machine, Resource & Save/Load", lessonIds: ["B23", "B24", "B25"] },
        { id: "sub-autoload-flow", title: "Khóa con: Autoload, EventBus & Đổi Cảnh", lessonIds: ["B26"] }
      ]
    },
    {
      id: "c-ai-perf-shader",
      partGroup: "code",
      level: "Nâng cao",
      levelClass: "badge-advanced",
      title: "AI Tìm Đường, Tối Ưu & 2D Shaders",
      description: "Path2D, NavigationAgent2D, Object Pooling, MultiMeshInstance2D và CanvasItem Shader + BackBufferCopy.",
      parts: [
        { id: "sub-ai-nav", title: "Khóa con: Path2D & NavigationAgent2D", lessonIds: ["B27", "B28"] },
        { id: "sub-optimization", title: "Khóa con: Object Pooling & MultiMeshInstance2D", lessonIds: ["B29", "B30"] },
        { id: "sub-shaders-2d", title: "Khóa con: 2D Shaders, lerp() & BackBufferCopy", lessonIds: ["B31"] }
      ]
    },
    {
      id: "c-capstone-2d",
      partGroup: "code",
      level: "Thực chiến",
      levelClass: "badge-advanced",
      title: "Thực Chiến Hệ Thống Game 2D Hoàn Chỉnh",
      description: "Tổng hợp kiến thức dựng Wave Spawner, Hệ thống Súng/Đạn tối ưu và Quy trình Export Game 2D.",
      parts: [
        { id: "sub-gameplay-systems", title: "Khóa con: Hệ Thống Gameplay & Đóng Gói 2D", lessonIds: ["B32", "B33", "B34"] }
      ]
    },
    {
      id: "c-game-feel-pro",
      partGroup: "code",
      level: "Chuyên sâu",
      levelClass: "badge-advanced",
      title: "Nghệ Thuật Game Feel Chuẩn Hollow Knight",
      description: "Chuyên đề di chuyển sắc bén (Accel/Decel/Turnaround), Apex Hang, Corner Correction, Dash/Wall Slide, Down-Slash Pogo & Combat Juice.",
      parts: [
        { id: "sub-hk-move", title: "Khóa con: Di Chuyển Mặt Đất & Trên Không", lessonIds: ["B35"] },
        { id: "sub-hk-jump", title: "Khóa con: Kỹ Thuật Nhảy Đỉnh Cao", lessonIds: ["B36"] },
        { id: "sub-hk-abilities", title: "Khóa con: Dash, Wall Slide & Pogo Slash", lessonIds: ["B37"] },
        { id: "sub-hk-combat", title: "Khóa con: Phản Hồi Chiến Đấu & Camera Lead", lessonIds: ["B38"] }
      ]
    },

    // ================= PART 2: NON-CODE GODOT 4 EDITOR & INSPECTOR (E01 - E12) =================
    {
      id: "c-editor-workspace",
      partGroup: "editor",
      level: "Godot Editor",
      levelClass: "badge-editor",
      title: "Giao Diện Godot Editor, Docks & Viewport 2D",
      description: "Dịch từ Godot Docs: Project Manager, 4 Màn hình chính, FileSystem, Import Texture (Nearest vs Linear) và Gizmos/Snapping.",
      parts: [
        { id: "sub-ed-intro", title: "Khóa con: Làm Quen Workspace & Import Tài Nguyên", lessonIds: ["E01", "E02", "E03"] }
      ]
    },
    {
      id: "c-editor-inspector",
      partGroup: "editor",
      level: "Godot Editor",
      levelClass: "badge-editor",
      title: "Bảng Inspector, Node Dock & Project Settings",
      description: "Làm chủ Sub-Resources, Make Unique, nút Revert, nối Signal & đặt Group bằng chuột và cấu hình InputMap/Window Stretch.",
      parts: [
        { id: "sub-ed-inspector", title: "Khóa con: Inspector, Signals GUI & Cài Đặt Dự Án", lessonIds: ["E04", "E05", "E06"] }
      ]
    },
    {
      id: "c-editor-2d-ui",
      partGroup: "editor",
      level: "Godot Editor",
      levelClass: "badge-editor",
      title: "Vẽ Map TileSet, Timeline Animation & Theme UI",
      description: "Thiết kế màn chơi Auto-Tile Terrains, Animation Curves (Nearest/Linear/Cubic/Bezier) và Theme StyleBoxFlat hoàn toàn trực quan.",
      parts: [
        { id: "sub-ed-design", title: "Khóa con: Công Cụ Thiết Kế Màn Chơi, Hoạt Ảnh & UI", lessonIds: ["E07", "E08", "E09"] }
      ]
    },
    {
      id: "c-editor-polish-export",
      partGroup: "editor",
      level: "Godot Editor",
      levelClass: "badge-editor",
      title: "Audio Bus, VisualShader, Debugger & Export",
      description: "Phối âm thanh trên Audio Dock, nối node VisualShader không code, soi hiệu năng Debugger/Profiler & đóng gói xuất game.",
      parts: [
        { id: "sub-ed-ship", title: "Khóa con: Âm Thanh, VisualShader, Gỡ Lỗi & Xuất Bản", lessonIds: ["E10", "E11", "E12"] }
      ]
    }
  ];

  global.COURSE_PARTS = COURSE_PARTS;
  global.COURSES = COURSES;
})(window);
