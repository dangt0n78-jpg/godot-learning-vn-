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
          heading: "Khi nào dùng AnimatedSprite2D vs AnimationPlayer?",
          bodyHtml: `<p>Quan sát thanh Timeline bên phải: <code class="inline">AnimatedSprite2D</code> chỉ đổi ảnh từng khung; trong khi <code class="inline">AnimationPlayer</code> thêm được nhiều Track song song (Track 1 đổi frame ảnh, Track 2 bật <code class="inline">Hitbox.disabled = false</code> đúng ở 0.4s–0.7s, Track 3 gọi hàm phát âm thanh).</p>`,
          code: `@onready var sprite: AnimatedSprite2D = $AnimatedSprite2D
@onready var anim_player: AnimationPlayer = $AnimationPlayer

func update_move_anim(dir_x: float) -> void:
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
      challenge: {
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
          heading: "Vượt ra ngoài tween_property(): Parallel, Interval, Callback & Kill",
          bodyHtml: `<p>Mặc định các bước của <code class="inline">Tween</code> chạy <strong>tuần tự</strong> (xong bước 1 mới tới bước 2). Muốn vừa phóng to vừa đổi màu cùng lúc, hãy bật <code class="inline">set_parallel(true)</code> rồi nối <code class="inline">chain()</code> hoặc <code class="inline">tween_callback(queue_free)</code> ở cuối!</p>`,
          code: `var flash_tween: Tween

func play_hit_tween() -> void:
\tif flash_tween and flash_tween.is_valid():
\t\tflash_tween.kill() # Huy tween cu tranh giat cuc!
\tflash_tween = create_tween().set_parallel(true)
\tflash_tween.tween_property(self, "scale", Vector2(1.25, 0.8), 0.1)
\tflash_tween.tween_property(self, "modulate", Color(1, 0.4, 0.4, 1), 0.1)
\tflash_tween.chain().tween_interval(0.05)
\tflash_tween.chain().tween_callback(_on_hit_finished)`
        },
        {
          heading: "AnimationTree StateMachine",
          bodyHtml: `<p>Trong Inspector của <code class="inline">AnimationTree</code>: gắn <code class="inline">Anim Player</code> tới AnimationPlayer thật, đặt <code class="inline">Tree Root = AnimationNodeStateMachine</code>, bật <code class="inline">Active = true</code>. Trong code điều chuyển mượt bằng <code class="inline">$AnimationTree.get("parameters/playback").travel("Run")</code>.</p>`
        }
      ],
      commonBug: {
        title: "Chồng chéo nhiều Tween khi bấm nút liên tục khiến Node giật điên cuồng",
        detail: "Luôn lưu biến active_tween: Tween và gọi active_tween.kill() trước khi tạo create_tween() mới cho cùng một thuộc tính!"
      },
      challenge: {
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
          heading: "Hiểu nhanh 4 cài đặt quan trọng của Camera2D trong Editor",
          bodyHtml: `<p>Kéo Player trong mô phỏng bên phải để quan sát trực quan 4 vùng này:</p>
          <ul>
            <li><strong>Position Smoothing</strong>: Bật lên để Camera đuổi theo có độ trễ mượt, không bị giật cục theo từng bước chân.</li>
            <li><strong>Drag Horizontal / Vertical Enabled</strong>: Tạo hộp vùng tự do ở giữa (nét đứt vàng) — nhân vật đi nhẹ trong hộp đó Camera sẽ đứng yên tránh chóng mặt.</li>
            <li><strong>Limit (Left, Top, Right, Bottom)</strong>: Khóa khung hình không vượt qua mép tường bản đồ (viền đỏ).</li>
          </ul>`
        },
        {
          heading: "Screen Shake dễ hiểu bằng biến trauma (0.0 -> 1.0)",
          bodyHtml: `<p>Ý tưởng cực đơn giản: giữ 1 thanh năng lượng rung <code class="inline">trauma</code> từ <code class="inline">0</code> đến <code class="inline">1</code>. Mỗi frame giảm dần <code class="inline">trauma</code> về <code class="inline">0</code>, còn biên độ rung bằng <code class="inline">trauma * trauma * max_offset</code> gán vào thuộc tính <code class="inline">offset</code> của Camera2D (giữ nguyên <code class="inline">position</code> để không hỏng Smoothing)!</p>`,
          code: `extends Camera2D

var trauma: float = 0.0
var max_offset: float = 16.0

func trigger_shake(power: float) -> void:
\ttrauma = min(1.0, trauma + power)

func _process(delta: float) -> void:
\tif trauma > 0.0:
\t\ttrauma = max(0.0, trauma - 2.0 * delta)
\t\tvar amount = trauma * trauma * max_offset
\t\toffset = Vector2(randf_range(-amount, amount), randf_range(-amount, amount))
\telse:
\t\toffset = Vector2.ZERO`
        }
      ],
      commonBug: {
        title: "Rung Camera bằng cách sửa position thay vì offset",
        detail: "Camera2D gắn làm con của Player dùng position = (0,0) để bám giữa người chơi. Rung trên offset sẽ tự trả Camera về đúng tâm (0,0) khi hết rung."
      },
      challenge: {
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
          heading: "3 Kỹ thuật Game Feel cốt lõi trong 2D",
          bodyHtml: `<ul>
            <li><strong>Knockback</strong>: Tính vector từ tâm kẻ đánh tới người nhận đòn <code class="inline">attacker_pos.direction_to(global_position) * force</code>, cộng vào <code class="inline">velocity</code> rồi cho giảm dần bằng <code class="inline">move_toward()</code>.</li>
            <li><strong>Dash</strong>: Khóa hướng di chuyển trong <code class="inline">0.15s</code> với vận tốc cao gấp 2.5 lần chạy thường, tạm bỏ qua trọng lực.</li>
            <li><strong>Hitstop</strong>: Giảm <code class="inline">Engine.time_scale = 0.05</code> trong 0.08 giây thực rồi trả về <code class="inline">1.0</code>.</li>
          </ul>`,
          code: `func apply_knockback(source_pos: Vector2, force: float) -> void:
\tvar push_dir := source_pos.direction_to(global_position)
\tvelocity = push_dir * force`
        }
      ],
      commonBug: {
        title: "Chỉnh Engine.time_scale = 0.05 rồi dùng await get_tree().create_timer(0.08) thông thường",
        detail: "create_timer(time, true, false, true) cần tham số thứ 4 ignore_time_scale = true, nếu không timer cũng bị chậm lại gấp 20 lần theo Engine.time_scale!"
      },
      challenge: {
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
          heading: "TileMapLayer (Godot 4.3+) & Quy tắc Y-Sort",
          bodyHtml: `<p>Godot 4.3+ khuyến cáo tách từng lớp thành một Node <code class="inline">TileMapLayer</code> độc lập (Ground, Walls, Decor) dùng chung một <code class="inline">TileSet</code>. Trong game Top-Down, đặt <code class="inline">y_sort_enabled = true</code> trên Node cha và kéo Offset của Sprite sao cho tâm nằm ngay dưới CHÂN nhân vật và GỐC cây!</p>`,
          code: `extends Node2D

func _ready() -> void:
\t$Entities.y_sort_enabled = true
\t$SkyParallax.scroll_scale = Vector2(0.25, 0.0)
\t$SkyParallax.autoscroll = Vector2(-20.0, 0.0)`
        }
      ],
      commonBug: {
        title: "Nhân vật đứng trước cái cây nhưng lại bị vẽ chìm ra sau tán cây",
        detail: "Do tâm (Origin) của Sprite cây vẫn nằm ở giữa ảnh thay vì kéo xuống sát gốc cây! Y-Sort luôn so sánh tọa độ Y của điểm Origin."
      },
      challenge: {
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
          heading: "Hiểu sâu 3 thành phần Ánh sáng 2D trong Godot Editor",
          bodyHtml: `<ul>
            <li><strong>1. CanvasModulate</strong>: Hoạt động bằng phép <em>nhân màu (Multiply)</em> lên mọi CanvasItem cùng CanvasLayer. Chọn màu tối (VD <code class="inline">#1a2038</code>) để làm ban đêm — nhớ tách UI sang <code class="inline">CanvasLayer</code> khác nếu không thanh máu cũng tối thui!</li>
            <li><strong>2. PointLight2D</strong>: Bắt buộc gán <strong>Texture</strong> (trong Inspector chọn <em>New GradientTexture2D -> Fill = Radial</em> từ trắng vào trong suốt). Chọn <strong>Blend Mode = Add</strong> để đèn cộng sáng rực, hoặc <strong>Mix</strong> để pha màu tự nhiên. Bật <strong>Shadow -> Enabled = true</strong> để có bóng đổ.</li>
            <li><strong>3. LightOccluder2D</strong>: Vẽ đa giác <code class="inline">OccluderPolygon2D</code> trong Inspector. Mẹo quan trọng: đặt đa giác nằm hơi lọt vào <em>bên trong lõi tường</em> hoặc chỉnh <strong>SDF / Cull Mode (Clockwise / CounterClockwise)</strong> để mặt trước của tường vẫn nhận được ánh sáng đèn mà phía sau mới đổ bóng đen!</li>
          </ul>`,
          code: `extends Node2D

func set_day_night(night_factor: float) -> void:
\t# night_factor = 0.0 (ban ngay trang) -> 1.0 (dem xanh dam)
\tvar day_col = Color(1.0, 1.0, 1.0, 1.0)
\tvar night_col = Color(0.12, 0.16, 0.32, 1.0)
\t$CanvasModulate.color = lerp(day_col, night_col, night_factor)
\t$TorchLight.energy = lerp(0.0, 1.8, night_factor)`
        }
      ],
      commonBug: {
        title: "Ánh đèn làm tối đen luôn cả bức tường có LightOccluder2D hoặc tắt mất UI",
        detail: "1) Đặt HUD trong CanvasLayer riêng khỏi CanvasModulate; 2) Thu nhỏ OccluderPolygon2D vào lõi tường hoặc chỉnh Light -> Range -> Item Cull Mask để loại trừ lớp tường khỏi bóng của chính nó."
      },
      challenge: {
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
          heading: "Cấu hình vụ nổ One-Shot đúng cách",
          bodyHtml: `<p>Bấm nút <em>Bắn GPUParticles2D</em> trong mô phỏng bên phải để quan sát các hạt bung ra đồng thời (<code class="inline">explosiveness = 1.0</code>). Khi hiệu ứng kết thúc, kết nối signal <code class="inline">finished</code> để tự xóa tránh rò rỉ bộ nhớ!</p>`,
          code: `extends GPUParticles2D

func _ready() -> void:
\tone_shot = true
\texplosiveness = 1.0
\tfinished.connect(queue_free)
\trestart()`
        }
      ],
      commonBug: {
        title: "Spawn hàng trăm node GPUParticles2D one_shot mà không xóa sau khi nổ xong",
        detail: "Bắt buộc nối signal finished.connect(queue_free) hoặc tái sử dụng trong Object Pool để không đầy dần bộ nhớ."
      },
      challenge: {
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
          heading: "Thao tác thiết lập Audio Bus trong Godot Editor",
          bodyHtml: `<ol>
            <li>Nhấn vào tab <strong>Audio</strong> nằm ở thanh công cụ dưới cùng màn hình Godot Editor.</li>
            <li>Bấm nút <strong>Add Bus</strong> tạo thêm 2 kênh mới: đặt tên chính xác là <code class="inline">BGM</code> và <code class="inline">SFX</code> (cả hai đều trỏ đầu ra vào <code class="inline">Master</code>).</li>
            <li>Bạn có thể bấm <strong>Add Effect</strong> ngay trên kênh SFX để gắn hiệu ứng <em>Reverb</em> (tiếng vang trong hang động) hoặc <em>Compressor</em> không cần viết code!</li>
            <li>Chọn Node <code class="inline">AudioStreamPlayer2D</code> -> sang Inspector mục <strong>Bus</strong> chọn <code class="inline">SFX</code>, chỉnh <strong>Max Distance</strong> (bán kính còn nghe được) và <strong>Attenuation</strong> (độ dốc suy giảm).</li>
          </ol>`
        },
        {
          heading: "Điều khiển âm lượng & Pitch bằng GDScript",
          bodyHtml: `<p>Godot dùng đơn vị Decibel (dB) cho thanh trượt âm lượng, nên cần hàm <code class="inline">linear_to_db(0.0 .. 1.0)</code> khi nối thanh kéo Slider trong Settings Menu!</p>`,
          code: `func set_bus_volume(bus_name: String, linear_val: float) -> void:
\tvar idx := AudioServer.get_bus_index(bus_name)
\tAudioServer.set_bus_volume_db(idx, linear_to_db(linear_val))`
        }
      ],
      commonBug: {
        title: "Xóa ngay viên đạn (queue_free) khi AudioStreamPlayer2D là con vừa mới play()",
        detail: "Xóa Node cha sẽ tiêu diệt luôn AudioStreamPlayer2D con khiến âm thanh tắt phụt! Hãy ẩn hình + tắt va chạm trước rồi await $HitSFX.finished mới gọi queue_free()."
      },
      challenge: {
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
          heading: "Bộ tứ Container không thể thiếu trong mọi UI Godot",
          bodyHtml: `<p>Thử bật tắt <strong>CenterContainer</strong>, <strong>PanelContainer</strong>, kéo thanh <strong>MarginContainer</strong> và đổi kích thước Viewport ở mô phỏng bên phải!</p>
          <ul>
            <li><strong>CenterContainer</strong>: Giữ 1 Node con luôn nằm chính giữa khung cha.</li>
            <li><strong>PanelContainer</strong>: Khung nền có viền tự động co giãn vừa khít với kích thước con bên trong.</li>
            <li><strong>MarginContainer</strong>: Tạo khoảng trống lề (Top/Bottom/Left/Right) đều đặn giữa khung viền và các nút con.</li>
            <li><strong>VBox / HBox / GridContainer</strong>: Sắp xếp danh sách nút theo cột dọc, hàng ngang hoặc lưới nhiều cột.</li>
          </ul>`,
          code: `extends Control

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
      challenge: {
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
          heading: "Thiết lập Pause Menu trong Godot Editor & Code",
          bodyHtml: `<ol>
            <li>Chọn Node gốc của bảng tạm dừng (<code class="inline">PauseMenu</code>) trong Scene Tree -> nhìn xuống dưới cùng của Inspector mục <strong>Node -> Process -> Mode</strong>.</li>
            <li>Đổi từ <em>Inherit</em> sang <strong>Always</strong> (hoặc <em>When Paused</em>). Nếu để Inherit, khi chạy <code class="inline">get_tree().paused = true</code> thì chính PauseMenu cũng ngừng nhận click chuột! (Thử ngay ở mô phỏng bên phải!)</li>
          </ol>`,
          code: `extends CanvasLayer

func _ready() -> void:
\t$PauseMenu.process_mode = Node.PROCESS_MODE_ALWAYS
\t$PauseMenu.visible = false

func toggle_pause() -> void:
\tvar next_paused = not get_tree().paused
\tget_tree().paused = next_paused
\t$PauseMenu.visible = next_paused`
        }
      ],
      commonBug: {
        title: "Cả game lẫn Pause Menu đều đơ cứng không nhấn ESC lần 2 được",
        detail: "Do script chứa hàm toggle_pause() đang nằm trên một Node có Process Mode = Inherit/Pausable nên bị đóng băng ngay khi paused = true!"
      },
      challenge: {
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
          heading: "Vòng đời enter() -> physics_update() -> exit()",
          bodyHtml: `<p>Thử chuyển trạng thái trong đồ thị bên phải! Khi chuyển từ <code class="inline">RUN</code> sang <code class="inline">DASH</code>, StateMachine luôn gọi <code class="inline">RUN.exit()</code> để dọn dẹp hiệu ứng cũ rồi mới gọi <code class="inline">DASH.enter()</code>.</p>`,
          code: `# StateMachine.gd
extends Node

var states: Dictionary = {}
var current_state_name: String = "IDLE"

func transition_to(next_name: String) -> void:
\tif not states.has(next_name) or next_name == current_state_name:
\t\treturn
\tcurrent_state_name = next_name`
        }
      ],
      commonBug: {
        title: "Để từng Node State con tự chạy _physics_process(delta)",
        detail: "Nếu mỗi Node State tự dùng _physics_process(), cả Idle, Run lẫn Attack sẽ cùng chạy đè lên velocity mỗi frame! Chỉ duy nhất StateMachine được chạy _physics_process và chuyển tiếp vào current_state.physics_update(delta)."
      },
      challenge: {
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
          heading: "Tạo Custom Resource và sử dụng trong Inspector",
          bodyHtml: `<p>Tạo tệp <code class="inline">item_data.gd</code> kế thừa <code class="inline">Resource</code> kèm <code class="inline">class_name ItemData</code>. Từ giờ trong cửa sổ FileSystem của Godot, bạn bấm chuột phải -> <em>Create New -> Resource -> ItemData</em> để tạo ra <code class="inline">sword.tres</code>, <code class="inline">potion.tres</code> chỉnh sửa cực gọn!</p>`,
          code: `# item_data.gd
class_name ItemData
extends Resource

@export var id: String = ""
@export var title: String = ""
@export var max_stack: int = 99
@export var power: int = 10`
        }
      ],
      commonBug: {
        title: "Chỉnh dữ liệu tạm thời trên Resource làm thay đổi luôn cả các bản sao khác",
        detail: "Resource dùng chung dữ liệu trong RAM! Nếu 1 thanh kiếm trong túi có độ bền riêng, hãy dùng resource.duplicate() hoặc lưu số lượng/độ bền ở Dictionary trong Inventory."
      },
      challenge: {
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
