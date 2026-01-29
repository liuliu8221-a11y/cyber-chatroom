let socket;
let nameInput, msgInput, sendBtn;
let messages = [];
const MAX_MESSAGES = 50;
// 赛博风Emoji头像
const AVATARS = ["😈", "⚡", "👾", "🤖", "💀", "🌈", "✨", "🔥", "💎", "🌀"];
let selectedAvatarIdx = 0;

// 初始化页面元素和 Socket 连接
function setup() {
  createCanvas(900, 520);
  initAvatarSelectors();
  initInputElements();
  // 直接连接Socket，无需延迟（index.html已提前引入库）
  socket = io.connect(window.location.origin);
  initSocketListeners();
  addMessage("✨ CYBER CHAT READY ✨");
}

// 绘制画布和消息面板（赛博霓虹核心样式）
function draw() {
  background(10, 1, 24);
  drawNeonGradient(); // 绘制画布霓虹渐变装饰
  drawNeonTitle();    // 绘制赛博风标题
  drawMessagePanel(); // 绘制霓虹消息面板
}

// 【赛博风格】绘制画布背景霓虹渐变光效
function drawNeonGradient() {
  noFill();
  // 外层霓虹紫发光圆
  stroke(255, 0, 255, 80);
  strokeWeight(3);
  ellipse(width/2, height/2, 850, 480);
  // 内层霓虹青发光圆
  stroke(0, 255, 255, 80);
  strokeWeight(2);
  ellipse(width/2, height/2, 800, 430);
}

// 【赛博风格】绘制霓虹发光标题
function drawNeonTitle() {
  // 外层霓虹粉发光描边
  fill(255, 0, 150);
  stroke(255, 100, 200, 200);
  strokeWeight(2);
  textSize(22);
  textFont("Courier New");
  text("🔮 WCC2 CYBER CHATROOM 🔮", 20, 35);
  // 底部霓虹蓝下划线
  stroke(0, 200, 255);
  strokeWeight(1.5);
  line(20, 40, 320, 40);
  noStroke();
}

// 【赛博风格】初始化Emoji头像选择器（霓虹发光按钮）
function initAvatarSelectors() {
  let avatarTitle = createP("🤖 CHOOSE YOUR AVATAR:");
  avatarTitle.style('font-family', 'Courier New');
  avatarTitle.style('font-weight', 'bold');
  avatarTitle.style('color', '#ff00ff');
  avatarTitle.style('text-shadow', '0 0 5px #ff00ff, 0 0 10px #ff00ff');
  avatarTitle.style('margin', '10px 0 8px 0');
  avatarTitle.style('font-size', '16px');

  for (let i = 0; i < AVATARS.length; i++) {
    let btn = createButton(AVATARS[i]);
    setAvatarBtnStyle(btn, i === selectedAvatarIdx);
    // 闭包保存索引
    (function(idx) {
      btn.mousePressed(() => {
        selectedAvatarIdx = idx;
        selectAll('button').forEach(b => b.remove());
        initAvatarSelectors();
        initSendBtn();
      });
      // p5.js原生鼠标悬浮/离开
      btn.mouseOver(() => {
        btn.style('box-shadow', '0 0 15px #ffff00, 0 0 25px #ffff00');
      });
      btn.mouseOut(() => {
        setAvatarBtnStyle(btn, idx === selectedAvatarIdx);
      });
    })(i);
  }
}

// 【赛博风格】头像按钮样式
function setAvatarBtnStyle(btn, isSelected) {
  btn.style('font-size', isSelected ? '28px' : '24px');
  btn.style('padding', '8px 12px');
  btn.style('margin', '0 6px');
  btn.style('border', isSelected ? '3px solid #ff00ff' : '2px solid #00ffff');
  btn.style('border-radius', '10px');
  btn.style('cursor', 'pointer');
  btn.style('background-color', '#120225');
  btn.style('color', '#ffffff');
  btn.style('text-shadow', '0 0 8px #fff, 0 0 15px #fff');
  if (isSelected) {
    btn.style('box-shadow', '0 0 10px #ff00ff, 0 0 20px #ff00ff');
    btn.style('transform', 'scale(1.1)');
  } else {
    btn.style('box-shadow', '0 0 5px #00ffff');
  }
  btn.style('transition', 'all 0.2s ease');
}

// 【赛博风格】初始化输入框
function initInputElements() {
  // 用户名输入框
  let nameTitle = createP("👤 USERNAME:");
  setInputTitleStyle(nameTitle);
  nameInput = createInput("");
  nameInput.attribute("placeholder", "Your Cyber Name (Optional)");
  setInputStyle(nameInput);

  // 消息输入框
  let msgTitle = createP("💬 MESSAGE:");
  setInputTitleStyle(msgTitle);
  msgInput = createInput("");
  msgInput.attribute("placeholder", "Type Message & Click SEND | CYBER MODE");
  setInputStyle(msgInput);

  // 发送按钮
  initSendBtn();
}

// 输入框标题样式
function setInputTitleStyle(title) {
  title.style('font-family', 'Courier New');
  title.style('font-weight', 'bold');
  title.style('color', '#00ffff');
  title.style('text-shadow', '0 0 5px #00ffff, 0 0 10px #00ffff');
  title.style('margin', '15px 0 8px 0');
  title.style('font-size', '16px');
}

// 输入框样式
function setInputStyle(input) {
  input.style('width', '380px');
  input.style('padding', '12px 15px');
  input.style('border', '2px solid #00ffff');
  input.style('border-radius', '8px');
  input.style('margin', '5px 0');
  input.style('background-color', '#120225');
  input.style('color', '#ffffff');
  input.style('font-family', 'Courier New');
  input.style('font-size', '14px');
  input.style('outline', 'none');
  input.style('box-shadow', '0 0 8px #00ffff');
  // 原生聚焦/失焦
  input.elt.addEventListener('focus', () => {
    input.style('border', '2px solid #ff00ff');
    input.style('box-shadow', '0 0 15px #ff00ff, 0 0 25px #ff00ff');
  });
  input.elt.addEventListener('blur', () => {
    input.style('border', '2px solid #00ffff');
    input.style('box-shadow', '0 0 8px #00ffff');
  });
}

// 【赛博风格】发送按钮（仅点击触发）
function initSendBtn() {
  sendBtn = createButton("⚡ SEND ⚡");
  sendBtn.style('margin', '10px 0 10px 20px');
  
  sendBtn.style('padding', '12px 30px');
  sendBtn.style('margin', '10px 0');
  sendBtn.style('background', 'linear-gradient(45deg, #ff00ff, #00ffff)');
  sendBtn.style('color', '#000000');
  sendBtn.style('font-family', 'Courier New');
  sendBtn.style('font-weight', 'bold');
  sendBtn.style('font-size', '18px');
  sendBtn.style('border', 'none');
  sendBtn.style('border-radius', '10px');
  sendBtn.style('cursor', 'pointer');
  sendBtn.style('box-shadow', '0 0 10px #ff00ff, 0 0 20px #00ffff, 0 0 30px #ffff00');
  sendBtn.style('transition', 'all 0.3s ease');
  // p5.js原生鼠标事件
  sendBtn.mouseOver(() => {
    sendBtn.style('transform', 'scale(1.05)');
    sendBtn.style('box-shadow', '0 0 15px #ff00ff, 0 0 25px #00ffff, 0 0 40px #ffff00');
  });
  sendBtn.mouseOut(() => {
    sendBtn.style('transform', 'scale(1)');
    sendBtn.style('box-shadow', '0 0 10px #ff00ff, 0 0 20px #00ffff, 0 0 30px #ffff00');
  });
  sendBtn.mousePressed(() => {
    sendBtn.style('transform', 'scale(0.95)');
  });
  sendBtn.mouseReleased(() => {
    sendBtn.style('transform', 'scale(1.05)');
  });
  // 点击发送消息
  sendBtn.mousePressed(sendMessage);
}

// Socket监听
function initSocketListeners() {
  // 接收他人消息
  socket.on("chat", (msg) => {
    addMessage(`${msg.avatar || '😈'}  ${formatTime(msg.time)}  ${msg.name}: ${msg.text}`);
  });
  // 接收系统消息
  socket.on("system", (msg) => {
    addMessage(`[🔮 CYBER SYSTEM] ${msg.text}`);
  });
}

// 赛博风格消息面板
function drawMessagePanel() {
  const x = 20, y = 70, w = width - 40, h = height - 100;
  // 外层霓虹紫边框
  stroke(255, 0, 255, 150);
  strokeWeight(4);
  fill(18, 2, 37, 0.95);
  rect(x - 2, y - 2, w + 4, h + 4, 10);
  noStroke();
  // 内层深色底+霓虹青边框
  fill(12, 2, 25);
  rect(x, y, w, h, 8);
  stroke(0, 255, 255, 100);
  strokeWeight(1);
  rect(x + 5, y + 5, w - 10, h - 10, 5);
  noStroke();
  // 绘制消息
  textSize(14);
  textFont("Courier New");
  let lineY = y + 28;
  const lineHeight = 22;
  strokeWeight(0.5);
  for (let msg of messages) {
    if (msg.startsWith("[🔮 CYBER SYSTEM]")) {
      fill(255, 200, 0);
      stroke(255, 200, 0, 80);
    } else if (msg.includes("Anonymous")) {
      fill(0, 255, 255);
      stroke(0, 255, 255, 80);
    } else {
      fill(255, 0, 200);
      stroke(255, 0, 200, 80);
    }
    text(msg, x + 15, lineY);
    lineY += lineHeight;
  }
  noStroke();
  fill(255);
}

// 发送消息核心逻辑（仅点击触发，无回车）
function sendMessage() {
  const name = nameInput.value().trim() || "Anonymous";
  const text = msgInput.value().trim();
  const avatar = AVATARS[selectedAvatarIdx];
  if (!text) return; // 空消息不发送

  // 本地立即显示
  addMessage(`${avatar}  ${formatTime(Date.now())}  ${name}: ${text}`);
  // 发送到服务端
  socket.emit("chat", { name, text, avatar });
  // 清空输入框
  msgInput.value("");
}

// 添加消息，超出上限删除最早的
function addMessage(line) {
  messages.push(line);
  if (messages.length > MAX_MESSAGES) messages.shift();
}

// 时间戳格式化（赛博风格）
function formatTime(t) {
  const d = new Date(t);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  const s = d.getSeconds().toString().padStart(2, '0');
  return `[${h}:${m}:${s}]`;
}