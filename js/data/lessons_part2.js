/* =========================================================
   Lessons B13 - B24 (Courses: Animation/Feel, World/Audio, UI, FSM/Resource)
   ========================================================= */
(function (global) {
  "use strict";

  const LESSONS_PART2 = [
    // ================= COURSE 3: ANIMATION & FEEL =================
    {
      id: "B13", num: 13, courseId: "c-anim-feel",
      partTitle: "Khóa con: Hoạt Ảnh & Tween Nâng Cao",
      title: "Sprite2D, AnimatedSprite2D & AnimationPlayer Timeline",
      subtitle: "Phát hoạt ảnh nhân vật, lật hướng và đồng bộ timeline bật tắt Hitbox.",
      whatYouLearn: "Chia lưới Spritesheet trên Sprite2D (Hframes/Vframes), hoạt ảnh nhanh bằng AnimatedSprite2D và điều khiển nhiều Node cùng lúc trên timeline AnimationPlayer.",
      whyItMatters: "Giúp thanh kiếm chỉ gây sát thương đúng tại những khung hình vung xuống chứ không dính sát thương suốt cả động tác.",
      simulatorId: "animation_timeline",
      sceneTree: [
        { indent: 0, name: "Knight", type: "CharacterBody2D", note: "Đổi hoạt ảnh theo hướng di chuyển" },
        { indent: 1, name: "AnimatedSprite2D", type: "AnimatedSprite2D", note: "Chứa SpriteFrames: idle, run, attack" },
        { indent: 1, name: "AnimationPlayer", type: "AnimationPlayer", note: "Timeline bật/tắt Hitbox.disabled đúng frame" }
      ],
      sections: [
        {
          heading: "1. Phân biệt Sprite2D, AnimatedSprite2D và AnimationPlayer",
          bodyHtml: `<p>Godot cung cấp ba công cụ hoạt ảnh 2D phục vụ từ nhu cầu đơn giản đến phức tạp:</p>
          <ul>
            <li><code class="inline">Sprite2D</code> (chỉnh <code class="inline">Hframes</code> / <code class="inline">Vframes</code>): Tốt cho đồ vật tĩnh hoặc Spritesheet được điều khiển trực tiếp bởi <code class="inline">AnimationPlayer</code>.</li>
            <li><code class="inline">AnimatedSprite2D</code>: Tạo nhanh chuỗi khung hình <code class="inline">idle</code>, <code class="inline">run</code>, <code class="inline">jump</code> thông qua cửa sổ <em>SpriteFrames</em> ở đáy Editor, gọi <code class="inline">play("run")</code> là chạy ngay.</li>
            <li><code class="inline">AnimationPlayer</code>: Siêu mạnh vì có <strong>nhiều Track chạy song song theo thời gian</strong> — vừa đổi hình, vừa di chuyển vị trí kiếm, vừa bật <code class="inline">Hitbox.disabled = false</code> đúng 0.1 giây vung xuống, vừa gọi hàm phát tiếng!</li>
          </ul>`
        },
        {
          heading: "2. Đồng bộ Timeline & Call Method Track trong Editor",
          bodyHtml: `<ol>
            <li>Chọn <code class="inline">AnimationPlayer</code> -> mở tab <strong>Animation</strong> dưới đáy Editor -> tạo animation mới tên <code class="inline">slash</code>.</li>
            <li>Bấm dấu <strong>+ Add Track -> Property Track</strong> để khóa (bấm biểu tượng chìa khóa) thuộc tính <code class="inline">frame</code> hoặc <code class="inline">disabled</code> của <code class="inline">HitboxShape</code> tại từng mốc giây chính xác (0.0s, 0.4s, 0.7s).</li>
            <li>Muốn gọi hàm như <code class="inline">spawn_dust()</code> đúng lúc chân chạm đất, chọn <strong>+ Add Track -> Call Method Track</strong> trỏ tới Node chứa script!</li>
          </ol>`
        },
        {
          heading: "3. Lật hướng & Chống xung đột Animation bằng code",
          bodyHtml: `<p>Luôn ưu tiên thuộc tính <code class="inline">sprite.flip_h = (dir_x &lt; 0)</code> thay vì gán âm <code class="inline">scale.x = -1</code> lên thân <code class="inline">CharacterBody2D</code> (tránh lỗi đảo chiều tính toán vật lý trong Godot). Đồng thời giữ một biến cờ trạng thái (như <code class="inline">is_attacking</code>) để logic chạy/đứng yên không ngắt ngang đòn đánh đang phát!</p>`,
          code: `@onready var sprite: AnimatedSprite2D = $AnimatedSprite2D
@onready var anim_player: AnimationPlayer = $AnimationPlayer

func update_move_anim(dir_x: float, is_attacking: bool) -> void:
\tif is_attacking:
\t\tanim_player.play("slash")
\t\treturn # Dung lai, khong cho run/idle ghi de len don danh!
\tif abs(dir_x) > 0.1:
\t\tsprite.flip_h = dir_x < 0
\t\tsprite.play("run")
\telse:
\t\tsprite.play("idle")`
        }
      ],
      commonBug: {
        title: "Đặt AnimationPlayer đè lên animation đang phát bằng play() sai trạng thái",
        detail: "Khi nhân vật đang chém (attack), cần một biến cờ is_attacking hoặc State Machine để hàm update_move_anim() không ghi đè animation 'idle'/'run' cắt ngang đòn chém!"
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hàm <code class=\"inline\">update_character_anim(vx, is_attacking)</code> điều khiển <code class=\"inline\">$AnimatedSprite2D</code> và <code class=\"inline\">$AnimationPlayer</code>: nếu đang tấn công (<code class=\"inline\">is_attacking == true</code>) thì phát <code class=\"inline\">\"slash\"</code> trên <code class=\"inline\">$AnimationPlayer</code> và dừng xử lý (return); ngược lại nếu <code class=\"inline\">vx != 0</code> thì bật lật hình <code class=\"inline\">flip_h</code> khi đi trái (<code class=\"inline\">vx < 0</code>) và phát <code class=\"inline\">\"run\"</code> trên <code class=\"inline\">$AnimatedSprite2D</code>; nếu đứng yên thì phát <code class=\"inline\">\"idle\"</code>. Trong <code class=\"inline\">_ready()</code> hãy thử gọi với <code class=\"inline\">vx = -120</code> và <code class=\"inline\">is_attacking = false</code>.",
        starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tupdate_character_anim(-120, false)\n\nfunc update_character_anim(vx, is_attacking):\n\tpass`,
        hint: "Kiểm tra if is_attacking: $AnimationPlayer.play(\"slash\"); return. Sau đó kiểm tra if vx != 0 để đặt $AnimatedSprite2D.flip_h = vx < 0 rồi play(\"run\"), else play(\"idle\").",
        solution: `extends CharacterBody2D\n\nfunc _ready():\n\tupdate_character_anim(-120, false)\n\nfunc update_character_anim(vx, is_attacking):\n\tif is_attacking:\n\t\t$AnimationPlayer.play("slash")\n\t\treturn\n\tif vx != 0:\n\t\t$AnimatedSprite2D.flip_h = vx < 0\n\t\t$AnimatedSprite2D.play("run")\n\telse:\n\t\t$AnimatedSprite2D.play("idle")`,
        simConfig: {},
        tests: [
          { label: "$AnimatedSprite2D.flip_h bật true khi vx = -120", check: (r) => r.mockNodes.has("$AnimatedSprite2D") && r.mockNodes.get("$AnimatedSprite2D").flip_h === true },
          { label: "$AnimatedSprite2D đang chạy hoạt ảnh 'run'", check: (r) => r.mockNodes.get("$AnimatedSprite2D").current_anim === "run" },
          { label: "Hàm xử lý nhánh is_attacking với $AnimationPlayer.play('slash')", check: (r, src) => src.includes("$AnimationPlayer.play") && src.includes("slash") }
        ]
      },
        {
          title: "Bài tập 2: Bật/tắt Hitbox đồng bộ đòn chém",
          stageType: "anim_tween",
          prompt: "Khi nhân vật tung đòn chém (<code class=\"inline\">is_attacking = true</code>), phát <code class=\"inline\">$AnimationPlayer.play(\"slash\")</code>, mở khóa <code class=\"inline\">$SwordHitbox.set_deferred(\"disabled\", false)</code> và bật <code class=\"inline\">$AnimatedSprite2D.flip_h = false</code>. Gọi <code class=\"inline\">start_slash()</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tstart_slash()\n\nfunc start_slash():\n\tpass`,
          hint: "$AnimatedSprite2D.flip_h = false\n$AnimationPlayer.play(\"slash\")\n$SwordHitbox.set_deferred(\"disabled\", false)",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tstart_slash()\n\nfunc start_slash():\n\t$AnimatedSprite2D.flip_h = false\n\t$AnimationPlayer.play("slash")\n\t$SwordHitbox.set_deferred("disabled", false)`,
          simConfig: {},
          tests: [
            { label: "$AnimationPlayer phát hoạt ảnh 'slash'", check: (r) => r.mockNodes.get("$AnimationPlayer")?.current_anim === "slash" },
            { label: "Đã mở khóa $SwordHitbox bằng set_deferred('disabled', false)", check: (r) => r.callsLog.some(c => c.includes("SwordHitbox.set_deferred(\"disabled\")")) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Trong AnimationPlayer, làm thế nào để gọi hàm spawn_dust() ngay tại thời điểm chân nhân vật chạm đất ở giây 0.45?",
          options: ["Thêm một Call Method Track trên timeline tại mốc 0.45s", "Dùng Timer đoán mò thời gian", "Viết vào _ready()"],
          correctIndex: 0,
          explanation: "Call Method Track cho phép gọi bất kỳ hàm nào của Node đúng mili-giây trên dòng thời gian."
        },
        {
          question: "Lý do nên dùng Sprite2D.flip_h = true thay vì scale.x = -1 trên CharacterBody2D là gì?",
          options: ["scale âm trên PhysicsBody có thể làm đảo ngược tính toán vật lý trong Godot", "flip_h làm ảnh sắc nét hơn 2 lần", "scale.x không thể đặt số âm"],
          correctIndex: 0,
          explanation: "Godot khuyến cáo chỉ lật hình ảnh hiển thị (Sprite2D/AnimatedSprite2D) bằng flip_h, hoặc đặt toàn bộ hình ảnh/Hitbox vào một Node2D con 'Visuals' để lật."
        },
        {
          question: "Signal nào của AnimatedSprite2D giúp bạn biết một đòn chém không lặp lại (loop = false) vừa chạy hết?",
          options: ["animation_finished", "frame_changed", "visibility_changed"],
          correctIndex: 0,
          explanation: "animation_finished phát ra ngay khi animation không-lặp chạy đến frame cuối."
        }
      ]
    },

    {
      id: "B14", num: 14, courseId: "c-anim-feel",
      partTitle: "Khóa con: Hoạt Ảnh & Tween Nâng Cao",
      title: "Tween Nâng Cao (Parallel, Callback, Kill) & AnimationTree",
      subtitle: "Làm chủ toàn bộ API Tween trong Godot 4 và đồ thị chuyển trạng thái AnimationTree.",
      whatYouLearn: "Không chỉ tween_property() — học cách chạy song song với set_parallel(), chèn tween_interval(), gọi hàm kết thúc với tween_callback(), hủy Tween cũ bằng kill() và điều phối AnimationTree.",
      whyItMatters: "Giúp tạo hiệu ứng trúng đòn nhấp nháy + nảy to + biến mất tuần tự mượt mà mà không bao giờ bị xung đột Tween.",
      simulatorId: "animation_timeline",
      sceneTree: [
        { indent: 0, name: "Boss", type: "Sprite2D", note: "Quản lý biến active_tween để kill() khi cần" },
        { indent: 1, name: "AnimationTree", type: "AnimationTree", note: "Tree Root: AnimationNodeStateMachine" }
      ],
      sections: [
        {
          heading: "1. Tạo Tween bằng code & API đầy đủ trong Godot 4",
          bodyHtml: `<p>Nếu <code class="inline">AnimationPlayer</code> dùng cho hoạt ảnh định sẵn, thì <strong><code class="inline">Tween</code></strong> sinh ra để tạo hiệu ứng động tức thời (câu chữ bay lên, nút bấm nảy to, lóe đỏ trúng đòn, mở rương) ngay trong GDScript mà không cần tạo Node trung gian.</p>
          <p>Mặc định các dòng <code class="inline">tween_property()</code> xếp hàng <strong>chạy tuần tự</strong> từng bước một. Nhưng bạn hoàn toàn làm chủ được nhịp điệu bằng 4 lệnh sau:</p>
          <ul>
            <li><code class="inline">set_parallel(true)</code>: Bật chế độ cho nhiều <code class="inline">tween_property</code> tiếp theo chạy <strong>đồng thời cùng lúc</strong> (ví dụ: vừa phóng to vừa đổi màu đỏ).</li>
            <li><code class="inline">chain()</code>: Ngắt chế độ song song để quay lại chạy nối tiếp sau khi nhóm trước kết thúc.</li>
            <li><code class="inline">tween_interval(0.05)</code>: Chèn khoảng nghỉ chờ ngắn giữa các nhịp hiệu ứng.</li>
            <li><code class="inline">tween_callback(func_ref)</code>: Tự động kích hoạt một hàm hậu kỳ (như <code class="inline">queue_free</code> hoặc reset cờ) ngay khi Tween hoàn tất!</li>
          </ul>`
        },
        {
          heading: "2. Quy tắc an toàn: Luôn kill() Tween cũ đang chạy dở",
          bodyHtml: `<p>Khi người chơi nhấp chuột tấn công liên tục 5 lần mỗi giây vào một con quái, nếu mỗi lần bạn lại gọi <code class="inline">create_tween()</code> mới mà không hủy cái cũ, 5 Tween sẽ tranh nhau ghi đè lên cùng một thuộc tính <code class="inline">scale</code> làm vật thể giật rung điên cuồng! Giải pháp chuẩn là lưu Tween vào biến toàn lớp và gọi <code class="inline">flash_tween.kill()</code> trước khi tạo lại.</p>`,
          code: `var flash_tween: Tween

func play_hit_tween() -> void:
\tif flash_tween and flash_tween.is_valid():
\t\tflash_tween.kill() # Huy tween cu truoc khi chay hieu ung moi!

\tflash_tween = create_tween().set_parallel(true)
\tflash_tween.tween_property(self, "scale", Vector2(1.25, 0.8), 0.1)
\tflash_tween.tween_property(self, "modulate", Color(1, 0.4, 0.4, 1), 0.1)
\tflash_tween.chain().tween_interval(0.05)
\tflash_tween.chain().tween_property(self, "scale", Vector2.ONE, 0.12)
\tflash_tween.chain().tween_callback(_on_hit_finished)`
        },
        {
          heading: "3. Điều phối AnimationTree StateMachine",
          bodyHtml: `<p>Khi nhân vật có nhiều hoạt ảnh phức tạp cần pha chuyển mượt (Idle <-> Run <-> Jump <-> Fall), hãy thêm Node <code class="inline">AnimationTree</code>:</p>
          <ol>
            <li>Trong Inspector: mục <strong>Anim Player</strong> chọn tới <code class="inline">AnimationPlayer</code> chứa dữ liệu, <strong>Tree Root</strong> chọn <em>New AnimationNodeStateMachine</em>, và tick <strong>Active = true</strong>.</li>
            <li>Trong đồ thị dưới đáy Editor, nối mũi tên giữa các trạng thái và đặt điều kiện chuyển tiếp.</li>
            <li>Trong code GDScript, ra lệnh chuyển trạng thái qua playback controller: <code class="inline">$AnimationTree.get("parameters/playback").travel("Run")</code>.</li>
          </ol>`
        }
      ],
      commonBug: {
        title: "Chồng chéo nhiều Tween khi bấm nút liên tục khiến Node giật điên cuồng",
        detail: "Luôn lưu biến active_tween: Tween và gọi active_tween.kill() trước khi tạo create_tween() mới cho cùng một thuộc tính!"
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng chuỗi hoạt ảnh thu thập vật phẩm hoàn chỉnh trong hàm <code class=\"inline\">collect_fx()</code> (gọi từ <code class=\"inline\">_ready()</code>): tạo một Tween, bật chế độ chạy song song (<code class=\"inline\">set_parallel(true)</code>) để vừa phóng to <code class=\"inline\">scale</code> lên <code class=\"inline\">Vector2(1.4, 1.4)</code> trong 0.2s vừa đổi <code class=\"inline\">modulate</code> thành trong suốt <code class=\"inline\">Color(1, 1, 1, 0)</code> trong 0.2s; chèn khoảng nghỉ <code class=\"inline\">tween_interval(0.05)</code> rồi gắn <code class=\"inline\">tween_callback(on_collected_done)</code>. Hàm <code class=\"inline\">on_collected_done()</code> sẽ đặt <code class=\"inline\">var collected = true</code> và gọi <code class=\"inline\">queue_free()</code>.",
        starterCode: `extends Sprite2D\n\nvar collected: bool = false\n\nfunc _ready():\n\tcollect_fx()\n\nfunc collect_fx():\n\t# Tao Tween song song cho scale & modulate, sau do tween_interval va tween_callback\n\tpass\n\nfunc on_collected_done():\n\tpass`,
        hint: "Dùng tw.set_parallel(true), tw.tween_property(self, \"scale\", ...), tw.tween_property(self, \"modulate\", ...), tw.tween_interval(0.05), tw.tween_callback(on_collected_done).",
        solution: `extends Sprite2D\n\nvar collected: bool = false\n\nfunc _ready():\n\tcollect_fx()\n\nfunc collect_fx():\n\tvar tw = create_tween()\n\ttw.set_parallel(true)\n\ttw.tween_property(self, "scale", Vector2(1.4, 1.4), 0.2)\n\ttw.tween_property(self, "modulate", Color(1, 1, 1, 0), 0.2)\n\ttw.tween_interval(0.05)\n\ttw.tween_callback(on_collected_done)\n\nfunc on_collected_done():\n\tcollected = true\n\tqueue_free()`,
        simConfig: {},
        tests: [
          { label: "Có bật chế độ song song tween.set_parallel()", check: (r) => r.callsLog.includes("tween.set_parallel()") },
          { label: "Tween cả scale và modulate", check: (r) => r.callsLog.includes("tween_property(\"scale\")") && r.callsLog.includes("tween_property(\"modulate\")") },
          { label: "Dùng tween_interval và tween_callback kích hoạt collected = true + queue_free()", check: (r) => r.callsLog.includes("tween_interval()") && r.callsLog.includes("tween_callback()") && r.env.collected === true && r.state.freed === true }
        ]
      },
        {
          title: "Bài tập 2: Kết nối tween_callback(queue_free) tự xóa khi mờ dần",
          stageType: "anim_tween",
          prompt: "Tạo hiệu ứng kẻ địch tan biến trong hàm <code class=\"inline\">fade_and_die()</code>: tạo <code class=\"inline\">var tw = create_tween()</code>, nối <code class=\"inline\">tw.tween_property(self, \"modulate\", Color(1, 1, 1, 0), 0.3)</code> và kết thúc bằng <code class=\"inline\">tw.tween_callback(queue_free)</code>. Gọi <code class=\"inline\">fade_and_die()</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Sprite2D\n\nfunc _ready():\n\tfade_and_die()\n\nfunc fade_and_die():\n\tpass`,
          hint: "var tw = create_tween()\ntw.tween_property(self, \"modulate\", Color(1, 1, 1, 0), 0.3)\ntw.tween_callback(queue_free)",
          solution: `extends Sprite2D\n\nfunc _ready():\n\tfade_and_die()\n\nfunc fade_and_die():\n\tvar tw = create_tween()\n\ttw.tween_property(self, "modulate", Color(1, 1, 1, 0), 0.3)\n\ttw.tween_callback(queue_free)`,
          simConfig: {},
          tests: [
            { label: "Đã tạo Tween tween_property('modulate')", check: (r) => r.callsLog.some(c => c.includes("tween_property(\"modulate\")")) },
            { label: "Đã gọi tween_callback(queue_free) và giải phóng Node (freed == true)", check: (r) => r.callsLog.includes("tween_callback()") && r.state.freed === true }
          ]
        }
      ],
      quizzes: [
        {
          question: "Khi muốn 2 lệnh tween_property() chạy CÙNG LÚC (vừa bay lên vừa mờ dần), bạn gọi hàm nào trên Tween?",
          options: ["set_parallel(true)", "set_loops(2)", "kill()"],
          correctIndex: 0,
          explanation: "set_parallel(true) cho phép các tweener nối tiếp nhau chạy đồng thời thay vì chờ nhau."
        },
        {
          question: "Để tránh lỗi hai Tween tranh nhau sửa 'position' khi người chơi click liên tiếp, ta làm gì trước khi tạo Tween mới?",
          options: ["Gọi tween.kill() trên Tween cũ nếu còn tồn tại", "Tắt toàn bộ SceneTree", "Đổi sang Node RigidBody2D"],
          correctIndex: 0,
          explanation: "kill() dừng và hủy Tween cũ ngay lập tức trước khi Tween mới bắt đầu."
        },
        {
          question: "Thuộc tính nào trên AnimationTree bắt buộc phải bật True thì StateMachine mới chạy?",
          options: ["active", "one_shot", "sync_to_physics"],
          correctIndex: 0,
          explanation: "AnimationTree mặc định active = false khi thiết kế; phải bật true để chạy."
        }
      ]
    },

    {
      id: "B15", num: 15, courseId: "c-anim-feel",
      partTitle: "Khóa con: Camera2D & Game Feel Chiến Đấu",
      title: "Camera2D: Drag Margins, Giới hạn Map & Screen Shake",
      subtitle: "Hướng dẫn dễ hiểu từng bước thiết lập Camera2D chuyên nghiệp.",
      whatYouLearn: "Ý nghĩa của Position Smoothing, Drag Margin (vùng tự do), Limit Left/Top/Right/Bottom trong Inspector và công thức Trauma Screen Shake dễ hiểu.",
      whyItMatters: "Giúp người chơi quan sát mượt mà, không nhìn thấy vùng xám ngoài mép bản đồ và cảm nhận độ nặng khi nổ/chém.",
      simulatorId: "camera2d_lab",
      sceneTree: [
        { indent: 0, name: "Player", type: "CharacterBody2D", note: "Di chuyển trong thế giới 2D" },
        { indent: 1, name: "Camera2D", type: "Camera2D", note: "Chỉnh Limits & Smoothing trong Inspector" }
      ],
      sections: [
        {
          heading: "1. Cấu hình Camera2D trong Scene Tree & Inspector",
          bodyHtml: `<p>Cách dễ nhất để Camera bám theo nhân vật là thả Node <code class="inline">Camera2D</code> làm <strong>con trực tiếp của <code class="inline">Player</code></strong> tại tọa độ cục bộ <code class="inline">(0, 0)</code> và đảm bảo <code class="inline">Enabled = true</code> trong Inspector.</p>
          <ul>
            <li><strong>Position Smoothing:</strong> Tick bật <em>Enabled</em> và đặt tốc độ khoảng <code class="inline">5.0–8.0</code> để Camera lướt đuổi theo nhẹ nhàng, tránh giật cứng mỗi khi nhân vật đổi hướng.</li>
            <li><strong>Zoom:</strong> Đặt <code class="inline">Vector2(2, 2)</code> để phóng to x2 cho game Pixel Art, hoặc nhỏ hơn <code class="inline">1.0</code> để bao quát toàn cảnh chiến trường rộng.</li>
          </ul>`
        },
        {
          heading: "2. Hiểu rõ Drag Margins (Vùng tự do) & Map Limits (Giới hạn viền)",
          bodyHtml: `<p>Hai thiết lập cực quan trọng giúp nâng tầm độ chuyên nghiệp của màn hình game 2D:</p>
          <ul>
            <li><strong>Drag Horizontal / Vertical Enabled:</strong> Vẽ ra một hộp chữ nhật tự do ở chính giữa màn hình. Nhân vật đi lại bên trong hộp đó Camera sẽ đứng yên, chỉ khi đẩy chạm mép hộp Camera mới kéo theo — giúp mắt người chơi không bị mỏi khi nhảy qua lại bước ngắn!</li>
            <li><strong>Limit (Left, Top, Right, Bottom):</strong> Đặt tọa độ biên của bản đồ TileMap. Camera sẽ dừng lại đúng mép tường thay vì lia ra ngoài khoảng không màu xám trống rỗng!</li>
          </ul>`
        },
        {
          heading: "3. Thuật toán Screen Shake chuẩn bằng biến trauma (rung trên offset)",
          bodyHtml: `<p>Thay vì cộng/trừ ngẫu nhiên lộn xộn vào <code class="inline">position</code> (sẽ phá hỏng tâm bám của Camera2D và làm hỏng Smoothing), hãy giữ một thanh năng lượng rung <code class="inline">trauma</code> từ <code class="inline">0.0</code> đến <code class="inline">1.0</code>, bình phương lên (<code class="inline">trauma * trauma</code>) để cảm giác rung giảm dần thật tự nhiên, rồi gán độ lệch vào thuộc tính <strong><code class="inline">offset</code></strong>!</p>`,
          code: `extends Camera2D

var trauma: float = 0.0
@export var max_offset: float = 16.0
@export var decay_rate: float = 2.0

func trigger_shake(power: float) -> void:
\ttrauma = min(1.0, trauma + power)

func _process(delta: float) -> void:
\tif trauma > 0.0:
\t\ttrauma = max(0.0, trauma - decay_rate * delta)
\t\tvar amount := trauma * trauma * max_offset
\t\toffset = Vector2(randf_range(-amount, amount), randf_range(-amount, amount))
\telse:
\t\toffset = Vector2.ZERO`
        }
      ],
      commonBug: {
        title: "Rung Camera bằng cách sửa position thay vì offset",
        detail: "Camera2D gắn làm con của Player dùng position = (0,0) để bám giữa người chơi. Rung trên offset sẽ tự trả Camera về đúng tâm (0,0) khi hết rung."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hai hàm cho script Camera2D: <code class=\"inline\">trigger_shake(power)</code> cộng dồn lực rung nhưng giới hạn tối đa <code class=\"inline\">1.0</code> bằng <code class=\"inline\">min()</code>; và <code class=\"inline\">update_shake(delta)</code> giảm dần <code class=\"inline\">trauma</code> theo tốc độ <code class=\"inline\">decay = 2.0</code> mỗi giây rồi tính biên độ <code class=\"inline\">shake_power = trauma * trauma * 20.0</code> (đặt về 0 nếu hết trauma). Trong <code class=\"inline\">_ready()</code> hãy kích hoạt <code class=\"inline\">trigger_shake(0.8)</code> rồi gọi <code class=\"inline\">update_shake(0.15)</code>.",
        starterCode: `extends Camera2D\n\nvar trauma: float = 0.0\nvar shake_power: float = 0.0\n\nfunc _ready():\n\ttrigger_shake(0.8)\n\tupdate_shake(0.15)\n\nfunc trigger_shake(power):\n\tpass\n\nfunc update_shake(delta):\n\tpass`,
        hint: "trauma = min(1.0, trauma + power). Trong update_shake: trauma = max(0.0, trauma - 2.0 * delta); nếu trauma > 0: shake_power = trauma * trauma * 20.0 else: shake_power = 0.0.",
        solution: `extends Camera2D\n\nvar trauma: float = 0.0\nvar shake_power: float = 0.0\n\nfunc _ready():\n\ttrigger_shake(0.8)\n\tupdate_shake(0.15)\n\nfunc trigger_shake(power):\n\ttrauma = min(1.0, trauma + power)\n\nfunc update_shake(delta):\n\ttrauma = max(0.0, trauma - 2.0 * delta)\n\tif trauma > 0.0:\n\t\tshake_power = trauma * trauma * 20.0\n\telse:\n\t\tshake_power = 0.0`,
        simConfig: {},
        tests: [
          { label: "trauma giảm từ 0.8 xuống 0.5 sau 0.15s", check: (r) => Math.abs(r.env.trauma - 0.5) < 0.02 },
          { label: "shake_power tính bình phương trauma^2 * 20 = 5.0", check: (r) => Math.abs(r.env.shake_power - 5.0) < 0.1 },
          { label: "Có đầy đủ hàm trigger_shake và update_shake", check: (r) => r.functions.has("trigger_shake") && r.functions.has("update_shake") }
        ]
      },
        {
          title: "Bài tập 2: Khóa biên bản đồ Limit & Reset Camera Offset",
          stageType: "camera_shake",
          prompt: "Viết hàm <code class=\"inline\">setup_camera()</code> đặt giới hạn biên cho <code class=\"inline\">$Camera2D</code>: <code class=\"inline\">limit_left = 0</code>, <code class=\"inline\">limit_right = 1280</code>, giảm rung <code class=\"inline\">$Camera2D.offset = lerp(Vector2(20, 0), Vector2.ZERO, 1.0)</code> và gán <code class=\"inline\">var trauma = 0.0</code>.",
          starterCode: `extends Node2D\n\nvar trauma: float = 0.8\n\nfunc _ready():\n\tsetup_camera()\n\nfunc setup_camera():\n\tpass`,
          hint: "$Camera2D.limit_left = 0\n$Camera2D.limit_right = 1280\n$Camera2D.offset = lerp(Vector2(20, 0), Vector2.ZERO, 1.0)\ntrauma = 0.0",
          solution: `extends Node2D\n\nvar trauma: float = 0.8\n\nfunc _ready():\n\tsetup_camera()\n\nfunc setup_camera():\n\t$Camera2D.limit_left = 0\n\t$Camera2D.limit_right = 1280\n\t$Camera2D.offset = lerp(Vector2(20, 0), Vector2.ZERO, 1.0)\n\ttrauma = 0.0`,
          simConfig: {},
          tests: [
            { label: "$Camera2D đặt limit_left = 0 và limit_right = 1280", check: (r) => r.mockNodes.get("$Camera2D")?.limit_left === 0 && r.mockNodes.get("$Camera2D")?.limit_right === 1280 },
            { label: "trauma giảm về 0.0", check: (r) => r.env.trauma === 0 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Thuộc tính nào của Camera2D nên thay đổi khi làm hiệu ứng rung màn hình (Screen Shake)?",
          options: ["offset", "zoom", "limit_top"],
          correctIndex: 0,
          explanation: "offset dịch chuyển tương đối quanh tâm Camera mà không làm lệch vị trí bám Player."
        },
        {
          question: "Mục đích của Drag Margins (Drag Horizontal/Vertical) trên Camera2D là gì?",
          options: ["Tạo vùng trung tâm cho Player đi nhẹ mà Camera chưa cần cuộn theo gây mỏi mắt", "Khóa Camera không đi qua tường", "Phóng to hình ảnh Pixel Art"],
          correctIndex: 0,
          explanation: "Drag Margin tạo vùng chết ở giữa màn hình để Camera chỉ kéo theo khi Player đi ra khỏi vùng đó."
        },
        {
          question: "Khi có 2 Camera2D trong cùng 1 màn chơi (ví dụ PlayerCam và BossIntroCam), gọi lệnh gì để chuyển góc quay sang BossIntroCam?",
          options: ["$BossIntroCam.make_current()", "$BossIntroCam.visible = true", "$BossIntroCam.queue_free()"],
          correctIndex: 0,
          explanation: "make_current() đặt Camera đó thành ống kính đang hiển thị chính."
        }
      ]
    },

    {
      id: "B16", num: 16, courseId: "c-anim-feel",
      partTitle: "Khóa con: Camera2D & Game Feel Chiến Đấu",
      title: "Game Feel Chiến Đấu: Hitstop, Knockback & Dash có Cooldown",
      subtitle: "Biến đòn đánh 2D từ 'nhạt nhẽo' trở nên lực và sướng tay.",
      whatYouLearn: "Kỹ thuật Hitstop (đóng băng nhịp thời gian ngắn Engine.time_scale), Knockback vật lý (đẩy lùi theo hướng đòn đánh) và Lướt Dash kèm Timer hồi chiêu.",
      whyItMatters: "Là bí quyết tạo nên cảm giác đánh 'có sức nặng' trong Dead Cells, Hollow Knight và Hades.",
      simulatorId: "platformer_physics",
      sceneTree: [
        { indent: 0, name: "CombatFighter", type: "CharacterBody2D", note: "Xử lý Dash & Knockback" },
        { indent: 1, name: "DashTimer", type: "Timer", note: "Thời gian lướt (0.16s)" },
        { indent: 1, name: "CooldownTimer", type: "Timer", note: "Hồi chiêu lướt (0.8s)" }
      ],
      sections: [
        {
          heading: "1. Ba trụ cột tạo 'Sức nặng' (Game Feel) khi chiến đấu",
          bodyHtml: `<p>Cùng một thanh kiếm trừ 20 máu, vì sao game indie đỉnh cao đánh rất sướng tay còn game thử nghiệm lại thấy "trơn tuột"? Câu trả lời nằm ở 3 phản hồi đồng bộ diễn ra trong phần nhỏ của một giây:</p>
          <ul>
            <li><strong>Knockback (Đẩy lùi):</strong> Tác động tức thời một xung lực hất văng đối thủ rời khỏi điểm trúng đòn.</li>
            <li><strong>Hitstop (Khựng nhịp thời gian):</strong> Làm chậm toàn bộ thế giới trong tích tắc (~0.06–0.09 giây) ngay khoảnh khắc kiếm chạm thịt để bộ não cảm nhận lực va đập.</li>
            <li><strong>Dash + Cooldown:</strong> Kỹ năng lướt bứt tốc ngắn giúp né đòn kịch tính, có hồi chiêu rõ ràng để tránh spam vô hạn.</li>
          </ul>`
        },
        {
          heading: "2. Knockback chuẩn hướng bằng direction_to() & Lướt Dash",
          bodyHtml: `<p>Hàm <code class="inline">a.direction_to(b)</code> tự động lấy vector từ nguồn A trỏ tới nạn nhân B và chuẩn hóa độ dài về <code class="inline">1.0</code>. Bạn chỉ cần nhân với <code class="inline">force</code> gán vào <code class="inline">velocity</code> (rồi cho ma sát ở <code class="inline">_physics_process</code> hãm dần bằng <code class="inline">move_toward</code>).</p>
          <p>Với kỹ năng <strong>Dash</strong>, gắn 2 Node <code class="inline">Timer</code> (bật <code class="inline">one_shot = true</code>): <code class="inline">DashTimer</code> (0.16s) quyết định quãng đường lướt tốc độ cao, còn <code class="inline">DashCooldown</code> (0.8s) mở khóa lại biến cờ <code class="inline">can_dash = true</code> khi <code class="inline">timeout</code>!</p>`,
          code: `func apply_knockback(source_pos: Vector2, force: float) -> void:
\tvar push_dir := source_pos.direction_to(global_position)
\tvelocity = push_dir * force

func start_dash(dir: Vector2) -> void:
\tif not can_dash or dir == Vector2.ZERO:
\t\treturn
\tcan_dash = false
\tvelocity = dir.normalized() * 500.0
\t$DashCooldown.start()`
        },
        {
          heading: "3. Cạm bẫy kinh điển của Hitstop khi dùng Engine.time_scale",
          bodyHtml: `<p>Khi tạo Hitstop bằng <code class="inline">Engine.time_scale = 0.05</code> (làm game chậm đi 20 lần), nếu bạn gọi nhầm <code class="inline">await get_tree().create_timer(0.08).timeout</code> thông thường, chiếc Timer đó cũng bị làm chậm đi 20 lần và kẹt game tới <strong>1.6 giây</strong>!</p>
          <p>Hãy luôn truyền tham số thứ tư <code class="inline">ignore_time_scale = true</code>: <code class="inline">get_tree().create_timer(0.08, true, false, true)</code> để Timer đếm chính xác theo đồng hồ thực bên ngoài, rồi lập tức trả <code class="inline">Engine.time_scale = 1.0</code>!</p>`
        }
      ],
      commonBug: {
        title: "Chỉnh Engine.time_scale = 0.05 rồi dùng await get_tree().create_timer(0.08) thông thường",
        detail: "create_timer(time, true, false, true) cần tham số thứ 4 ignore_time_scale = true, nếu không timer cũng bị chậm lại gấp 20 lần theo Engine.time_scale!"
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hàm tính đẩy lùi <code class=\"inline\">apply_knockback(source_pos, force)</code> và hàm lướt <code class=\"inline\">start_dash(dir)</code>: trong <code class=\"inline\">apply_knockback</code>, đặt vị trí nhân vật hiện tại <code class=\"inline\">position = Vector2(200, 100)</code> (đặt sẵn trong <code class=\"inline\">_ready()</code>), tính hướng đẩy từ <code class=\"inline\">source_pos</code> tới <code class=\"inline\">position</code> nhân với <code class=\"inline\">force</code> để gán vào <code class=\"inline\">velocity</code>; trong <code class=\"inline\">start_dash(dir)</code>, nếu <code class=\"inline\">can_dash == true</code> thì đặt <code class=\"inline\">velocity = dir.normalized() * 500.0</code>, chuyển <code class=\"inline\">can_dash = false</code> và gọi <code class=\"inline\">$DashCooldown.start()</code>. Trong <code class=\"inline\">_ready()</code> hãy thử gọi <code class=\"inline\">apply_knockback(Vector2(100, 100), 300.0)</code>.",
        starterCode: `extends CharacterBody2D\n\nvar can_dash: bool = true\n\nfunc _ready():\n\tposition = Vector2(200, 100)\n\tapply_knockback(Vector2(100, 100), 300.0)\n\nfunc apply_knockback(source_pos, force):\n\tpass\n\nfunc start_dash(dir):\n\tpass`,
        hint: "source_pos.direction_to(position) * force cho hướng (1, 0) * 300. Trong start_dash(dir): kiểm tra if can_dash: gán velocity, can_dash = false, $DashCooldown.start().",
        solution: `extends CharacterBody2D\n\nvar can_dash: bool = true\n\nfunc _ready():\n\tposition = Vector2(200, 100)\n\tapply_knockback(Vector2(100, 100), 300.0)\n\nfunc apply_knockback(source_pos, force):\n\tvelocity = source_pos.direction_to(position) * force\n\nfunc start_dash(dir):\n\tif can_dash:\n\t\tvelocity = dir.normalized() * 500.0\n\t\tcan_dash = false\n\t\t$DashCooldown.start()`,
        simConfig: {},
        tests: [
          { label: "Knockback đẩy nhân vật từ (100,100)->(200,100) với velocity = (300, 0)", check: (r) => Math.abs(r.state.velocity.x - 300) < 2 && Math.abs(r.state.velocity.y) < 1 },
          { label: "Có hàm start_dash(dir) dùng normalized() và $DashCooldown.start()", check: (r, src) => r.functions.has("start_dash") && src.includes("DashCooldown.start()") }
        ]
      },
        {
          title: "Bài tập 2: Hitstop dùng Engine.time_scale & ignore_time_scale",
          stageType: "physics_move",
          prompt: "Viết hàm <code class=\"inline\">trigger_hitstop()</code> đặt chậm thế giới <code class=\"inline\">Engine.time_scale = 0.05</code>, tạo bộ đếm thời gian bỏ qua chậm nhịp <code class=\"inline\">get_tree().create_timer(0.08, true, false, true)</code> rồi tăng <code class=\"inline\">hitstop_calls = 1</code>.",
          starterCode: `extends CharacterBody2D\n\nvar hitstop_calls: int = 0\n\nfunc _ready():\n\ttrigger_hitstop()\n\nfunc trigger_hitstop():\n\tpass`,
          hint: "Engine.time_scale = 0.05\nget_tree().create_timer(0.08, true, false, true)\nhitstop_calls = 1",
          solution: `extends CharacterBody2D\n\nvar hitstop_calls: int = 0\n\nfunc _ready():\n\ttrigger_hitstop()\n\nfunc trigger_hitstop():\n\tEngine.time_scale = 0.05\n\tget_tree().create_timer(0.08, true, false, true)\n\thitstop_calls = 1`,
          simConfig: {},
          tests: [
            { label: "Engine.time_scale được đặt thành 0.05", check: (r) => r.engineState && Math.abs(r.engineState.time_scale - 0.05) < 0.001 },
            { label: "create_timer() bật đúng ignore_time_scale = true", check: (r) => r.callsLog.some(c => c.includes("ignore_ts=true")) && r.env.hitstop_calls === 1 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Khi dùng Engine.time_scale = 0.05 để làm Hitstop, làm sao để Timer đếm kết thúc Hitstop theo đúng thời gian thực ngoài đời?",
          options: ["Truyền ignore_time_scale = true vào get_tree().create_timer(..., ignore_time_scale)", "Nhân wait_time lên 100 lần", "Dùng PhysicsServer2D"],
          correctIndex: 0,
          explanation: "Tham số ignore_time_scale = true giúp Timer không bị ảnh hưởng bởi thời gian chậm của game."
        },
        {
          question: "Công thức lấy vector hướng đẩy lùi TỪ kẻ tấn công (A) VỀ PHÍA nạn nhân (B) có độ dài bằng 1 là gì?",
          options: ["A.direction_to(B)", "B.direction_to(A)", "A + B"],
          correctIndex: 0,
          explanation: "a.direction_to(b) trả về vector chuẩn hóa từ a trỏ tới b."
        },
        {
          question: "Thuộc tính nào của Node Timer cần bật nếu bạn chỉ muốn hồi chiêu kêu 1 lần sau mỗi lần start()?",
          options: ["one_shot = true", "autostart = true", "process_callback"],
          correctIndex: 0,
          explanation: "Nếu one_shot = false, Timer sẽ tự động lặp lại vô tận."
        }
      ]
    },

    // ================= COURSE 4: WORLD, LIGHT & AUDIO =================
    {
      id: "B17", num: 17, courseId: "c-world-audio",
      partTitle: "Khóa con: TileMapLayer, Parallax2D & Y-Sort",
      title: "TileMapLayer, Parallax2D & Y-Sort chiều sâu 2.5D",
      subtitle: "Vẽ màn chơi gạch hiện đại, cuộn nền chiều sâu và sắp xếp che khuất trước/sau.",
      whatYouLearn: "Phân tách các lớp TileMapLayer (chuẩn Godot 4.3+), cấu hình Parallax2D (scroll_scale, repeat_size), và đặt điểm gốc dưới chân để Y-Sort hoạt động chuẩn.",
      whyItMatters: "Giúp thiết kế màn chơi rộng lớn, mượt mà và nhân vật đi sau gốc cây bị tán cây che đúng tự nhiên.",
      simulatorId: "tilemap_ysort",
      sceneTree: [
        { indent: 0, name: "World", type: "Node2D", note: "Bật y_sort_enabled = true trên nhóm chứa Player & Cây" },
        { indent: 1, name: "SkyParallax", type: "Parallax2D", note: "scroll_scale = Vector2(0.25, 0) | repeat_size" },
        { indent: 1, name: "GroundLayer", type: "TileMapLayer", note: "Lớp nền đất (nằm dưới)" },
        { indent: 1, name: "Tree", type: "Sprite2D", note: "Origin đặt dưới gốc cây" }
      ],
      sections: [
        {
          heading: "1. Chuyển sang TileMapLayer (Chuẩn hiện đại từ Godot 4.3+)",
          bodyHtml: `<p>Trước Godot 4.3, tất cả lớp gạch nền, tường và cây cỏ nhồi chung vào một Node <code class="inline">TileMap</code> duy nhất rất khó sắp thứ tự trên/dưới. Từ Godot 4.3+, mỗi lớp là một Node <strong><code class="inline">TileMapLayer</code> độc lập</strong> (ví dụ: <code class="inline">GroundLayer</code>, <code class="inline">WallLayer</code>, <code class="inline">DecorLayer</code>) dùng chung một tài nguyên <code class="inline">TileSet</code>.</p>
          <p>Cách tách này cho phép bạn chen <code class="inline">Player</code> vào đúng giữa lớp nền dưới chân và lớp tán lá trên đầu dễ dàng qua thứ tự trong Scene Tree!</p>`
        },
        {
          heading: "2. Chiều sâu chuyển động với Parallax2D",
          bodyHtml: `<p>Godot 4.3+ đơn giản hóa hệ thống phông nền cuốn thành Node <code class="inline">Parallax2D</code> (thay thế cặp <code class="inline">ParallaxBackground</code>/<code class="inline">ParallaxLayer</code> rườm rà cũ):</p>
          <ul>
            <li><code class="inline">scroll_scale</code>: Tỉ lệ tốc độ trôi so với Camera. Đặt <code class="inline">Vector2(0.2, 0.0)</code> cho dãy núi xa, <code class="inline">Vector2(0.6, 0.0)</code> cho hàng cây trung cảnh.</li>
            <li><code class="inline">repeat_size</code>: Chiều rộng/cao của tấm ảnh lặp lại để tạo bầu trời vô tận không bao giờ bị hụt mép.</li>
            <li><code class="inline">autoscroll</code>: Tạo mây bay hoặc sương mù tự động trôi ngang ngay cả khi nhân vật đứng yên.</li>
          </ul>`
        },
        {
          heading: "3. Nguyên tắc vàng Y-Sort cho góc nhìn 2.5D Top-Down",
          bodyHtml: `<p>Trong game góc nhìn hơi nghiêng (Stardew Valley, Hyper Light Drifter), khi nhân vật đi lên phía sau thân cây thì phải bị tán cây che, còn khi bước xuống dưới gốc cây thì phải đứng đè lên trước thân cây. Godot xử lý tự động điều này qua thuộc tính <strong><code class="inline">y_sort_enabled = true</code></strong> đặt trên Node cha chứa chung cả Cây, Tảng đá và Nhân vật.</p>
          <p><strong>Bí quyết bắt buộc:</strong> Bộ Y-Sort luôn so sánh tọa độ Y của <strong>điểm tâm (Origin)</strong> từng Node. Do đó bạn PHẢI kéo <code class="inline">Offset</code> của Sprite nhân vật và Sprite cây lên phía trên sao cho dấu thập tâm <code class="inline">(0, 0)</code> nằm ngay tại <strong>đế giày nhân vật</strong> và <strong>gốc rễ cây</strong>!</p>`,
          code: `extends Node2D

func _ready() -> void:
\t# Bat Y-Sort tren nhom chua Player, Enemy va Tree (cac Sprite cung cap)
\t$Entities.y_sort_enabled = true
\t$SkyParallax.scroll_scale = Vector2(0.25, 0.0)
\t$SkyParallax.autoscroll = Vector2(-20.0, 0.0)`
        }
      ],
      commonBug: {
        title: "Nhân vật đứng trước cái cây nhưng lại bị vẽ chìm ra sau tán cây",
        detail: "Do tâm (Origin) của Sprite cây vẫn nằm ở giữa ảnh thay vì kéo xuống sát gốc cây! Y-Sort luôn so sánh tọa độ Y của điểm Origin."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Hãy viết hàm <code class=\"inline\">configure_world(wind_speed)</code> (gọi trong <code class=\"inline\">_ready()</code> với <code class=\"inline\">wind_speed = 35.0</code>): bật <code class=\"inline\">$Entities.y_sort_enabled = true</code>, thiết lập cho nền mây <code class=\"inline\">$CloudParallax</code> trôi theo chiều sâu <code class=\"inline\">scroll_scale = Vector2(0.2, 0.0)</code>, tự trôi sang trái theo gió <code class=\"inline\">autoscroll = Vector2(-wind_speed, 0)</code> và đặt kích thước lặp ngang <code class=\"inline\">repeat_size = Vector2(1280, 0)</code>.",
        starterCode: `extends Node2D\n\nfunc _ready():\n\tconfigure_world(35.0)\n\nfunc configure_world(wind_speed):\n\tpass`,
        hint: "Gán các thuộc tính trực tiếp trên $Entities và $CloudParallax theo đúng tên thuộc tính trong tài liệu Parallax2D.",
        solution: `extends Node2D\n\nfunc _ready():\n\tconfigure_world(35.0)\n\nfunc configure_world(wind_speed):\n\t$Entities.y_sort_enabled = true\n\t$CloudParallax.scroll_scale = Vector2(0.2, 0.0)\n\t$CloudParallax.autoscroll = Vector2(-wind_speed, 0.0)\n\t$CloudParallax.repeat_size = Vector2(1280, 0)`,
        simConfig: {},
        tests: [
          { label: "$Entities đã bật y_sort_enabled = true", check: (r) => r.mockNodes.has("$Entities") && r.mockNodes.get("$Entities").y_sort_enabled === true },
          { label: "$CloudParallax có autoscroll = Vector2(-35, 0) và repeat_size.x = 1280", check: (r) => {
            const c = r.mockNodes.get("$CloudParallax");
            return c && c.autoscroll && c.autoscroll.x === -35 && c.repeat_size && c.repeat_size.x === 1280;
          }}
        ]
      },
        {
          title: "Bài tập 2: Bật Y-Sort & Cấu hình Parallax2D mây trôi",
          stageType: "world_light",
          prompt: "Trong <code class=\"inline\">_ready()</code>: bật sắp xếp chiều sâu <code class=\"inline\">$WorldEntities.y_sort_enabled = true</code>, đặt tốc độ cuộn bầu trời <code class=\"inline\">$SkyParallax.scroll_scale = Vector2(0.25, 0.0)</code> và mây tự trôi <code class=\"inline\">$SkyParallax.autoscroll = Vector2(-20, 0)</code>.",
          starterCode: `extends Node2D\n\nfunc _ready():\n\tpass`,
          hint: "$WorldEntities.y_sort_enabled = true\n$SkyParallax.scroll_scale = Vector2(0.25, 0.0)\n$SkyParallax.autoscroll = Vector2(-20, 0)",
          solution: `extends Node2D\n\nfunc _ready():\n\t$WorldEntities.y_sort_enabled = true\n\t$SkyParallax.scroll_scale = Vector2(0.25, 0.0)\n\t$SkyParallax.autoscroll = Vector2(-20, 0)`,
          simConfig: {},
          tests: [
            { label: "$WorldEntities bật y_sort_enabled = true", check: (r) => r.mockNodes.get("$WorldEntities")?.y_sort_enabled === true },
            { label: "$SkyParallax cấu hình scroll_scale.x == 0.25 và autoscroll.x == -20", check: (r) => Math.abs((r.mockNodes.get("$SkyParallax")?.scroll_scale?.x ?? 0) - 0.25) < 0.01 && (r.mockNodes.get("$SkyParallax")?.autoscroll?.x ?? 0) === -20 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Node nào là tiêu chuẩn mới từ Godot 4.3 trở đi thay thế cho Node TileMap cũ?",
          options: ["TileMapLayer", "GridMap", "MultiMeshInstance2D"],
          correctIndex: 0,
          explanation: "TileMapLayer cho phép tách từng lớp thành Node độc lập dễ áp dụng Y-Sort và Shader riêng."
        },
        {
          question: "Trong game Top-Down bật Y-Sort, để thứ tự che khuất đúng tự nhiên, điểm gốc (Origin) của Sprite nhân vật và cái cây nên đặt ở đâu?",
          options: ["Giữa bụng", "Dưới chân nhân vật và sát gốc cây", "Trên đỉnh đầu"],
          correctIndex: 1,
          explanation: "Mặt tiếp xúc với mặt đất (chân / gốc) mới phản ánh đúng vị trí đứng gần hay xa Camera."
        },
        {
          question: "Thuộc tính nào của Parallax2D khiến dãy mây tự động trôi chậm kể cả khi Camera đứng yên?",
          options: ["autoscroll", "repeat_times", "y_sort_origin"],
          correctIndex: 0,
          explanation: "autoscroll cộng dồn vận tốc trôi liên tục mỗi giây."
        }
      ]
    },

    {
      id: "B18", num: 18, courseId: "c-world-audio",
      partTitle: "Khóa con: Ánh Sáng 2D & Hiệu Ứng Hạt",
      title: "Ánh Sáng 2D Sâu: CanvasModulate, PointLight2D & LightOccluder2D",
      subtitle: "Hiểu cơ chế nhân màu màn đêm, Texture vùng sáng, Blend Mode và cắt bóng đổ.",
      whatYouLearn: "Nguyên lý nhân màu của CanvasModulate, tạo Texture (GradientTexture2D) và Blend Mode (Add/Mix/Sub) cho PointLight2D, Item Cull Mask, và OccluderPolygon2D + cull_mode của LightOccluder2D.",
      whyItMatters: "Giúp tạo bầu không khí hầm ngục rùng rợn, chu kỳ ngày đêm và bóng đổ sắc nét không làm tối chính bức tường.",
      simulatorId: "lighting_2d_lab",
      sceneTree: [
        { indent: 0, name: "Dungeon", type: "Node2D", note: "Cảnh có ánh sáng động" },
        { indent: 1, name: "CanvasModulate", type: "CanvasModulate", note: "Màu tối xanh đêm nhân toàn thế giới 2D" },
        { indent: 1, name: "TorchLight", type: "PointLight2D", note: "Texture = GradientTexture2D (Radial), Shadow = ON" },
        { indent: 1, name: "PillarOccluder", type: "LightOccluder2D", note: "OccluderPolygon2D vẽ trong lõi tường" },
        { indent: 1, name: "HUD", type: "CanvasLayer", note: "Tách lớp riêng để UI không bị CanvasModulate làm tối!" }
      ],
      sections: [
        {
          heading: "1. Nguyên lý nhân màu của CanvasModulate & Quy tắc tách HUD",
          bodyHtml: `<p><code class="inline">CanvasModulate</code> hoạt động bằng phép tính <strong>nhân màu (Multiply)</strong> lên toàn bộ mọi Node <code class="inline">CanvasItem</code> nằm cùng một <code class="inline">CanvasLayer</code> với nó.</p>
          <p>Nếu bạn đặt màu trắng <code class="inline">#ffffff</code> (1.0, 1.0, 1.0), thế giới giữ nguyên ánh sáng ban ngày; khi nội suy dần sang xanh tím đậm ban đêm <code class="inline">#1a2038</code>, toàn cảnh tối xuống tự nhiên. <strong>Quan trọng:</strong> Vì HUD (thanh máu, mini-map) luôn phải sáng rõ nên bắt buộc phải đặt HUD bên trong một Node <code class="inline">CanvasLayer</code> tách biệt!</p>`
        },
        {
          heading: "2. Thiết lập PointLight2D từng bước trong Inspector",
          bodyHtml: `<ol>
            <li>Thêm Node <code class="inline">PointLight2D</code> (ví dụ gắn trên ngọn đuốc).</li>
            <li>Mục <strong>Texture</strong> (bắt buộc không được để trống!): bấm tạo <em>New GradientTexture2D</em> -> mở phần <strong>Fill</strong> đổi từ <em>Linear</em> sang <strong>Radial</strong> -> chỉnh điểm tâm là màu trắng sáng mờ dần ra viền trong suốt (Alpha = 0).</li>
            <li>Chỉnh <strong>Color</strong> sang vàng cam ấm, điều chỉnh cường độ <strong>Energy</strong> (1.2–2.0) và chọn <strong>Blend Mode = Add</strong> (cộng sáng rực rỡ) hoặc <strong>Mix</strong> (pha màu mềm mại).</li>
            <li>Mở mục <strong>Shadow</strong> -> bật <strong>Enabled = true</strong> để đèn biết tính tia chặn bóng đổ.</li>
          </ol>`
        },
        {
          heading: "3. Tạo bóng đổ sắc nét với LightOccluder2D không làm đen tường",
          bodyHtml: `<p>Gắn <code class="inline">LightOccluder2D</code> lên cột đá hoặc bức tường rồi vẽ đa giác <strong>OccluderPolygon2D</strong> trong Inspector. Một lỗi thẩm mỹ rất hay gặp là bóng đen che luôn cả bề mặt gạch phía trước tường: hãy thu đa giác hơi lọt vào <em>bên trong lõi tường</em>, hoặc chỉnh thuộc tính <strong>Cull Mode</strong> (<code class="inline">Clockwise</code> / <code class="inline">CounterClockwise</code>) và <strong>Range -> Item Cull Mask</strong> để chỉ phần phía sau tường mới đổ bóng!</p>`,
          code: `extends Node2D

func set_day_night(night_factor: float) -> void:
\t# night_factor = 0.0 (ban ngay trang) -> 1.0 (dem toi xanh tham)
\tvar day_col := Color(1.0, 1.0, 1.0, 1.0)
\tvar night_col := Color(0.12, 0.16, 0.32, 1.0)
\t$CanvasModulate.color = lerp(day_col, night_col, night_factor)
\t$TorchLight.energy = lerp(0.0, 1.8, night_factor)
\t$TorchLight.visible = night_factor > 0.1`
        }
      ],
      commonBug: {
        title: "Ánh đèn làm tối đen luôn cả bức tường có LightOccluder2D hoặc tắt mất UI",
        detail: "1) Đặt HUD trong CanvasLayer riêng khỏi CanvasModulate; 2) Thu nhỏ OccluderPolygon2D vào lõi tường hoặc chỉnh Light -> Range -> Item Cull Mask để loại trừ lớp tường khỏi bóng của chính nó."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng hàm chuyển đổi Ngày/Đêm <code class=\"inline\">apply_lighting(night_ratio, flicker_offset)</code>: dùng phép nội suy <code class=\"inline\">lerp()</code> để đổi màu <code class=\"inline\">$CanvasModulate.color</code> từ trắng ban ngày <code class=\"inline\">Color(1, 1, 1, 1)</code> sang đêm tối <code class=\"inline\">Color(0.2, 0.2, 0.4, 1)</code> theo <code class=\"inline\">night_ratio</code>; đồng thời tính độ sáng ngọn đuốc <code class=\"inline\">$TorchLight.energy = night_ratio * 1.5 + flicker_offset</code> và chỉ bật đèn (<code class=\"inline\">$TorchLight.visible</code>) khi <code class=\"inline\">night_ratio > 0.2</code>. Gọi hàm trong <code class=\"inline\">_ready()</code> với <code class=\"inline\">night_ratio = 0.8</code> và <code class=\"inline\">flicker_offset = 0.1</code>.",
        starterCode: `extends Node2D\n\nfunc _ready():\n\tapply_lighting(0.8, 0.1)\n\nfunc apply_lighting(night_ratio, flicker_offset):\n\tpass`,
        hint: "Với Color trong bài test, có thể nội suy từng kênh hoặc lerp(0.2, 1.0, ...) — chú ý GDScriptRunner hỗ trợ lerp số thực: tính r = lerp(1.0, 0.2, night_ratio), g = lerp(1.0, 0.2, night_ratio), b = lerp(1.0, 0.4, night_ratio) rồi gán Color(r, g, b, 1.0).",
        solution: `extends Node2D\n\nfunc _ready():\n\tapply_lighting(0.8, 0.1)\n\nfunc apply_lighting(night_ratio, flicker_offset):\n\tvar r = lerp(1.0, 0.2, night_ratio)\n\tvar g = lerp(1.0, 0.2, night_ratio)\n\tvar b = lerp(1.0, 0.4, night_ratio)\n\t$CanvasModulate.color = Color(r, g, b, 1.0)\n\t$TorchLight.energy = night_ratio * 1.5 + flicker_offset\n\t$TorchLight.visible = night_ratio > 0.2`,
        simConfig: {},
        tests: [
          { label: "$CanvasModulate.color nội suy đúng đêm (r ~ 0.36, b ~ 0.52)", check: (r) => {
            const m = r.mockNodes.get("$CanvasModulate");
            return m && Math.abs(m.color.r - 0.36) < 0.05 && Math.abs(m.color.b - 0.52) < 0.05;
          }},
          { label: "$TorchLight.energy bằng 1.3 và visible == true", check: (r) => {
            const t = r.mockNodes.get("$TorchLight");
            return t && Math.abs(t.energy - 1.3) < 0.02 && t.visible === true;
          }}
        ]
      },
        {
          title: "Bài tập 2: Bật/tắt Đèn Đuốc & Màn Đêm nhanh",
          stageType: "world_light",
          prompt: "Viết hàm <code class=\"inline\">toggle_night(is_night)</code>: nếu <code class=\"inline\">is_night</code> đúng thì đặt <code class=\"inline\">$CanvasModulate.color = Color(0.15, 0.2, 0.35, 1.0)</code>, bật <code class=\"inline\">$TorchLight.visible = true</code> và <code class=\"inline\">$TorchLight.energy = 1.8</code>. Gọi <code class=\"inline\">toggle_night(true)</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends Node2D\n\nfunc _ready():\n\ttoggle_night(true)\n\nfunc toggle_night(is_night):\n\tpass`,
          hint: "if is_night:\n\t$CanvasModulate.color = Color(0.15, 0.2, 0.35, 1.0)\n\t$TorchLight.visible = true\n\t$TorchLight.energy = 1.8",
          solution: `extends Node2D\n\nfunc _ready():\n\ttoggle_night(true)\n\nfunc toggle_night(is_night):\n\tif is_night:\n\t\t$CanvasModulate.color = Color(0.15, 0.2, 0.35, 1.0)\n\t\t$TorchLight.visible = true\n\t\t$TorchLight.energy = 1.8`,
          simConfig: {},
          tests: [
            { label: "$CanvasModulate chuyển sang xanh đêm", check: (r) => r.mockNodes.get("$CanvasModulate")?.color?.r < 0.2 },
            { label: "$TorchLight bật sáng với energy == 1.8", check: (r) => r.mockNodes.get("$TorchLight")?.visible === true && Math.abs((r.mockNodes.get("$TorchLight")?.energy ?? 0) - 1.8) < 0.02 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Nếu quên tách HUD vào một CanvasLayer riêng khi dùng CanvasModulate màu tối, điều gì sẽ xảy ra với thanh máu UI?",
          options: ["Thanh máu cũng bị phủ tối thui theo cảnh game", "Thanh máu tự phát sáng", "Game tự động tạo PointLight2D cho UI"],
          correctIndex: 0,
          explanation: "CanvasModulate ảnh hưởng lên toàn bộ CanvasLayer chứa nó, nên UI phải nằm ở CanvasLayer độc lập."
        },
        {
          question: "Tại sao đặt PointLight2D vào Scene nhưng không thấy bất kỳ ánh sáng nào tỏa ra?",
          options: ["Chưa gán Texture (ví dụ GradientTexture2D dạng Radial) cho PointLight2D", "Chưa có Node Camera2D", "Chưa gọi move_and_slide()"],
          correctIndex: 0,
          explanation: "PointLight2D bắt buộc cần một Texture trắng mờ để xác định hình dáng vùng chiếu sáng."
        },
        {
          question: "Node nào tạo bóng đen phía sau cột đá và bức tường khi bị tia sáng PointLight2D chiếu tới?",
          options: ["LightOccluder2D", "CollisionShape2D", "BackBufferCopy"],
          correctIndex: 0,
          explanation: "LightOccluder2D chứa đa giác OccluderPolygon2D dùng để chặn tia sáng 2D."
        }
      ]
    },

    {
      id: "B19", num: 19, courseId: "c-world-audio",
      partTitle: "Khóa con: Ánh Sáng 2D & Hiệu Ứng Hạt",
      title: "Hiệu ứng Hạt: GPUParticles2D & CPUParticles2D",
      subtitle: "Tạo tia lửa, khói bụi, mưa tuyết và hiệu ứng nổ one-shot tự dọn dẹp.",
      whatYouLearn: "Cấu hình ParticleProcessMaterial trên GPUParticles2D, các thông số explosiveness / one_shot / lifetime, và khi nào cần chuyển sang CPUParticles2D.",
      whyItMatters: "Particle làm vụ nổ, bước chạy bụi đất và phép thuật trở nên sống động tức thì.",
      simulatorId: "lighting_2d_lab",
      sceneTree: [
        { indent: 0, name: "HitSparks", type: "GPUParticles2D", note: "one_shot = true | explosiveness = 1.0" }
      ],
      sections: [
        {
          heading: "1. GPUParticles2D vs CPUParticles2D — Chọn loại nào?",
          bodyHtml: `<p>Godot 4 có hai hệ thống hạt song song phục vụ từng hoàn cảnh khác nhau:</p>
          <ul>
            <li><code class="inline">GPUParticles2D</code>: Toàn bộ vị trí, vận tốc, lực hấp dẫn của hàng nghìn hạt được tính thẳng trên card đồ họa (GPU) qua tài nguyên <code class="inline">ParticleProcessMaterial</code>. Siêu mượt cho mưa rơi dày, lửa trại rực, bụi phép hàng trăm hạt.</li>
            <li><code class="inline">CPUParticles2D</code>: Chạy hoàn toàn trên CPU. Dùng khi bạn xuất game HTML5 WebGL cũ (nơi GPU Compute Shader đôi khi hạn chế) hoặc chỉ cần ít hạt đơn giản không cần Shader phức tạp. (Editor có nút bấm chuyển đổi qua lại chỉ 1 click!).</li>
          </ul>`
        },
        {
          heading: "2. Bộ thông số quan trọng nhất trong ParticleProcessMaterial",
          bodyHtml: `<ul>
            <li><strong>Amount & Lifetime:</strong> Tổng số lượng hạt sống đồng thời và tuổi thọ mỗi hạt tính bằng giây.</li>
            <li><strong>Explosiveness (0.0 -> 1.0):</strong> Giá trị <code class="inline">0.0</code> phun hạt rải đều liên tục (khói ống khói); đặt <code class="inline">1.0</code> toàn bộ hạt bung nổ đồng loạt cùng 1 khung hình (tia lửa va chạm, nổ bom).</li>
            <li><strong>Spread & Initial Velocity:</strong> Góc tỏa (180 độ bung tròn mọi hướng, 25 độ phun tia hẹp) và tốc độ ban đầu Min–Max để từng hạt bay khác nhau tự nhiên.</li>
            <li><strong>Scale / Color Ramp:</strong> Thu nhỏ dần hạt trước khi biến mất hoặc đổi màu từ vàng sáng -> cam -> khói xám mờ dần (Alpha về 0) thay vì tắt phụt đột ngột!</li>
          </ul>`
        },
        {
          heading: "3. Tự động hủy hạt One-Shot bằng signal finished",
          bodyHtml: `<p>Với hiệu ứng nổ ngắn sinh ra khi quái chết, hãy bật <code class="inline">one_shot = true</code>, gắn hàm dọn dẹp vào tín hiệu <code class="inline">finished</code> rồi gọi <code class="inline">restart()</code> (hoặc <code class="inline">emitting = true</code>). Ngay khi hạt cuối cùng tan biến, Node tự xóa sạch khỏi bộ nhớ!</p>`,
          code: `extends GPUParticles2D

func _ready() -> void:
\tone_shot = true
\texplosiveness = 1.0
\t# Tu dong xoa khoi Scene Tree ngay sau khi hat cuoi cung tan bien
\tfinished.connect(queue_free)
\trestart()`
        }
      ],
      commonBug: {
        title: "Spawn hàng trăm node GPUParticles2D one_shot mà không xóa sau khi nổ xong",
        detail: "Bắt buộc nối signal finished.connect(queue_free) hoặc tái sử dụng trong Object Pool để không đầy dần bộ nhớ."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hàm kích nổ hiệu ứng <code class=\"inline\">spawn_burst(at_pos, particle_count)</code> trên Node cha: di chuyển <code class=\"inline\">$Sparks</code> tới <code class=\"inline\">at_pos</code>, thiết lập <code class=\"inline\">one_shot = true</code>, đặt số hạt <code class=\"inline\">amount = particle_count</code> và gọi <code class=\"inline\">restart()</code> để phun hạt ngay. Gọi hàm này trong <code class=\"inline\">_ready()</code> tại <code class=\"inline\">Vector2(80, 40)</code> với <code class=\"inline\">24</code> hạt.",
        starterCode: `extends Node2D\n\nfunc _ready():\n\tspawn_burst(Vector2(80, 40), 24)\n\nfunc spawn_burst(at_pos, particle_count):\n\tpass`,
        hint: "Trên $Sparks gán position = at_pos, one_shot = true, amount = particle_count, rồi $Sparks.restart().",
        solution: `extends Node2D\n\nfunc _ready():\n\tspawn_burst(Vector2(80, 40), 24)\n\nfunc spawn_burst(at_pos, particle_count):\n\t$Sparks.position = at_pos\n\t$Sparks.one_shot = true\n\t$Sparks.amount = particle_count\n\t$Sparks.restart()`,
        simConfig: {},
        tests: [
          { label: "$Sparks đặt tại Vector2(80, 40) với amount = 24 và one_shot = true", check: (r) => {
            const sp = r.mockNodes.get("$Sparks");
            return sp && sp.position.x === 80 && sp.amount === 24 && sp.one_shot === true;
          }},
          { label: "Đã gọi $Sparks.restart()", check: (r) => r.callsLog.includes("Sparks.restart()") }
        ]
      },
        {
          title: "Bài tập 2: Nổ hạt One-Shot & Tự dọn dẹp qua finished",
          stageType: "world_light",
          prompt: "Thiết lập vụ nổ hạt trên <code class=\"inline\">$HitSparks</code> trong <code class=\"inline\">_ready()</code>: đặt <code class=\"inline\">$HitSparks.one_shot = true</code>, <code class=\"inline\">$HitSparks.explosiveness = 1.0</code>, nối <code class=\"inline\">$HitSparks.finished.connect(queue_free)</code> và gọi <code class=\"inline\">$HitSparks.restart()</code>.",
          starterCode: `extends Node2D\n\nfunc _ready():\n\tpass`,
          hint: "$HitSparks.one_shot = true\n$HitSparks.explosiveness = 1.0\n$HitSparks.finished.connect(queue_free)\n$HitSparks.restart()",
          solution: `extends Node2D\n\nfunc _ready():\n\t$HitSparks.one_shot = true\n\t$HitSparks.explosiveness = 1.0\n\t$HitSparks.finished.connect(queue_free)\n\t$HitSparks.restart()`,
          simConfig: {},
          tests: [
            { label: "$HitSparks đặt one_shot = true và explosiveness = 1.0", check: (r) => r.mockNodes.get("$HitSparks")?.one_shot === true && r.mockNodes.get("$HitSparks")?.explosiveness === 1 },
            { label: "Đã nối signal finished.connect(queue_free) và gọi restart()", check: (r) => r.callsLog.some(c => c.includes("HitSparks.finished.connect")) && r.callsLog.includes("HitSparks.restart()") }
          ]
        }
      ],
      quizzes: [
        {
          question: "Thuộc tính nào trên GPUParticles2D giúp toàn bộ 30 hạt bung nổ cùng một khoảnh khắc thay vì phun rải rác?",
          options: ["explosiveness = 1.0", "lifetime = 10.0", "fixed_fps = 30"],
          correctIndex: 0,
          explanation: "explosiveness = 1.0 ép tất cả hạt sinh ra đồng loạt ở đầu chu kỳ."
        },
        {
          question: "Khi muốn xuất game lên trình duyệt web cũ hoặc điện thoại yếu không hỗ trợ tốt Compute Shader, nên chuyển sang Node nào?",
          options: ["CPUParticles2D", "LightOccluder2D", "CanvasGroup"],
          correctIndex: 0,
          explanation: "CPUParticles2D tính toán trên CPU và chạy ổn định trên hầu hết thiết bị yếu (có nút Convert ngay trong Editor)."
        },
        {
          question: "Để phát lại một GPUParticles2D chế độ one_shot nhiều lần mà không mất hạt đang bay, nên dùng hàm nào?",
          options: ["restart()", "queue_free()", "hide()"],
          correctIndex: 0,
          explanation: "restart() đặt lại đồng hồ và phát tiếp chu kỳ mới sạch sẽ."
        }
      ]
    },

    {
      id: "B20", num: 20, courseId: "c-world-audio",
      partTitle: "Khóa con: Âm Thanh & Audio Bus Editor",
      title: "Âm Thanh 2D: AudioStreamPlayer2D & Audio Bus trong Editor",
      subtitle: "Thiết kế kênh BGM/SFX ở Audio Dock của Godot và âm thanh định vị không gian.",
      whatYouLearn: "Mở bảng Audio dưới đáy Godot Editor để tạo Bus BGM/SFX, gán Bus & max_distance trong Inspector của AudioStreamPlayer2D, đổi Pitch ngẫu nhiên và điều chỉnh Volume bằng Decibel.",
      whyItMatters: "Giúp âm thanh có chiều sâu xa gần trái/phải và người chơi tùy chỉnh riêng âm lượng Nhạc nền / Hiệu ứng.",
      simulatorId: "audio_2d_lab",
      sceneTree: [
        { indent: 0, name: "Campfire", type: "Node2D", note: "Nguồn lửa bập bùng tại góc bản đồ" },
        { indent: 1, name: "FireAudio", type: "AudioStreamPlayer2D", note: "Inspector: Bus = 'SFX' | Max Distance = 800" },
        { indent: 0, name: "MusicPlayer", type: "AudioStreamPlayer", note: "Inspector: Bus = 'BGM' (Âm lượng phẳng toàn game)" }
      ],
      sections: [
        {
          heading: "1. AudioStreamPlayer vs AudioStreamPlayer2D",
          bodyHtml: `<p>Godot phân tách rõ âm thanh toàn cục và âm thanh theo không gian tọa độ:</p>
          <ul>
            <li><code class="inline">AudioStreamPlayer</code>: Âm lượng đồng đều 100% ở mọi nơi trên bản đồ. Chỉ dùng cho <strong>Nhạc nền (BGM)</strong> và âm thanh nút bấm giao diện UI.</li>
            <li><code class="inline">AudioStreamPlayer2D</code>: Phát ra âm thanh tại đúng vị trí Node trong thế giới game! Khi Camera/Player tiến lại gần đống lửa hay thác nước, âm thanh tự động to lên và nghiêng loa Trái/Phải (<code class="inline">panning</code>); càng ra xa tới <code class="inline">max_distance</code> càng nhỏ dần rồi tắt hẳn.</li>
          </ul>`
        },
        {
          heading: "2. Quy trình tạo Audio Bus (Master / BGM / SFX) trong Godot Editor",
          bodyHtml: `<ol>
            <li>Nhấn vào tab <strong>Audio</strong> nằm ở thanh công cụ dưới cùng màn hình Godot Editor.</li>
            <li>Bấm nút <strong>Add Bus</strong> để thêm 2 kênh mới nằm bên phải Master: đặt tên chuẩn là <code class="inline">BGM</code> và <code class="inline">SFX</code> (đảm bảo cột Send của cả hai đều trỏ về <code class="inline">Master</code>).</li>
            <li>Bạn có thể bấm <strong>Add Effect</strong> trên một Bus để thêm bộ lọc vang vọng <em>Reverb</em> (trong hang động) hay <em>LowPassFilter</em> (dưới nước) hoàn toàn trực quan!</li>
            <li>Chọn từng Node âm thanh trong Scene -> ở Inspector mục <strong>Bus</strong> đổi sang <code class="inline">BGM</code> hoặc <code class="inline">SFX</code>.</li>
          </ol>`
        },
        {
          heading: "3. Đổi Decibel cho thanh trượt UI & Biến tấu Pitch chống nhàm tai",
          bodyHtml: `<p>Bộ trộn âm thanh của Godot nhận đơn vị logarit <strong>Decibel (dB)</strong> từ khoảng <code class="inline">-80dB</code> (im lặng) tới <code class="inline">0dB</code> (tối đa). Vì thanh trượt Settings UI kéo tuyến tính từ <code class="inline">0.0</code> tới <code class="inline">1.0</code>, luôn chuyển đổi qua hàm có sẵn <strong><code class="inline">linear_to_db()</code></strong>.</p>
          <p>Ngoài ra, với tiếng bước chân hoặc tiếng vung kiếm lặp lại nhiều lần, hãy random nhẹ <code class="inline">$SFX.pitch_scale = randf_range(0.9, 1.1)</code> trước khi gọi <code class="inline">play()</code> để tai người chơi luôn thấy tự nhiên!</p>`,
          code: `func set_bus_volume(bus_name: String, linear_val: float) -> void:
\tvar idx: int = AudioServer.get_bus_index(bus_name)
\tif idx >= 0:
\t\tAudioServer.set_bus_volume_db(idx, linear_to_db(clamp(linear_val, 0.0, 1.0)))
\t\tAudioServer.set_bus_mute(idx, linear_val <= 0.001)`
        }
      ],
      commonBug: {
        title: "Xóa ngay viên đạn (queue_free) khi AudioStreamPlayer2D là con vừa mới play()",
        detail: "Xóa Node cha sẽ tiêu diệt luôn AudioStreamPlayer2D con khiến âm thanh tắt phụt! Hãy ẩn hình + tắt va chạm trước rồi await $HitSFX.finished mới gọi queue_free()."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Viết hàm điều chỉnh âm lượng kênh <code class=\"inline\">apply_audio_settings(sfx_linear, bgm_linear)</code>: lấy chỉ số kênh bằng <code class=\"inline\">AudioServer.get_bus_index()</code> và cập nhật âm lượng cho cả hai kênh <code class=\"inline\">\"SFX\"</code> và <code class=\"inline\">\"BGM\"</code> bằng <code class=\"inline\">AudioServer.set_bus_volume_db()</code> kết hợp hàm chuyển đổi <code class=\"inline\">linear_to_db()</code>; sau đó đặt <code class=\"inline\">$JumpSFX.bus = \"SFX\"</code> và gọi <code class=\"inline\">$JumpSFX.play()</code> nếu <code class=\"inline\">sfx_linear > 0.0</code>. Trong <code class=\"inline\">_ready()</code> hãy chạy thử với <code class=\"inline\">sfx_linear = 0.5</code> và <code class=\"inline\">bgm_linear = 0.25</code>.",
        starterCode: `extends Node2D\n\nfunc _ready():\n\tapply_audio_settings(0.5, 0.25)\n\nfunc apply_audio_settings(sfx_linear, bgm_linear):\n\tpass`,
        hint: "linear_to_db(0.5) ≈ -6.02 dB. Gọi AudioServer.get_bus_index(\"SFX\") rồi AudioServer.set_bus_volume_db(idx, linear_to_db(sfx_linear)).",
        solution: `extends Node2D\n\nfunc _ready():\n\tapply_audio_settings(0.5, 0.25)\n\nfunc apply_audio_settings(sfx_linear, bgm_linear):\n\tvar sfx_idx = AudioServer.get_bus_index("SFX")\n\tvar bgm_idx = AudioServer.get_bus_index("BGM")\n\tAudioServer.set_bus_volume_db(sfx_idx, linear_to_db(sfx_linear))\n\tAudioServer.set_bus_volume_db(bgm_idx, linear_to_db(bgm_linear))\n\t$JumpSFX.bus = "SFX"\n\tif sfx_linear > 0.0:\n\t\t$JumpSFX.play()`,
        simConfig: {},
        tests: [
          { label: "Đã chuyển đổi sang dB và cập nhật cả kênh SFX (-6dB) & BGM (-12dB)", check: (r) => Math.abs(r.audioBuses.SFX - (-6.02)) < 0.2 && Math.abs(r.audioBuses.BGM - (-12.04)) < 0.2 },
          { label: "$JumpSFX đặt đúng bus = 'SFX' và đã gọi play()", check: (r) => r.mockNodes.get("$JumpSFX") && r.mockNodes.get("$JumpSFX").bus === "SFX" && r.callsLog.some(c => c.includes("JumpSFX.play")) }
        ]
      },
        {
          title: "Bài tập 2: Chỉnh 2 kênh BGM/SFX & Random Pitch bước chân",
          stageType: "audio_bus",
          prompt: "Viết hàm <code class=\"inline\">configure_audio()</code> đặt âm lượng <code class=\"inline\">BGM</code> = <code class=\"inline\">linear_to_db(0.5)</code>, <code class=\"inline\">SFX</code> = <code class=\"inline\">linear_to_db(0.25)</code> qua <code class=\"inline\">AudioServer.set_bus_volume_db()</code>, và chỉnh <code class=\"inline\">$StepSFX.pitch_scale = 1.1</code> rồi gọi <code class=\"inline\">$StepSFX.play()</code>.",
          starterCode: `extends Node2D\n\nfunc _ready():\n\tconfigure_audio()\n\nfunc configure_audio():\n\tpass`,
          hint: "AudioServer.set_bus_volume_db(AudioServer.get_bus_index(\"BGM\"), linear_to_db(0.5))\nAudioServer.set_bus_volume_db(AudioServer.get_bus_index(\"SFX\"), linear_to_db(0.25))\n$StepSFX.pitch_scale = 1.1\n$StepSFX.play()",
          solution: `extends Node2D\n\nfunc _ready():\n\tconfigure_audio()\n\nfunc configure_audio():\n\tAudioServer.set_bus_volume_db(AudioServer.get_bus_index("BGM"), linear_to_db(0.5))\n\tAudioServer.set_bus_volume_db(AudioServer.get_bus_index("SFX"), linear_to_db(0.25))\n\t$StepSFX.pitch_scale = 1.1\n\t$StepSFX.play()`,
          simConfig: {},
          tests: [
            { label: "Bus BGM giảm về ~-6.0 dB và SFX giảm về ~-12.0 dB", check: (r) => Math.abs((r.audioBuses.BGM ?? 0) - (-6.02)) < 0.5 && Math.abs((r.audioBuses.SFX ?? 0) - (-12.04)) < 0.5 },
            { label: "$StepSFX đặt pitch_scale = 1.1 và gọi play()", check: (r) => r.mockNodes.get("$StepSFX")?.pitch_scale === 1.1 && r.callsLog.some(c => c.includes("StepSFX.play")) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Trong Godot Editor, bạn mở bảng nào để tạo thêm các kênh BGM, SFX hoặc gắn hiệu ứng Reverb?",
          options: ["Tab Audio ở dock dưới cùng màn hình Editor", "Tab Node -> Signals", "Inspector của Camera2D"],
          correctIndex: 0,
          explanation: "Dock Audio ở đáy Editor quản lý toàn bộ Audio Bus Layout mặc định."
        },
        {
          question: "Vì sao khi nối thanh kéo âm lượng (HSlider từ 0.0 đến 1.0) với AudioServer cần dùng hàm linear_to_db()?",
          options: ["Vì tai người và AudioServer đo âm lượng theo thang logarit Decibel (-80dB tới 0dB)", "Để đổi từ file .mp3 sang .wav", "Để tăng tốc độ phát nhạc"],
          correctIndex: 0,
          explanation: "Nếu gán thẳng giá trị 0.5 vào volume_db thì âm lượng gần như không đổi; thang tuyến tính 0..1 phải chuyển qua linear_to_db()."
        },
        {
          question: "Mẹo đơn giản nhất để 100 tiếng bước chân hoặc tiếng bắn súng không bị nghe đều đều nhàm chán là gì?",
          options: ["Thay đổi nhẹ pitch_scale ngẫu nhiên (VD randf_range(0.92, 1.08)) trước mỗi lần play()", "Tạo 100 Node AudioStreamPlayer2D giống nhau", "Tăng max_distance lên 99999"],
          correctIndex: 0,
          explanation: "Biến thiên pitch nhẹ tạo sự tự nhiên chân thực cho hiệu ứng lặp lại."
        }
      ]
    },

    // ================= COURSE 5: UI & HUD =================
    {
      id: "B21", num: 21, courseId: "c-ui-hud",
      partTitle: "Khóa con: Control, Anchors & Containers",
      title: "Control Nodes: Anchors, Center, Panel & MarginContainer",
      subtitle: "Thiết kế giao diện tự động căn chỉnh đẹp trên mọi tỉ lệ màn hình.",
      whatYouLearn: "Anchor Presets, cách lồng ghép CenterContainer -> PanelContainer -> MarginContainer -> VBoxContainer / HBoxContainer / GridContainer và Size Flags.",
      whyItMatters: "Không bao giờ bị vỡ nút bấm hay cắt mất chữ khi chuyển từ màn hình 16:9 sang Ultrawide hay điện thoại.",
      simulatorId: "ui_anchors",
      sceneTree: [
        { indent: 0, name: "MainMenu", type: "Control", note: "Anchor Preset: Full Rect" },
        { indent: 1, name: "CenterContainer", type: "CenterContainer", note: "Tự căn giữa toàn bộ bảng Menu" },
        { indent: 2, name: "PanelContainer", type: "PanelContainer", note: "Khung nền tự co giãn ôm khít nội dung" },
        { indent: 3, name: "MarginContainer", type: "MarginContainer", note: "Theme Overrides -> Constants: 24px lề trong" },
        { indent: 4, name: "VBoxContainer", type: "VBoxContainer", note: "Xếp các Button theo cột dọc" }
      ],
      sections: [
        {
          heading: "1. Hiểu Anchor Presets để UI không bao giờ vỡ khung hình",
          bodyHtml: `<p>Thế giới Node <code class="inline">Control</code> (màu xanh lá trong Scene Tree) không dùng tọa độ cố định đơn thuần mà Neo (<strong>Anchor</strong>) vị trí tương đối theo phần trăm cạnh của khung cha.</p>
          <p>Trên thanh công cụ phía trên Viewport khi chọn Node Control, biểu tượng hình chữ thập xanh dương (<strong>Anchor Presets</strong>) cho phép bạn bấm 1 click để ghim <strong>Full Rect</strong> (phủ kín toàn màn hình), <strong>Top-Left</strong> (thanh máu góc trên trái), hoặc <strong>Center</strong> (bảng thông báo chính giữa dù người chơi mở cửa sổ 1280x720 hay màn hình 4K)!</p>`
        },
        {
          heading: "2. Bộ tứ Container vàng trong mọi giao diện chuyên nghiệp",
          bodyHtml: `<p>Đừng bao giờ tự đặt tọa độ từng nút bằng tay! Hãy lồng các Container từ ngoài vào trong để Godot tự động tính toán lề và khoảng cách chuẩn pixel:</p>
          <ul>
            <li><code class="inline">CenterContainer</code>: Ép toàn bộ nhánh con nằm cân đối chính giữa màn hình.</li>
            <li><code class="inline">PanelContainer</code>: Vẽ hộp nền (StyleBox) và tự động phình to/thu nhỏ vừa khít theo nội dung con nằm bên trong.</li>
            <li><code class="inline">MarginContainer</code>: Tạo đệm lề 4 phía (<code class="inline">Theme Overrides -> Constants</code>) để chữ và nút không dính sát vào viền khung.</li>
            <li><code class="inline">VBoxContainer</code> / <code class="inline">HBoxContainer</code> / <code class="inline">GridContainer</code>: Tự xếp hàng loạt Button, Label thẳng tắp theo hàng dọc, ngang hoặc bảng lưới nhiều cột.</li>
          </ul>`
        },
        {
          heading: "3. Custom Minimum Size, Container Sizing & Unique Name (%)",
          bodyHtml: `<p>Một lỗi phổ biến của người mới là kéo thả mở rộng nút bên trong <code class="inline">VBoxContainer</code> rồi thắc mắc sao nó tự co lại như cũ — nguyên nhân là Container nắm toàn quyền quyết định kích thước con! Muốn ép kích thước tối thiểu cho nút, hãy chỉnh mục <strong>Layout -> Custom Minimum Size</strong> (ví dụ <code class="inline">x = 220, y = 48</code>) và tích bật <strong>Container Sizing -> Expand</strong> khi muốn chia đều khoảng trống.</p>`,
          code: `extends Control

# Dung Unique Name (%PlayButton) de di chuyen nut trong cay UI ma khong dut duong dan
@onready var play_btn: Button = %PlayButton

func _ready() -> void:
\tplay_btn.pressed.connect(_on_play_pressed)

func _on_play_pressed() -> void:
\tget_tree().change_scene_to_file("res://scenes/world.tscn")`
        }
      ],
      commonBug: {
        title: "Kéo thả vị trí bằng tay cho các nút nằm bên trong BoxContainer",
        detail: "Container tự động ghi đè position & size của con! Muốn nút to hơn, hãy chỉnh Layout -> Custom Minimum Size và Container Sizing (Expand/Fill)."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng hàm cập nhật giao diện danh sách cửa hàng <code class=\"inline\">refresh_shop_ui(item_name, price, gold)</code> (gọi trong <code class=\"inline\">_ready()</code> với <code class=\"inline\">\"Kiem Lua\", 120, 90</code>): gán tiêu đề <code class=\"inline\">$ItemLabel.text</code> thành tên món đồ; đặt chữ nút mua <code class=\"inline\">$BuyButton.text</code> là <code class=\"inline\">\"Mua: \" + str(price)</code>; nếu <code class=\"inline\">gold < price</code> thì khóa nút mua (<code class=\"inline\">$BuyButton.disabled = true</code>) và đổi màu nhãn giá <code class=\"inline\">$PriceLabel.modulate</code> sang đỏ <code class=\"inline\">Color(1, 0.4, 0.4, 1)</code>, ngược lại mở khóa nút mua và đặt màu trắng.",
        starterCode: `extends Control\n\nfunc _ready():\n\trefresh_shop_ui("Kiem Lua", 120, 90)\n\nfunc refresh_shop_ui(item_name, price, gold):\n\tpass`,
        hint: "Cập nhật $ItemLabel.text, $BuyButton.text = \"Mua: \" + str(price), kiểm tra if gold < price để đặt $BuyButton.disabled = true và $PriceLabel.modulate.",
        solution: `extends Control\n\nfunc _ready():\n\trefresh_shop_ui("Kiem Lua", 120, 90)\n\nfunc refresh_shop_ui(item_name, price, gold):\n\t$ItemLabel.text = item_name\n\t$BuyButton.text = "Mua: " + str(price)\n\tif gold < price:\n\t\t$BuyButton.disabled = true\n\t\t$PriceLabel.modulate = Color(1, 0.4, 0.4, 1)\n\telse:\n\t\t$BuyButton.disabled = false\n\t\t$PriceLabel.modulate = Color(1, 1, 1, 1)`,
        simConfig: {},
        tests: [
          { label: "$ItemLabel.text = 'Kiem Lua' và $BuyButton.text = 'Mua: 120'", check: (r) => r.mockNodes.get("$ItemLabel")?.text === "Kiem Lua" && r.mockNodes.get("$BuyButton")?.text === "Mua: 120" },
          { label: "Khi thiếu vàng (90 < 120), $BuyButton.disabled = true và $PriceLabel đổi đỏ", check: (r) => r.mockNodes.get("$BuyButton")?.disabled === true && r.mockNodes.get("$PriceLabel")?.modulate.g < 0.5 }
        ]
      },
        {
          title: "Bài tập 2: Nối nút Unique Name %PlayButton chuyển sang màn World",
          stageType: "ui_hud",
          prompt: "Trong <code class=\"inline\">_ready()</code> của MainMenu: nối <code class=\"inline\">%PlayButton.pressed.connect(_on_play_pressed)</code>, rồi giả lập bấm nút bằng <code class=\"inline\">%PlayButton.pressed.emit()</code>. Trong <code class=\"inline\">_on_play_pressed()</code> gọi <code class=\"inline\">get_tree().change_scene_to_file(\"res://scenes/world.tscn\")</code>.",
          starterCode: `extends Control\n\nfunc _ready():\n\tpass\n\nfunc _on_play_pressed():\n\tpass`,
          hint: "%PlayButton.pressed.connect(_on_play_pressed)\n%PlayButton.pressed.emit()\nTrong _on_play_pressed(): get_tree().change_scene_to_file(\"res://scenes/world.tscn\")",
          solution: `extends Control\n\nfunc _ready():\n\t%PlayButton.pressed.connect(_on_play_pressed)\n\t%PlayButton.pressed.emit()\n\nfunc _on_play_pressed():\n\tget_tree().change_scene_to_file("res://scenes/world.tscn")`,
          simConfig: {},
          tests: [
            { label: "Đã kết nối %PlayButton.pressed qua .connect()", check: (r) => r.callsLog.some(c => c.includes("PlayButton.pressed.connect")) },
            { label: "Đã chuyển cảnh tới res://scenes/world.tscn", check: (r) => r.callsLog.some(c => c.includes("res://scenes/world.tscn")) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Container nào giúp tạo khoảng đệm (padding) 20px xung quanh một cột nút nằm bên trong PanelContainer?",
          options: ["MarginContainer", "CenterContainer", "CanvasLayer"],
          correctIndex: 0,
          explanation: "MarginContainer đẩy các node con lùi vào trong theo 4 lề margin_left/top/right/bottom."
        },
        {
          question: "Khi muốn 1 PanelContainer tự động co giãn ôm khít toàn bộ nội dung con và luôn nằm giữa màn hình, cấu trúc cây nào đúng nhất?",
          options: ["CenterContainer -> PanelContainer -> MarginContainer -> VBoxContainer", "VBoxContainer -> CenterContainer -> Node2D", "Panel -> Sprite2D"],
          correctIndex: 0,
          explanation: "Đây là mẫu cấu trúc UI chuẩn trong hầu hết các dự án của GDQuest."
        },
        {
          question: "Để một khung Control nền phủ toàn màn hình không chặn thao tác click chuột vào nhân vật game bên dưới, bạn đặt Mouse -> Filter thành gì?",
          options: ["Stop", "Ignore", "Disabled"],
          correctIndex: 1,
          explanation: "Mouse Filter = Ignore cho phép sự kiện chuột đi xuyên qua lớp Control vô hình."
        }
      ]
    },

    {
      id: "B22", num: 22, courseId: "c-ui-hud",
      partTitle: "Khóa con: CanvasLayer HUD & Process Mode",
      title: "CanvasLayer HUD, ProgressBar & Pause Menu chuẩn Editor",
      subtitle: "Giữ thanh máu dính góc màn hình và xử lý đóng băng/tiếp tục game đúng cách.",
      whatYouLearn: "Cấu hình CanvasLayer tách khỏi Camera2D, thiết lập Process -> Mode = Always trên PauseMenu trong Godot Inspector, cập nhật ProgressBar mượt với Tween và bắt phím ESC bằng _unhandled_input.",
      whyItMatters: "Tránh lỗi bấm ESC xong màn hình Pause hiện lên nhưng toàn bộ nút Tiếp Tục bị đóng băng theo thế giới game!",
      simulatorId: "hud_pause_lab",
      sceneTree: [
        { indent: 0, name: "GameHUD", type: "CanvasLayer", note: "Layer = 1 (Luôn nằm trên thế giới 2D)" },
        { indent: 1, name: "HPBar", type: "ProgressBar", note: "Anchor: Top-Left" },
        { indent: 1, name: "PauseMenu", type: "Control", note: "Inspector -> Node -> Process -> Mode = Always" }
      ],
      sections: [
        {
          heading: "1. Vì sao HUD bắt buộc phải đặt trong CanvasLayer?",
          bodyHtml: `<p>Nếu bạn thả thanh máu (<code class="inline">ProgressBar</code>) trực tiếp dưới gốc màn chơi <code class="inline">World</code>, ngay khi <code class="inline">Camera2D</code> đi theo nhân vật sang phải thì thanh máu đứng lại ngoài màn hình và trôi mất! Đặt giao diện làm con của Node <strong><code class="inline">CanvasLayer</code></strong> (<code class="inline">Layer = 1</code>) giúp nó nổi cố định trên mặt kính camera, đồng thời miễn nhiễm với màu tối của <code class="inline">CanvasModulate</code>.</p>`
        },
        {
          heading: "2. Hiểu 4 giá trị Process Mode trong Inspector",
          bodyHtml: `<p>Khi gọi <code class="inline">get_tree().paused = true</code>, toàn bộ cây Node mặc định sẽ đóng băng. Để chọn lọc thứ gì dừng và thứ gì vẫn chạy (như Pause Menu, nút Resume, nhạc nền êm dịu), hãy chọn Node -> kéo xuống dưới cùng Inspector phần <strong>Node -> Process -> Mode</strong>:</p>
          <ul>
            <li><strong>Inherit (mặc định):</strong> Nghe theo cài đặt của Node Cha trực tiếp.</li>
            <li><strong>Pausable:</strong> Dừng hẳn khi <code class="inline">paused == true</code> (dùng cho Player, Quái vật, Đạn).</li>
            <li><strong>When Paused:</strong> Chỉ hoạt động trong lúc game đang tạm dừng!</li>
            <li><strong>Always:</strong> Chạy bất kể game có đang Pause hay không (chuẩn cho <code class="inline">GameHUD</code> / <code class="inline">PauseMenu</code> lắng nghe phím ESC).</li>
          </ul>`
        },
        {
          heading: "3. Viết nút Pause/Resume & Thanh máu mượt bằng Tween",
          bodyHtml: `<p>Nếu người chơi bị trừ 30 máu, đừng chỉ gán cứng <code class="inline">value = new_hp</code> trông hơi khô — hãy nối một <code class="inline">create_tween().tween_property(hp_bar, "value", new_hp, 0.2)</code> để thanh máu trượt êm mượt!</p>`,
          code: `extends CanvasLayer

func _ready() -> void:
\t# Bat Always cho PauseMenu de nut Tiep Tuc & phim ESC khong bi dong bang
\t$PauseMenu.process_mode = Node.PROCESS_MODE_ALWAYS
\t$PauseMenu.visible = false

func _unhandled_input(event: InputEvent) -> void:
\tif event.is_action_pressed("ui_cancel"):
\t\ttoggle_pause()

func toggle_pause() -> void:
\tvar next_paused: bool = not get_tree().paused
\tget_tree().paused = next_paused
\t$PauseMenu.visible = next_paused`
        }
      ],
      commonBug: {
        title: "Cả game lẫn Pause Menu đều đơ cứng không nhấn ESC lần 2 được",
        detail: "Do script chứa hàm toggle_pause() đang nằm trên một Node có Process Mode = Inherit/Pausable nên bị đóng băng ngay khi paused = true!"
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng bộ điều khiển Pause & Thanh máu cho <code class=\"inline\">GameHUD</code>: viết hàm <code class=\"inline\">set_health_smooth(new_hp)</code> dùng <code class=\"inline\">create_tween()</code> chuyển giá trị <code class=\"inline\">$HPBar.value</code> tới <code class=\"inline\">new_hp</code> trong 0.25s; và hàm <code class=\"inline\">toggle_pause()</code> đảo ngược trạng thái <code class=\"inline\">get_tree().paused</code> rồi đồng bộ <code class=\"inline\">$PauseMenu.visible</code> theo trạng thái đó. Trong <code class=\"inline\">_ready()</code>, đặt <code class=\"inline\">$PauseMenu.process_mode = Node.PROCESS_MODE_ALWAYS</code>, gọi <code class=\"inline\">set_health_smooth(65)</code> và gọi <code class=\"inline\">toggle_pause()</code> một lần.",
        starterCode: `extends CanvasLayer\n\nfunc _ready():\n\t# Thiet lap process_mode cho $PauseMenu, goi set_health_smooth(65) va toggle_pause()\n\tpass\n\nfunc set_health_smooth(new_hp):\n\tpass\n\nfunc toggle_pause():\n\tpass`,
        hint: "$PauseMenu.process_mode = Node.PROCESS_MODE_ALWAYS. Trong set_health_smooth: create_tween().tween_property($HPBar, \"value\", new_hp, 0.25). Trong toggle_pause: var p = not get_tree().paused; get_tree().paused = p; $PauseMenu.visible = p.",
        solution: `extends CanvasLayer\n\nfunc _ready():\n\t$PauseMenu.process_mode = Node.PROCESS_MODE_ALWAYS\n\tset_health_smooth(65)\n\ttoggle_pause()\n\nfunc set_health_smooth(new_hp):\n\tvar tw = create_tween()\n\ttw.tween_property($HPBar, "value", new_hp, 0.25)\n\nfunc toggle_pause():\n\tvar p = not get_tree().paused\n\tget_tree().paused = p\n\t$PauseMenu.visible = p`,
        simConfig: {},
        tests: [
          { label: "$PauseMenu đặt process_mode = PROCESS_MODE_ALWAYS (3)", check: (r) => r.mockNodes.get("$PauseMenu")?.process_mode === 3 },
          { label: "Đã tween thuộc tính value của $HPBar", check: (r) => r.callsLog.includes("tween_property(\"value\")") },
          { label: "toggle_pause() bật get_tree().paused = true và $PauseMenu.visible = true", check: (r) => r.mockNodes.get("$PauseMenu")?.visible === true }
        ]
      },
        {
          title: "Bài tập 2: Thanh máu ProgressBar trượt mượt bằng Tween",
          stageType: "ui_hud",
          prompt: "Cho <code class=\"inline\">var hp = 100</code>. Viết hàm <code class=\"inline\">take_hit(dmg)</code> trừ <code class=\"inline\">hp = max(0, hp - dmg)</code>, gán <code class=\"inline\">$HPBar.value = hp</code> và chạy <code class=\"inline\">create_tween().tween_property($HPBar, \"value\", hp, 0.2)</code>. Gọi <code class=\"inline\">take_hit(35)</code> trong <code class=\"inline\">_ready()</code>.",
          starterCode: `extends CanvasLayer\n\nvar hp: int = 100\n\nfunc _ready():\n\ttake_hit(35)\n\nfunc take_hit(dmg):\n\tpass`,
          hint: "hp = max(0, hp - dmg)\n$HPBar.value = hp\ncreate_tween().tween_property($HPBar, \"value\", hp, 0.2)",
          solution: `extends CanvasLayer\n\nvar hp: int = 100\n\nfunc _ready():\n\ttake_hit(35)\n\nfunc take_hit(dmg):\n\thp = max(0, hp - dmg)\n\t$HPBar.value = hp\n\tcreate_tween().tween_property($HPBar, "value", hp, 0.2)`,
          simConfig: {},
          tests: [
            { label: "$HPBar.value cập nhật đúng bằng 65", check: (r) => r.env.hp === 65 && r.mockNodes.get("$HPBar")?.value === 65 },
            { label: "Đã tạo Tween cho thuộc tính value", check: (r) => r.callsLog.some(c => c.includes("tween_property(\"value\")")) }
          ]
        }
      ],
      quizzes: [
        {
          question: "Giá trị nào của Process -> Mode giúp PauseMenu vẫn nhận bấm chuột khi thế giới game đang bị tạm dừng?",
          options: ["Pausable", "Always (hoặc When Paused)", "Disabled"],
          correctIndex: 1,
          explanation: "Always hoặc When Paused giữ cho Node PauseMenu tiếp tục chạy bất chấp get_tree().paused = true."
        },
        {
          question: "Lý do đặt toàn bộ HUD vào trong CanvasLayer thay vì để trực tiếp dưới Node2D World là gì?",
          options: ["CanvasLayer cố định theo màn hình thiết bị, không trôi tuột theo Camera2D", "CanvasLayer tự tăng FPS lên 120", "ProgressBar không chạy nếu không có CanvasLayer"],
          correctIndex: 0,
          explanation: "CanvasLayer tách hệ tọa độ màn hình khỏi hệ tọa độ thế giới game."
        },
        {
          question: "Để nhấn phím ESC tạm dừng game mà không bị nhầm với lúc người chơi đang gõ chữ vào ô nhập liệu LineEdit, nên bắt input trong hàm nào?",
          options: ["_unhandled_input(event)", "_ready()", "_draw()"],
          correctIndex: 0,
          explanation: "UI xử lý phím trước trong _gui_input; chỉ những phím chưa bị UI tiêu thụ mới đi xuống _unhandled_input()."
        }
      ]
    },

    // ================= COURSE 6: ADVANCED 2D ARCHITECTURE =================
    {
      id: "B23", num: 23, courseId: "c-architecture",
      partTitle: "Khóa con: State Machine, Resource & Save/Load",
      title: "Finite State Machine (FSM) bằng Node tách biệt",
      subtitle: "Thoát khỏi địa ngục hàng chục biến cờ boolean chồng chéo trên Player.",
      whatYouLearn: "Cấu trúc StateMachine quản lý các Node State con (Idle, Run, Jump, Dash, Attack), vòng đời enter() / exit() / physics_update(delta) và chuyển trạng thái an toàn.",
      whyItMatters: "Là kiến trúc chuẩn khi nhân vật có từ 4 kỹ năng trở lên, dễ bảo trì và thêm chiêu mới không làm hỏng chiêu cũ.",
      simulatorId: "fsm_visualizer",
      sceneTree: [
        { indent: 0, name: "Player", type: "CharacterBody2D", note: "Sở hữu biến velocity & dữ liệu chung" },
        { indent: 1, name: "StateMachine", type: "Node", note: "Chỉ gọi update trên current_state" },
        { indent: 2, name: "Idle", type: "Node", note: "Trạng thái đứng yên" },
        { indent: 2, name: "Run", type: "Node", note: "Trạng thái chạy" },
        { indent: 2, name: "Dash", type: "Node", note: "Trạng thái lướt" }
      ],
      sections: [
        {
          heading: "1. Vì sao cần State Machine thay cho chục biến cờ Boolean?",
          bodyHtml: `<p>Khi bắt đầu làm game, nhiều người viết nhân vật bằng hàng loạt biến cờ kiểu <code class="inline">is_jumping</code>, <code class="inline">is_dashing</code>, <code class="inline">is_attacking</code>, <code class="inline">is_hurt</code>, <code class="inline">is_climbing</code>. Chỉ cần thêm kỹ năng mới, hàng chục câu <code class="inline">if not is_dashing and not is_hurt...</code> chồng chéo gây ra bug nhân vật vừa nằm bệt ăn đòn vừa vung kiếm lướt trên không!</p>
          <p><strong>Finite State Machine (FSM)</strong> giải quyết triệt để vấn đề này bằng nguyên tắc: <em>Tại bất kỳ thời điểm nào, nhân vật chỉ ở TRONG DUY NHẤT MỘT TRẠNG THÁI hợp lệ!</em></p>`
        },
        {
          heading: "2. Kiến trúc Node StateMachine & Vòng đời State",
          bodyHtml: `<p>Có hai cách cài FSM phổ biến trong Godot: gọn nhẹ bằng <code class="inline">enum State</code> trong 1 file (cho nhân vật đơn giản/quái nhỏ), hoặc chuyên nghiệp bằng <strong>Node con tách biệt</strong> dưới một Node quản lý <code class="inline">StateMachine</code> (dễ mở rộng cho Boss nhiều chiêu thức). Mỗi Node State có 3 hàm vòng đời cố định:</p>
          <ul>
            <li><code class="inline">enter()</code>: Chạy 1 lần duy nhất khi vừa bước vào trạng thái (phát animation mới, bật hitbox, set timer).</li>
            <li><code class="inline">physics_update(delta)</code>: Chạy mỗi tick vật lý khi trạng thái này đang kích hoạt.</li>
            <li><code class="inline">exit()</code>: Chạy 1 lần khi chuẩn bị rời sang trạng thái khác (tắt bụi chân, tắt hitbox kiếm, dọn hiệu ứng thừa).</li>
          </ul>`
        },
        {
          heading: "3. Quy tắc chuyển trạng thái an toàn transition_to()",
          bodyHtml: `<p>Lưu ý hai điều sống còn để FSM không lỗi: <strong>(1)</strong> Tuyệt đối không đặt logic di chuyển vào <code class="inline">_physics_process()</code> của từng Node State con (nếu không cả 10 State chạy đè lên nhau — chỉ duy nhất <code class="inline">StateMachine</code> chạy rồi gọi <code class="inline">current_state.physics_update(delta)</code>). <strong>(2)</strong> Nếu <code class="inline">next_state == current_state</code> phải <code class="inline">return</code> ngay để animation không bị reset về frame 0 mỗi nhịp!</p>`,
          code: `# StateMachine.gd
extends Node

var states: Dictionary = {}
var current_state: Node = null

func transition_to(next_name: String) -> void:
\tif not states.has(next_name) or states[next_name] == current_state:
\t\treturn
\tif current_state:
\t\tcurrent_state.exit()
\tcurrent_state = states[next_name]
\tcurrent_state.enter()`
        }
      ],
      commonBug: {
        title: "Để từng Node State con tự chạy _physics_process(delta)",
        detail: "Nếu mỗi Node State tự dùng _physics_process(), cả Idle, Run lẫn Attack sẽ cùng chạy đè lên velocity mỗi frame! Chỉ duy nhất StateMachine được chạy _physics_process và chuyển tiếp vào current_state.physics_update(delta)."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Cài đặt một bộ quản lý FSM hoàn chỉnh bằng <code class=\"inline\">enum State { IDLE, RUN, JUMP, ATTACK }</code>: viết hàm <code class=\"inline\">transition_to(next_state)</code> kiểm tra nếu <code class=\"inline\">next_state != current_state</code> thì gọi <code class=\"inline\">_on_exit(current_state)</code> (tăng biến đếm <code class=\"inline\">exit_count += 1</code>), cập nhật <code class=\"inline\">current_state = next_state</code> và gọi <code class=\"inline\">_on_enter(next_state)</code> (tăng <code class=\"inline\">enter_count += 1</code>). Trong <code class=\"inline\">_ready()</code> chuyển lần lượt từ <code class=\"inline\">IDLE</code> sang <code class=\"inline\">RUN</code>, rồi thử chuyển lại sang chính <code class=\"inline\">RUN</code> (phải bị bỏ qua!), sau đó chuyển sang <code class=\"inline\">ATTACK</code>.",
        starterCode: `extends CharacterBody2D\n\nenum State { IDLE, RUN, JUMP, ATTACK }\nvar current_state: int = State.IDLE\nvar enter_count: int = 0\nvar exit_count: int = 0\n\nfunc _ready():\n\t# Chuyen IDLE -> RUN -> RUN (bo qua) -> ATTACK\n\tpass\n\nfunc transition_to(next_state):\n\tpass\n\nfunc _on_enter(s):\n\tenter_count += 1\n\nfunc _on_exit(s):\n\texit_count += 1`,
        hint: "if next_state == current_state: return. Sau đó gọi _on_exit(current_state), current_state = next_state, _on_enter(next_state).",
        solution: `extends CharacterBody2D\n\nenum State { IDLE, RUN, JUMP, ATTACK }\nvar current_state: int = State.IDLE\nvar enter_count: int = 0\nvar exit_count: int = 0\n\nfunc _ready():\n\ttransition_to(State.RUN)\n\ttransition_to(State.RUN)\n\ttransition_to(State.ATTACK)\n\nfunc transition_to(next_state):\n\tif next_state == current_state:\n\t\treturn\n\t_on_exit(current_state)\n\tcurrent_state = next_state\n\t_on_enter(next_state)\n\nfunc _on_enter(s):\n\tenter_count += 1\n\nfunc _on_exit(s):\n\texit_count += 1`,
        simConfig: {},
        tests: [
          { label: "current_state kết thúc ở State.ATTACK (3)", check: (r) => r.env.current_state === 3 },
          { label: "Chặn chuyển trùng lặp sang chính mình: enter_count == 2 và exit_count == 2", check: (r) => r.env.enter_count === 2 && r.env.exit_count === 2 }
        ]
      },
        {
          title: "Bài tập 2: Chuỗi chuyển trạng thái Nhảy -> Rơi (JUMP -> FALL)",
          stageType: "fsm_data",
          prompt: "Mở rộng chuỗi chuyển trạng thái: dùng <code class=\"inline\">transition_to(next_state)</code> để chuyển <code class=\"inline\">IDLE -&gt; JUMP -&gt; FALL</code> trong <code class=\"inline\">_ready()</code> và in ra số lần <code class=\"inline\">enter_count</code> (kết quả 2).",
          starterCode: `extends CharacterBody2D\n\nenum State { IDLE, JUMP, FALL }\nvar current_state: int = State.IDLE\nvar enter_count: int = 0\nvar exit_count: int = 0\n\nfunc _ready():\n\t# Chuyen IDLE -> JUMP -> FALL\n\tpass\n\nfunc transition_to(next_state):\n\tif next_state == current_state:\n\t\treturn\n\texit_count += 1\n\tcurrent_state = next_state\n\tenter_count += 1`,
          hint: "transition_to(State.JUMP)\ntransition_to(State.FALL)\nprint(enter_count)",
          solution: `extends CharacterBody2D\n\nenum State { IDLE, JUMP, FALL }\nvar current_state: int = State.IDLE\nvar enter_count: int = 0\nvar exit_count: int = 0\n\nfunc _ready():\n\ttransition_to(State.JUMP)\n\ttransition_to(State.FALL)\n\tprint(enter_count)\n\nfunc transition_to(next_state):\n\tif next_state == current_state:\n\t\treturn\n\texit_count += 1\n\tcurrent_state = next_state\n\tenter_count += 1`,
          simConfig: {},
          tests: [
            { label: "current_state kết thúc tại State.FALL (2)", check: (r) => r.env.current_state === 2 },
            { label: "enter_count == 2 và exit_count == 2", check: (r) => r.env.enter_count === 2 && r.env.exit_count === 2 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Trong kiến trúc FSM bằng Node, hàm nào chỉ chạy duy nhất 1 lần ngay khoảnh khắc rời khỏi trạng thái cũ?",
          options: ["exit()", "physics_update(delta)", "_ready()"],
          correctIndex: 0,
          explanation: "exit() giúp tắt các hiệu ứng như bụi chân hoặc hitbox kiếm trước khi sang trạng thái mới."
        },
        {
          question: "Tại sao StateMachine nên chặn việc transition_to(chính_state_hiện_tại)?",
          options: ["Tránh gọi liên tục enter()/exit() làm khởi động lại hoạt ảnh từ đầu mỗi frame", "Godot cấm enum trùng nhau", "Để tăng tốc GPU"],
          correctIndex: 0,
          explanation: "Nếu đang chạy RUN mà mỗi frame lại chuyển sang RUN, animation sẽ kẹt mãi ở frame 0."
        },
        {
          question: "Nếu có 10 Node State con, tại sao không nên viết logic di chuyển vào hàm _physics_process(delta) của từng Node con?",
          options: ["Vì cả 10 Node đang nằm trong cây sẽ chạy đồng thời thay vì chỉ 1 trạng thái hiện hành", "Vì Node thường không có _physics_process", "Vì tốn quá nhiều dòng code"],
          correctIndex: 0,
          explanation: "StateMachine kiểm soát việc chỉ gọi physics_update trên duy nhất current_state."
        }
      ]
    },

    {
      id: "B24", num: 24, courseId: "c-architecture",
      partTitle: "Khóa con: State Machine, Resource & Save/Load",
      title: "Custom Resource (.tres) & Thiết kế Hệ thống Inventory",
      subtitle: "Tạo khuôn mẫu dữ liệu cho hàng trăm vật phẩm, vũ khí và quái vật mà không viết lại code.",
      whatYouLearn: "Kế thừa Resource kèm class_name để tạo file .tres trong FileSystem, truyền Resource vào UI Slot và xây dựng túi đồ có cộng dồn số lượng (Stacking).",
      whyItMatters: "Chỉ cần 1 script ItemData.gd là bạn có thể tạo 50 loại kiếm, giáp, bình máu qua giao diện Inspector trực quan.",
      simulatorId: "resource_save_lab",
      sceneTree: [
        { indent: 0, name: "InventoryUI", type: "GridContainer", note: "Chứa các Slot hiển thị ItemData (.tres)" },
        { indent: 1, name: "Slot_1", type: "PanelContainer", note: "Đọc icon, title, damage từ Resource" }
      ],
      sections: [
        {
          heading: "1. Tách Dữ liệu khỏi Scene bằng Custom Resource (.tres)",
          bodyHtml: `<p>Nếu game RPG của bạn có 80 loại vũ khí và 50 bình thuốc, đừng bao giờ nhân bản 130 file <code class="inline">.tscn</code> khác nhau hay gõ mảng khổng lồ rối mắt! Trong Godot, bạn có thể tạo khuôn mẫu dữ liệu riêng bằng cách tạo một script kế thừa lớp <strong><code class="inline">Resource</code></strong> kèm dòng khai báo <strong><code class="inline">class_name ItemData</code></strong>.</p>
          <p>Nhờ từ khóa <code class="inline">class_name</code>, chỉ 1 giây sau khi lưu script, Godot Editor tự đưa loại dữ liệu <code class="inline">ItemData</code> do chính bạn định nghĩa vào danh sách tạo mới trong bảng FileSystem!</p>`
        },
        {
          heading: "2. Quy trình tạo và chỉnh sửa tệp .tres trong Godot Editor",
          bodyHtml: `<ol>
            <li>Lưu tệp <code class="inline">res://resources/item_data.gd</code> chứa các biến <code class="inline">@export</code> (tên, icon Texture2D, sát thương, số lượng tối đa mỗi ô <code class="inline">max_stack</code>).</li>
            <li>Ở cửa sổ <strong>FileSystem</strong> góc dưới trái -> chuột phải chọn <em>Create New -> Resource...</em> -> gõ tìm <code class="inline">ItemData</code> -> lưu thành <code class="inline">fire_sword.tres</code>.</li>
            <li>Bấm đúp vào <code class="inline">fire_sword.tres</code> -> bạn kéo thả ảnh Icon và gõ thông số thẳng ở bảng <strong>Inspector</strong> cực kỳ sạch sẽ!</li>
          </ol>`,
          code: `# res://resources/item_data.gd
class_name ItemData
extends Resource

@export var id: String = ""
@export var title: String = ""
@export var icon: Texture2D
@export var max_stack: int = 99
@export var power: int = 10`
        },
        {
          heading: "3. Cảnh báo bộ nhớ quan trọng: Resource mặc định dùng chung!",
          bodyHtml: `<p>Một đặc điểm cốt lõi của <code class="inline">Resource</code> trong Godot là tiết kiệm RAM bằng cách <strong>dùng chung một bản thể duy nhất</strong> cho mọi nơi tải cùng tệp <code class="inline">.tres</code>. Điều đó rất tốt cho dữ liệu tĩnh (tên, icon, sát thương gốc).</p>
          <p><strong>Nhưng cẩn thận:</strong> Nếu bạn lưu biến động như <code class="inline">durability</code> (độ bền từng thanh kiếm) trực tiếp trong <code class="inline">ItemData</code> rồi giảm nó xuống khi chém, MỌI thanh kiếm cùng loại trong túi đồ đều bị giảm độ bền theo! Hãy gọi <code class="inline">item.duplicate()</code> hoặc tách riêng số lượng/độ bền vào lớp <code class="inline">InventorySlot</code>.</p>`
        }
      ],
      commonBug: {
        title: "Chỉnh dữ liệu tạm thời trên Resource làm thay đổi luôn cả các bản sao khác",
        detail: "Resource dùng chung dữ liệu trong RAM! Nếu 1 thanh kiếm trong túi có độ bền riêng, hãy dùng resource.duplicate() hoặc lưu số lượng/độ bền ở Dictionary trong Inventory."
      },
      challenges: [
        {
          title: "Bài tập 1: Thực hành cốt lõi",

        prompt: "Xây dựng logic túi đồ hỗ trợ cộng dồn (Stack) bằng Dictionary <code class=\"inline\">var inventory = {\"potion\": 2}</code>: viết hàm <code class=\"inline\">add_item(item_id, amount, max_stack)</code> kiểm tra nếu món đồ đã có trong <code class=\"inline\">inventory</code> thì cộng thêm <code class=\"inline\">amount</code> (nhưng không vượt quá <code class=\"inline\">max_stack</code> bằng <code class=\"inline\">min()</code>); nếu chưa có thì thêm khóa mới với giá trị <code class=\"inline\">min(amount, max_stack)</code>. Viết thêm hàm <code class=\"inline\">get_total_items()</code> trả về tổng số lượng mọi món trong túi. Trong <code class=\"inline\">_ready()</code>, thêm 5 <code class=\"inline\">\"potion\"</code> (với max_stack = 5 -> kẹp tối đa thành 5) và 3 <code class=\"inline\">\"gem\"</code> (max_stack = 10), rồi lưu tổng trả về từ <code class=\"inline\">get_total_items()</code> vào <code class=\"inline\">var total_count</code>.",
        starterCode: `extends Node\n\nvar inventory: Dictionary = {"potion": 2}\nvar total_count: int = 0\n\nfunc _ready():\n\tadd_item("potion", 5, 5)\n\tadd_item("gem", 3, 10)\n\ttotal_count = get_total_items()\n\nfunc add_item(item_id, amount, max_stack):\n\tpass\n\nfunc get_total_items():\n\treturn 0`,
        hint: "Trong add_item: var cur = inventory.get(item_id, 0); inventory[item_id] = min(max_stack, cur + amount). Trong get_total_items(): duyệt for v in inventory.values(): cộng dồn rồi return.",
        solution: `extends Node\n\nvar inventory: Dictionary = {"potion": 2}\nvar total_count: int = 0\n\nfunc _ready():\n\tadd_item("potion", 5, 5)\n\tadd_item("gem", 3, 10)\n\ttotal_count = get_total_items()\n\nfunc add_item(item_id, amount, max_stack):\n\tvar cur = inventory.get(item_id, 0)\n\tinventory[item_id] = min(max_stack, cur + amount)\n\nfunc get_total_items():\n\tvar sum = 0\n\tfor v in inventory.values():\n\t\tsum += v\n\treturn sum`,
        simConfig: {},
        tests: [
          { label: "potion bị kẹp tối đa tại max_stack = 5 và thêm gem = 3", check: (r) => r.env.inventory.potion === 5 && r.env.inventory.gem === 3 },
          { label: "get_total_items() trả về tổng 8 món đồ", check: (r) => r.env.total_count === 8 && r.functions.has("get_total_items") }
        ]
      },
        {
          title: "Bài tập 2: Tạo bản sao độc lập (.duplicate()) cho Vũ khí",
          stageType: "fsm_data",
          prompt: "Khai báo khuôn dữ liệu <code class=\"inline\">var base_sword = {\"name\": \"Fire Sword\", \"durability\": 100}</code>. Trong <code class=\"inline\">_ready()</code>, viết hàm <code class=\"inline\">damage_weapon(w, loss)</code> giảm <code class=\"inline\">w[\"durability\"] -= loss</code> và áp dụng lên <code class=\"inline\">copy_sword = {\"name\": \"Fire Sword\", \"durability\": 100}</code> sao cho <code class=\"inline\">base_sword[\"durability\"]</code> vẫn giữ nguyên 100 còn <code class=\"inline\">copy_sword[\"durability\"]</code> còn 70.",
          starterCode: `extends Node\n\nvar base_sword = {"name": "Fire Sword", "durability": 100}\nvar copy_sword = {"name": "Fire Sword", "durability": 100}\n\nfunc _ready():\n\tdamage_weapon(copy_sword, 30)\n\nfunc damage_weapon(w, loss):\n\tpass`,
          hint: "w[\"durability\"] -= loss",
          solution: `extends Node\n\nvar base_sword = {"name": "Fire Sword", "durability": 100}\nvar copy_sword = {"name": "Fire Sword", "durability": 100}\n\nfunc _ready():\n\tdamage_weapon(copy_sword, 30)\n\nfunc damage_weapon(w, loss):\n\tw["durability"] -= loss`,
          simConfig: {},
          tests: [
            { label: "base_sword['durability'] nguyên vẹn bằng 100", check: (r) => r.env.base_sword && r.env.base_sword.durability === 100 },
            { label: "copy_sword['durability'] giảm còn 70", check: (r) => r.env.copy_sword && r.env.copy_sword.durability === 70 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Khi viết một script kế thừa Resource có 'class_name WeaponData', bạn nhận được lợi ích lớn nhất nào?",
          options: ["Tạo được các file .tres (lửa, băng, sét...) để chỉnh chỉ số từng món trong Inspector mà không phải nhân bản code", "Tự động tạo CollisionShape2D", "Resource có thể hiển thị trực tiếp lên màn hình như Sprite2D"],
          correctIndex: 0,
          explanation: "Custom Resource tách dữ liệu (Data) ra khỏi hành vi (Node), giúp mở rộng nội dung game cực nhanh."
        },
        {
          question: "Nếu muốn mỗi vật phẩm nhặt được có bản sao dữ liệu riêng không dính chung với file .tres gốc, bạn gọi hàm gì?",
          options: ["item_res.duplicate()", "item_res.queue_free()", "item_res.emit()"],
          correctIndex: 0,
          explanation: "duplicate() tạo một bản sao Resource độc lập trong bộ nhớ."
        },
        {
          question: "Resource có thuộc tính position hay xuất hiện trong Scene Tree không?",
          options: ["Không — Resource chỉ là gói dữ liệu/tài nguyên thuần túy (như Texture, AudioStream, ItemData)", "Có, giống hệt Node2D", "Chỉ có trong 3D"],
          correctIndex: 0,
          explanation: "Node sống trong Scene Tree và có vòng đời _process; Resource chỉ chứa dữ liệu và được Node sử dụng."
        }
      ]
    }
  ];

  global.LESSONS_PART2 = LESSONS_PART2;
})(window);
