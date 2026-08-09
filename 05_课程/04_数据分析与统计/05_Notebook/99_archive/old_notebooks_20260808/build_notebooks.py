"""Build the beginner notebooks with only standard-library JSON writing."""

from __future__ import annotations

import json
from pathlib import Path


HERE = Path(__file__).parent


def markdown(text: str) -> dict:
    return {"cell_type": "markdown", "metadata": {}, "source": text.strip("\n").splitlines(True)}


def code(text: str) -> dict:
    return {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": text.strip("\n").splitlines(True),
    }


def notebook(cells: list[dict]) -> dict:
    # Stable IDs prevent nbformat warnings and make future notebook diffs easier to read.
    for index, cell in enumerate(cells, start=1):
        cell["id"] = f"cell-{index:03d}"
    return {
        "cells": cells,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3.12"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }


COMMON_IMPORTS = """
from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

plt.style.use("seaborn-v0_8-whitegrid")
plt.rcParams["figure.figsize"] = (8, 4.5)
plt.rcParams["axes.unicode_minus"] = False

data_path = Path("..") / "06_数据" / "marine_debris_sample.csv"
if not data_path.exists():
    raise FileNotFoundError(
        f"找不到数据文件: {data_path}. 请从本课的 05_Notebook 目录启动 Jupyter。"
    )

df = pd.read_csv(data_path)
df["survey_date"] = pd.to_datetime(df["survey_date"])
df["month"] = df["survey_date"].dt.to_period("M").astype(str)
"""


STUDENT_CELLS = [
    markdown("""
    # 第 4 课：用 Notebook 玩海洋垃圾数据

    本 Notebook 使用一份**模拟教学数据**。目标是练习统计和可视化，不是推断真实海滩或真实海龟种群。

    学习目标：读取表格、发现缺失值、做分组统计、选择合适图表，并写出带限制条件的结论。请按顺序执行单元格。所有 `TODO` 都可以先尝试，再看教师版。
    """),
    code(COMMON_IMPORTS),
    markdown("""
    ## 1. 先认识数据

    一行是一条“地点 + 日期 + 垃圾类别”的模拟观察。先看前几行、形状和列名，不要急着画图。
    """),
    code("""
    print("数据行数和列数:", df.shape)
    print("列名:", list(df.columns))
    df.head()
    """),
    markdown("""
    ## 2. 缺失值侦探

    空白不等于 0。先找每一列缺多少值，再决定后面计算重量时要不要排除缺失值。
    """),
    code("""
    # TODO: 观察每一列的缺失值数量。
    missing_values = df.isna().sum()
    missing_values
    """),
    markdown("""
    ## 3. 五个数字的平均数、中位数和众数

    先用一个很小的例子练习，再回到表格。`statistics` 是 Python 标准库，不需要联网。
    """),
    code("""
    import statistics

    small_numbers = [2, 3, 3, 4, 5]
    print("平均数:", statistics.mean(small_numbers))
    print("中位数:", statistics.median(small_numbers))
    print("众数:", statistics.mode(small_numbers))

    # TODO: 把 5 个数字改成你自己的例子，观察三种结果如何变化。
    """),
    markdown("""
    ## 4. 按类别统计数量

    频数回答“每类有多少件”。先做一张表，再决定哪种图最清楚。
    """),
    code("""
    category_totals = df.groupby("category")["item_count"].sum().sort_values(ascending=False)
    category_totals
    """),
    code("""
    # TODO: 画一个类别数量条形图；先预测最高的类别，再运行。
    category_totals.plot(kind="bar", color="#157EB5")
    plt.title("Simulated debris item count by category")
    plt.xlabel("Category")
    plt.ylabel("Item count")
    plt.xticks(rotation=30, ha="right")
    plt.tight_layout()
    plt.show()
    """),
    markdown("""
    ## 5. 比例和百分比

    比例把每一类放回总体中比较。注意：比例只描述这份数据，不是全球比例。
    """),
    code("""
    category_share = (category_totals / category_totals.sum() * 100).round(1)
    category_share.to_frame("percentage")
    """),
    markdown("""
    ## 6. 按月份看变化

    折线图适合时间顺序。它能显示模拟数据中的变化，但不能自动说明变化原因。
    """),
    code("""
    monthly_totals = df.groupby("month")["item_count"].sum()
    monthly_totals
    """),
    code("""
    monthly_totals.plot(marker="o", color="#2F9B87")
    plt.title("Simulated total item count by month")
    plt.xlabel("Month")
    plt.ylabel("Item count")
    plt.tight_layout()
    plt.show()
    """),
    markdown("""
    ## 7. 分布、四分位数和箱线图

    `describe()` 会给出平均数、最小值、四分位数和最大值。箱线图可以帮助我们看到不同海滩的分布和可能的离群值。
    """),
    code("""
    df["item_count"].describe()
    """),
    code("""
    df.boxplot(column="item_count", by="beach", grid=False)
    plt.title("Distribution of simulated item counts by beach")
    plt.suptitle("")
    plt.xlabel("Beach")
    plt.ylabel("Item count")
    plt.tight_layout()
    plt.show()
    """),
    markdown("""
    ## 8. 散点图：件数和重量

    散点图可以帮助我们观察两个数值变量是否一起变化。一个模式不等于因果关系。
    """),
    code("""
    scatter_data = df.dropna(subset=["weight_kg"])
    plt.scatter(scatter_data["item_count"], scatter_data["weight_kg"], alpha=0.75, color="#E86F51")
    plt.title("Simulated item count and weight")
    plt.xlabel("Item count")
    plt.ylabel("Weight (kg)")
    plt.tight_layout()
    plt.show()
    """),
    code("""
    correlation = scatter_data["item_count"].corr(scatter_data["weight_kg"])
    print("相关系数（仅针对本模拟数据）:", round(correlation, 2))
    print("提醒：相关不等于因果，也不等于真实海滩规律。")
    """),
    markdown("""
    ## 9. 写一条证据化结论

    句式：**在这份模拟数据中，我观察到……；这支持/不支持……；但还需要……。**

    `TODO`：请不要写“证明了全球海洋污染正在变严重”。
    """),
    code("""
    # TODO: 用 Markdown 或打印语句写出你自己的三句结论。
    reflection = "在这份模拟数据中，我观察到 ______；这只能说明 ______；还需要 ______。"
    print(reflection)
    """),
]


TEACHER_CELLS = [
    markdown("""
    # 第 4 课教师版：用 Notebook 玩海洋垃圾数据

    这是与学生版结构对应的答案版。CSV 是模拟教学数据；所有现实解释都必须保留这个限制。
    """),
    code(COMMON_IMPORTS),
    markdown("""## 1. 先认识数据"""),
    code("""
    print("数据行数和列数:", df.shape)
    print("列名:", list(df.columns))
    df.head()
    """),
    markdown("""## 2. 缺失值侦探：空白不等于 0"""),
    code("""
    missing_values = df.isna().sum()
    print(missing_values)
    print("weight_kg 的一个空值应被保留为缺失，不能直接改成 0。")
    """),
    markdown("""## 3. 五个数字：平均数、中位数、众数"""),
    code("""
    import statistics

    small_numbers = [2, 3, 3, 4, 5]
    print("平均数:", statistics.mean(small_numbers))
    print("中位数:", statistics.median(small_numbers))
    print("众数:", statistics.mode(small_numbers))
    """),
    markdown("""## 4. 按类别统计数量"""),
    code("""
    category_totals = df.groupby("category")["item_count"].sum().sort_values(ascending=False)
    print(category_totals)
    """),
    code("""
    category_totals.plot(kind="bar", color="#157EB5")
    plt.title("Simulated debris item count by category")
    plt.xlabel("Category")
    plt.ylabel("Item count")
    plt.xticks(rotation=30, ha="right")
    plt.tight_layout()
    plt.show()
    """),
    markdown("""## 5. 比例和百分比"""),
    code("""
    category_share = (category_totals / category_totals.sum() * 100).round(1)
    print(category_share)
    print("百分比加总约为:", category_share.sum())
    """),
    markdown("""## 6. 按月份看变化"""),
    code("""
    monthly_totals = df.groupby("month")["item_count"].sum()
    print(monthly_totals)
    """),
    code("""
    monthly_totals.plot(marker="o", color="#2F9B87")
    plt.title("Simulated total item count by month")
    plt.xlabel("Month")
    plt.ylabel("Item count")
    plt.tight_layout()
    plt.show()
    """),
    markdown("""## 7. 分布、四分位数和箱线图"""),
    code("""
    print(df["item_count"].describe())
    """),
    code("""
    df.boxplot(column="item_count", by="beach", grid=False)
    plt.title("Distribution of simulated item counts by beach")
    plt.suptitle("")
    plt.xlabel("Beach")
    plt.ylabel("Item count")
    plt.tight_layout()
    plt.show()
    """),
    markdown("""## 8. 散点图与相关关系"""),
    code("""
    scatter_data = df.dropna(subset=["weight_kg"])
    plt.scatter(scatter_data["item_count"], scatter_data["weight_kg"], alpha=0.75, color="#E86F51")
    plt.title("Simulated item count and weight")
    plt.xlabel("Item count")
    plt.ylabel("Weight (kg)")
    plt.tight_layout()
    plt.show()
    """),
    code("""
    correlation = scatter_data["item_count"].corr(scatter_data["weight_kg"])
    print("相关系数:", round(correlation, 2))
    print("解释：本模拟数据中二者通常一起变大，但相关不等于因果，也不能外推到现实。")
    """),
    markdown("""## 9. 教师参考结论"""),
    code("""
    top_category = category_totals.index[0]
    top_month = monthly_totals.index[monthly_totals.argmax()]
    print(f"在这份模拟数据中，{top_category} 的总件数最高，{top_month} 的总件数最高。")
    print("这只说明 CSV 的构造模式；真实项目需要真实采样、可比的调查方法和更多时间点。")
    """),
]


DEMO_CELLS = [
    markdown("""
    # 第 4 课演示：三张图讲清一份模拟数据

    演示目标：让学生先预测，再运行；每张图都回答一个不同的问题。
    """),
    code(COMMON_IMPORTS),
    code("""
    print(df[["survey_date", "beach", "category", "item_count"]].head(8))
    print("Rows:", len(df), "  Missing weights:", df["weight_kg"].isna().sum())
    """),
    code("""
    category_totals = df.groupby("category")["item_count"].sum().sort_values(ascending=False)
    category_totals.plot(kind="bar", color="#157EB5")
    plt.title("What category has the most simulated items?")
    plt.xlabel("Category")
    plt.ylabel("Item count")
    plt.xticks(rotation=30, ha="right")
    plt.tight_layout()
    plt.show()
    """),
    code("""
    monthly_totals = df.groupby("month")["item_count"].sum()
    monthly_totals.plot(marker="o", color="#2F9B87")
    plt.title("How does the simulated total change by month?")
    plt.xlabel("Month")
    plt.ylabel("Item count")
    plt.tight_layout()
    plt.show()
    """),
    code("""
    clean = df.dropna(subset=["weight_kg"])
    plt.scatter(clean["item_count"], clean["weight_kg"], color="#E86F51")
    plt.title("Do item count and weight move together?")
    plt.xlabel("Item count")
    plt.ylabel("Weight (kg)")
    plt.tight_layout()
    plt.show()
    print("A pattern is a clue, not proof of causation.")
    """),
    markdown("""
    ## 演示总结

    这份数据可以支持对模拟记录的描述。它不能单独支持真实海滩治理、全球趋势或海龟种群结论。
    """),
]


def write(name: str, cells: list[dict]) -> None:
    target = HERE / name
    target.write_text(json.dumps(notebook(cells), ensure_ascii=False, indent=2), encoding="utf-8")
    print(target.name)


write("lesson04_statistics_student.ipynb", STUDENT_CELLS)
write("lesson04_statistics_teacher_solution.ipynb", TEACHER_CELLS)
write("lesson04_statistics_demo.ipynb", DEMO_CELLS)


ENV_CELLS = [
    markdown("""
    # Environment check

    This notebook checks the packages needed for the turtle AI course. It does not access the internet.
    """),
    code("""
    import importlib
    import sys

    modules = ["numpy", "pandas", "matplotlib", "sklearn", "PIL", "cv2", "jupyterlab", "nbconvert"]
    print("Python:", sys.version.split()[0])
    for module_name in modules:
        try:
            module = importlib.import_module(module_name)
            print("OK  ", module_name, getattr(module, "__version__", "version not exposed"))
        except Exception as error:
            print("FAIL", module_name, error)
    """),
    code("""
    from pathlib import Path

    trace_path = Path("..") / "06_数据" / "rl_maze_trace.csv"
    print("Relative data path:", trace_path)
    print("Exists:", trace_path.exists())
    """),
    markdown("""
    If a package is marked FAIL, copy the complete error into the teacher troubleshooting table. Do not guess a fix by installing random packages into the base environment.
    """),
]


HELLO_CELLS = [
    markdown("""
    # Hello, AI project!

    This is a tiny first run. It uses only Python built-ins so students can see a successful notebook before learning statistics.
    """),
    code("""
    student_name = "海洋观察员"
    print(f"你好，{student_name}！")
    """),
    code("""
    project_steps = ["observe", "record", "analyze", "check", "act"]
    for number, step in enumerate(project_steps, start=1):
        print(number, step)
    """),
    markdown("""
    The project goal is not to make a computer replace people. It is to use data and tools to help a team see patterns, test ideas, and explain decisions.
    """),
]


write_lesson3 = lambda name, cells: (HERE.parent.parent / "03_机器学习与工具配置" / "05_Notebook" / name).write_text(
    json.dumps(notebook(cells), ensure_ascii=False, indent=2), encoding="utf-8"
)
(HERE.parent.parent / "03_机器学习与工具配置" / "05_Notebook").mkdir(parents=True, exist_ok=True)
write_lesson3("environment_check.ipynb", ENV_CELLS)
write_lesson3("hello_ai.ipynb", HELLO_CELLS)
print("environment_check.ipynb")
print("hello_ai.ipynb")
