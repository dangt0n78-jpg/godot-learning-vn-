/* =========================================================
   Lessons B01 - B12 (Courses: Foundations & 2D Physics/Combat)
   ========================================================= */
(function (global) {
  "use strict";

  const LESSONS_PART1 = [
    {
      id: "B01", num: 1, courseId: "c-foundations",
      partTitle: "Khóa con: Cây Cảnh & Tọa Độ Node2D",
      title: "Triết lý Node, Scene & Đường dẫn $NodePath",
      subtitle: "Hiểu cách lắp ghép Node thành Scene tái sử dụng trong Godot 4.",
      whatYouLearn: "Cấu trúc Cây Cảnh (Scene Tree), quy tắc đặt tên Node, đóng gói Scene (.tscn) và truy cập Node con bằng $TenNode hoặc @onready.",
      whyItMatters: "Mọi nhân vật, viên đạn, cái cây hay bảng UI đều là một Scene độc lập có thể nhân bản hàng loạt.",
      simulatorId: "scene_transform",
      sceneTree: [
        { indent: 0, name: "Player", type: "CharacterBody2D", note: "Node gốc điều khiển nhân vật" },
        { indent: 1, name: "BodySprite", type: "Sprite2D", note: "Hiển thị hình ảnh" },
        { indent: 1, name: "ShieldSprite", type: "Sprite2D", note: "Khiên bảo vệ bật tắt qua code" },
        { indent: 1, name: "HitboxShape", type: "CollisionShape2D", note: "Vùng va chạm vật lý" }
      ],
      sections: [
        {
          heading: "Node là gạch lắp ghép, Scene là mô hình hoàn chỉnh",
          bodyHtml: `<p>Mỗi Node trong Godot chỉ phụ trách một nhiệm vụ duy nhất: <code class="inline">Sprite2D</code> lo hiển thị ảnh, <code class="inline">Timer</code> lo đếm giờ, <code class="inline">AudioStreamPlayer2D</code> lo phát tiếng. Khi lưu nhóm Node này thành tệp <code class="inline">.tscn</code>, bạn tạo ra một <strong>Scene</strong> để thả vào bất kỳ màn chơi nào.</p>`
        },
        {
          heading: "Truy cập Node con an toàn với @onready",
          bodyHtml: `<p>Ký hiệu <code class="inline">$TenNode</code> là viết tắt của <code class="inline">get_node("TenNode")</code>. Nếu khai báo biến ở đầu file, bắt buộc dùng <code class="inline">@onready</code> để chờ các Node con gắn vào Scene Tree xong rồi mới lấy tham chiếu.</p>`,
          code: `extends Node2D

@onready var body: Sprite2D = $BodySprite

func _ready() -> void:
\tbody.visible = true
\tprint("Player da san sang")`
        }
      ],
      commonBug: {
        title: "Lỗi Attempt to index 'null' khi truy cập Node con",
        detail: "Xảy ra khi quên @onready ở biến khai báo ngoài hàm hoặc gõ sai hoa/thường tên Node trong cây cảnh."
      },
      challenge: {
        prompt: "Hãy viết hàm <code class=\"inline\">activate_shield(is_on)</code> trong script của Player. Bên trong hàm, cập nhật trạng thái hiển thị của Node con <code class=\"inline\">$ShieldSprite</code> theo tham số <code class=\"inline\">is_on</code>, đồng thời lưu biến đếm <code class=\"inline\">var ready_checks = 1</code> khi <code class=\"inline\">_ready()</code> gọi hàm đó với giá trị <code class=\"inline\">false</code> rồi in ra thông báo trạng thái.",
        starterCode: `extends Node2D\n\nvar ready_checks: int = 0\n\nfunc _ready():\n\t# Goi activate_shield(false) va tang ready_checks\n\tpass\n\nfunc activate_shield(is_on):\n\tpass`,
        hint: "Trong _ready(): đặt ready_checks = 1 rồi gọi activate_shield(false).\nTrong activate_shield(is_on): gán $ShieldSprite.visible = is_on và print().",
        solution: `extends Node2D\n\nvar ready_checks: int = 0\n\nfunc _ready():\n\tready_checks = 1\n\tactivate_shield(false)\n\nfunc activate_shield(is_on):\n\t$ShieldSprite.visible = is_on\n\tprint("Shield active: ", is_on)`,
        simConfig: {},
        tests: [
          { label: "Node $ShieldSprite đã được ẩn (visible == false)", check: (r) => r.mockNodes.has("$ShieldSprite") && r.mockNodes.get("$ShieldSprite").visible === false },
          { label: "Biến ready_checks bằng 1 và hàm activate_shield được khai báo", check: (r) => r.env.ready_checks === 1 && r.functions.has("activate_shield") },
          { label: "Đã in thông báo trạng thái ra Output", check: (r) => r.logs.length > 0 }
        ]
      },
      quizzes: [
        {
          question: "Để tạo 40 cây thông giống nhau trên bản đồ mà khi đổi hình ảnh chỉ cần sửa 1 lần, bạn nên làm gì?",
          options: ["Copy-paste các Sprite2D rời nhau", "Lưu cây thông thành Scene riêng (.tscn) rồi Instantiate vào màn chơi", "Vẽ chung vào 1 ảnh nền khổng lồ"],
          correctIndex: 1,
          explanation: "Đóng gói thành Scene (.tscn) cho phép mọi bản sao kế thừa thay đổi từ Scene gốc."
        },
        {
          question: "Tại sao dòng code 'var spr = $BodySprite' đặt ở đầu file (ngoài hàm) lại hay bị lỗi null?",
          options: ["Biến cấp file chạy trước khi Node con được nạp vào Scene Tree — cần thêm @onready", "Godot 4 không còn hỗ trợ ký hiệu $", "Phải dùng $BodySprite bên trong _process"],
          correctIndex: 0,
          explanation: "@onready trì hoãn việc gán biến đến ngay trước khi hàm _ready() chạy."
        },
        {
          question: "Ký hiệu $ShieldSprite là cách viết rút gọn của hàm nào?",
          options: ["find_child(\"ShieldSprite\")", "get_node(\"ShieldSprite\")", "get_parent(\"ShieldSprite\")"],
          correctIndex: 1,
          explanation: "$TenNode tương đương hoàn toàn với get_node(\"TenNode\")."
        }
      ]
    },

    {
      id: "B02", num: 2, courseId: "c-foundations",
      partTitle: "Khóa con: Cây Cảnh & Tọa Độ Node2D",
      title: "Hệ tọa độ Node2D, Rotation & Local vs Global",
      subtitle: "Nắm chắc trục X/Y hướng xuống của 2D và sự kế thừa biến đổi Cha-Con.",
      whatYouLearn: "Hệ trục +X sang phải, +Y hướng xuống, đơn vị Radian vs Degrees, Scale và sự khác nhau giữa position và global_position.",
      whyItMatters: "Giúp đặt đầu nòng súng gắn trên tháp pháo xoay và tính đúng tọa độ thế giới khi sinh đạn.",
      simulatorId: "scene_transform",
      sceneTree: [
        { indent: 0, name: "Tank", type: "Node2D", note: "Thân xe tăng tại (200, 150)" },
        { indent: 1, name: "Turret", type: "Sprite2D", note: "Tháp pháo xoay theo con trỏ" },
        { indent: 2, name: "Muzzle", type: "Marker2D", note: "Điểm đầu nòng súng" }
      ],
      sections: [
        {
          heading: "Trục Y trong game 2D hướng xuống dưới",
          bodyHtml: `<p>Gốc tọa độ <code class="inline">(0, 0)</code> nằm ở góc trên-trái màn hình. Tăng <code class="inline">Y</code> làm vật đi xuống, giảm <code class="inline">Y</code> (hoặc cộng số âm) mới đưa vật bay lên trời.</p>`
        },
        {
          heading: "Local position vs global_position",
          bodyHtml: `<p>Kéo Node Cha trong mô phỏng bên phải: khi Cha xoay hoặc tịnh tiến, <code class="inline">position</code> của Con so với Cha giữ nguyên không đổi, nhưng <code class="inline">global_position</code> trên thế giới thay đổi theo Cha.</p>`,
          code: `extends Node2D

func _ready() -> void:
\tposition = Vector2(150, 80)
\trotation_degrees = 45.0 # Hoac rotation = deg_to_rad(45.0)
\tscale = Vector2(1.5, 1.5)`
        }
      ],
      commonBug: {
        title: "Gán rotation = 90 khi muốn xoay 90 độ",
        detail: "Thuộc tính rotation nhận đơn vị Radian (1 vòng = 2*PI ~ 6.28). Dùng rotation_degrees = 90 hoặc deg_to_rad(90)."
      },
      challenge: {
        prompt: "Đưa Node tới tọa độ góc trên-phải có X = 120, Y âm bằng nửa X, xoay một góc vuông thuận chiều kim đồng hồ bằng thuộc tính độ, và phóng to gấp đôi theo cả hai trục.",
        starterCode: `extends Node2D\n\nfunc _ready():\n\t# Thiet lap position, rotation_degrees va scale\n\tpass`,
        hint: "Y âm bằng nửa X nghĩa là -60 -> Vector2(120, -60). Góc vuông là 90 độ.",
        solution: `extends Node2D\n\nfunc _ready():\n\tposition = Vector2(120, -60)\n\trotation_degrees = 90\n\tscale = Vector2(2, 2)`,
        simConfig: {},
        tests: [
          { label: "position đúng tại (120, -60)", check: (r) => r.state.position.x === 120 && r.state.position.y === -60 },
          { label: "Góc xoay bằng 90 độ (PI/2 rad)", check: (r) => Math.abs(r.state.rotation - Math.PI / 2) < 0.01 },
          { label: "scale bằng Vector2(2, 2)", check: (r) => r.state.scale.x === 2 && r.state.scale.y === 2 }
        ]
      },
      quizzes: [
        {
          question: "Trong Godot 2D, Vector2(0, -1) chỉ về hướng nào?",
          options: ["Đi xuống dưới", "Đi lên trên", "Đi sang trái"],
          correctIndex: 1,
          explanation: "Vì trục +Y hướng xuống dưới, hướng lên trên mang giá trị Y âm: Vector2.UP = Vector2(0, -1)."
        },
        {
          question: "Khi sinh viên đạn tại đầu nòng súng (Marker2D làm con của Tank), ta phải gán tọa độ nào cho viên đạn vừa thêm vào World?",
          options: ["$Muzzle.position", "$Muzzle.global_position", "$Muzzle.scale"],
          correctIndex: 1,
          explanation: "$Muzzle.position chỉ là khoảng cách ngắn từ tâm xe tăng tới đầu nòng, còn global_position mới là vị trí thật trên bản đồ."
        },
        {
          question: "Hàm nào đổi 180 độ sang Radian trong GDScript?",
          options: ["rad_to_deg(180)", "deg_to_rad(180)", "clamp(180)"],
          correctIndex: 1,
          explanation: "deg_to_rad(180) trả về PI (~3.14159 radian)."
        }
      ]
    },

    {
      id: "B03", num: 3, courseId: "c-foundations",
      partTitle: "Khóa con: Ngôn Ngữ GDScript 4 Cốt Lõi",
      title: "Biến, Kiểu dữ liệu, @export & Thanh Inspector",
      subtitle: "Đưa thông số game lên Inspector để cân chỉnh nhanh không cần sửa code.",
      whatYouLearn: "Khai báo var, const, định kiểu chặt (: int, : float, :=), @export trong Godot 4 và thực hành chỉnh trực tiếp trên bảng Inspector.",
      whyItMatters: "Giúp bạn tinh chỉnh tốc độ, máu, màu sắc nhân vật trực quan ngay trong trình soạn thảo Godot.",
      simulatorId: "inspector_export",
      sceneTree: [
        { indent: 0, name: "Hero", type: "Node2D", note: "Các biến @export xuất hiện bên phải Inspector" }
      ],
      sections: [
        {
          heading: "Static Typing & @export trong Godot 4",
          bodyHtml: `<p>Thử sửa trực tiếp tên, tốc độ, máu và màu trong bảng <strong>Inspector</strong> ở mô phỏng bên phải! Định kiểu rõ ràng giúp Godot gợi ý hàm nhanh hơn và bắt lỗi sai kiểu ngay khi gõ.</p>`,
          code: `extends Node2D

const MAX_HP: int = 200
@export var hero_name: String = "Gobot"
@export var speed: float = 160.0
var current_hp: int = 100`
        }
      ],
      commonBug: {
        title: "Viết 'export var' kiểu Godot 3 thiếu dấu @",
        detail: "Godot 4 bắt buộc dùng @export var speed: float = 160.0. Tương tự onready nay là @onready."
      },
      challenge: {
        prompt: "Khai báo hằng số <code class=\"inline\">MIN_SPEED</code> bằng <code class=\"inline\">50.0</code>, biến <code class=\"inline\">@export var speed: float = 180.0</code> và biến <code class=\"inline\">var hp: int = 120</code>. Trong <code class=\"inline\">_ready()</code>, viết logic: nếu <code class=\"inline\">speed</code> lớn hơn <code class=\"inline\">MIN_SPEED</code> thì trừ <code class=\"inline\">hp</code> đi một lượng bằng <code class=\"inline\">45</code> rồi in ra <code class=\"inline\">hp</code>.",
        starterCode: `extends Node2D\n\n# Khai bao MIN_SPEED, @export var speed va var hp\n\nfunc _ready():\n\tpass`,
        hint: "const MIN_SPEED: float = 50.0, @export var speed: float = 180.0, var hp: int = 120. Kiểm tra if speed > MIN_SPEED: hp -= 45.",
        solution: `extends Node2D\n\nconst MIN_SPEED: float = 50.0\n@export var speed: float = 180.0\nvar hp: int = 120\n\nfunc _ready():\n\tif speed > MIN_SPEED:\n\t\thp -= 45\n\tprint(hp)`,
        simConfig: {},
        tests: [
          { label: "Dùng @export cho biến speed = 180", check: (r, src) => src.includes("@export") && r.env.speed === 180 },
          { label: "Có hằng số const MIN_SPEED = 50", check: (r, src) => src.includes("const ") && r.env.MIN_SPEED === 50 },
          { label: "hp sau điều kiện còn đúng 75 và đã in ra", check: (r) => r.env.hp === 75 && r.logs.some(l => l.includes("75")) }
        ]
      },
      quizzes: [
        {
          question: "Từ khóa nào tạo hằng số không bao giờ thay đổi giá trị khi chạy game?",
          options: ["var", "const", "@export"],
          correctIndex: 1,
          explanation: "const khai báo hằng số cố định như MAX_SPEED hay GRAVITY."
        },
        {
          question: "Toán tử ':=' trong 'var dir := Vector2.ZERO' có tác dụng gì?",
          options: ["So sánh bằng", "Tự suy luận kiểu dữ liệu (Type Inference) từ giá trị bên phải", "Ép kiểu sang số nguyên"],
          correctIndex: 1,
          explanation: ":= bảo GDScript tự hiểu biến dir có kiểu Vector2 dựa trên Vector2.ZERO."
        },
        {
          question: "Biến nào sau đây cho phép chỉnh bằng thanh trượt ngay trong Godot Inspector?",
          options: ["@onready var hp = 100", "@export var hp: int = 100", "var hp = 100"],
          correctIndex: 1,
          explanation: "Chỉ biến gắn @export mới hiển thị ra bảng Inspector."
        }
      ]
    },

    {
      id: "B04", num: 4, courseId: "c-foundations",
      partTitle: "Khóa con: Ngôn Ngữ GDScript 4 Cốt Lõi",
      title: "Vòng lặp Game (_process, _physics_process) & delta",
      subtitle: "Giữ tốc độ game đồng đều trên mọi màn hình 60Hz, 120Hz hay 144Hz.",
      whatYouLearn: "Phân biệt _process(delta) và _physics_process(delta), ý nghĩa toán học của delta và cách tính quãng đường theo thời gian thực.",
      whyItMatters: "Tránh thảm họa nhân vật chạy nhanh gấp đôi trên màn hình gaming tần số quét cao.",
      simulatorId: "delta_loop",
      sceneTree: [
        { indent: 0, name: "Runner", type: "Node2D", note: "Cập nhật vị trí theo delta mỗi frame" }
      ],
      sections: [
        {
          heading: "So sánh trực tiếp trên đường đua 60 FPS vs 144 FPS",
          bodyHtml: `<p>Quan sát 4 làn đua bên phải: 2 xe trên quên nhân <code class="inline">delta</code> nên xe 144 FPS lao đi mất hút; 2 xe dưới nhân <code class="inline">speed * delta</code> nên luôn chạy cùng một tốc độ thực tế!</p>`,
          code: `extends Node2D

var speed: float = 150.0

func _process(delta: float) -> void:
\tposition.x += speed * delta`
        }
      ],
      commonBug: {
        title: "Đặt move_and_slide() trong _process() thay vì _physics_process()",
        detail: "_physics_process() chạy ở nhịp cố định 60 tick/giây giúp tính toán va chạm ổn định, không bị xuyên tường khi tụt FPS."
      },
      challenge: {
        prompt: "Nhân vật bắt đầu tại gốc (0, 0) với tốc độ ngang <code class=\"inline\">speed_x = 120.0</code> và tốc độ dọc hướng lên <code class=\"inline\">speed_y = -60.0</code>. Viết hàm <code class=\"inline\">_process(delta)</code> để di chuyển chéo theo đúng chuẩn thời gian thực <code class=\"inline\">delta</code> (bài test chạy 60 frame với delta = 0.016).",
        starterCode: `extends Node2D\n\nvar speed_x: float = 120.0\nvar speed_y: float = -60.0\n\nfunc _process(delta):\n\tpass`,
        hint: "Cập nhật cả position.x và position.y bằng vận tốc tương ứng nhân với delta.",
        solution: `extends Node2D\n\nvar speed_x: float = 120.0\nvar speed_y: float = -60.0\n\nfunc _process(delta):\n\tposition.x += speed_x * delta\n\tposition.y += speed_y * delta`,
        simConfig: { frames: 60, delta: 0.016 },
        tests: [
          { label: "position.x tiến tới ~115.2 px sau 0.96s", check: (r) => r.state.position.x > 105 && r.state.position.x < 125 },
          { label: "position.y đi lên tới ~-57.6 px", check: (r) => r.state.position.y < -50 && r.state.position.y > -65 },
          { label: "Code có dùng tham số delta", check: (r, src) => src.includes("delta") }
        ]
      },
      quizzes: [
        {
          question: "Nếu game chạy ổn định ở 60 FPS, giá trị delta truyền vào _process(delta) xấp xỉ bao nhiêu?",
          options: ["60.0 giây", "0.0166 giây", "1.0 giây"],
          correctIndex: 1,
          explanation: "1 giây / 60 khung hình ≈ 0.0166 giây mỗi khung hình."
        },
        {
          question: "Hàm nào thích hợp nhất để cập nhật thanh đồng hồ UI hoặc hiệu ứng xoay hoa lá nhẹ?",
          options: ["_ready()", "_process(delta)", "_physics_process(delta)"],
          correctIndex: 1,
          explanation: "_process(delta) chạy đồng bộ với mỗi khung hình vẽ lên màn hình."
        },
        {
          question: "Tại sao gọi move_and_slide() bên trong _physics_process(delta) lại an toàn hơn?",
          options: ["Vì nhịp physics cố định giúp xử lý va chạm không phụ thuộc FPS màn hình", "Vì _process không có tham số delta", "Vì _physics_process chạy nhanh gấp 10 lần"],
          correctIndex: 0,
          explanation: "Nhịp physics ổn định tránh lỗi vật bay xuyên tường khi FPS dao động."
        }
      ]
    },

    {
      id: "B05", num: 5, courseId: "c-foundations",
      partTitle: "Khóa con: Ngôn Ngữ GDScript 4 Cốt Lõi",
      title: "Điều kiện, Vòng lặp, Array & Dictionary trong Game",
      subtitle: "Quản lý túi đồ người chơi, lọc vật phẩm và tính tổng sát thương combo.",
      whatYouLearn: "Cấu trúc rẽ nhánh if/elif/else, vòng lặp for và while, thao tác Array (.append, .size) và Dictionary (.has, .get).",
      whyItMatters: "Là nền tảng để lập trình túi đồ (Inventory), bảng chỉ số RPG, lọc kẻ địch gần nhất và tính điểm combo.",
      simulatorId: "array_dict_lab",
      sceneTree: [
        { indent: 0, name: "InventoryData", type: "Node", note: "Quản lý danh sách vật phẩm & từ điển chỉ số" }
      ],
      sections: [
        {
          heading: "Túi đồ bằng Array & Chỉ số bằng Dictionary",
          bodyHtml: `<p>Thao tác thử với Túi đồ (Array) và Bảng chỉ số (Dictionary) ở mô phỏng bên phải. Luôn kiểm tra <code class="inline">dict.has(key)</code> hoặc dùng <code class="inline">dict.get(key, 0)</code> để không bị lỗi thiếu khóa.</p>`,
          code: `var bag: Array[String] = ["Kiem go", "Binh mau"]
var stats: Dictionary = {"hp": 100, "atk": 20}

func calc_total(nums: Array) -> int:
\tvar sum = 0
\tfor n in nums:
\t\tsum += n
\treturn sum`
        }
      ],
      commonBug: {
        title: "Truy cập key chưa tồn tại trong Dictionary gây crash",
        detail: "Thay vì viết stats[\"armor\"], hãy dùng stats.get(\"armor\", 0) để có giá trị mặc định an toàn."
      },
      challenge: {
        prompt: "Cho mảng đòn đánh <code class=\"inline\">var hits = [12, 0, 50, 20, 60]</code> và từ điển <code class=\"inline\">var summary = {\"total\": 0, \"crits\": 0}</code>. Hãy viết hàm <code class=\"inline\">process_hits()</code> (gọi trong <code class=\"inline\">_ready()</code>): duyệt qua từng đòn trong <code class=\"inline\">hits</code>; bỏ qua đòn bằng <code class=\"inline\">0</code> (<code class=\"inline\">continue</code>); nếu đòn <code class=\"inline\">>= 50</code> thì tính là chí mạng (tăng <code class=\"inline\">summary[\"crits\"]</code> thêm 1 và cộng gấp đôi sát thương vào <code class=\"inline\">summary[\"total\"]</code>); ngược lại cộng bình thường.",
        starterCode: `extends Node\n\nvar hits = [12, 0, 50, 20, 60]\nvar summary = {"total": 0, "crits": 0}\n\nfunc _ready():\n\tprocess_hits()\n\nfunc process_hits():\n\t# Duyet mang hits va cap nhat summary\n\tpass`,
        hint: "12 + 20 + (50*2) + (60*2) = 252, số đòn chí mạng = 2. Dùng for h in hits: với if h == 0: continue.",
        solution: `extends Node\n\nvar hits = [12, 0, 50, 20, 60]\nvar summary = {"total": 0, "crits": 0}\n\nfunc _ready():\n\tprocess_hits()\n\nfunc process_hits():\n\tfor h in hits:\n\t\tif h == 0:\n\t\t\tcontinue\n\t\tif h >= 50:\n\t\t\tsummary["crits"] += 1\n\t\t\tsummary["total"] += h * 2\n\t\telse:\n\t\t\tsummary["total"] += h`,
        simConfig: {},
        tests: [
          { label: "Tổng sát thương summary['total'] tính đúng bằng 252", check: (r) => r.env.summary && r.env.summary.total === 252 },
          { label: "Số đòn chí mạng summary['crits'] bằng 2", check: (r) => r.env.summary && r.env.summary.crits === 2 },
          { label: "Có sử dụng vòng lặp for trong process_hits()", check: (r, src) => src.includes("for ") && r.functions.has("process_hits") }
        ]
      },
      quizzes: [
        {
          question: "Lệnh 'continue' bên trong vòng lặp for có tác dụng gì?",
          options: ["Thoát hẳn khỏi vòng lặp ngay lập tức", "Bỏ qua phần còn lại của lượt hiện tại và nhảy sang phần tử kế tiếp", "Khởi động lại từ phần tử 0"],
          correctIndex: 1,
          explanation: "break thoát khỏi vòng lặp, còn continue chuyển nhanh sang lượt lặp tiếp theo."
        },
        {
          question: "Cách nào lấy giá trị 'mana' từ Dictionary 'stats' mà KHÔNG bị lỗi nếu key 'mana' chưa từng được thêm?",
          options: ["stats[\"mana\"]", "stats.get(\"mana\", 0)", "stats.append(\"mana\")"],
          correctIndex: 1,
          explanation: "dict.get(key, default) trả về giá trị mặc định 0 nếu key chưa tồn tại."
        },
        {
          question: "Phần tử đầu tiên của Array ['Kiem', 'Khien', 'Giap'] có chỉ số (index) là bao nhiêu?",
          options: ["1", "0", "-1"],
          correctIndex: 1,
          explanation: "Giống đa số ngôn ngữ lập trình, mảng GDScript đánh số từ 0; -1 dùng để lấy phần tử cuối cùng."
        }
      ]
    },

    {
      id: "B06", num: 6, courseId: "c-foundations",
      partTitle: "Khóa con: Giao Tiếp Signal & Group",
      title: "Custom Signal: Khai báo, Phát (emit) & Kết nối (connect)",
      subtitle: "Tách rời hoàn toàn logic Player khỏi HUD và Audio theo nguyên tắc Call Down, Signal Up.",
      whatYouLearn: "Khai báo custom signal có tham số, kết nối bằng code qua .connect(), truyền thêm đối số qua .bind() và quản lý nhóm bằng Group.",
      whyItMatters: "Giúp Scene Nhân vật hoạt động độc lập hoàn toàn khi thử nghiệm F6 mà không phụ thuộc vào HUD hay World.",
      simulatorId: "signal_connect_lab",
      sceneTree: [
        { indent: 0, name: "Arena", type: "Node2D", note: "Đứng giữa kết nối Signal từ Player sang HUD" },
        { indent: 1, name: "Player", type: "Node2D", note: "Phát signal health_changed(new_hp)" },
        { indent: 1, name: "HUD", type: "CanvasLayer", note: "Nhận signal và cập nhật thanh máu" }
      ],
      sections: [
        {
          heading: "Đầy đủ quy trình 3 bước cho Custom Signal",
          bodyHtml: `<p>Nhiều người mới chỉ học <code class="inline">emit()</code> mà quên phần quan trọng thứ hai: <strong>nối dây <code class="inline">.connect()</code> bằng code</strong>! Nếu không kết nối, phát tín hiệu đi sẽ không có ai nghe.</p>`,
          code: `extends Node2D

signal health_changed(new_hp: int)

var hp: int = 100
var hud_hp: int = 100

func _ready() -> void:
\t# Buoc 2: Ket noi signal voi ham xu ly (connect)
\thealth_changed.connect(_on_health_changed)
\ttake_damage(25)

func take_damage(amount: int) -> void:
\thp = max(0, hp - amount)
\t# Buoc 3: Phat tin hieu kem du lieu
\thealth_changed.emit(hp)

func _on_health_changed(new_hp: int) -> void:
\thud_hp = new_hp`
        }
      ],
      commonBug: {
        title: "Phát signal nhưng quên .connect() hoặc sai số lượng tham số hàm nhận",
        detail: "Nếu signal health_changed(new_hp) phát 1 tham số thì hàm callback _on_health_changed(new_hp) cũng phải nhận đúng 1 tham số (trừ khi dùng .unbind() hoặc .bind())."
      },
      challenge: {
        prompt: "Hãy xây dựng hệ thống tín hiệu hoàn chỉnh trong một script: khai báo <code class=\"inline\">signal score_changed(new_score)</code>, biến <code class=\"inline\">var score = 0</code> và <code class=\"inline\">var ui_score = 0</code>. Trong <code class=\"inline\">_ready()</code>, kết nối signal đó tới hàm <code class=\"inline\">_on_score_changed</code> bằng <code class=\"inline\">.connect()</code>, thêm Node vào group <code class=\"inline\">\"hero\"</code>, rồi gọi hàm tự viết <code class=\"inline\">add_score(35)</code> hai lần.",
        starterCode: `extends Node2D\n\n# 1. Khai bao signal score_changed(new_score)\nvar score: int = 0\nvar ui_score: int = 0\n\nfunc _ready():\n\t# 2. Ket noi signal, them vao group "hero" va goi add_score(35) hai lan\n\tpass\n\n# 3. Viet ham add_score(pts) va callback _on_score_changed(new_score)\n`,
        hint: "signal score_changed(new_score)\nTrong _ready(): score_changed.connect(_on_score_changed); add_to_group(\"hero\"); add_score(35); add_score(35).\nHàm _on_score_changed cập nhật ui_score = new_score.",
        solution: `extends Node2D\n\nsignal score_changed(new_score)\nvar score: int = 0\nvar ui_score: int = 0\n\nfunc _ready():\n\tscore_changed.connect(_on_score_changed)\n\tadd_to_group("hero")\n\tadd_score(35)\n\tadd_score(35)\n\nfunc add_score(pts):\n\tscore += pts\n\tscore_changed.emit(score)\n\nfunc _on_score_changed(new_score):\n\tui_score = new_score`,
        simConfig: {},
        tests: [
          { label: "Đã dùng .connect() nối signal với _on_score_changed", check: (r, src) => src.includes(".connect(") && r.callsLog.some(c => c.includes("score_changed.connect")) },
          { label: "Biến ui_score tự cập nhật thành 70 thông qua callback signal", check: (r) => r.env.score === 70 && r.env.ui_score === 70 },
          { label: "Đã phát signal score_changed và thêm group 'hero'", check: (r) => r.emittedSignals.length >= 2 && r.state.groups.has("hero") }
        ]
      },
      quizzes: [
        {
          question: "Quy tắc kiến trúc 'Call Down, Signal Up' trong Godot có nghĩa là gì?",
          options: ["Cha gọi trực tiếp hàm của Con; Con phát Signal lên để Cha lắng nghe", "Con gọi get_parent().get_parent() liên tục", "Mọi Node đều đặt trong Autoload"],
          correctIndex: 0,
          explanation: "Cha biết rõ Con của nó nên gọi xuống trực tiếp; Con không cần biết Cha là ai nên chỉ phát Signal lên."
        },
        {
          question: "Nếu muốn gắn thêm tham số cố định (ví dụ ID người chơi = 2) khi kết nối signal bằng code, ta dùng phương thức nào trên Callable?",
          options: ["_on_hit.bind(2)", "_on_hit.emit(2)", "_on_hit.connect(2)"],
          correctIndex: 0,
          explanation: "Callable.bind(arg) đính kèm thêm đối số vào cuối danh sách tham số khi callback được gọi."
        },
        {
          question: "Lệnh nào giúp gọi hàm 'freeze' đồng loạt trên tất cả Node thuộc nhóm 'enemies'?",
          options: ["$enemies.freeze()", "get_tree().call_group(\"enemies\", \"freeze\")", "enemies.emit(\"freeze\")"],
          correctIndex: 1,
          explanation: "SceneTree.call_group(ten_nhom, ten_ham) kích hoạt hàm trên mọi thành viên trong Group."
        }
      ]
    },

    // ================= COURSE 2: PHYSICS & COMBAT 2D =================
    {
      id: "B07", num: 7, courseId: "c-physics-2d",
      partTitle: "Khóa con: Điều Khiển CharacterBody2D",
      title: "Input Map & Input.get_vector() — Di chuyển Top-Down 8 hướng",
      subtitle: "Chuẩn hóa vector để đi chéo không nhanh hơn đi thẳng và tạo gia tốc mượt.",
      whatYouLearn: "Cấu hình Input Map, sử dụng Input.get_vector(), phân biệt đi chéo thô (len = 1.414) vs normalized (len = 1.0) và hàm move_toward().",
      whyItMatters: "Là cốt lõi cho mọi game nhập vai, bắn súng góc nhìn từ trên xuống như Hades, Zelda 2D.",
      simulatorId: "vector_movement",
      sceneTree: [
        { indent: 0, name: "TopDownPlayer", type: "CharacterBody2D", note: "Motion Mode: Floating (trong Inspector)" },
        { indent: 1, name: "BodySprite", type: "Sprite2D", note: "Hình nhân vật" },
        { indent: 1, name: "FeetCollider", type: "CollisionShape2D", note: "CircleShape2D để trượt mượt qua góc tường" }
      ],
      sections: [
        {
          heading: "Tại sao phải dùng Input.get_vector()?",
          bodyHtml: `<p><code class="inline">Input.get_vector("left", "right", "up", "down")</code> tự động chuẩn hóa độ dài về tối đa <code class="inline">1.0</code> và hỗ trợ sẵn cả cần gạt tay cầm Analog!</p>`,
          code: `extends CharacterBody2D

@export var speed: float = 220.0
@export var accel: float = 1200.0

func _physics_process(delta: float) -> void:
\tvar dir: Vector2 = Input.get_vector("move_left", "move_right", "move_up", "move_down")
\tvelocity = velocity.move_toward(dir * speed, accel * delta)
\tmove_and_slide()`
        }
      ],
      commonBug: {
        title: "Truyền tham số vào move_and_slide(velocity) theo cú pháp Godot 3",
        detail: "Godot 4 đã bỏ tham số trong move_and_slide(). Chỉ cần gán velocity = ... rồi gọi move_and_slide() rỗng."
      },
      challenge: {
        prompt: "Mô phỏng người chơi giữ đồng thời hai phím <code class=\"inline\">\"move_right\"</code> và <code class=\"inline\">\"move_down\"</code>. Hãy hoàn thành <code class=\"inline\">_physics_process(delta)</code> dùng <code class=\"inline\">Input.get_vector</code> để lấy hướng chuẩn hóa, tăng tốc dần <code class=\"inline\">velocity</code> về phía vận tốc mục tiêu bằng <code class=\"inline\">move_toward()</code> với gia tốc <code class=\"inline\">accel = 1500.0</code>, rồi gọi <code class=\"inline\">move_and_slide()</code>.",
        starterCode: `extends CharacterBody2D\n\nvar speed: float = 200.0\nvar accel: float = 1500.0\n\nfunc _physics_process(delta):\n\tpass`,
        hint: "var dir = Input.get_vector(\"move_left\", \"move_right\", \"move_up\", \"move_down\")\nvelocity = velocity.move_toward(dir * speed, accel * delta)\nmove_and_slide()",
        solution: `extends CharacterBody2D\n\nvar speed: float = 200.0\nvar accel: float = 1500.0\n\nfunc _physics_process(delta):\n\tvar dir = Input.get_vector("move_left", "move_right", "move_up", "move_down")\n\tvelocity = velocity.move_toward(dir * speed, accel * delta)\n\tmove_and_slide()`,
        simConfig: { frames: 20, delta: 0.016, inputPressed: ["move_right", "move_down"] },
        tests: [
          { label: "Vận tốc chuẩn hóa tiến gần tới 200 px/s (không bị thành 282!)", check: (r) => Math.abs(r.state.velocity.length() - 200) < 5 },
          { label: "Dùng move_toward và gọi move_and_slide()", check: (r, src) => src.includes("move_toward") && r.callsLog.includes("move_and_slide()") },
          { label: "Nhân vật di chuyển xuống-phải", check: (r) => r.state.position.x > 15 && r.state.position.y > 15 }
        ]
      },
      quizzes: [
        {
          question: "Trong game Top-Down trên CharacterBody2D, thuộc tính Motion Mode trong Inspector nên chọn gì?",
          options: ["Grounded", "Floating", "Kinematic"],
          correctIndex: 1,
          explanation: "Floating không phân biệt sàn hay tường, giúp nhân vật trượt mượt mà theo mọi hướng 360 độ."
        },
        {
          question: "Vì sao dùng CircleShape2D hoặc CapsuleShape2D cho nhân vật Top-Down tốt hơn RectangleShape2D?",
          options: ["Góc vuông dễ bị vướng khựng vào góc gạch TileMap", "Hình tròn vẽ nhanh hơn trên GPU", "Hình chữ nhật không va chạm với Area2D"],
          correctIndex: 0,
          explanation: "Độ bo tròn giúp trượt mượt qua các khe cửa hẹp thay vì kẹt góc 90 độ."
        },
        {
          question: "Hàm velocity.move_toward(Vector2.ZERO, friction * delta) dùng để làm gì?",
          options: ["Dịch chuyển tức thời tới gốc tọa độ", "Giảm tốc độ từ từ về 0 tạo cảm giác ma sát dừng mượt", "Xoay nhân vật về hướng 0 độ"],
          correctIndex: 1,
          explanation: "move_toward dịch dần giá trị hiện tại tới đích theo bước tối đa mỗi frame mà không vượt quá đích."
        }
      ]
    },

    {
      id: "B08", num: 8, courseId: "c-physics-2d",
      partTitle: "Khóa con: Điều Khiển CharacterBody2D",
      title: "Platformer: Trọng lực, Nhảy biến thiên, Coyote Time & Jump Buffer",
      subtitle: "Tạo cảm giác nhảy phản hồi tức thì như các game Platformer indie nổi tiếng.",
      whatYouLearn: "Trọng lực (+Y), kiểm tra is_on_floor(), cắt lực nhảy khi nhả phím (Variable Jump), Coyote Time và Jump Buffer bằng timer đếm lùi.",
      whyItMatters: "Giúp người chơi không bao giờ cảm thấy 'bấm nhảy mà không ăn' khi chạy ở mép vực.",
      simulatorId: "platformer_physics",
      sceneTree: [
        { indent: 0, name: "PlatformerPlayer", type: "CharacterBody2D", note: "Motion Mode: Grounded" },
        { indent: 1, name: "AnimatedSprite2D", type: "AnimatedSprite2D", note: "Hoạt ảnh nhảy/rơi" },
        { indent: 1, name: "CollisionShape2D", type: "CollisionShape2D", note: "CapsuleShape2D" }
      ],
      sections: [
        {
          heading: "Công thức Nhảy mượt có Coyote Time",
          bodyHtml: `<p>Chơi thử trong màn mô phỏng bên phải: thử bước ra khỏi mép bệ xanh rồi mới bấm Space trong 0.14 giây để cảm nhận Coyote Time!</p>`,
          code: `if is_on_floor():
\tcoyote_timer = 0.14
else:
\tcoyote_timer -= delta
\tvelocity.y += gravity * delta

if Input.is_action_just_pressed("jump") and coyote_timer > 0.0:
\tvelocity.y = JUMP_VELOCITY
\tcoyote_timer = 0.0`
        }
      ],
      commonBug: {
        title: "Quên reset coyote_timer = 0 ngay sau khi nhảy",
        detail: "Nếu không đặt lại coyote_timer = 0 sau khi nhảy, người chơi có thể bấm Space liên tiếp 2 lần giữa không trung trong 0.14 giây (nhảy đúp ngoài ý muốn)."
      },
      challenge: {
        prompt: "Giả lập nhân vật đang ở ngay rìa vực (<code class=\"inline\">is_on_floor() == false</code>, nhưng vẫn còn <code class=\"inline\">coyote_timer = 0.1</code>) và người chơi vừa nhấn <code class=\"inline\">\"jump\"</code>. Viết logic trong <code class=\"inline\">_physics_process(delta)</code>: giảm <code class=\"inline\">coyote_timer</code> nếu không ở trên sàn, cộng trọng lực <code class=\"inline\">gravity = 980.0</code>, và cho phép nhảy với <code class=\"inline\">jump_vel = -420.0</code> nếu nhấn jump khi <code class=\"inline\">coyote_timer > 0.0</code> (nhớ reset <code class=\"inline\">coyote_timer = 0.0</code>), rồi gọi <code class=\"inline\">move_and_slide()</code>.",
        starterCode: `extends CharacterBody2D\n\nvar gravity: float = 980.0\nvar jump_vel: float = -420.0\nvar coyote_timer: float = 0.1\n\nfunc _physics_process(delta):\n\tpass`,
        hint: "Nếu is_on_floor(): coyote_timer = 0.14; else: coyote_timer -= delta và velocity.y += gravity * delta. Kiểm tra Input.is_action_just_pressed(\"jump\") and coyote_timer > 0.0.",
        solution: `extends CharacterBody2D\n\nvar gravity: float = 980.0\nvar jump_vel: float = -420.0\nvar coyote_timer: float = 0.1\n\nfunc _physics_process(delta):\n\tif is_on_floor():\n\t\tcoyote_timer = 0.14\n\telse:\n\t\tcoyote_timer -= delta\n\t\tvelocity.y += gravity * delta\n\tif Input.is_action_just_pressed("jump") and coyote_timer > 0.0:\n\t\tvelocity.y = jump_vel\n\t\tcoyote_timer = 0.0\n\tmove_and_slide()`,
        simConfig: { frames: 3, delta: 0.016, onFloor: false, inputJustPressed: ["jump"] },
        tests: [
          { label: "Nhảy thành công nhờ Coyote Time (velocity.y < -300)", check: (r) => r.state.velocity.y < -300 },
          { label: "Đã reset coyote_timer về <= 0 để chống nhảy đôi", check: (r) => r.env.coyote_timer <= 0 },
          { label: "Đã gọi move_and_slide()", check: (r) => r.callsLog.includes("move_and_slide()") }
        ]
      },
      quizzes: [
        {
          question: "Trong game Platformer 2D, lực nhảy phải mang dấu gì?",
          options: ["Số dương (+400)", "Số âm (-400)", "Bằng 0"],
          correctIndex: 1,
          explanation: "Muốn đi lên trên (ngược chiều +Y hướng xuống), vận tốc dọc velocity.y phải âm."
        },
        {
          question: "Jump Buffer giải quyết vấn đề gì cho người chơi?",
          options: ["Ghi nhớ cú bấm nhảy sớm trước khi chạm đất vài phần giây và tự nhảy ngay khi tiếp đất", "Tăng chiều cao tối đa khi giữ nút nhảy", "Giúp nhân vật bám tường"],
          correctIndex: 0,
          explanation: "Jump Buffer giúp các pha nhảy liên tiếp mượt mà dù người chơi bấm sớm hơn khoảnh khắc tiếp đất 1-2 frame."
        },
        {
          question: "Để tạo độ cao nhảy biến thiên (bấm nhẹ nhảy thấp, giữ lâu nhảy cao), ta làm gì khi người chơi nhả nút nhảy lúc đang bay lên?",
          options: ["Gán velocity.y = 0 hoặc nhân velocity.y *= 0.5 nếu velocity.y < 0", "Tăng gravity lên 5000", "Gọi queue_free()"],
          correctIndex: 0,
          explanation: "Cắt bớt vận tốc hướng lên khi nhả phím giúp dừng đà bay lên tự nhiên ngay lập tức."
        }
      ]
    },

    {
      id: "B09", num: 9, courseId: "c-physics-2d",
      partTitle: "Khóa con: Vật Lý, Hitbox & Cảm Biến",
      title: "Bộ 4 PhysicsBody2D & Joint2D — Chọn đúng Body cho từng vật thể",
      subtitle: "Phân biệt và lập trình thực tế với StaticBody2D, AnimatableBody2D, RigidBody2D và CharacterBody2D.",
      whatYouLearn: "Cách vận hành và viết code cho cả 4 loại PhysicsBody2D (constant_linear_velocity, sync_to_physics, apply_central_impulse, move_and_slide) cùng PinJoint2D.",
      whyItMatters: "Dùng sai loại Body là nguyên nhân khiến thang máy trượt tuột khỏi chân người chơi hoặc thùng gỗ đứng đơ.",
      simulatorId: "four_bodies_arena",
      sceneTree: [
        { indent: 0, name: "PhysicsArena", type: "Node2D", note: "Thử nghiệm 4 loại Body 2D" },
        { indent: 1, name: "ConveyorFloor", type: "StaticBody2D", note: "Tường & băng chuyền cố định" },
        { indent: 1, name: "MovingLift", type: "AnimatableBody2D", note: "Sàn trượt đẩy CharacterBody2D" },
        { indent: 1, name: "WoodCrate", type: "RigidBody2D", note: "Thùng chịu trọng lực & xung lực" },
        { indent: 1, name: "Player", type: "CharacterBody2D", note: "Điều khiển qua velocity" }
      ],
      sections: [
        {
          heading: "So sánh thực tế cả 4 loại PhysicsBody2D qua Code",
          bodyHtml: `<p>Mỗi loại Body sinh ra cho một nhiệm vụ riêng và có API riêng trong GDScript:</p>`,
          code: `# 1. StaticBody2D: Tuong/San bat dong (co the tao bang chuyen!)
$Conveyor.constant_linear_velocity = Vector2(90, 0)

# 2. AnimatableBody2D: San di chuyen day duoc Player theo
$MovingLift.sync_to_physics = true
$MovingLift.position.x += 60 * delta

# 3. RigidBody2D: Dung xung luc/luc day (KHONG gan position truc tiep!)
$WoodCrate.apply_central_impulse(Vector2(200, -300))

# 4. CharacterBody2D: Nhan vat dieu khien bang velocity + move_and_slide()
velocity = Vector2(120, 0)
move_and_slide()`
        }
      ],
      commonBug: {
        title: "Sửa trực tiếp position của RigidBody2D mỗi frame",
        detail: "RigidBody2D do Physics Server tính toán; ép position trực tiếp sẽ phá hỏng va chạm. Hãy tác động lực bằng apply_central_impulse() hoặc dùng AnimatableBody2D nếu muốn tự điều khiển quỹ đạo."
      },
      challenge: {
        prompt: "Hãy viết hàm <code class=\"inline\">setup_arena()</code> (gọi trong <code class=\"inline\">_ready()</code>) để thiết lập đồng thời cả 4 loại Body trên cây cảnh: đặt băng chuyền cho <code class=\"inline\">$Conveyor</code> vận tốc ngang <code class=\"inline\">Vector2(80, 0)</code>; bật đồng bộ vật lý <code class=\"inline\">sync_to_physics = true</code> cho sàn bay <code class=\"inline\">$MovingLift</code>; hất tung thùng gỗ <code class=\"inline\">$WoodCrate</code> bằng xung lực <code class=\"inline\">Vector2(100, -250)</code>; và đẩy nhân vật hiện tại (CharacterBody2D) chạy sang phải <code class=\"inline\">velocity = Vector2(180, 0)</code> rồi gọi <code class=\"inline\">move_and_slide()</code>.",
        starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tsetup_arena()\n\nfunc setup_arena():\n\t# Cau hinh $Conveyor, $MovingLift, $WoodCrate va ban than CharacterBody2D\n\tpass`,
        hint: "Dùng $Conveyor.constant_linear_velocity, $MovingLift.sync_to_physics, $WoodCrate.apply_central_impulse(...), rồi gán velocity và gọi move_and_slide().",
        solution: `extends CharacterBody2D\n\nfunc _ready():\n\tsetup_arena()\n\nfunc setup_arena():\n\t$Conveyor.constant_linear_velocity = Vector2(80, 0)\n\t$MovingLift.sync_to_physics = true\n\t$WoodCrate.apply_central_impulse(Vector2(100, -250))\n\tvelocity = Vector2(180, 0)\n\tmove_and_slide()`,
        simConfig: {},
        tests: [
          { label: "$Conveyor (StaticBody2D) có constant_linear_velocity = (80, 0)", check: (r) => r.mockNodes.has("$Conveyor") && r.mockNodes.get("$Conveyor").constant_linear_velocity && r.mockNodes.get("$Conveyor").constant_linear_velocity.x === 80 },
          { label: "$MovingLift (AnimatableBody2D) bật sync_to_physics = true", check: (r) => r.mockNodes.has("$MovingLift") && r.mockNodes.get("$MovingLift").sync_to_physics === true },
          { label: "$WoodCrate (RigidBody2D) đã nhận apply_central_impulse()", check: (r) => r.mockNodes.has("$WoodCrate") && r.mockNodes.get("$WoodCrate")._impulses.length > 0 },
          { label: "CharacterBody2D đặt velocity.x = 180 và gọi move_and_slide()", check: (r) => r.state.velocity.x === 180 && r.callsLog.includes("move_and_slide()") }
        ]
      },
      quizzes: [
        {
          question: "Muốn làm một tảng đá lăn tự do xuống dốc khi bị đẩy, bạn chọn Node nào?",
          options: ["StaticBody2D", "RigidBody2D", "CharacterBody2D"],
          correctIndex: 1,
          explanation: "RigidBody2D tự mô phỏng khối lượng, ma sát, lăn và lực nảy hoàn chỉnh."
        },
        {
          question: "Tại sao làm thang máy di chuyển lên xuống chở Player lại phải dùng AnimatableBody2D thay vì StaticBody2D?",
          options: ["AnimatableBody2D tính sẵn vận tốc trượt để kéo CharacterBody2D đứng trên nó đi cùng", "StaticBody2D không có CollisionShape2D", "StaticBody2D bị trọng lực rơi xuống"],
          correctIndex: 0,
          explanation: "AnimatableBody2D đồng bộ chuyển động với Physics Engine nên không làm nhân vật bị tuột chân."
        },
        {
          question: "Để tạo cầu treo nhiều khúc đung đưa theo vật lý 2D, các khúc gỗ RigidBody2D được nối với nhau bằng Node nào?",
          options: ["PinJoint2D", "RemoteTransform2D", "RayCast2D"],
          correctIndex: 0,
          explanation: "PinJoint2D gắn 2 vật thể vật lý tại một điểm chốt xoay bản lề."
        }
      ]
    },

    {
      id: "B10", num: 10, courseId: "c-physics-2d",
      partTitle: "Khóa con: Vật Lý, Hitbox & Cảm Biến",
      title: "Collision Layers & Masks trong Godot Editor",
      subtitle: "Cấu hình ma trận va chạm trực tiếp trong Inspector để lọc sạch va chạm.",
      whatYouLearn: "Quy trình chuẩn trong Godot Editor (Project Settings -> Layer Names -> 2D Physics và Inspector -> Collision -> Layer/Mask), kèm cách thay đổi Mask tạm thời trong code khi cần.",
      whyItMatters: "Giúp đạn của Player không tự nổ vào Player và quái vật không đâm sầm kẹt cứng vào đồng xu.",
      simulatorId: "collision_editor_lab",
      sceneTree: [
        { indent: 0, name: "Player", type: "CharacterBody2D", note: "Inspector: Layer 1 ON | Mask 2, 3, 4 ON" },
        { indent: 1, name: "PlayerBullet", type: "Area2D", note: "Inspector: Layer 5 ON | Mask 2 (Enemy), 3 (Wall) ON" }
      ],
      sections: [
        {
          heading: "Quy trình chuẩn chỉnh Collision trong Godot Editor",
          bodyHtml: `<p>Trong dự án thật, 95% việc lọc va chạm được <strong>bấm chọn trực tiếp trong Editor</strong> chứ không viết code thủ công:</p>
          <ol>
            <li>Vào <strong>Project -> Project Settings -> Layer Names -> 2D Physics</strong>, đặt tên rõ ràng cho Layer 1 (Player), Layer 2 (Enemy), Layer 3 (Wall), Layer 4 (Coin).</li>
            <li>Chọn Node trong Scene Tree -> nhìn sang <strong>Inspector -> Collision</strong>.</li>
            <li><strong>Layer</strong> = "Tôi thuộc nhóm nào?". <strong>Mask</strong> = "Tôi muốn va chạm / quét những nhóm nào?".</li>
          </ol>
          <p>Thử tích các ô Layer/Mask trong bảng Inspector mô phỏng bên phải để xem kết quả ngay lập tức!</p>`
        },
        {
          heading: "Khi nào mới cần chỉnh Mask bằng GDScript?",
          bodyHtml: `<p>Chỉ dùng code khi vật thể đổi trạng thái đột ngột (ví dụ: nhân vật lướt Dash xuyên qua kẻ địch trong 0.2 giây rồi bật lại va chạm):</p>`,
          code: `# Tat tam thoi Mask 2 (Enemy) khi Dash xuyen qua quai
$CollisionBody.set_collision_mask_value(2, false)
await get_tree().create_timer(0.2).timeout
$CollisionBody.set_collision_mask_value(2, true)`
        }
      ],
      commonBug: {
        title: "Quên thêm CollisionShape2D hoặc quên tắt Layer của Player trong Mask của đạn Player",
        detail: "Nếu Mask của viên đạn vẫn tích ô Layer 1 (Player), viên đạn vừa sinh ra sẽ chạm ngay vào người bắn và tự hủy."
      },
      challenge: {
        prompt: "Mô phỏng kỹ năng 'Tàng hình xuyên quái' (Ghost Dash): viết hai hàm <code class=\"inline\">start_ghost_dash()</code> và <code class=\"inline\">end_ghost_dash()</code> cho Node con <code class=\"inline\">$PlayerBody</code> để tắt rồi bật lại việc va chạm với Layer 2 (Enemy) bằng hàm <code class=\"inline\">set_collision_mask_value()</code>. Trong <code class=\"inline\">_ready()</code>, gọi <code class=\"inline\">start_ghost_dash()</code> rồi kiểm tra biến <code class=\"inline\">var is_ghost = true</code>.",
        starterCode: `extends Node2D\n\nvar is_ghost: bool = false\n\nfunc _ready():\n\tstart_ghost_dash()\n\nfunc start_ghost_dash():\n\tpass\n\nfunc end_ghost_dash():\n\tpass`,
        hint: "Trong start_ghost_dash(): $PlayerBody.set_collision_mask_value(2, false) và is_ghost = true. Trong end_ghost_dash(): bật lại true và is_ghost = false.",
        solution: `extends Node2D\n\nvar is_ghost: bool = false\n\nfunc _ready():\n\tstart_ghost_dash()\n\nfunc start_ghost_dash():\n\t$PlayerBody.set_collision_mask_value(2, false)\n\tis_ghost = true\n\nfunc end_ghost_dash():\n\t$PlayerBody.set_collision_mask_value(2, true)\n\tis_ghost = false`,
        simConfig: {},
        tests: [
          { label: "Đã gọi $PlayerBody.set_collision_mask_value(2, false)", check: (r) => r.callsLog.some(c => c.includes("PlayerBody.set_collision_mask_value(2, false)")) },
          { label: "Có hàm end_ghost_dash() khôi phục lại Layer 2", check: (r, src) => r.functions.has("end_ghost_dash") && src.includes("set_collision_mask_value(2, true)") },
          { label: "Biến is_ghost chuyển thành true", check: (r) => r.env.is_ghost === true }
        ]
      },
      quizzes: [
        {
          question: "Nơi chuẩn xác nhất để đặt tên cho các Collision Layer (như Player, Enemy, Wall) trong Godot là ở đâu?",
          options: ["Project Settings -> Layer Names -> 2D Physics", "Script Global.gd", "Inspector của Sprite2D"],
          correctIndex: 0,
          explanation: "Đặt tên trong Project Settings giúp bạn nhìn thấy tên chữ khi rê chuột lên các ô số 1..32 trong Inspector."
        },
        {
          question: "Nếu Enemy có Layer = 2, Mask = 3 (Wall) và Player có Layer = 1, Mask = 3 (Wall), thì hai nhân vật này có đẩy nhau không?",
          options: ["Có đẩy nhau mạnh", "Không — cả hai đi xuyên qua nhau vì không bên nào bật Mask của bên kia", "Game báo lỗi đỏ"],
          correctIndex: 1,
          explanation: "Để vật lý chặn nhau, ít nhất một bên phải bật Mask chứa Layer của bên kia."
        },
        {
          question: "Phương thức nào dễ đọc nhất trong Godot 4 để bật/tắt một lớp va chạm cụ thể ở runtime?",
          options: ["set_collision_mask_value(layer_num, bool)", "collision_mask = 999", "visible = false"],
          correctIndex: 0,
          explanation: "set_collision_mask_value(2, false) tự tính bitmask cho Layer 2 thay vì phải nhẩm lũy thừa của 2."
        }
      ]
    },

    {
      id: "B11", num: 11, courseId: "c-physics-2d",
      partTitle: "Khóa con: Vật Lý, Hitbox & Cảm Biến",
      title: "Area2D, Hitbox & Hurtbox — Hệ thống chiến đấu & nhặt đồ",
      subtitle: "Tách riêng vùng gây sát thương và vùng nhận đòn bằng Area2D.",
      whatYouLearn: "Phân biệt signal body_entered vs area_entered, tắt mở Hitbox an toàn bằng set_deferred(\"disabled\", true) và xóa vật phẩm bằng queue_free().",
      whyItMatters: "Là mô hình tiêu chuẩn của mọi game chặt chém, bắn súng và RPG 2D.",
      simulatorId: "hitbox_hurtbox_lab",
      sceneTree: [
        { indent: 0, name: "SwordHitbox", type: "Area2D", note: "Layer: Hitbox | Mask: Hurtbox" },
        { indent: 1, name: "HitShape", type: "CollisionShape2D", note: "Mặc định disabled = true" },
        { indent: 0, name: "EnemyHurtbox", type: "Area2D", note: "Lắng nghe area_entered" }
      ],
      sections: [
        {
          heading: "Tách Hitbox và Hurtbox khỏi va chạm thân thể",
          bodyHtml: `<p>Thân thể di chuyển (<code class="inline">CharacterBody2D</code>) chỉ lo đứng lên sàn và không kẹt tường; còn sát thương kiếm chém đặt trên hai <code class="inline">Area2D</code> riêng là <strong>Hitbox</strong> (vũ khí) và <strong>Hurtbox</strong> (cơ thể nhận đòn).</p>`,
          code: `extends Area2D # Hurtbox cua Enemy

signal damaged(amount: int)

func _ready() -> void:
\tarea_entered.connect(_on_area_entered)

func _on_area_entered(hitbox: Area2D) -> void:
\tif hitbox.is_in_group("player_attack"):
\t\tdamaged.emit(25)`
        }
      ],
      commonBug: {
        title: "Tắt $HitShape.disabled = true trực tiếp trong lúc callback va chạm đang chạy",
        detail: "Luôn dùng $HitShape.set_deferred(\"disabled\", true) hoặc queue_free() để Physics Server hoàn tất frame tính toán trước khi sửa trạng thái."
      },
      challenge: {
        prompt: "Viết logic cho hàm <code class=\"inline\">_on_area_entered(attacker)</code> của Enemy Hurtbox: kiểm tra nếu <code class=\"inline\">attacker.is_in_group(\"player_attack\")</code> thì trừ <code class=\"inline\">hp -= 30</code>, phát signal <code class=\"inline\">damaged.emit(hp)</code>. Nếu <code class=\"inline\">hp <= 0</code> thì tắt vùng va chạm <code class=\"inline\">$HurtShape.set_deferred(\"disabled\", true)</code> và gọi <code class=\"inline\">queue_free()</code>. Trong <code class=\"inline\">_ready()</code> hãy cho <code class=\"inline\">self</code> vào group <code class=\"inline\">\"player_attack\"</code> và gọi thử <code class=\"inline\">_on_area_entered(self)</code> hai lần với <code class=\"inline\">hp = 50</code>.",
        starterCode: `extends Area2D\n\nsignal damaged(hp_left)\nvar hp: int = 50\n\nfunc _ready():\n\t# Gia lap hai don tan cong trung Hurtbox\n\tpass\n\nfunc _on_area_entered(attacker):\n\tpass`,
        hint: "Trong _ready(): add_to_group(\"player_attack\"), rồi gọi _on_area_entered(self) 2 lần (50 -> 20 -> -10 <= 0 nên queue_free()).",
        solution: `extends Area2D\n\nsignal damaged(hp_left)\nvar hp: int = 50\n\nfunc _ready():\n\tadd_to_group("player_attack")\n\t_on_area_entered(self)\n\t_on_area_entered(self)\n\nfunc _on_area_entered(attacker):\n\tif attacker.is_in_group("player_attack"):\n\t\thp -= 30\n\t\tdamaged.emit(hp)\n\t\tif hp <= 0:\n\t\t\t$HurtShape.set_deferred("disabled", true)\n\t\t\tqueue_free()`,
        simConfig: {},
        tests: [
          { label: "Đã phát signal damaged ít nhất 2 lần", check: (r) => r.emittedSignals.filter(s => s.name === "damaged").length >= 2 },
          { label: "Đã tắt $HurtShape bằng set_deferred('disabled', true)", check: (r) => r.callsLog.some(c => c.includes("HurtShape.set_deferred(\"disabled\")")) },
          { label: "Enemy tự giải phóng khi hp <= 0 (queue_free)", check: (r) => r.state.freed === true }
        ]
      },
      quizzes: [
        {
          question: "Khi Player (CharacterBody2D) bước vào vùng nhặt đồng xu (Area2D), signal nào của Area2D sẽ được kích hoạt?",
          options: ["area_entered", "body_entered", "mouse_entered"],
          correctIndex: 1,
          explanation: "CharacterBody2D là một PhysicsBody2D, nên Area2D bắn signal body_entered(body)."
        },
        {
          question: "Khi 2 Area2D (SwordHitbox và EnemyHurtbox) chạm vào nhau, signal nào được kích hoạt?",
          options: ["body_entered", "area_entered", "collision_entered"],
          correctIndex: 1,
          explanation: "Giao nhau giữa hai Area2D luôn dùng area_entered(area)."
        },
        {
          question: "Tại sao cần gọi set_deferred(\"disabled\", true) thay vì gán trực tiếp disabled = true trong hàm va chạm?",
          options: ["Đợi Physics Server tính xong frame hiện tại rồi mới khóa hình dạng va chạm an toàn", "Làm nhân vật chạy nhanh hơn", "Giảm kích thước file save"],
          correctIndex: 0,
          explanation: "Tránh xung đột bộ nhớ với bộ xử lý vật lý đang khóa trạng thái."
        }
      ]
    },

    {
      id: "B12", num: 12, courseId: "c-physics-2d",
      partTitle: "Khóa con: Vật Lý, Hitbox & Cảm Biến",
      title: "RayCast2D & ShapeCast2D — Tầm nhìn địch, Laser & Mép vực",
      subtitle: "Dò chướng ngại vật tức thì trong 1 frame bằng tia mảnh và khối quét.",
      whatYouLearn: "Cấu hình target_position, force_raycast_update(), phân biệt RayCast2D (tia mảnh) và ShapeCast2D (quét cả khối Shape2D).",
      whyItMatters: "Giúp quái đi tuần không rơi xuống hố, súng laser tính trúng ngay lập tức và AI kiểm tra tầm nhìn xuyên tường.",
      simulatorId: "raycast_ai",
      sceneTree: [
        { indent: 0, name: "Guard", type: "CharacterBody2D", note: "Quái đi tuần trên bệ" },
        { indent: 1, name: "LedgeRay", type: "RayCast2D", note: "Chĩa xuống ở mũi chân trước" },
        { indent: 1, name: "VisionRay", type: "RayCast2D", note: "Chiếu hướng về Player" }
      ],
      sections: [
        {
          heading: "Quái tự quay đầu khi hết nền đất bằng RayCast2D",
          bodyHtml: `<p>Đặt một <code class="inline">RayCast2D</code> nhô ra trước mũi chân nhân vật chĩa thẳng xuống <code class="inline">Vector2(0, 32)</code>. Chừng nào <code class="inline">is_colliding()</code> còn trả về <code class="inline">true</code> thì nền đất vẫn còn; hễ thành <code class="inline">false</code> là sắp rơi xuống vực!</p>`,
          code: `func check_ledge() -> void:
\tif is_on_floor() and not $LedgeRay.is_colliding():
\t\tfacing_dir *= -1
\t\t$LedgeRay.position.x *= -1`
        }
      ],
      commonBug: {
        title: "Quên force_raycast_update() ngay sau khi đổi hướng target_position trong code",
        detail: "Nếu vừa quay target_position về phía Player rồi kiểm tra is_colliding() ngay trong cùng dòng code, tia vẫn đang giữ kết quả của frame cũ nếu thiếu force_raycast_update()."
      },
      challenge: {
        prompt: "Giả lập lính canh đang đi về bên phải (<code class=\"inline\">var dir = 1</code>) với tia <code class=\"inline\">$VisionRay</code> phát hiện vật cản (<code class=\"inline\">is_colliding() == true</code>) và tia <code class=\"inline\">$LedgeRay</code> cũng đang chạm tường/vật chắn. Viết hàm <code class=\"inline\">scan_environment(target_vec)</code>: xoay <code class=\"inline\">$VisionRay.target_position</code> bằng <code class=\"inline\">target_vec</code>; nếu <code class=\"inline\">$VisionRay.is_colliding()</code> thì lưu điểm chạm từ <code class=\"inline\">get_collision_point()</code> vào biến <code class=\"inline\">var hit_point</code> và đảo ngược hướng <code class=\"inline\">dir</code>. Gọi hàm trong <code class=\"inline\">_ready()</code> với <code class=\"inline\">Vector2(180, 0)</code>.",
        starterCode: `extends CharacterBody2D\n\nvar dir: int = 1\nvar hit_point: Vector2 = Vector2.ZERO\n\nfunc _ready():\n\tscan_environment(Vector2(180, 0))\n\nfunc scan_environment(target_vec):\n\tpass`,
        hint: "Gán $VisionRay.target_position = target_vec. Nếu $VisionRay.is_colliding(): hit_point = $VisionRay.get_collision_point() và dir *= -1.",
        solution: `extends CharacterBody2D\n\nvar dir: int = 1\nvar hit_point: Vector2 = Vector2.ZERO\n\nfunc _ready():\n\tscan_environment(Vector2(180, 0))\n\nfunc scan_environment(target_vec):\n\t$VisionRay.target_position = target_vec\n\tif $VisionRay.is_colliding():\n\t\thit_point = $VisionRay.get_collision_point()\n\t\tdir *= -1`,
        simConfig: { rayColliding: true },
        tests: [
          { label: "$VisionRay.target_position bằng Vector2(180, 0)", check: (r) => r.mockNodes.has("$VisionRay") && r.mockNodes.get("$VisionRay").target_position.x === 180 },
          { label: "Đã lấy điểm chạm hit_point và đảo hướng dir thành -1", check: (r) => r.env.hit_point && r.env.hit_point.x === 64 && r.env.dir === -1 }
        ]
      },
      quizzes: [
        {
          question: "Trong Godot 4, thuộc tính nào quy định hướng và độ dài của tia RayCast2D?",
          options: ["cast_to", "target_position", "ray_length"],
          correctIndex: 1,
          explanation: "Godot 4 đổi tên cast_to (của Godot 3) thành target_position."
        },
        {
          question: "Khi kiểm tra trần nhà phía trên nhân vật đang cúi để xem có đủ chỗ đứng dậy không, Node nào chính xác hơn RayCast2D?",
          options: ["ShapeCast2D (quét nguyên hình tròn/chữ nhật vừa kích thước đầu nhân vật)", "Line2D", "Marker2D"],
          correctIndex: 0,
          explanation: "RayCast2D chỉ rộng 1 điểm nên có thể lọt qua khe hở giữa 2 cột hẹp, dễ làm đầu nhân vật kẹt vào trần."
        },
        {
          question: "Theo mặc định, RayCast2D có tự phát hiện Area2D hay chỉ phát hiện PhysicsBody2D?",
          options: ["Chỉ phát hiện PhysicsBody2D (muốn bắt Area2D phải bật collide_with_areas = true)", "Chỉ phát hiện Area2D", "Không phát hiện gì nếu chưa thêm LightOccluder2D"],
          correctIndex: 0,
          explanation: "Mặc định collide_with_bodies = true và collide_with_areas = false."
        }
      ]
    }
  ];

  global.LESSONS_PART1 = LESSONS_PART1;
})(window);
