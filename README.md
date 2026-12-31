# 外卖员 · 临江市配送手账

你接手了临江市老街的一个小配送站。这里不催倒计时，也不拿房租压着人。每天从站点出发，挑一单，骑过街巷，走进店里，穿过小区，把热饭送到门口。

- 默认玩法是五段沉浸配送：站点接单 → 街道骑行 → 到店取餐 → 穿过小区 → 家门口送达。
- 画面走精致半写实国漫插画风。立绘和场景放在 `public/assets/`，路径通过 `import.meta.env.BASE_URL` 拼接，方便 GitHub Pages。
- 取餐覆盖烟火小馆、饮品店、烧烤、烘焙轻食、便利店、花店、24 小时药房、宠物生活馆和蛋糕工坊；送达覆盖家门口、写字楼、宿舍楼、洋房玄关、精品酒店、医院走廊、清吧和滨江公园。老板、客户和小区保安都有对应立绘、头像和对话。
- 每天的订单里会混排餐饮单和特别物品单，例如鲜花急送、隐私闪送、求婚急送、夜班暖心、驻唱急件和萌宠救急。
- 午间和傍晚有晴朗、微风、细雨。雨天骑行会换成雨夜街道，并带细雨动效。
- 顶部可以打开「烟火图鉴」，收录已经遇见的老板、顾客和保安大叔。
- 收工后写「今日配送手账」，回顾走过的街、进过的店和遇到的人。
- 旧的像素派单规则仍留在 `src/engine/game.ts`，测试和赛季模拟继续覆盖它们。

在线玩：https://flydement.github.io/waimaiyuan/

## 运行

```sh
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # 沉浸流程、旧规则、内容校验、赛季模拟
npm run build
```

## 结构

- `src/engine/journey.ts` 沉浸配送流程。
- `src/engine/game.ts` 旧的派单经营规则。
- `src/engine/cast.ts` 店铺 / 目的地场景与老板、客户立绘映射。
- `src/engine/errands.ts` 鲜花、药房、蛋糕、宠物、医院、清吧和公园等特别物品故事。
- `src/engine/album.ts` 烟火图鉴的人物名录与解锁记录。
- `src/engine/content/journeyEvents.ts` 街道、店里、小区和门口的中途事件。
- `src/render/PhotoPortrait.tsx` 角色立绘与对话头像。
- `public/assets/portraits/` 与 `public/assets/scenes/` 角色和场景图。
- `src/ui/Journey.tsx` 默认界面。
