# Stage 2 内容材料准备

已完成的预处理脚本：`tools/prepare_stage2_materials.py`

## 输入材料
- `docs/japanese_3500_vocab_bundle/japanese_vocab_3500_pure_words.xlsx`
- `docs/japanese_3500_vocab_bundle/japanese_readings_companion.docx`

## 运行方式
```bash
python3 tools/prepare_stage2_materials.py
```

## 输出文件
- `data/content_prep/vocab_3500.json`
  - 3500 词结构化词库（字段：`index`, `jp`, `pos`, `topic`, `zh`）
- `data/content_prep/readings_companion.txt`
  - 阅读材料纯文本
- `data/content_prep/readings_lessons.json`
  - 按篇切分后的阅读材料（字段：`id`, `title`, `body`）
- `data/content_prep/material_summary.json`
  - 词性/主题统计与输出索引

## 下一步建议
1. 先基于 `readings_lessons.json` 生成 `day2-day7` 的短文草稿。
2. 从 `vocab_3500.json` 按主题抽取每篇重点词，补到 `highlightedWords` 与 `blanks`。
3. 对齐现有 `Article` 类型，产出 `src/data/day2Article.ts` 到 `day7Article.ts`。
