export const ITEMS = [
  {
    "year": 110,
    "number": 1,
    "unit": "coord",
    "stem": "圖（一）的坐標平面上有 $A$、$B$、$C$、$D$ 四點。根據圖（一）中各點位置判斷，哪一個點在第二象限？",
    "passage": "",
    "options": {
      "A": "$A$",
      "B": "$B$",
      "C": "$C$",
      "D": "$D$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q01-1.png",
        "alt": "坐標平面：原點 O，A 在第二象限，B 在第三象限，C 在負 y 軸上，D 在第四象限。"
      }
    ],
    "steps": [
      {
        "t": "第二象限是橫坐標小於 $0$、縱坐標大於 $0$ 的區域，也就是 $y$ 軸左側且 $x$ 軸上方。"
      },
      {
        "t": "圖中 $A$ 在 $y$ 軸左側、$x$ 軸上方，位於第二象限。$B$ 在 $y$ 軸左側、$x$ 軸下方，位於第三象限。$C$ 在負 $y$ 軸上，不屬於任一象限。$D$ 在 $y$ 軸右側、$x$ 軸下方，位於第四象限。"
      },
      {
        "t": "因此在第二象限的點是 $A$，答案是 (A)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 2,
    "unit": "intfrac",
    "stem": "算式 $(-8)+(-2)\\times(-3)$ 之值為何？",
    "passage": "",
    "options": {
      "A": "$-14$",
      "B": "$-2$",
      "C": "$18$",
      "D": "$30$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "先算乘法：$(-2)\\times(-3)=6$。"
      },
      {
        "m": "(-8)+(-2)\\times(-3)=(-8)+6=-2"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 3,
    "unit": "system",
    "stem": "若二元一次聯立方程式 $\\begin{cases} x=4y \\\\ 6y-x=10 \\end{cases}$ 的解為 $x=a$，$y=b$，則 $a+b$ 之值為何？",
    "passage": "",
    "options": {
      "A": "$-15$",
      "B": "$-3$",
      "C": "$5$",
      "D": "$25$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "把 $x=4y$ 代入第二式。"
      },
      {
        "m": "6y-4y=10"
      },
      {
        "m": "2y=10，所以 y=5，x=4\\times 5=20"
      },
      {
        "t": "因此 $a=20$、$b=5$，$a+b=25$，答案是 (D)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 4,
    "unit": "area",
    "stem": "如圖（二），矩形 $ABCD$、$\\triangle BDE$ 中，$A$ 點在 $\\overline{BE}$ 上。若矩形 $ABCD$ 的面積為 $20$，$\\triangle BDE$ 的面積為 $24$，則 $\\triangle ADE$ 的面積為何？",
    "passage": "",
    "options": {
      "A": "$10$",
      "B": "$12$",
      "C": "$14$",
      "D": "$16$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q04-1.png",
        "alt": "矩形 ABCD，E 在 A 的上方，A 在直線 BE 上，並連接 BD 與 DE"
      }
    ],
    "steps": [
      {
        "t": "矩形 $ABCD$ 的對角線 $\\overline{BD}$ 把矩形分成兩個等面積的三角形，所以 $\\triangle ABD$ 的面積是 $20\\div 2=10$。"
      },
      {
        "t": "$A$ 在 $\\overline{BE}$ 上，所以 $\\triangle BDE$ 由 $\\triangle ABD$ 與 $\\triangle ADE$ 拼成。"
      },
      {
        "m": "\\triangle ADE 的面積=24-10=14"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 5,
    "unit": "exp",
    "stem": "$5^{6}$ 是 $5^{3}$ 的多少倍？",
    "passage": "",
    "options": {
      "A": "$2$",
      "B": "$3$",
      "C": "$25$",
      "D": "$125$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "所求的倍數是 $5^{6}\\div 5^{3}$。"
      },
      {
        "m": "5^{6}\\div 5^{3}=5^{6-3}=5^{3}=125"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 6,
    "unit": "surdop",
    "stem": "下列等式何者不成立？",
    "passage": "",
    "options": {
      "A": "$4\\sqrt{3}+2\\sqrt{3}=6\\sqrt{3}$",
      "B": "$4\\sqrt{3}-2\\sqrt{3}=2\\sqrt{3}$",
      "C": "$4\\sqrt{3}\\times 2\\sqrt{3}=8\\sqrt{3}$",
      "D": "$4\\sqrt{3}\\div 2\\sqrt{3}=2$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "(A)、(B) 是同類根式的加減，係數相加、相減後根式不變，兩式都成立。(D) 的係數 $4\\div 2=2$，根號部分相除為 $1$，所以也成立。"
      },
      {
        "m": "4\\sqrt{3}\\times 2\\sqrt{3}=8\\times 3=24"
      },
      {
        "t": "$24\\neq 8\\sqrt{3}$，所以 (C) 不成立。答案是 (C)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 7,
    "unit": "linefn",
    "stem": "已知纜車從起點行駛到終點需花費 $8$ 分鐘，圖（三）表示行駛過程中纜車的海拔高度與行駛時間的關係。根據圖（三）判斷，下列敘述何者正確？",
    "passage": "",
    "options": {
      "A": "終點的海拔高度比起點高 $300$ 公尺，行駛時間的前 $4$ 分鐘都在上升",
      "B": "終點的海拔高度比起點高 $300$ 公尺，行駛時間的末 $4$ 分鐘都在上升",
      "C": "終點的海拔高度比起點高 $350$ 公尺，行駛時間的前 $4$ 分鐘都在上升",
      "D": "終點的海拔高度比起點高 $350$ 公尺，行駛時間的末 $4$ 分鐘都在上升"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q07-1.png",
        "alt": "纜車海拔折線圖：縱軸 0 到 350 公尺，橫軸行駛時間 0 到 8 分鐘。起點約 50 公尺，第 2 分鐘約 200 公尺，第 4 分鐘略降，終點 350 公尺。"
      }
    ],
    "steps": [
      {
        "t": "圖中起點（$0$ 分鐘）的海拔高度是 $50$ 公尺，終點（$8$ 分鐘）是 $350$ 公尺，終點比起點高 $350-50=300$ 公尺。因此 (C)、(D) 不正確。"
      },
      {
        "t": "前 $4$ 分鐘：由 $0$ 到 $2$ 分鐘上升，由 $2$ 到 $4$ 分鐘下降，並非都在上升，(A) 不正確。"
      },
      {
        "t": "末 $4$ 分鐘（第 $4$ 分鐘到第 $8$ 分鐘）折線持續上升。因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 8,
    "unit": "formula",
    "stem": "利用乘法公式判斷，下列等式何者成立？",
    "passage": "",
    "options": {
      "A": "$248^{2}+248\\times 52+52^{2}=300^{2}$",
      "B": "$248^{2}-248\\times 48-48^{2}=200^{2}$",
      "C": "$248^{2}+2\\times 248\\times 52+52^{2}=300^{2}$",
      "D": "$248^{2}-2\\times 248\\times 48-48^{2}=200^{2}$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "因為 $248+52=300$、$248-48=200$，用完全平方公式比較。"
      },
      {
        "m": "(248+52)^{2}=248^{2}+2\\times 248\\times 52+52^{2}=300^{2}"
      },
      {
        "t": "這就是 (C)。(A) 少了中間項的係數 $2$；(B)、(D) 的中間項或 $48^{2}$ 的正負與 $(248-48)^{2}=248^{2}-2\\times 248\\times 48+48^{2}$ 不符。因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 9,
    "unit": "stats",
    "stem": "圖（四）為甲城市 $6$ 月到 $9$ 月外國旅客人數的折線圖。根據圖（四）判斷，哪一個月到甲城市的外國旅客中，旅客人數最少的國家是美國？",
    "passage": "",
    "options": {
      "A": "$6$",
      "B": "$7$",
      "C": "$8$",
      "D": "$9$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q09-2.png",
        "alt": "6 到 9 月外國旅客折線圖：▲日本、●美國、■英國。6 月英國最低，7 月日本最低，8 月美國為 2 且最低，9 月英國最低。縱軸標題左側略被裁切"
      }
    ],
    "steps": [
      {
        "t": "圖例中圓點是美國、三角形是日本、正方形是英國。逐月比較三國人數："
      },
      {
        "t": "$6$ 月英國略低於 $1$ 千人，是三國中最少；$7$ 月日本略低於 $2$ 千人，低於美國；$9$ 月英國略低於 $2$ 千人，也低於美國。"
      },
      {
        "t": "$8$ 月美國恰為 $2$ 千人，日本為 $3$ 千人，英國略高於 $2$ 千人，美國最少。因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 10,
    "unit": "circle",
    "stem": "將一半徑為 $6$ 的圓形紙片，沿著兩條半徑剪開形成兩個扇形。若其中一個扇形的弧長為 $5\\pi$，則另一個扇形的圓心角度數是多少？",
    "passage": "",
    "options": {
      "A": "$30$",
      "B": "$60$",
      "C": "$105$",
      "D": "$210$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "全圓的周長是 $2\\pi\\times 6=12\\pi$。設弧長 $5\\pi$ 的扇形圓心角為 $\\theta$ 度。"
      },
      {
        "m": "\\dfrac{\\theta}{360}\\times 12\\pi=5\\pi"
      },
      {
        "m": "\\theta=360\\times\\dfrac{5}{12}=150"
      },
      {
        "t": "兩個扇形拼成全圓，另一個圓心角是 $360-150=210$ 度。因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 11,
    "unit": "prob",
    "stem": "動物園準備了 $100$ 張刮刮樂，打算送給開幕當日的前 $100$ 位遊客每人一張，其中可刮中獎品的刮刮樂共有 $32$ 張，表（一）為獎品的種類及數量。若小柏為開幕當日的第一位遊客，且每張刮刮樂被小柏拿到的機會相等，則小柏刮中玩偶的機率為何？",
    "passage": "",
    "options": {
      "A": "$\\dfrac{1}{2}$",
      "B": "$\\dfrac{1}{16}$",
      "C": "$\\dfrac{8}{25}$",
      "D": "$\\dfrac{1}{50}$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q11-1.png",
        "alt": "表（一）：北極熊玩偶一個數量 1、獅子玩偶一個數量 1、造型馬克杯一個數量 10、紀念鑰匙圈一個數量 20"
      }
    ],
    "steps": [
      {
        "t": "表（一）中屬於玩偶的獎品是北極熊玩偶 $1$ 個與獅子玩偶 $1$ 個，共 $2$ 張。造型馬克杯與紀念鑰匙圈不是玩偶。"
      },
      {
        "t": "全部有 $100$ 張，每張被拿到的機會相等。"
      },
      {
        "m": "刮中玩偶的機率=\\dfrac{2}{100}=\\dfrac{1}{50}"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 12,
    "unit": "ineq",
    "stem": "美美和小儀到超市購物，且超市正在舉辦摸彩活動，單次消費金額每滿 $100$ 元可以拿到 $1$ 張摸彩券。已知美美一次購買 $5$ 盒餅乾拿到 $3$ 張摸彩券；小儀一次購買 $5$ 盒餅乾與 $1$ 個蛋糕拿到 $4$ 張摸彩券。若每盒餅乾的售價為 $x$ 元，每個蛋糕的售價為 $150$ 元，則 $x$ 的範圍為下列何者？",
    "passage": "",
    "options": {
      "A": "$50\\leq x\\lt 60$",
      "B": "$60\\leq x\\lt 70$",
      "C": "$70\\leq x\\lt 80$",
      "D": "$80\\leq x\\lt 90$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "拿到 $3$ 張表示金額在 $300$ 元以上、未滿 $400$ 元；拿到 $4$ 張表示在 $400$ 元以上、未滿 $500$ 元。"
      },
      {
        "m": "300\\leq 5x\\lt 400，所以 60\\leq x\\lt 80"
      },
      {
        "m": "400\\leq 5x+150\\lt 500，所以 50\\leq x\\lt 70"
      },
      {
        "t": "兩個範圍的交集是 $60\\leq x\\lt 70$。因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 13,
    "unit": "seq",
    "stem": "已知 $a_{1}$，$a_{2}$，$\\ldots$，$a_{40}$ 為一等差數列，其中 $a_{1}$ 為正數，且 $a_{20}+a_{22}=0$。判斷下列敘述何者正確？",
    "passage": "",
    "options": {
      "A": "$a_{21}+a_{22}\\gt 0$",
      "B": "$a_{21}+a_{22}\\lt 0$",
      "C": "$a_{21}\\times a_{22}\\gt 0$",
      "D": "$a_{21}\\times a_{22}\\lt 0$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "等差數列中，$a_{21}$ 是 $a_{20}$ 與 $a_{22}$ 的平均數。"
      },
      {
        "m": "a_{21}=\\dfrac{a_{20}+a_{22}}{2}=0"
      },
      {
        "t": "又 $a_{21}=a_{1}+20d=0$。因為 $a_{1}\\gt 0$，所以公差 $d\\lt 0$，因而 $a_{22}=a_{21}+d=d\\lt 0$。"
      },
      {
        "m": "a_{21}+a_{22}=d\\lt 0"
      },
      {
        "t": "$a_{21}\\times a_{22}=0$，既不大於 $0$ 也不小於 $0$。因此只有 (B) 正確。"
      }
    ]
  },
  {
    "year": 110,
    "number": 14,
    "unit": "intfrac",
    "stem": "已知 $a=-\\dfrac{5}{223}$，$b=\\dfrac{6}{263}$，$c=-\\dfrac{7}{293}$，判斷下列各式之值何者最大？",
    "passage": "",
    "options": {
      "A": "$\\lvert a+b+c\\rvert$",
      "B": "$\\lvert a+b-c\\rvert$",
      "C": "$\\lvert a-b+c\\rvert$",
      "D": "$\\lvert a-b-c\\rvert$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "$a\\lt 0$、$b\\gt 0$、$c\\lt 0$，所以 $\\lvert a\\rvert=-a$、$\\lvert c\\rvert=-c$。"
      },
      {
        "m": "\\lvert a-b+c\\rvert=\\lvert -\\lvert a\\rvert-b-\\lvert c\\rvert\\rvert=\\lvert a\\rvert+b+\\lvert c\\rvert"
      },
      {
        "t": "其餘三式都至少有一個正項與負項互相抵銷，絕對值都小於三個絕對值的和。因此 (C) 最大。"
      }
    ]
  },
  {
    "year": 110,
    "number": 15,
    "unit": "congru",
    "stem": "已知 $\\triangle ABC$ 與 $\\triangle DEF$ 全等，$A$、$B$、$C$ 的對應點分別為 $D$、$E$、$F$，且 $E$ 點在 $\\overline{AC}$ 上，$B$、$F$、$C$、$D$ 四點共線，如圖（五）所示。若 $\\angle A=40^{\\circ}$，$\\angle CED=35^{\\circ}$，則下列敘述何者正確？",
    "passage": "",
    "options": {
      "A": "$\\overline{EF}=\\overline{EC}$，$\\overline{AE}=\\overline{FC}$",
      "B": "$\\overline{EF}=\\overline{EC}$，$\\overline{AE}\\neq\\overline{FC}$",
      "C": "$\\overline{EF}\\neq\\overline{EC}$，$\\overline{AE}=\\overline{FC}$",
      "D": "$\\overline{EF}\\neq\\overline{EC}$，$\\overline{AE}\\neq\\overline{FC}$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q15-1.png",
        "alt": "△ABC，E 在 AC 上，B、F、C、D 由左到右共線，並連接 EF 與 ED。左緣有題幹殘字"
      }
    ],
    "steps": [
      {
        "t": "對應點為 $A\\leftrightarrow D$、$B\\leftrightarrow E$、$C\\leftrightarrow F$，所以 $\\angle EDF=\\angle A=40^{\\circ}$，$\\overline{EF}=\\overline{BC}$，$\\overline{DF}=\\overline{AC}$。$B$、$F$、$C$、$D$ 依序共線，故 $\\angle EDC=\\angle EDF=40^{\\circ}$。"
      },
      {
        "m": "\\angle DCE=180^{\\circ}-35^{\\circ}-40^{\\circ}=105^{\\circ}"
      },
      {
        "m": "\\angle ACB=180^{\\circ}-105^{\\circ}=75^{\\circ}"
      },
      {
        "t": "全等後 $\\angle DFE=\\angle ACB=75^{\\circ}$。$F$、$C$、$D$ 共線，所以 $\\triangle EFC$ 中 $\\angle EFC=75^{\\circ}=\\angle ECF$，因此 $\\overline{EF}=\\overline{EC}$。"
      },
      {
        "t": "再由 $\\angle ABC=180^{\\circ}-40^{\\circ}-75^{\\circ}=65^{\\circ}$。在 $\\triangle ABC$ 與 $\\triangle CED$ 用正弦定理，設 $\\overline{BC}=1$，則 $\\overline{EC}=1$，且"
      },
      {
        "m": "\\overline{AE}=\\dfrac{\\sin 65^{\\circ}-\\sin 40^{\\circ}}{\\sin 40^{\\circ}}，\\overline{FC}=\\dfrac{\\sin 65^{\\circ}-\\sin 35^{\\circ}}{\\sin 40^{\\circ}}"
      },
      {
        "t": "因為 $\\sin 40^{\\circ}\\neq\\sin 35^{\\circ}$，所以 $\\overline{AE}\\neq\\overline{FC}$。因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 16,
    "unit": "linear",
    "stem": "圖（六）為某超商促銷活動的內容，今阿賢到該超商拿相差 $4$ 元的 $2$ 種飯糰各 $1$ 個結帳時，店員說：「要不要多買 $2$ 瓶指定飲料？搭配促銷活動後 $2$ 組優惠價的金額，只比你買 $2$ 個飯糰的金額多 $30$ 元。」若阿賢只多買 $1$ 瓶指定飲料，且店員會以對消費者最便宜的方式結帳，則與原本只買 $2$ 個飯糰相比，他要多付多少元？",
    "passage": "",
    "options": {
      "A": "$12$",
      "B": "$13$",
      "C": "$15$",
      "D": "$16$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q16-1.png",
        "alt": "促銷告示：任一個飯糰加一瓶指定飲料，每組優惠價只要 39 元，下方有飲料與飯糰。上緣有題幹殘字"
      }
    ],
    "steps": [
      {
        "t": "圖（六）的每組優惠價是 $39$ 元，所以 $2$ 組是 $78$ 元。這比兩個飯糰多 $30$ 元，兩個飯糰共 $78-30=48$ 元。"
      },
      {
        "t": "兩種飯糰相差 $4$ 元，且和為 $48$ 元，所以價格是 $22$ 元與 $26$ 元。"
      },
      {
        "t": "只多買 $1$ 瓶時，把較貴的 $26$ 元飯糰與飲料配成 $39$ 元，另一個飯糰付 $22$ 元，合計 $61$ 元。若改配較便宜的飯糰，則要付 $39+26=65$ 元，比較貴。"
      },
      {
        "m": "61-48=13"
      },
      {
        "t": "因此他要多付 $13$ 元，答案是 (B)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 17,
    "unit": "circle",
    "stem": "如圖（七），梯形 $ABCD$ 中，$\\overline{AD}\\parallel\\overline{BC}$，有一圓 $O$ 通過 $A$、$B$、$C$ 三點，且 $\\overline{AD}$ 與圓 $O$ 相切於 $A$ 點。若 $\\angle B=58^{\\circ}$，則 $\\widehat{BC}$ 的度數為何？",
    "passage": "",
    "options": {
      "A": "$116$",
      "B": "$120$",
      "C": "$122$",
      "D": "$128$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q17-1.png",
        "alt": "圓 O 與梯形 ABCD：AD 在圓頂與圓相切於 A，且平行於弦 BC，圓通過 A、B、C"
      }
    ],
    "steps": [
      {
        "t": "$\\overline{AD}$ 切圓於 $A$，所以半徑 $\\overline{OA}$ 垂直 $\\overline{AD}$。又 $\\overline{AD}\\parallel\\overline{BC}$，因此 $\\overline{OA}$ 也垂直 $\\overline{BC}$，並平分弦 $\\overline{BC}$ 與其兩側的弧，故 $\\widehat{AB}=\\widehat{AC}$。"
      },
      {
        "t": "$\\angle ABC$ 是圓周角，所對的弧是 $\\widehat{AC}$。"
      },
      {
        "m": "\\widehat{AC}=2\\times 58^{\\circ}=116^{\\circ}"
      },
      {
        "m": "\\widehat{BC}=360^{\\circ}-116^{\\circ}-116^{\\circ}=128^{\\circ}"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 18,
    "unit": "quadfn",
    "stem": "若坐標平面上二次函數 $y=a(x+b)^{2}+c$ 的圖形，經過平移後可與 $y=(x+3)^{2}$ 的圖形完全疊合，則 $a$、$b$、$c$ 的值可能為下列哪一組？",
    "passage": "",
    "options": {
      "A": "$a=1$，$b=0$，$c=-2$",
      "B": "$a=2$，$b=6$，$c=0$",
      "C": "$a=-1$，$b=-3$，$c=0$",
      "D": "$a=-2$，$b=3$，$c=-2$"
    },
    "answer": "A",
    "figures": [],
    "steps": [
      {
        "t": "平移不改變開口方向與開口寬窄，所以兩式的二次項係數必須相同。$y=(x+3)^{2}$ 的二次項係數是 $1$，因此 $a=1$。"
      },
      {
        "t": "(B) 的 $a=2$，(C) 的 $a=-1$，(D) 的 $a=-2$，形狀都不同，無法只靠平移疊合。"
      },
      {
        "t": "(A) 是 $y=x^{2}-2$，向左移 $3$、向上移 $2$ 後就是 $y=(x+3)^{2}$。因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 19,
    "unit": "sym",
    "stem": "如圖（八），$\\triangle ABC$ 中，$D$、$E$、$F$ 三點分別在 $\\overline{AB}$、$\\overline{BC}$、$\\overline{AC}$ 上，且四邊形 $BEFD$ 是以 $\\overline{DE}$ 為對稱軸的線對稱圖形，四邊形 $CFDE$ 是以 $\\overline{FE}$ 為對稱軸的線對稱圖形。若 $\\angle C=40^{\\circ}$，則 $\\angle DFE$ 的度數為何？",
    "passage": "",
    "options": {
      "A": "$65$",
      "B": "$70$",
      "C": "$75$",
      "D": "$80$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q19-1.png",
        "alt": "△ABC，D 在 AB、E 在 BC、F 在 AC 上，並連接 DE、EF、DF"
      }
    ],
    "steps": [
      {
        "t": "四邊形 $CFDE$ 以 $\\overline{FE}$ 為對稱軸，所以 $C$、$D$ 對稱，$\\triangle CFE\\cong\\triangle DFE$。$\\angle FCE=\\angle C=40^{\\circ}$ 對應到 $\\angle FDE=40^{\\circ}$，且 $\\angle CFE=\\angle DFE$。"
      },
      {
        "t": "設 $\\angle DFE=x$。在 $\\triangle DFE$ 中，$\\angle DEF=180^{\\circ}-40^{\\circ}-x=140^{\\circ}-x$。"
      },
      {
        "t": "四邊形 $BEFD$ 以 $\\overline{DE}$ 為對稱軸，所以 $B$、$F$ 對稱，$\\angle BED=\\angle DEF=140^{\\circ}-x$。$B$、$E$、$C$ 共線，故"
      },
      {
        "m": "\\angle FEC=180^{\\circ}-2(140^{\\circ}-x)=2x-100^{\\circ}"
      },
      {
        "t": "但對稱也使 $\\angle FEC=\\angle DEF$，所以"
      },
      {
        "m": "140^{\\circ}-x=2x-100^{\\circ}"
      },
      {
        "m": "3x=240^{\\circ}，x=80"
      },
      {
        "t": "因此 $\\angle DFE=80^{\\circ}$，答案是 (D)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 20,
    "unit": "system",
    "stem": "已知捷立租車行有甲、乙兩個營業據點，顧客租車後當日須於營業結束前在任意一個據點還車。某日營業結束清點車輛時，發現在甲歸還的自行車比從甲出租的多 $4$ 輛。若當日從甲出租且在甲歸還的自行車為 $15$ 輛，從乙出租且在乙歸還的自行車為 $13$ 輛，則關於當日從甲、乙出租的自行車數量，下列比較何者正確？",
    "passage": "",
    "options": {
      "A": "從甲出租的比從乙出租的多 $2$ 輛",
      "B": "從甲出租的比從乙出租的少 $2$ 輛",
      "C": "從甲出租的比從乙出租的多 $6$ 輛",
      "D": "從甲出租的比從乙出租的少 $6$ 輛"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "設當日從甲出租、在乙歸還的有 $b$ 輛，從乙出租、在甲歸還的有 $c$ 輛。"
      },
      {
        "t": "在甲歸還的是 $15+c$ 輛，從甲出租的是 $15+b$ 輛。由題意"
      },
      {
        "m": "15+c=(15+b)+4，所以 c=b+4"
      },
      {
        "t": "從乙出租的是 $c+13=b+17$ 輛。兩者相差"
      },
      {
        "m": "(15+b)-(b+17)=-2"
      },
      {
        "t": "從甲出租的比從乙出租的少 $2$ 輛。因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 21,
    "unit": "angle",
    "stem": "如圖（九），四邊形 $ABCD$ 中，$\\angle 1$、$\\angle 2$、$\\angle 3$ 分別為 $\\angle A$、$\\angle B$、$\\angle C$ 的外角。判斷下列大小關係何者正確？",
    "passage": "",
    "options": {
      "A": "$\\angle 1+\\angle 3=\\angle ABC+\\angle D$",
      "B": "$\\angle 1+\\angle 3\\lt\\angle ABC+\\angle D$",
      "C": "$\\angle 1+\\angle 2+\\angle 3=360^{\\circ}$",
      "D": "$\\angle 1+\\angle 2+\\angle 3\\gt 360^{\\circ}$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q21-1.png",
        "alt": "四邊形 ABCD：BA 向上延伸，∠1 在 A 外側；底邊左右延伸，∠2 在 B 左側、∠3 在 C 右側"
      }
    ],
    "steps": [
      {
        "t": "外角與內角相鄰成平角，所以 $\\angle 1=180^{\\circ}-\\angle A$，$\\angle 3=180^{\\circ}-\\angle C$。"
      },
      {
        "m": "\\angle 1+\\angle 3=360^{\\circ}-\\angle A-\\angle C"
      },
      {
        "t": "四邊形內角和為 $360^{\\circ}$，所以 $\\angle ABC+\\angle D=360^{\\circ}-\\angle A-\\angle C$。兩邊相等，(A) 成立，(B) 不成立。"
      },
      {
        "m": "\\angle 1+\\angle 2+\\angle 3=180^{\\circ}+\\angle D"
      },
      {
        "t": "圖為凸四邊形，$\\angle D\\lt 180^{\\circ}$，因此這個和小於 $360^{\\circ}$，(C)、(D) 都不成立。答案是 (A)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 22,
    "unit": "gcf",
    "stem": "若 $a$、$b$ 為正整數，且 $a\\times b=2^{5}\\times 3^{2}\\times 5$，則下列何者不可能為 $a$、$b$ 的最大公因數？",
    "passage": "",
    "options": {
      "A": "$1$",
      "B": "$6$",
      "C": "$8$",
      "D": "$12$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "若 $d$ 是 $a$、$b$ 的最大公因數，則 $d$ 的每個質因數次方都會在 $a$、$b$ 各出現一次，所以在乘積 $a\\times b$ 中的次數至少是 $d$ 中的兩倍。"
      },
      {
        "t": "(C) $8=2^{3}$。若最大公因數是 $8$，則 $2^{6}$ 必須整除 $a\\times b$，但 $a\\times b$ 只有 $2^{5}$，不可能。"
      },
      {
        "t": "(A) 可取 $a=2^{5}\\times 3^{2}\\times 5$、$b=1$。(B) $6=2\\times 3$ 可取 $a=2\\times 3$、$b=2^{4}\\times 3\\times 5$。(D) $12=2^{2}\\times 3$ 可取 $a=2^{2}\\times 3$、$b=2^{3}\\times 3\\times 5$。因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 23,
    "unit": "similar",
    "stem": "如圖（十），菱形 $ABCD$ 中，$E$ 點在 $\\overline{BC}$ 上，$F$ 點在 $\\overline{CD}$ 上，$G$ 點、$H$ 點在 $\\overline{AD}$ 上，且 $\\overline{AE}\\parallel\\overline{HC}\\parallel\\overline{GF}$。若 $\\overline{AH}=8$，$\\overline{HG}=5$，$\\overline{GD}=4$，則下列選項中的線段，何者的長度最長？",
    "passage": "",
    "options": {
      "A": "$\\overline{CF}$",
      "B": "$\\overline{FD}$",
      "C": "$\\overline{BE}$",
      "D": "$\\overline{EC}$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q23-1.png",
        "alt": "菱形 ABCD，A 在上、C 在下；E 在 BC、F 在 CD，H 與 G 在 AD 上，AE、HC、GF 互相平行"
      }
    ],
    "steps": [
      {
        "t": "菱形邊長是 $8+5+4=17$。以 $A$ 為起點，設 $\\overrightarrow{AB}=\\vec{b}$、$\\overrightarrow{AD}=\\vec{d}$，則 $C=\\vec{b}+\\vec{d}$，$H=\\dfrac{8}{17}\\vec{d}$。"
      },
      {
        "t": "設 $\\overline{BE}=t$。$E=\\vec{b}+\\dfrac{t}{17}\\vec{d}$，所以 $\\overline{AE}$ 的方向是 $\\vec{b}+\\dfrac{t}{17}\\vec{d}$。$\\overline{HC}$ 的方向是 $\\vec{b}+\\dfrac{9}{17}\\vec{d}$。兩者平行，得 $t=9$。"
      },
      {
        "m": "\\overline{BE}=9，\\overline{EC}=17-9=8"
      },
      {
        "t": "設 $\\overline{CF}=u$。$G=\\dfrac{13}{17}\\vec{d}$，$F=(1-\\dfrac{u}{17})\\vec{b}+\\vec{d}$。由 $\\overline{GF}\\parallel\\overline{HC}$ 得 $1-\\dfrac{u}{17}=\\dfrac{4}{9}$，所以 $u=\\dfrac{85}{9}$。"
      },
      {
        "m": "\\overline{CF}=\\dfrac{85}{9}，\\overline{FD}=\\dfrac{68}{9}"
      },
      {
        "t": "$\\dfrac{85}{9}\\gt 9\\gt 8\\gt\\dfrac{68}{9}$，所以最長的是 $\\overline{CF}$。答案是 (A)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 24,
    "unit": "proportion",
    "stem": "小文原本計畫使用甲、乙兩臺影印機於 $10$：$00$ 開始一起印製文件並持續到下午，但 $10$：$00$ 時有人正在使用乙，於是他先使用甲印製，於 $10$：$05$ 才開始使用乙一起印製，且到 $10$：$15$ 時乙印製的總張數與甲相同，到 $10$：$45$ 時甲、乙印製的總張數合計為 $2100$ 張。若甲、乙的印製張數與印製時間皆成正比，則依照小文原本的計畫，甲、乙印製的總張數會在哪個時間達到 $2100$ 張？",
    "passage": "",
    "options": {
      "A": "$10$：$40$",
      "B": "$10$：$41$",
      "C": "$10$：$42$",
      "D": "$10$：$43$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "設甲每分鐘印 $a$ 張、乙每分鐘印 $b$ 張。$10$：$15$ 時甲已印 $15$ 分鐘、乙已印 $10$ 分鐘，且張數相同。"
      },
      {
        "m": "15a=10b，所以 b=\\dfrac{3}{2}a"
      },
      {
        "t": "$10$：$45$ 時甲印了 $45$ 分鐘、乙印了 $40$ 分鐘，合計 $2100$ 張。"
      },
      {
        "m": "45a+40\\times\\dfrac{3}{2}a=105a=2100，所以 a=20，b=30"
      },
      {
        "t": "原本的計畫是兩臺從 $10$：$00$ 一起印，每分鐘共 $50$ 張。印完 $2100$ 張需要 $2100\\div 50=42$ 分鐘，時間是 $10$：$42$。因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 25,
    "unit": "center",
    "stem": "如圖（十一），銳角三角形 $ABC$ 中，$D$ 點在 $\\overline{BC}$ 上，$\\angle B=\\angle BAD=\\angle CAD$。今欲在 $\\overline{AD}$ 上找一點 $P$，使得 $\\angle APC=\\angle ADB$，以下是甲、乙兩人的作法：（甲）作 $\\overline{AC}$ 的中垂線交 $\\overline{AD}$ 於 $P$ 點，則 $P$ 即為所求。（乙）以 $C$ 為圓心，$\\overline{CD}$ 長為半徑畫弧，交 $\\overline{AD}$ 於異於 $D$ 點的一點 $P$，則 $P$ 即為所求。對於甲、乙兩人的作法，下列判斷何者正確？",
    "passage": "",
    "options": {
      "A": "兩人皆正確",
      "B": "兩人皆錯誤",
      "C": "甲正確，乙錯誤",
      "D": "甲錯誤，乙正確"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q25-1.png",
        "alt": "銳角△ABC，D 在 BC 上，AD 把 ∠BAC 分成兩個相等的角"
      }
    ],
    "steps": [
      {
        "t": "設 $\\angle B=\\angle BAD=\\angle CAD=\\theta$。則 $\\triangle ABD$ 為等腰三角形，$\\angle ADB=180^{\\circ}-2\\theta$，且 $\\angle ADC=2\\theta$。"
      },
      {
        "t": "甲：中垂線上的 $P$ 滿足 $\\overline{PA}=\\overline{PC}$。$\\angle PAC=\\theta$，所以 $\\angle PCA=\\theta$，"
      },
      {
        "m": "\\angle APC=180^{\\circ}-2\\theta=\\angle ADB"
      },
      {
        "t": "甲正確。乙：$\\overline{CP}=\\overline{CD}$，且 $P$ 在 $\\overline{AD}$ 上，所以 $\\triangle CPD$ 中 $\\angle PDC=\\angle ADC=2\\theta$，底角相等得 $\\angle CPD=2\\theta$。"
      },
      {
        "m": "\\angle APC=180^{\\circ}-\\angle CPD=180^{\\circ}-2\\theta=\\angle ADB"
      },
      {
        "t": "乙也正確。因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 110,
    "number": 26,
    "unit": "center",
    "stem": "如圖（十二），$I$ 為 $\\triangle ABC$ 的內心，有一直線通過 $I$ 點且分別與 $\\overline{AB}$、$\\overline{AC}$ 相交於 $D$ 點、$E$ 點。若 $\\overline{AD}=\\overline{DE}=5$，$\\overline{AE}=6$，則 $I$ 點到 $\\overline{BC}$ 的距離為何？",
    "passage": "",
    "options": {
      "A": "$\\dfrac{24}{11}$",
      "B": "$\\dfrac{30}{11}$",
      "C": "$2$",
      "D": "$3$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/110/fig-q26-1.png",
        "alt": "△ABC 的內心 I 在直線 DE 上，D 在 AB、E 在 AC"
      }
    ],
    "steps": [
      {
        "t": "把 $\\overline{DE}$ 放在橫軸上，令 $D=(0,0)$、$E=(5,0)$。由 $\\overline{AD}=5$、$\\overline{AE}=6$ 得 $A=\\left(\\dfrac{7}{5},\\dfrac{24}{5}\\right)$。"
      },
      {
        "t": "$I$ 在 $\\overline{DE}$ 上，設 $I=(t,0)$。直線 $AB$ 為 $24x-7y=0$，直線 $AC$ 為 $4x+3y-20=0$。內心到兩邊的距離相等："
      },
      {
        "m": "\\dfrac{24t}{25}=\\dfrac{4(5-t)}{5}"
      },
      {
        "m": "24t=20(5-t)，44t=100，t=\\dfrac{25}{11}"
      },
      {
        "m": "r=\\dfrac{24}{25}\\times\\dfrac{25}{11}=\\dfrac{24}{11}"
      },
      {
        "t": "內心到三邊的距離都是內切圓半徑，所以 $I$ 到 $\\overline{BC}$ 的距離是 $\\dfrac{24}{11}$。答案是 (A)。"
      }
    ]
  }
];
