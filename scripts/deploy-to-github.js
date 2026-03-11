#!/usr/bin/env node

/**
 * 部署技能到GitHub的脚本
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class GitHubDeployer {
  constructor(options = {}) {
    this.skillDir = options.skillDir || __dirname;
    this.repoName = options.repoName || 'openclaw-project-scaffold';
    this.repoDescription = options.repoDescription || 'OpenClaw项目脚手架技能';
    this.githubUsername = options.githubUsername || '';
    this.accessToken = options.accessToken || process.env.GITHUB_TOKEN;
    this.dryRun = options.dryRun || false;
  }

  log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] ${message}`;
    console.log(logMessage);
  }

  checkRequirements() {
    this.log('检查系统要求...');
    
    const requirements = {
      git: false,
      node: false,
      githubCli: false
    };

    try {
      execSync('git --version', { stdio: 'pipe' });
      requirements.git = true;
      this.log('✅ Git已安装');
    } catch (error) {
      this.log('❌ Git未安装', 'ERROR');
    }

    try {
      execSync('node --version', { stdio: 'pipe' });
      requirements.node = true;
      this.log('✅ Node.js已安装');
    } catch (error) {
      this.log('❌ Node.js未安装', 'ERROR');
    }

    try {
      execSync('gh --version', { stdio: 'pipe' });
      requirements.githubCli = true;
      this.log('✅ GitHub CLI已安装');
    } catch (error) {
      this.log('⚠️  GitHub CLI未安装（可选）', 'WARN');
    }

    if (!requirements.git || !requirements.node) {
      throw new Error('系统要求不满足');
    }

    return requirements;
  }

  validateSkillStructure() {
    this.log('验证技能结构...');
    
    const requiredFiles = [
      'SKILL.md',
      'config/default-config.json',
      'scripts/create-project.js'
    ];
    
    const requiredDirs = [
      'templates',
      'scripts',
      'config'
    ];
    
    let missingFiles = [];
    let missingDirs = [];
    
    for (const file of requiredFiles) {
      const filePath = path.join(this.skillDir, file);
      if (!fs.existsSync(filePath)) {
        missingFiles.push(file);
      }
    }
    
    for (const dir of requiredDirs) {
      const dirPath = path.join(this.skillDir, dir);
      if (!fs.existsSync(dirPath)) {
        missingDirs.push(dir);
      }
    }
    
    if (missingFiles.length > 0 || missingDirs.length > 0) {
      this.log('❌ 技能结构不完整', 'ERROR');
      if (missingFiles.length > 0) {
        this.log(`   缺失文件: ${missingFiles.join(', ')}`, 'ERROR');
      }
      if (missingDirs.length > 0) {
        this.log(`   缺失目录: ${missingDirs.join(', ')}`, 'ERROR');
      }
      return false;
    }
    
    this.log('✅ 技能结构验证通过');
    return true;
  }

  createGitHubRepo() {
    this.log('创建GitHub仓库...');
    
    if (this.dryRun) {
      this.log('⚠️  模拟模式：跳过实际创建');
      return { html_url: `https://github.com/${this.githubUsername}/${this.repoName}` };
    }
    
    try {
      // 使用GitHub CLI创建仓库
      const createCmd = `gh repo create ${this.repoName} --description "${this.repoDescription}" --public --confirm`;
      const output = execSync(createCmd, { stdio: 'pipe', encoding: 'utf8' });
      
      this.log(`✅ GitHub仓库创建成功: ${output.trim()}`);
      return { html_url: `https://github.com/${this.githubUsername}/${this.repoName}` };
    } catch (error) {
      this.log('❌ 创建GitHub仓库失败', 'ERROR');
      this.log(`   错误信息: ${error.message}`, 'ERROR');
      
      // 如果GitHub CLI失败，提供手动创建指南
      this.log('\n💡 手动创建指南:');
      this.log(`1. 访问 https://github.com/new`);
      this.log(`2. 仓库名称: ${this.repoName}`);
      this.log(`3. 描述: ${this.repoDescription}`);
      this.log(`4. 选择公开仓库`);
      this.log(`5. 点击创建仓库`);
      
      throw error;
    }
  }

  prepareLocalRepo() {
    this.log('准备本地Git仓库...');
    
    const tempDir = path.join(__dirname, '../.temp-deploy');
    
    // 清理临时目录
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    
    // 创建临时目录
    fs.mkdirSync(tempDir, { recursive: true });
    
    // 复制技能文件到临时目录
    this.copySkillFiles(tempDir);
    
    // 初始化Git仓库
    execSync('git init', { cwd: tempDir, stdio: 'pipe' });
    execSync('git add .', { cwd: tempDir, stdio: 'pipe' });
    execSync('git commit -m "Initial commit: OpenClaw项目脚手架技能"', { cwd: tempDir, stdio: 'pipe' });
    
    this.log('✅ 本地Git仓库准备完成');
    return tempDir;
  }

  copySkillFiles(targetDir) {
    this.log('复制技能文件...');
    
    const copyDir = (src, dest) => {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      
      const items = fs.readdirSync(src);
      
      for (const item of items) {
        const srcPath = path.join(src, item);
        const destPath = path.join(dest, item);
        const stat = fs.statSync(srcPath);
        
        if (stat.isDirectory()) {
          if (item !== 'node_modules' && item !== '.git') {
            copyDir(srcPath, destPath);
          }
        } else {
          fs.copyFileSync(srcPath, destPath);
        }
      }
    };
    
    copyDir(this.skillDir, targetDir);
    
    // 创建额外的说明文件
    const readmeContent = `# OpenClaw项目脚手架技能

## 🎯 简介
这是一个OpenClaw技能，用于创建和管理项目模板。特别适用于创建小红书自动化营销系统。

## 📁 技能结构
\`\`\`
project-scaffold/
├── SKILL.md              # 技能说明文档
├── templates/            # 项目模板目录
├── scripts/              # 工具脚本
│   ├── create-project.js # 项目创建脚本
│   └── deploy-to-github.js # 部署脚本
├── config/               # 配置目录
│   └── default-config.json
└── README.md             # 项目说明
\`\`\`

## 🚀 使用方法

### 安装技能
\`\`\`bash
# 克隆仓库
git clone https://github.com/${this.githubUsername}/${this.repoName}.git
cd ${this.repoName}

# 复制到OpenClaw技能目录
cp -r . ~/.openclaw/workspace/skills/project-scaffold/
\`\`\`

### 创建项目
\`\`\`bash
# 使用技能创建小红书项目
node scripts/create-project.js --name my-xhs-project --template xiaohongshu
\`\`\`

## 📋 功能特性
- ✅ 稳健的项目创建机制
- ✅ 多种项目模板支持
- ✅ 错误恢复和自动清理
- ✅ GitHub集成部署
- ✅ 详细的日志记录

## 🔧 配置
编辑 \`config/default-config.json\` 文件自定义设置。

## 📄 许可证
MIT License

## 🤝 贡献
欢迎提交Issue和Pull Request！

## 📞 支持
如有问题，请查看文档或提交Issue。
`;
    
    fs.writeFileSync(path.join(targetDir, 'README.md'), readmeContent, 'utf8');
    
    // 创建.gitignore
    const gitignoreContent = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs/
*.log

# Runtime data
pids/
*.pid
*.seed
*.pid.lock

# Coverage directory
coverage/

# Build artifacts
dist/
build/
out/

# Temporary files
.temp-*
tmp/
temp/

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS files
.DS_Store
Thumbs.db

# Test snapshots
__snapshots__/

# OpenClaw specific
.openclaw/
`;
    
    fs.writeFileSync(path.join(targetDir, '.gitignore'), gitignoreContent, 'utf8');
    
    // 创建package.json（如果不存在）
    const packageJsonPath = path.join(targetDir, 'package.json');
    if (!fs.existsSync(packageJsonPath)) {
      const packageJson = {
        name: this.repoName,
        version: "1.0.0",
        description: this.repoDescription,
        main: "scripts/create-project.js",
        scripts: {
          create: "node scripts/create-project.js",
          deploy: "node scripts/deploy-to-github.js",
          test: "echo \"No tests specified\" && exit 0"
        },
        keywords: ["openclaw", "scaffold", "project", "template", "xiaohongshu"],
        author: "OpenClaw Assistant",
        license: "MIT"
      };
      
      fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2), 'utf8');
    }
    
    this.log('✅ 技能文件复制完成');
  }

  pushToGitHub(localRepoDir, repoUrl) {
    this.log('推送到GitHub...');
    
    if (this.dryRun) {
      this.log('⚠️  模拟模式：跳过推送');
      return;
    }
    
    try {
      // 添加远程仓库
      execSync(`git remote add origin ${repoUrl}`, { cwd: localRepoDir, stdio: 'pipe' });
      
      // 推送到GitHub
      execSync('git push -u origin main', { cwd: localRepoDir, stdio: 'pipe' });
      
      this.log('✅ 代码推送到GitHub成功');
    } catch (error) {
      this.log('❌ 推送到GitHub失败', 'ERROR');
      this.log(`   错误信息: ${error.message}`, 'ERROR');
      
      // 提供手动推送指南
      this.log('\n💡 手动推送指南:');
      this.log(`1. 进入目录: cd ${localRepoDir}`);
      this.log(`2. 添加远程仓库: git remote add origin ${repoUrl}`);
      this.log(`3. 推送代码: git push -u origin main`);
      
      throw error;
    }
  }

  async deploy() {
    try {
      this.log('='.repeat(60));
      this.log('开始部署OpenClaw项目脚手架技能到GitHub');
      this.log('='.repeat(60));
      
      // 1. 检查系统要求
      this.checkRequirements();
      
      // 2. 验证技能结构
      if (!this.validateSkillStructure()) {
        throw new Error('技能结构验证失败');
      }
      
      // 3. 创建GitHub仓库
      const repoInfo = this.createGitHubRepo();
      
      // 4. 准备本地仓库
      const localRepoDir = this.prepareLocalRepo();
      
      // 5. 推送到GitHub
      this.pushToGitHub(localRepoDir, repoInfo.html_url + '.git');
      
      // 6. 清理临时文件
      if (fs.existsSync(localRepoDir)) {
        fs.rmSync(localRepoDir, { recursive: true, force: true });
      }
      
      this.log('\n' + '='.repeat(60));
      this.log('🎉 部署完成！');
      this.log('='.repeat(60));
      this.log(`\n📦 技能已部署到GitHub:`);
      this.log(`🔗 仓库地址: ${repoInfo.html_url}`);
      this.log(`📁 克隆命令: git clone ${repoInfo.html_url}.git`);
      this.log(`\n🚀 使用技能:`);
      this.log(`1. 克隆仓库到OpenClaw技能目录`);
      this.log(`2. 使用 create-project.js 创建项目`);
      this.log(`3. 开始你的自动化之旅！`);
      
      return {
        success: true,
        repoUrl: repoInfo.html_url,
        skillDir: this.skillDir
      };
      
    } catch (error) {
      this.log(`\n❌ 部署失败: ${error.message}`, 'ERROR');
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// 命令行接口
async function main() {
  const args = process.argv.slice(2);
  const options = {};
  
  // 解析命令行参数
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--repo-name' && args[i + 1]) {
      options.repoName = args[i + 1];
      i++;
    } else if (args[i] === '--description' && args[i + 1]) {
      options.repoDescription = args[i + 1];
      i++;
    } else if (args[i] === '--username' && args[i + 1]) {
      options.githubUsername = args[i + 1];
      i++;
    } else if (args[i] === '--token' && args[i + 1]) {
      options.accessToken = args[i + 1];
      i++;
    } else if (args[i] === '--dry-run') {
      options.dryRun = true;
    } else if (args[i] === '--help') {
      console.log(`
使用说明:
  node deploy-to-github.js [选项]

选项:
  --repo-name <名称>      GitHub仓库名称 (默认: openclaw-project-scaffold)
  --description <描述>    仓库描述
  --username <用户名>     GitHub用户名
  --token <令牌>         GitHub访问令牌
  --dry-run             模拟运行，不实际创建仓库
  --help                显示帮助信息

环境变量:
  GITHUB_TOKEN          GitHub访问令牌

示例:
  node deploy-to-github.js --repo-name my-scaffold --username mygithub
      `);
      process.exit(0);
    }
  }
  
  const deployer = new GitHubDeployer(options);
  const result = await deployer.deploy();
  
  process.exit(result.success ? 0 : 1);
}

if (require.main === module) {
  main().catch(error => {
    console.error('部署脚本异常:', error);
    process.exit(1);
  });
}

module.exports = GitHubDeployer;