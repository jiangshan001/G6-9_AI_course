# Windows 环境配置包

## 主方案

主方案是 **Miniconda + Python 3.12 + conda-forge/JupyterLab + 项目固定依赖**。选择 Python 3.12 是为了让 NumPy、Pandas、Matplotlib、SciPy、scikit-learn、Pillow 和 OpenCV 在学生电脑上有更成熟的 Windows 二进制包；这不表示 Python 3.14 不可用，而是本课程先固定一个较稳的教学基线。

官方入口：

- Python Windows 文档：<https://docs.python.org/3/using/windows.html>
- Conda Windows 安装：<https://docs.conda.io/projects/conda/en/stable/user-guide/install/windows.html>
- Jupyter 安装：<https://jupyter.org/install>
- scikit-learn：<https://scikit-learn.org/stable/>

## 安装步骤（不需要 VPN）

1. 从 Miniconda 官方页面下载 Windows x86_64 安装器；选择“Just Me”通常不需要管理员权限。默认安装位置即可，不要手动把 conda 加入系统 PATH。
2. 从开始菜单打开 **Anaconda Prompt**。
3. 进入项目中的本目录，运行：

   ```bat
   install_windows.bat
   ```

4. 脚本会读取 `environment.yml`、安装 `requirements.txt` 中固定版本，并运行 `verify_environment.py`。
5. 如果安装成功，运行：

   ```bat
   conda activate turtle_ai_course
   jupyter lab
   ```

6. 浏览器打开后，进入 `../05_课程/03_机器学习与工具配置/05_Notebook/`，先运行 `environment_check.ipynb`，再运行 `hello_ai.ipynb`。

每条命令的意思：

- `conda activate turtle_ai_course`：进入本项目独立环境，不污染电脑里的其他 Python；
- `jupyter lab`：启动本地 Notebook 工作台；
- `python verify_environment.py`：逐个导入课程需要的包并打印版本；
- `python -m pip ...`：明确使用当前环境的 pip，避免“pip 指向另一个 Python”。

## 中国大陆网络与镜像

本次核验（2026-08-02）中，Python、conda、Jupyter、scikit-learn 官方页面、清华 PyPI 简单索引和清华 conda-forge repodata 均返回可访问响应。网络速度会因地区、时段和镜像同步而变化，所以脚本默认使用官方 PyPI，失败时可用清华镜像重试：

```bat
conda run --name turtle_ai_course python -m pip install -r requirements.txt -i https://mirrors.tuna.tsinghua.edu.cn/pypi/web/simple
```

清华镜像说明：<https://mirror.tuna.tsinghua.edu.cn/help/pypi/> 和 <https://mirrors.tuna.tsinghua.edu.cn/help/anaconda/>。镜像并非永久保证可用；安装日志中应记录实际使用的源。

## 常见问题

| 现象 | 处理 |
|---|---|
| `conda is not recognized` | 关闭当前窗口，从开始菜单打开 Anaconda Prompt；不要直接使用普通 CMD。 |
| `python` 打开 Microsoft Store | 使用 Anaconda Prompt；检查 `conda activate turtle_ai_course` 后再运行 `python --version`。 |
| pip 下载超时 | 改用上面的清华 PyPI 命令；不要重复点击安装器。 |
| `No matching distribution found` | 先确认 Python 是 3.12、系统是 Windows 64 位；再确认镜像有对应轮子。 |
| `import cv2` 失败 | 在已激活环境中运行 `python -m pip install --force-reinstall opencv-python==5.0.0.93`；若仍失败，先暂时跳过 OpenCV，课程 4 的统计 Notebook 不依赖它。 |
| `jupyter` 找不到 | 激活环境后运行 `python -m jupyter lab`；这通常表示当前环境没有被激活。 |
| Notebook 找不到 CSV | 从本课的 `05_Notebook` 目录启动 Jupyter，并保持 `../06_数据/marine_debris_sample.csv` 相对路径。 |
| 中文显示为方框 | 浏览器通常无需额外字体；若 TeX 中文课件缺字，安装 TeX Live/MiKTeX 的中文支持或使用学校提供的完整 CJK 字体。 |

## 离线准备

在网络较好时，教师可在已激活环境中下载轮子缓存：

```bat
python -m pip download -r requirements.txt --dest offline_wheels
```

把 `offline_wheels/` 和项目目录一起复制到教室电脑，然后：

```bat
python -m pip install --no-index --find-links offline_wheels -r requirements.txt
```

Miniconda 安装器本身也应提前下载并校验 SHA-256；不要把个人账号、学生照片或隐私数据放入离线包。

## Lesson 4 新增依赖

Lesson 4 的 Student / Teacher Notebook 额外使用 SciPy 的 pearsonr/f_oneway，以及 scikit-learn 的 PCA/KMeans。它们已写入 requirements.txt、environment.yml 和 verify_environment.py；教师应在课堂前运行环境检查。

## 课前检查

教师应先运行 `verify_environment.py`，然后按 `06_教师公共资源/课堂管理/teacher_preflight_checklist.md` 检查：JupyterLab 能打开、浏览器能显示图表、学生账号不需要上传隐私、项目路径没有空格/权限问题、Lesson 4 的 Teacher Notebook 可以从头执行。
