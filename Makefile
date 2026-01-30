.PHONY: icons build dev clean

# 生成扩展图标（从 favicon/）
icons:
	@echo "从 favicon/ 生成扩展图标..."
	@sips -z 128 128 public/favicon/web-app-manifest-192x192.png --out public/icon-128.png
	@sips -z 48 48 public/favicon/favicon-96x96.png --out public/icon-48.png
	@sips -z 16 16 public/favicon/favicon-96x96.png --out public/icon-16.png
	@echo "图标已生成: public/icon-16.png, public/icon-48.png, public/icon-128.png"

# 构建项目
build:
	@echo "构建项目..."
	@npm run build

# 构建并复制图标
dist-icons: build
	@echo "复制图标到 dist/..."
	@cp public/icon-*.png dist/
	@echo "完成！图标已复制到 dist/"

# 完整流程：生成图标 + 构建 + 复制
all: icons dist-icons

# 开发模式
dev:
	@npm run dev

# 清理生成的图标文件
clean-icons:
	@echo "清理生成的图标..."
	@rm -f public/icon-16.png public/icon-48.png public/icon-128.png
	@rm -f dist/icon-16.png dist/icon-48.png dist/icon-128.png
	@echo "图标已清理"

# 清理所有构建产物
clean: clean-icons
	@echo "清理构建产物..."
	@rm -rf dist/
	@echo "构建产物已清理"
