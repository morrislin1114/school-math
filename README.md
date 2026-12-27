# 國中數學・每日十題

同一個站有基本功、單元會考、重點整理、歷屆試題，以及刷題遊戲。頁首五個分類可以切換，下方用下拉選單選科目、單元或年份。

- **基本功**是首頁。每天十題、當天一個單元：基礎 2 題、中等 6 題、進階 2 題。沒有應用題。
- **單元會考**在 `?track=cap`。預設是數學：106–115 年國中教育會考數學科歷屆選擇題，共 255 題。自然科在 `?track=cap&subject=nature`，收 106–115 年自然科歷屆選擇題，共 520 題。社會科在 `?track=cap&subject=social`，收 106–115 年社會科歷屆選擇題，共 585 題。英文科在 `?track=cap&subject=english`，收 106–115 年英文科閱讀選擇題，共 420 題。收錄閱讀測驗（不含聽力音檔，聽力題本可於「歷屆試題」檢視）。國文科在 `?track=cap&subject=chinese`，收 106–115 年國文科選擇題，共 450 題。每天最多十題、當天一個主題；同一主題不到十題就全部列出。可以改年份，或按換一組。每題最後標真實出處，例如 `(107年，第十題)`、`(106年，第五十四題)`。數學題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考數學科歷屆試題，僅供個人學習練習使用。自然題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考自然科歷屆試題，僅供個人學習練習使用。社會題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考社會科歷屆試題，僅供個人學習練習使用。英文題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考英語科閱讀試題，僅供個人學習練習使用。國文題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考國文科試題，僅供個人學習練習使用。
- **重點整理**在 `?track=papers&view=focus`。數學、國文、英文、社會、自然可以看到 106–115 年哪些單元每年都有。選某一單元，或在十年考試重點表格裡點單元名稱，會把十年裡同一單元的題號排在一起，點題號打開該年官方 PDF。`?track=focus` 也會打開這一頁。寫作沒有主題重點，若網址帶了 `subject=writing` 會改看數學。
- **歷屆試題**在 `?track=papers`：數學、國文、英文、社會、自然、寫作。106–115 年試題和參考答案，直接打開[心測中心](https://cap.rcpet.edu.tw/examination.html)公布的 PDF。本站不另存副本。數學、國文、英文閱讀、社會和自然每一題標了用到的主要單元。試題截圖不另存。英文有閱讀和聽力兩份；聽力不計入單元和考試重點。109 年官方頁沒有另附聽力題本。
- **刷題遊戲**在 `?track=game`。這裡集中今日 5 題快刷、72 小時錯題復仇戰、五科本機練習統計與戰績圖卡。快刷與復仇戰先選答案，再按一次「核對答案」整組批改，詳解集中在題組下方的「解答與詳解」。原本四個刷題頁籤不再顯示這些遊戲區塊；在單元會考作答並核對時，答錯仍會記入本機錯題本。

同一天、同一種練習打開是同一組題；按「換一組」才會換題。兩種練習的作答紀錄分開記。

## 開啟

```bash
npm start
```

瀏覽器打開 http://127.0.0.1:8731/ 。會考是 http://127.0.0.1:8731/?track=cap 。自然會考是 http://127.0.0.1:8731/?track=cap&subject=nature 。社會會考是 http://127.0.0.1:8731/?track=cap&subject=social 。英文會考是 http://127.0.0.1:8731/?track=cap&subject=english 。國文會考是 http://127.0.0.1:8731/?track=cap&subject=chinese 。數學歷屆試題是 http://127.0.0.1:8731/?track=papers 。國文是 `?track=papers&subject=chinese`，英文是 `subject=english`，社會是 `subject=social`，自然是 `subject=nature`，寫作是 `subject=writing`。

已發布的站：

- 基本功：https://morrislin1114.github.io/school-math/
- 會考：https://morrislin1114.github.io/school-math/?track=cap
- 數學歷屆試題：https://morrislin1114.github.io/school-math/?track=papers
- 數學考試重點：https://morrislin1114.github.io/school-math/?track=papers&view=focus
- 刷題遊戲：https://morrislin1114.github.io/school-math/?track=game
- 自然考試重點：https://morrislin1114.github.io/school-math/?track=papers&subject=nature&view=focus
- 國文考試重點：https://morrislin1114.github.io/school-math/?track=papers&subject=chinese&view=focus
- 國文歷屆試題：https://morrislin1114.github.io/school-math/?track=papers&subject=chinese
- 社會考試重點：https://morrislin1114.github.io/school-math/?track=papers&subject=social&view=focus
- 社會歷屆試題：https://morrislin1114.github.io/school-math/?track=papers&subject=social
- 英文考試重點：https://morrislin1114.github.io/school-math/?track=papers&subject=english&view=focus
- 英文歷屆試題：https://morrislin1114.github.io/school-math/?track=papers&subject=english

數學式用 [KaTeX](https://katex.org/) 從網路載入，第一次打開需要連線。作答紀錄和連續天數存在這台電腦的瀏覽器裡。

## 著作權與權利範圍

本站程式碼與原創詳解，和歷屆試題及第三方引文／附圖，是不同的權利範圍。

題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考歷屆試題，僅供個人學習練習使用。

試題中引用之第三方文章、詩詞、圖表、漫畫、插畫及攝影照片，其著作權均仍歸原著作財產權人所有；本站僅依完整歷屆試題脈絡供非營利個人學習練習參考。

歷屆試題及第三方引文／附圖並未因本站公開而開放任意轉載。日後若為本站程式碼加上開源 LICENSE，該授權也不涵蓋試題摘錄或附圖。

若著作權人主張權利，請至 GitHub Issue 通知：[https://github.com/morrislin1114/school-math/issues/new](https://github.com/morrislin1114/school-math/issues/new)。接獲權利人通知後將立即移除相關引文或附圖。

下載的題目卷與解答卷都會在卷末附上試題來源、第三方著作權說明，以及上述通知網址。

## 外部連線與本機資料

- `js/visits.js` 會向 `countapi.mileshilliard.com` 查詢或寫入參觀次數。
- 頁面從 `cdn.jsdelivr.net` 載入 KaTeX 與相關字型／樣式。
- 使用者的練習草稿與進度只存在瀏覽器的 `localStorage`。本站沒有使用者帳號，也不蒐集個人資料。

## 怎麼練

- 頁首選「基本功」、「單元會考」、「重點整理」、「歷屆試題」或「刷題遊戲」。下拉選單裡標「今日」或「當日」的是這一種練習當天排定的單元，連續天數只算這個。歷屆試題和重點整理只供閱讀，不計入連續天數。刷題遊戲的今日快刷打卡與連勝另外記在本機。
- 其他單元可以複習，不計入連續天數。單元會考的單元選單依領域分組。
- 每題按「核對」，或在答案欄按 Enter（會核對並跳到下一題）。
- 「看詳解」展開步驟。「全部核對」一次看完十題。
- 「下載題目及答案」存成一份 PDF。第一頁是十題空白卷，後面另起頁才是解答和步驟。
- 「前一天」「後一天」換日期。後一天不會超過今天。

## 答案怎麼打

| 想寫的 | 輸入 |
| --- | --- |
| 分數 | `-3/4` |
| 根號 | `sqrt(3)` 或 `√3` |
| 次方 | `x^2` |
| 聯立的 x、y | `2, -1` |
| 不等式 | `x ≥ -1/2`，區間寫 `1 ≤ x ≤ 5` |
| 科學記號 | `3.2×10^5` 或 `3.2*10^-4`（係數要滿足 1 ≤ \|a\| < 10） |
| 沒有解 | `無解` |
| 度數 | `72` |
| 體積是 \(k\pi\) | 只寫 `k`，例如 `18` |
| 機率 | 最簡分數，例如 `3/5` |

分數要約到最簡。因式分解要拆完，公因數要提完。一元二次的重根寫一次，開平方要正負兩個解。

`-2^2` 是 `-4`，`(-2)^2` 才是 `4`。

## 單元順序

基本功從 2026-01-01 起，每天換下一個，十五天一輪：整數與分數、比例式、一元一次、一元一次不等式、二元一次聯立、多項式、乘法公式、指數律、科學記號、根式化簡、根式四則、因式分解、分式、一元二次、絕對值。

會考數學從同一天起輪替有題的主題。自然會考從 33 個有題單元輪替。題庫夠的主題抽基本 6 題、進階 4 題；不夠十題就列出該主題全部歷屆選擇題。單元會考頁可以用下拉選單改科目、主題和年份。

題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考數學科歷屆試題，僅供個人學習練習使用。

自然科題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考自然科歷屆試題，僅供個人學習練習使用。

| 領域 | 主題 |
| --- | --- |
| 數與式 | 整數與分數的四則運算、最大公因數與最小公倍數、指數律、科學記號、根式的化簡、根式的四則運算、絕對值 |
| 代數 | 比例式、一元一次方程式、一元一次不等式、二元一次聯立方程式、多項式的運算、乘法公式、因式分解、分式的運算、一元二次方程式、等差數列、線型函數、二次函數 |
| 幾何 | 畢氏定理、三角形與多邊形的角、相似形、圓、柱體與錐體 |
| 統計與機率 | 統計、機率 |

基本題用一個觀念直接算。進階題要先判斷，或把兩個觀念接起來，例如面積比、斜邊上的高、已知條件下的機率。

網址可以指定日期和單元，例如 `?date=2026-11-12&unit=linear`。會考再加上 `track=cap`。`unit` 用單元代號：`intfrac`、`gcf`、`exp`、`sci`、`surd`、`surdop`、`abs`、`proportion`、`linear`、`ineq`、`system`、`poly`、`formula`、`factor`、`rational`、`quad`、`seq`、`linefn`、`quadfn`、`pyth`、`angle`、`similar`、`circle`、`solid`、`stats`、`prob`。基本功只用前面原有的十五個。

## 參觀紀錄

練習頁不顯示人數。另開一頁查看：

https://morrislin1114.github.io/school-math/visits.html

同一台瀏覽器只算一個人。數字放在公開計數服務，知道這個網址的人也能打開。

## 檔案

- `index.html`、`css/app.css`、`js/app.js`：作答頁
- `visits.html`：參觀人數，沒有連到練習頁
- `js/units.js`：基本功與會考兩種每日十題
- `js/cap-units.js`：會考後來補上的主題
- `js/cap-format.js`：會考題末出處的中文題號
- `js/cap-bank.js`：106–115 年數學選擇題題庫與抽題
- `js/cap-items/`：各年數學題幹、選項、答案與詳解
- `assets/cap-figures/`：從官方數學試題裁下的附圖
- `js/cap-nature-bank.js`：106–115 年自然選擇題題庫與抽題，只在自然會考載入
- `js/cap-nature-load.js`：自然題庫動態載入與失敗重試
- `js/cap-nature-items/`：各年自然題幹、選項、答案與詳解
- `assets/cap-nature-figures/`：從官方自然試題裁下的附圖
- `js/cap-social-bank.js`：106–115 年社會選擇題題庫與抽題，只在社會會考載入
- `js/cap-social-load.js`：社會題庫動態載入與失敗重試
- `js/cap-social-items/`：各年社會題幹、選項、答案與詳解
- `assets/cap-social-figures/`：從官方社會試題裁下的附圖
- `scripts/verify-social-bank.mjs`：社會題庫開 PR 前檢查
- `js/papers.js`：106–115 年數學科試題的官方檔案位置
- `js/paper-topics.js`：數學歷屆每一題對應的單元
- `js/nature-topics.js`：自然歷屆每一題對應的單元
- `js/cap-chinese-bank.js`：106–115 年國文選擇題題庫與抽題，只在國文會考載入
- `js/cap-chinese-load.js`：國文題庫動態載入與失敗重試
- `js/cap-chinese-items/`：各年國文題幹、選項、答案與詳解
- `assets/cap-chinese-figures/`：從官方國文試題裁下的附圖
- `scripts/verify-chinese-bank.mjs`：國文題庫開 PR 前檢查
- `js/chinese-topics.js`：國文歷屆每一題對應的單元
- `js/social-topics.js`：社會歷屆每一題對應的單元
- `js/english-topics.js`：英文閱讀歷屆每一題對應的單元
- `js/engine.js`：分數、根式、多項式，以及答案比對
- `test/drill.test.js`：出題和核對

```bash
npm test
npm run verify:social
npm run verify:chinese
```

需要 Node.js。
