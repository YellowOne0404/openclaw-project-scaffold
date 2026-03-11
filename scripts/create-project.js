#!/usr/bin/env node

/**
 * 稳健的项目创建脚本
 * 使用简单的文件写入API，避免复杂的文件系统操作
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ProjectCreator {
  constructor(options = {}) {
    this.projectName = options.name || 'my-project';
    this.template = options.template || 'xiaohongshu';
    this.targetDir = options.targetDir || process.cwd();
    this.projectPath = path.join(this.targetDir, this.projectName);
    this.logFile = path.join(this.projectPath, 'create.log');
    this.createdFiles = [];
    this.errors = [];
  }

  log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] ${message}`;
    
    console.log(logMessage);
    
    // 确保日志目录存在
    if (!fs.existsSync(path.dirname(this.logFile))) {
      fs.mkdirSync(path.dirname(this.logFile), { recursive: true });
    }
    
    fs.appendFileSync(this.logFile, logMessage + '\n');
  }

  writeFileSafe(filePath, content) {
    try {
      // 确保目录存在
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      // 使用简单的同步写入
      fs.writeFileSync(filePath, content, 'utf8');
      this.createdFiles.push(filePath);
      this.log(`✅ 创建文件: ${path.relative(this.projectPath, filePath)}`);
      return true;
    } catch (error) {
      this.errors.push({ file: filePath, error: error.message });
      this.log(`❌ 创建文件失败: ${filePath} - ${error.message}`, 'ERROR');
      return false;
    }
  }

  getTemplateFiles(templateName) {
    // 小红书自动化项目模板
    if (templateName === 'xiaohongshu') {
      return [
        {
          path: 'README.md',
          content: `# 小红书自动化营销系统

## 🎯 功能特性
- 🤖 AI自动生成高质量内容
- ⏰ 智能定时发布
- 🛒 商品链接自动插入
- 📊 收益数据追踪
- 🔒 防检测安全机制

## 🚀 快速开始

### 1. 安装依赖
\`\`\`bash
npm install
\`\`\`

### 2. 配置环境
\`\`\`bash
cp .env.example .env
# 编辑 .env 文件，填入你的小红书账号信息
\`\`\`

### 3. 初始化数据库
\`\`\`bash
npm run db:init
\`\`\`

### 4. 启动系统
\`\`\`bash
npm start
\`\`\`

## 📁 项目结构
\`\`\`
${this.projectName}/
├── src/              # 源代码
├── config/           # 配置文件
├── data/             # 数据文件
├── scripts/          # 工具脚本
├── logs/             # 日志文件
├── .env.example      # 环境变量模板
├── package.json      # 依赖配置
└── README.md         # 项目说明
\`\`\`

## ⚙️ 配置说明

### 环境变量 (.env)
\`\`\`
# 小红书账号
XHS_USERNAME=your_username
XHS_PASSWORD=your_password

# 发布计划 (cron表达式)
POST_SCHEDULE="0 9,14,19 * * *"

# 浏览器设置
BROWSER_HEADLESS=false
BROWSER_TIMEOUT=30000
\`\`\`

### 发布计划 (config/schedule.json)
配置每日发布时间和内容策略。

## 📊 收益追踪
系统会自动追踪：
- 帖子浏览量、点赞、收藏
- 商品链接点击率
- 预估收益
- 账号表现数据

## 🔒 安全注意事项
1. 合理控制发布频率，避免账号被封
2. 定期更换IP地址（如有需要）
3. 备份重要数据
4. 遵守平台规则

## 🆘 故障排除
1. 查看 \`logs/\` 目录下的日志文件
2. 检查网络连接
3. 验证账号密码是否正确
4. 确保浏览器驱动正常

## 📞 支持
如有问题，请查看项目文档或提交Issue。

---
**开始你的小红书自动化之旅，创造被动收入！** 🚀💰
`
        },
        {
          path: 'package.json',
          content: JSON.stringify({
            name: this.projectName,
            version: "1.0.0",
            description: "小红书自动化营销系统",
            main: "src/index.js",
            scripts: {
              start: "node src/index.js",
              dev: "nodemon src/index.js",
              "db:init": "node scripts/init-db.js",
              "account:add": "node scripts/add-account.js",
              "product:add": "node scripts/add-product.js",
              backup: "node scripts/backup.js",
              test: "node scripts/test.js"
            },
            dependencies: {
              "express": "^4.18.2",
              "puppeteer": "^21.0.0",
              "sqlite3": "^5.1.6",
              "dotenv": "^16.3.1",
              "node-cron": "^3.0.3",
              "openai": "^4.0.0"
            },
            devDependencies: {
              "nodemon": "^3.0.1"
            }
          }, null, 2)
        },
        {
          path: '.env.example',
          content: `# 小红书自动化配置
NODE_ENV=development
PORT=3000

# 小红书账号
XHS_USERNAME=your_username
XHS_PASSWORD=your_password

# OpenAI API (用于内容生成)
OPENAI_API_KEY=your_openai_api_key

# 发布计划 (cron表达式)
POST_SCHEDULE="0 9,14,19 * * *"

# 浏览器设置
BROWSER_HEADLESS=false
BROWSER_TIMEOUT=30000
BROWSER_USER_AGENT=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36

# 数据库设置
DATABASE_URL=file:./data/xhs.db

# 安全设置
MAX_POSTS_PER_DAY=3
MIN_INTERVAL_HOURS=4
ENABLE_RATE_LIMITING=true

# 日志设置
LOG_LEVEL=info
LOG_TO_FILE=true

# 备份设置
AUTO_BACKUP=true
BACKUP_RETENTION_DAYS=30`
        },
        {
          path: 'src/index.js',
          content: `#!/usr/bin/env node

/**
 * 小红书自动化系统 - 主入口
 */

require('dotenv').config();
const express = require('express');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');

// 创建日志目录
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// 创建数据目录
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 初始化Express应用
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(express.json());
app.use(express.static('public'));

// 路由
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>小红书自动化系统</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .container { max-width: 800px; margin: 0 auto; }
        .status { padding: 20px; background: #f5f5f5; border-radius: 8px; }
        .success { color: green; }
        .error { color: red; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🚀 小红书自动化系统</h1>
        <div class="status">
          <p><strong>状态:</strong> <span class="success">运行中</span></p>
          <p><strong>启动时间:</strong> ${new Date().toISOString()}</p>
          <p><strong>版本:</strong> 1.0.0</p>
        </div>
        <h2>📊 功能模块</h2>
        <ul>
          <li>🤖 AI内容生成</li>
          <li>⏰ 智能定时发布</li>
          <li>🛒 商品链接管理</li>
          <li>📈 收益数据追踪</li>
          <li>🔒 安全防护机制</li>
        </ul>
        <h2>🚀 快速开始</h2>
        <ol>
          <li>编辑 <code>.env</code> 文件配置账号</li>
          <li>运行 <code>npm run db:init</code> 初始化数据库</li>
          <li>运行 <code>npm run account:add</code> 添加账号</li>
          <li>系统将自动开始工作</li>
        </ol>
      </div>
    </body>
    </html>
  `);
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime()
  });
});

// 定时任务
if (process.env.POST_SCHEDULE) {
  cron.schedule(process.env.POST_SCHEDULE, () => {
    console.log(\`[${new Date().toISOString()}] 执行定时发布任务\`);
    // 这里添加实际的发布逻辑
  });
}

// 启动服务器
app.listen(PORT, () => {
  console.log(\`🚀 小红书自动化系统已启动\`);
  console.log(\`📡 访问地址: http://localhost:\${PORT}\`);
  console.log(\`📊 健康检查: http://localhost:\${PORT}/health\`);
  console.log(\`📝 日志目录: \${logDir}\`);
  console.log(\`💾 数据目录: \${dataDir}\`);
  
  // 记录启动日志
  const logFile = path.join(logDir, 'system.log');
  const logMessage = \`[${new Date().toISOString()}] 系统启动 - 端口:\${PORT}\\n\`;
  fs.appendFileSync(logFile, logMessage);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到关闭信号，正在优雅关闭...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('收到中断信号，正在关闭...');
  process.exit(0);
});

// 错误处理
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
  const errorLog = path.join(logDir, 'error.log');
  const errorMessage = \`[${new Date().toISOString()}] 未捕获异常: \${error.message}\\n\${error.stack}\\n\\n\`;
  fs.appendFileSync(errorLog, errorMessage);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
  const errorLog = path.join(logDir, 'error.log');
  const errorMessage = \`[${new Date().toISOString()}] 未处理拒绝: \${reason}\\n\`;
  fs.appendFileSync(errorLog, errorMessage);
});`
        },
        {
          path: 'scripts/init-db.js',
          content: `#!/usr/bin/env node

/**
 * 数据库初始化脚本
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 开始初始化数据库...');

// 创建数据目录
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('✅ 创建数据目录:', dataDir);
}

// 创建备份目录
const backupDir = path.join(dataDir, 'backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
  console.log('✅ 创建备份目录:', backupDir);
}

// 创建图片目录
const imagesDir = path.join(dataDir, 'images');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
  console.log('✅ 创建图片目录:', imagesDir);
}

// 创建日志目录
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
  console.log('✅ 创建日志目录:', logDir);
}

// 创建数据库文件
const dbFile = path.join(dataDir, 'xhs.db');
if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, '');
  console.log('✅ 创建数据库文件:', dbFile);
}

// 创建配置文件
const configDir = path.join(__dirname, '../config');
if (!fs.existsSync(configDir)) {
  fs.mkdirSync(configDir, { recursive: true });
  console.log('✅ 创建配置目录:', configDir);
}

// 创建默认配置文件
const configFiles = {
  'schedule.json': JSON.stringify({
    posts_per_day: 3,
    prime_time_slots: ["09:00", "14:00", "19:00"],
    auto_rotate_themes: true,
    max_posts_per_account_per_day: 2
  }, null, 2),
  
  'hashtags.json': JSON.stringify({
    categories: {
      '美妆护肤': ['#美妆', '#护肤', '#化妆品'],
      '时尚穿搭': ['#穿搭', '#时尚', '#ootd'],
      '生活好物': ['#好物推荐', '#家居好物'],
      '美食探店': ['#美食', '#探店', '#吃货']
    },
    trending: ['#小红书', '#种草', '#分享']
  }, null, 2),
  
  'content-templates.json': JSON.stringify({
    templates: [
      {
        name: '好物推荐',
        structure: '痛点描述 → 产品介绍 → 使用体验 → 购买建议',
        example: '最近发现了一个超级好用的产品，彻底解决了我的问题！'
      }
    ]
  }, null, 2)
};

for (const [filename, content] of Object.entries(configFiles)) {
  const filePath = path.join(configDir, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(\`✅ 创建配置文件: \${filename}\`);
  }
}

console.log('\\n🎉 数据库初始化完成！');
console.log('📋 下一步操作:');
console.log('1. 编辑 .env 文件配置你的账号信息');
console.log('2. 运行 npm run account:add 添加小红书账号');
console.log('3. 运行 npm run product:add 添加商品');
console.log('4. 运行 npm start 启动系统');
console.log('\\n🚀 开始你的小红书自动化之旅吧！');`
        },
        {
          path: 'scripts/add-account.js',
          content: `#!/usr/bin/env node

/**
 * 添加小红书账号脚本
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('📱 添加小红书账号');
console.log('='.repeat(40));

async function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function main() {
  try {
    const username = await askQuestion('小红书用户名: ');
    const password = await askQuestion('密码: ');
    const nickname = await askQuestion('昵称 (可选): ') || username;
    
    // 创建账号数据
    const account = {
      username,
      password, // 注意：实际应用中应该加密存储
      nickname,
      created_at: new Date().toISOString(),
      status: 'active',
      daily_post_limit: 3
    };
    
    // 保存到文件
    const accountsDir = path.join(__dirname, '../data/accounts');
    if (!fs.existsSync(accountsDir)) {
      fs.mkdirSync(accountsDir, { recursive: true });
    }
    
    const accountFile = path.join(accountsDir, \`\${username}.json\`);
    fs.writeFileSync(accountFile, JSON.stringify(account, null, 2), 'utf8');
    
    console.log('\\n✅ 账号添加成功！');
    console.log(\`📁 账号文件: \${accountFile}\`);
    console.log('\\n⚠️  安全提示:');
    console.log('1. 定期更换密码');
    console.log('2. 不要分享账号文件');
    console.log('3. 定期备份账号数据');
    
  } catch (error) {
    console.error('❌ 添加账号失败:', error.message);
  } finally {
    rl.close();
  }
}

main();`
        },
        {
          path: 'scripts/test.js',
          content: `#!/usr/bin/env node

/**
 * 系统测试脚本
 */

console.log('🧪 开始系统测试...');
console.log('='.repeat(40