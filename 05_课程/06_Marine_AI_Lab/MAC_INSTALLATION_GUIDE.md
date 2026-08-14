# Marine AI Lab：Intel Mac 安装指南

本指南给 2018 Intel MacBook Air（`x86_64`，8GB RAM）使用。第一次安装需要联网，用来安装 Python 依赖；以后启动 Marine AI Lab 不需要 Node.js，也不需要打开 React、FastAPI 或虚拟环境。

## 先知道一件事：本包的验证边界

安装脚本会主动检查 macOS 和 Intel `x86_64`。当前 Windows 工作环境没有真实的 Mac，因此以下事项仍然标记为 **REQUIRES MAC VALIDATION**：

- 2018 Intel MacBook Air 上的完整安装、Python wheel 安装速度和磁盘空间。
- 双击 `.command` 文件时的 macOS 安全提示、权限和浏览器自动打开。
- 实际端口占用、启动/停止进程，以及第一次打开 Dashboard 的浏览器表现。
- 课程数据准备和第一次官方 Ultralytics 模型获取。

本 package 不上传原始 Trash-ICRA19 数据、训练缓存、`backend/venv`、`node_modules` 或训练权重。这样 GitHub ZIP 保持可下载；安装会检查这些资源，并在缺少时给出真实的 `SETUP PENDING` 状态或下一步提示，不会伪造训练结果。

## 1. 从 GitHub 下载 ZIP

1. 打开 [UCharm_AI_course](https://github.com/jiangshan001/UCharm_AI_course)。
2. 点击绿色 **Code** → **Download ZIP**。
3. 下载完成后，在 Finder 的 **Downloads/下载** 中双击 ZIP 解压。
4. 把解压出来的项目文件夹移动到一个简单的位置，例如：

   `~/Documents/UCharm_AI_course`

   不要直接在 ZIP 预览窗口里运行，也不要只复制 `06_Marine_AI_Lab` 这一层里的几个文件；整个项目目录需要保留。

进入：

`05_课程/06_Marine_AI_Lab`

## 2. 第一次安装

在 `06_Marine_AI_Lab` 文件夹中双击：

`install_macos.command`

安装程序会自动：

- 检查当前系统是否为 macOS，以及芯片是否为 Intel `x86_64`。
- 检查 Python 3.12。
- 创建 `backend/venv` 并安装 `backend/requirements.txt`。
- 检查随 ZIP 提供的 React production build (`frontend/dist`)。
- 检查课程数据、官方 base model 和教学材料是否存在。
- 写入本地安装报告：`tmp/macos_install_report.txt`。

正常情况下，学生不需要安装或操作 Node.js。只有当 `frontend/dist` 缺失时，脚本才会尝试使用电脑已有的 `npm` 重建；没有 Node.js 时会清楚地提示重新下载完整 ZIP。

如果希望从 Terminal 运行，打开 **Terminal/终端**，输入（把路径替换成你实际解压的位置）：

```bash
cd "$HOME/Documents/UCharm_AI_course/05_课程/06_Marine_AI_Lab"
chmod +x install_macos.command start_marine_ai_lab.command stop_marine_ai_lab.command
./install_macos.command
```

如果安装过程中明确提示现有 `backend/venv` 不是 Python 3.12，先确认它属于这个项目，再运行：

```bash
./install_macos.command --recreate
```

脚本只会在确认目标正好是本项目的 `backend/venv` 后重建它。

## 3. 如果 macOS 阻止运行 `.command`

优先按以下顺序处理：

1. 在 Finder 中右键 `install_macos.command`，选择 **打开/Open**，再在安全提示中确认 **打开/Open**。
2. 如果提示已阻止，打开 **系统设置 → 隐私与安全性 → 安全性**，对刚才被阻止的文件选择 **仍要打开/Open Anyway**。
3. 如果提示 `Permission denied`，在 Terminal 进入 `06_Marine_AI_Lab` 后运行：

   ```bash
   chmod +x install_macos.command start_marine_ai_lab.command stop_marine_ai_lab.command
   ```

然后再次双击，或在 Terminal 中运行 `./install_macos.command`。不要把脚本拖到其他软件窗口中运行。

## 4. 启动 Marine AI Lab

安装成功后，在同一文件夹双击：

`start_marine_ai_lab.command`

它会启动本地 FastAPI 服务，并自动打开浏览器到：

<http://127.0.0.1:5718>

也可以手动输入：<http://localhost:5718>。

如果浏览器没有自动打开，手动访问上面的地址即可。确认安装/启动成功的方法：

- 浏览器显示 Marine AI Lab，而不是“无法连接到服务器”。
- 访问 <http://127.0.0.1:5718/api/health> 可以看到 `{"status":"ok"}`。
- Dashboard 能打开；如果尚未准备课程数据，看到 `SETUP PENDING` 是诚实的准备状态，不是安装失败。

## 5. 如何关闭

关闭浏览器标签页不会停止后台服务。要关闭本次启动的服务，在 `06_Marine_AI_Lab` 中双击：

`stop_marine_ai_lab.command`

也可以在 Terminal 中运行：

```bash
./stop_marine_ai_lab.command
```

日志会保留在 `tmp/launcher-macos/`，方便排查问题。

## 6. 第二次以后如何启动

以后不需要再次安装，也不需要创建 venv。直接双击：

`start_marine_ai_lab.command`

使用结束后双击：

`stop_marine_ai_lab.command`

只有在重新下载项目、Python 环境损坏，或安装脚本明确要求时，才再次运行 `install_macos.command`。

## 7. 课程数据和模型

本 ZIP 保留代码、配置、示例教学资源、slide PDF、slide 源文件和 teacher notes；原始数据和模型权重没有放进 GitHub。

- 没有课程数据时，Dataset 页面会显示 setup state。老师需按 `docs/MARINE_AI_LAB_USER_GUIDE.md` 下载官方 Trash-ICRA19，阅读许可后准备 `data/course_subset`。
- 没有 base model 时，第一次真实训练会通过已安装的官方 Ultralytics 包获取所选的 `yolo26n.pt` 或 `yolo26s.pt`。首次训练需要联网；离线且本地没有权重时，程序会明确报错。
- 训练和预测只使用真实本地文件，不会显示伪造的 metrics、detections 或实验结果。

如果老师已经有官方数据文件，可以在项目目录运行：

```bash
backend/venv/bin/python scripts/prepare_trash_icra19.py \
  --source data/raw/trash_ICRA19 \
  --output data/course_subset \
  --max-images 100 \
  --seed 42
backend/venv/bin/python scripts/validate_course_subset.py --subset data/course_subset
```

然后重新启动服务，Dashboard 会重新读取本地状态。

## 8. 常见问题

### “This package targets Intel x86_64”

这是架构检查。该 release 针对 2018 Intel MacBook Air。Apple Silicon（M1/M2/M3/M4）没有在本次 package 中验证；不要把未验证的兼容性当成已支持。

### 找不到 Python 3.12

请安装 Python 3.12 macOS 版本，安装后完全退出并重新打开 Terminal，再检查：

```bash
python3.12 --version
```

应显示 `Python 3.12.x`。不要用系统中其他版本的 Python 强行替代，课程依赖的已验证基线是 Python 3.12。

### `Permission denied` 或双击没有反应

按上面的 macOS 安全提示处理，并在 Terminal 中对三个 `.command` 文件运行 `chmod +x`。确认你运行的是完整解压后的文件夹，而不是 ZIP 内部预览。

### Port 5718 is already in use

先运行：

```bash
./stop_marine_ai_lab.command
```

如果仍然提示占用，关闭其他本地开发服务后再启动。需要查看占用进程时可运行：

```bash
lsof -nP -iTCP:5718 -sTCP:LISTEN
```

不要随意结束不认识的系统进程；如果是另一个 Marine AI Lab，使用它所在项目文件夹的 stop command。

### 浏览器显示无法连接

1. 确认安装已经成功完成。
2. 再运行一次 `start_marine_ai_lab.command`。
3. 查看 `tmp/launcher-macos/backend.err.log` 和 `backend.out.log`。
4. 如果终端提示依赖安装失败，确认电脑联网后重新运行安装。

### Dashboard 显示 `SETUP PENDING`

这通常表示 `data/course_subset/dataset.yaml` 或 base model 尚未准备，不代表前后端安装失败。按本指南第 7 节和项目内的 User Guide 准备真实课程资源。

### 安装被中断或 venv 损坏

确认项目路径后运行：

```bash
./install_macos.command --recreate
```

该参数只重建当前项目的 `backend/venv`，不会删除课程数据、实验记录或源码。

## 9. 配套教学材料

slide、slide 源文件、teacher notes 和配套示例图片位于：

`docs/teaching_materials/`

其中包含 `lesson06_training_lab_slides_zh.pdf`、`lesson06_training_lab_slides_zh.tex` 和 `lesson06_training_lab_teacher_notes.md`。
