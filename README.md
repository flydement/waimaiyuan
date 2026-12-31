# 外卖员 · 像素模拟经营

你接手了临江市老街的一个小配送站。三周，三次房租。派单、招骑手、买装备、开片区，把每一份饭热乎乎送到门口。

- 像素城市：480×272 逻辑分辨率，5 个片区、25 栋楼、20 家店，正午 / 黄昏 / 夜晚 / 雨天四种光。
- 手绘卡片：骑手、顾客、老板、12 位常客都有手绘立绘，表情随选择变化。
- 经营：点订单即可派给推荐骑手，也可先点骑手再点订单；每单提成、车与箱子、站点升级、开片区、招人与留人。自动派单开局就能开关。
- 内容：60+ 张事件卡，12 位常客各 3 段小传，8 种结局。

在线玩：https://flydement.github.io/waimaiyuan/

## 运行

```sh
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # 规则、内容校验、赛季模拟
npm run build
npx vite-node scripts/sim.ts -- 10 careful   # 机器人跑 10 个赛季看平衡（grow / careful / idle）
```

## 结构

- `src/engine/` 纯规则：地图与寻路、订单、骑手、事件、经营、存档。
- `src/engine/content/` 事件卡、常客小传、系统剧情。
- `src/render/pixel.ts` 像素城市；`src/render/Portrait.tsx` 手绘立绘（SVG + 抖动滤镜）。
- `src/ui/` 界面。
