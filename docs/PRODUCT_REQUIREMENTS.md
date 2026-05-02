# 日语记忆 App 项目文档包

> **RN 版修订说明（V1.1）**
> 本项目后续开发路线由原先的“React + TypeScript + Vite + PWA”调整为“**React Native + TypeScript + Expo**”。原因是用户明确希望主要在手机上使用，因此优先采用移动端原生交互更自然、部署与调试更直接的方案。
>
> 本次修订重点如下：
>
> 1. **技术栈调整**：由 Web/PWA 改为 React Native + Expo。
> 2. **页面结构调整**：页面组件从浏览器页面改为移动端 Screen。
> 3. **路由调整**：推荐使用 Expo Router。
> 4. **存储调整**：本地存储由 localStorage 改为 AsyncStorage。
> 5. **部署方式调整**：由静态部署/PWA 改为 Expo Go 调试、Android APK/AAB 构建。
> 6. **样式方案调整**：优先使用 React Native StyleSheet，保持纯白极简风格。
>
> 说明：本文档主体业务逻辑、学习流程、数据模型、题目机制仍然成立，主要修改的是**技术实现方式**和**项目结构**。

## 1. 文档说明

本文档包用于指导“日语强化记忆学习 App”的设计、开发、测试与后续迭代。为方便在 VS Code 中直接开工，本文档统一采用**前端优先、移动端优先、可渐进升级为 Android 安装包**的方案。

### 1.1 项目暂定名称

* 中文名：日语强化记忆
* 英文名：JPMemo

### 1.2 版本信息

* 文档版本：V1.0
* 目标版本：MVP（最小可用版本）
* 技术路线：React Native + TypeScript + Expo

### 1.3 设计原则

* 极简
* 白底黑字
* 学习路径单一清晰
* 优先强化记忆效果，而不是功能堆砌
* 支持逐步扩展到正式产品

---

# 2. 需求文档

## 2.0 RN 版目标说明

本项目的首要使用场景改为：**用户在手机上直接学习**。因此产品设计应优先考虑以下移动端特性：

* 单手操作
* 大按钮与大点击区域
* 更适合竖屏阅读
* 页面切换简单直接
* 本地保存学习记录，弱网下仍可使用
* 后续可打包为 Android 安装包

因此在实现上，MVP 推荐使用 **React Native + Expo**。Expo 可以让你在 VS Code 中开发后，直接用手机扫码预览，开发体验明显优于先做 Web 再转移动端。

## 2.1 项目背景

用户希望以“高频词 + 高频句 + 高频短文”的方式，在较短时间内构建日语基础能力。传统背单词应用存在以下问题：

1. 单词孤立记忆，难迁移到句子和表达中。
2. 学习多为被动识别，主动回忆不足。
3. 复习机制弱，学完容易忘。
4. 页面复杂，干扰大。

因此，本项目定位为：

**一个极简、强回忆、按短文推进的日语记忆学习 App。**

它不以“背词书”为核心，而以“句子和短文记忆”为主线，通过反复的理解、填词、默写、错题复习，帮助用户真正记住并使用高频日语。

## 2.2 项目目标

### 2.2.1 业务目标

* 让用户每天完成 1 篇短文学习。
* 每篇短文由 5 到 8 句构成。
* 每句都必须经过“理解 → 填词 → 默写 → 通过”流程。
* 通过 30 天内容构建高频日语基础。

### 2.2.2 产品目标

* 页面极简，打开即学。
* 低操作成本。
* 支持错题复习和间隔复习。
* 后续可扩展词书、听写、发音、云同步等功能。

### 2.2.3 技术目标

* 先做 React Native 本地版，可直接在手机运行。
* 支持 Expo Go 快速预览。
* 支持后续构建 Android 安装包。
* 数据结构清晰，后续可接后端。
* 代码结构便于在 VS Code 中维护。

## 2.3 用户画像

### 2.3.1 核心用户

* 零基础或初级日语学习者
* 希望短期内提升高频日语能力的人
* 不喜欢复杂界面、偏爱高效率学习的人

### 2.3.2 用户特点

* 时间碎片化
* 喜欢明确的学习路径
* 愿意通过反复测试强化记忆
* 对“今日完成感”敏感

## 2.4 使用场景

1. 早晨通勤时学习当天短文。
2. 午休时完成填词和默写。
3. 晚上复习当天错题与上一篇短文。
4. 周末查看本周学习进度。

## 2.5 产品范围

### 2.5.1 MVP 范围

MVP 必须包含：

* 今日短文展示
* 逐句学习流程
* 句子中文释义显示/隐藏
* 关键词填空
* 整句默写
* 过关后进入下一句
* 整篇完成页
* 错题本
* 本地学习记录
* 本地复习提醒逻辑
* 安卓手机端可运行

### 2.5.2 暂不进入 MVP 的内容

* 登录注册
* 云同步
* 语音识别
* 自动发音评测
* 社交排名
* AI 动态造句
* 多人协作后台

## 2.6 核心学习流程

### 2.6.1 日学习主流程

1. 用户打开 App。
2. 进入“今日学习”页面。
3. **先查看今日整篇短文**。
4. 整篇短文中的重点词应进行**高亮显示**（如加粗、深色、下划线或红色强调）。
5. 用户可先通读整篇，建立整体语境。
6. 后续版本可在整篇页面加入“点击朗读”功能。
7. 用户点击“开始逐句学习”，进入第 1 句。
8. 学习第 1 句：

   * 看原句
   * 看/隐藏中文
   * 阅读关键词
9. 进入填词测试。
10. 填词通过后进入默写。
11. 默写通过后进入下一句。
12. 全部句子通过后，进入整篇完成页。
13. 将错误内容加入错题本。
14. 生成复习任务。

### 2.6.2 复习流程

1. 用户进入复习页。
2. 系统根据规则推送待复习句子或短文。
3. 用户重新进行填词或默写。
4. 根据结果调整复习权重和下次出现时间。

## 2.7 功能需求

### 2.7.1 学习内容管理

* 系统应能加载短文数据。
* 每篇短文应包含标题、主题、难度、句子集合。
* 每个句子应包含：

  * 日文原句
  * 中文释义
  * 重点词
  * 挖空项
  * 标准答案
  * 词汇关联信息

### 2.7.2 学习展示

* 支持先展示整篇短文。
* 支持对重点词进行高亮标记。
* 支持整篇预览后进入逐句学习。
* 支持逐句展示。
* 支持中文显示/隐藏。
* 支持大字阅读模式。
* 支持当前句关键词展示。
* 后续支持“点击朗读整篇/句子”。

### 2.7.3 填词测试

* 系统应对句中若干重点词进行挖空。
* 用户输入答案后，系统进行校验。
* 答错时给出轻提示，不直接泄露完整答案。
* 填词通过后方可进入默写。

### 2.7.4 默写测试

* 用户需输入完整句子。
* 系统根据预设规则进行匹配。
* MVP 阶段允许进行基础标准化：

  * 去除全半角空格差异
  * 忽略句号逗号差异
  * 忽略部分标点差异

### 2.7.5 错题机制

* 填词答错和默写答错都应记入错题本。
* 错题应记录：

  * 句子 ID
  * 错误类型
  * 时间
  * 错误次数
  * 最近一次错误时间

### 2.7.6 复习机制

* 当天答错的句子，需在当天再次出现。
* 已通过内容应在第 2 天、第 4 天、第 7 天再次复习。
* 复习形式优先为填词 + 默写。

### 2.7.7 进度管理

* 展示当前短文句子进度。
* 展示今日完成状态。
* 展示连续学习天数。
* 展示总完成短文数。

### 2.7.8 数据持久化

* 本地保存学习记录。
* 本地保存错题本。
* 本地保存复习计划。

## 2.8 非功能需求

### 2.8.1 性能要求

* 首屏加载时间不超过 2 秒。
* 页面切换流畅。
* 本地模式下无明显卡顿。

### 2.8.2 可用性要求

* 新用户首次打开应能在 30 秒内开始学习。
* 主要路径不超过 3 次点击进入学习。
* 所有核心按钮必须大而清晰。

### 2.8.3 视觉要求

* 白色背景为主。
* 黑灰文字。
* 不使用复杂装饰。
* 强调信息层级和留白。

### 2.8.4 可维护性要求

* 组件化开发。
* 数据、视图、业务逻辑分层。
* 代码中保留注释和类型定义。

## 2.9 验收标准

MVP 上线前至少满足以下条件：

* 可加载至少 30 篇短文数据。
* 可完成完整逐句学习流程。
* 填词和默写可校验。
* 错题本可记录与展示。
* 本地复习逻辑可运行。
* 手机端界面可正常使用。

---

# 3. 程序设计书

## 3.0 RN 版技术决策

为确保项目从一开始就是“手机可用”，本项目不再优先采用浏览器架构，而是采用：

* **React Native**：负责跨平台移动端界面
* **TypeScript**：保证类型安全与可维护性
* **Expo**：负责开发、调试、打包和设备预览

这是当前阶段最适合个人快速开发、快速在手机实机测试的方案。

## 3.1 总体技术方案

### 3.1.1 技术选型

* 移动端框架：React Native
* 开发语言：TypeScript
* 工程工具：Expo
* 路由：Expo Router
* 样式方案：StyleSheet（MVP）
* 本地状态管理：Zustand 或 React Context
* 本地存储：AsyncStorage
* 测试：Jest + React Native Testing Library

### 3.1.2 为什么这样选

* React Native 适合跨平台移动端界面开发。
* Expo 搭建快，适合个人开发与真机调试。
* TypeScript 能提高后续扩展时的稳定性。
* AsyncStorage 足以满足 MVP 阶段的本地学习记录。
* StyleSheet 最直接，最适合你要的纯白极简界面。

## 3.2 系统架构

系统采用前端单体应用架构，分层如下：

1. 表现层（UI Layer）
2. 业务层（Application Layer）
3. 领域层（Domain Layer）
4. 数据层（Data Layer）

### 3.2.1 表现层

负责页面、组件、交互反馈。

### 3.2.2 业务层

负责学习流程推进、测试判定、复习安排、进度更新。

### 3.2.3 领域层

定义核心实体：

* 词汇
* 句子
* 短文
* 学习记录
* 复习任务
* 错题记录

### 3.2.4 数据层

负责：

* 短文数据读取
* 本地存储读写
* 数据格式转换

## 3.3 功能模块设计

### 3.3.1 内容模块（content）

职责：

* 加载短文与句子数据
* 根据日期获取当天短文
* 提供整篇高亮词信息
* 提供句子、重点词、挖空项

输入：日期、文章 ID
输出：文章对象、句子对象、高亮文本数据

### 3.3.2 学习模块（study）

职责：

* 管理当前学习阶段
* 控制句子切换
* 控制“预览/填词/默写”状态流转

状态流转：

* articlePreview → sentencePreview → blanks → typing → passed → next

说明：

* `articlePreview`：先展示整篇文章和重点词高亮
* `sentencePreview`：逐句学习前的理解阶段

### 3.3.3 校验模块（assessment）

职责：

* 填词答案判定
* 默写答案判定
* 标准化文本比较
* 记录错误信息

核心函数：

* normalizeText(text)
* checkBlanks(userInput, answers)
* checkSentence(userInput, target)

### 3.3.4 错题模块（mistakes）

职责：

* 写入错题记录
* 统计句子错误次数
* 提供错题复习列表

### 3.3.5 复习模块（review）

职责：

* 根据通过情况生成复习任务
* 根据日期筛选待复习内容
* 动态调整下次复习时间

建议使用简化版间隔复习策略：

* 首次通过：+1 天
* 第二次通过：+3 天
* 第三次通过：+7 天
* 错误后降级回 +1 天

### 3.3.6 进度模块（progress）

职责：

* 记录已完成句子数
* 记录已完成短文数
* 记录连续学习天数

## 3.4 页面设计

说明：在 RN 版中，原“页面”概念对应为 **Screen**。每个 Screen 面向手机竖屏场景设计，顶部区域尽量简洁，交互按钮尽量集中在拇指容易点击的位置。

### 3.4.1 首页 / 今日学习页

内容：

* 今日短文标题
* 当前进度
* 开始学习按钮
* 昨日复习提醒

### 3.4.2 整篇预览页（Article Preview Screen）

内容：

* 今日短文标题
* 整篇短文全文
* 重点词高亮显示
* 后续预留朗读按钮
* “开始逐句学习”按钮

### 3.4.3 学习页（Sentence Study Screen）

内容：

* 当前句子
* 中文显示/隐藏
* 关键词标签
* 阶段切换状态
* 填词区
* 默写区
* 下一句按钮

### 3.4.4 整篇完成页

内容：

* 今日短文全文
* 完成提示
* 错题统计
* 明日建议

### 3.4.5 错题页

内容：

* 错题列表
* 错误类型
* 最近错误时间
* 重新练习入口

### 3.4.6 复习页

内容：

* 今日待复习句子/短文
* 复习优先级
* 开始复习按钮

### 3.4.7 设置页

内容：

* 是否显示中文默认开关
* 是否自动进入下一句
* 是否开启复习提醒
* 数据导入/导出

## 3.5 数据模型设计

### 3.5.1 词汇对象 Vocabulary

```ts
interface Vocabulary {
  id: string;
  word: string;
  kana?: string;
  meaning: string;
  level?: string;
  tags?: string[];
}
```

### 3.5.2 挖空对象 BlankItem

```ts
interface BlankItem {
  id: string;
  answer: string;
  hint: string;
  position?: number;
}
```

### 3.5.3 句子对象 Sentence

```ts
interface Sentence {
  id: string;
  jp: string;
  cn: string;
  focusWords: string[];
  blanks: BlankItem[];
  vocabIds?: string[];
}
```

### 3.5.4 文章对象 Article

````ts
interface Article {
  id: string;
  title: string;
  topic: string;
  difficulty: number;
  articleText: string;
  highlightedWords?: string[];
  sentences: Sentence[];
}
```ts
interface Article {
  id: string;
  title: string;
  topic: string;
  difficulty: number;
  articleText: string;
  sentences: Sentence[];
}
````

### 3.5.5 学习状态对象 StudyState

````ts
interface StudyState {
  articleId: string;
  phase: 'articlePreview' | 'sentencePreview' | 'blanks' | 'typing' | 'passed';
  sentenceIndex: number;
  blankInputs: Record<string, string>;
  typedSentence: string;
}
```ts
interface StudyState {
  articleId: string;
  sentenceIndex: number;
  stage: 'preview' | 'blanks' | 'typing' | 'passed';
  blankInputs: Record<string, string>;
  typedSentence: string;
}
````

### 3.5.6 错题对象 MistakeRecord

```ts
interface MistakeRecord {
  id: string;
  sentenceId: string;
  articleId: string;
  type: 'blank' | 'typing';
  wrongCount: number;
  lastWrongAt: string;
}
```

### 3.5.7 复习任务对象 ReviewTask

```ts
interface ReviewTask {
  id: string;
  sentenceId: string;
  articleId: string;
  dueDate: string;
  interval: number;
  status: 'pending' | 'done';
}
```

## 3.6 本地存储设计

建议本地存储键名：

* `jpMemo.content.version`
* `jpMemo.study.current`
* `jpMemo.progress.summary`
* `jpMemo.mistakes`
* `jpMemo.review.tasks`
* `jpMemo.settings`

RN 版实现方式：

* 使用 `@react-native-async-storage/async-storage`
* 封装统一 storage service
* 后续如数据量变大，可升级到 SQLite 或 MMKV

## 3.7 核心算法设计

### 3.7.1 文本标准化算法

目的：降低非关键格式差异对判题的影响。

规则：

* 去除空格和全角空格
* 去除常见句读标点差异
* 可选：统一全角/半角英数

伪代码：

```ts
function normalizeText(text: string): string {
  return text
    .replace(/[\s　]/g, '')
    .replace(/[、。,.!?！？]/g, '')
    .trim();
}
```

### 3.7.2 填词判题算法

```ts
function checkBlanks(inputs: string[], answers: string[]): boolean {
  if (inputs.length !== answers.length) return false;
  return answers.every((answer, index) => normalizeText(inputs[index]) === normalizeText(answer));
}
```

### 3.7.3 默写判题算法

```ts
function checkSentence(input: string, target: string): boolean {
  return normalizeText(input) === normalizeText(target);
}
```

### 3.7.4 复习调度算法

MVP 使用简化间隔复习策略：

* 第 1 次通过：1 天后复习
* 第 2 次通过：3 天后复习
* 第 3 次通过：7 天后复习
* 错误：降为 1 天后复习

## 3.8 异常处理设计

* 内容数据不存在时，应提示“今日内容未加载”。
* 本地存储异常时，应提示“学习记录保存失败”。
* 句子数据格式错误时，应跳过并记录日志。

## 3.9 安全性设计

MVP 为本地单机版，无登录与敏感数据。
主要要求：

* 不在前端暴露不必要调试信息
* 导入数据时进行基本 JSON 校验

## 3.10 测试设计

### 3.10.1 单元测试

测试对象：

* normalizeText
* checkBlanks
* checkSentence
* review scheduler

### 3.10.2 组件测试

测试对象：

* 学习页状态流转
* 按钮启用与禁用
* 错题记录展示

### 3.10.3 手工测试

测试场景：

* 完成一整篇短文
* 中途关闭浏览器后恢复
* 错误后加入错题本
* 第二天进入复习任务

---

# 4. 结构设计书

## 4.0 RN 版结构原则

项目结构应以“移动端页面 + 业务逻辑 + 本地数据”三层为核心。

* 页面层：负责手机端展示与交互
* 逻辑层：负责学习流、判题、复习调度
* 数据层：负责词表、短文、本地存储

同时，项目应从一开始就考虑后续扩展到 Android 安装包。

## 4.1 项目目录结构

建议目录如下：

```txt
jp-memo-rn/
├─ app/
│  ├─ _layout.tsx
│  ├─ index.tsx
│  ├─ study.tsx
│  ├─ review.tsx
│  ├─ mistakes.tsx
│  └─ settings.tsx
├─ src/
│  ├─ components/
│  │  ├─ common/
│  │  │  ├─ PageContainer.tsx
│  │  │  ├─ SectionTitle.tsx
│  │  │  ├─ ProgressBar.tsx
│  │  │  └─ EmptyState.tsx
│  │  ├─ study/
│  │  │  ├─ SentenceCard.tsx
│  │  │  ├─ FocusWordList.tsx
│  │  │  ├─ BlankQuiz.tsx
│  │  │  ├─ TypingQuiz.tsx
│  │  │  └─ StageSwitcher.tsx
│  │  ├─ review/
│  │  └─ mistake/
│  ├─ data/
│  │  ├─ vocab.json
│  │  ├─ articles.json
│  │  └─ mapping.json
│  ├─ domain/
│  │  ├─ models/
│  │  └─ services/
│  ├─ hooks/
│  │  ├─ useTodayArticle.ts
│  │  ├─ useStudyFlow.ts
│  │  └─ useStorage.ts
│  ├─ store/
│  │  ├─ studyStore.ts
│  │  ├─ reviewStore.ts
│  │  ├─ progressStore.ts
│  │  └─ settingsStore.ts
│  ├─ utils/
│  │  ├─ text.ts
│  │  ├─ date.ts
│  │  └─ storage.ts
│  ├─ styles/
│  │  └─ theme.ts
│  └─ types/
│     └─ index.ts
├─ assets/
│  ├─ icon.png
│  ├─ splash.png
│  └─ adaptive-icon.png
├─ app.json
├─ package.json
├─ tsconfig.json
└─ README.md
```

## 4.2 分层结构说明

### 4.2.1 数据文件层

* 存放词表、短文、映射关系
* MVP 阶段采用 JSON 静态文件

### 4.2.2 领域模型层

* 只关心业务对象与规则
* 不关心页面展示

### 4.2.3 业务服务层

* 负责推进学习状态
* 负责判题
* 负责调度复习

### 4.2.4 页面与组件层

* 负责展示和交互
* 通过 hooks/store 获取状态

## 4.3 模块依赖关系

```txt
pages -> components -> hooks/store -> domain/services -> domain/models
pages -> hooks/store -> data
utils 被各层复用
```

原则：

* 页面不能直接写复杂业务逻辑
* 判题逻辑放入 service
* 数据读写通过 store 或 utils 统一处理

## 4.4 关键页面结构设计

### 4.4.1 ArticlePreviewScreen 结构

* 顶部：标题、主题、开始学习按钮
* 中部：整篇文章
* 文中：重点词高亮
* 预留：整篇朗读按钮

### 4.4.2 StudyPage 结构

* 顶部：标题、进度条
* 中部：句子卡片
* 中下：关键词区
* 下部：填词区或默写区
* 底部：操作按钮

### 4.4.3 SentenceCard 结构

* 日文原句
* 中文释义（可折叠）
* 阅读提示

### 4.4.4 BlankQuiz 结构

* 挖空句展示
* 输入项列表
* 提交按钮
* 结果提示区

### 4.4.5 TypingQuiz 结构

* 文本输入框
* 提交按钮
* 判题结果
* 重试提示

## 4.5 状态设计

### 4.5.1 全局状态

* 当前学习数据
* 错题本
* 复习任务
* 设置项
* 总体进度

### 4.5.2 页面局部状态

* 当前输入框内容
* 中文是否显示
* 大字模式开关
* 临时提示信息

## 4.6 接口设计（预留后端）

虽然 MVP 可完全本地运行，但建议提前保留接口形态。

### 4.6.1 获取今日内容

```http
GET /api/articles/today
```

返回：今日短文对象

### 4.6.2 提交学习结果

```http
POST /api/study/result
```

请求体：

```json
{
  "articleId": "a001",
  "sentenceId": "s001",
  "type": "typing",
  "passed": true,
  "timestamp": "2026-04-16T10:00:00Z"
}
```

### 4.6.3 获取复习任务

```http
GET /api/review/tasks
```

## 4.7 数据内容结构建议

### 4.7.1 词表来源结构

你的 3500 词 Excel 最终建议转为：

* `vocab.json`
* 每项包含：编号、单词、假名、中文义项、难度、标签

### 4.7.2 短文内容结构

文章建议单独维护 `articles.json`：

* 每篇文章对应 5 到 8 句
* 每句关联部分高频词
* 每句提前配置挖空答案

## 4.8 可扩展结构设计

后续版本可增加：

* `audio/`：发音音频资源
* `ai/`：AI 生成题目接口
* `sync/`：云同步模块
* `auth/`：登录认证模块

## 4.9 部署结构设计

### 4.9.1 本地开发

* 使用 Expo 启动开发服务
* 使用手机 Expo Go 扫码预览
* 使用 Android 模拟器进行调试

### 4.9.2 测试发布

* 使用 Expo Application Services（EAS）进行构建
* 可生成 Android 测试包

### 4.9.3 安卓发布

后续可使用：

* Expo EAS Build

构建流程：

1. 完成 RN 前端开发
2. 配置 app.json 与图标、启动图
3. 运行 EAS Build
4. 生成 Android APK 或 AAB

---

# 5. 迭代计划建议

## 5.1 第一阶段：MVP

目标：先跑通完整学习链路

交付内容：

* 首页 Screen
* 整篇预览 Screen
* 学习 Screen
* 错题 Screen
* 完成页或完成状态页
* AsyncStorage 本地存储
* 30 篇样例短文
* 重点词高亮显示
* 安卓真机可运行

## 5.2 第二阶段：强化复习

目标：让记忆机制更强

交付内容：

* 间隔复习
* 复习页
* 进度统计
* 文章复现模式

## 5.3 第三阶段：正式产品化

目标：便于长期使用

交付内容：

* 词典页
* 搜索
* 数据导入导出
* PWA 安装
* 安卓封装

---

# 6. 开发任务拆分建议

## 6.1 初始化

* 创建 Expo + TypeScript 项目
* 接入 Expo Router
* 配置 Zustand 或 Context
* 配置基础主题样式

## 6.2 数据层

* 导入 vocab.json
* 导入 articles.json
* 编写数据读取工具

## 6.3 核心学习流程

* 完成 ArticlePreviewScreen
* 完成 StudyScreen
* 完成 articlePreview / sentencePreview / blanks / typing 四阶段
* 完成高亮词渲染
* 完成判题逻辑

## 6.4 持久化与错题

* 接入 localStorage
* 记录错题本
* 记录完成状态

## 6.5 复习功能

* 生成 review tasks
* 完成 ReviewPage

## 6.6 打包与部署

* 配置 PWA
* 构建测试
* 预留安卓封装能力

---

# 7. 给开发者的落地建议

1. 第一版不要追求“智能判题过强”，先用严格匹配。
2. 第一版不要急着做后台。
3. 先用 10 篇短文打通流程，再批量导入 30 天内容。
4. 词表和短文要分开维护，不要把所有逻辑塞进组件。
5. 样式必须克制，重点永远是学习路径。

---

# 8. 结论

本项目最适合按“**极简移动端学习工具**”而不是“复杂教育平台”来做。

它的核心竞争力不在花哨，而在：

* 高频内容组织
* 主动回忆路径
* 错题回炉机制
* 每天一篇的完成感

在当前阶段，最优落地方案是：

**React Native + TypeScript + Expo + AsyncStorage + 本地数据驱动**

这条路线最适合你立刻在 VS Code 中开始项目，并且后续可以直接构建 Android 安装包。
