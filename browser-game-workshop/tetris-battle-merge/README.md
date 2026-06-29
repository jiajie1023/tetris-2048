# Tetris Battle Merge

俄羅斯方塊節奏 × 2048 數字合併 — 單人模式小遊戲。

## 玩法

- 數字方塊（2 或 4）從頂部落下，玩家左右移動、加速或瞬間落地。
- 方塊鎖定後，**上下左右相鄰的相同數字**會合併成 2 倍（2+2→4，4+4→8…）。
- 連鎖合併有加分倍率；整行填滿會消行並額外得分。
- 新方塊無法生成時遊戲結束。

## 操作

| 輸入 | 動作 |
|------|------|
| `←` `→` | 左右移動 |
| `↓` | 加速下落 |
| `↑` | 瞬間落地 |
| 滑動 | 對應上述方向 |

## 執行方式

本專案使用 ES Modules，需透過本地伺服器開啟（直接雙擊 HTML 可能因 CORS 無法載入 JS）。

```bash
cd tetris-battle-merge
npx serve .
# 或
python3 -m http.server 8080
```

瀏覽器開啟 `http://localhost:3000`（serve 預設）或 `http://localhost:8080`。

## 檔案結構

```
tetris-battle-merge/
├── index.html       # 單頁入口
├── css/
│   └── style.css    # 布局與主題
├── js/
│   ├── config.js    # 常數與配色
│   ├── game.js      # 棋盤、合併、消行邏輯
│   ├── render.js    # Canvas 繪製
│   ├── input.js     # 鍵盤與觸控
│   ├── storage.js   # 最高分 localStorage
│   └── main.js      # 遊戲迴圈與 UI
├── assets/          # （預留）音效等資源
└── README.md
```

## 資料格式

最高分存於 `localStorage`，key 為 `tetrisBattleMerge_best`：

```json
{
  "solo": 12400,
  "updatedAt": "2026-06-29T12:00:00.000Z"
}
```

棋盤為 `board[row][col]` 二維陣列，`0` 表示空格，正整數為 2 的冪次。

## 後續擴充

- Battle 雙人對戰與垃圾行攻擊
- Tetromino 形狀方塊
- 合併與消行動畫、音效
