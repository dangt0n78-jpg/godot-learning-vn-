/* =========================================================
   Course 9 (Final Part 1 Course): Nghệ Thuật Game Feel Chuẩn Hollow Knight
   Lessons B35 - B38 | Each has detailed theory + 2 coding exercises + 3 quizzes
   ========================================================= */
(function (global) {
  "use strict";

  const LESSONS_FEEL = [
    {
      id: "B35", num: 35, courseId: "c-game-feel-pro",
      partTitle: "Khóa con: Di Chuyển Sắc Bén & Kiểm Soát Trên Không",
      title: "Gia tốc, Phanh gọn, Turnaround Snap & Max Fall Speed",
      subtitle: "Nền tảng cảm giác điều khiển sắc lẹm lấy Hollow Knight làm tiêu chuẩn.",
      whatYouLearn: "Tách riêng Acceleration vs Deceleration, nhân đôi gia tốc khi đảo chiều đột ngột (Turnaround Snappiness), tỉ lệ Air Control và kẹp tốc độ rơi tối đa.",
      whyItMatters: "Giúp nhân vật dừng đúng mép bệ không trượt như trên băng và quay đầu né đòn Boss tức thì.",
      simulatorId: "hollow_knight_feel",
      sceneTree: [
        { indent: 0, name: "KnightPlayer", type: "CharacterBody2D", note: "Điều khiển Accel / Decel / Turnaround" },
        { indent: 1, name: "Visuals", type: "Sprite2D", note: "Đảo flip_h theo hướng mặt" },
        { indent: 1, name: "BodyShape", type: "CollisionShape2D", note: "CapsuleShape2D mảnh tránh vướng góc" }
      ],
      sections: [
        {
          heading: "1. Vì sao không gán thẳng velocity.x = dir * speed (nhưng cũng không trượt băng)?",
          bodyHtml: `<p>Nếu gán cứng <code class="inline">velocity.x = dir * MAX_SPEED</code>, nhân vật khởi động và dừng lại thô cứng như rô-bốt. Ngược lại, nếu dùng ma sát thấp kiểu Mario mà không căn chỉnh kỹ, người chơi thả phím rồi nhân vật vẫn trượt thêm nửa thước rơi thẳng xuống hố gai!</p>
          <p>Chuẩn <strong>Hollow Knight</strong> giải quyết bằng thông số <strong>Gia tốc cao (Acceleration ~1900)</strong> và <strong>Phanh cực gắt (Deceleration ~2200)</strong>: nhân vật đạt vận tốc tối đa trong ~0.11 giây nhưng phanh dừng lại gần như tức thời (~0.09 giây) chỉ bằng vài frame giảm tốc mượt mà!</p>`
        },
        {
          heading: "2. Bí quyết Turnaround Snappiness & Air Control",
          bodyHtml: `<p>Khoảnh khắc quan trọng nhất của game hành động là khi nhân vật đang chạy hết tốc lực sang Phải (<code class="inline">velocity.x &gt; 0</code>) và người chơi bấm đột ngột sang Trái (<code class="inline">dir &lt; 0</code>). Nếu dùng gia tốc bình thường, nhân vật phải mất gấp đôi thời gian để triệt tiêu đà cũ rồi mới tăng tốc sang hướng mới.</p>
          <p><strong>Mẹo Turnaround Snap:</strong> Kiểm tra <code class="inline">sign(dir) != sign(velocity.x)</code> -> nhân gia tốc thêm hệ số <code class="inline">2.0</code> để triệt tiêu quán tính cũ lập tức! Đồng thời trên không (<code class="inline">not is_on_floor()</code>), nhân gia tốc với hệ số kiểm soát trên không (khoảng <code class="inline">0.72</code>) để giữ độ mượt mà vẫn né được gai khi rơi.</p>`,
          code: `extends CharacterBody2D

const MAX_SPEED: float = 240.0
const GROUND_ACCEL: float = 1950.0
const GROUND_DECEL: float = 2200.0
const MAX_FALL_SPEED: float = 620.0

func _physics_process(delta: float) -> void:
\tvar dir: float = Input.get_axis("move_left", "move_right")
\tif dir != 0.0:
\t\tvar turning: bool = sign(velocity.x) != 0 and sign(dir) != sign(velocity.x)
\t\tvar accel: float = GROUND_ACCEL * (2.0 if turning else 1.0)
\t\tvelocity.x = move_toward(velocity.x, dir * MAX_SPEED, accel * delta)
\telse:
\t\tvelocity.x = move_toward(velocity.x, 0.0, GROUND_DECEL * delta)
\tvelocity.y = min(velocity.y + 980.0 * delta, MAX_FALL_SPEED)
\tmove_and_slide()`
        },
        {
          heading: "3. Kẹp tốc độ rơi tối đa (Max Fall Speed)",
          bodyHtml: `<p>Nếu để trọng lực cộng dồn mãi không giới hạn khi rơi từ vách đá cao trong hầm ngục, nhân vật sẽ lao xuống nhanh tới mức người chơi không kịp nhìn bệ đá hay gai bên dưới! Luôn viết <code class="inline">velocity.y = min(velocity.y, MAX_FALL_SPEED)</code> để giữ tầm quan sát và độ chính xác khi điều khiển rơi.</p>`
        }
      ],
      commonBug: {
        title: "Dùng chung một hệ số nhỏ cho cả Acceleration lẫn Deceleration",
        detail: "Khi Deceleration quá nhỏ (như 300), nhân vật mất gần 1 giây mới dừng hẳn sau khi thả phím -> rất dễ trượt khỏi rìa bệ nhỏ vào gai."
      },
      challenges: [
        {
          title: "Bài tập 1: Tăng tốc đảo chiều Turnaround Snap (x2 gia tốc)",
          stageType: "physics_move",
          prompt: "Nhân vật đang lao sang phải với <code class=\"inline\">velocity = Vector2(200, 0)</code> nhưng người chơi bấm ngược sang trái (<code class=\"inline\">\"move_left\"</code> đang giữ). Viết hàm <code class=\"inline\">_physics_process(delta)</code> kiểm tra nếu <code class=\"inline\">sign(dir) != sign(velocity.x)</code> khi <code class=\"inline\">velocity.x != 0</code> thì dùng gia tốc gấp đôi (<code class=\"inline\">1200.0 * 2.0</code>), dịch <code class=\"inline\">velocity.x</code> về <code class=\"inline\">dir * 200.0</code> bằng <code class=\"inline\">move_toward</code> và gọi <code class=\"inline\">move_and_slide()</code>.",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(200, 0)\n\nfunc _physics_process(delta):\n\tvar dir = Input.get_axis("move_left", "move_right")\n\t# Tinh gia toc gap doi khi dao chieu\n\tpass`,
          hint: "var accel = 1200.0\nif dir != 0 and sign(velocity.x) != 0 and sign(dir) != sign(velocity.x):\n\taccel *= 2.0\nvelocity.x = move_toward(velocity.x, dir * 200.0, accel * delta)\nmove_and_slide()",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(200, 0)\n\nfunc _physics_process(delta):\n\tvar dir = Input.get_axis("move_left", "move_right")\n\tvar accel = 1200.0\n\tif dir != 0 and sign(velocity.x) != 0 and sign(dir) != sign(velocity.x):\n\t\taccel *= 2.0\n\tvelocity.x = move_toward(velocity.x, dir * 200.0, accel * delta)\n\tmove_and_slide()`,
          simConfig: { frames: 6, delta: 0.016, inputPressed: ["move_left"] },
          tests: [
            { label: "Có kiểm tra đảo chiều với sign()", check: (r, src) => src.includes("sign(") && src.includes("move_toward") },
            { label: "Nhờ Turnaround x2, vận tốc đã đảo sang âm (< -10 px/s) sau 6 frame", check: (r) => r.state.velocity.x < -10 }
          ]
        },
        {
          title: "Bài tập 2: Kẹp tốc độ rơi tối đa MAX_FALL_SPEED",
          stageType: "physics_move",
          prompt: "Nhân vật đang rơi tự do (<code class=\"inline\">is_on_floor() == false</code>) với <code class=\"inline\">const MAX_FALL_SPEED = 600.0</code>. Trong <code class=\"inline\">_physics_process(delta)</code>, cộng trọng lực <code class=\"inline\">1500.0 * delta</code> nhưng luôn kẹp <code class=\"inline\">velocity.y = min(velocity.y, MAX_FALL_SPEED)</code> rồi gọi <code class=\"inline\">move_and_slide()</code> (test chạy 40 frame).",
          starterCode: `extends CharacterBody2D\n\nconst MAX_FALL_SPEED: float = 600.0\n\nfunc _physics_process(delta):\n\tpass`,
          hint: "velocity.y = min(velocity.y + 1500.0 * delta, MAX_FALL_SPEED)\nmove_and_slide()",
          solution: `extends CharacterBody2D\n\nconst MAX_FALL_SPEED: float = 600.0\n\nfunc _physics_process(delta):\n\tvelocity.y = min(velocity.y + 1500.0 * delta, MAX_FALL_SPEED)\n\tmove_and_slide()`,
          simConfig: { frames: 40, delta: 0.016, onFloor: false },
          tests: [
            { label: "velocity.y bị kẹp chặt đúng bằng 600.0 (không vượt quá)", check: (r) => Math.abs(r.state.velocity.y - 600.0) < 1 },
            { label: "Có dùng min() và MAX_FALL_SPEED", check: (r, src) => src.includes("min(") && r.callsLog.includes("move_and_slide()") }
          ]
        }
      ],
      quizzes: [
        {
          question: "Trong phong cách điều khiển Hollow Knight, vì sao cần nhân thêm hệ số (~2.0x) khi dấu của Input ngược với dấu của velocity.x?",
          options: ["Giúp triệt tiêu đà chạy cũ và quay đầu tức thì mà không có cảm giác trượt băng", "Để giảm dung lượng bộ nhớ", "Để vô hiệu hóa trọng lực"],
          correctIndex: 0,
          explanation: "Turnaround multiplier giữ cho bước di chuyển vừa mượt vừa phản hồi sắc bén ngay khi đổi hướng."
        },
        {
          question: "Mục đích chính của việc kẹp tốc độ rơi tối đa (MAX_FALL_SPEED) là gì?",
          options: ["Giúp người chơi kịp quan sát bệ đáp và tránh lỗi xuyên sàn mỏng khi rơi quá cao", "Làm nhân vật nhảy cao hơn", "Tắt hoàn toàn _physics_process"],
          correctIndex: 0,
          explanation: "Giới hạn vận tốc rơi tạo cảm giác kiểm soát tốt và bảo đảm tính toán va chạm ổn định."
        },
        {
          question: "Hàm GDScript 4 nào đọc cùng lúc 2 phím đối lập (Trái/Phải) và trả về -1, 0 hoặc +1?",
          options: ["Input.get_axis(\"left\", \"right\")", "Input.is_mouse_button_pressed()", "move_and_slide()"],
          correctIndex: 0,
          explanation: "Input.get_axis() tự trừ hành động âm khỏi hành động dương rất gọn cho trục ngang Platformer."
        }
      ]
    },

    {
      id: "B36", num: 36, courseId: "c-game-feel-pro",
      partTitle: "Khóa con: Kỹ Thuật Nhảy Đỉnh Cao (Celeste / Hollow Knight)",
      title: "Apex Hang Time, Coyote Time, Jump Buffer & Corner Correction",
      subtitle: "Những 'phép màu ẩn' giúp người chơi luôn thấy nhảy cực sướng và công bằng.",
      whatYouLearn: "Variable Jump Height, bộ đôi timer Coyote Time + Jump Buffer, Apex Gravity Hang Time tại đỉnh cú nhảy và Corner Correction trượt mép trần.",
      whyItMatters: "Loại bỏ hoàn toàn cảm giác khó chịu do kẹt góc pixel 1-2px hay bấm nhảy lệch vài mili-giây.",
      simulatorId: "hollow_knight_feel",
      sceneTree: [
        { indent: 0, name: "KnightPlayer", type: "CharacterBody2D", note: "Xử lý Apex + Coyote + Buffer" },
        { indent: 1, name: "CornerRayL", type: "RayCast2D", note: "Dò cấn mép góc đầu bên trái" },
        { indent: 1, name: "CornerRayR", type: "RayCast2D", note: "Dò cấn mép góc đầu bên phải" }
      ],
      sections: [
        {
          heading: "1. Apex Hang Time — Khoảnh khắc lơ lửng tại đỉnh cú nhảy",
          bodyHtml: `<p>Khi nhân vật gần chạm đỉnh cú nhảy (<code class="inline">abs(velocity.y) &lt; 80.0</code> lúc đang lơ lửng trên không), game có Game Feel xuất sắc sẽ <strong>giảm trọng lực xuống còn ~0.45x – 0.5x</strong> (và có thể cộng thêm nhẹ 10% tốc độ ngang). Thời gian ở đỉnh kéo dài thêm vài khung hình khiến mắt người chơi cực dễ căn vị trí đáp chân xuống bệ đá hẹp!</p>`
        },
        {
          heading: "2. Combo Coyote Time + Jump Buffer + Variable Release",
          bodyHtml: `<p>Khi kết hợp đủ 3 đồng hồ nhảy, điều khiển trở nên "đọc suy nghĩ" của người chơi:</p>
          <ul>
            <li><strong>Variable Release:</strong> Thả Space giữa không trung khi <code class="inline">velocity.y &lt; 0</code> thì cắt <code class="inline">velocity.y *= 0.45</code> (nhảy ngắn chuẩn xác).</li>
            <li><strong>Coyote Time (0.13s):</strong> Bước hụt khỏi rìa đất vài frame vẫn kịp bấm Space nhảy lên được!</li>
            <li><strong>Jump Buffer (0.12s):</strong> Bấm Space sớm vài frame khi chân sắp chạm đất sẽ tự động bật nhảy ngay khoảnh khắc tiếp đất!</li>
          </ul>`,
          code: `func apply_hollow_gravity(delta: float) -> void:
\tif is_on_floor():
\t\treturn
\tvar is_apex: bool = abs(velocity.y) < 75.0
\tvar g_mult: float = 0.5 if is_apex else (1.35 if velocity.y > 0 else 1.0)
\tvelocity.y += GRAVITY * g_mult * delta`
        },
        {
          heading: "3. Corner Correction (Nắn góc trần chống kẹt đầu)",
          bodyHtml: `<p>Đã bao giờ bạn nhảy lên khe giữa 2 viên gạch và chỉ bị sượt góc trần khoảng 3 pixel khiến nhân vật đập đầu rơi thẳng xuống hố? Đặt 2 tia <code class="inline">RayCast2D</code> nhỏ ở mép ngoài vai trái & phải hướng lên trên: nếu 1 bên đụng góc tường còn tia giữa thông thoáng, tự dịch <code class="inline">position.x</code> nhẹ vài pixel qua khe hở để giữ nguyên đà bay lên!</p>`
        }
      ],
      commonBug: {
        title: "Áp dụng trọng lực rơi nặng hơn lúc bay lên nhưng quên giảm ở đỉnh Apex",
        detail: "Giữ trọng lực nặng 1.35x suốt đỉnh nhảy làm nhân vật đổi chiều quá đột ngột, mất thời gian căn điểm rơi."
      },
      challenges: [
        {
          title: "Bài tập 1: Giảm trọng lực 0.5x ở vùng đỉnh Apex (< 75 px/s)",
          stageType: "physics_move",
          prompt: "Nhân vật đang ở gần đỉnh cú nhảy trên không (<code class=\"inline\">is_on_floor() == false</code>, <code class=\"inline\">velocity = Vector2(0, -40.0)</code>). Viết logic trong <code class=\"inline\">_physics_process(delta)</code>: nếu <code class=\"inline\">abs(velocity.y) &lt; 75.0</code> thì dùng trọng lực một nửa (<code class=\"inline\">980.0 * 0.5</code>), ngược lại dùng <code class=\"inline\">980.0</code>, cộng vào <code class=\"inline\">velocity.y</code> và gọi <code class=\"inline\">move_and_slide()</code> (1 frame, delta = 0.1 -> tăng +49 thay vì +98).",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(0, -40.0)\n\nfunc _physics_process(delta):\n\tpass`,
          hint: "var g = 980.0\nif abs(velocity.y) < 75.0:\n\tg *= 0.5\nvelocity.y += g * delta\nmove_and_slide()",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tvelocity = Vector2(0, -40.0)\n\nfunc _physics_process(delta):\n\tvar g = 980.0\n\tif abs(velocity.y) < 75.0:\n\t\tg *= 0.5\n\tvelocity.y += g * delta\n\tmove_and_slide()`,
          simConfig: { frames: 1, delta: 0.1, onFloor: false },
          tests: [
            { label: "Ở đỉnh Apex, velocity.y chuyển từ -40 lên +9.0 (tăng 49 thay vì 98)", check: (r) => Math.abs(r.state.velocity.y - 9.0) < 2 },
            { label: "Dùng abs(velocity.y) và gọi move_and_slide()", check: (r, src) => src.includes("abs(") && r.callsLog.includes("move_and_slide()") }
          ]
        },
        {
          title: "Bài tập 2: Kết hợp Jump Buffer tự nhảy ngay khi chạm sàn",
          stageType: "physics_move",
          prompt: "Người chơi vừa bấm Space khi còn lơ lửng (<code class=\"inline\">jump_buffer = 0.12</code>) và ở frame tiếp theo chân đã chạm đất (<code class=\"inline\">is_on_floor() == true</code>). Nếu <code class=\"inline\">jump_buffer &gt; 0.0 and is_on_floor()</code> thì thực hiện nhảy ngay (<code class=\"inline\">velocity.y = -450.0</code>, reset <code class=\"inline\">jump_buffer = 0.0</code>) và gọi <code class=\"inline\">move_and_slide()</code>.",
          starterCode: `extends CharacterBody2D\n\nvar jump_buffer: float = 0.12\n\nfunc _physics_process(delta):\n\tpass`,
          hint: "if jump_buffer > 0.0 and is_on_floor():\n\tvelocity.y = -450.0\n\tjump_buffer = 0.0\nmove_and_slide()",
          solution: `extends CharacterBody2D\n\nvar jump_buffer: float = 0.12\n\nfunc _physics_process(delta):\n\tif jump_buffer > 0.0 and is_on_floor():\n\t\tvelocity.y = -450.0\n\t\tjump_buffer = 0.0\n\tmove_and_slide()`,
          simConfig: { frames: 1, delta: 0.016, onFloor: true },
          tests: [
            { label: "Tự kích hoạt nhảy velocity.y == -450.0 từ Jump Buffer", check: (r) => Math.abs(r.state.velocity.y - (-450)) < 2 },
            { label: "Reset jump_buffer = 0.0 sau khi nhảy", check: (r) => r.env.jump_buffer === 0 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Tác dụng của Apex Hang Time khi nhân vật đạt đỉnh cú nhảy (abs(velocity.y) nhỏ) là gì?",
          options: ["Giảm nhẹ trọng lực ở đỉnh nhảy giúp người chơi có thêm tích tắc căn chỉnh chỗ đáp chân", "Khóa nhân vật rơi xuống nhanh hơn", "Tăng sát thương vũ khí"],
          correctIndex: 0,
          explanation: "Apex gravity multiplier giúp cú nhảy có đường cong mềm mại giống Hollow Knight và Mario."
        },
        {
          question: "Corner Correction (nắn góc đầu) giải quyết tình huống khó chịu nào?",
          options: ["Chạm sượt 2-3 pixel góc gạch ở trần khiến cú nhảy bị dội xuống thay vì trượt lọt khe", "Chạm kẻ địch không mất máu", "Camera bị rung khi mở Menu"],
          correctIndex: 0,
          explanation: "Đẩy nhẹ position.x 2-4px khi chỉ một mép đầu chạm cạnh trần giúp nhảy xuyên khe mượt mà."
        },
        {
          question: "Vì sao phải đặt jump_buffer = 0.0 ngay sau khi Jump Buffer kích hoạt cú nhảy?",
          options: ["Tránh kích hoạt nhảy lặp lại ở frame tiếp theo", "Để giảm FPS", "Vì Engine yêu cầu chỉ dùng số nguyên"],
          correctIndex: 0,
          explanation: "Reset timer ngăn nhảy ngoài ý muốn ngay sau khi đã tiêu thụ lượt bấm nhảy."
        }
      ]
    },

    {
      id: "B37", num: 37, courseId: "c-game-feel-pro",
      partTitle: "Khóa con: Cơ Chế Vận Động Độc Quyền Hollow Knight",
      title: "Zero-Gravity Dash, Wall Slide/Jump & Down-Slash Pogo",
      subtitle: "Ba kỹ năng di chuyển làm nên dấu ấn kinh điển của Hollow Knight.",
      whatYouLearn: "Khóa trọng lực khi Dash tạo đường bay ngang sắc nét, hãm tốc trượt tường Wall Slide + Wall Jump có Wall Lock, và Down-Slash Pogo bật nảy hồi chiêu Dash giữa không trung.",
      whyItMatters: "Là bộ kỹ năng cốt lõi cho mọi game Platformer / Metroidvania hành động hiện đại.",
      simulatorId: "hollow_knight_feel",
      sceneTree: [
        { indent: 0, name: "KnightPlayer", type: "CharacterBody2D", note: "Dash / Wall / Pogo state" },
        { indent: 1, name: "DownSlashHitbox", type: "Area2D", note: "Chém hướng xuống bật nảy Pogo" },
        { indent: 1, name: "DashTimer", type: "Timer", note: "one_shot = true | 0.16s" }
      ],
      sections: [
        {
          heading: "1. Zero-Gravity Dash (Mothwing Cloak)",
          bodyHtml: `<p>Khi nhân vật thực hiện Dash trên không, nếu vẫn để trọng lực kéo xuống, đường lướt sẽ bị võng xuống hố gai! Trong thời gian <code class="inline">dash_timer &gt; 0</code>, phải <strong>khóa thẳng <code class="inline">velocity.y = 0.0</code></strong>, chỉ đẩy <code class="inline">velocity.x = facing * DASH_SPEED</code> và để lại các bóng ma Sprite mờ dần phía sau!</p>`
        },
        {
          heading: "2. Wall Slide & Wall Jump với Wall Lock Timer",
          bodyHtml: `<p>Khi bám tường trượt xuống (<code class="inline">is_on_wall() and velocity.y &gt; 0</code>), kẹp tốc độ rơi lại bằng <code class="inline">min(velocity.y, WALL_SLIDE_MAX)</code> (~110 px/s) để cảm giác bám ma sát bằng móng vuốt. Khi bật nhảy khỏi tường (<code class="inline">Wall Jump</code>), bật đồng hồ ngắn <code class="inline">wall_lock = 0.14s</code> tạm ngưng nhận phím hướng từ người chơi để nhân vật kịp văng đẹp ra khỏi mặt tường!</p>`
        },
        {
          heading: "3. Down-Slash Pogo — Bật nảy trên Gai & Quái vật!",
          bodyHtml: `<p>Khi người chơi ấn Tấn công hướng xuống và <code class="inline">DownSlashHitbox</code> chạm trúng cọc gai hoặc kẻ địch: lập tức gán <code class="inline">velocity.y = POGO_JUMP_VELOCITY</code> (hất bổng ngược lên trời!) đồng thời <strong>hồi ngay quyền Dash trên không (<code class="inline">can_dash = true</code>)</strong>! Nhờ cơ chế này người chơi có thể nhảy qua cả biển gai dài bất tận!</p>`,
          code: `const POGO_VELOCITY: float = -410.0

func on_down_slash_hit() -> void:
\tvelocity.y = POGO_VELOCITY
\tcan_dash = true  # Hoi ngay Dash giua khong trung giong Hollow Knight!
\tpogo_hit.emit()`
        }
      ],
      commonBug: {
        title: "Nhảy Wall Jump nhưng người chơi đang giữ phím ghì vào tường khiến nhân vật dính chết tại chỗ",
        detail: "Cần biến wall_lock (~0.12-0.15s) tạm khóa input hướng ngang ngay sau lúc bật tường."
      },
      challenges: [
        {
          title: "Bài tập 1: Down-Slash Pogo bật nhảy & Hồi chiêu Dash",
          stageType: "physics_move",
          prompt: "Đặt trạng thái nhân vật đang rơi và hết Dash (<code class=\"inline\">can_dash = false</code>, <code class=\"inline\">velocity = Vector2(0, 280)</code>). Viết hàm <code class=\"inline\">on_pogo_hit()</code> (gọi trong <code class=\"inline\">_ready()</code>): đặt <code class=\"inline\">velocity.y = -410.0</code>, hồi lại <code class=\"inline\">can_dash = true</code>, và tăng biến đếm <code class=\"inline\">pogo_bounces += 1</code>.",
          starterCode: `extends CharacterBody2D\n\nvar can_dash: bool = false\nvar pogo_bounces: int = 0\n\nfunc _ready():\n\tvelocity = Vector2(0, 280)\n\ton_pogo_hit()\n\nfunc on_pogo_hit():\n\tpass`,
          hint: "velocity.y = -410.0\ncan_dash = true\npogo_bounces += 1",
          solution: `extends CharacterBody2D\n\nvar can_dash: bool = false\nvar pogo_bounces: int = 0\n\nfunc _ready():\n\tvelocity = Vector2(0, 280)\n\ton_pogo_hit()\n\nfunc on_pogo_hit():\n\tvelocity.y = -410.0\n\tcan_dash = true\n\tpogo_bounces += 1`,
          simConfig: { onFloor: false },
          tests: [
            { label: "Nảy lên trên với velocity.y == -410.0", check: (r) => Math.abs(r.state.velocity.y - (-410)) < 1 },
            { label: "Hồi ngay can_dash = true và pogo_bounces == 1", check: (r) => r.env.can_dash === true && r.env.pogo_bounces === 1 }
          ]
        },
        {
          title: "Bài tập 2: Wall Slide kẹp tốc độ trượt tường trên is_on_wall()",
          stageType: "physics_move",
          prompt: "Nhân vật đang áp sát tường (<code class=\"inline\">is_on_wall() == true</code>) và rơi với <code class=\"inline\">velocity.y = 320.0</code>. Trong <code class=\"inline\">_physics_process(delta)</code>, kiểm tra nếu <code class=\"inline\">is_on_wall() and velocity.y &gt; 0</code> thì hãm <code class=\"inline\">velocity.y = min(velocity.y, 110.0)</code> và đặt <code class=\"inline\">is_wall_sliding = true</code>.",
          starterCode: `extends CharacterBody2D\n\nvar is_wall_sliding: bool = false\n\nfunc _ready():\n\tvelocity = Vector2(0, 320.0)\n\nfunc _physics_process(delta):\n\tpass`,
          hint: "if is_on_wall() and velocity.y > 0:\n\tvelocity.y = min(velocity.y, 110.0)\n\tis_wall_sliding = true",
          solution: `extends CharacterBody2D\n\nvar is_wall_sliding: bool = false\n\nfunc _ready():\n\tvelocity = Vector2(0, 320.0)\n\nfunc _physics_process(delta):\n\tif is_on_wall() and velocity.y > 0:\n\t\tvelocity.y = min(velocity.y, 110.0)\n\t\tis_wall_sliding = true`,
          simConfig: { frames: 1, delta: 0.016, onFloor: false, onWall: true },
          tests: [
            { label: "Hãm tốc trượt tường còn đúng 110.0 px/s", check: (r) => Math.abs(r.state.velocity.y - 110.0) < 1 },
            { label: "Bật is_wall_sliding = true dùng is_on_wall()", check: (r, src) => src.includes("is_on_wall()") && r.env.is_wall_sliding === true }
          ]
        }
      ],
      quizzes: [
        {
          question: "Trong lúc đang Dash ngang trên không trung, tại sao cần gán velocity.y = 0.0?",
          options: ["Để đường lướt ngang thẳng tắp sắc nét, không bị trọng lực kéo võng xuống hố", "Để tăng trọng lực lên 2 lần", "Để xoay camera 90 độ"],
          correctIndex: 0,
          explanation: "Zero-gravity Dash đảm bảo khoảng cách lướt ổn định qua các khe vực rộng."
        },
        {
          question: "Sau khi người chơi thực hiện Down-Slash Pogo trúng cọc gai hoặc đầu quái trong Hollow Knight, hệ thống thường thưởng lại điều gì?",
          options: ["Đặt lại velocity.y hướng lên trên và hồi ngay Dash / Nhảy đôi giữa không trung", "Trừ 50% máu người chơi", "Thoát ra màn hình chính"],
          correctIndex: 0,
          explanation: "Reset Air Dash khi Pogo tạo nên những pha nhào lộn liên hoàn đầy kỹ năng."
        },
        {
          question: "Wall Slide nên giới hạn thông số nào để nhân vật tụt chậm bám theo vách đá?",
          options: ["Giới hạn vận tốc rơi dương (velocity.y = min(velocity.y, WALL_SLIDE_MAX))", "Đặt rotation = 180", "Xóa CollisionShape2D"],
          correctIndex: 0,
          explanation: "Kẹp tốc độ rơi tối đa khi đang ép tường tạo ma sát trượt trực quan."
        }
      ]
    },

    {
      id: "B38", num: 38, courseId: "c-game-feel-pro",
      partTitle: "Khóa con: Phản Hồi Chiến Đấu, Camera Lead & Juice Tổng Hợp",
      title: "Attack Recoil, Hitstop, Camera Look-Ahead & Combat Juice",
      subtitle: "Tổng hòa âm-hình-lực khiến từng nhát kiếm đều có 'sức nặng' kinh ngạc.",
      whatYouLearn: "Player Attack Recoil khi chém trúng đối thủ, Hitstop dùng ignore_time_scale, Hit Flash Shader kết hợp Screen Shake và Camera Look-Ahead nhìn trước theo hướng mặt.",
      whyItMatters: "Là lớp đánh bóng sau cùng nâng tầm trò chơi 2D lên chất lượng phát hành thương mại.",
      simulatorId: "hollow_knight_feel",
      sceneTree: [
        { indent: 0, name: "KnightPlayer", type: "CharacterBody2D", note: "Xử lý Attack Recoil khi trúng địch" },
        { indent: 1, name: "Camera2D", type: "Camera2D", note: "Look-Ahead offset + Trauma Shake" },
        { indent: 1, name: "BodySprite", type: "Sprite2D", note: "ShaderMaterial Local to Scene = true" }
      ],
      sections: [
        {
          heading: "1. Attack Recoil — Lực giật ngược lại chính tay người đánh",
          bodyHtml: `<p>Nhiều game chỉ đẩy lùi con quái (Enemy Knockback) mà quên mất định luật vật lý: khi bạn vung kiếm chém mạnh vào con bọ giáp cứng đang đứng trước mặt (<code class="inline">facing = 1</code>), chính nhân vật của bạn cũng nên <strong>bị dội ngược nhẹ về phía sau (<code class="inline">velocity.x = -facing * 160</code>)</strong> trong tích tắc! Chính độ giật nhẹ này tạo ra cảm giác "chạm vào vật thể rắn" cực kỳ đã tay.</p>`
        },
        {
          heading: "2. Camera Look-Ahead & Dàn nhạc Phản hồi đồng bộ",
          bodyHtml: `<p>Khi người chơi chạy sang phải (<code class="inline">facing = 1</code>), đừng khóa Camera nằm chết ở tâm: hãy dùng <code class="inline">lerp()</code> đẩy nhẹ <code class="inline">$Camera2D.offset.x</code> tới <code class="inline">+48 px</code> về phía mặt nhân vật đang nhìn để luôn thấy trước chướng ngại vật phía xa!</p>`,
          code: `func trigger_combat_juice(hit_enemy: Node, facing_dir: float) -> void:
\t# 1. Phan luc doi nguoc cho nguoi choi
\tvelocity.x = -facing_dir * 160.0
\t# 2. Nhap nhay trang ke dich (ShaderMaterial Local to Scene = true)
\thit_enemy.material.set_shader_parameter("flash_amount", 1.0)
\t# 3. Dong bang thoi gian 60ms (Timer bo qua time_scale!)
\tEngine.time_scale = 0.05
\tawait get_tree().create_timer(0.06, true, false, true).timeout
\tEngine.time_scale = 1.0`
        },
        {
          heading: "3. Checklist 8 yếu tố Game Feel hoàn chỉnh cho dự án 2D",
          bodyHtml: `<ul>
            <li>Di chuyển có Accel/Decel & Turnaround Snap.</li>
            <li>Variable Jump Height, Coyote Time, Jump Buffer, Apex Hang & Corner Correction.</li>
            <li>Zero-gravity Dash (có bóng ma Ghost Trail) + Wall Slide / Pogo nếu hợp thể loại.</li>
            <li>Attack Recoil + Enemy Hit Flash + Hitstop + Trauma Camera Shake + Look-Ahead + SFX Pitch ngẫu nhiên!</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Cộng liên tục Look-Ahead làm Camera bay hẳn ra khỏi nhân vật",
        detail: "Luôn nội suy (lerp) offset.x về mục tiêu cố định (+48 hoặc -48) và tắt hoàn toàn khỏi position."
      },
      challenges: [
        {
          title: "Bài tập 1: Phản lực Attack Recoil + Hitstop + Shader Hit Flash",
          stageType: "physics_move",
          prompt: "Viết hàm <code class=\"inline\">apply_slash_juice(facing_dir)</code> (gọi với <code class=\"inline\">facing_dir = 1.0</code> trong <code class=\"inline\">_ready()</code>): đẩy ngược người chơi <code class=\"inline\">velocity.x = -facing_dir * 160.0</code>, kích hoạt <code class=\"inline\">$EnemySprite.material.set_shader_parameter(\"flash_amount\", 1.0)</code>, và đặt <code class=\"inline\">Engine.time_scale = 0.05</code> kèm <code class=\"inline\">get_tree().create_timer(0.06, true, false, true)</code>.",
          starterCode: `extends CharacterBody2D\n\nfunc _ready():\n\tapply_slash_juice(1.0)\n\nfunc apply_slash_juice(facing_dir):\n\tpass`,
          hint: "velocity.x = -facing_dir * 160.0\n$EnemySprite.material.set_shader_parameter(\"flash_amount\", 1.0)\nEngine.time_scale = 0.05\nget_tree().create_timer(0.06, true, false, true)",
          solution: `extends CharacterBody2D\n\nfunc _ready():\n\tapply_slash_juice(1.0)\n\nfunc apply_slash_juice(facing_dir):\n\tvelocity.x = -facing_dir * 160.0\n\t$EnemySprite.material.set_shader_parameter("flash_amount", 1.0)\n\tEngine.time_scale = 0.05\n\tget_tree().create_timer(0.06, true, false, true)`,
          simConfig: {},
          tests: [
            { label: "Attack Recoil đẩy ngược velocity.x == -160.0", check: (r) => Math.abs(r.state.velocity.x - (-160)) < 1 },
            { label: "Kích hoạt flash_amount = 1.0 và Engine.time_scale = 0.05 + ignore_ts=true", check: (r) => r.mockNodes.get("$EnemySprite")?.material?._params?.flash_amount === 1 && r.callsLog.some(c => c.includes("ignore_ts=true")) }
          ]
        },
        {
          title: "Bài tập 2: Camera Look-Ahead nhìn trước theo hướng nhân vật",
          stageType: "camera_shake",
          prompt: "Cho <code class=\"inline\">var facing = -1.0</code> và <code class=\"inline\">var look_offset_x = 0.0</code>. Trong hàm <code class=\"inline\">update_look_ahead()</code> (gọi trong <code class=\"inline\">_ready()</code>), dùng <code class=\"inline\">lerp(look_offset_x, facing * 48.0, 0.5)</code> rồi gán vào <code class=\"inline\">$Camera2D.offset = Vector2(look_offset_x, 0)</code>.",
          starterCode: `extends CharacterBody2D\n\nvar facing: float = -1.0\nvar look_offset_x: float = 0.0\n\nfunc _ready():\n\tupdate_look_ahead()\n\nfunc update_look_ahead():\n\tpass`,
          hint: "look_offset_x = lerp(look_offset_x, facing * 48.0, 0.5)\n$Camera2D.offset = Vector2(look_offset_x, 0)",
          solution: `extends CharacterBody2D\n\nvar facing: float = -1.0\nvar look_offset_x: float = 0.0\n\nfunc _ready():\n\tupdate_look_ahead()\n\nfunc update_look_ahead():\n\tlook_offset_x = lerp(look_offset_x, facing * 48.0, 0.5)\n\t$Camera2D.offset = Vector2(look_offset_x, 0)`,
          simConfig: {},
          tests: [
            { label: "look_offset_x nội suy đúng tới -24.0", check: (r) => Math.abs(r.env.look_offset_x - (-24)) < 1 },
            { label: "$Camera2D.offset.x == -24.0", check: (r) => Math.abs((r.mockNodes.get("$Camera2D")?.offset?.x ?? 0) - (-24)) < 1 }
          ]
        }
      ],
      quizzes: [
        {
          question: "Attack Recoil khác với Enemy Knockback ở điểm nào?",
          options: ["Attack Recoil đẩy nhẹ chính người chơi ngược lại hướng chém để tạo cảm giác kiếm chạm vào vật cứng", "Attack Recoil làm nhân vật tàng hình", "Attack Recoil tắt tiếng game"],
          correctIndex: 0,
          explanation: "Phản lực nhẹ ngược chiều giúp cú chém có trọng lượng vật lý chân thực."
        },
        {
          question: "Camera Look-Ahead làm gì để hỗ trợ người chơi?",
          options: ["Dịch nhẹ vùng nhìn Camera về phía nhân vật đang quay mặt để thấy sớm gai và kẻ địch phía trước", "Phóng to nhân vật lên 5 lần", "Đóng băng Camera đứng im suốt ván"],
          correctIndex: 0,
          explanation: "Người chơi có thêm tầm nhìn ở phía chuẩn bị chạy tới thay vì phía sau lưng."
        },
        {
          question: "Để hiệu ứng Hit Flash (ShaderMaterial) chỉ nhấp nháy đúng con quái bị chém mà không nháy cả bản đồ, phải bật cài đặt nào?",
          options: ["Resource -> Local to Scene = true trên ShaderMaterial", "One Shot = true", "Visible On Screen"],
          correctIndex: 0,
          explanation: "Local to Scene tách riêng thông số Shader cho từng bản thể quái độc lập."
        }
      ]
    }
  ];

  global.LESSONS_FEEL = LESSONS_FEEL;
})(window);
