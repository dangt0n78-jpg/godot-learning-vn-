/* =========================================================
   PART 2: Godot 4 Editor, Inspector & Non-Code Mastery (E01 - E12)
   Directly translated & structured from official https://docs.godotengine.org/en/stable/
   Zero coding challenge required — Interactive Editor Labs + Official Docs Quizzes
   ========================================================= */
(function (global) {
  "use strict";

  const LESSONS_EDITOR = [
    {
      id: "E01", num: 39, courseId: "c-editor-workspace", isEditorOnly: true,
      partTitle: "Khóa con: Làm Quen Workspace & Import Tài Nguyên",
      title: "Project Manager, 4 Màn Hình Chính & Cấu Trúc Editor",
      subtitle: "Dịch từ Godot Docs: First look at Godot's editor & Design Philosophy.",
      docsUrl: "https://docs.godotengine.org/en/stable/getting_started/introduction/first_look_at_the_godot_editor.html",
      whatYouLearn: "Cửa sổ Project Manager (Forward+ vs Mobile vs Compatibility), 4 thanh Workspaces (2D, 3D, Script, AssetLib), hệ thống Dock kéo thả và các nút chạy kiểm thử F5/F6/F8.",
      whyItMatters: "Giúp bạn làm chủ toàn bộ bố cục trình soạn thảo Godot 4 trước khi bắt tay thiết kế màn chơi.",
      simulatorId: "editor_workspace_lab",
      sceneTree: [
        { indent: 0, name: "ProjectWindow", type: "Window", note: "Mở từ Project Manager (res://project.godot)" },
        { indent: 1, name: "MainScreen_2D", type: "Node2D", note: "Làm việc đồ họa 2D & UI" },
        { indent: 1, name: "BottomPanel", type: "Control", note: "Output, Debugger, Audio, Animation, TileSet" }
      ],
      sections: [
        {
          heading: "1. Project Manager & Chọn Renderer (Bộ kết xuất đồ họa)",
          bodyHtml: `<p>Khi mở Godot Engine, màn hình đầu tiên xuất hiện là <strong>Project Manager</strong>. Tại đây bạn quản lý các dự án trên máy, tạo dự án mới (<strong>New</strong>), nhập dự án có sẵn (<strong>Import</strong>) qua tệp <code class="inline">project.godot</code>, hoặc tải mẫu/add-on cộng đồng từ mục <strong>Asset Library Projects</strong>.</p>
          <p>Khi tạo dự án 2D mới trong Godot 4, bạn được chọn 1 trong 3 Renderer:</p>
          <ul>
            <li><strong>Forward+:</strong> Mạnh nhất cho máy tính Desktop (Vulkan/D3D12), đầy đủ hiệu ứng đồ họa cao cấp.</li>
            <li><strong>Mobile:</strong> Tối ưu hóa cho Android/iOS và 2D nhẹ mượt trên thiết bị di động.</li>
            <li><strong>Compatibility (OpenGL 3 / WebGL 2):</strong> Khuyên dùng nếu bạn muốn game 2D chạy mượt mà cả trên <strong>trình duyệt Web (HTML5)</strong> và máy tính cấu hình cũ!</li>
          </ul>`
        },
        {
          heading: "2. Bốn Màn Hình Chính (Main Screens) & Bottom Panel",
          bodyHtml: `<p>Chính giữa thanh trên cùng của Editor là 4 không gian làm việc chuyển nhanh bằng phím tắt:</p>
          <ul>
            <li><strong>2D (<code class="inline">Ctrl + F1</code>):</strong> Thiết kế cấp độ 2D, Sprite, TileMap và giao diện UI (<code class="inline">Control</code>).</li>
            <li><strong>3D (<code class="inline">Ctrl + F2</code>):</strong> Bố trí không gian 3 chiều và ánh sáng 3D.</li>
            <li><strong>Script (<code class="inline">Ctrl + F3</code>):</strong> Trình viết mã GDScript tích hợp sẵn tài liệu tra cứu API (giữ <code class="inline">Ctrl</code> + click tên hàm hoặc bấm <code class="inline">F1</code> để mở tài liệu ngay trong Editor!).</li>
            <li><strong>AssetLib (<code class="inline">Ctrl + F4</code>):</strong> Kho plugin, shader, asset miễn phí từ thư viện chính thức Godot.</li>
          </ul>
          <p>Dưới cùng màn hình là <strong>Bottom Panel</strong> chứa <em>Output</em> (nhật ký in ra), <em>Debugger</em>, <em>Audio</em>, <em>Animation</em>, <em>Shader Editor</em>, và <em>TileSet/TileMap</em> (tự hiện thêm khi chọn Node tương ứng).</p>`
        },
        {
          heading: "3. Cụm nút Playtest góc trên bên phải Editor",
          bodyHtml: `<ol>
            <li><strong>Run Project (<code class="inline">F5</code>):</strong> Chạy toàn bộ game bắt đầu từ <em>Main Scene</em> cấu hình trong Project Settings.</li>
            <li><strong>Run Current Scene (<code class="inline">F6</code>):</strong> Chạy thử riêng Scene đang mở trên tab Viewport — cực kỳ hữu ích khi kiểm thử nhanh nhân vật hoặc quái vật!</li>
            <li><strong>Stop (<code class="inline">F8</code>):</strong> Dừng game đang chạy; bên cạnh còn có nút <strong>Pause</strong> và <strong>Step</strong> từng frame khi gỡ lỗi.</li>
          </ol>`
        }
      ],
      commonBug: {
        title: "Chạy bằng F5 nhưng luôn mở nhầm màn thử nghiệm cũ",
        detail: "F5 luôn khởi chạy Main Scene cố định. Để chạy thử màn chơi đang mở trên tab hiện tại, hãy bấm F6 (hoặc chuột phải vào tệp .tscn -> Set as Main Scene)."
      },
      challenges: [],
      quizzes: [
        {
          question: "Theo tài liệu Godot Docs, nếu mục tiêu chính là game 2D chạy ổn định trên cả trình duyệt Web lẫn máy cấu hình yếu, bạn nên chọn Renderer nào khi tạo dự án?",
          options: ["Compatibility", "Forward+", "Renderer 3D Raytracing"],
          correctIndex: 0,
          explanation: "Compatibility dùng OpenGL 3 / WebGL 2, nhẹ và tương thích rộng nhất cho game 2D Desktop & Web."
        },
        {
          question: "Phím tắt nào chạy riêng chỉ Scene hiện đang mở trên màn hình Editor thay vì chạy từ Main Scene?",
          options: ["F5", "F6", "F1"],
          correctIndex: 1,
          explanation: "F5 chạy toàn dự án (Main Scene), còn F6 chỉ chạy thử Scene đang mở hiện tại."
        },
        {
          question: "Trong Godot Script Editor, phím tắt nào mở nhanh cửa sổ tra cứu tài liệu chính thức (Search Help) cho các lớp Node built-in?",
          options: ["F1", "Ctrl + Q", "Shift + F8"],
          correctIndex: 0,
          explanation: "Nhấn F1 (hoặc giữ Ctrl + click vào tên lớp/hàm) mở tài liệu tra cứu ngoại tuyến tích hợp ngay trong Godot."
        }
      ]
    },

    {
      id: "E02", num: 40, courseId: "c-editor-workspace", isEditorOnly: true,
      partTitle: "Khóa con: Làm Quen Workspace & Import Tài Nguyên",
      title: "Scene Dock, FileSystem Dock & Import Hình Ảnh (Nearest vs Linear)",
      subtitle: "Dịch từ Godot Docs: Nodes & Scenes, FileSystem dock và Importing images.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html",
      whatYouLearn: "Quản lý cây Scene Dock (tạo, nhân bản, Instantiate, Scene Unique Name %), thư mục dự án res:// trong FileSystem Dock và thiết lập bộ lọc ảnh Import Nearest vs Linear.",
      whyItMatters: "Khắc phục triệt để lỗi ảnh Pixel Art bị mờ nhòe khi phóng to và quản lý cây Scene gọn gàng.",
      simulatorId: "editor_workspace_lab",
      sceneTree: [
        { indent: 0, name: "LevelBase", type: "Node2D", note: "Thử chuột phải -> Instantiate Child Scene" },
        { indent: 1, name: "PixelHero", type: "Sprite2D", note: "Import Preset: 2D Pixel (Nearest)" },
        { indent: 1, name: "BackgroundArt", type: "Sprite2D", note: "Import: Linear Filter cho tranh vẽ HD" }
      ],
      sections: [
        {
          heading: "1. Scene Dock — Quản lý cây phân cấp Node không code",
          bodyHtml: `<p>Nằm mặc định ở góc trên bên trái là <strong>Scene Dock</strong>:</p>
          <ul>
            <li>Nút <strong>+ (Add Child Node, <code class="inline">Ctrl + A</code>):</strong> Tạo Node mới gắn làm con của Node đang chọn.</li>
            <li>Nút <strong>biểu tượng Mắt xích (Instantiate Child Scene, <code class="inline">Ctrl + Shift + A</code>):</strong> Nhúng một tệp Scene <code class="inline">.tscn</code> hoàn chỉnh (như Cây cối, Kẻ địch, Đồng xu) làm con của màn chơi hiện tại. Có thể bấm icon Mở Scene bên cạnh để sửa bản gốc!</li>
            <li><strong>Chuột phải vào Node -> Editable Children:</strong> Cho phép chỉnh riêng vị trí/thuộc tính một bản thể Scene con mà không phá hỏng Scene gốc.</li>
            <li><strong>Access as Unique Name (%):</strong> Đánh dấu biểu tượng <code class="inline">%</code> giúp đường dẫn tới nút đó luôn cố định trong cả Scene kể cả khi bạn lồng nó sâu hơn về sau.</li>
          </ul>`
        },
        {
          heading: "2. FileSystem Dock (res://) & Tệp .import ẩn danh",
          bodyHtml: `<p><strong>FileSystem Dock</strong> hiển thị mọi tệp nằm trong thư mục gốc dự án (<code class="inline">res://</code>). Theo khuyến cáo từ Godot Docs: <strong>Mọi thao tác đổi tên hay di chuyển thư mục tệp ảnh/scene PHẢI thực hiện bên trong FileSystem Dock của Godot</strong> (đừng kéo di chuyển bằng Windows Explorer bên ngoài), nhờ thế Godot tự động cập nhật lại toàn bộ đường dẫn tham chiếu trong mọi Scene liên quan mà không gây vỡ link!</p>`
        },
        {
          heading: "3. Import Dock: Chọn Nearest cho Pixel Art vs Linear cho HD",
          bodyHtml: `<p>Khi chép ảnh <code class="inline">.png</code> vào dự án, chọn tệp ảnh trong FileSystem Dock rồi mở tab <strong>Import</strong> (thường nằm cạnh tab Scene Dock). Hai bộ lọc quan trọng nhất trong tài liệu chính thức <em>Importing images</em>:</p>
          <ul>
            <li><strong>Nearest (Nearest-Neighbor):</strong> Lấy màu của đúng điểm ảnh gần nhất mà <em>không pha trộn làm mờ</em>. Kết quả giữ sắc cạnh ô vuông sắc nét 100% — bắt buộc cho game Pixel Art! Có thể đặt mặc định toàn dự án qua <em>Project Settings -> Rendering -> Textures -> Default Texture Filter = Nearest</em>.</li>
            <li><strong>Linear (Bilinear):</strong> Trộn mượt 4 điểm ảnh kề nhau giúp đường cong tranh vẽ HD độ phân giải cao trông mềm mịn không bị răng cưa.</li>
          </ul>
          <p>Nhớ bấm nút <strong>Reimport</strong> sau khi thay đổi cài đặt trong Import Dock!</p>`
        }
      ],
      commonBug: {
        title: "Ảnh Pixel Art vừa đưa vào Godot bị mờ tịt như ảnh nén",
        detail: "Mặc định Godot bật Texture Filter = Linear. Hãy vào Project Settings -> Rendering -> Textures -> Default Texture Filter đổi sang Nearest (hoặc chỉnh từng Sprite2D -> CanvasItem -> Texture -> Filter)."
      },
      challenges: [],
      quizzes: [
        {
          question: "Theo tài liệu 'Importing images' của Godot Docs, vì sao game Pixel Art phải đổi Texture Filter từ Linear sang Nearest?",
          options: ["Nearest đọc đúng pixel gần nhất không làm mờ viền, giữ cạnh vuông sắc nét", "Nearest tự tăng độ phân giải ảnh lên 4K", "Linear không hỗ trợ tệp .png"],
          correctIndex: 0,
          explanation: "Linear trộn màu các pixel lân cận nên làm hình Pixel Art bị nhòe khi phóng to."
        },
        {
          question: "Để đổi tên thư mục chứa các tệp .tscn hoặc .png mà không làm hỏng tham chiếu đường dẫn trong hàng chục Scene khác, bạn nên làm ở đâu?",
          options: ["Đổi trực tiếp bên trong FileSystem Dock của Godot Editor", "Đổi bằng Windows File Explorer ngoài màn hình Desktop", "Xóa đi tạo lại từ đầu"],
          correctIndex: 0,
          explanation: "FileSystem Dock tự động quét và cập nhật lại toàn bộ tham chiếu UUID/đường dẫn trong mọi Scene."
        },
        {
          question: "Trong Scene Dock, biểu tượng mắt xích (Instantiate Child Scene / Ctrl+Shift+A) dùng để làm gì?",
          options: ["Nhúng một Scene (.tscn) đã tạo sẵn vào Scene hiện tại như một đối tượng tái sử dụng", "Khóa vị trí Node không cho di chuyển", "Xóa toàn bộ nhánh con"],
          correctIndex: 0,
          explanation: "Instantiate tạo bản sao liên kết tới Scene gốc giúp chỉnh sửa hàng loạt cực nhanh."
        }
      ]
    },

    {
      id: "E03", num: 41, courseId: "c-editor-workspace", isEditorOnly: true,
      partTitle: "Khóa con: Làm Quen Workspace & Import Tài Nguyên",
      title: "Viewport 2D: Công Cụ Q/W/E/R, Snap, Rulers & Lock Nodes",
      subtitle: "Dịch từ Godot Docs: Introduction to 2D & Default Editor Shortcuts.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/editor/default_editor_shortcuts.html",
      whatYouLearn: "Làm chủ thanh công cụ trên đầu Viewport 2D: chế độ Select/Move/Rotate/Scale, dời tâm Pivot bằng V, Grid Snap & Smart Snap, thước đo Rulers/Guides và khóa Lock Node.",
      whyItMatters: "Giúp dàn dựng cảnh game 2D nhanh gấp 5 lần và căn hàng gạch, UI chính xác từng pixel.",
      simulatorId: "editor_workspace_lab",
      sceneTree: [
        { indent: 0, name: "Stage2D", type: "Node2D", note: "Thử các phím Q / W / E / R trong Lab" },
        { indent: 1, name: "PivotDoor", type: "Sprite2D", note: "Đổi điểm xoay Pivot bằng phím V" }
      ],
      sections: [
        {
          heading: "1. Bốn công cụ biến đổi cốt lõi trên thanh 2D Viewport (Q, W, E, R)",
          bodyHtml: `<ul>
            <li><strong>Select Mode (<code class="inline">Q</code>):</strong> Chọn, kéo khung chọn nhiều Node cùng lúc, di chuyển tự do và kéo nắm các tay cầm 8 góc để đổi kích thước.</li>
            <li><strong>Move Mode (<code class="inline">W</code>):</strong> Hiện mũi tên hai trục Đỏ (X) và Xanh lá (Y) để chỉ khóa trượt chính xác theo một chiều ngang hoặc dọc duy nhất.</li>
            <li><strong>Rotate Mode (<code class="inline">E</code>):</strong> Xoay đối tượng quanh điểm tâm (Origin); giữ thêm <code class="inline">Ctrl</code> để xoay nhảy từng nấc 15 độ tròn chẵn!</li>
            <li><strong>Scale Mode (<code class="inline">R</code>):</strong> Kéo dãn theo từng trục X/Y độc lập; giữ <code class="inline">Shift</code> để khóa đều tỉ lệ hai chiều.</li>
            <li><strong>Move Pivot (<code class="inline">V</code>) & Pan Mode (<code class="inline">Space + Drag</code> / chuột giữa):</strong> Phím <code class="inline">V</code> (hoặc biểu tượng chữ thập Pivot trên toolbar) giúp đặt lại tâm xoay (bản lề cửa, gốc chân Y-Sort) cực nhanh!</li>
          </ul>`
        },
        {
          heading: "2. Grid Snap & Smart Snap — Căn thẳng hàng chuẩn xác từng pixel",
          bodyHtml: `<p>Ngay trên thanh công cụ đầu 2D Viewport có hai biểu tượng Nam châm cực kỳ lợi hại được mô tả chi tiết trong <em>Introduction to 2D</em>:</p>
          <ul>
            <li><strong>Use Grid Snap (<code class="inline">Shift + G</code>):</strong> Hút đối tượng bám khít vào ô lưới tọa độ (mặc định bước 8x8 hoặc 16x16 — bấm dấu 3 chấm bên cạnh để bật <em>Always Show Grid</em> và chỉnh bước <em>Grid Step</em>).</li>
            <li><strong>Use Smart Snap:</strong> Tự động phóng ra đường dóng phụ bám theo cạnh biên, tâm giữa và đỉnh góc của các Node lân cận đang có trong Viewport!</li>
          </ul>`
        },
        {
          heading: "3. Thước đo Rulers, Guides & Khóa Node (Lock / Group)",
          bodyHtml: `<p>Trên menu <em>View -> Show Rulers</em>, kéo chuột từ mép thước bên trên hoặc bên trái vào giữa Viewport để tạo các đường kẻ dóng màu xanh (<strong>Guides</strong>) khi thiết kế UI đối xứng.</p>
          <p>Với những Node nền lớn (như ảnh Bầu trời hay Background) rất hay bị bấm nhầm kéo lệch trong lúc xếp nhân vật, hãy chọn nó trên Viewport rồi bấm biểu tượng <strong>Ổ khóa (Lock, <code class="inline">Ctrl + L</code>)</strong> hoặc nút nhóm con (<em>Make sure object's children are not selectable</em>)!</p>`
        }
      ],
      commonBug: {
        title: "Cố gắng kéo mép hộp màu đỏ trên Node con nhưng lại vô tình chọn trúng tấm ảnh nền Background to đùng",
        detail: "Chọn Node Background và bấm biểu tượng Ổ khóa (Ctrl+L) để khóa chọn chuột trực tiếp trên Viewport."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong Godot 2D Viewport, hai nút Smart Snap và Grid Snap trên thanh toolbar có tác dụng gì?",
          options: ["Hút Node bám chính xác vào lưới tọa độ hoặc căn thẳng hàng với mép/tâm của Node khác", "Tăng tốc độ chạy game", "Tự tạo script GDScript mới"],
          correctIndex: 0,
          explanation: "Grid Snap căn theo ô lưới đều đặn, còn Smart Snap tự dóng mép và tâm với các Node bên cạnh."
        },
        {
          question: "Phím tắt nào trong 2D Viewport chuyển nhanh giữa các công cụ Chọn (Select), Di chuyển (Move), Xoay (Rotate) và Phóng to (Scale)?",
          options: ["Q, W, E, R", "Z, X, C, V", "1, 2, 3, 4"],
          correctIndex: 0,
          explanation: "Godot dùng bộ phím chuẩn ngành công nghiệp game: Q (Select), W (Move), E (Rotate), R (Scale)."
        },
        {
          question: "Để khóa tấm ảnh Background khổng lồ không bị vô tình bấm kéo lệch khi thao tác xếp các Sprite nhỏ phía trên, bạn bấm nút nào?",
          options: ["Lock selected node (Ctrl + L)", "Visible (biểu tượng con mắt)", "Editable Children"],
          correctIndex: 0,
          explanation: "Lock giữ ảnh vẫn hiển thị bình thường nhưng không thể chọn nhầm bằng click chuột trên Viewport."
        }
      ]
    },

    {
      id: "E04", num: 42, courseId: "c-editor-inspector", isEditorOnly: true,
      partTitle: "Khóa con: Inspector, Signals GUI & Cài Đặt Dự Án",
      title: "Giải phẫu Bảng Inspector: Revert, Sub-Resources & Make Unique",
      subtitle: "Dịch từ Godot Docs: The Inspector Dock & Resources.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/editor/inspector_dock.html",
      whatYouLearn: "Cấu trúc phân nhóm theo chuỗi kế thừa trong Inspector, thanh Filter Properties, mũi tên Hoàn tác (Revert), chỉnh sửa lồng Sub-Resources, và phân biệt Shared vs Make Unique / Local to Scene.",
      whyItMatters: "Hiểu rõ cơ chế chia sẻ tài nguyên của Godot giúp không bị 'sửa 1 con quái làm hỏng cả đàn quái'.",
      simulatorId: "editor_inspector_lab",
      sceneTree: [
        { indent: 0, name: "ArenaProps", type: "Node2D", note: "Thử thay đổi Z Index và Sub-Resource trong Lab" },
        { indent: 1, name: "CrateA", type: "Sprite2D", note: "Chia sẻ cùng Texture / Material" },
        { indent: 1, name: "CrateB", type: "Sprite2D", note: "Bấm Make Unique để chỉnh tách riêng" }
      ],
      sections: [
        {
          heading: "1. Đọc chuỗi kế thừa trong Inspector Dock & Filter Properties",
          bodyHtml: `<p>Bảng <strong>Inspector</strong> nằm bên phải Editor luôn liệt kê mọi thuộc tính của Node/Resource đang được chọn, xếp từ <strong>lớp cụ thể nhất ở trên xuống lớp cha tổ tiên ở dưới</strong>. Ví dụ chọn <code class="inline">Sprite2D</code> sẽ thấy lần lượt các mục: <em>Sprite2D</em> -> <em>Node2D</em> (Transform) -> <em>CanvasItem</em> (Visibility, Ordering Z Index, Texture Filter) -> <em>Node</em> (Process Mode).</p>
          <p>Thay vì cuộn chuột mệt mỏi, hãy gõ tên thuộc tính vào ô <strong>Filter Properties</strong> ngay trên đầu Inspector (ví dụ gõ <code class="inline">z</code> hoặc <code class="inline">one_way</code>) để lọc tức thì!</p>`
        },
        {
          heading: "2. Nút Hoàn tác Revert (↺) & Pin / Lock Inspector",
          bodyHtml: `<p>Bất kỳ thuộc tính nào bạn vừa sửa khác với giá trị mặc định của Node (hoặc khác với bản gốc của Scene được Instantiate) sẽ lập tức xuất hiện <strong>biểu tượng mũi tên quay ngược (Revert Icon)</strong> nằm ngay bên cạnh. Bấm vào đó thuộc tính tự động trả về mặc định nguyên bản mà không cần nhớ số gốc!</p>
          <p>Nếu cần kéo thả một tệp hoặc chọn Node khác mà không muốn Inspector nhảy sang trang khác, hãy bấm nút <strong>Ổ khóa</strong> ở góc trên cùng bên phải bảng Inspector để ghim cố định đối tượng đang chỉnh.</p>`
        },
        {
          heading: "3. Sub-Resources: Shared mặc định vs Make Unique & Local to Scene",
          bodyHtml: `<p>Theo tài liệu chính thức về <em>Inspector &amp; Resources</em>, khi một thuộc tính chứa Resource lồng bên trong (như <code class="inline">CollisionShape2D.shape</code>, <code class="inline">ShaderMaterial</code>, <code class="inline">StyleBoxFlat</code>, hay <code class="inline">PhysicsMaterial</code>), bạn bấm vào ô đó để xổ ra chỉnh trực tiếp ngay trong Inspector.</p>
          <ul>
            <li><strong>Cẩn trọng khi Copy/Duplicate:</strong> Nhân bản (<code class="inline">Ctrl + D</code>) một <code class="inline">CollisionShape2D</code> hay <code class="inline">Button</code> có Theme box mặc định sẽ khiến <strong>cả 2 Node dùng chung 1 Sub-Resource trong RAM</strong>! Thay đổi kích thước hộp của Node 1 làm Node 2 thay đổi theo!</li>
            <li><strong>Cách tách riêng không code:</strong> Bấm mũi tên nhỏ cạnh Sub-Resource trong Inspector -> chọn <strong>Make Unique</strong> (hoặc bật mục <strong>Resource -> Local to Scene</strong> nếu cần mỗi bản sao tự tạo bản riêng khi chạy game).</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Chỉnh màu ShaderMaterial hoặc cỡ CircleShape2D của một nút/quái thì toàn bộ các bản sao khác bị biến đổi theo",
        detail: "Luôn dùng nút Make Unique (trong Inspector menu thả xuống) hoặc bật Resource -> Local to Scene = true cho Material/Shape."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong bảng Inspector của Godot Editor, mũi tên quay ngược nhỏ xuất hiện bên cạnh một thuộc tính vừa chỉnh dùng để làm gì?",
          options: ["Revert — hoàn tác thuộc tính đó về đúng giá trị mặc định ban đầu", "Xóa Node khỏi màn chơi", "Sao chép giá trị sang tất cả Scene"],
          correctIndex: 0,
          explanation: "Nút Revert chỉ hiển thị cho các thuộc tính đã bị sửa đổi, giúp trả nhanh về giá trị mặc định hoặc Scene gốc."
        },
        {
          question: "Khi nhân bản 2 Node cùng dùng chung một ShaderMaterial hoặc RectangleShape2D, thao tác nào trên Inspector giúp tách riêng dữ liệu cho từng Node?",
          options: ["Chọn Make Unique (hoặc bật Local to Scene)", "Đổi Z Index lên +10", "Tắt Visible"],
          correctIndex: 0,
          explanation: "Resources mặc định được chia sẻ; Make Unique tạo bản sao độc lập cho Sub-Resource đó."
        },
        {
          question: "Trong Inspector của CanvasItem (Sprite2D / Control), thuộc tính Ordering -> Z Index kiểm soát điều gì?",
          options: ["Thứ tự vẽ trước/sau theo trục Z (số lớn hơn vẽ đè lên trên)", "Tốc độ chạy nhân vật", "Âm lượng âm thanh"],
          correctIndex: 0,
          explanation: "Z Index sắp xếp lớp hiển thị 2D độc lập với thứ tự trên cây Scene nếu muốn nổi lên hoặc chìm xuống."
        }
      ]
    },

    {
      id: "E05", num: 43, courseId: "c-editor-inspector", isEditorOnly: true,
      partTitle: "Khóa con: Inspector, Signals GUI & Cài Đặt Dự Án",
      title: "Node Dock (Signals & Groups): Kết Nối Giao Diện Không Cần Code",
      subtitle: "Dịch từ Godot Docs: Using signals (Editor UI) & Node Groups.",
      docsUrl: "https://docs.godotengine.org/en/stable/getting_started/step_by_step/signals.html",
      whatYouLearn: "Mở tab Node (cạnh Inspector) để kết nối Signal qua hộp thoại Connect GUI, các tùy chọn Advanced (One Shot, Deferred, Unbind Arguments) và quản lý Groups trực quan.",
      whyItMatters: "Giúp bạn nối sự kiện nút bấm UI, Timer hết giờ, Area2D chạm xu nhanh chóng bằng chuột mà không sợ sai tên tín hiệu.",
      simulatorId: "editor_inspector_lab",
      sceneTree: [
        { indent: 0, name: "StartMenu", type: "Control", note: "Gắn script nhận tín hiệu" },
        { indent: 1, name: "StartButton", type: "Button", note: "Node Dock -> Signals -> pressed()" },
        { indent: 1, name: "IntroTimer", type: "Timer", note: "Signals -> timeout() (chế độ One Shot)" }
      ],
      sections: [
        {
          heading: "1. Tab Node -> Signals: Kết nối sự kiện hoàn toàn bằng giao diện",
          bodyHtml: `<p>Nằm ngay cạnh tab <em>Inspector</em> ở bên phải là tab <strong>Node</strong> chứa hai bảng con: <strong>Signals</strong> và <strong>Groups</strong>. Theo hướng dẫn <em>Using signals</em> chính thức của Godot Docs, bạn có thể nối bất kỳ tín hiệu nào trong 4 cú click:</p>
          <ol>
            <li>Chọn Node phát tín hiệu trong Scene Dock (ví dụ <code class="inline">StartButton</code> hoặc <code class="inline">CoinArea</code>).</li>
            <li>Mở tab <strong>Node -> Signals</strong> -> bấm đúp chuột vào tín hiệu cần nghe (như <code class="inline">pressed()</code> hoặc <code class="inline">body_entered</code>).</li>
            <li>Trong hộp thoại <em>Connect a Signal to a Method</em>: chọn Node đích đang có gắn Script nhận sự kiện -> giữ tên hàm gợi ý (hoặc đổi tên theo ý muốn) -> bấm <strong>Connect</strong>.</li>
            <li>Godot tự động mở tệp script, tạo sẵn khung hàm với biểu tượng mũi tên xanh lá bên lề báo hiệu đã nối GUI thành công!</li>
          </ol>`
        },
        {
          heading: "2. Tùy chọn Advanced bên trong hộp thoại Connect Signal",
          bodyHtml: `<p>Nếu gạt nút <strong>Advanced</strong> ở góc dưới phải hộp thoại kết nối Signal, bạn có thêm các công cụ rất mạnh hoàn toàn không cần code thủ công:</p>
          <ul>
            <li><strong>Deferred:</strong> Xếp tín hiệu chạy an toàn vào cuối frame (rất hữu ích khi Signal vật lý kích hoạt xóa hoặc đổi trạng thái hình học!).</li>
            <li><strong>One Shot:</strong> Sau khi nhận tín hiệu ĐÚNG 1 LẦN đầu tiên, Godot tự động ngắt kết nối (lý tưởng cho cutscene mở cửa 1 lần duy nhất!).</li>
            <li><strong>Unbind / Bind Arguments:</strong> Thêm hoặc lược bớt tham số truyền vào hàm đích khi nối hai Node khác chữ ký hàm!</li>
          </ul>`
        },
        {
          heading: "3. Tab Node -> Groups: Phân loại đối tượng nhanh gọn",
          bodyHtml: `<p>Bên cạnh Signals là tab <strong>Groups</strong> cho phép gắn nhãn phân loại (ví dụ <code class="inline">player</code>, <code class="inline">enemies</code>, <code class="inline">destructible</code>) cho từng Node hoặc Scene trực tiếp trong Editor (Scene Groups áp dụng cục bộ cho từng cảnh, Global Groups dùng chung cả dự án với màu đánh dấu riêng biệt).</p>`
        }
      ],
      commonBug: {
        title: "Không bấm được nút Connect vì Node nhận không có màu xanh hoặc báo lỗi không thấy Script",
        detail: "Hộp thoại Connect chỉ cho nối vào những Node đã được gắn Script (.gd) trước đó để Godot có chỗ chèn hàm xử lý tự động."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong hộp thoại kết nối Signal bằng GUI của Godot Editor, tùy chọn 'One Shot' ở chế độ Advanced có tác dụng gì?",
          options: ["Tự động ngắt kết nối ngay sau khi Signal kích hoạt lần đầu tiên", "Bắn 1 viên đạn", "Chạy liên tục mỗi frame"],
          correctIndex: 0,
          explanation: "One Shot giúp các sự kiện chỉ xảy ra một lần (như nhặt rương hoặc kích hoạt thoại đầu màn) tự dọn dẹp kết nối."
        },
        {
          question: "Tab 'Node' (chứa Signals và Groups) mặc định nằm chung cụm Panel nào trong Godot Editor?",
          options: ["Cạnh tab Inspector ở phía bên phải", "Bên dưới Bottom Panel Audio", "Trong Project Manager"],
          correctIndex: 0,
          explanation: "Inspector, Node (Signals/Groups) và History nằm cạnh nhau theo mặc định ở phía phải màn hình."
        },
        {
          question: "Vì sao Node đích cần được gắn sẵn tệp Script trước khi chọn làm Receiver trong hộp thoại Connect Signal?",
          options: ["Để Godot có thể tự động chèn phương thức hàm nhận tín hiệu vào đúng tệp script đó", "Để Node hiển thị hình ảnh", "Để bật Physics"],
          correctIndex: 0,
          explanation: "Tín hiệu kết nối GUI phải trỏ tới một hàm tồn tại bên trong script của Node nhận."
        }
      ]
    },

    {
      id: "E06", num: 44, courseId: "c-editor-inspector", isEditorOnly: true,
      partTitle: "Khóa con: Inspector, Signals GUI & Cài Đặt Dự Án",
      title: "Project Settings: Input Map, Layer Names & Multiple Resolutions",
      subtitle: "Dịch từ Godot Docs: Project Settings, InputMap & Multiple resolutions.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html",
      whatYouLearn: "Cấu trúc Project Settings (project.godot), đặt tên hành động phím/tay cầm ở Input Map + Deadzone, đặt tên Physics 2D Layers, và chọn Stretch Mode (canvas_items / viewport) + Aspect (keep / expand).",
      whyItMatters: "Giúp game hỗ trợ đủ cả bàn phím lẫn tay cầm và hiển thị đẹp trên mọi màn hình từ 16:9 tới 21:9 Ultrawide.",
      simulatorId: "editor_inspector_lab",
      sceneTree: [
        { indent: 0, name: "ProjectSettings", type: "Resource", note: "Lưu tự động vào tệp res://project.godot" }
      ],
      sections: [
        {
          heading: "1. Input Map — Tách hành động game khỏi từng phím cứng",
          bodyHtml: `<p>Mở <strong>Project -> Project Settings -> Input Map</strong> để tạo các hành động trừu tượng (Action) như <code class="inline">move_left</code>, <code class="inline">jump</code>, <code class="inline">dash</code>:</p>
          <ul>
            <li>Nhấn dấu <strong>+ Add New Action</strong> -> bấm dấu <strong>+</strong> trên dòng hành động để gắn cùng lúc nhiều đầu vào (Phím mũi tên + WASD + Cần gạt Joypad / Nút A tay cầm!).</li>
            <li>Chỉnh thanh <strong>Deadzone</strong> (mặc định <code class="inline">0.2–0.5</code>) để loại bỏ hiện tượng cần gạt analog bị trôi nhẹ khi tay người chơi không chạm tới!</li>
          </ul>`
        },
        {
          heading: "2. Layer Names -> 2D Physics & 2D Render",
          bodyHtml: `<p>Thay vì phải nhớ thuộc lòng Layer 1 là gì, Layer 4 là gì, hãy mở <strong>Layer Names -> 2D Physics</strong> trong Project Settings để đặt nhãn chữ (<code class="inline">World</code>, <code class="inline">Player</code>, <code class="inline">Enemy</code>, <code class="inline">Hitbox</code>). Tên này lập tức hiện lên mọi bảng Inspector khi bạn rê chuột lên các ô số Collision!</p>`
        },
        {
          heading: "3. Display -> Window -> Stretch (Đa độ phân giải chuẩn Godot Docs)",
          bodyHtml: `<p>Theo trang tài liệu <em>Multiple resolutions</em> của Godot Docs, có 3 chế độ <strong>Stretch Mode</strong> và 5 chế độ <strong>Aspect</strong> quan trọng nhất:</p>
          <ul>
            <li><strong>Stretch Mode = <code class="inline">canvas_items</code>:</strong> Co giãn trực tiếp toàn bộ đồ họa 2D &amp; chữ UI sắc nét theo kích thước cửa sổ thực tế (phù hợp game HD/Vector).</li>
            <li><strong>Stretch Mode = <code class="inline">viewport</code>:</strong> Khóa vẽ đúng độ phân giải gốc (ví dụ 320x180 hoặc 640x360) rồi phóng toàn màn hình lên — giúp mọi pixel art khóa khít ô lưới không bao giờ bị vỡ tỉ lệ pixel không đều!</li>
            <li><strong>Aspect = <code class="inline">keep</code></strong> (chèn viền đen giữ nguyên khung hình), <strong><code class="inline">keep_height</code></strong> (mở rộng chiều ngang cho màn hình Ultrawide), hay <strong><code class="inline">expand</code></strong> (mở rộng tự do không viền đen, nhớ neo UI Controls đúng các góc!).</li>
          </ul>`
        }
      ],
      commonBug: {
        title: "Chỉnh chế độ Stretch Aspect = Ignore khiến hình tròn biến thành hình bầu dục méo xệch",
        detail: "Chỉ dùng keep, keep_height, keep_width hoặc expand để bảo toàn tỉ lệ vuông góc 1:1 cho hình ảnh 2D."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong Project Settings -> Display -> Window -> Stretch, chế độ nào phù hợp nhất cho game Pixel Art cần mọi pixel khóa khít độ phân giải gốc rồi mới phóng to?",
          options: ["viewport", "disabled", "ignore"],
          correctIndex: 0,
          explanation: "Mode = viewport render cả Scene ở đúng độ phân giải gốc cố định trước khi phóng đại lên cửa sổ người chơi."
        },
        {
          question: "Thông số 'Deadzone' bên cạnh mỗi hành động trong Project Settings -> Input Map dùng để làm gì?",
          options: ["Bỏ qua các tín hiệu rung/trôi nhỏ từ cần analog tay cầm khi ở gần vị trí nghỉ 0", "Tăng tốc độ phím bấm", "Khóa bàn phím"],
          correctIndex: 0,
          explanation: "Deadzone giúp nhân vật không tự trôi chầm chậm khi tay cầm analog hơi lỏng."
        },
        {
          question: "Mọi thay đổi cấu hình bạn chỉnh trong cửa sổ Project Settings được Godot lưu vào tệp văn bản nào?",
          options: ["project.godot ở thư mục gốc dự án", "res://save.json", "main.gd"],
          correctIndex: 0,
          explanation: "Tệp project.godot nắm giữ toàn bộ thiết lập InputMap, Layer Names, Main Scene và Display."
        }
      ]
    },

    {
      id: "E07", num: 45, courseId: "c-editor-2d-ui", isEditorOnly: true,
      partTitle: "Khóa con: Công Cụ Thiết Kế Màn Chơi, Hoạt Ảnh & UI",
      title: "TileSet & TileMapLayer Editor: Atlas, Physics & Terrains",
      subtitle: "Dịch từ Godot Docs: Using TileSets & Using TileMaps (Godot 4.3+).",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html",
      whatYouLearn: "Cấu hình TileSet Resource, cắt ô SpriteSheet (Atlas Setup), vẽ Physics Layer & Occlusion Layer trực quan cho từng ô gạch, thiết lập Terrains (Auto-Tiling) và công cụ sơn TileMap.",
      whyItMatters: "Xây dựng cả một thế giới game 2D rộng lớn có sẵn tường va chạm và đổ bóng mà không phải đặt thủ công hàng nghìn StaticBody2D.",
      simulatorId: "editor_tileset_theme_lab",
      sceneTree: [
        { indent: 0, name: "WorldMap", type: "Node2D", note: "Chứa nhiều lớp TileMapLayer độc lập" },
        { indent: 1, name: "GroundLayer", type: "TileMapLayer", note: "Lớp đất nền dùng chung TileSet" },
        { indent: 1, name: "WallLayer", type: "TileMapLayer", note: "Bật Physics Layer + Occlusion Layer trên TileSet" }
      ],
      sections: [
        {
          heading: "1. Khởi tạo TileSet Resource & Cắt Atlas từ SpriteSheet",
          bodyHtml: `<p>Thêm Node <code class="inline">TileMapLayer</code> vào Scene -> trong Inspector mục <strong>Tile Set</strong> chọn <em>New TileSet</em> và đặt đúng kích thước một ô gạch (ví dụ <code class="inline">Tile Size = 16 x 16</code> hoặc <code class="inline">32 x 32</code>).</p>
          <p>Mở bảng <strong>TileSet</strong> ở dưới Bottom Panel: chỉ cần kéo thả tệp ảnh SpriteSheet từ FileSystem Dock thả vào vùng danh sách bên trái -> bấm <strong>Yes</strong> khi Godot hỏi tự động tạo ô gạch theo lưới (<em>Setup</em> tool). Ngoài ra bạn còn chỉnh độ lệch lề (<em>Margins / Separation</em>) nếu ảnh gạch có đường viền khoảng cách!</p>`
        },
        {
          heading: "2. Gắn Va Chạm (Physics Layers), Navigation & Bóng Đổ (Occlusion) lên Gạch",
          bodyHtml: `<p>Trong Inspector của tài nguyên <code class="inline">TileSet</code>, bấm mở mục <strong>Physics Layers -> Add Element</strong> (và <strong>Occlusion Layers</strong> nếu muốn tường gạch cản sáng đèn 2D!). Sau đó quay xuống tab <strong>TileSet -> Paint -> chọn Select a property -> Physics Layer 0</strong> và quét chọn các ô gạch tường để tự động đắp khối va chạm hình vuông hoặc kéo chỉnh đa giác dốc nghiêng (Slope) bằng chuột!</p>`
        },
        {
          heading: "3. Terrains (Auto-Tiling thông minh) & Công cụ sơn TileMap",
          bodyHtml: `<p>Tính năng cực mạnh của Godot TileSet là <strong>Terrains</strong>: bạn thêm 1 <em>Terrain Set -> Add Terrain</em> (ví dụ "Cỏ", "Tường Đá"), rồi dùng công cụ Paint Terrain tô đánh dấu vị trí tâm và các cạnh tiếp giáp (Center bit + Peering bits) lên các mảnh gạch viền/góc.</p>
          <p>Từ đó khi chuyển sang tab <strong>TileMap</strong> ở Bottom Panel và chọn cọ <strong>Terrains</strong>, bạn chỉ việc kéo chuột quét vùng rộng hoặc đường thẳng — Godot tự động chọn đúng mảnh góc trên-trái, mảnh viền dưới hay mảnh lõi ở giữa tức thì! Kết hợp cùng các cọ <strong>Paint</strong>, <strong>Line</strong> (<code class="inline">Shift</code>), <strong>Rect</strong> (<code class="inline">Ctrl+Shift</code>), <strong>Bucket Fill</strong>, và nút <strong>Random</strong> biến tấu cỏ hoa ngẫu nhiên.</p>`
        }
      ],
      commonBug: {
        title: "Sơn gạch tường khắp bản đồ nhưng chạy game Player đi xuyên qua hết",
        detail: "Quên bước thêm Physics Layer trong Inspector của TileSet và quên tô Physics shape cho các ô tường trong tab TileSet -> Paint."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong Godot 4 TileSet, tính năng nào cho phép chỉ cần quét cọ vẽ một mảng đường đi và Editor tự động ghép đúng các ô gạch góc/cạnh/giữa liền mạch?",
          options: ["Terrains (Auto-Tiling)", "Collision Mask", "CanvasModulate"],
          correctIndex: 0,
          explanation: "Terrains sử dụng bảng Peering Bits đánh dấu cạnh kết nối để tự chọn mảnh gạch phù hợp xung quanh."
        },
        {
          question: "Để những viên gạch tường vẽ trên TileMapLayer biết tự chặn tia sáng của PointLight2D tạo bóng đổ, bạn thêm mục nào trong Inspector của TileSet?",
          options: ["Occlusion Layers", "Custom Data Layers", "Parallax2D"],
          correctIndex: 0,
          explanation: "Occlusion Layers cho phép gán đa giác LightOccluder trực tiếp lên từng ô gạch trong Atlas."
        },
        {
          question: "Vì sao Godot 4.3+ khuyến khích tách nhiều Node TileMapLayer riêng (Ground, Walls, Foreground) thay vì một Node khổng lồ duy nhất?",
          options: ["Dễ đặt Player chen vào giữa lớp nền và lớp tán cây trên đầu, dễ quản lý Z Index & Y-Sort độc lập", "Mỗi TileMapLayer chỉ chứa tối đa 10 ô", "Bắt buộc cho 3D"],
          correctIndex: 0,
          explanation: "Các Node TileMapLayer riêng biệt có thể dùng chung 1 TileSet nhưng kiểm soát độc lập chiều sâu, shader và Y-Sort."
        }
      ]
    },

    {
      id: "E08", num: 46, courseId: "c-editor-2d-ui", isEditorOnly: true,
      partTitle: "Khóa con: Công Cụ Thiết Kế Màn Chơi, Hoạt Ảnh & UI",
      title: "Animation Panel, Keyframes, RESET Track & Curves Nội Suy",
      subtitle: "Dịch từ Godot Docs: Introduction to the animation features & 2D Sprite Animation.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/animation/introduction_animating.html",
      whatYouLearn: "Cắt ảnh SpriteSheet bằng SpriteFrames hoặc Hframes/Vframes, đóng khóa Keyframe bằng nút Chìa khóa trên Inspector, hiểu tác dụng của RESET animation và 3 đường cong Nearest / Linear / Cubic / Bezier.",
      whyItMatters: "Giúp tạo hoạt ảnh chuyển động mượt mà tự nhiên và không bị kẹt trạng thái cũ sau khi đóng cutscene.",
      simulatorId: "editor_tileset_theme_lab",
      sceneTree: [
        { indent: 0, name: "BossDoor", type: "Node2D", note: "Thử xem so sánh Nearest vs Linear vs Cubic" },
        { indent: 1, name: "DoorSprite", type: "Sprite2D", note: "Bấm biểu tượng Chìa khóa cạnh mọi thuộc tính Inspector" },
        { indent: 1, name: "AnimationPlayer", type: "AnimationPlayer", note: "Chứa các Track + RESET animation" }
      ],
      sections: [
        {
          heading: "1. Biểu tượng Chìa Khóa Keyframe & Track RESET tự động",
          bodyHtml: `<p>Khi bạn thêm <code class="inline">AnimationPlayer</code> và mở tab <strong>Animation</strong> dưới Bottom Panel để tạo một hoạt ảnh mới (ví dụ <code class="inline">"open_door"</code>), nhìn sang bảng <strong>Inspector</strong> của bất kỳ Node nào: bên cạnh MỌI thuộc tính (Position, Rotation, Modulate, Frame, Visible, Disabled...) sẽ tự động mọc thêm một <strong>biểu tượng Chìa khóa nhỏ</strong>!</p>
          <p>Chỉ cần kéo thanh Playhead tới mốc 0.0s -> bấm Chìa khóa -> kéo tới 0.5s -> đổi vị trí -> bấm Chìa khóa là xong chuyển động! Nếu Editor hỏi <em>"Create RESET Track?"</em>, hãy luôn đồng ý: animation đặc biệt tên <strong><code class="inline">RESET</code></strong> lưu lại toàn bộ trạng thái mặc định ban đầu để Scene không bị kẹt ở tư thế méo mó khi bạn lưu tệp <code class="inline">.tscn</code>!</p>`
        },
        {
          heading: "2. Ba chế độ nội suy Track: Nearest vs Linear vs Cubic & Bezier",
          bodyHtml: `<p>Theo tài liệu <em>Introduction to the animation features</em> của Godot Docs, ở bên phải mỗi Track trong bảng Timeline có biểu tượng đường cong chọn cách tính giá trị giữa 2 Keyframe:</p>
          <ul>
            <li><strong>Nearest (Bậc thang):</strong> Nhảy cóc trực tiếp tới giá trị mới ngay khi tới Keyframe — bắt buộc dùng cho <code class="inline">Sprite2D.frame</code> (số nguyên khung hình) hoặc bật/tắt <code class="inline">disabled = true/false</code>!</li>
            <li><strong>Linear (Đường thẳng):</strong> Dịch chuyển tốc độ đều chằn chặn từ điểm A tới B (hợp cho bánh răng máy móc chạy đều).</li>
            <li><strong>Cubic / Bezier Curve:</strong> Chuyển động có gia tốc tự nhiên — chậm ở hai đầu, nhanh ở giữa (Ease In-Out) — cực kỳ sống động cho hoạt ảnh nhân vật, giao diện UI bay ra vào! Bật biểu tượng đường cong Bezier ngay góc bảng Animation để tự nắm tay kéo độ cong!</li>
          </ul>`
        },
        {
          heading: "3. SpriteFrames Dock cho AnimatedSprite2D",
          bodyHtml: `<p>Với hoạt ảnh khung hình Pixel Art nhanh gọn không cần bật tắt Hitbox trên từng frame, chọn <code class="inline">AnimatedSprite2D</code> -> Inspector mục <em>Animation -> Sprite Frames -> New SpriteFrames</em> -> bấm vào nó để mở dock <strong>SpriteFrames</strong> ở đáy màn hình. Dùng biểu tượng lưới <strong>Add frames from Sprite Sheet</strong> để cắt nhanh 1 bảng ảnh thành các anim <code class="inline">idle</code>, <code class="inline">run</code>, chỉnh tốc độ FPS riêng và bật/tắt <strong>Loop</strong> hoặc <strong>Autoplay on Load</strong> bằng 1 click!</p>`
        }
      ],
      commonBug: {
        title: "Sau khi chạy thử animation 'explode' trong Editor thì Sprite tàng hình biến mất luôn ngay cả khi chưa bấm Play",
        detail: "Do không tạo Track RESET hoặc quên chuyển playback về RESET trước khi lưu Scene! Bấm chọn animation 'RESET' để trả các thuộc tính về mặc định."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong AnimationPlayer Timeline, khi bạn tạo Keyframe cho thuộc tính Sprite2D.frame (chuyển đổi từng khung hình ảnh rời rạc), chế độ nội suy nào phù hợp nhất?",
          options: ["Nearest (nhảy trực tiếp giữa các khung)", "Cubic Angle", "Bezier Smooth"],
          correctIndex: 0,
          explanation: "Chuyển khung frame Spritesheet hoặc công tắc boolean nên nhảy dứt khoát tại đúng mốc Keyframe dùng Nearest."
        },
        {
          question: "Animation đặc biệt tên 'RESET' trong AnimationPlayer được Godot dùng để làm gì?",
          options: ["Lưu giữ trạng thái gốc mặc định của các thuộc tính để phục hồi sạch sẽ trước/sau khi chỉnh sửa trong Editor", "Tăng tốc độ CPU", "Xóa toàn bộ các Keyframe"],
          correctIndex: 0,
          explanation: "RESET track ngăn việc bạn lỡ lưu Scene khi nhân vật đang bị xoay ngược hay ẩn hình trong lúc preview animation."
        },
        {
          question: "Khi đang mở tab Animation, cách nhanh nhất để ghi nhận 1 Keyframe cho vị trí hoặc màu sắc hiện tại của Node là gì?",
          options: ["Bấm vào biểu tượng Chìa khóa xuất hiện ngay bên cạnh thuộc tính đó trong Inspector", "Viết lại engine C++", "Đổi tên Node"],
          correctIndex: 0,
          explanation: "Bấm biểu tượng Chìa khóa bên cạnh bất kỳ thuộc tính Inspector nào sẽ tự chèn Track & Keyframe tại mốc thời gian hiện tại."
        }
      ]
    },

    {
      id: "E09", num: 47, courseId: "c-editor-2d-ui", isEditorOnly: true,
      partTitle: "Khóa con: Công Cụ Thiết Kế Màn Chơi, Hoạt Ảnh & UI",
      title: "UI Layout Editor, Size Flags & Theme Skinning (StyleBoxFlat)",
      subtitle: "Dịch từ Godot Docs: Size & anchors, Using Containers & GUI Skinning.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/ui/gui_skinning.html",
      whatYouLearn: "Thanh Anchor Presets, thuộc tính Layout -> Container Sizing (Fill, Expand, Shrink), và thiết kế Theme Resource + StyleBoxFlat (bo góc, viền, đổ bóng, màu Hover/Pressed) hoàn toàn trực quan.",
      whyItMatters: "Giúp tạo ra giao diện Menu, Túi đồ, HUD game đẹp lung linh đồng bộ toàn dự án mà không cần cắt hàng chục ảnh nền.",
      simulatorId: "editor_tileset_theme_lab",
      sceneTree: [
        { indent: 0, name: "UIThemePreview", type: "Control", note: "Thử kéo thanh StyleBoxFlat trong Lab" },
        { indent: 1, name: "CardPanel", type: "PanelContainer", note: "Theme Overrides -> Styles -> panel = StyleBoxFlat" },
        { indent: 2, name: "ActionBtn", type: "Button", note: "Tùy chỉnh StyleBox cho Normal / Hover / Pressed" }
      ],
      sections: [
        {
          heading: "1. Control Size Flags (Container Sizing) — Bí mật căn chỉnh UI",
          bodyHtml: `<p>Theo trang tài liệu <em>Using Containers</em>, khi một Node (như <code class="inline">Button</code> hay <code class="inline">Label</code>) nằm trong <code class="inline">VBoxContainer</code> / <code class="inline">HBoxContainer</code>, kích thước của nó được quyết định bởi mục <strong>Inspector -> Layout -> Container Sizing</strong> (Size Flags):</p>
          <ul>
            <li><strong>Fill:</strong> Kéo giãn nút đó lấp đầy chiều rộng/cao của ô cấp phát cho nó.</li>
            <li><strong>Expand:</strong> Đòi thêm toàn bộ khoảng trống còn dư trong Container (nếu 2 nút cùng bật Expand với Stretch Ratio = 1, chúng chia đôi đều 50/50 màn hình!).</li>
            <li><strong>Shrink Begin / Center / End:</strong> Co nút lại nhỏ vừa đúng kích thước tối thiểu (<code class="inline">Custom Minimum Size</code>) và ép về đầu, giữa hoặc cuối ô!</li>
          </ul>`
        },
        {
          heading: "2. GUI Skinning: Thiết kế Theme tổng & StyleBoxFlat không cần Photoshop",
          bodyHtml: `<p>Tài nguyên <strong><code class="inline">Theme</code></strong> cho phép định hình toàn bộ bộ mặt UI của cả game từ một nơi duy nhất (cài vào Root Control node hoặc <em>Project Settings -> GUI -> Theme -> Custom</em> — mọi Control con tự thừa kế!):</p>
          <ul>
            <li>Chọn kiểu nút/bảng (<code class="inline">Button</code>, <code class="inline">PanelContainer</code>, <code class="inline">ProgressBar</code>) trong trình chỉnh Theme dưới Bottom Panel để chỉnh đồng loạt 5 thành phần: <strong>Colors</strong>, <strong>Constants</strong> (lề/khoảng cách), <strong>Fonts</strong>, <strong>Font Sizes</strong>, <strong>Icons</strong> và <strong>Styles</strong>.</li>
            <li>Trong mục <strong>Styles</strong>, chọn <strong>New StyleBoxFlat</strong>: bạn có sẵn bảng chỉnh <em>BG Color</em>, <em>Border Width (Left/Top/Right/Bottom)</em> + <em>Border Color</em>, <em>Corner Radius</em> (bo tròn từng góc mượt mà!), <em>Content Margin</em> (đệm chữ bên trong), và <em>Shadow</em>!</li>
          </ul>`
        },
        {
          heading: "3. Cấu hình đủ 4 trạng thái Button (Normal, Hover, Pressed, Disabled)",
          bodyHtml: `<p>Để nút bấm phản hồi sướng mắt khi rê chuột vào mà không viết code đổi màu: chỉ cần tạo 3 <code class="inline">StyleBoxFlat</code> nhỏ trong Theme cho trạng thái <code class="inline">normal</code> (màu chính), <code class="inline">hover</code> (tăng độ sáng + viền vàng nổi), và <code class="inline">pressed</code> (tối lại nhẹ kèm dịch lề trên xuống 2px tạo hiệu ứng lún nút 3D!).</p>`
        }
      ],
      commonBug: {
        title: "Chỉnh Position hoặc Size của Button nằm bên trong VBoxContainer nhưng vừa bấm Run nó lại nhảy về chỗ cũ",
        detail: "Container tự ghi đè vị trí và kích thước của con! Muốn nút to hơn hoặc cân giữa, hãy dùng Custom Minimum Size và Container Sizing (Fill/Expand/Shrink Center)."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong hệ thống GUI Skinning của Godot, tài nguyên StyleBoxFlat giúp bạn tạo ra hiệu ứng gì hoàn toàn trong Inspector?",
          options: ["Hộp nền bo tròn góc, có viền nhiều lớp, đệm lề Content Margin và bóng đổ không cần vẽ file ảnh", "Tự vẽ hoạt ảnh chạy nhân vật", "Cài đặt Audio Reverb"],
          correctIndex: 0,
          explanation: "StyleBoxFlat vẽ khung UI vector sắc nét ở mọi độ phân giải với Corner Radius, Border và Shadow trực tiếp."
        },
        {
          question: "Khi muốn 2 nút nằm ngang trong HBoxContainer tự chia đều toàn bộ chiều rộng còn thừa của thanh Menu, bạn tích tùy chọn Container Sizing nào?",
          options: ["Expand (cùng với Fill)", "Shrink Begin", "One Way Collision"],
          correctIndex: 0,
          explanation: "Size Flag Expand bảo Container chia đều phần không gian trống còn lại cho các con theo tỉ lệ Stretch Ratio."
        },
        {
          question: "Làm thế nào để áp dụng cùng một bộ Font và StyleBoxFlat nút bấm cho toàn bộ game mà không cần cài lại trên từng Scene lẻ?",
          options: ["Gắn tài nguyên Theme vào Node UI cha gốc (hoặc cài trong Project Settings -> GUI -> Theme -> Custom)", "Copy-paste Theme Overrides vào từng Label", "Dùng Timer đổi màu mỗi frame"],
          correctIndex: 0,
          explanation: "Các Node Control con tự động kế thừa Theme từ Node Control cha hoặc Theme mặc định của Project Settings."
        }
      ]
    },

    {
      id: "E10", num: 48, courseId: "c-editor-polish-export", isEditorOnly: true,
      partTitle: "Khóa con: Âm Thanh, VisualShader, Gỡ Lỗi & Xuất Bản",
      title: "Audio Bus Dock, Effects (Reverb / Compressor) & Import Âm Thanh",
      subtitle: "Dịch từ Godot Docs: Audio buses & Importing audio samples.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/audio/audio_buses.html",
      whatYouLearn: "Thiết kế sơ đồ kênh trộn Audio Buses (Master, BGM, SFX), hiểu công cụ Solo/Mute/Bypass/dB VU Meter, thêm bộ lọc AudioEffectReverb / Compressor / Limiter và cấu hình Loop trong Import Dock.",
      whyItMatters: "Giúp nhạc nền không bị tắt đột ngột ở cuối bài hát và tiếng kiếm va chạm vang dội trong hang động mà không tốn thêm file âm thanh.",
      simulatorId: "editor_audio_shader_export_lab",
      sceneTree: [
        { indent: 0, name: "AudioMixer", type: "Node", note: "Mở Bottom Panel -> Audio để quản lý Bus" },
        { indent: 1, name: "BGMPlayer", type: "AudioStreamPlayer", note: "Import Loop = ON | Bus = BGM" },
        { indent: 1, name: "CavernSFX", type: "AudioStreamPlayer2D", note: "Bus = SFX (có gắn AudioEffectReverb)" }
      ],
      sections: [
        {
          heading: "1. Kiến trúc Audio Bus Mixer trong Bottom Panel",
          bodyHtml: `<p>Mở tab <strong>Audio</strong> dưới cùng Godot Editor, bạn sẽ thấy một bàn trộn âm thanh phòng thu thực thụ! Kênh mặc định luôn là <strong><code class="inline">Master</code></strong> (đầu ra cuối cùng tới loa người chơi). Bạn bấm <strong>Add Bus</strong> để tạo các kênh chuyên biệt (như <code class="inline">BGM</code>, <code class="inline">SFX</code>, <code class="inline">Voice</code>) và chọn cột <strong>Send</strong> ở đáy mỗi kênh trỏ về <code class="inline">Master</code>.</p>
          <ul>
            <li><strong>S (Solo):</strong> Chỉ nghe duy nhất kênh này để kiểm tra âm thanh.</li>
            <li><strong>M (Mute):</strong> Tắt tiếng toàn bộ kênh đó (nhạc vẫn chạy ngầm).</li>
            <li><strong>B (Bypass Effects):</strong> Tạm tắt các bộ lọc hiệu ứng trên kênh để nghe âm gốc so sánh!</li>
            <li><strong>Lưu cấu hình (<code class="inline">default_bus_layout.tres</code>):</strong> Mọi bố cục Bus bạn kéo thả được Godot lưu tự động vào tệp tài nguyên <code class="inline">.tres</code> của dự án!</li>
          </ul>`
        },
        {
          heading: "2. Gắn hiệu ứng Âm thanh trực tiếp bằng Add Effect",
          bodyHtml: `<p>Trên bất kỳ Bus nào (ví dụ tạo một Bus phụ tên <code class="inline">CaveSFX</code>), bấm <strong>Add Effect</strong> để gắn chuỗi hiệu ứng xử lý thời gian thực:</p>
          <ul>
            <li><strong>AudioEffectReverb:</strong> Tạo tiếng vang trong hang động hoặc nhà thờ lớn mà không cần xuất nhiều tệp âm thanh trùng lặp!</li>
            <li><strong>AudioEffectLowPassFilter:</strong> Cắt bớt âm cao giúp tạo hiệu ứng tiếng bị nghẹt khi nhân vật lặn xuống dưới nước!</li>
            <li><strong>AudioEffectLimiter / Compressor:</strong> Ngăn âm lượng vượt quá 0 dB gây rè loa khi có 10 vụ nổ diễn ra đồng thời!</li>
          </ul>`
        },
        {
          heading: "3. Import Dock cho Âm Thanh (.ogg vs .wav & Cài đặt Loop)",
          bodyHtml: `<p>Tài liệu <em>Importing audio samples</em> chỉ ra quy tắc chọn định dạng rất rõ: dùng <strong><code class="inline">.wav</code></strong> cho hiệu ứng SFX ngắn (bắn súng, bước chân — giải mã cực nhanh không trễ) và dùng <strong><code class="inline">.ogg</code></strong> cho Nhạc nền BGM dài (nén dung lượng nhẹ hơn 10 lần). Muốn nhạc nền phát lặp lại vô tận mượt mà, chọn tệp nhạc trong FileSystem Dock -> tab <strong>Import</strong> -> tick bật <strong>Loop</strong> -> bấm <strong>Reimport</strong>!</p>`
        }
      ],
      commonBug: {
        title: "Nhạc nền .ogg phát hết 1 lượt là im bặt luôn dù tên file đã chuẩn bị để lặp",
        detail: "Cài đặt lặp nằm ở Import Dock của chính tệp âm thanh! Chọn file trong FileSystem -> Import -> bật Loop = true -> bấm Reimport."
      },
      challenges: [],
      quizzes: [
        {
          question: "Theo tài liệu 'Importing audio samples' của Godot Docs, định dạng nào nên ưu tiên dùng cho Nhạc nền (BGM) dài và cho Hiệu ứng ngắn (SFX)?",
          options: ["BGM dùng Ogg Vorbis (.ogg) cho nhẹ dung lượng; SFX ngắn dùng WAV (.wav) để phát tức thì ít tốn CPU", "Dùng hoàn toàn .mp4", "Dùng .tres cho tất cả"],
          correctIndex: 0,
          explanation: "WAV không cần giải nén nặng CPU nên rất nhanh cho SFX ngắn lặp liên tục; OGG nén tốt tiết kiệm dung lượng cho bài nhạc dài."
        },
        {
          question: "Trong Audio Dock, nếu một nhân vật lặn xuống nước và bạn muốn mọi âm thanh nghe bị ù trầm nghẹt lại không cần viết code mới, bạn thêm Effect nào?",
          options: ["LowPassFilter (kết hợp Reverb)", "Texture2D", "StyleBoxFlat"],
          correctIndex: 0,
          explanation: "LowPassFilter giữ lại tần số trầm và lọc bớt tần số cao tạo cảm giác âm thanh dưới nước hoặc sau tường."
        },
        {
          question: "Nút chữ 'B' (Bypass) nằm cạnh Solo và Mute trên mỗi cột Audio Bus có tác dụng gì?",
          options: ["Tạm bỏ qua tất cả các hiệu ứng Audio Effects gắn trên Bus đó để nghe thử âm gốc", "Xóa vĩnh viễn Audio Bus", "Tăng âm lượng lên +24 dB"],
          correctIndex: 0,
          explanation: "Bypass cho phép so sánh nhanh âm thanh trước và sau khi áp dụng Reverb/Compressor."
        }
      ]
    },

    {
      id: "E11", num: 49, courseId: "c-editor-polish-export", isEditorOnly: true,
      partTitle: "Khóa con: Âm Thanh, VisualShader, Gỡ Lỗi & Xuất Bản",
      title: "VisualShader Editor (Đồ thị không code), Đèn 2D & Hạt Trực Quan",
      subtitle: "Dịch từ Godot Docs: Using VisualShaders, 2D Lights & Particle Editor.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/shaders/visual_shaders.html",
      whatYouLearn: "Tạo VisualShader bằng cách kéo nối các khối Node thay cho gõ code GLSL (Texture2DParameter -> Texture2D -> Mix -> Output), tinh chỉnh GradientTexture2D cho PointLight2D và ParticleProcessMaterial trực quan.",
      whyItMatters: "Giúp họa sĩ và người không chuyên toán GLSL vẫn tạo ra hiệu ứng nước chảy, lửa cháy, hòa tan sprite ngay trong Editor.",
      simulatorId: "editor_audio_shader_export_lab",
      sceneTree: [
        { indent: 0, name: "VisualEffects", type: "Node2D", note: "Thử chỉnh VisualShader Mix trong Lab" },
        { indent: 1, name: "GlowSprite", type: "Sprite2D", note: "Material = ShaderMaterial -> New VisualShader" },
        { indent: 1, name: "DustParticles", type: "GPUParticles2D", note: "Process Material -> Color Ramp & Scale Curve" }
      ],
      sections: [
        {
          heading: "1. Giới thiệu VisualShader — Lập trình Shader bằng kéo thả khối",
          bodyHtml: `<p>Theo trang <em>Using VisualShaders</em> trong tài liệu Godot, bạn không nhất thiết phải nhớ cú pháp GLSL để tạo hiệu ứng hình ảnh đẹp! Trên bất kỳ <code class="inline">Sprite2D</code> nào: mở <strong>Inspector -> CanvasItem -> Material -> New ShaderMaterial -> Shader -> New VisualShader</strong> (chọn Mode là <code class="inline">CanvasItem</code>).</p>
          <p>Bảng đồ thị <strong>VisualShader</strong> tự mở ở Bottom Panel, đảm bảo thanh chọn chế độ trên cùng đang ở <strong>Fragment</strong> (tương ứng hàm tô màu từng điểm ảnh):</p>`
        },
        {
          heading: "2. Các khối Node cơ bản trong đồ thị VisualShader",
          bodyHtml: `<ol>
            <li>Bấm nút <strong>Add Node</strong> (hoặc chuột phải trên đồ thị / <code class="inline">Ctrl + A</code>).</li>
            <li><strong>Uniform đầu vào (<code class="inline">Texture2DParameter</code> hoặc <code class="inline">FloatParameter</code>):</strong> Đẩy ra các thanh kéo ngoài Inspector phần <em>Shader Parameters</em> để bạn hoặc Designer tinh chỉnh trực tiếp!</li>
            <li><strong>Lấy mẫu ảnh (<code class="inline">Texture2D</code> + <code class="inline">Input: UV</code>):</strong> Nối chân <code class="inline">UV</code> vào chân mẫu và kết nối đầu ra sang khối tính toán (<code class="inline">Mix</code>, <code class="inline">ColorOp</code>, <code class="inline">VectorOp Multiply</code>).</li>
            <li><strong>Output Node:</strong> Nối màu kết quả cuối cùng vào chân <strong><code class="inline">Color</code></strong> và độ trong suốt vào <strong><code class="inline">Alpha</code></strong> của khối Output bên phải!</li>
          </ol>`
        },
        {
          heading: "3. Chỉnh GradientTexture2D & Particle Curves không cần code",
          bodyHtml: `<p>Tương tự, cả <code class="inline">PointLight2D</code> lẫn <code class="inline">GPUParticles2D</code> đều dùng công cụ <strong>Curve Texture</strong> và <strong>Gradient Editor</strong> tích hợp sẵn trong Inspector: bạn bấm chấm điểm trên thanh gradient để cho hạt lửa chuyển màu Vàng -> Cam -> Khói trong suốt, hoặc kéo biểu đồ hình chuông ở <em>Scale Curve</em> để hạt phình to rồi tan nhỏ dần cực kỳ mượt mà!</p>`
        }
      ],
      commonBug: {
        title: "Tạo VisualShader mới xong nhưng quên nối chân Alpha làm cả hình Sprite hình chữ nhật biến thành khối vuông đặc",
        detail: "Luôn nối chân Alpha từ Texture gốc (chỉ màu sắc riêng mới trộn qua Mix) sang chân Alpha trên khối Output cuối cùng!"
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong VisualShader Editor, khối Parameter nào giúp tạo ra một thanh kéo hoặc ô màu xuất hiện ngay trong mục Shader Parameters của Inspector?",
          options: ["Các Node ...Parameter (ví dụ Texture2DParameter, FloatParameter, ColorParameter)", "Nút Output", "LightOccluder2D"],
          correctIndex: 0,
          explanation: "Các node Parameter trong VisualShader tương đương từ khóa 'uniform' đưa tham số ra ngoài Inspector."
        },
        {
          question: "Muốn làm hiệu ứng 2D trên Sprite2D bằng VisualShader, mục Shader Mode khi tạo cần chọn loại nào và biểu đồ hoạt động chính nằm ở chế độ nào?",
          options: ["CanvasItem và chế độ đồ thị Fragment", "Spatial và Vertex", "Sky và Fog"],
          correctIndex: 0,
          explanation: "Đồ họa 2D/UI luôn dùng CanvasItem Shader và xử lý màu pixel tại hàm Fragment."
        },
        {
          question: "Để tạo vùng sáng hình tròn mờ dần ra ngoài cho PointLight2D hoàn toàn trong Inspector mà không cần mở phần mềm vẽ ảnh ngoài, bạn chọn loại Texture nào?",
          options: ["GradientTexture2D (chỉnh Fill = Radial từ trắng sang trong suốt)", "AudioStreamWAV", "OccluderPolygon2D"],
          correctIndex: 0,
          explanation: "GradientTexture2D dạng Radial sinh trực tiếp quầng sáng tròn ngay trong bộ nhớ Editor."
        }
      ]
    },

    {
      id: "E12", num: 50, courseId: "c-editor-polish-export", isEditorOnly: true,
      partTitle: "Khóa con: Âm Thanh, VisualShader, Gỡ Lỗi & Xuất Bản",
      title: "Debugger Panel, Monitors, Remote Scene Tree & Export Game",
      subtitle: "Dịch từ Godot Docs: Overview of debugging tools & Exporting projects.",
      docsUrl: "https://docs.godotengine.org/en/stable/tutorials/export/exporting_projects.html",
      whatYouLearn: "Menu Debug (Visible Collision Shapes, Visible Navigation, Live Sync), đọc biểu đồ Monitors & Profiler, Remote Scene Tree chỉnh nóng lúc đang chạy, cài Export Templates và xuất game đa nền tảng (.exe, Web Wasm, Android).",
      whyItMatters: "Giúp phát hiện ngay rò rỉ Node, tìm nút thắt tụt FPS và xuất game hoàn chỉnh gửi tới người chơi thật không gặp lỗi.",
      simulatorId: "editor_audio_shader_export_lab",
      sceneTree: [
        { indent: 0, name: "DebuggerTools", type: "Node", note: "Chuyển Remote Scene Tree khi đang bấm F5" },
        { indent: 1, name: "ExportPresets", type: "Resource", note: "Cấu hình qua Project -> Export..." }
      ],
      sections: [
        {
          heading: "1. Menu Debug thần thánh & Remote Scene Tree (Sửa nóng khi đang chơi!)",
          bodyHtml: `<p>Trên thanh menu đỉnh Editor, mở mục <strong>Debug</strong> trước khi bấm F5 để bật các công cụ kiểm tra trực quan siêu ích:</p>
          <ul>
            <li><strong>Visible Collision Shapes &amp; Visible Navigation:</strong> Hiển thị trực tiếp các hộp va chạm màu xanh lơ và lưới tìm đường NavMesh đè lên màn hình đang chơi — giúp phát hiện tức thì nếu Hitbox lệch vị trí hoặc tường chưa Bake!</li>
            <li><strong>Remote Scene Tree:</strong> Trong lúc game đang chạy, nhìn sang tab Scene Dock bên trái sẽ hiện hai nút chuyển <strong>Remote | Local</strong>! Bấm <strong>Remote</strong> để xem ĐÚNG cây Node đang sống trong RAM (xem có hàng nghìn viên đạn bị sót chưa xóa hay không!), thậm chí bấm sửa chỉ số Inspector trực tiếp lúc đang chơi!</li>
          </ul>`
        },
        {
          heading: "2. Bảng Debugger: Monitors, Profiler & ObjectDB",
          bodyHtml: `<p>Theo tài liệu <em>Overview of debugging tools</em>, mở tab <strong>Debugger</strong> ở Bottom Panel khi đang chạy game để soi 3 tab quan trọng:</p>
          <ul>
            <li><strong>Monitors:</strong> Vẽ đồ thị thời gian thực <em>FPS</em>, <em>Static Memory</em>, <em>Object / Node Count</em> (nếu thấy đường Node Count tăng dốc mãi không giảm -> chắc chắn game bị rò rỉ quên gọi <code class="inline">queue_free()</code>!), và <em>Draw Calls</em>.</li>
            <li><strong>Profiler:</strong> Đo từng mili-giây tiêu tốn cho Physics, Render hay từng hàm cụ thể giúp tìm chính xác đoạn nào làm tụt khung hình.</li>
            <li><strong>Errors:</strong> Liệt kê rõ lỗi đỏ/cảnh báo vàng kèm dòng Stack Trace bấm là nhảy thẳng tới nơi sai!</li>
          </ul>`
        },
        {
          heading: "3. Quy trình Export Projects (Windows / Linux / Web HTML5) chuẩn Godot Docs",
          bodyHtml: `<ol>
            <li>Vào <strong>Editor -> Manage Export Templates</strong> bấm <em>Download and Install</em> đúng phiên bản Godot đang dùng (chỉ cần tải 1 lần).</li>
            <li>Mở <strong>Project -> Export... -> Add...</strong> chọn nền tảng đích (ví dụ <em>Windows Desktop</em>, <em>Web</em>, <em>Android</em>).</li>
            <li><strong>Lưu ý đặc biệt cho Web Export:</strong> Godot biên dịch dự án sang WebAssembly (<code class="inline">.wasm</code> + <code class="inline">.pck</code>). Ở Godot 4, nếu chọn chế độ mặc định đa luồng (<em>Thread Support ON</em>), trang web lưu trữ cần cấu hình HTTP headers bảo mật <code class="inline">Cross-Origin-Opener-Policy</code> &amp; <code class="inline">Cross-Origin-Embedder-Policy</code> (<code class="inline">SharedArrayBuffer</code>) — hoặc tắt Thread Support trên bản Compatibility để chạy rộng rãi trên mọi máy chủ tĩnh!</li>
          </ol>`
        }
      ],
      commonBug: {
        title: "Quên tải Export Templates nên nút Export Project bị mờ xám không bấm xuất file được",
        detail: "Vào Editor -> Manage Export Templates -> Download and Install gói mẫu chính thức tương ứng phiên bản Godot của bạn."
      },
      challenges: [],
      quizzes: [
        {
          question: "Trong lúc game đang chạy (bấm F5), nút chuyển 'Remote' ở trên đầu Scene Dock giúp bạn làm gì?",
          options: ["Xem và kiểm tra cây Node thực sự đang tồn tại trong RAM của phiên chơi hiện tại (kể cả các viên đạn spawn động)", "Chỉnh ảnh sang đen trắng", "Xuất game ra file .exe"],
          correctIndex: 0,
          explanation: "Remote Scene Tree soi trực tiếp bộ nhớ runtime, rất hiệu quả để bắt lỗi đạn/quái chưa queue_free()."
        },
        {
          question: "Nếu nhìn biểu đồ 'Monitors -> Object / Node Count' thấy số Node tăng liên tục không bao giờ hạ xuống khi bắn súng 1 phút, game đang mắc lỗi gì?",
          options: ["Rò rỉ bộ nhớ Node — quên gọi queue_free() hoặc quên thu hồi Object Pool khi đạn bay khỏi màn hình", "Độ phân giải màn hình quá thấp", "Âm thanh chưa gắn Reverb"],
          correctIndex: 0,
          explanation: "Monitors giúp phát hiện node leak rất sớm trước khi game sụt FPS nghiêm trọng."
        },
        {
          question: "Theo tài liệu 'Exporting projects' cho nền tảng Web của Godot 4, công nghệ đa luồng WebAssembly dùng SharedArrayBuffer yêu cầu web server phải có gì?",
          options: ["HTTP headers bảo mật Cross-Origin-Opener-Policy (COOP) và Cross-Origin-Embedder-Policy (COEP)", "Tệp game dạng .wav không nén", "Cài plugin Flash Player"],
          correctIndex: 0,
          explanation: "Trình duyệt chỉ mở khóa SharedArrayBuffer khi máy chủ trả về bộ đôi headers COOP/COEP (hoặc tắt Thread Support cho web tĩnh đơn giản)."
        }
      ]
    }
  ];

  global.LESSONS_EDITOR = LESSONS_EDITOR;
})(window);
