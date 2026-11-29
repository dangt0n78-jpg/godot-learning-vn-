/* =========================================================
   Curriculum Architecture: 8 Named 2D Courses, 16 Sub-Courses, 34 Lessons
   Focused solely on 2D Game Development (3D remains in Node Dictionary)
   ========================================================= */
(function (global) {
  "use strict";

  const COURSES = [
    {
      id: "c-foundations",
      level: "Cơ bản",
      levelClass: "badge-beginner",
      title: "Nền Tảng Godot & GDScript 4",
      description: "Tư duy Scene Tree, hệ tọa độ Node2D, viết script GDScript 4 chuẩn xác và giao tiếp Signal.",
      parts: [
        {
          id: "sub-scene-node2d",
          title: "Khóa con: Cây Cảnh & Tọa Độ Node2D",
          lessonIds: ["B01", "B02"]
        },
        {
          id: "sub-gdscript-core",
          title: "Khóa con: Ngôn Ngữ GDScript 4 Cốt Lõi",
          lessonIds: ["B03", "B04", "B05"]
        },
        {
          id: "sub-signal-group",
          title: "Khóa con: Giao Tiếp Signal & Group",
          lessonIds: ["B06"]
        }
      ]
    },
    {
      id: "c-physics-2d",
      level: "Cơ bản -> Trung cấp",
      levelClass: "badge-beginner",
      title: "Chuyển Động & Vật Lý Va Chạm 2D",
      description: "Điều khiển nhân vật Top-Down & Platformer, 4 loại Body 2D, Layer/Mask trong Editor, Hitbox/Hurtbox và RayCast2D.",
      parts: [
        {
          id: "sub-character-move",
          title: "Khóa con: Điều Khiển CharacterBody2D",
          lessonIds: ["B07", "B08"]
        },
        {
          id: "sub-collision-sensors",
          title: "Khóa con: Vật Lý, Hitbox & Cảm Biến",
          lessonIds: ["B09", "B10", "B11", "B12"]
        }
      ]
    },
    {
      id: "c-anim-feel",
      level: "Trung cấp",
      levelClass: "badge-intermediate",
      title: "Hoạt Ảnh, Camera & Game Feel 2D",
      description: "AnimatedSprite2D, Timeline AnimationPlayer, Tween nâng cao, AnimationTree, Camera2D và cảm giác chiến đấu.",
      parts: [
        {
          id: "sub-animation-tween",
          title: "Khóa con: Hoạt Ảnh & Tween Nâng Cao",
          lessonIds: ["B13", "B14"]
        },
        {
          id: "sub-camera-gamefeel",
          title: "Khóa con: Camera2D & Game Feel Chiến Đấu",
          lessonIds: ["B15", "B16"]
        }
      ]
    },
    {
      id: "c-world-audio",
      level: "Trung cấp",
      levelClass: "badge-intermediate",
      title: "Bản Đồ, Ánh Sáng & Âm Thanh 2D",
      description: "Dựng màn chơi TileMapLayer & Y-Sort, ánh sáng đổ bóng 2D, GPUParticles2D và hệ thống Audio Bus.",
      parts: [
        {
          id: "sub-tilemap-ysort",
          title: "Khóa con: TileMapLayer, Parallax2D & Y-Sort",
          lessonIds: ["B17"]
        },
        {
          id: "sub-lighting-particles",
          title: "Khóa con: Ánh Sáng 2D & Hiệu Ứng Hạt",
          lessonIds: ["B18", "B19"]
        },
        {
          id: "sub-audio-2d",
          title: "Khóa con: Âm Thanh 2D & Audio Bus Editor",
          lessonIds: ["B20"]
        }
      ]
    },
    {
      id: "c-ui-hud",
      level: "Trung cấp",
      levelClass: "badge-intermediate",
      title: "Giao Diện Người Dùng (UI) & HUD",
      description: "Làm chủ Control Anchors, Center/Panel/Margin Containers, CanvasLayer HUD và Pause Menu.",
      parts: [
        {
          id: "sub-control-layout",
          title: "Khóa con: Control, Anchors & Containers",
          lessonIds: ["B21"]
        },
        {
          id: "sub-hud-pause",
          title: "Khóa con: CanvasLayer HUD & Process Mode",
          lessonIds: ["B22"]
        }
      ]
    },
    {
      id: "c-architecture",
      level: "Nâng cao",
      levelClass: "badge-advanced",
      title: "Kiến Trúc Game 2D Nâng Cao",
      description: "Finite State Machine (FSM), Custom Resource, lưu tải dữ liệu JSON trong user://, Autoload & EventBus.",
      parts: [
        {
          id: "sub-fsm-data",
          title: "Khóa con: State Machine, Resource & Save/Load",
          lessonIds: ["B23", "B24", "B25"]
        },
        {
          id: "sub-autoload-flow",
          title: "Khóa con: Autoload, EventBus & Đổi Cảnh",
          lessonIds: ["B26"]
        }
      ]
    },
    {
      id: "c-ai-perf-shader",
      level: "Nâng cao",
      levelClass: "badge-advanced",
      title: "AI Tìm Đường, Tối Ưu & 2D Shaders",
      description: "Path2D, NavigationAgent2D, Object Pooling, MultiMeshInstance2D và CanvasItem Shader + BackBufferCopy.",
      parts: [
        {
          id: "sub-ai-nav",
          title: "Khóa con: Path2D & NavigationAgent2D",
          lessonIds: ["B27", "B28"]
        },
        {
          id: "sub-optimization",
          title: "Khóa con: Object Pooling & MultiMeshInstance2D",
          lessonIds: ["B29", "B30"]
        },
        {
          id: "sub-shaders-2d",
          title: "Khóa con: 2D Shaders, lerp() & BackBufferCopy",
          lessonIds: ["B31"]
        }
      ]
    },
    {
      id: "c-capstone-2d",
      level: "Thực chiến",
      levelClass: "badge-advanced",
      title: "Thực Chiến Hệ Thống Game 2D Hoàn Chỉnh",
      description: "Tổng hợp kiến thức dựng Wave Spawner, Hệ thống Súng/Đạn tối ưu và Quy trình Export Game 2D.",
      parts: [
        {
          id: "sub-gameplay-systems",
          title: "Khóa con: Hệ Thống Gameplay & Đóng Gói 2D",
          lessonIds: ["B32", "B33", "B34"]
        }
      ]
    }
  ];

  global.COURSES = COURSES;
})(window);
