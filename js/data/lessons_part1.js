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
          heading: "1. Tư duy Kiến trúc Node & Cây Cảnh (Scene Tree)",
          bodyHtml: `<p>Khác với nhiều game engine khác, mọi thứ trong Godot đều được lắp ghép từ các <strong>Node</strong> (nút). Mỗi loại Node chỉ làm thật tốt <strong>một nhiệm vụ duy nhất</strong>:</p>
          <ul>
            <li><code class="inline">Sprite2D</code> chỉ lo hiển thị hình ảnh 2D lên màn hình.</li>
            <li><code class="inline">CollisionShape2D</code> chỉ định nghĩa hình khối va chạm vật lý (vòng tròn, hình hộp, viên nhộng).</li>
            <li><code class="inline">Timer</code> chỉ đếm ngược thời gian rồi phát tín hiệu khi hết giờ.</li>
            <li><code class="inline">AudioStreamPlayer2D</code> chỉ phát âm thanh tại một vị trí trong không gian 2D.</li>
          </ul>
          <p>Các Node xếp chồng theo quan hệ <strong>Cha - Con</strong> tạo thành <strong>Scene Tree</strong> (Cây Cảnh). Khi Scene được nạp vào game, hàm <code class="inline">_ready()</code> của các <em>Node Con chạy trước</em>, rồi mới tới <code class="inline">_ready()</code> của <em>Node Cha</em> — nhờ vậy Node Cha luôn yên tâm rằng toàn bộ con của mình đã sẵn sàng!</p>`
        },
        {
          heading: "2. Đóng gói thành Scene (.tscn) để tái sử dụng",
          bodyHtml: `<p>Một nhóm Node gắn kết với nhau (ví dụ <code class="inline">Player</code> + <code class="inline">BodySprite</code> + <code class="inline">HitboxShape</code>) khi lưu bằng <code class="inline">Ctrl + S</code> sẽ trở thành tệp <strong>Scene (<code class="inline">.tscn</code>)</strong>. Từ đó bạn có thể kéo thả (<strong>Instantiate Child Scene</strong>) tệp này tạo ra 10 hay 100 bản sao trong màn chơi chính.</p>
          <p><strong>Quy ước đặt tên chuẩn Godot 4:</strong> Tên Node viết hoa chữ cái đầu từng từ theo kiểu <code class="inline">PascalCase</code> (ví dụ: <code class="inline">BodySprite</code>, <code class="inline">PlayerHurtbox</code>), còn tên tệp <code class="inline">.tscn</code> / <code class="inline">.gd</code> viết chữ thường nối bằng gạch dưới <code class="inline">snake_case</code> (ví dụ: <code class="inline">player.tscn</code>, <code class="inline">enemy_slime.gd</code>).</p>`
        },
        {
          heading: "3. Truy cập Node con an toàn bằng @onready và $TenNode",
          bodyHtml: `<p>Ký hiệu <code class="inline">$TenNode</code> thực chất là cách viết rút gọn của <code class="inline">get_node("TenNode")</code>. Nếu bạn cần lấy Node cháu nằm sâu hơn một bậc, chỉ cần nối bằng dấu gạch chéo như đường dẫn thư mục: <code class="inline">$WeaponPivot/SwordSprite</code>.</p>
          <p><strong>Tại sao phải có <code class="inline">@onready</code>?</strong> Mọi biến khai báo ở cấp độ tệp (ngoài hàm) đều được khởi tạo <em>trước khi</em> các Node con gắn xong vào Scene Tree. Từ khóa <code class="inline">@onready</code> báo cho Godot trì hoãn việc chạy biểu thức <code class="inline">$BodySprite</code> cho tới ngay trước khoảnh khắc <code class="inline">_ready()</code> thực thi.</p>`,
          code: `extends Node2D

# Sai: var body = $BodySprite  -> De gay loi null!
# Dung: them @onready de cho cay Node con nap hoan tat
@onready var body: Sprite2D = $BodySprite
@onready var hitbox: CollisionShape2D = $HitboxShape

func _ready() -> void:
\tbody.visible = true
\tprint("Player va toan bo Node con da san sang!")`
        },
        {
          heading: "4. Mẹo thao tác nhanh trong Godot Editor",
          bodyHtml: `<ol>
            <li>Bấm <strong>Ctrl + A</strong> để mở cửa sổ thêm Node con nhanh vào Node đang chọn.</li>
            <li>Bấm <strong>Ctrl + Shift + A</strong> để chèn một Scene (<code class="inline">.tscn</code>) khác làm con trực tiếp (Instantiate).</li>
            <li>Bật <strong>Scene Unique Name</strong> (chuột phải vào Node -> <em>Access as Unique Name</em>, hiện biểu tượng <code class="inline">%</code>) nếu muốn gọi <code class="inline">%HPBar</code> ổn định ngay cả khi bạn di chuyển UI đó vào sâu thêm vài cấp Container.</li>
          </ol>`
        }
      ],
      commonBug: {
        title: "Lỗi Attempt to index 'null' khi truy cập Node con",
        detail: "Xảy ra khi quên @onready ở biến khai báo ngoài hàm hoặc gõ sai hoa/thường tên Node trong cây cảnh."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Truy cập Node con lồng nhau ($WeaponPivot/Sword)",
          stageType: "transform",
          prompt: "Trên cây Scene có <code class=\"inline\">$BodySprite</code> và Node vũ khí nằm sâu 1 cấp <code class=\"inline\">$WeaponPivot/Sword</code>. Trong <code class=\"inline\">_ready()</code>, hãy bật <code class=\"inline\">$BodySprite.visible = true</code>, ẩn <code class=\"inline\">$WeaponPivot/Sword.visible = false</code>, đặt <code class=\"inline\">var weapon_locked = true</code> và in ra trạng thái.",
          starterCode: `extends Node2D\n\nvar weapon_locked: bool = false\n\nfunc _ready():\n\tpass`,
          hint: "$BodySprite.visible = true\n$WeaponPivot/Sword.visible = false\nweapon_locked = true\nprint(\"Da khoa vu khi\")",
          solution: `extends Node2D\n\nvar weapon_locked: bool = false\n\nfunc _ready():\n\t$BodySprite.visible = true\n\t$WeaponPivot/Sword.visible = false\n\tweapon_locked = true\n\tprint("Da khoa vu khi")`,
          simConfig: {},
          tests: [
            { label: "$WeaponPivot/Sword bị ẩn và $BodySprite đang hiện", check: (r) => r.mockNodes.get("$WeaponPivot/Sword")?.visible === false && r.mockNodes.get("$BodySprite")?.visible === true },
            { label: "weapon_locked == true và đã in log", check: (r) => r.env.weapon_locked === true && r.logs.length > 0 }
          ]
        }
      ],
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
          heading: "1. Hệ trục tọa độ 2D: Trục +Y hướng xuống dưới",
          bodyHtml: `<p>Khác với đồ thị toán học trên giấy (trục Y hướng lên), thế giới đồ họa 2D và game engine đặt gốc tọa độ <code class="inline">(0, 0)</code> ở <strong>góc trên-bên trái</strong>:</p>
          <ul>
            <li>Tăng giá trị <code class="inline">X</code>: đối tượng đi sang <strong>phải</strong> (<code class="inline">Vector2.RIGHT = (1, 0)</code>).</li>
            <li>Tăng giá trị <code class="inline">Y</code>: đối tượng đi <strong>xuống dưới</strong> (<code class="inline">Vector2.DOWN = (0, 1)</code>).</li>
            <li>Muốn nhân vật <strong>nhảy lên trời</strong>, vận tốc <code class="inline">velocity.y</code> phải mang <strong>số âm</strong> (<code class="inline">Vector2.UP = (0, -1)</code>)!</li>
          </ul>`
        },
        {
          heading: "2. Xoay (Radian vs Degrees) & Phóng to/nhỏ (Scale)",
          bodyHtml: `<p>Mọi thuộc tính góc <code class="inline">rotation</code> trong code GDScript đều dùng đơn vị <strong>Radian</strong> (1 vòng tròn = <code class="inline">TAU</code> ≈ 6.283 rad, 90 độ = <code class="inline">PI / 2</code>). Nếu muốn làm việc bằng độ (0–360) cho dễ hình dung, bạn có hai lựa chọn sạch sẽ:</p>
          <ul>
            <li>Dùng trực tiếp thuộc tính <code class="inline">rotation_degrees = 45.0</code>.</li>
            <li>Hoặc đổi bằng hàm có sẵn <code class="inline">deg_to_rad(45.0)</code> và <code class="inline">rad_to_deg(angle)</code>.</li>
          </ul>
          <p><strong>Lưu ý Scale:</strong> Thuộc tính <code class="inline">scale</code> mặc định là <code class="inline">Vector2(1, 1)</code>. Tránh đặt <code class="inline">scale</code> âm lên các Node vật lý như <code class="inline">CharacterBody2D</code> — muốn lật hình nhân vật trái/phải hãy dùng <code class="inline">$Sprite2D.flip_h = true</code>.</p>`
        },
        {
          heading: "3. Local position vs Global global_position (Kế thừa Cha-Con)",
          bodyHtml: `<p>Khi Node Con (như <code class="inline">Turret</code> hoặc đầu nòng súng <code class="inline">Muzzle</code>) nằm dưới Node Cha (<code class="inline">Tank</code>), thuộc tính <code class="inline">position</code> và <code class="inline">rotation</code> là <strong>tọa độ cục bộ (Local)</strong> tính theo hệ quy chiếu của Cha.</p>
          <p>Nếu tháp pháo quay 45 độ, đầu nòng <code class="inline">Muzzle</code> vẫn có <code class="inline">position = Vector2(40, 0)</code> không đổi, nhưng vị trí thực sự trên bản đồ thế giới (<code class="inline">global_position</code> và <code class="inline">global_rotation</code>) đã xoay theo! Khi sinh viên đạn ra bản đồ chính, bạn <strong>luôn phải lấy <code class="inline">$Turret/Muzzle.global_position</code></strong>.</p>`,
          code: `extends Node2D

func _ready() -> void:
\tposition = Vector2(200, 150)          # Toa do so voi Node Cha
\trotation_degrees = 45.0               # Xoay 45 do (tuong duong deg_to_rad(45))
\tscale = Vector2(1.5, 1.5)             # Phong to 1.5 lan

func get_muzzle_world_pos() -> Vector2:
\t# Lay vi tri thuc te tren ban do de sinh vien dan dung dau nong
\treturn $Turret/Muzzle.global_position`
        }
      ],
      commonBug: {
        title: "Gán rotation = 90 khi muốn xoay 90 độ",
        detail: "Thuộc tính rotation nhận đơn vị Radian (1 vòng = 2*PI ~ 6.28). Dùng rotation_degrees = 90 hoặc deg_to_rad(90)."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Bay lên trời theo trục -Y và Scale x2",
          stageType: "transform",
          prompt: "Nhớ quy tắc trục Y hướng xuống trong 2D: đặt nhân vật ở <code class=\"inline\">position = Vector2(120, 200)</code>, sau đó dịch chuyển <strong>lên trên</strong> đúng 75 pixel (giảm Y), xoay <code class=\"inline\">rotation_degrees = 90.0</code> (dùng <code class=\"inline\">deg_to_rad(90.0)</code>) và phóng to <code class=\"inline\">scale = Vector2(2, 2)</code>.",
          starterCode: `extends Node2D\n\nfunc _ready():\n\t# Dat position, dich len 75px, rotation = deg_to_rad(90.0), scale = (2, 2)\n\tpass`,
          hint: "position = Vector2(120, 200)\nposition.y -= 75\nrotation = deg_to_rad(90.0)\nscale = Vector2(2, 2)",
          solution: `extends Node2D\n\nfunc _ready():\n\tposition = Vector2(120, 200)\n\tposition.y -= 75\n\trotation = deg_to_rad(90.0)\n\tscale = Vector2(2, 2)`,
          simConfig: {},
          tests: [
            { label: "position cuối cùng là (120, 125)", check: (r) => r.state.position.x === 120 && r.state.position.y === 125 },
            { label: "rotation ~ 1.57 rad và scale = (2, 2)", check: (r) => Math.abs(r.state.rotation - Math.PI / 2) < 0.05 && r.state.scale.x === 2 }
          ]
        }
      ],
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
          heading: "1. Biến (var), Hằng số (const) & Kiểu dữ liệu cơ bản",
          bodyHtml: `<p>GDScript 4 cung cấp 4 kiểu dữ liệu nền tảng xuất hiện trong mọi script 2D: <code class="inline">int</code> (số nguyên), <code class="inline">float</code> (số thập phân), <code class="inline">String</code> (chuỗi chữ), <code class="inline">bool</code> (<code class="inline">true</code>/<code class="inline">false</code>), cùng với kiểu hình học cực quan trọng là <code class="inline">Vector2(x, y)</code>.</p>
          <p>Những thông số cố định suốt ván chơi như trọng lực chuẩn hoặc máu tối đa nên khai báo bằng từ khóa <code class="inline">const</code> và viết HOA toàn bộ (ví dụ: <code class="inline">const GRAVITY: float = 980.0</code>) để tránh vô tình sửa nhầm trong code.</p>`
        },
        {
          heading: "2. Tại sao nên dùng Static Typing (: int / :=) trong Godot 4?",
          bodyHtml: `<p>Bạn có thể viết lỏng <code class="inline">var hp = 100</code>, nhưng viết rõ kiểu <code class="inline">var hp: int = 100</code> (hoặc để trình biên dịch tự suy luận bằng toán tử <code class="inline">:=</code>) mang lại 3 lợi ích lớn:</p>
          <ul>
            <li><strong>Bắt lỗi ngay khi gõ:</strong> Nếu gán nhầm chữ <code class="inline">"100"</code> vào biến <code class="inline">int</code>, Godot Editor báo đỏ ngay lập tức thay vì đợi lúc chơi tới đoạn đó mới crash.</li>
            <li><strong>Tự động gợi ý thông minh:</strong> Khi gõ <code class="inline">dir.</code>, Editor hiện ngay <code class="inline">normalized()</code>, <code class="inline">length()</code>, <code class="inline">angle()</code> vì đã biết chắc <code class="inline">dir</code> là <code class="inline">Vector2</code>.</li>
            <li><strong>Chạy nhanh hơn:</strong> GDScript 4 tối ưu hóa rất mạnh cho biến và hàm khai báo rõ kiểu trả về (<code class="inline">-&gt; void</code>, <code class="inline">-&gt; int</code>).</li>
          </ul>`
        },
        {
          heading: "3. Đưa biến lên Inspector bằng @export để thiết kế màn chơi nhanh",
          bodyHtml: `<p>Thêm chú thích <code class="inline">@export</code> trước <code class="inline">var</code> sẽ đưa biến đó ra bảng <strong>Inspector</strong> bên phải Godot Editor. Game Designer (hoặc chính bạn) có thể tinh chỉnh tốc độ chạy, lực nhảy, màu sắc cho từng quái vật mà <strong>không cần chạm vào một dòng code nào</strong>! Các bản sao khác nhau của cùng một Scene có thể giữ thông số riêng ngay trên bản đồ.</p>`,
          code: `extends Node2D

const MAX_HP: int = 200

@export_group("Chi so nhan vat")
@export var hero_name: String = "Gobot"
@export_range(50.0, 600.0, 10.0) var speed: float = 160.0
@export var team_color: Color = Color(0.25, 0.72, 1.0)

# Toan tu ':=' tu suy luan kieu Vector2 tu gia tri ben phai
var start_offset := Vector2(0, -16)
var current_hp: int = 100`
        }
      ],
      commonBug: {
        title: "Viết 'export var' kiểu Godot 3 thiếu dấu @",
        detail: "Godot 4 bắt buộc dùng @export var speed: float = 160.0. Tương tự onready nay là @onready."
      },
      challenges: [
        {
          title: "Bài tập 1: Khai báo Biến, Hằng số & @export giống bài học",
          stageType: "hero_inspector",
          prompt: "Áp dụng đúng các biến vừa học ở phần lý thuyết: khai báo hằng số <code class=\"inline\">const MAX_HP: int = 200</code>, biến Inspector <code class=\"inline\">@export var hero_name: String = \"Gobot\"</code>, <code class=\"inline\">@export var speed: float = 160.0</code> và <code class=\"inline\">var current_hp: int = 100</code>. Trong <code class=\"inline\">_ready()</code>, in ra tên nhân vật và lượng máu hiện tại.",
          starterCode: `extends Node2D\n\n# Khai bao MAX_HP, @export hero_name, @export speed va current_hp\n\nfunc _ready():\n\tpass`,
          hint: "const MAX_HP: int = 200\n@export var hero_name: String = \"Gobot\"\n@export var speed: float = 160.0\nvar current_hp: int = 100\nTrong _ready(): print(hero_name, current_hp)",
          solution: `extends Node2D\n\nconst MAX_HP: int = 200\n@export var hero_name: String = "Gobot"\n@export var speed: float = 160.0\nvar current_hp: int = 100\n\nfunc _ready():\n\tprint(hero_name, current_hp)`,
          simConfig: {},
          tests: [
            { label: "Hằng số const MAX_HP = 200", check: (r, src) => src.includes("const ") && r.env.MAX_HP === 200 },
            { label: "Biến @export hero_name = 'Gobot' và speed = 160", check: (r, src) => src.includes("@export") && r.env.hero_name === "Gobot" && r.env.speed === 160 },
            { label: "current_hp = 100 và đã print() ra Console", check: (r) => r.env.current_hp === 100 && r.logs.length > 0 }
          ]
        },
        {
          title: "Bài tập 2: Giới hạn máu bằng min(MAX_HP, ...)",
          stageType: "hero_inspector",
          prompt: "Cho <code class=\"inline\">const MAX_HP: int = 200</code> và <code class=\"inline\">var current_hp: int = 120</code>. Viết hàm <code class=\"inline\">heal(amount)</code> cộng thêm <code class=\"inline\">amount</code> vào <code class=\"inline\">current_hp</code> nhưng dùng <code class=\"inline\">min(MAX_HP, current_hp + amount)</code> để không bao giờ vượt trần <code class=\"inline\">MAX_HP</code>. Trong <code class=\"inline\">_ready()</code>, gọi <code class=\"inline\">heal(150)</code> rồi in <code class=\"inline\">current_hp</code>.",
          starterCode: `extends Node2D\n\nconst MAX_HP: int = 200\nvar current_hp: int = 120\n\nfunc _ready():\n\theal(150)\n\tprint(current_hp)\n\nfunc heal(amount):\n\tpass`,
          hint: "current_hp = min(MAX_HP, current_hp + amount)",
          solution: `extends Node2D\n\nconst MAX_HP: int = 200\nvar current_hp: int = 120\n\nfunc _ready():\n\theal(150)\n\tprint(current_hp)\n\nfunc heal(amount):\n\tcurrent_hp = min(MAX_HP, current_hp + amount)`,
          simConfig: {},
          tests: [
            { label: "Hàm heal() kẹp current_hp tối đa đúng 200 (không thành 270)", check: (r) => r.functions.has("heal") && r.env.current_hp === 200 },
            { label: "Đã in kết quả 200 ra Output Console", check: (r) => r.logs.some(l => l.includes("200")) }
          ]
        },
        {
          title: "Bài tập 3: Kết hợp :=, Color & Điều kiện Inspector",
          stageType: "hero_inspector",
          prompt: "Khai báo <code class=\"inline\">@export var speed: float = 220.0</code>, <code class=\"inline\">var hero_name := \"Gobot\"</code> và <code class=\"inline\">var current_hp: int = 180</code>. Trong <code class=\"inline\">_ready()</code>: nếu <code class=\"inline\">speed &gt; 200.0</code> thì đổi màu <code class=\"inline\">modulate = Color(0.25, 0.72, 1.0, 1.0)</code> và tăng tốc độ thêm <code class=\"inline\">30.0</code>.",
          starterCode: `extends Node2D\n\n@export var speed: float = 220.0\nvar hero_name := "Gobot"\nvar current_hp: int = 180\n\nfunc _ready():\n\tpass`,
          hint: "if speed > 200.0:\n\tmodulate = Color(0.25, 0.72, 1.0, 1.0)\n\tspeed += 30.0",
          solution: `extends Node2D\n\n@export var speed: float = 220.0\nvar hero_name := "Gobot"\nvar current_hp: int = 180\n\nfunc _ready():\n\tif speed > 200.0:\n\t\tmodulate = Color(0.25, 0.72, 1.0, 1.0)\n\t\tspeed += 30.0`,
          simConfig: {},
          tests: [
            { label: "Dùng suy luận kiểu ':=' trong code", check: (r, src) => src.includes(":=") },
            { label: "speed đạt 250 và đổi màu modulate", check: (r) => r.env.speed === 250 && r.state.modulate && r.state.modulate.b === 1 }
          ]
        }
      ],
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
          heading: "1. Vòng lặp Game Real-Time & Toán học đằng sau delta",
          bodyHtml: `<p>Game hoạt động giống như một cuốn sách lật tranh liên tục nhiều lần mỗi giây (Frame Per Second — <strong>FPS</strong>). Mỗi khung hình, Godot gọi hàm cập nhật và truyền vào biến <code class="inline">delta</code>: đây chính là <strong>khoảng thời gian (tính bằng giây)</strong> trôi qua kể từ khung hình trước đó.</p>
          <ul>
            <li>Trên màn hình 60 FPS: <code class="inline">delta</code> ≈ <code class="inline">1 / 60 = 0.0167</code> giây.</li>
            <li>Trên màn hình gaming 144 FPS: <code class="inline">delta</code> ≈ <code class="inline">1 / 144 = 0.0069</code> giây.</li>
          </ul>
          <p>Nếu bạn cộng trực tiếp <code class="inline">position.x += 3</code> không nhân <code class="inline">delta</code>, máy 144 FPS sẽ đẩy nhân vật đi nhanh gấp 2.4 lần máy 60 FPS! Khi viết <code class="inline">position.x += speed * delta</code>, trong đúng 1 giây mọi máy đều cộng đủ 60 × (speed/60) = 144 × (speed/144) = <strong>chính xác <code class="inline">speed</code> pixel/giây</strong>.</p>`
        },
        {
          heading: "2. Phân biệt chuẩn xác _process(delta) vs _physics_process(delta)",
          bodyHtml: `<p>Godot tách vòng lặp thành hai hàm riêng biệt với mục đích rất rõ ràng:</p>
          <ul>
            <li><code class="inline">_process(delta)</code>: Chạy đồng bộ với tốc độ vẽ màn hình (nhịp <code class="inline">delta</code> thay đổi liên tục theo tải GPU). Rất hợp cho hiệu ứng thị giác, nhấp nháy đèn, xoay đồng hồ UI, cập nhật shader.</li>
            <li><code class="inline">_physics_process(delta)</code>: Chạy theo nhịp tim vật lý cố định (mặc định <strong>60 tick/giây</strong>, <code class="inline">delta = 0.01667s</code> bất kể màn hình 60Hz hay 240Hz). Mọi logic di chuyển <code class="inline">CharacterBody2D</code>, gọi <code class="inline">move_and_slide()</code>, kiểm tra va chạm, bắn tia <code class="inline">RayCast2D</code> <strong>luôn phải đặt ở đây</strong> để không bao giờ bị xuyên tường!</li>
          </ul>`,
          code: `extends Node2D

@export var speed: float = 150.0
var elapsed_time: float = 0.0

func _process(delta: float) -> void:
\t# Hieu ung hinh anh chay muot theo FPS man hinh
\telapsed_time += delta
\tposition.x += speed * delta`
        },
        {
          heading: "3. Tối ưu CPU bằng set_process(false)",
          bodyHtml: `<p>Nếu bạn có 200 vật phẩm trang trí đang nằm yên chờ người chơi tới gần mới lắc lư, đừng để 200 hàm <code class="inline">_process()</code> chạy không công mỗi frame! Bạn có thể gọi <code class="inline">set_process(false)</code> trong <code class="inline">_ready()</code> và chỉ bật lại <code class="inline">set_process(true)</code> khi Camera/Player tiến vào tầm kích hoạt.</p>`
        }
      ],
      commonBug: {
        title: "Đặt move_and_slide() trong _process() thay vì _physics_process()",
        detail: "_physics_process() chạy ở nhịp cố định 60 tick/giây giúp tính toán va chạm ổn định, không bị xuyên tường khi tụt FPS."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Bộ đếm thời gian elapsed bằng delta",
          stageType: "transform",
          prompt: "Khai báo <code class=\"inline\">var elapsed: float = 0.0</code> và <code class=\"inline\">var ready_flag: bool = false</code>. Trong <code class=\"inline\">_process(delta)</code>, cộng dồn <code class=\"inline\">elapsed += delta</code>; ngay khi <code class=\"inline\">elapsed &gt;= 0.5</code> thì bật <code class=\"inline\">ready_flag = true</code> và dịch nhân vật <code class=\"inline\">position.x += 100.0 * delta</code>.",
          starterCode: `extends Node2D\n\nvar elapsed: float = 0.0\nvar ready_flag: bool = false\n\nfunc _process(delta):\n\tpass`,
          hint: "elapsed += delta\nif elapsed >= 0.5:\n\tready_flag = true\nposition.x += 100.0 * delta",
          solution: `extends Node2D\n\nvar elapsed: float = 0.0\nvar ready_flag: bool = false\n\nfunc _process(delta):\n\telapsed += delta\n\tif elapsed >= 0.5:\n\t\tready_flag = true\n\tposition.x += 100.0 * delta`,
          simConfig: { frames: 40, delta: 0.016 },
          tests: [
            { label: "elapsed tích lũy > 0.6s và bật ready_flag = true", check: (r) => r.env.elapsed > 0.6 && r.env.ready_flag === true },
            { label: "position.x dịch chuyển chuẩn ~64 px", check: (r) => r.state.position.x > 55 && r.state.position.x < 75 }
          ]
        }
      ],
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
          heading: "1. Rẽ nhánh thông minh với if/elif và match",
          bodyHtml: `<p>Ngoài cấu trúc điều kiện quen thuộc <code class="inline">if / elif / else</code> (kết hợp toán tử logic chữ tiếng Anh <code class="inline">and</code>, <code class="inline">or</code>, <code class="inline">not</code> cho dễ đọc), GDScript 4 sở hữu câu lệnh <code class="inline">match</code> gọn gàng hơn hẳn <code class="inline">switch-case</code> ở C/Java và <strong>không cần viết <code class="inline">break</code></strong> giữa các nhánh!</p>`
        },
        {
          heading: "2. Vòng lặp for, range() & từ khóa continue / break",
          bodyHtml: `<p>Trong GDScript, bạn có thể lặp theo số đếm với <code class="inline">for i in 5:</code> (chạy từ 0 đến 4) hoặc <code class="inline">for i in range(1, 10, 2):</code>, hoặc lặp trực tiếp qua từng phần tử của mảng: <code class="inline">for item in bag:</code>.</p>
          <ul>
            <li><code class="inline">continue</code>: Bỏ qua phần code còn lại của lượt hiện tại để nhảy sang phần tử kế tiếp (rất hữu ích để lọc bỏ giá trị rỗng hoặc bằng 0).</li>
            <li><code class="inline">break</code>: Thoát ngay lập tức ra khỏi vòng lặp (thường dùng khi đã tìm thấy vật phẩm mong muốn).</li>
          </ul>`
        },
        {
          heading: "3. Danh sách dữ liệu bằng Array & Từ điển chỉ số bằng Dictionary",
          bodyHtml: `<p><code class="inline">Array</code> lưu danh sách có thứ tự (đánh chỉ số bắt đầu từ <code class="inline">0</code>; chỉ số âm <code class="inline">-1</code> lấy phần tử cuối cùng). Bạn nên dùng Typed Array như <code class="inline">Array[String]</code> để đảm bảo an toàn kiểu.</p>
          <p><code class="inline">Dictionary</code> lưu dữ liệu theo cặp <strong>Khóa : Giá trị</strong> (Key-Value) rất thích hợp làm bảng chỉ số nhân vật hoặc file Save JSON. Hãy luôn ưu tiên <code class="inline">stats.get("mana", 0)</code> thay vì viết thẳng <code class="inline">stats["mana"]</code> nếu không chắc khóa đó đã tồn tại hay chưa.</p>`,
          code: `var bag: Array[String] = ["Kiem go", "Binh mau"]
var stats: Dictionary = {"hp": 100, "atk": 20}

func check_state(state_name: String) -> void:
\tmatch state_name:
\t\t"IDLE":
\t\t\tprint("Dang dung yen")
\t\t"RUN", "DASH":
\t\t\tprint("Dang di chuyen toc do cao")
\t\t_:
\t\t\tprint("Trang thai mac dinh")

func calc_total(nums: Array) -> int:
\tvar sum := 0
\tfor n in nums:
\t\tif n <= 0:
\t\t\tcontinue
\t\tsum += n
\tvar mana: int = stats.get("mana", 0) # An toan khong bao gio crash
\treturn sum + mana`
        }
      ],
      commonBug: {
        title: "Truy cập key chưa tồn tại trong Dictionary gây crash",
        detail: "Thay vì viết stats[\"armor\"], hãy dùng stats.get(\"armor\", 0) để có giá trị mặc định an toàn."
      },
      challenges: [
        {
          title: "Bài tập 1: Tự khởi tạo Array & duyệt bằng vòng lặp for",
          stageType: "inventory_dict",
          prompt: "Hãy <strong>tự viết mới</strong> mảng túi đồ <code class=\"inline\">var bag = [\"Kiem go\", \"Binh mau\"]</code> bên trên <code class=\"inline\">_ready()</code>. Trong <code class=\"inline\">_ready()</code>, dùng <code class=\"inline\">bag.append(\"Khien sat\")</code> để thêm món đồ thứ 3, rồi tự viết vòng lặp <code class=\"inline\">for item in bag:</code> tăng biến <code class=\"inline\">total_items += 1</code> và in từng món ra Output.",
          starterCode: `extends Node\n\nvar total_items: int = 0\n# Tu khai bao mang bag voi it nhat 2 mon do o day\n\nfunc _ready():\n\tpass`,
          hint: "var bag = [\"Kiem go\", \"Binh mau\"]\nTrong _ready():\n\tbag.append(\"Khien sat\")\n\tfor item in bag:\n\t\ttotal_items += 1\n\t\tprint(item)",
          solution: `extends Node\n\nvar total_items: int = 0\nvar bag = ["Kiem go", "Binh mau"]\n\nfunc _ready():\n\tbag.append("Khien sat")\n\tfor item in bag:\n\t\ttotal_items += 1\n\t\tprint(item)`,
          simConfig: {},
          tests: [
            { label: "Tự khai báo Array bag với 3 phần tử sau append()", check: (r) => Array.isArray(r.env.bag) && r.env.bag.length === 3 && r.env.bag[2] === "Khien sat" },
            { label: "Duyệt bằng for và đếm total_items == 3", check: (r, src) => src.includes("for ") && r.env.total_items === 3 },
            { label: "Đã in tên vật phẩm ra Output", check: (r) => r.logs.length >= 3 }
          ]
        },
        {
          title: "Bài tập 2: Tự tạo Dictionary & vòng lặp lọc dữ liệu với continue",
          stageType: "inventory_dict",
          prompt: "Hãy <strong>tự viết</strong> từ điển chỉ số <code class=\"inline\">var stats = {\"hp\": 100, \"atk\": 20}</code> và mảng đòn đánh <code class=\"inline\">var hits = [12, 0, 50, 20, 60]</code>. Trong <code class=\"inline\">_ready()</code>: đọc an toàn <code class=\"inline\">armor = stats.get(\"armor\", 0)</code>; lặp qua <code class=\"inline\">hits</code> (bỏ qua số <code class=\"inline\">0</code> bằng <code class=\"inline\">continue</code>), cộng đòn bình thường vào <code class=\"inline\">total_dmg</code> còn đòn <code class=\"inline\">&gt;= 50</code> cộng gấp đôi (kết quả 252) và lưu vào <code class=\"inline\">stats[\"total_dmg\"] = total_dmg</code>.",
          starterCode: `extends Node\n\nvar armor: int = -1\nvar total_dmg: int = 0\n# Tu khai bao Dictionary stats va mang hits o day\n\nfunc _ready():\n\tpass`,
          hint: "var stats = {\"hp\": 100, \"atk\": 20}\nvar hits = [12, 0, 50, 20, 60]\narmor = stats.get(\"armor\", 0)\nfor h in hits:\n\tif h == 0: continue\n\t...",
          solution: `extends Node\n\nvar armor: int = -1\nvar total_dmg: int = 0\nvar stats = {"hp": 100, "atk": 20}\nvar hits = [12, 0, 50, 20, 60]\n\nfunc _ready():\n\tarmor = stats.get("armor", 0)\n\tfor h in hits:\n\t\tif h == 0:\n\t\t\tcontinue\n\t\tif h >= 50:\n\t\t\ttotal_dmg += h * 2\n\t\telse:\n\t\t\ttotal_dmg += h\n\tstats["total_dmg"] = total_dmg`,
          simConfig: {},
          tests: [
            { label: "Dùng stats.get('armor', 0) lấy mặc định bằng 0", check: (r, src) => src.includes(".get(") && r.env.armor === 0 },
            { label: "Tổng sát thương total_dmg == 252 và lưu vào stats['total_dmg']", check: (r) => r.env.total_dmg === 252 && r.env.stats && r.env.stats.total_dmg === 252 }
          ]
        },
        {
          title: "Bài tập 3: Rẽ nhánh sạch bằng lệnh match",
          stageType: "inventory_dict",
          prompt: "Viết hàm <code class=\"inline\">calc_mult(state_name)</code> dùng câu lệnh <code class=\"inline\">match state_name:</code> để gán biến <code class=\"inline\">speed_mult</code>: nếu <code class=\"inline\">\"IDLE\"</code> đặt <code class=\"inline\">0.0</code>, nếu <code class=\"inline\">\"RUN\"</code> đặt <code class=\"inline\">1.0</code>, nếu <code class=\"inline\">\"ATTACK\"</code> đặt <code class=\"inline\">1.5</code>, mặc định <code class=\"inline\">_</code> đặt <code class=\"inline\">0.5</code>. Gọi <code class=\"inline\">calc_mult(\"ATTACK\")</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Node\n\nvar speed_mult: float = 0.0\n\nfunc _ready():\n\tcalc_mult("ATTACK")\n\nfunc calc_mult(state_name):\n\tpass`,
          hint: "match state_name:\n\t\"IDLE\": speed_mult = 0.0\n\t\"RUN\": speed_mult = 1.0\n\t\"ATTACK\": speed_mult = 1.5\n\t_: speed_mult = 0.5",
          solution: `extends Node\n\nvar speed_mult: float = 0.0\n\nfunc _ready():\n\tcalc_mult("ATTACK")\n\nfunc calc_mult(state_name):\n\tmatch state_name:\n\t\t"IDLE":\n\t\t\tspeed_mult = 0.0\n\t\t"RUN":\n\t\t\tspeed_mult = 1.0\n\t\t"ATTACK":\n\t\t\tspeed_mult = 1.5\n\t\t_:\n\t\t\tspeed_mult = 0.5`,
          simConfig: {},
          tests: [
            { label: "Có sử dụng câu lệnh match", check: (r, src) => src.includes("match ") },
            { label: "Với 'ATTACK', speed_mult bằng 1.5", check: (r) => r.env.speed_mult === 1.5 }
          ]
        }
      ],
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
          heading: "1. Kiến trúc 'Call Down, Signal Up' trong Godot",
          bodyHtml: `<p>Quy tắc vàng giúp dự án game lớn không biến thành đống dây rối: <strong>Node Cha gọi thẳng hàm xuống Node Con (Call Down), còn Node Con phát Signal ngược lên cho ai muốn nghe (Signal Up)</strong>.</p>
          <p>Ví dụ: <code class="inline">Player</code> không cần biết trong màn chơi có <code class="inline">HUD</code> hay <code class="inline">AudioManager</code> hay không. Khi mất máu, <code class="inline">Player</code> chỉ phát tín hiệu <code class="inline">health_changed(new_hp)</code> ra ngoài — nhờ thế bạn có thể bấm <strong>F6</strong> chạy thử riêng Scene <code class="inline">player.tscn</code> mà không hề gặp lỗi thiếu HUD!</p>`
        },
        {
          heading: "2. Quy trình 3 bước đầy đủ cho Custom Signal trong Godot 4",
          bodyHtml: `<ol>
            <li><strong>Bước 1 — Khai báo:</strong> Dùng từ khóa <code class="inline">signal health_changed(new_hp: int)</code> ở đầu script.</li>
            <li><strong>Bước 2 — Kết nối (.connect):</strong> Trong <code class="inline">_ready()</code> của Node quản lý (hoặc của chính Node đó), nối tín hiệu vào hàm xử lý bằng <code class="inline">health_changed.connect(_on_health_changed)</code>. Trong Godot 4, có thể đính kèm thêm tham số cố định bằng <code class="inline">.bind(extra_arg)</code>!</li>
            <li><strong>Bước 3 — Phát tín hiệu (.emit):</strong> Khi sự kiện xảy ra, gọi <code class="inline">health_changed.emit(hp)</code>.</li>
          </ol>`,
          code: `extends Node2D

# Buoc 1: Khai bao Custom Signal kem tham so ro rang
signal health_changed(new_hp: int)

var hp: int = 100
var hud_hp: int = 100

func _ready() -> void:
\t# Buoc 2: Ket noi signal bang code GDScript 4
\thealth_changed.connect(_on_health_changed)
\ttake_damage(25)

func take_damage(amount: int) -> void:
\thp = max(0, hp - amount)
\t# Buoc 3: Phat tin hieu len cho moi Node dang lang nghe
\thealth_changed.emit(hp)

func _on_health_changed(new_hp: int) -> void:
\thud_hp = new_hp`
        },
        {
          heading: "3. Quản lý hàng loạt đối tượng bằng Node Groups",
          bodyHtml: `<p>Ngoài Signal, Godot còn có hệ thống <strong>Groups</strong> (như gắn nhãn phân loại: <code class="inline">"enemies"</code>, <code class="inline">"player_attack"</code>, <code class="inline">"saveable"</code>) trong tab <em>Node -> Groups</em> của Editor hoặc qua code:</p>
          <ul>
            <li><code class="inline">add_to_group("enemies")</code> & <code class="inline">node.is_in_group("enemies")</code> để nhận diện nhanh khi va chạm.</li>
            <li><code class="inline">get_tree().call_group("enemies", "freeze_all")</code> để ra lệnh đồng loạt cho mọi quái vật cùng lúc mà không cần tự giữ mảng tham chiếu.</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Phát signal nhưng quên .connect() hoặc sai số lượng tham số hàm nhận",
        detail: "Nếu signal health_changed(new_hp) phát 1 tham số thì hàm callback _on_health_changed(new_hp) cũng phải nhận đúng 1 tham số (trừ khi dùng .unbind() hoặc .bind())."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Node Group & gọi hàm hàng loạt call_group()",
          stageType: "signal_wire",
          prompt: "Thêm Node hiện tại vào nhóm <code class=\"inline\">\"enemies\"</code> bằng <code class=\"inline\">add_to_group(\"enemies\")</code> trong <code class=\"inline\">_ready()</code>, viết hàm <code class=\"inline\">freeze_all()</code> đặt <code class=\"inline\">var frozen = true</code>, rồi gọi <code class=\"inline\">get_tree().call_group(\"enemies\", \"freeze_all\")</code> và gọi <code class=\"inline\">freeze_all()</code> để xác nhận.",
          starterCode: `extends Node2D\n\nvar frozen: bool = false\n\nfunc _ready():\n\tpass\n\nfunc freeze_all():\n\tpass`,
          hint: "add_to_group(\"enemies\")\nget_tree().call_group(\"enemies\", \"freeze_all\")\nfreeze_all()",
          solution: `extends Node2D\n\nvar frozen: bool = false\n\nfunc _ready():\n\tadd_to_group("enemies")\n\tget_tree().call_group("enemies", "freeze_all")\n\tfreeze_all()\n\nfunc freeze_all():\n\tfrozen = true`,
          simConfig: {},
          tests: [
            { label: "Node đã tham gia group 'enemies'", check: (r) => r.state.groups.has("enemies") },
            { label: "Đã gọi get_tree().call_group() và frozen == true", check: (r) => r.callsLog.some(c => c.includes("call_group")) && r.env.frozen === true }
          ]
        }
      ],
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
          heading: "1. Cấu hình CharacterBody2D chuẩn cho game Top-Down",
          bodyHtml: `<p>Khi tạo nhân vật di chuyển 8 hướng nhìn từ trên xuống (như Zelda, Hades, Vampire Survivors), hãy kiểm tra ngay hai thiết lập trong Godot Editor để nhân vật không bị vướng khựng:</p>
          <ul>
            <li>Trong <strong>Inspector của CharacterBody2D</strong>: đổi thuộc tính <code class="inline">Motion Mode</code> từ <em>Grounded</em> sang <strong>Floating</strong> (giúp mọi mặt va chạm đều cho trượt ngang tự nhiên mà không phân biệt sàn hay tường).</li>
            <li>Trong <code class="inline">CollisionShape2D</code> ở chân nhân vật: ưu tiên dùng <strong>CircleShape2D</strong> hoặc <strong>CapsuleShape2D</strong> thay vì hình vuông. Hình vuông dễ kẹt góc 90 độ khi đi sượt qua mép cột TileMap!</li>
          </ul>`
        },
        {
          heading: "2. Input Map & Sức mạnh của Input.get_vector()",
          bodyHtml: `<p>Trước tiên vào <em>Project -> Project Settings -> Input Map</em>, khai báo 4 hành động <code class="inline">move_left</code>, <code class="inline">move_right</code>, <code class="inline">move_up</code>, <code class="inline">move_down</code> (gắn cả WASD lẫn phím mũi tên/D-pad).</p>
          <p>Nếu người mới cộng X/Y thủ công khi giữ đồng thời Phải + Xuống, vector thu được là <code class="inline">(1, 1)</code> có độ dài bằng <code class="inline">1.414</code> — khiến nhân vật <strong>chạy chéo nhanh hơn 41%</strong> so với đi thẳng! Hàm <code class="inline">Input.get_vector()</code> của Godot 4 tự động tính cả 4 hướng, chuẩn hóa độ dài về tối đa <code class="inline">1.0</code> và xử lý sẵn vùng chết (deadzone) cho cần analog tay cầm.</p>`
        },
        {
          heading: "3. Tăng tốc & Phanh mượt bằng velocity.move_toward()",
          bodyHtml: `<p>Thay vì gán cứng <code class="inline">velocity = dir * speed</code> làm nhân vật giật cục tức thì, hãy để <code class="inline">velocity</code> tiến dần về mục tiêu thông qua hàm <code class="inline">move_toward(dich, buoc_nhay)</code>. Cuối cùng gọi <code class="inline">move_and_slide()</code> rỗng tham số (chuẩn Godot 4) bên trong <code class="inline">_physics_process(delta)</code>.</p>`,
          code: `extends CharacterBody2D

@export var speed: float = 220.0
@export var accel: float = 1200.0
@export var friction: float = 1400.0

func _physics_process(delta: float) -> void:
\tvar dir: Vector2 = Input.get_vector("move_left", "move_right", "move_up", "move_down")
\tif dir != Vector2.ZERO:
\t\tvelocity = velocity.move_toward(dir * speed, accel * delta)
\telse:
\t\tvelocity = velocity.move_toward(Vector2.ZERO, friction * delta)
\tmove_and_slide()`
        }
      ],
      commonBug: {
        title: "Truyền tham số vào move_and_slide(velocity) theo cú pháp Godot 3",
        detail: "Godot 4 đã bỏ tham số trong move_and_slide(). Chỉ cần gán velocity = ... rồi gọi move_and_slide() rỗng."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Ma sát giảm tốc mượt về 0 khi thả phím",
          stageType: "physics_move",
          prompt: "Nhân vật đang lao với vận tốc ban đầu <code class=\"inline\">velocity = Vector2(240, 0)</code> trong <code class=\"inline\">_ready()</code> và người chơi thả hết phím. Trong <code class=\"inline\">_physics_process(delta)</code>, dùng <code class=\"inline\">velocity = velocity.move_toward(Vector2.ZERO, 900.0 * delta)</code> rồi gọi <code class=\"inline\">move_and_slide()</code>.",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(240, 0)\n\nfunc _physics_process(delta):\n\tpass`,
          hint: "velocity = velocity.move_toward(Vector2.ZERO, 900.0 * delta)\nmove_and_slide()",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(240, 0)\n\nfunc _physics_process(delta):\n\tvelocity = velocity.move_toward(Vector2.ZERO, 900.0 * delta)\n\tmove_and_slide()`,
          simConfig: { frames: 25, delta: 0.016 },
          tests: [
            { label: "Vận tốc hãm mượt về đúng (0, 0)", check: (r) => r.state.velocity.length() < 1 },
            { label: "Đã di chuyển một quãng trớn > 20px và gọi move_and_slide()", check: (r) => r.state.position.x > 20 && r.callsLog.includes("move_and_slide()") }
          ]
        }
      ],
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
          heading: "1. Thiết lập Grounded Platformer & Trọng lực kép",
          bodyHtml: `<p>Với game đi cảnh Platformer (Celeste, Mario, Hollow Knight), giữ nguyên <code class="inline">Motion Mode = Grounded</code> trên <code class="inline">CharacterBody2D</code> để Godot nhận diện tự động <code class="inline">is_on_floor()</code>, <code class="inline">is_on_wall()</code> và <code class="inline">is_on_ceiling()</code>.</p>
          <p><strong>Mẹo tạo lực nhảy đầm tay:</strong> Cho trọng lực lúc đang rơi xuống (<code class="inline">velocity.y &gt; 0</code>) mạnh hơn một chút (~1.3 lần) so với lúc đang bay lên, giúp nhân vật không bị cảm giác "lơ lửng như trên mặt trăng".</p>`
        },
        {
          heading: "2. Nhảy biến thiên (Variable Jump Height)",
          bodyHtml: `<p>Nếu người chơi chỉ nhấp nhẹ nút Space, nhân vật nên nhảy thấp; nếu giữ chặt nút Space, nhân vật mới nhảy hết tầm cao. Cách làm cực kỳ đơn giản: ngay tại khung hình người chơi thả nút nhảy khi nhân vật vẫn đang bay lên (<code class="inline">Input.is_action_just_released("jump") and velocity.y &lt; 0</code>), hãy cắt giảm một nửa <code class="inline">velocity.y *= 0.5</code>!</p>`
        },
        {
          heading: "3. Coyote Time & Jump Buffer — Bí quyết điều khiển phản hồi tức thì",
          bodyHtml: `<p>Hai kỹ thuật "lừa cảm giác" mà mọi game Platformer hay đều áp dụng bằng bộ đếm thời gian nhỏ tính bằng giây:</p>
          <ul>
            <li><strong>Coyote Time (~0.12s–0.14s):</strong> Khi vừa chạy trượt ra khỏi mép vực được 0.1 giây, dù <code class="inline">is_on_floor()</code> đã thành <code class="inline">false</code>, bộ đếm <code class="inline">coyote_timer</code> vẫn còn dương nên bấm Nhảy vẫn ăn! Phải nhớ <strong>đặt ngay <code class="inline">coyote_timer = 0.0</code> sau khi nhảy</strong> để tránh nhảy đúp trên không.</li>
            <li><strong>Jump Buffer (~0.12s):</strong> Khi nhân vật sắp chạm đất mà người chơi bấm Space sớm 2-3 khung hình, ta lưu ý định đó vào <code class="inline">jump_buffer_timer</code>; ngay khoảnh khắc chân vừa chạm sàn, nhân vật lập tức bật nhảy lên luôn!</li>
          </ul>`,
          code: `var coyote_timer: float = 0.0
var jump_buffer: float = 0.0

func _physics_process(delta: float) -> void:
\tif is_on_floor():
\t\tcoyote_timer = 0.14
\telse:
\t\tcoyote_timer -= delta
\t\tvelocity.y += gravity * delta

\tif Input.is_action_just_pressed("jump"):
\t\tjump_buffer = 0.12
\telse:
\t\tjump_buffer -= delta

\tif jump_buffer > 0.0 and coyote_timer > 0.0:
\t\tvelocity.y = JUMP_VELOCITY
\t\tcoyote_timer = 0.0
\t\tjump_buffer = 0.0

\tmove_and_slide()`
        }
      ],
      commonBug: {
        title: "Quên reset coyote_timer = 0 ngay sau khi nhảy",
        detail: "Nếu không đặt lại coyote_timer = 0 sau khi nhảy, người chơi có thể bấm Space liên tiếp 2 lần giữa không trung trong 0.14 giây (nhảy đúp ngoài ý muốn)."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Cắt lực nhảy biến thiên (Variable Jump Release)",
          stageType: "physics_move",
          prompt: "Nhân vật đang bay lên với <code class=\"inline\">velocity.y = -400.0</code> và người chơi vừa <strong>nhả phím nhảy</strong> (<code class=\"inline\">is_action_just_released(\"jump\")</code>). Trong <code class=\"inline\">_physics_process(delta)</code>, nếu nhả phím nhảy khi <code class=\"inline\">velocity.y &lt; 0</code> thì cắt đôi lực nhảy (<code class=\"inline\">velocity.y *= 0.5</code>) rồi gọi <code class=\"inline\">move_and_slide()</code>.",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(0, -400.0)\n\nfunc _physics_process(delta):\n\tpass`,
          hint: "if Input.is_action_just_released(\"jump\") and velocity.y < 0:\n\tvelocity.y *= 0.5\nmove_and_slide()",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(0, -400.0)\n\nfunc _physics_process(delta):\n\tif Input.is_action_just_released("jump") and velocity.y < 0:\n\t\tvelocity.y *= 0.5\n\tmove_and_slide()`,
          simConfig: { frames: 1, delta: 0.016, onFloor: false, inputJustReleased: ["jump"] },
          tests: [
            { label: "Cắt velocity.y từ -400 xuống -200 khi nhả phím", check: (r) => Math.abs(r.state.velocity.y - (-200)) < 2 },
            { label: "Dùng is_action_just_released và move_and_slide()", check: (r, src) => src.includes("is_action_just_released") && r.callsLog.includes("move_and_slide()") }
          ]
        }
      ],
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
          heading: "1. Bảng phân vai 4 loại PhysicsBody2D trong Godot 4",
          bodyHtml: `<p>Chọn đúng loại Body ngay từ đầu giúp bạn tiết kiệm hàng giờ sửa lỗi va chạm kỳ quặc:</p>
          <ul>
            <li><code class="inline">StaticBody2D</code>: Tường gạch, mặt đất bất động. Có thể đặt <code class="inline">constant_linear_velocity</code> để biến mặt sàn thành băng chuyền kéo vật khác trôi theo!</li>
            <li><code class="inline">AnimatableBody2D</code>: Sàn bay di chuyển, thang máy, cửa trượt. Nhờ bật <code class="inline">sync_to_physics = true</code>, nó tự tính vận tốc bề mặt để kéo Player đứng trên nó đi cùng mà không bị trượt chân.</li>
            <li><code class="inline">RigidBody2D</code>: Thùng gỗ, quả bóng, tảng đá lăn tự do dưới tác động của trọng lực, khối lượng (<code class="inline">mass</code>) và ma sát thực tế.</li>
            <li><code class="inline">CharacterBody2D</code>: Nhân vật hoặc AI tự chủ, di chuyển mượt qua hệ thống <code class="inline">velocity</code> + <code class="inline">move_and_slide()</code> do code bạn hoàn toàn kiểm soát.</li>
          </ul>`
        },
        {
          heading: "2. Cách tương tác đúng với RigidBody2D (Không ép position!)",
          bodyHtml: `<p>Vì <code class="inline">RigidBody2D</code> thuộc quyền quản lý toàn phần của Physics Server, bạn tuyệt đối không sửa trực tiếp <code class="inline">position</code> mỗi frame. Muốn đẩy hoặc ném thùng gỗ, hãy truyền lực qua <code class="inline">apply_central_impulse(Vector2)</code> (cú hích tức thời một lần) hoặc <code class="inline">apply_force(Vector2)</code> (lực đẩy liên tục như gió thổi).</p>`,
          code: `# 1. StaticBody2D: Lam bang chuyen keo Player sang phai
$Conveyor.constant_linear_velocity = Vector2(90, 0)

# 2. AnimatableBody2D: Thang may dong bo vat ly chinh xac
$MovingLift.sync_to_physics = true
$MovingLift.position.x += 60 * delta

# 3. RigidBody2D: Day bang xung luc, chinh do nay qua PhysicsMaterial
$WoodCrate.apply_central_impulse(Vector2(200, -300))

# 4. CharacterBody2D: Chuyen dong qua velocity va move_and_slide()
velocity = Vector2(120, 0)
move_and_slide()`
        },
        {
          heading: "3. Kết nối vật thể bằng Joint2D (Bản lề, Lò xo)",
          bodyHtml: `<p>Để ghép nhiều vật thể vật lý thành cầu treo đung đưa, con lắc hoặc xe có nhún giảm xóc, hãy đặt Node <code class="inline">PinJoint2D</code> hoặc <code class="inline">DampedSpringJoint2D</code> vào cảnh rồi chọn đường dẫn tới 2 vật thể cần nối ở mục <code class="inline">Node A</code> và <code class="inline">Node B</code> trong Inspector.</p>`
        }
      ],
      commonBug: {
        title: "Sửa trực tiếp position của RigidBody2D mỗi frame",
        detail: "RigidBody2D do Physics Server tính toán; ép position trực tiếp sẽ phá hỏng va chạm. Hãy tác động lực bằng apply_central_impulse() hoặc dùng AnimatableBody2D nếu muốn tự điều khiển quỹ đạo."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Ném nhiều thùng RigidBody2D theo quỹ đạo",
          stageType: "four_bodies",
          prompt: "Viết hàm <code class=\"inline\">launch_crates()</code> (gọi trong <code class=\"inline\">_ready()</code>): bắn <code class=\"inline\">$WoodCrate</code> bằng <code class=\"inline\">apply_central_impulse(Vector2(220, -320))</code> và bắn thêm <code class=\"inline\">$IronCrate</code> bằng <code class=\"inline\">apply_central_impulse(Vector2(-100, -180))</code>, đồng thời đặt biến <code class=\"inline\">launched = 2</code>.",
          starterCode: `extends Node2D\n\nvar launched: int = 0\n\nfunc _ready():\n\tlaunch_crates()\n\nfunc launch_crates():\n\tpass`,
          hint: "$WoodCrate.apply_central_impulse(Vector2(220, -320))\n$IronCrate.apply_central_impulse(Vector2(-100, -180))\nlaunched = 2",
          solution: `extends Node2D\n\nvar launched: int = 0\n\nfunc _ready():\n\tlaunch_crates()\n\nfunc launch_crates():\n\t$WoodCrate.apply_central_impulse(Vector2(220, -320))\n\t$IronCrate.apply_central_impulse(Vector2(-100, -180))\n\tlaunched = 2`,
          simConfig: {},
          tests: [
            { label: "$WoodCrate nhận xung lực đẩy", check: (r) => r.mockNodes.get("$WoodCrate")?._impulses?.length > 0 },
            { label: "$IronCrate nhận xung lực đẩy và launched == 2", check: (r) => r.mockNodes.get("$IronCrate")?._impulses?.length > 0 && r.env.launched === 2 }
          ]
        }
      ],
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
          heading: "1. Hiểu đúng 100% hai khái niệm Layer và Mask",
          bodyHtml: `<p>Gần như mọi người mới học Godot đều từng nhầm lẫn hai ô này. Hãy ghi nhớ câu thần chú ngắn gọn:</p>
          <ul>
            <li><strong>Collision Layer ("Tôi là ai / Tôi đứng ở tầng nào?"):</strong> Xác định danh tính vật lý của chính Node hiện tại để Node khác nhìn thấy.</li>
            <li><strong>Collision Mask ("Tôi muốn quét / va chạm vào ai?"):</strong> Danh sách các Layer mà Node này sẽ tương tác cùng.</li>
          </ul>
          <p><strong>Ví dụ thực tế:</strong> Đạn của Player có <code class="inline">Layer = PlayerBullet</code> và <code class="inline">Mask = Enemy, Wall</code> (<em>tắt Player</em>). Lúc này Player cũng không cần tích Mask PlayerBullet, nên viên đạn bay xuyên qua người bắn an toàn và chỉ nổ khi chạm Quái hoặc Tường!</p>`
        },
        {
          heading: "2. Quy trình chuẩn cấu hình trong Godot Editor (95% trường hợp)",
          bodyHtml: `<ol>
            <li>Mở <strong>Project -> Project Settings -> Layer Names -> 2D Physics</strong>, đặt tên rõ ràng cho từng ô số: Layer 1 = <code class="inline">World</code>, Layer 2 = <code class="inline">Player</code>, Layer 3 = <code class="inline">Enemy</code>, Layer 4 = <code class="inline">PlayerAttack</code>, Layer 5 = <code class="inline">Pickup</code>.</li>
            <li>Chọn từng Scene -> mở nhóm <strong>Collision</strong> trong Inspector -> bấm bật/tắt đúng các ô vuông có sẵn tên chú thích (rê chuột lên từng ô vuông sẽ hiện tên Layer bạn vừa đặt!).</li>
          </ol>`
        },
        {
          heading: "3. Khi nào mới cần thay đổi Layer / Mask bằng GDScript?",
          bodyHtml: `<p>Chỉ chỉnh bằng code khi nhân vật thay đổi trạng thái nhất thời giữa lúc chơi — ví dụ kỹ năng <strong>Lướt (Dash)</strong> cho phép đi xuyên qua quái vật trong 0.2 giây, hoặc hiệu ứng nhảy xuống xuyên sàn một chiều:</p>`,
          code: `# Tat tam thoi Mask 3 (Enemy) khi thuc hien cu luot xuyen quai
func dash_through_enemies() -> void:
\tset_collision_mask_value(3, false)
\tawait get_tree().create_timer(0.2).timeout
\tset_collision_mask_value(3, true)`
        }
      ],
      commonBug: {
        title: "Quên thêm CollisionShape2D hoặc quên tắt Layer của Player trong Mask của đạn Player",
        detail: "Nếu Mask của viên đạn vẫn tích ô Layer 1 (Player), viên đạn vừa sinh ra sẽ chạm ngay vào người bắn và tự hủy."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Bật/tắt Layer va chạm cho Chế độ Bóng Ma (Ghost)",
          stageType: "layers_mask",
          prompt: "Viết hàm <code class=\"inline\">set_ghost_mode(enabled)</code> cho <code class=\"inline\">$GhostBody</code>: tắt Mask 2 (Enemy) và Mask 3 (Trap) bằng <code class=\"inline\">set_collision_mask_value()</code> khi bật Ghost, còn bật lại Mask 1 (Wall). Gọi <code class=\"inline\">set_ghost_mode(true)</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tset_ghost_mode(true)\n\nfunc set_ghost_mode(enabled):\n\tpass`,
          hint: "$GhostBody.set_collision_mask_value(1, true)\n$GhostBody.set_collision_mask_value(2, not enabled)\n$GhostBody.set_collision_mask_value(3, not enabled)",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tset_ghost_mode(true)\n\nfunc set_ghost_mode(enabled):\n\t$GhostBody.set_collision_mask_value(1, true)\n\t$GhostBody.set_collision_mask_value(2, not enabled)\n\t$GhostBody.set_collision_mask_value(3, not enabled)`,
          simConfig: {},
          tests: [
            { label: "Đã gọi set_collision_mask_value tắt Layer 2 và 3", check: (r) => r.callsLog.some(c => c.includes("GhostBody.set_collision_mask_value(2, false)")) && r.callsLog.some(c => c.includes("GhostBody.set_collision_mask_value(3, false)")) },
            { label: "Bitmask cuối cùng chỉ bật Layer 1 (_maskBits == 1)", check: (r) => r.mockNodes.get("$GhostBody")?._maskBits === 1 }
          ]
        }
      ],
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
          heading: "1. Area2D làm gì khác với PhysicsBody2D?",
          bodyHtml: `<p>Nếu <code class="inline">StaticBody2D</code> giống bức tường gạch chặn đứng bước chân, thì <code class="inline">Area2D</code> giống như <strong>tia cảm biến cửa tự động</strong>: vật thể đi xuyên qua thoải mái, nhưng ngay khoảnh khắc chạm vào hay rời ra, <code class="inline">Area2D</code> lập tức bắn ra tín hiệu (<code class="inline">signal</code>).</p>
          <ul>
            <li><code class="inline">body_entered(body)</code> / <code class="inline">body_exited(body)</code>: kích hoạt khi chạm vào PhysicsBody2D (Player, Enemy, TileMapLayer). Rất hợp cho vùng nhặt đồng xu, bẫy gai, cổng dịch chuyển.</li>
            <li><code class="inline">area_entered(area)</code> / <code class="inline">area_exited(area)</code>: kích hoạt khi hai <code class="inline">Area2D</code> giao nhau — nền tảng của hệ thống Hitbox / Hurtbox!</li>
          </ul>`
        },
        {
          heading: "2. Thiết kế kiến trúc Hitbox & Hurtbox tách biệt",
          bodyHtml: `<p>Trong game hành động chuẩn, đừng gán sát thương lên thân thể <code class="inline">CharacterBody2D</code> chính (vì bạn muốn quái vẫn trượt vật lý trên sàn dù đang miễn nhiễm sát thương!). Thay vào đó, hãy tạo 2 <code class="inline">Area2D</code> chuyên biệt:</p>
          <ul>
            <li><strong>Hitbox (Area2D trên lưỡi kiếm / đạn):</strong> Chứa thông số sát thương <code class="inline">damage</code>, bình thường bật <code class="inline">disabled = true</code> và chỉ mở khóa đúng những frame vung kiếm.</li>
            <li><strong>Hurtbox (Area2D trên cơ thể nhân vật/quái):</strong> Luôn lắng nghe signal <code class="inline">area_entered</code>; khi chạm Hitbox hợp lệ (hoặc dùng Collision Layer tách phe Ta/Địch), trừ máu rồi bật nhấp nháy bất tử tạm thời.</li>
          </ul>`,
          code: `extends Area2D # Script dat tren Hurtbox cua Enemy

signal damaged(amount: int)

func _ready() -> void:
\tarea_entered.connect(_on_area_entered)

func _on_area_entered(hitbox: Area2D) -> void:
\tif hitbox.is_in_group("player_attack"):
\t\tdamaged.emit(25)
\t\t# Tat vung nhan don an toan sau khi tinh toan vat ly
\t\t$HurtShape.set_deferred("disabled", true)`
        },
        {
          heading: "3. Quy tắc vàng: Không khóa va chạm trực tiếp khi Callback đang chạy",
          bodyHtml: `<p>Trong lúc hàm <code class="inline">_on_area_entered</code> hoặc <code class="inline">_on_body_entered</code> đang thực thi, bộ xử lý vật lý Physics Server đang khóa cây hình học. Nếu viết thẳng <code class="inline">$Shape.disabled = true</code>, Godot sẽ báo lỗi đỏ ở Debugger! Luôn viết <code class="inline">$Shape.set_deferred("disabled", true)</code> để Godot xếp hàng đổi trạng thái an toàn vào cuối frame.</p>`
        }
      ],
      commonBug: {
        title: "Tắt $HitShape.disabled = true trực tiếp trong lúc callback va chạm đang chạy",
        detail: "Luôn dùng $HitShape.set_deferred(\"disabled\", true) hoặc queue_free() để Physics Server hoàn tất frame tính toán trước khi sửa trạng thái."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Đồng xu Area2D lắng nghe body_entered(body)",
          stageType: "hitbox_hurtbox",
          prompt: "Viết hàm <code class=\"inline\">_on_body_entered(body)</code> cho đồng xu <code class=\"inline\">Area2D</code>: nếu <code class=\"inline\">body.is_in_group(\"player\")</code> thì tăng <code class=\"inline\">coins += 10</code>, phát tín hiệu <code class=\"inline\">collected.emit(coins)</code> và gọi <code class=\"inline\">queue_free()</code>. Trong <code class=\"inline\">_ready()</code>, cho <code class=\"inline\">self</code> vào nhóm <code class=\"inline\">\"player\"</code> và gọi thử <code class=\"inline\">_on_body_entered(self)</code>.",
          starterCode: `extends Area2D\n\nsignal collected(amount)\nvar coins: int = 0\n\nfunc _ready():\n\tpass\n\nfunc _on_body_entered(body):\n\tpass`,
          hint: "add_to_group(\"player\")\n_on_body_entered(self)\nTrong _on_body_entered: if body.is_in_group(\"player\"): ...",
          solution: `extends Area2D\n\nsignal collected(amount)\nvar coins: int = 0\n\nfunc _ready():\n\tadd_to_group("player")\n\t_on_body_entered(self)\n\nfunc _on_body_entered(body):\n\tif body.is_in_group("player"):\n\t\tcoins += 10\n\t\tcollected.emit(coins)\n\t\tqueue_free()`,
          simConfig: {},
          tests: [
            { label: "coins tăng đúng bằng 10 và đã phát signal collected(10)", check: (r) => r.env.coins === 10 && r.emittedSignals.some(s => s.name === "collected" && s.args[0] === 10) },
            { label: "Đồng xu tự hủy sau khi nhặt (queue_free)", check: (r) => r.state.freed === true }
          ]
        }
      ],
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
          heading: "1. RayCast2D — Cảm biến tia laser siêu nhẹ tức thì",
          bodyHtml: `<p><code class="inline">RayCast2D</code> bắn ra một tia thẳng vô hình từ gốc Node tới điểm <code class="inline">target_position</code> (mặc định hướng xuống <code class="inline">(0, 50)</code>) để kiểm tra vật cản trên đường đi chỉ trong một phép toán nhẹ tênh.</p>
          <p>Ba hàm quan trọng nhất bạn cần thuộc lòng:</p>
          <ul>
            <li><code class="inline">is_colliding()</code>: Trả về <code class="inline">true</code> nếu tia đang đâm trúng ít nhất 1 vật thuộc <code class="inline">collision_mask</code>.</li>
            <li><code class="inline">get_collider()</code>: Lấy tham chiếu chính Node vừa bị tia đâm trúng (rất tiện để kiểm tra <code class="inline">if collider.is_in_group("player"):</code> cho tầm nhìn AI!).</li>
            <li><code class="inline">get_collision_point()</code> & <code class="inline">get_collision_normal()</code>: Lấy tọa độ điểm va chạm chính xác để vẽ tia laser dừng đúng vào tường và bắn tia lửa dội ngược!</li>
          </ul>`
        },
        {
          heading: "2. Ứng dụng: Quái đi tuần tự quay đầu khi hết nền đất",
          bodyHtml: `<p>Đặt một Node <code class="inline">LedgeRay</code> (<code class="inline">RayCast2D</code>) làm con của <code class="inline">Guard</code>, dịch ra trước mũi chân nhân vật (ví dụ <code class="inline">position = Vector2(20, 0)</code>) và chĩa xuống dưới <code class="inline">target_position = Vector2(0, 32)</code>. Khi quái đang đứng trên sàn mà tia không còn đụng đất nữa (<code class="inline">not $LedgeRay.is_colliding()</code>), lập tức đảo hướng đi và lật luôn vị trí X của tia sang phía bên kia!</p>`,
          code: `func check_ledge() -> void:
\tif is_on_floor() and not $LedgeRay.is_colliding():
\t\tfacing_dir *= -1
\t\t$LedgeRay.position.x *= -1

func can_see_player(player_pos: Vector2) -> bool:
\t$VisionRay.target_position = to_local(player_pos)
\t$VisionRay.force_raycast_update() # Cap nhat ngay lap tuc trong cung 1 frame!
\tif $VisionRay.is_colliding():
\t\treturn $VisionRay.get_collider().is_in_group("player")
\treturn false`
        },
        {
          heading: "3. ShapeCast2D & Lệnh force_raycast_update()",
          bodyHtml: `<p>Tia <code class="inline">RayCast2D</code> chỉ mảnh 1 điểm ảnh, đôi khi dễ lọt qua khe hẹp hoặc không phát hiện đủ bề rộng thân người. Khi cần dò cả một <strong>khối hình tròn hoặc hình chữ nhật</strong> (ví dụ kiểm tra phía trên đầu có trần thấp trước khi đứng dậy từ tư thế cúi), hãy dùng <strong><code class="inline">ShapeCast2D</code></strong>!</p>
          <p><strong>Lưu ý quan trọng:</strong> Theo mặc định, tia chỉ tự cập nhật dữ liệu mỗi nhịp <code class="inline">_physics_process</code>. Nếu bạn vừa thay đổi <code class="inline">target_position</code> trong code và muốn hỏi kết quả ngay ở dòng tiếp theo, bắt buộc phải gọi <code class="inline">force_raycast_update()</code>.</p>`
        }
      ],
      commonBug: {
        title: "Quên force_raycast_update() ngay sau khi đổi hướng target_position trong code",
        detail: "Nếu vừa quay target_position về phía Player rồi kiểm tra is_colliding() ngay trong cùng dòng code, tia vẫn đang giữ kết quả của frame cũ nếu thiếu force_raycast_update()."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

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
        {
          title: "Bài tập 2: Súng Laser bắn tức thời dùng force_raycast_update()",
          stageType: "raycast",
          prompt: "Xoay hướng tia <code class=\"inline\">$LaserRay.target_position = Vector2(250, 0)</code> và gọi <code class=\"inline\">$LaserRay.force_raycast_update()</code> ngay trong cùng hàm. Nếu <code class=\"inline\">$LaserRay.is_colliding()</code> đúng thì gán <code class=\"inline\">hit_wall = true</code> và in ra điểm va chạm <code class=\"inline\">$LaserRay.get_collision_point()</code>.",
          starterCode: `extends Node2D\n\nvar hit_wall: bool = false\n\nfunc _ready():\n\tfire_laser()\n\nfunc fire_laser():\n\tpass`,
          hint: "$LaserRay.target_position = Vector2(250, 0)\n$LaserRay.force_raycast_update()\nif $LaserRay.is_colliding():\n\thit_wall = true\n\tprint($LaserRay.get_collision_point())",
          solution: `extends Node2D\n\nvar hit_wall: bool = false\n\nfunc _ready():\n\tfire_laser()\n\nfunc fire_laser():\n\t$LaserRay.target_position = Vector2(250, 0)\n\t$LaserRay.force_raycast_update()\n\tif $LaserRay.is_colliding():\n\t\thit_wall = true\n\t\tprint($LaserRay.get_collision_point())`,
          simConfig: { rayColliding: true },
          tests: [
            { label: "Đã gọi force_raycast_update()", check: (r, src) => src.includes("force_raycast_update") },
            { label: "Phát hiện tường (hit_wall == true) và in tọa độ va chạm", check: (r) => r.env.hit_wall === true && r.logs.length > 0 }
          ]
        }
      ],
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
