/* =========================================================
   Lessons B25 - B34 (Courses: Save/Autoload, AI/Perf/Shader, 2D Capstone)
   ========================================================= */
(function (global) {
  "use strict";

  const LESSONS_PART3 = [
    {
      id: "B25", num: 25, courseId: "c-architecture",
      partTitle: "Khóa con: State Machine, Resource & Save/Load",
      title: "Lưu & Tải Game (user://, FileAccess & JSON)",
      subtitle: "Ghi tiến trình chơi bền vững ra ổ cứng để hoạt động cả sau khi Export game.",
      whatYouLearn: "Sự khác nhau giữa res:// (chỉ đọc khi xuất game) và user:// (ghi được trên mọi hệ điều hành), quy trình tuần tự hóa Dictionary bằng JSON.stringify() và đọc lại an toàn với FileAccess.",
      whyItMatters: "Giúp người chơi không mất dữ liệu màn chơi, vàng, trang bị sau khi thoát game.",
      simulatorId: "resource_save_lab",
      sceneTree: [
        { indent: 0, name: "SaveManager", type: "Node", note: "Đọc/Ghi JSON tại user://save.json" }
      ],
      sections: [
        {
          heading: "1. Sự khác biệt sống còn giữa res:// và user://",
          bodyHtml: `<p>Khi nhấn F5 chạy thử trong Godot Editor, thư mục dự án <code class="inline">res://</code> có vẻ cho phép ghi tệp bình thường. <strong>Nhưng</strong> ngay khi bạn Export game thành file <code class="inline">.exe</code>, <code class="inline">.apk</code> hay chạy trên trình duyệt Web, toàn bộ <code class="inline">res://</code> bị đóng gói nén chặt ở chế độ <strong>Chỉ đọc (Read-only)</strong>!</p>
          <p>Do đó mọi dữ liệu sinh ra lúc người chơi đang chơi (tiến trình màn, vàng, cài đặt âm thanh) BẮT BUỘC phải lưu vào đường dẫn đặc biệt <strong><code class="inline">user://</code></strong> — Godot sẽ tự động ánh xạ nó vào thư mục AppData an toàn trên từng hệ điều hành Windows, macOS, Linux hay IndexedDB của trình duyệt.</p>`
        },
        {
          heading: "2. Quy trình Save / Load an toàn bằng FileAccess & JSON",
          bodyHtml: `<ol>
            <li>Gom toàn bộ dữ liệu cần lưu vào một <code class="inline">Dictionary</code> gọn nhẹ.</li>
            <li>Chuyển thành chuỗi chữ bằng <code class="inline">JSON.stringify(data)</code> và mở tệp ở chế độ ghi <code class="inline">FileAccess.WRITE</code> để lưu.</li>
            <li>Khi đọc lại lúc mở game: <strong>luôn kiểm tra <code class="inline">FileAccess.file_exists(SAVE_PATH)</code> trước</strong>! Lần đầu người chơi cài game chưa hề có file save; nếu thiếu bước này game sẽ lỗi <code class="inline">null</code> và văng ngay ở màn hình chào!</li>
          </ol>`,
          code: `const SAVE_PATH: String = "user://save.json"

func save_game(data: Dictionary) -> void:
\tvar file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
\tif file:
\t\tfile.store_string(JSON.stringify(data))

func load_game() -> Dictionary:
\tif not FileAccess.file_exists(SAVE_PATH):
\t\treturn {"level": 1, "gold": 0}
\tvar file := FileAccess.open(SAVE_PATH, FileAccess.READ)
\tvar parsed = JSON.parse_string(file.get_as_text())
\treturn parsed if parsed is Dictionary else {"level": 1, "gold": 0}`
        },
        {
          heading: "3. Lưu ý kiểu dữ liệu khi làm việc với JSON",
          bodyHtml: `<p>Định dạng JSON chỉ hỗ trợ chuỗi, số, boolean, mảng và từ điển — nó <strong>không hiểu kiểu <code class="inline">Vector2</code> hay <code class="inline">Color</code></strong>! Trước khi lưu tọa độ người chơi, hãy tách riêng thành hai trường số <code class="inline">"pos_x": global_position.x, "pos_y": global_position.y</code> rồi ghép lại thành <code class="inline">Vector2(pos_x, pos_y)</code> khi tải.</p>`
        }
      ],
      commonBug: {
        title: "Không kiểm tra FileAccess.file_exists() khi người chơi mở game lần đầu",
        detail: "Lần đầu cài game file save chưa tồn tại; nếu cố gọi FileAccess.open(..., READ) rồi đọc get_as_text() sẽ gặp lỗi null. Luôn trả về Dictionary mặc định khi chưa có file."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng hoàn chỉnh bộ lưu/tải bằng <code class=\"inline\">FileAccess</code> và <code class=\"inline\">JSON</code> tại đường dẫn <code class=\"inline\">\"user://save.json\"</code>: viết hàm <code class=\"inline\">save_progress(lvl, g)</code> mở file ở chế độ <code class=\"inline\">FileAccess.WRITE</code> và lưu chuỗi JSON chứa <code class=\"inline\">\"level\"</code> và <code class=\"inline\">\"gold\"</code>; và hàm <code class=\"inline\">load_progress()</code> kiểm tra <code class=\"inline\">FileAccess.file_exists()</code>, đọc văn bản qua <code class=\"inline\">get_as_text()</code> rồi phân tích bằng <code class=\"inline\">JSON.parse_string()</code> trả về Dictionary (hoặc mặc định <code class=\"inline\">{\"level\": 1, \"gold\": 0}</code> nếu chưa có). Trong <code class=\"inline\">_ready()</code>, lưu <code class=\"inline\">(4, 520)</code>, rồi gọi <code class=\"inline\">load_progress()</code> gán vào biến <code class=\"inline\">var loaded_data</code>.",
        starterCode: `extends Node\n\nconst SAVE_PATH = "user://save.json"\nvar loaded_data: Dictionary = {}\n\nfunc _ready():\n\tsave_progress(4, 520)\n\tloaded_data = load_progress()\n\nfunc save_progress(lvl, g):\n\tpass\n\nfunc load_progress():\n\treturn {}`,
        hint: "Trong save_progress: var d = {\"level\": lvl, \"gold\": g}; var f = FileAccess.open(SAVE_PATH, FileAccess.WRITE); f.store_string(JSON.stringify(d)). Trong load_progress: nếu FileAccess.file_exists(SAVE_PATH): đọc f.get_as_text() và return JSON.parse_string(...).",
        solution: `extends Node\n\nconst SAVE_PATH = "user://save.json"\nvar loaded_data: Dictionary = {}\n\nfunc _ready():\n\tsave_progress(4, 520)\n\tloaded_data = load_progress()\n\nfunc save_progress(lvl, g):\n\tvar data = {"level": lvl, "gold": g}\n\tvar f = FileAccess.open(SAVE_PATH, FileAccess.WRITE)\n\tf.store_string(JSON.stringify(data))\n\nfunc load_progress():\n\tif not FileAccess.file_exists(SAVE_PATH):\n\t\treturn {"level": 1, "gold": 0}\n\tvar f = FileAccess.open(SAVE_PATH, FileAccess.READ)\n\tvar txt = f.get_as_text()\n\treturn JSON.parse_string(txt)`,
        simConfig: {},
        tests: [
          { label: "Đã ghi file vào đường dẫn hợp lệ user://save.json", check: (r) => r.mockFiles.has("user://save.json") },
          { label: "loaded_data đọc lại đúng level = 4 và gold = 520", check: (r) => r.env.loaded_data && r.env.loaded_data.level === 4 && r.env.loaded_data.gold === 520 }
        ]
      },
        {
          title: "Bài tập 2: Trả về dữ liệu mặc định an toàn khi chưa có File Save",
          stageType: "fsm_data",
          prompt: "Viết hàm <code class=\"inline\">load_or_default()</code>: kiểm tra <code class=\"inline\">if not FileAccess.file_exists(\"user://new_save.json\"):</code> thì trả về ngay từ điển mặc định <code class=\"inline\">{\"level\": 1, \"gold\": 50}</code>. Gán kết quả trả về vào <code class=\"inline\">loaded = load_or_default()</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Node\n\nvar loaded = {}\n\nfunc _ready():\n\tloaded = load_or_default()\n\nfunc load_or_default():\n\tpass`,
          hint: "if not FileAccess.file_exists(\"user://new_save.json\"):\n\treturn {\"level\": 1, \"gold\": 50}",
          solution: `extends Node\n\nvar loaded = {}\n\nfunc _ready():\n\tloaded = load_or_default()\n\nfunc load_or_default():\n\tif not FileAccess.file_exists("user://new_save.json"):\n\t\treturn {"level": 1, "gold": 50}\n\treturn {}`,
          simConfig: {},
          tests: [
            { label: "Kiểm tra FileAccess.file_exists()", check: (r, src) => src.includes("FileAccess.file_exists") },
            { label: "Trả về mặc định level=1, gold=50 không lỗi null", check: (r) => r.env.loaded && r.env.loaded.level === 1 && r.env.loaded.gold === 50 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Đường dẫn thư mục nào cho phép ghi file Save Game trên cả Windows, Linux, Android sau khi đã Export?",
          options: ["res://save.json", "user://save.json", "C:/save.json"],
          correctIndex: 1,
          explanation: "user:// ánh xạ vào thư mục dữ liệu người dùng có quyền ghi trên mọi nền tảng."
        },
        {
          question: "Hàm nào biến đổi một Dictionary trong GDScript 4 thành chuỗi văn bản JSON để lưu ra file?",
          options: ["JSON.stringify(dict)", "JSON.parse_string(dict)", "str(dict)"],
          correctIndex: 0,
          explanation: "JSON.stringify() xuất chuỗi JSON chuẩn; còn JSON.parse_string() dùng để đọc ngược lại."
        },
        {
          question: "Trước khi mở file save bằng FileAccess.READ, tại sao phải kiểm tra FileAccess.file_exists()?",
          options: ["Vì người chơi mở game lần đầu chưa từng tạo file save nào", "Vì file JSON tự xóa sau 10 giây", "Để mã hóa mật khẩu"],
          correctIndex: 0,
          explanation: "Nếu file chưa tồn tại, mở chế độ READ sẽ trả về null."
        }
      ]
    },

    {
      id: "B26", num: 26, courseId: "c-architecture",
      partTitle: "Khóa con: Autoload, EventBus & Đổi Cảnh",
      title: "Autoload (Singletons), EventBus & Quản lý Đổi Cảnh",
      subtitle: "Sử dụng Scene Tree với các Node bất tử nằm trên /root.",
      whatYouLearn: "Cách Autoload sống song song với CurrentScene trên đỉnh Scene Tree (/root), thiết kế EventBus truyền tin xuyên màn chơi, và cách reset dữ liệu Autoload khi Chơi Lại (Restart).",
      whyItMatters: "Giúp giữ nhạc nền không đứt quãng, lưu điểm số giữa các màn và tránh nối dây tham chiếu rối rắm.",
      simulatorId: "autoload_tree_lab",
      sceneTree: [
        { indent: 0, name: "root", type: "Window", note: "Gốc cao nhất do Godot quản lý" },
        { indent: 1, name: "GameManager", type: "Node", note: "Autoload — giữ điểm, máu, mạng sống" },
        { indent: 1, name: "EventBus", type: "Node", note: "Autoload — chỉ chứa các signal toàn cục" },
        { indent: 1, name: "Level_1", type: "Node2D", note: "Scene màn chơi hiện tại (bị thay thế khi chuyển màn)" }
      ],
      sections: [
        {
          heading: "1. Autoload (Singletons) nằm ở đâu trên Scene Tree?",
          bodyHtml: `<p>Khi game chạy, Godot tạo một cửa sổ gốc vô hình ở đỉnh cao nhất tên là <strong><code class="inline">/root</code></strong>. Màn chơi hiện tại (như <code class="inline">Level_1</code>) chỉ là một Node con nằm dưới <code class="inline">/root</code>: mỗi khi gọi <code class="inline">change_scene_to_file()</code>, Godot xóa sổ toàn bộ nhánh <code class="inline">Level_1</code> và nạp <code class="inline">Level_2</code> vào thế chỗ.</p>
          <p>Còn những Node được đăng ký làm <strong>Autoload</strong> lại đứng ngang hàng ngay dưới <code class="inline">/root</code>! Chúng được khởi tạo từ lúc mở game và <strong>tồn tại xuyên suốt mọi màn chơi</strong> mà không bị xóa đi — lý tưởng để giữ điểm số, kho đồ tổng, chuyển cảnh kèm màn hình tối dần và trình phát nhạc nền liên tục.</p>`
        },
        {
          heading: "2. Thiết kế EventBus & Khai báo trong Project Settings",
          bodyHtml: `<ol>
            <li>Tạo script <code class="inline">event_bus.gd</code> (chỉ chứa toàn khai báo <code class="inline">signal</code> toàn cục như <code class="inline">signal enemy_defeated(points: int)</code>) và <code class="inline">game_manager.gd</code>.</li>
            <li>Mở <strong>Project -> Project Settings -> Globals -> Autoload</strong> -> chọn tệp và bấm <strong>Add</strong>. Từ nay mọi script ở bất cứ đâu đều gọi được thẳng <code class="inline">EventBus.enemy_defeated.emit(10)</code> mà không cần biết vị trí cây Node!</li>
          </ol>`,
          code: `# event_bus.gd (Autoload ten: EventBus)
extends Node
signal enemy_defeated(points: int)

# game_manager.gd (Autoload ten: GameManager)
extends Node
var total_score: int = 0

func _ready() -> void:
\tEventBus.enemy_defeated.connect(_on_enemy_defeated)

func _on_enemy_defeated(pts: int) -> void:
\ttotal_score += pts

func reset_run() -> void:
\ttotal_score = 0`
        },
        {
          heading: "3. Đừng quên hàm reset_run() khi bấm Chơi Lại!",
          bodyHtml: `<p>Vì Autoload bất tử xuyên màn, lệnh <code class="inline">get_tree().reload_current_scene()</code> <strong>CHỈ khởi động lại bản đồ màn chơi, KHÔNG tự đặt lại các biến trên <code class="inline">GameManager</code></strong>! Luôn viết hàm <code class="inline">GameManager.reset_run()</code> để trả máu, vàng, điểm số về ban đầu trước khi vào ván mới.</p>`
        }
      ],
      commonBug: {
        title: "Quên reset biến trên Autoload khi người chơi thua và bấm Chơi Lại",
        detail: "reload_current_scene() CHỈ khởi tạo lại màn chơi hiện tại, KHÔNG reset Autoload! Luôn có hàm reset_run() trên GameManager để đặt lại điểm và máu."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Mô phỏng kiến trúc EventBus + GameManager: khai báo <code class=\"inline\">signal enemy_killed(pts)</code>, biến <code class=\"inline\">var score = 0</code> và <code class=\"inline\">var kills = 0</code>. Trong <code class=\"inline\">_ready()</code> kết nối <code class=\"inline\">enemy_killed</code> với hàm <code class=\"inline\">_on_enemy_killed</code> (mỗi lần nhận sẽ cộng <code class=\"inline\">score += pts</code> và tăng <code class=\"inline\">kills += 1</code>). Phát tín hiệu giết 2 quái (40 điểm và 60 điểm), sau đó gọi hàm <code class=\"inline\">switch_level(\"res://levels/level2.tscn\")</code> (bên trong gọi <code class=\"inline\">get_tree().change_scene_to_file(path)</code>) và viết thêm hàm <code class=\"inline\">reset_run()</code> đưa <code class=\"inline\">score</code> và <code class=\"inline\">kills</code> về 0 (chưa gọi reset_run trong _ready để giữ kết quả kiểm tra).",
        starterCode: `extends Node\n\nsignal enemy_killed(pts)\nvar score: int = 0\nvar kills: int = 0\n\nfunc _ready():\n\tpass\n\nfunc _on_enemy_killed(pts):\n\tpass\n\nfunc switch_level(path):\n\tpass\n\nfunc reset_run():\n\tpass`,
        hint: "enemy_killed.connect(_on_enemy_killed); enemy_killed.emit(40); enemy_killed.emit(60); switch_level(\"res://levels/level2.tscn\").",
        solution: `extends Node\n\nsignal enemy_killed(pts)\nvar score: int = 0\nvar kills: int = 0\n\nfunc _ready():\n\tenemy_killed.connect(_on_enemy_killed)\n\tenemy_killed.emit(40)\n\tenemy_killed.emit(60)\n\tswitch_level("res://levels/level2.tscn")\n\nfunc _on_enemy_killed(pts):\n\tscore += pts\n\tkills += 1\n\nfunc switch_level(path):\n\tget_tree().change_scene_to_file(path)\n\nfunc reset_run():\n\tscore = 0\n\tkills = 0`,
        simConfig: {},
        tests: [
          { label: "Đã nối signal qua .connect() và cập nhật score = 100, kills = 2", check: (r) => r.env.score === 100 && r.env.kills === 2 && r.callsLog.some(c => c.includes("connect")) },
          { label: "Đã chuyển màn qua get_tree().change_scene_to_file()", check: (r) => r.callsLog.some(c => c.includes("change_scene")) },
          { label: "Có hàm reset_run() dọn dữ liệu Autoload khi chơi lại", check: (r, src) => r.functions.has("reset_run") && src.includes("score = 0") }
        ]
      },
        {
          title: "Bài tập 2: Đặt lại Autoload trước khi Reload Scene (reset_run)",
          stageType: "fsm_data",
          prompt: "Cho <code class=\"inline\">var total_score: int = 350</code> và <code class=\"inline\">var player_hp: int = 20</code>. Viết hàm <code class=\"inline\">reset_run()</code> trả <code class=\"inline\">total_score = 0</code>, <code class=\"inline\">player_hp = 100</code> và nạp lại <code class=\"inline\">get_tree().change_scene_to_file(\"res://scenes/level_1.tscn\")</code>. Gọi <code class=\"inline\">reset_run()</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Node\n\nvar total_score: int = 350\nvar player_hp: int = 20\n\nfunc _ready():\n\treset_run()\n\nfunc reset_run():\n\tpass`,
          hint: "total_score = 0\nplayer_hp = 100\nget_tree().change_scene_to_file(\"res://scenes/level_1.tscn\")",
          solution: `extends Node\n\nvar total_score: int = 350\nvar player_hp: int = 20\n\nfunc _ready():\n\treset_run()\n\nfunc reset_run():\n\ttotal_score = 0\n\tplayer_hp = 100\n\tget_tree().change_scene_to_file("res://scenes/level_1.tscn")`,
          simConfig: {},
          tests: [
            { label: "Đã reset total_score = 0 và player_hp = 100", check: (r) => r.env.total_score === 0 && r.env.player_hp === 100 },
            { label: "Đã chuyển lại scene level_1.tscn", check: (r) => r.callsLog.some(c => c.includes("level_1.tscn")) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Đăng ký một script làm Autoload (Singleton) ở đâu trong Godot Editor?",
          options: ["Project -> Project Settings -> Globals -> Autoload", "Inspector của Camera2D", "Tab Audio ở đáy Editor"],
          correctIndex: 0,
          explanation: "Tab Globals -> Autoload tự động gắn Node/Script đó vào /root khi game khởi chạy."
        },
        {
          question: "Khi gọi get_tree().reload_current_scene(), chuyện gì xảy ra với các biến trong Autoload GameManager?",
          options: ["Tự động về 0 hết", "Giữ nguyên giá trị hiện tại vì Autoload không nằm trong Scene màn chơi", "Bị xóa khỏi cây Scene Tree"],
          correctIndex: 1,
          explanation: "Cần tự viết hàm reset dữ liệu trên Autoload khi bắt đầu màn mới hoặc chơi lại."
        },
        {
          question: "Mục đích chính của EventBus Autoload là gì?",
          options: ["Chứa các signal dùng chung toàn game để các hệ thống ở xa giao tiếp không cần biết nhau", "Vẽ hàng nghìn Sprite2D cùng lúc", "Tạo bóng đổ 2D"],
          correctIndex: 0,
          explanation: "EventBus giảm phụ thuộc chéo giữa Enemy, Coin, QuestManager, Achievement và UI."
        }
      ]
    },

    // ================= COURSE 7: AI, OPTIMIZATION & SHADERS =================
    {
      id: "B27", num: 27, courseId: "c-ai-perf-shader",
      partTitle: "Khóa con: Path2D & NavigationAgent2D",
      title: "Quỹ đạo Tuần tra với Path2D & PathFollow2D",
      subtitle: "Điều khiển lính gác, bẫy cưa và sóng quái đi dọc đường cong Curve2D.",
      whatYouLearn: "Vẽ Curve2D bằng Path2D trong Editor, đặt PathFollow2D làm con trực tiếp, điều khiển progress / progress_ratio và thuộc tính rotates / loop.",
      whyItMatters: "Chỉ cần vài dòng code là tạo được lính đi tuần theo hình vòng cung hoặc đoàn quái Tower Defense đi đúng làn đường.",
      simulatorId: "nav_tree_lab",
      sceneTree: [
        { indent: 0, name: "PatrolPath", type: "Path2D", note: "Vẽ các điểm đường cong trong Editor" },
        { indent: 1, name: "PathFollower", type: "PathFollow2D", note: "Bắt buộc là con trực tiếp của Path2D" },
        { indent: 2, name: "SawBlade", type: "Area2D", note: "Lưỡi cưa đi theo PathFollow2D" }
      ],
      sections: [
        {
          heading: "1. Thiết lập Path2D & PathFollow2D trong Godot Editor",
          bodyHtml: `<p>Muốn tạo bẫy lưỡi cưa chạy dọc hành lang, đoàn tàu lượn hay đội hình quái Tower Defense đi theo cung đường uốn lượn mà không phải lập trình tọa độ phức tạp, hãy dùng cặp bài trùng <code class="inline">Path2D</code> + <code class="inline">PathFollow2D</code>:</p>
          <ol>
            <li>Thêm Node <code class="inline">Path2D</code> -> nhìn thanh công cụ phía trên Viewport bấm công cụ <em>Add Point</em> chấm lần lượt từng điểm neo tạo đường cong <code class="inline">Curve2D</code> (có nút <em>Close Curve</em> nếu muốn thành vòng khép kín).</li>
            <li>Thêm <code class="inline">PathFollow2D</code> làm <strong>con trực tiếp của <code class="inline">Path2D</code></strong> rồi đặt lưỡi cưa / lính gác làm con của <code class="inline">PathFollow2D</code>.</li>
          </ol>`
        },
        {
          heading: "2. Phân biệt progress vs progress_ratio & Thuộc tính rotates",
          bodyHtml: `<ul>
            <li><strong><code class="inline">progress</code>:</strong> Quãng đường đã đi tính bằng đơn vị <strong>pixel</strong>. Nên dùng khi muốn đối tượng di chuyển với tốc độ cố định (ví dụ <code class="inline">120 px/s</code>) dù đường dài hay ngắn.</li>
            <li><strong><code class="inline">progress_ratio</code>:</strong> Tỉ lệ chuẩn hóa từ <code class="inline">0.0</code> (điểm đầu) tới <code class="inline">1.0</code> (điểm cuối). Rất tiện để làm tuần tra qua lại (Ping-Pong) hoặc đặt sẵn nhiều vật ở 25%, 50%, 75% đường!</li>
            <li><strong><code class="inline">rotates</code>:</strong> Mặc định bật <code class="inline">true</code> khiến Node con tự xoay mũi theo tiếp tuyến đường cong (hợp cho xe cộ/tên lửa). Nhưng nếu làm nhân vật Top-Down hoặc bệ đỡ đứng ngang, hãy đặt <strong><code class="inline">rotates = false</code></strong> kẻo nhân vật lộn ngược đầu khi quay lại!</li>
          </ul>`,
          code: `extends PathFollow2D

@export var patrol_speed: float = 120.0

func _process(delta: float) -> void:
\t# Tu dong lap lai neu loop = true
\tprogress += patrol_speed * delta`
        },
        {
          heading: "3. Ghi chú nhỏ: Path2D không tự vẽ đường khi vào game",
          bodyHtml: `<p>Đường kẻ màu vàng/xanh của <code class="inline">Path2D</code> chỉ hiển thị trong Editor để bạn thiết kế. Nếu bạn muốn người chơi nhìn thấy đường ray tàu hoặc mũi tên dẫn đường khi đang chơi, chỉ cần chép mảng điểm <code class="inline">$Path2D.curve.get_baked_points()</code> đưa vào thuộc tính <code class="inline">points</code> của một Node <code class="inline">Line2D</code>!</p>`
        }
      ],
      commonBug: {
        title: "Đặt PathFollow2D ngang hàng với Path2D thay vì làm con trực tiếp",
        detail: "PathFollow2D chỉ đọc được Curve2D khi nằm ngay bên dưới Path2D trong Scene Tree!"
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết bộ điều khiển tuần tra qua lại (Ping-Pong) cho <code class=\"inline\">$PatrolPath/Follower</code>: dùng biến <code class=\"inline\">var ratio = 0.0</code> và hướng <code class=\"inline\">var dir = 1</code>, hàm <code class=\"inline\">step_patrol(delta)</code> cộng <code class=\"inline\">ratio += dir * 0.5 * delta</code>; nếu <code class=\"inline\">ratio >= 1.0</code> thì kẹp <code class=\"inline\">ratio = 1.0</code> và đảo <code class=\"inline\">dir = -1</code>; nếu <code class=\"inline\">ratio <= 0.0</code> thì kẹp <code class=\"inline\">ratio = 0.0</code> và đảo <code class=\"inline\">dir = 1</code>; sau đó gán <code class=\"inline\">$PatrolPath/Follower.progress_ratio = ratio</code>. Trong <code class=\"inline\">_ready()</code> gọi <code class=\"inline\">step_patrol(1.2)</code> hai lần liên tiếp.",
        starterCode: `extends Node2D\n\nvar ratio: float = 0.0\nvar dir: int = 1\n\nfunc _ready():\n\tstep_patrol(1.2)\n\tstep_patrol(1.2)\n\nfunc step_patrol(delta):\n\tpass`,
        hint: "Lần 1: ratio = 0.6. Lần 2: 0.6 + 0.6 = 1.2 >= 1.0 nên kẹp ratio = 1.0 và dir = -1. Cập nhật $Follower hoặc $PatrolPath_Follower -> chú ý trong challenge dùng $Follower để tên node 1 đoạn hoặc $PatrolPath/Follower (GDScriptRunner hỗ trợ $PatrolPath/Follower!).",
        solution: `extends Node2D\n\nvar ratio: float = 0.0\nvar dir: int = 1\n\nfunc _ready():\n\tstep_patrol(1.2)\n\tstep_patrol(1.2)\n\nfunc step_patrol(delta):\n\tratio += dir * 0.5 * delta\n\tif ratio >= 1.0:\n\t\tratio = 1.0\n\t\tdir = -1\n\telif ratio <= 0.0:\n\t\tratio = 0.0\n\t\tdir = 1\n\t$PatrolPath/Follower.progress_ratio = ratio`,
        simConfig: {},
        tests: [
          { label: "Khi vượt 1.0 đã kẹp ratio = 1.0 và đảo hướng dir = -1", check: (r) => r.env.ratio === 1.0 && r.env.dir === -1 },
          { label: "Đã gán progress_ratio lên $PatrolPath/Follower", check: (r) => r.mockNodes.get("$PatrolPath/Follower")?.progress_ratio === 1.0 }
        ]
      },
        {
          title: "Bài tập 2: Tiến tới theo pixel bằng progress & delta",
          stageType: "path_nav_pool",
          prompt: "Trong <code class=\"inline\">_process(delta)</code>, cộng dồn tốc độ vào <code class=\"inline\">$PatrolPath/Follower.progress += 150.0 * delta</code> và đặt <code class=\"inline\">$PatrolPath/Follower.rotates = false</code> (chạy 10 frame, delta = 0.016).",
          starterCode: `extends Node2D\n\nfunc _ready():\n\t$PatrolPath/Follower.rotates = false\n\nfunc _process(delta):\n\tpass`,
          hint: "$PatrolPath/Follower.progress += 150.0 * delta",
          solution: `extends Node2D\n\nfunc _ready():\n\t$PatrolPath/Follower.rotates = false\n\nfunc _process(delta):\n\t$PatrolPath/Follower.progress += 150.0 * delta`,
          simConfig: { frames: 10, delta: 0.016 },
          tests: [
            { label: "Tắt tự xoay rotates = false", check: (r) => r.mockNodes.get("$PatrolPath/Follower")?.rotates === false },
            { label: "progress tăng chuẩn tới ~24.0 px", check: (r) => Math.abs((r.mockNodes.get("$PatrolPath/Follower")?.progress ?? 0) - 24.0) < 1 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Sự khác nhau giữa progress và progress_ratio trên PathFollow2D là gì?",
          options: ["progress đo bằng pixel; progress_ratio đo theo tỉ lệ chuẩn hóa 0.0 đến 1.0", "Không có sự khác nhau", "progress chỉ chạy lùi"],
          correctIndex: 0,
          explanation: "progress_ratio = 0.5 luôn là điểm chính giữa bất kể đường dài bao nhiêu pixel."
        },
        {
          question: "Nếu không muốn Sprite nhân vật tự lộn ngược đầu xuống đất khi đi nửa vòng dưới của Path2D khép kín, bạn tắt thuộc tính nào trên PathFollow2D?",
          options: ["rotates = false", "loop = false", "visible = false"],
          correctIndex: 0,
          explanation: "rotates = false giữ nguyên góc xoay của Node con."
        },
        {
          question: "Path2D tự nó có hiển thị đường vẽ trên màn hình khi chơi game không?",
          options: ["Không — chỉ chứa dữ liệu đường cong (muốn hiện nét phải chép điểm qua Line2D)", "Có, tự vẽ màu vàng", "Có nếu gắn Camera2D"],
          correctIndex: 0,
          explanation: "Path2D chỉ hiện đường nét trong Editor để thiết kế."
        }
      ]
    },

    {
      id: "B28", num: 28, courseId: "c-ai-perf-shader",
      partTitle: "Khóa con: Path2D & NavigationAgent2D",
      title: "Tìm đường thông minh: NavigationRegion2D & NavigationAgent2D",
      subtitle: "Giúp AI tự tìm đường vòng qua tường bằng lưới NavMesh trong Scene Tree.",
      whatYouLearn: "Thiết lập NavigationRegion2D & Bake NavigationPolygon trong Editor, gắn NavigationAgent2D lên Enemy, tránh đâm nhau bằng Avoidance và xử lý tránh gọi target_position quá sớm ở frame đầu.",
      whyItMatters: "Là công cụ chuẩn của Godot để quái vật tự luồn lách trong mê cung thay vì kẹt cứng vào tường.",
      simulatorId: "nav_tree_lab",
      sceneTree: [
        { indent: 0, name: "LevelAI", type: "Node2D", note: "Quản lý bản đồ và AI" },
        { indent: 1, name: "NavigationRegion2D", type: "NavigationRegion2D", note: "Chọn -> Bake NavigationPolygon trên Editor" },
        { indent: 1, name: "Enemy", type: "CharacterBody2D", note: "Di chuyển theo từng điểm mốc đường đi" },
        { indent: 2, name: "NavAgent", type: "NavigationAgent2D", note: "Tính đường đi ngắn nhất tới target_position" }
      ],
      sections: [
        {
          heading: "1. Quy trình dựng bản đồ Navigation2D trong Godot Editor",
          bodyHtml: `<ol>
            <li>Thêm Node <code class="inline">NavigationRegion2D</code> vào màn chơi -> trong Inspector tạo mới <strong>NavigationPolygon</strong> rồi vẽ bao viền toàn bộ khu vực sàn đi được (hoặc bao phủ TileMap).</li>
            <li>Trong Inspector của <code class="inline">NavigationPolygon</code>, mở mục <strong>Geometry -> Parsed Geometry Type</strong> chọn <em>Static Colliders</em> để Godot nhận diện tự động tất cả bức tường vật lý (<code class="inline">StaticBody2D</code>, <code class="inline">TileMapLayer</code>) nằm trong vùng đó.</li>
            <li>Bấm nút <strong>Bake NavigationPolygon</strong> trên thanh công cụ phía trên Viewport: Godot sẽ tự khoét rỗng các khối tường và chừa lại khoảng đệm an toàn quanh góc tường theo <code class="inline">Agent Radius</code>!</li>
          </ol>`
        },
        {
          heading: "2. Điều khiển AI bám đường với NavigationAgent2D",
          bodyHtml: `<p>Gắn Node <code class="inline">NavigationAgent2D</code> làm con trực tiếp của quái (<code class="inline">CharacterBody2D</code>). Thay vì đuổi thẳng mặt vào tường, ta chỉ việc gán đích đến <code class="inline">agent.target_position = player.global_position</code>, rồi mỗi frame hỏi mốc rẽ tiếp theo qua <code class="inline">get_next_path_position()</code> và tính hướng di chuyển:</p>`,
          code: `extends CharacterBody2D

@onready var agent: NavigationAgent2D = $NavAgent
@export var speed: float = 130.0

func _physics_process(_delta: float) -> void:
\tif agent.is_navigation_finished():
\t\treturn
\tvar next_pt: Vector2 = agent.get_next_path_position()
\tvelocity = global_position.direction_to(next_pt) * speed
\tmove_and_slide()`
        },
        {
          heading: "3. Ba mẹo tránh lỗi & tối ưu FPS với NavigationAgent2D",
          bodyHtml: `<ul>
            <li><strong>Không cập nhật đường đi từ frame 0:</strong> NavigationServer cần 1 nhịp vật lý để đồng bộ bản đồ vừa nạp — nếu vừa vào <code class="inline">_ready()</code> đã tính đường đi sẽ ra vector rỗng. Hãy dùng <code class="inline">await get_tree().physics_frame</code> hoặc <code class="inline">Timer</code> định kỳ.</li>
            <li><strong>Không tính lại path mỗi frame cho 100 con quái:</strong> Dùng một <code class="inline">Timer</code> cứ <code class="inline">0.2s–0.4s</code> mới cập nhật <code class="inline">target_position</code> một lần để tiết kiệm hàng chục lần CPU!</li>
            <li><strong>Bật Avoidance:</strong> Tích <code class="inline">Avoidance Enabled = true</code> trên <code class="inline">NavigationAgent2D</code> giúp đàn quái tự né nhau ra thay vì dồn cục vào cùng một điểm.</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Cập nhật target_position ngay trong _ready() frame 0 hoặc mỗi frame cho 100 con quái",
        detail: "NavigationServer2D chưa đồng bộ xong ở frame đầu tiên (nên đợi 1 physics_frame), và nên dùng Timer 0.2s cập nhật lại target_position định kỳ cho mượt CPU."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hàm điều hướng cho Enemy <code class=\"inline\">chase_step(agent_finished, next_pt)</code>: nếu <code class=\"inline\">agent_finished == true</code> thì đưa <code class=\"inline\">velocity</code> về <code class=\"inline\">Vector2.ZERO</code> và dừng hàm (<code class=\"inline\">return</code>); ngược lại tính vector hướng từ vị trí hiện tại <code class=\"inline\">position</code> tới điểm mốc <code class=\"inline\">next_pt</code>, nhân với <code class=\"inline\">speed = 150.0</code>, gán vào <code class=\"inline\">velocity</code> và gọi <code class=\"inline\">move_and_slide()</code>. Trong <code class=\"inline\">_ready()</code> hãy đặt <code class=\"inline\">position = Vector2(0, 0)</code> và chạy <code class=\"inline\">chase_step(false, Vector2(300, 400))</code>.",
        starterCode: `extends CharacterBody2D\n\nvar speed: float = 150.0\n\nfunc _ready():\n\tposition = Vector2(0, 0)\n\tchase_step(false, Vector2(300, 400))\n\nfunc chase_step(agent_finished, next_pt):\n\tpass`,
        hint: "Hướng từ (0, 0) tới (300, 400) là (0.6, 0.8). Nhân 150 -> velocity = Vector2(90, 120). Dùng position.direction_to(next_pt).",
        solution: `extends CharacterBody2D\n\nvar speed: float = 150.0\n\nfunc _ready():\n\tposition = Vector2(0, 0)\n\tchase_step(false, Vector2(300, 400))\n\nfunc chase_step(agent_finished, next_pt):\n\tif agent_finished:\n\t\tvelocity = Vector2.ZERO\n\t\treturn\n\tvelocity = position.direction_to(next_pt) * speed\n\tmove_and_slide()`,
        simConfig: {},
        tests: [
          { label: "velocity hướng chuẩn về (300, 400) với tốc độ 150 -> (90, 120)", check: (r) => Math.abs(r.state.velocity.x - 90) < 2 && Math.abs(r.state.velocity.y - 120) < 2 },
          { label: "Có kiểm tra agent_finished và gọi move_and_slide()", check: (r, src) => src.includes("agent_finished") && r.callsLog.includes("move_and_slide()") }
        ]
      },
        {
          title: "Bài tập 2: Dừng đứng yên mượt khi tới đích NavMesh",
          stageType: "path_nav_pool",
          prompt: "Viết hàm <code class=\"inline\">move_or_stop(pos, target)</code>: tính khoảng cách <code class=\"inline\">pos.distance_to(target)</code>; nếu nhỏ hơn <code class=\"inline\">8.0</code> thì đặt <code class=\"inline\">velocity = Vector2.ZERO</code> và đặt <code class=\"inline\">arrived = true</code>; ngược lại di chuyển tốc độ <code class=\"inline\">120.0</code> về phía <code class=\"inline\">target</code>. Gọi với <code class=\"inline\">pos = Vector2(100, 100), target = Vector2(104, 102)</code>.",
          starterCode: `extends CharacterBody2D\n\nvar arrived: bool = false\n\nfunc _ready():\n\tmove_or_stop(Vector2(100, 100), Vector2(104, 102))\n\nfunc move_or_stop(pos, target):\n\tpass`,
          hint: "if pos.distance_to(target) < 8.0:\n\tvelocity = Vector2.ZERO\n\tarrived = true\nelse:\n\tvelocity = pos.direction_to(target) * 120.0",
          solution: `extends CharacterBody2D\n\nvar arrived: bool = false\n\nfunc _ready():\n\tmove_or_stop(Vector2(100, 100), Vector2(104, 102))\n\nfunc move_or_stop(pos, target):\n\tif pos.distance_to(target) < 8.0:\n\t\tvelocity = Vector2.ZERO\n\t\tarrived = true\n\telse:\n\t\tvelocity = pos.direction_to(target) * 120.0`,
          simConfig: {},
          tests: [
            { label: "Dừng đúng lúc: velocity == (0, 0) và arrived == true", check: (r) => r.state.velocity.length() === 0 && r.env.arrived === true },
            { label: "Dùng distance_to để kiểm tra khoảng cách", check: (r, src) => src.includes("distance_to") }
          ]
        }
      ],
      quizzes: [
        {
          question: "Sau khi xếp thêm tường mới vào bản đồ, tại sao Enemy vẫn đâm vào tường đó khi dùng NavigationAgent2D?",
          options: ["Chưa bấm Bake lại NavigationPolygon trên NavigationRegion2D (hoặc chưa bật Avoidance trên NavigationObstacle2D)", "Quên gắn PointLight2D", "Thiếu Sprite2D"],
          correctIndex: 0,
          explanation: "NavMesh tĩnh cần Bake lại sau khi sửa tường, hoặc dùng NavigationObstacle2D cho vật cản di động."
        },
        {
          question: "Hàm nào trên NavigationAgent2D trả về tọa độ điểm ngoặt tiếp theo trên đường đi tránh tường?",
          options: ["get_next_path_position()", "get_final_position()", "get_collider()"],
          correctIndex: 0,
          explanation: "get_next_path_position() luôn trả về điểm mốc ngay trước mặt giúp Enemy đi vòng từng khúc cua."
        },
        {
          question: "Để nhiều con quái đi thành bầy không dẫm chồng khít lên cùng 1 điểm pixel, ta bật tính năng gì trên NavigationAgent2D?",
          options: ["Avoidance Enabled = true", "One Shot = true", "Y Sort Enabled = true"],
          correctIndex: 0,
          explanation: "Avoidance tính vận tốc né tránh giữa các AI với nhau theo thời gian thực."
        }
      ]
    },

    {
      id: "B29", num: 29, courseId: "c-ai-perf-shader",
      partTitle: "Khóa con: Tối Ưu 60 FPS",
      title: "Object Pooling & VisibleOnScreenNotifier2D",
      subtitle: "Tái sử dụng đạn & quái vật để giữ 60 FPS không bị khựng rác bộ nhớ.",
      whatYouLearn: "Viết hoàn chỉnh lớp quản lý Object Pool (tạo sẵn pool array, lấy ra kích hoạt, thu hồi về pool tắt cả visible + monitoring + process) và tự động thu hồi khi VisibleOnScreenNotifier2D báo screen_exited.",
      whyItMatters: "Game bắn súng / Bullet Hell tạo-hủy 500 viên đạn/giây bằng instantiate/queue_free sẽ bị giật lag; Object Pool giải quyết triệt để!",
      simulatorId: "pooling_multimesh_lab",
      sceneTree: [
        { indent: 0, name: "BulletPool", type: "Node", note: "Giữ sẵn mảng 100 viên đạn tạo 1 lần từ đầu" },
        { indent: 1, name: "Bullet_0", type: "Area2D", note: "Đang nghỉ: visible=false, monitoring=false" },
        { indent: 2, name: "VisibleNotifier", type: "VisibleOnScreenNotifier2D", note: "Ra khỏi màn hình -> trả về Pool!" }
      ],
      sections: [
        {
          heading: "1. Vì sao instantiate() + queue_free() liên tục làm khựng game?",
          bodyHtml: `<p>Trong game bắn súng hoặc Bullet Hell, nếu mỗi giây bạn tạo mới 300 viên đạn bằng <code class="inline">instantiate()</code> rồi vài giây sau lại xóa bằng <code class="inline">queue_free()</code>, hệ điều hành liên tục phải cấp phát vùng nhớ mới, nạp cấu trúc Node vào Scene Tree rồi lại dọn rác bộ nhớ — tạo ra những cú tụt khung hình giật cục khó chịu (stutter).</p>
          <p>Kỹ thuật <strong>Object Pooling</strong> giải quyết triệt để: tạo sẵn 100 viên đạn từ lúc tải màn chơi và giữ chúng "ngủ đông" trong mảng <code class="inline">pool</code>. Khi bắn chỉ việc lấy 1 viên đang rảnh đánh thức dậy; bay khỏi màn hình thì cho nó ngủ lại để lần sau dùng tiếp -> <strong>0 lần cấp phát bộ nhớ mới!</strong></p>`
        },
        {
          heading: "2. Viết hoàn chỉnh bộ quản lý BulletPool trong GDScript",
          bodyHtml: `<p>Mỗi viên đạn nên gắn thêm Node <code class="inline">VisibleOnScreenNotifier2D</code>: ngay khi viên đạn bay vượt ra khỏi khung nhìn Camera, signal <code class="inline">screen_exited</code> sẽ phát ra để tự thu hồi viên đạn về lại trạng thái nghỉ trong Pool!</p>`,
          code: `# BulletPool.gd
extends Node

var bullet_scene: PackedScene = preload("res://scenes/bullet.tscn")
var pool: Array[Area2D] = []

func _ready() -> void:
\tfor i in 60:
\t\tvar b: Area2D = bullet_scene.instantiate()
\t\t_deactivate(b)
\t\tadd_child(b)
\t\tpool.append(b)

func spawn_bullet(pos: Vector2) -> Area2D:
\tfor b in pool:
\t\tif not b.visible:
\t\t\tb.global_position = pos
\t\t\tb.visible = true
\t\t\tb.set_deferred("monitoring", true)
\t\t\tb.set_physics_process(true)
\t\t\treturn b
\treturn null

func _deactivate(b: Area2D) -> void:
\tb.visible = false
\tb.set_deferred("monitoring", false)
\tb.set_physics_process(false)`
        },
        {
          heading: "3. Cảnh báo: Ẩn hình (visible = false) KHÔNG tắt va chạm!",
          bodyHtml: `<p>Lỗi hay gặp nhất khi mới tự code Object Pool là chỉ gán <code class="inline">b.visible = false</code> khi đạn trúng tường! Thực chất Node ẩn hình vẫn âm thầm bay tiếp trong không gian và hộp va chạm <code class="inline">Area2D</code> vẫn kích hoạt làm chết oan con quái phía sau! Luôn khóa đủ cả 3 thứ: <strong><code class="inline">visible = false</code>, <code class="inline">monitoring = false</code> (dùng <code class="inline">set_deferred</code>), và <code class="inline">set_physics_process(false)</code></strong>.</p>`
        }
      ],
      commonBug: {
        title: "Trả đạn về Pool bằng cách chỉ đặt visible = false mà quên tắt monitoring / CollisionShape",
        detail: "Ẩn hình KHÔNG tắt va chạm! Viên đạn tàng hình vẫn gây sát thương cho quái đi ngang qua nếu quên tắt monitoring = false hoặc set_deferred('disabled', true)."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Hãy tự lập trình hệ thống Object Pool quản lý các viên đạn dạng Dictionary <code class=\"inline\">{\"active\": false, \"pos\": Vector2.ZERO}</code> gồm 3 ô tạo sẵn trong mảng <code class=\"inline\">var pool = []</code>: viết 3 hàm — <code class=\"inline\">init_pool(count)</code> tạo <code class=\"inline\">count</code> ô đang nghỉ vào <code class=\"inline\">pool</code>; <code class=\"inline\">acquire_bullet(start_pos)</code> tìm ô đầu tiên có <code class=\"inline\">\"active\" == false</code>, bật <code class=\"inline\">\"active\" = true</code>, đặt <code class=\"inline\">\"pos\" = start_pos</code> và trả về chỉ số index (trả về <code class=\"inline\">-1</code> nếu hết chỗ); và <code class=\"inline\">release_bullet(idx)</code> tắt <code class=\"inline\">pool[idx][\"active\"] = false</code>. Trong <code class=\"inline\">_ready()</code>: khởi tạo pool 3 ô, bắn 2 viên vào <code class=\"inline\">Vector2(10, 0)</code> và <code class=\"inline\">Vector2(20, 0)</code>, thu hồi viên index 0, rồi bắn thêm 1 viên vào <code class=\"inline\">Vector2(99, 0)</code> (phải tái sử dụng lại đúng index 0!).",
        starterCode: `extends Node\n\nvar pool: Array = []\nvar last_idx: int = -1\n\nfunc _ready():\n\tinit_pool(3)\n\tacquire_bullet(Vector2(10, 0))\n\tacquire_bullet(Vector2(20, 0))\n\trelease_bullet(0)\n\tlast_idx = acquire_bullet(Vector2(99, 0))\n\nfunc init_pool(count):\n\tpass\n\nfunc acquire_bullet(start_pos):\n\treturn -1\n\nfunc release_bullet(idx):\n\tpass`,
        hint: "init_pool: for i in range(count): pool.append({\"active\": false, \"pos\": Vector2.ZERO}). acquire_bullet: for i in range(pool.size()): if not pool[i][\"active\"]: bật true, gán pos, return i. release_bullet(idx): pool[idx][\"active\"] = false.",
        solution: `extends Node\n\nvar pool: Array = []\nvar last_idx: int = -1\n\nfunc _ready():\n\tinit_pool(3)\n\tacquire_bullet(Vector2(10, 0))\n\tacquire_bullet(Vector2(20, 0))\n\trelease_bullet(0)\n\tlast_idx = acquire_bullet(Vector2(99, 0))\n\nfunc init_pool(count):\n\tfor i in range(count):\n\t\tpool.append({"active": false, "pos": Vector2.ZERO})\n\nfunc acquire_bullet(start_pos):\n\tfor i in range(pool.size()):\n\t\tif not pool[i]["active"]:\n\t\t\tpool[i]["active"] = true\n\t\t\tpool[i]["pos"] = start_pos\n\t\t\treturn i\n\treturn -1\n\nfunc release_bullet(idx):\n\tpool[idx]["active"] = false`,
        simConfig: {},
        tests: [
          { label: "Pool có đúng 3 phần tử tạo sẵn", check: (r) => Array.isArray(r.env.pool) && r.env.pool.length === 3 },
          { label: "Viên bắn cuối cùng tái sử dụng đúng slot 0 với pos.x == 99", check: (r) => r.env.last_idx === 0 && r.env.pool[0].pos.x === 99 && r.env.pool[0].active === true && r.env.pool[1].active === true }
        ]
      },
        {
          title: "Bài tập 2: Tái sử dụng đạn từ Pool Array khi screen_exited",
          stageType: "path_nav_pool",
          prompt: "Cho 2 viên đạn <code class=\"inline\">$Bullet_0</code> và <code class=\"inline\">$Bullet_1</code>. Trong <code class=\"inline\">_ready()</code>: cho <code class=\"inline\">$Bullet_0</code> nghỉ hoàn toàn (<code class=\"inline\">visible = false</code> và <code class=\"inline\">monitoring = false</code>), còn đánh thức <code class=\"inline\">$Bullet_1</code> (<code class=\"inline\">visible = true</code>, <code class=\"inline\">monitoring = true</code>, <code class=\"inline\">position = Vector2(120, 80)</code>).",
          starterCode: `extends Node\n\nfunc _ready():\n\tpass`,
          hint: "$Bullet_0.visible = false\n$Bullet_0.monitoring = false\n$Bullet_1.visible = true\n$Bullet_1.monitoring = true\n$Bullet_1.position = Vector2(120, 80)",
          solution: `extends Node\n\nfunc _ready():\n\t$Bullet_0.visible = false\n\t$Bullet_0.monitoring = false\n\t$Bullet_1.visible = true\n\t$Bullet_1.monitoring = true\n\t$Bullet_1.position = Vector2(120, 80)`,
          simConfig: {},
          tests: [
            { label: "$Bullet_0 ngủ đông tắt cả visible và monitoring", check: (r) => r.mockNodes.get("$Bullet_0")?.visible === false && r.mockNodes.get("$Bullet_0")?.monitoring === false },
            { label: "$Bullet_1 tái kích hoạt tại (120, 80)", check: (r) => r.mockNodes.get("$Bullet_1")?.visible === true && r.mockNodes.get("$Bullet_1")?.position?.x === 120 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Khi đưa một viên đạn (Area2D) về trạng thái nghỉ trong Object Pool, ngoài visible = false ta PHẢI tắt thêm gì?",
          options: ["monitoring = false (và monitorable / process) để đạn tàng hình không va chạm nhầm", "queue_free() viên đạn đó", "Tắt Camera2D"],
          correctIndex: 0,
          explanation: "Đặt visible = false chỉ giấu hình vẽ, vùng va chạm vẫn hoạt động nếu không tắt monitoring."
        },
        {
          question: "VisibleOnScreenEnabler2D khác với VisibleOnScreenNotifier2D ở điểm nào?",
          options: ["VisibleOnScreenEnabler2D tự động vô hiệu hóa Node cha khi ra khỏi màn hình mà không cần viết code", "VisibleOnScreenEnabler2D vẽ ánh sáng 2D", "Không có sự khác nhau"],
          correctIndex: 0,
          explanation: "Enabler2D là phiên bản tự động của Notifier2D, giúp quái vật ở xa tự ngủ đông miễn phí CPU."
        },
        {
          question: "Nếu toàn bộ 50 ô trong Object Pool đang bận bắn cùng lúc, hàm spawn_bullet() có thể làm gì?",
          options: ["Trả về null hoặc instantiate thêm 1 viên mở rộng pool (hoặc tái sử dụng viên bắn ra lâu nhất)", "Đóng cửa sổ game ngay", "Xóa toàn bộ màn chơi"],
          correctIndex: 0,
          explanation: "Mở rộng pool động hoặc tái chế viên cũ nhất giúp game không bị lỗi thiếu đạn."
        }
      ]
    },

    {
      id: "B30", num: 30, courseId: "c-ai-perf-shader",
      partTitle: "Khóa con: Tối Ưu 60 FPS",
      title: "GPU Instancing 2D với MultiMeshInstance2D",
      subtitle: "Vẽ 5.000 ngọn cỏ, hạt mưa hoặc đàn bướm chỉ trong 1 Draw Call duy nhất.",
      whatYouLearn: "Cấu tạo MultiMeshInstance2D + tài nguyên MultiMesh, thiết lập transform_format = TRANSFORM_2D, instance_count và đặt vị trí từng bản sao qua set_instance_transform_2d().",
      whyItMatters: "Thay vì tạo 3.000 Node Sprite2D làm tụt FPS thê thảm, MultiMeshInstance2D vẽ toàn bộ cùng lúc trên GPU ở 60 FPS!",
      simulatorId: "pooling_multimesh_lab",
      sceneTree: [
        { indent: 0, name: "GrassMeadow", type: "MultiMeshInstance2D", note: "1 Node duy nhất vẽ hàng nghìn ngọn cỏ" }
      ],
      sections: [
        {
          heading: "1. Draw Calls là gì & Sức mạnh của GPU Instancing 2D?",
          bodyHtml: `<p>Mỗi Node <code class="inline">Sprite2D</code> độc lập trên màn hình đòi hỏi CPU phải gửi lệnh vẽ (<em>Draw Call</em>) riêng lẻ xuống card đồ họa kèm chi phí quản lý cây Scene Tree, biến đổi ma trận và tín hiệu. Thả 3.000 ngọn cỏ hay 3.000 giọt mưa bằng <code class="inline">Sprite2D</code> riêng lẻ sẽ kéo tụt FPS xuống dưới 20 ngay tức thì!</p>
          <p><strong><code class="inline">MultiMeshInstance2D</code></strong> gói toàn bộ hàng nghìn bản sao giống nhau (cỏ rung rinh, cánh hoa rơi, mảnh vỡ vụn, đám đông nền) vào <strong>DUY NHẤT 1 Draw Call</strong> bằng kỹ thuật GPU Instancing!</p>`
        },
        {
          heading: "2. Thiết lập MultiMeshInstance2D chuẩn trong Godot Editor",
          bodyHtml: `<ol>
            <li>Thêm Node <code class="inline">MultiMeshInstance2D</code> vào Scene -> kéo thả hình ảnh ngọn cỏ vào mục <strong>Texture</strong> trong Inspector.</li>
            <li>Ở mục <strong>Multimesh</strong> tạo <em>New MultiMesh</em> -> bấm mở rộng nó ra, ở dòng <strong>Mesh</strong> chọn <em>New QuadMesh</em> và đặt <strong>Size</strong> đúng bằng kích thước pixel ngọn cỏ (ví dụ <code class="inline">32 x 32</code> — chú ý nếu quên tạo QuadMesh sẽ không thấy gì hiện ra!).</li>
            <li>Mục <strong>Transform Format</strong> phải đặt là <strong>2D</strong> (trước khi gán số lượng <code class="inline">instance_count</code>!).</li>
          </ol>`,
          code: `extends MultiMeshInstance2D

func populate(count: int) -> void:
\t# LUON dat transform_format = TRANSFORM_2D truoc khi dat instance_count!
\tmultimesh.transform_format = MultiMesh.TRANSFORM_2D
\tmultimesh.instance_count = count
\tfor i in count:
\t\tvar pos := Vector2(randf_range(0.0, 1200.0), randf_range(0.0, 600.0))
\t\tvar rot := randf_range(-0.15, 0.15)
\t\tmultimesh.set_instance_transform_2d(i, Transform2D(rot, pos))`
        },
        {
          heading: "3. Khi nào KHÔNG nên dùng MultiMeshInstance2D?",
          bodyHtml: `<p>Vì hàng nghìn bản sao dùng chung 1 lưới và nằm chung 1 Node, từng ngọn cỏ riêng lẻ <strong>không có hitbox va chạm vật lý hay script riêng</strong>. Hãy kết hợp: dùng <code class="inline">MultiMeshInstance2D</code> cho cảnh quan nền số lượng khổng lồ, còn quái vật/đạn tương tác giữ nguyên ở Node Scene + Object Pool.</p>`
        }
      ],
      commonBug: {
        title: "Quên đặt transform_format = TRANSFORM_2D trước khi gán instance_count",
        detail: "Thay đổi transform_format sau khi đã gán instance_count sẽ xóa sạch dữ liệu cũ! Luôn cấu hình transform_format trước."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Giả lập thuật toán phân bố hàng rào/cỏ theo lưới cho <code class=\"inline\">MultiMeshInstance2D</code>: viết hàm <code class=\"inline\">generate_grid_positions(cols, rows, spacing)</code> (gọi trong <code class=\"inline\">_ready()</code> với <code class=\"inline\">4, 3, 32</code>) lưu tất cả tọa độ <code class=\"inline\">Vector2(c * spacing, r * spacing)</code> vào mảng <code class=\"inline\">var positions = []</code> và lưu tổng số lượng bản sao vào biến <code class=\"inline\">var instance_count</code>.",
        starterCode: `extends MultiMeshInstance2D\n\nvar positions: Array = []\nvar instance_count: int = 0\n\nfunc _ready():\n\tgenerate_grid_positions(4, 3, 32)\n\nfunc generate_grid_positions(cols, rows, spacing):\n\tpass`,
        hint: "Dùng 2 vòng lặp lồng nhau: for r in range(rows): for c in range(cols): positions.append(Vector2(c * spacing, r * spacing)). Cuối hàm đặt instance_count = positions.size().",
        solution: `extends MultiMeshInstance2D\n\nvar positions: Array = []\nvar instance_count: int = 0\n\nfunc _ready():\n\tgenerate_grid_positions(4, 3, 32)\n\nfunc generate_grid_positions(cols, rows, spacing):\n\tpositions.clear()\n\tfor r in range(rows):\n\t\tfor c in range(cols):\n\t\t\tpositions.append(Vector2(c * spacing, r * spacing))\n\tinstance_count = positions.size()`,
        simConfig: {},
        tests: [
          { label: "Tạo đủ 12 tọa độ lưới và instance_count == 12", check: (r) => r.env.instance_count === 12 && r.env.positions.length === 12 },
          { label: "Phần tử cuối cùng (cột 3, hàng 2) có tọa độ Vector2(96, 64)", check: (r) => r.env.positions[11] && r.env.positions[11].x === 96 && r.env.positions[11].y === 64 }
        ]
      },
        {
          title: "Bài tập 2: Rải ngẫu nhiên 5 tọa độ cỏ vào mảng positions",
          stageType: "path_nav_pool",
          prompt: "Tạo mảng rỗng <code class=\"inline\">var grass_pos = []</code>. Trong <code class=\"inline\">_ready()</code>, lặp <code class=\"inline\">for i in 5:</code> thêm <code class=\"inline\">Vector2(i * 40, randf_range(50, 150))</code> vào <code class=\"inline\">grass_pos</code> bằng <code class=\"inline\">.append()</code>.",
          starterCode: `extends MultiMeshInstance2D\n\nvar grass_pos = []\n\nfunc _ready():\n\tpass`,
          hint: "for i in 5:\n\tgrass_pos.append(Vector2(i * 40, randf_range(50, 150)))",
          solution: `extends MultiMeshInstance2D\n\nvar grass_pos = []\n\nfunc _ready():\n\tfor i in 5:\n\t\tgrass_pos.append(Vector2(i * 40, randf_range(50, 150)))`,
          simConfig: {},
          tests: [
            { label: "Mảng grass_pos chứa đủ 5 Vector2", check: (r) => Array.isArray(r.env.grass_pos) && r.env.grass_pos.length === 5 },
            { label: "Tọa độ X phần tử thứ 5 bằng 160", check: (r) => r.env.grass_pos[4] && r.env.grass_pos[4].x === 160 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Ưu điểm lớn nhất của MultiMeshInstance2D so với việc tạo 2.000 Node Sprite2D là gì?",
          options: ["Vẽ toàn bộ 2.000 bản sao chỉ trong 1 Draw Call trên GPU và không tốn chi phí Node trong Scene Tree", "Mỗi ngọn cỏ tự có CharacterBody2D", "Tự động tạo Save Game"],
          correctIndex: 0,
          explanation: "Giảm từ 2.000 lần vẽ xuống 1 lần vẽ duy nhất giúp CPU/GPU siêu nhẹ."
        },
        {
          question: "Nhược điểm nào cần lưu ý khi dùng MultiMeshInstance2D trong game Top-Down?",
          options: ["Các bản sao bên trong 1 MultiMesh vẽ cùng 1 lượt nên không Y-Sort đan xen từng chiếc với nhân vật được", "Không hỗ trợ Texture PNG", "Chỉ chạy ở 3D"],
          correctIndex: 0,
          explanation: "MultiMesh phù hợp nhất cho nền cỏ, hạt mưa, lá rơi, sao trời hoặc bầy đạn cùng lớp."
        },
        {
          question: "Khi thiết lập MultiMesh cho 2D, Transform Format trong Inspector phải chọn gì?",
          options: ["2D (TRANSFORM_2D)", "3D (TRANSFORM_3D)", "None"],
          correctIndex: 0,
          explanation: "Dùng TRANSFORM_2D để tiết kiệm bộ nhớ hơn một nửa so với 3D."
        }
      ]
    },

    {
      id: "B31", num: 31, courseId: "c-ai-perf-shader",
      partTitle: "Khóa con: 2D Shaders, lerp() & BackBufferCopy",
      title: "2D Shaders (CanvasItem), lerp()/mix() & BackBufferCopy",
      subtitle: "Gắn ShaderMaterial trên Scene Tree, hiểu hàm nội suy lerp() và đọc màn hình với BackBufferCopy.",
      whatYouLearn: "Cú pháp shader_type canvas_item, ý nghĩa hàm mix() (trong GLSL/GDShader) tương đương lerp() (trong GDScript), sửa lỗi dùng chung Material bằng Local to Scene = true, và dùng BackBufferCopy để làm Shader khúc xạ nước/kính!",
      whyItMatters: "Shader giúp tạo hiệu ứng Hit Flash, Tan biến, Phản chiếu mặt nước lung linh trực tiếp trên GPU.",
      simulatorId: "shader_editor_lab",
      sceneTree: [
        { indent: 0, name: "World", type: "Node2D", note: "Cảnh chứa Shader" },
        { indent: 1, name: "BackBufferCopy", type: "BackBufferCopy", note: "Sao chép ảnh nền phía sau vào SCREEN_TEXTURE" },
        { indent: 2, name: "GlassWaterSprite", type: "Sprite2D", note: "Đọc hint_screen_texture để bẻ cong nền" },
        { indent: 1, name: "HeroSprite", type: "Sprite2D", note: "Inspector -> Material -> Local to Scene = true" }
      ],
      sections: [
        {
          heading: "1. Giải phẫu một 2D Shader (CanvasItem) trong Godot",
          bodyHtml: `<p>Shader là chương trình nhỏ chạy song song cho hàng triệu điểm ảnh cùng lúc trực tiếp trên GPU. Để tạo Shader 2D trong Godot, chọn Node (như <code class="inline">Sprite2D</code>) -> mở <strong>Inspector -> CanvasItem -> Material -> New ShaderMaterial -> New Shader</strong>.</p>
          <ul>
            <li>Dòng đầu tiên luôn phải là <code class="inline">shader_type canvas_item;</code>.</li>
            <li>Từ khóa <code class="inline">uniform</code> giúp bạn đẩy thông số ra bảng <em>Shader Parameters</em> trên Inspector và điều khiển động từ GDScript bằng <code class="inline">material.set_shader_parameter("flash_amount", 1.0)</code>!</li>
            <li>Hàm <code class="inline">fragment()</code> chạy cho từng pixel một: đọc màu gốc tại điểm <code class="inline">UV</code> qua <code class="inline">texture(TEXTURE, UV)</code> rồi xuất kết quả cuối vào biến <code class="inline">COLOR</code>.</li>
          </ul>`
        },
        {
          heading: "2. Hiểu sâu lerp() (GDScript) và mix() (Shader)",
          bodyHtml: `<p>Hàm nội suy tuyến tính nhận 3 tham số: <code class="inline">(giá_trị_A, giá_trị_B, tỉ_lệ_t)</code> với <code class="inline">t</code> chạy từ <code class="inline">0.0</code> đến <code class="inline">1.0</code>. Tại <code class="inline">0.0</code> trả về đúng A, tại <code class="inline">1.0</code> trả về đúng B, tại <code class="inline">0.5</code> lấy trung bình cộng chính giữa! Trong GDScript hàm này tên là <strong><code class="inline">lerp()</code></strong>, còn trong ngôn ngữ GDShader tên là <strong><code class="inline">mix()</code></strong>.</p>`,
          code: `// hit_flash.gdshader
shader_type canvas_item;
uniform float flash_amount : hint_range(0.0, 1.0) = 0.0;

void fragment() {
\tvec4 base = texture(TEXTURE, UV);
\t// mix() pha tu mau goc sang trang tinh ma van giu nguyen do trong suot (base.a)
\tCOLOR = mix(base, vec4(1.0, 1.0, 1.0, base.a), flash_amount);
}`
        },
        {
          heading: "3. Local to Scene = true & Kỹ thuật BackBufferCopy",
          bodyHtml: `<ul>
            <li><strong>Chống lây Shader giữa các quái:</strong> Mặc định <code class="inline">ShaderMaterial</code> là Resource dùng chung. Nếu 1 con quái bị chém làm cả đàn quái lóe trắng theo, hãy vào Inspector của <em>ShaderMaterial -> Resource -> tích bật <strong>Local to Scene = true</strong></em>!</li>
            <li><strong>BackBufferCopy cho hiệu ứng Kính/Nước:</strong> Khi viết Shader bẻ cong cảnh vật đằng sau bằng <code class="inline">uniform sampler2D screen_tex : hint_screen_texture;</code>, hãy đặt Node nước/kính làm con của Node <strong><code class="inline">BackBufferCopy</code></strong> (<code class="inline">Copy Mode = Viewport</code>) để Godot chép sạch ảnh màn hình phía sau ra bộ nhớ đệm trước khi Shader đọc vào!</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Một con quái bị chém nhưng TẤT CẢ quái khác cũng lóe trắng theo",
        detail: "Do ShaderMaterial là Resource được chia sẻ mặc định! Trong Inspector của ShaderMaterial, mở mục Resource -> bật Local to Scene = true để mỗi con quái có bản sao tham số riêng."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Hãy viết logic làm mượt hiệu ứng Hit Flash từ GDScript dùng <code class=\"inline\">lerp()</code> và <code class=\"inline\">set_shader_parameter()</code>: viết hàm <code class=\"inline\">update_flash(delta)</code> giảm dần biến <code class=\"inline\">flash_val</code> từ <code class=\"inline\">1.0</code> về <code class=\"inline\">0.0</code> theo công thức nội suy <code class=\"inline\">flash_val = lerp(flash_val, 0.0, 10.0 * delta)</code>, rồi truyền giá trị đó vào shader của <code class=\"inline\">$HeroSprite.material.set_shader_parameter(\"flash_amount\", flash_val)</code>. Trong <code class=\"inline\">_ready()</code> hãy đặt <code class=\"inline\">flash_val = 1.0</code> và gọi <code class=\"inline\">update_flash(0.05)</code> (với delta = 0.05, 10*0.05 = 0.5 nên flash_val giảm còn 0.5!).",
        starterCode: `extends Node2D\n\nvar flash_val: float = 0.0\n\nfunc _ready():\n\tflash_val = 1.0\n\tupdate_flash(0.05)\n\nfunc update_flash(delta):\n\tpass`,
        hint: "flash_val = lerp(flash_val, 0.0, 10.0 * delta) rồi $HeroSprite.material.set_shader_parameter(\"flash_amount\", flash_val).",
        solution: `extends Node2D\n\nvar flash_val: float = 0.0\n\nfunc _ready():\n\tflash_val = 1.0\n\tupdate_flash(0.05)\n\nfunc update_flash(delta):\n\tflash_val = lerp(flash_val, 0.0, 10.0 * delta)\n\t$HeroSprite.material.set_shader_parameter("flash_amount", flash_val)`,
        simConfig: {},
        tests: [
          { label: "flash_val nội suy đúng bằng lerp() còn 0.5", check: (r) => Math.abs(r.env.flash_val - 0.5) < 0.02 },
          { label: "Đã truyền vào Shader bằng set_shader_parameter('flash_amount', 0.5)", check: (r) => {
            const sp = r.mockNodes.get("$HeroSprite");
            return sp && sp.material._params && Math.abs(sp.material._params.flash_amount - 0.5) < 0.02;
          }}
        ]
      },
        {
          title: "Bài tập 2: Tắt Hit Flash bằng Tween + set_shader_parameter",
          stageType: "path_nav_pool",
          prompt: "Kích hoạt lóe trắng <code class=\"inline\">$EnemySprite.material.set_shader_parameter(\"flash_amount\", 1.0)</code> rồi hạ về <code class=\"inline\">0.0</code>, kèm gọi <code class=\"inline\">create_tween().tween_property(self, \"flash_val\", 0.0, 0.15)</code>.",
          starterCode: `extends Sprite2D\n\nvar flash_val: float = 1.0\n\nfunc _ready():\n\tpass`,
          hint: "$EnemySprite.material.set_shader_parameter(\"flash_amount\", 0.0)\ncreate_tween().tween_property(self, \"flash_val\", 0.0, 0.15)",
          solution: `extends Sprite2D\n\nvar flash_val: float = 1.0\n\nfunc _ready():\n\t$EnemySprite.material.set_shader_parameter("flash_amount", 0.0)\n\tcreate_tween().tween_property(self, "flash_val", 0.0, 0.15)`,
          simConfig: {},
          tests: [
            { label: "Cập nhật flash_amount == 0.0 trên material", check: (r) => r.mockNodes.get("$EnemySprite")?.material?._params?.flash_amount === 0 },
            { label: "Đã chạy Tween cho flash_val", check: (r) => r.callsLog.some(c => c.includes("tween_property(\"flash_val\")")) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Node nào bắt buộc dùng khi làm 2 Shader đọc màn hình nền (hint_screen_texture) liên tiếp nhau hoặc muốn chỉ sao chép một vùng nền cố định?",
          options: ["BackBufferCopy", "CanvasModulate", "LightOccluder2D"],
          correctIndex: 0,
          explanation: "BackBufferCopy chụp lại vùng Canvas phía sau vào bộ đệm màn hình để Shader bên dưới đọc được."
        },
        {
          question: "Trong GDScript hàm lerp(10.0, 20.0, 0.25) trả về giá trị bao nhiêu?",
          options: ["12.5", "15.0", "17.5"],
          correctIndex: 0,
          explanation: "10 + (20 - 10) * 0.25 = 12.5."
        },
        {
          question: "Trong Godot 4, hàm nào đổi giá trị biến uniform bên trong ShaderMaterial từ code GDScript?",
          options: ["material.set_shader_parameter(\"name\", val)", "material.set_shader_param(\"name\", val)", "material.uniform(\"name\", val)"],
          correctIndex: 0,
          explanation: "Godot 4 đổi tên từ set_shader_param sang set_shader_parameter."
        }
      ]
    },

    // ================= COURSE 8: CAPSTONE 2D SYSTEMS =================
    {
      id: "B32", num: 32, courseId: "c-capstone-2d",
      partTitle: "Khóa con: Hệ Thống Gameplay & Đóng Gói 2D",
      title: "Hệ thống Sinh Quái Theo Đợt (Wave Spawner) & Timer",
      subtitle: "Kết hợp Timer, Signal .connect() và Marker2D tạo nhịp độ tăng dần cho game.",
      whatYouLearn: "Thiết kế Wave Spawner dùng Timer.timeout.connect(), tính số lượng quái tăng theo từng đợt (wave_num), giới hạn quái đang sống và phát Signal thông báo lên HUD.",
      whyItMatters: "Trái tim của mọi game hành động sinh tồn (Vampire Survivors, Brotato) và game thủ thành.",
      simulatorId: "signal_connect_lab",
      sceneTree: [
        { indent: 0, name: "WaveSpawner", type: "Node2D", note: "Quản lý wave hiện tại và đếm quái" },
        { indent: 1, name: "SpawnTimer", type: "Timer", note: "wait_time = 1.2s | timeout.connect()" },
        { indent: 1, name: "SpawnPoints", type: "Node2D", note: "Chứa các Marker2D quanh bản đồ" }
      ],
      sections: [
        {
          heading: "1. Cấu trúc hệ thống Wave Spawner bền vững",
          bodyHtml: `<p>Trong các game sinh tồn (Vampire Survivors, Brotato) hay thủ thành, thay vì đặt 50 con quái sẵn lên bản đồ, ta tạo một Node quản lý <code class="inline">WaveSpawner</code> kết hợp 3 thành phần gọn gàng:</p>
          <ul>
            <li><strong><code class="inline">SpawnTimer</code> (<code class="inline">Timer</code>):</strong> Cứ mỗi <code class="inline">wait_time</code> (ví dụ 1.2 giây) bắn tín hiệu <code class="inline">timeout</code> để sinh ra 1 con quái thay vì nổ ra cùng lúc gây giật hình.</li>
            <li><strong>Nhóm các điểm <code class="inline">SpawnPoints</code> (<code class="inline">Marker2D</code>):</strong> Đặt trực quan ngoài viền đấu trường để lấy tọa độ sinh quái bằng <code class="inline">marker.global_position</code>.</li>
            <li><strong>Signal <code class="inline">wave_started</code> / <code class="inline">wave_cleared</code>:</strong> Phát thông báo lên HUD hiển thị banner "ĐỢT 2 BẮT ĐẦU!" sạch sẽ theo nguyên tắc Signal Up.</li>
          </ul>`
        },
        {
          heading: "2. Tính toán nhịp độ & Theo dõi số quái còn sống",
          bodyHtml: `<p>Đừng bao giờ hẹn giờ cứng 30 giây là tự qua Wave tiếp theo vì người chơi có thể kẹt lại chưa đánh xong quái đợt cũ! Cách chính xác nhất là đếm biến <code class="inline">alive_enemies</code> (tăng khi spawn, và kết nối signal <code class="inline">enemy.tree_exited.connect(_on_enemy_removed)</code> hoặc signal chết riêng để trừ đi 1). Khi cả quái chờ sinh và quái còn sống đều về 0 mới mở đợt mới!</p>`,
          code: `signal wave_started(wave_num: int)

@export var wave: int = 1
var enemies_left_to_spawn: int = 0

func _ready() -> void:
\t$SpawnTimer.timeout.connect(_on_spawn_tick)
\tstart_wave(wave)

func start_wave(wave_num: int) -> void:
\tenemies_left_to_spawn = wave_num * 3 + 2
\twave_started.emit(wave_num)
\t$SpawnTimer.start()

func _on_spawn_tick() -> void:
\tif enemies_left_to_spawn > 0:
\t\tenemies_left_to_spawn -= 1
\t\t# _spawn_enemy_at_safe_marker()
\tif enemies_left_to_spawn <= 0:
\t\t$SpawnTimer.stop()`
        },
        {
          heading: "3. Lọc điểm Marker2D an toàn tránh mọc ngay trên đầu Player",
          bodyHtml: `<p>Trước khi chọn ngẫu nhiên một <code class="inline">Marker2D</code> để thả quái mới, hãy lọc qua điều kiện khoảng cách: <code class="inline">if marker.global_position.distance_to(player.global_position) &gt; 240.0:</code>. Nếu tất cả đều gần quá thì chọn điểm xa Player nhất để người chơi luôn kịp phản ứng!</p>`
        }
      ],
      commonBug: {
        title: "Quái sinh ra ngay trên đầu người chơi hoặc không trừ số lượng khi quái chết",
        detail: "Luôn chọn Marker2D ở khoảng cách an toàn ngoài tầm gần của Player, và nối enemy.tree_exited.connect(_on_enemy_died) để đếm chính xác quái còn sống."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng bộ sinh quái theo đợt: khai báo <code class=\"inline\">signal wave_started(wave_num)</code>, biến <code class=\"inline\">var wave = 1</code>, <code class=\"inline\">var enemies_left = 0</code>. Viết hàm <code class=\"inline\">start_next_wave()</code> tăng số quái theo công thức <code class=\"inline\">enemies_left = wave * 3 + 2</code>, phát signal <code class=\"inline\">wave_started.emit(wave)</code>, khởi động <code class=\"inline\">$SpawnTimer.start()</code>; và viết hàm <code class=\"inline\">_on_spawn_tick()</code> (kết nối với <code class=\"inline\">$SpawnTimer.timeout</code> trong <code class=\"inline\">_ready()</code>) giảm <code class=\"inline\">enemies_left -= 1</code> nếu còn quái (nếu hết thì gọi <code class=\"inline\">$SpawnTimer.stop()</code>). Trong <code class=\"inline\">_ready()</code> hãy nối <code class=\"inline\">$SpawnTimer.timeout</code> với <code class=\"inline\">_on_spawn_tick</code>, gọi <code class=\"inline\">start_next_wave()</code>, rồi kích hoạt thử <code class=\"inline\">$SpawnTimer.timeout.emit()</code> một lần.",
        starterCode: `extends Node2D\n\nsignal wave_started(wave_num)\nvar wave: int = 1\nvar enemies_left: int = 0\n\nfunc _ready():\n\tpass\n\nfunc start_next_wave():\n\tpass\n\nfunc _on_spawn_tick():\n\tpass`,
        hint: "$SpawnTimer.timeout.connect(_on_spawn_tick); start_next_wave() -> enemies_left = 5; sau 1 tick emit còn enemies_left = 4.",
        solution: `extends Node2D\n\nsignal wave_started(wave_num)\nvar wave: int = 1\nvar enemies_left: int = 0\n\nfunc _ready():\n\t$SpawnTimer.timeout.connect(_on_spawn_tick)\n\tstart_next_wave()\n\t$SpawnTimer.timeout.emit()\n\nfunc start_next_wave():\n\tenemies_left = wave * 3 + 2\n\twave_started.emit(wave)\n\t$SpawnTimer.start()\n\nfunc _on_spawn_tick():\n\tif enemies_left > 0:\n\t\tenemies_left -= 1\n\tif enemies_left <= 0:\n\t\t$SpawnTimer.stop()`,
        simConfig: {},
        tests: [
          { label: "Đã nối $SpawnTimer.timeout qua .connect()", check: (r) => r.callsLog.some(c => c.includes("SpawnTimer.timeout.connect")) },
          { label: "Đã phát wave_started(1) và $SpawnTimer.start()", check: (r) => r.emittedSignals.some(s => s.name === "wave_started" && s.args[0] === 1) && r.callsLog.includes("SpawnTimer.start()") },
          { label: "enemies_left khởi tạo 5 và sau 1 tick còn đúng 4", check: (r) => r.env.enemies_left === 4 }
        ]
      },
        {
          title: "Bài tập 2: Đếm quái còn sống & Phát wave_cleared khi hết quái",
          stageType: "signal_wire",
          prompt: "Khai báo <code class=\"inline\">signal wave_cleared(w)</code>, <code class=\"inline\">var alive_enemies = 1</code>, <code class=\"inline\">var wave = 1</code>. Viết <code class=\"inline\">_on_enemy_died()</code> giảm <code class=\"inline\">alive_enemies -= 1</code>; nếu <code class=\"inline\">alive_enemies &lt;= 0</code> thì phát <code class=\"inline\">wave_cleared.emit(wave)</code> và tăng <code class=\"inline\">wave += 1</code>. Gọi trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Node2D\n\nsignal wave_cleared(w)\nvar alive_enemies: int = 1\nvar wave: int = 1\n\nfunc _ready():\n\t_on_enemy_died()\n\nfunc _on_enemy_died():\n\tpass`,
          hint: "alive_enemies -= 1\nif alive_enemies <= 0:\n\twave_cleared.emit(wave)\n\twave += 1",
          solution: `extends Node2D\n\nsignal wave_cleared(w)\nvar alive_enemies: int = 1\nvar wave: int = 1\n\nfunc _ready():\n\t_on_enemy_died()\n\nfunc _on_enemy_died():\n\talive_enemies -= 1\n\tif alive_enemies <= 0:\n\t\twave_cleared.emit(wave)\n\t\twave += 1`,
          simConfig: {},
          tests: [
            { label: "alive_enemies == 0 và wave tăng thành 2", check: (r) => r.env.alive_enemies === 0 && r.env.wave === 2 },
            { label: "Đã phát signal wave_cleared(1)", check: (r) => r.emittedSignals.some(s => s.name === "wave_cleared" && s.args[0] === 1) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Cách chính xác nhất để theo dõi một đợt quái đã bị tiêu diệt hết chưa là gì?",
          options: ["Theo dõi số lượng quái sinh ra và nối signal tree_exited / died của mỗi quái để trừ dần bộ đếm", "Đếm số Node Sprite2D trên màn hình mỗi frame", "Dùng Timer đoán 30 giây là xong đợt"],
          correctIndex: 0,
          explanation: "Khi biến alive_enemies về 0 và không còn quái chờ sinh, lập tức chuyển sang đợt mới."
        },
        {
          question: "Trong Godot 4, để kết nối tín hiệu hết giờ của $SpawnTimer bằng code, ta viết thế nào?",
          options: ["$SpawnTimer.timeout.connect(_on_spawn_tick)", "$SpawnTimer.connect(\"timeout\", self, \"_on_spawn_tick\")", "$SpawnTimer.on_timeout(_on_spawn_tick)"],
          correctIndex: 0,
          explanation: "Cú pháp First-Class Signal mới của Godot 4 gọn sạch hơn rất nhiều."
        },
        {
          question: "Tại sao nên đặt các điểm sinh quái bằng Node Marker2D thay vì tọa độ số cứng?",
          options: ["Kéo thả vị trí bằng chuột trực quan trong Editor và đọc bằng global_position khi spawn", "Marker2D tự tạo va chạm", "Marker2D tự chạy AI tìm đường"],
          correctIndex: 0,
          explanation: "Marker2D dễ bố trí trên bản đồ mà không làm nặng game khi chạy."
        }
      ]
    },

    {
      id: "B33", num: 33, courseId: "c-capstone-2d",
      partTitle: "Khóa con: Hệ Thống Gameplay & Đóng Gói 2D",
      title: "Hệ thống Vũ khí 2D: Đạn bay, Súng Laser & Tốc độ bắn",
      subtitle: "Kết hợp Marker2D đầu nòng, Timer tốc độ bắn (Fire Rate) và đạn chuẩn hướng.",
      whatYouLearn: "Xoay súng theo vị trí chuột bằng look_at(), giới hạn tốc độ bắn bằng Timer/Cooldown, tính vector vận tốc đạn theo góc xoay nòng súng (Vector2.RIGHT.rotated(rotation)) và phân biệt Projectile vs Hitscan RayCast2D.",
      whyItMatters: "Là thành phần không thể thiếu của mọi game bắn súng 2D Top-Down hoặc Side-Scroller.",
      simulatorId: "pooling_multimesh_lab",
      sceneTree: [
        { indent: 0, name: "WeaponPivot", type: "Node2D", note: "Xoay theo con trỏ chuột" },
        { indent: 1, name: "GunSprite", type: "Sprite2D", note: "Thân súng" },
        { indent: 2, name: "Muzzle", type: "Marker2D", note: "Điểm xuất phát viên đạn" },
        { indent: 1, name: "FireCooldown", type: "Timer", note: "Khóa bắn liên thanh quá tốc độ" }
      ],
      sections: [
        {
          heading: "1. Lắp ráp Scene Tree Vũ khí xoay theo chuột 360 độ",
          bodyHtml: `<p>Để tách riêng cây súng khỏi hoạt ảnh chạy của thân nhân vật, hãy đặt súng ở một trục xoay riêng tên <code class="inline">WeaponPivot</code> (<code class="inline">Node2D</code>) tại tâm vai nhân vật, chứa <code class="inline">GunSprite</code>, đầu nòng <code class="inline">Muzzle</code> (<code class="inline">Marker2D</code> đặt ngay đầu nòng) và <code class="inline">FireCooldown</code> (<code class="inline">Timer</code> với <code class="inline">one_shot = true</code>).</p>
          <p>Trong <code class="inline">_process()</code>, gọi duy nhất <code class="inline">$WeaponPivot.look_at(get_global_mouse_position())</code>! <strong>Mẹo thẩm mỹ bắt buộc:</strong> Khi chĩa súng sang bên trái màn hình (<code class="inline">cos(rotation) &lt; 0</code> hay <code class="inline">abs(rotation_degrees) &gt; 90</code>), cây súng bị quay lộn ngược bụng lên trời — hãy gán <code class="inline">$GunSprite.flip_v = true</code> để tay cầm luôn hướng xuống đất!</p>`
        },
        {
          heading: "2. Tính vector đạn bay chuẩn từ góc xoay & Khống chế Fire Rate",
          bodyHtml: `<p>Viên đạn sinh ra ở <code class="inline">$WeaponPivot/Muzzle.global_position</code> (nhớ thêm đạn vào World/Projectiles container chứ không làm con của Player, kẻo khi Player đi sang phải cả đàn đạn bay ngang theo!). Hướng bay chuẩn xác dọc theo nòng súng tính bằng công thức cực ngắn: <strong><code class="inline">Vector2.RIGHT.rotated(global_rotation)</code></strong>.</p>`,
          code: `func fire() -> void:
\tif not can_fire:
\t\treturn
\tcan_fire = false
\t$FireCooldown.start()

\tvar dir: Vector2 = Vector2.RIGHT.rotated($WeaponPivot.global_rotation)
\tvar bullet = bullet_scene.instantiate()
\tbullet.global_position = $WeaponPivot/Muzzle.global_position
\tbullet.velocity = dir * 600.0
\tget_tree().current_scene.add_child(bullet)`
        },
        {
          heading: "3. Phân biệt Đạn bay (Projectile) vs Súng Laser tức thời (Hitscan)",
          bodyHtml: `<ul>
            <li><strong>Projectile:</strong> Viên đạn vật lý có thời gian bay xuyên qua màn hình (tên lửa, cầu lửa, cung tên) — cần tốc độ, Collision/Area2D hoặc Object Pool.</li>
            <li><strong>Hitscan (Laser/Sniper):</strong> Không tạo viên đạn! Ngay lúc bóp cò, chĩa một <code class="inline">RayCast2D</code> dọc theo nòng súng -> gọi <code class="inline">force_raycast_update()</code> -> lấy <code class="inline">get_collision_point()</code> gây sát thương tức thì trong 0.001 giây và chớp một đoạn <code class="inline">Line2D</code> sáng rực nối từ <code class="inline">Muzzle</code> tới điểm trúng!</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Quên lật dọc súng (flip_v) khi nhắm sang bên trái khiến cây súng bị lộn ngược",
        detail: "Khi súng xoay quá góc +-90 độ (abs(rotation_degrees) > 90), hãy đặt $GunSprite.flip_v = true để báng súng luôn hướng xuống dưới tự nhiên."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng logic nhắm & bắn súng hoàn chỉnh: viết hàm <code class=\"inline\">aim_and_shoot(target_pos)</code> quay cây súng về phía <code class=\"inline\">target_pos</code> bằng <code class=\"inline\">look_at(target_pos)</code>; kiểm tra nếu <code class=\"inline\">can_fire == true</code> thì tắt <code class=\"inline\">can_fire = false</code>, bật <code class=\"inline\">$FireCooldown.start()</code>, tính vận tốc đạn <code class=\"inline\">var bullet_vel = Vector2.RIGHT.rotated(rotation) * 400.0</code>, và gọi hàm <code class=\"inline\">$ShootSFX.play()</code>. Trong <code class=\"inline\">_ready()</code> hãy đặt cây súng ở gốc (0, 0) và gọi <code class=\"inline\">aim_and_shoot(Vector2(0, 100))</code> (bắn thẳng xuống dưới!).",
        starterCode: `extends Node2D\n\nvar can_fire: bool = true\nvar bullet_vel: Vector2 = Vector2.ZERO\n\nfunc _ready():\n\tposition = Vector2(0, 0)\n\taim_and_shoot(Vector2(0, 100))\n\nfunc aim_and_shoot(target_pos):\n\tpass`,
        hint: "look_at(Vector2(0, 100)) quay rotation thành PI/2 (90 độ hướng xuống). Vector2.RIGHT.rotated(rotation) * 400.0 cho bullet_vel ≈ (0, 400).",
        solution: `extends Node2D\n\nvar can_fire: bool = true\nvar bullet_vel: Vector2 = Vector2.ZERO\n\nfunc _ready():\n\tposition = Vector2(0, 0)\n\taim_and_shoot(Vector2(0, 100))\n\nfunc aim_and_shoot(target_pos):\n\tlook_at(target_pos)\n\tif can_fire:\n\t\tcan_fire = false\n\t\t$FireCooldown.start()\n\t\tbullet_vel = Vector2.RIGHT.rotated(rotation) * 400.0\n\t\t$ShootSFX.play()`,
        simConfig: {},
        tests: [
          { label: "Súng xoay xuống dưới (PI/2) và bullet_vel hướng đúng ≈ (0, 400)", check: (r) => Math.abs(r.env.bullet_vel.x) < 2 && Math.abs(r.env.bullet_vel.y - 400) < 2 },
          { label: "Đã khóa can_fire = false, chạy $FireCooldown.start() và phát $ShootSFX.play()", check: (r) => r.env.can_fire === false && r.callsLog.includes("FireCooldown.start()") && r.callsLog.some(c => c.includes("ShootSFX.play")) }
        ]
      },
        {
          title: "Bài tập 2: Lật súng flip_v khi nhắm sang bên trái",
          stageType: "path_nav_pool",
          prompt: "Viết hàm <code class=\"inline\">aim_at_angle(deg)</code>: nếu <code class=\"inline\">abs(deg) &gt; 90.0</code> thì đặt <code class=\"inline\">$GunSprite.flip_v = true</code>, ngược lại đặt <code class=\"inline\">false</code>; đồng thời gán <code class=\"inline\">$WeaponPivot.rotation = deg_to_rad(deg)</code>. Gọi <code class=\"inline\">aim_at_angle(150.0)</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Node2D\n\nfunc _ready():\n\taim_at_angle(150.0)\n\nfunc aim_at_angle(deg):\n\tpass`,
          hint: "$WeaponPivot.rotation = deg_to_rad(deg)\n$GunSprite.flip_v = abs(deg) > 90.0",
          solution: `extends Node2D\n\nfunc _ready():\n\taim_at_angle(150.0)\n\nfunc aim_at_angle(deg):\n\t$WeaponPivot.rotation = deg_to_rad(deg)\n\t$GunSprite.flip_v = abs(deg) > 90.0`,
          simConfig: {},
          tests: [
            { label: "$GunSprite.flip_v bật true khi góc 150 độ", check: (r) => r.mockNodes.get("$GunSprite")?.flip_v === true },
            { label: "$WeaponPivot xoay đúng rad của 150 độ", check: (r) => Math.abs((r.mockNodes.get("$WeaponPivot")?.rotation ?? 0) - 2.6179) < 0.02 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Nếu cây súng nằm ở góc xoay 'rotation', biểu thức nào cho vector đơn vị chỉ hướng thẳng từ đầu nòng súng ra ngoài?",
          options: ["Vector2.RIGHT.rotated(rotation)", "Vector2(rotation, 0)", "Vector2.UP * rotation"],
          correctIndex: 0,
          explanation: "Sprite súng mặc định quay mũi sang phải (Vector2.RIGHT), nên xoay thêm góc rotation sẽ cho đúng hướng nòng súng."
        },
        {
          question: "Sự khác nhau giữa đạn Projectile (Area2D bay dần) và súng Hitscan (RayCast2D)?",
          options: ["Projectile bay theo thời gian có thể né được; Hitscan kiểm tra va chạm tức thời như tia laser", "Hitscan chỉ dùng cho game cờ vua", "Projectile không cần CollisionShape2D"],
          correctIndex: 0,
          explanation: "Tùy thể loại súng (cung tên/tên lửa dùng Projectile; súng bắn tỉa/laser dùng Hitscan)."
        },
        {
          question: "Để súng không bị lộn ngược tay cầm khi nhắm về phía bên trái người chơi, ta kiểm tra điều kiện nào?",
          options: ["Lật dọc Sprite (flip_v = true) khi điểm nhắm có tọa độ X nằm bên trái tâm nhân vật", "Xóa súng khi quay trái", "Giảm scale về 0"],
          correctIndex: 0,
          explanation: "Lật flip_v khi cos(rotation) < 0 giữ nòng trên luôn hướng lên trời."
        }
      ]
    },

    {
      id: "B34", num: 34, courseId: "c-capstone-2d",
      partTitle: "Khóa con: Hệ Thống Gameplay & Đóng Gói 2D",
      title: "Kiểm tra, Tối ưu & Quy trình Export Game 2D hoàn chỉnh",
      subtitle: "Checklist vàng trước khi xuất game ra file .exe, Linux hay HTML5 Web.",
      whatYouLearn: "Cài đặt Stretch Mode (canvas_items + expand) trong Project Settings cho mọi độ phân giải, đường dẫn hoa/thường trên hệ điều hành phân biệt chữ hoa, kiểm tra Debugger/Profiler và Export Templates.",
      whyItMatters: "Giúp game chạy ngon lành trên máy người chơi thật — không bị lỗi trắng màn hình, mất ảnh do sai chữ hoa/thường hay vỡ tỉ lệ!",
      simulatorId: "shader_editor_lab",
      sceneTree: [
        { indent: 0, name: "MainEntry", type: "Node", note: "Project Settings -> Run -> Main Scene" }
      ],
      sections: [
        {
          heading: "1. Cấu hình Window Stretch cho mọi độ phân giải màn hình",
          bodyHtml: `<p>Trước khi đóng gói phát hành, hãy vào <strong>Project -> Project Settings -> Display -> Window -> Stretch</strong> kiểm tra ngay hai dòng quan trọng:</p>
          <ul>
            <li><strong>Mode = <code class="inline">canvas_items</code></strong> (với game vẽ vector/HD: chữ và hình tự sắc nét theo độ phân giải màn hình người chơi) hoặc <strong><code class="inline">viewport</code></strong> (với game Pixel Art: giữ đúng từng ô pixel vuông vức cổ điển).</li>
            <li><strong>Aspect = <code class="inline">expand</code></strong> (tận dụng thêm không gian hai bên trên màn hình Ultrawide) hoặc <strong><code class="inline">keep</code></strong> (giữ tỉ lệ 16:9 cố định kèm dải đen hai bên tránh lộ rìa bản đồ bí mật).</li>
          </ul>`
        },
        {
          heading: "2. Bốn lỗi chết người khiến game chạy trên Windows nhưng hỏng khi Export",
          bodyHtml: `<ol>
            <li><strong>Sai chữ Hoa/Thường trong đường dẫn:</strong> Windows bỏ qua sự khác biệt giữa <code class="inline">"res://Scenes/player.tscn"</code> và thư mục thật tên <code class="inline">scenes</code>, nhưng hệ thống file PCK nén, HTML5 Web, Linux và Android phân biệt nghiêm ngặt và báo lỗi crash 100%! Hãy thống nhất toàn bộ tên thư mục và tệp bằng chữ thường <code class="inline">snake_case</code>.</li>
            <li><strong>Ghi file Save vào <code class="inline">res://</code>:</strong> Phải luôn dùng <code class="inline">user://</code>.</li>
            <li><strong>Quên đặt Main Scene:</strong> Kiểm tra <em>Project Settings -> Application -> Run -> Main Scene</em> đã trỏ đúng tới Menu Chính chưa.</li>
            <li><strong>Quên tắt Debug Collision Shapes</strong> trong menu Debug trước khi test bản Release cuối cùng.</li>
          </ol>`
        },
        {
          heading: "3. Soi hiệu năng với Debugger Profiler & Quy trình Export",
          bodyHtml: `<p>Trong lúc chơi thử bản cuối trên Editor, mở bảng dưới cùng chọn <strong>Debugger -> Monitors</strong> và <strong>Profiler</strong> để kiểm tra ba chỉ số vàng: <em>FPS</em> luôn ổn định ở 60+, <em>Node Count</em> không tăng vọt không phanh (dấu hiệu rò rỉ đạn chưa <code class="inline">queue_free</code> hoặc chưa dùng Pool), và kiểm tra thời gian chạy từng hàm.</p>
          <p>Cuối cùng vào <strong>Editor -> Manage Export Templates</strong> tải gói mẫu đúng phiên bản Godot của bạn, rồi chọn <strong>Project -> Export</strong> để xuất ra Windows (<code class="inline">.exe</code>), Linux hay HTML5 Web (<code class="inline">.html</code> chơi ngay trên Itch.io)!</p>`,
          code: `# Kiem tra nen tang dang chay trong code GDScript 4:
func _ready() -> void:
\tif OS.has_feature("web"):
\t\tprint("Dang chay tren trinh duyet HTML5!")
\telif OS.has_feature("mobile"):
\t\t$TouchControlsHUD.visible = true`
        }
      ],
      commonBug: {
        title: "Chạy trong Editor trên Windows bình thường nhưng xuất ra Web/APK bị lỗi thiếu Scene hoặc Texture",
        detail: "100% do gõ sai chữ hoa/thường trong preload(\"res://Scenes/player.tscn\") khi tên thư mục thật là \"scenes\"! Luôn thống nhất đặt tên file/thư mục chữ thường snake_case."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hàm kiểm tra an toàn đường dẫn tài nguyên <code class=\"inline\">validate_project_paths(paths)</code> nhận vào một mảng các đường dẫn, duyệt qua từng đường dẫn để kiểm tra 2 tiêu chí: (1) tất cả tệp cấu hình/tài nguyên game phải bắt đầu bằng <code class=\"inline\">\"res://\"</code> hoặc <code class=\"inline\">\"user://\"</code> và (2) không có chữ in hoa trong đường dẫn (kiểm tra bằng cách so sánh <code class=\"inline\">p == p.to_lower()</code> — chú ý trong bài tập này dùng biến mô phỏng mảng kiểm tra hoặc kiểm tra chuỗi không chứa khoảng trắng và dùng <code class=\"inline\">p.begins_with(...)</code>; cụ thể hãy viết vòng lặp kiểm tra từng đường dẫn trong <code class=\"inline\">var test_paths = [\"res://scenes/player.tscn\", \"res://Scenes/Enemy.tscn\", \"user://save.json\"]</code> đếm xem có bao nhiêu đường dẫn hợp lệ chỉ bắt đầu bằng <code class=\"inline\">\"res://\"</code> hoặc <code class=\"inline\">\"user://\"</code> và KHÔNG chứa ký tự khoảng trắng, lưu vào <code class=\"inline\">var valid_count</code>).",
        starterCode: `extends Node\n\nvar test_paths: Array = ["res://scenes/player.tscn", "res://assets/hero.png", "C:/Users/save.json", "user://save.json"]\nvar valid_count: int = 0\n\nfunc _ready():\n\tvalidate_paths()\n\nfunc validate_paths():\n\t# Dem so duong dan bat dau bang res:// hoac user://\n\tpass`,
        hint: "Dùng vòng lặp for p in test_paths: kiểm tra if \"res://\" in p or \"user://\" in p: (hoặc slice chuỗi đầu p[0] == \"r\" or p[0] == \"u\") để đếm đúng 3 đường dẫn hợp lệ!",
        solution: `extends Node\n\nvar test_paths: Array = ["res://scenes/player.tscn", "res://assets/hero.png", "C:/Users/save.json", "user://save.json"]\nvar valid_count: int = 0\n\nfunc _ready():\n\tvalidate_paths()\n\nfunc validate_paths():\n\tvalid_count = 0\n\tfor p in test_paths:\n\t\tif ("res://" in p) or ("user://" in p):\n\t\t\tvalid_count += 1\n\tprint("Hop le: ", valid_count)`,
        simConfig: {},
        tests: [
          { label: "Đếm chính xác 3 đường dẫn chuẩn Godot (bỏ qua C:/Users/...)", check: (r) => r.env.valid_count === 3 },
          { label: "Đã in kết quả kiểm tra ra Output", check: (r) => r.logs.length > 0 }
        ]
      },
        {
          title: "Bài tập 2: Hiển thị nút cảm ứng trên Web / Mobile trước Export",
          stageType: "path_nav_pool",
          prompt: "Trong <code class=\"inline\">_ready()</code>, kiểm tra nếu chạy trên trình duyệt bằng <code class=\"inline\">if OS.has_feature(\"web\"):</code> thì bật <code class=\"inline\">$TouchControlsHUD.visible = true</code> và đặt <code class=\"inline\">web_ready = true</code>.",
          starterCode: `extends Node\n\nvar web_ready: bool = false\n\nfunc _ready():\n\tpass`,
          hint: "if OS.has_feature(\"web\"):\n\t$TouchControlsHUD.visible = true\n\tweb_ready = true",
          solution: `extends Node\n\nvar web_ready: bool = false\n\nfunc _ready():\n\tif OS.has_feature("web"):\n\t\t$TouchControlsHUD.visible = true\n\t\tweb_ready = true`,
          simConfig: { features: ["web"] },
          tests: [
            { label: "Kiểm tra OS.has_feature('web')", check: (r, src) => src.includes("OS.has_feature") },
            { label: "$TouchControlsHUD.visible == true và web_ready == true", check: (r) => r.mockNodes.get("$TouchControlsHUD")?.visible === true && r.env.web_ready === true }
          ]
        }
      ],
      quizzes: [
        {
          question: "Cài đặt Stretch Mode nào trong Project Settings phù hợp nhất cho game Pixel Art giữ nguyên điểm ảnh sắc nét?",
          options: ["viewport", "disabled", "fixed_fps"],
          correctIndex: 0,
          explanation: "Stretch Mode = viewport render ở độ phân giải gốc nhỏ rồi phóng nguyên khối lên màn hình lớn."
        },
        {
          question: "Tại sao cộng đồng Godot khuyên đặt tên toàn bộ thư mục và tệp bằng chữ thường (snake_case như player_bullet.tscn)?",
          options: ["Vì sau khi Export hoặc chạy trên Linux/Web/Android hệ thống tệp phân biệt chữ Hoa/Thường rất nghiêm ngặt", "Vì Godot không đọc được chữ in hoa", "Để tăng tốc tải game lên 10 lần"],
          correctIndex: 0,
          explanation: "Windows không phân biệt hoa/thường nhưng PCK Export, Linux, Android và Web thì có."
        },
        {
          question: "Công cụ nào ở đáy Godot Editor giúp bạn theo dõi trực tiếp FPS, bộ nhớ, số lượng Node đang sống và Draw Calls?",
          options: ["Debugger -> Monitors & Profiler", "FileSystem Dock", "Shader Editor"],
          correctIndex: 0,
          explanation: "Monitors vẽ biểu đồ trực tiếp các thông số hiệu năng khi bạn chơi thử game."
        }
      ]
    }
  ];

  global.LESSONS_PART3 = LESSONS_PART3;
})(window);
