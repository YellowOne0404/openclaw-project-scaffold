# 项目脚手架技能

## 描述
一个稳健的项目创建和管理技能，专门用于创建小红书自动化营销系统和其他项目模板。使用简单的文件写入API，避免复杂的文件系统操作。

## 何时使用
- 当需要创建新的项目结构时
- 当需要从模板生成项目文件时
- 当需要管理项目配置时
- 当需要备份和恢复项目时

## 核心功能
1. **稳健的项目创建** - 使用简单的文件写入API
2. **模板系统** - 支持多种项目模板
3. **错误恢复** - 自动清理失败的项目
4. **版本管理** - 与GitHub集成
5. **配置管理** - 环境变量和配置文件管理

## 使用方法

### 创建小红书自动化项目
```bash
# 使用技能创建项目
openclaw project create xiaohongshu --name my-xhs-project
```

### 列出可用模板
```bash
openclaw project templates
```

### 初始化项目
```bash
cd my-xhs-project
npm install
npm run init
```

## 技能文件结构
```
project-scaffold/
├── SKILL.md              # 技能说明文档
├── templates/            # 项目模板目录
│   ├── xiaohongshu/      # 小红书自动化模板
│   ├── node-api/         # Node.js API模板
│   └── web-app/          # Web应用模板
├── scripts/              # 工具脚本
│   ├── create-project.js # 项目创建脚本
│   └── backup-project.js # 项目备份脚本
└── config/               # 配置目录
    └── default-config.json
```

## 依赖
- Node.js 14+
- Git (用于版本管理)
- GitHub CLI (可选，用于推送到GitHub)

## 配置
在技能目录的 `config/default-config.json` 中配置默认设置：
```json
{
  "defaultProjectDir": "~/projects",
  "backupEnabled": true,
  "autoGitInit": true,
  "templates": {
    "xiaohongshu": "小红书自动化营销系统",
    "node-api": "Node.js REST API",
    "web-app": "React/Vue Web应用"
  }
}
```

## 错误处理
技能包含完整的错误处理机制：
- 文件写入失败时自动重试
- 项目创建失败时自动清理
- 详细的日志记录
- 备份恢复功能

## 扩展性
可以轻松添加新的项目模板：
1. 在 `templates/` 目录下创建新模板
2. 更新 `config/default-config.json`
3. 测试模板创建功能

## 最佳实践
1. 始终在创建项目前检查磁盘空间
2. 使用版本控制管理项目
3. 定期备份重要配置
4. 测试模板在不同环境下的兼容性

## 许可证
MIT License