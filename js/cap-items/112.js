export const ITEMS = [
  {
    "year": 112,
    "number": 1,
    "unit": "exp",
    "stem": "$(-3)^{3}$ 之值為何？",
    "passage": "",
    "options": {
      "A": "$-27$",
      "B": "$-9$",
      "C": "$9$",
      "D": "$27$"
    },
    "answer": "A",
    "figures": [],
    "steps": [
      {
        "t": "負數的奇數次方仍為負數。"
      },
      {
        "m": "(-3)^{3}=(-3)\\times(-3)\\times(-3)=-27"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 2,
    "unit": "factor",
    "stem": "下列何者為多項式 $x^{2}-36$ 的因式？",
    "passage": "",
    "options": {
      "A": "$x-3$",
      "B": "$x-4$",
      "C": "$x-6$",
      "D": "$x-9$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "用平方差公式分解。"
      },
      {
        "m": "x^{2}-36=x^{2}-6^{2}=(x-6)(x+6)"
      },
      {
        "t": "因式為 $x-6$ 或 $x+6$，故選 (C)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 3,
    "unit": "view",
    "stem": "圖(一)的立體圖形由相同大小的正方體積木堆疊而成。判斷拿走圖(一)的哪一個積木後，此圖形前視圖的形狀會改變？",
    "passage": "",
    "options": {
      "A": "甲",
      "B": "乙",
      "C": "丙",
      "D": "丁"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q03-1.png",
        "alt": "正方體堆疊：左側高 3 的直柱，右後方高 2 的柱頂端為甲，乙在甲前方，最前排底部並列丁與丙，箭頭標示前面"
      }
    ],
    "steps": [
      {
        "t": "前視圖由箭頭所指的前面往後看，同一行只保留看得見的高度。"
      },
      {
        "t": "甲在右後方柱頂，正前方已有不比它矮的積木擋住，拿走甲，該行高度不變。"
      },
      {
        "t": "丙、丁都在最前排底層，正後方同一行仍有高度至少為 $1$ 的積木，拿走後輪廓不變。"
      },
      {
        "t": "乙露在該行最前方，而且是該行看得見的最高一塊，拿走後該行變矮，前視圖改變。"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 4,
    "unit": "surd",
    "stem": "化簡 $\\sqrt{135}$ 的結果為下列何者？",
    "passage": "",
    "options": {
      "A": "$3\\sqrt{5}$",
      "B": "$27\\sqrt{5}$",
      "C": "$3\\sqrt{15}$",
      "D": "$9\\sqrt{15}$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "把被開方數拆成完全平方數與剩餘因數的乘積。"
      },
      {
        "m": "135=9\\times 15=3^{2}\\times 15"
      },
      {
        "m": "\\sqrt{135}=\\sqrt{3^{2}\\times 15}=3\\sqrt{15}"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 5,
    "unit": "linefn",
    "stem": "坐標平面上，一次函數 $y=-2x-6$ 的圖形通過下列哪一個點？",
    "passage": "",
    "options": {
      "A": "$(-4,1)$",
      "B": "$(-4,2)$",
      "C": "$(-4,-1)$",
      "D": "$(-4,-2)$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "四個選項的 $x$ 坐標都是 $-4$，代入直線方程式。"
      },
      {
        "m": "y=-2\\times(-4)-6=8-6=2"
      },
      {
        "t": "通過點 $(-4,2)$，因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 6,
    "unit": "intfrac",
    "stem": "已知 $a=-1$，$b=-1\\dfrac{3}{4}$，$c=-1\\dfrac{5}{8}$，下列關於 $a$、$b$、$c$ 三數的大小關係，何者正確？",
    "passage": "",
    "options": {
      "A": "$a>c>b$",
      "B": "$a>b>c$",
      "C": "$b>c>a$",
      "D": "$c>b>a$"
    },
    "answer": "A",
    "figures": [],
    "steps": [
      {
        "t": "先把帶分數改成假分數，再通分比較。"
      },
      {
        "m": "a=-1=-\\dfrac{8}{8},\\quad c=-1\\dfrac{5}{8}=-\\dfrac{13}{8},\\quad b=-1\\dfrac{3}{4}=-\\dfrac{7}{4}=-\\dfrac{14}{8}"
      },
      {
        "m": "-\\dfrac{8}{8}>-\\dfrac{13}{8}>-\\dfrac{14}{8}"
      },
      {
        "t": "所以 $a>c>b$，答案是 (A)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 7,
    "unit": "linefn",
    "stem": "如圖(二)，坐標平面上直線 $L$ 的方程式為 $x=-5$，直線 $M$ 的方程式為 $y=-3$，$P$ 點的坐標為 $(a,b)$。根據圖(二)中 $P$ 點位置判斷，下列關係何者正確？",
    "passage": "",
    "options": {
      "A": "$a<-5$，$b>-3$",
      "B": "$a<-5$，$b<-3$",
      "C": "$a>-5$，$b>-3$",
      "D": "$a>-5$，$b<-3$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q07-1.png",
        "alt": "坐標平面：鉛直線 L 在 y 軸左側，水平線 M 在 x 軸下方，P 點在 L 左側且在 M 上方"
      }
    ],
    "steps": [
      {
        "t": "直線 $L$ 是鉛直線 $x=-5$，直線 $M$ 是水平線 $y=-3$。"
      },
      {
        "t": "圖中 $P$ 在 $L$ 的左側，所以 $a<-5$；又在 $M$ 的上方，所以 $b>-3$。"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 8,
    "unit": "angle",
    "stem": "如圖(三)，梯形 $ABCD$ 中，$\\overline{AD}\\parallel \\overline{BC}$。若 $\\angle ADC=140^{\\circ}$，且 $\\overline{BD}\\perp \\overline{CD}$，則 $\\angle DBC$ 的度數為何？",
    "passage": "",
    "options": {
      "A": "$30$",
      "B": "$40$",
      "C": "$50$",
      "D": "$60$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q08-1.png",
        "alt": "梯形 ABCD，上底 AD 平行下底 BC，對角線 BD，D 處有直角記號且角 ADC 為鈍角"
      }
    ],
    "steps": [
      {
        "t": "$\\overline{AD}\\parallel \\overline{BC}$，以 $\\overline{DC}$ 為截線，同側內角互補。"
      },
      {
        "m": "\\angle BCD=180^{\\circ}-140^{\\circ}=40^{\\circ}"
      },
      {
        "t": "$\\overline{BD}\\perp \\overline{CD}$，所以 $\\angle BDC=90^{\\circ}$。在 $\\triangle BDC$ 中："
      },
      {
        "m": "\\angle DBC=180^{\\circ}-90^{\\circ}-40^{\\circ}=50^{\\circ}"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 9,
    "unit": "gcf",
    "stem": "有多少個正整數是 $18$ 的倍數，同時也是 $216$ 的因數？",
    "passage": "",
    "options": {
      "A": "$2$",
      "B": "$6$",
      "C": "$10$",
      "D": "$12$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "先做質因數分解，再數同時符合兩個條件的指數。"
      },
      {
        "m": "18=2\\times 3^{2},\\quad 216=2^{3}\\times 3^{3}"
      },
      {
        "t": "所求正整數為 $2^{a}\\times 3^{b}$，其中 $1\\leq a\\leq 3$、$2\\leq b\\leq 3$。"
      },
      {
        "m": "3\\times 2=6"
      },
      {
        "t": "分別是 $18$、$36$、$54$、$72$、$108$、$216$，因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 10,
    "unit": "quad",
    "stem": "利用公式解可得一元二次方程式 $3x^{2}-11x-1=0$ 的兩解為 $a$、$b$，且 $a>b$，求 $a$ 值為何？",
    "passage": "",
    "options": {
      "A": "$\\dfrac{-11+\\sqrt{109}}{6}$",
      "B": "$\\dfrac{-11+\\sqrt{133}}{6}$",
      "C": "$\\dfrac{11+\\sqrt{109}}{6}$",
      "D": "$\\dfrac{11+\\sqrt{133}}{6}$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "公式解 $x=\\dfrac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}$，這裡 $a=3$、$b=-11$、$c=-1$。"
      },
      {
        "m": "b^{2}-4ac=(-11)^{2}-4\\times 3\\times(-1)=121+12=133"
      },
      {
        "m": "x=\\dfrac{11\\pm\\sqrt{133}}{6}"
      },
      {
        "t": "兩解中較大的是分子取正號，所以 $a=\\dfrac{11+\\sqrt{133}}{6}$，答案是 (D)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 11,
    "unit": "proportion",
    "stem": "業者販售含咖啡因飲料時通常會以紅、黃、綠三色來標示每杯飲料的咖啡因含量，各顏色的意義如表(一)所示。我國建議每位成人一日的咖啡因攝取量不超過 $300$ 毫克，歐盟則建議一日不超過 $400$ 毫克。表(二)為某商店美式咖啡的容量及咖啡因含量標示，已知該店美式咖啡每毫升的咖啡因含量相同，判斷一位成人一日喝 $2$ 杯該店中杯的美式咖啡，其咖啡因攝取量是否符合我國或歐盟的建議？表(一)：紅色表示超過 $200$ 毫克；黃色表示超過 $100$ 毫克，但不超過 $200$ 毫克；綠色表示不超過 $100$ 毫克。表(二)：中杯 $360$ 毫升，標示黃色；大杯 $480$ 毫升，標示紅色。",
    "passage": "",
    "options": {
      "A": "符合我國也符合歐盟",
      "B": "不符合我國也不符合歐盟",
      "C": "符合我國，不符合歐盟",
      "D": "不符合我國，符合歐盟"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q11-1.png",
        "alt": "表(一)紅黃綠咖啡因含量範圍，表(二)中杯 360 毫升黃色、大杯 480 毫升紅色"
      }
    ],
    "steps": [
      {
        "t": "設每毫升咖啡因 $r$ 毫克。大杯為紅色、中杯為黃色，所以"
      },
      {
        "m": "480r>200,\\quad 100<360r\\leq 200"
      },
      {
        "m": "r>\\dfrac{200}{480}=\\dfrac{5}{12},\\quad \\dfrac{5}{18}<r\\leq\\dfrac{5}{9}"
      },
      {
        "t": "合併得 $\\dfrac{5}{12}<r\\leq\\dfrac{5}{9}$。兩杯中杯共 $720$ 毫升。"
      },
      {
        "m": "720r>720\\times\\dfrac{5}{12}=300,\\quad 720r\\leq 720\\times\\dfrac{5}{9}=400"
      },
      {
        "t": "攝取量超過 $300$ 毫克且不超過 $400$ 毫克，不符合我國、符合歐盟，答案是 (D)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 12,
    "unit": "prob",
    "stem": "盒玩的販售方式是將一款玩具裝在盒子中販賣，購買者只能從外盒知道購買的是哪一系列玩具，但無法知道是系列中的哪一款。圖(四)、圖(五)分別為動物系列、汽車系列盒玩中所有可能出現的款式。已知小友喜歡圖(四)中的 A 款、C 款，喜歡圖(五)中的 B 款，若他打算購買圖(四)的盒玩一盒，且他買到圖(四)中每款玩具的機會相等；他也打算購買圖(五)的盒玩一盒，且他買到圖(五)中每款玩具的機會相等，則他買到的兩盒盒玩內的玩具都是他喜歡的款式的機率為何？",
    "passage": "",
    "options": {
      "A": "$\\dfrac{1}{15}$",
      "B": "$\\dfrac{1}{10}$",
      "C": "$\\dfrac{2}{11}$",
      "D": "$\\dfrac{3}{11}$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q12-1.png",
        "alt": "圖(四)動物系列六款：A 兔、B 熊、C 獅子、D 浣熊、E 水獺、F 企鵝"
      },
      {
        "src": "assets/cap-figures/112/fig-q12-2.png",
        "alt": "圖(五)汽車系列五款：A 貨車、B 跑車、C 轎車、D 小型白車、E 休旅車"
      }
    ],
    "steps": [
      {
        "t": "圖(四)動物系列有 A 到 F 共 $6$ 款，喜歡其中 $2$ 款；圖(五)汽車系列有 A 到 E 共 $5$ 款，喜歡其中 $1$ 款。"
      },
      {
        "m": "P=\\dfrac{2}{6}\\times\\dfrac{1}{5}=\\dfrac{1}{3}\\times\\dfrac{1}{5}=\\dfrac{1}{15}"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 13,
    "unit": "solid",
    "stem": "如圖(六)，直角柱 $ABCDEF$ 的底面為直角三角形。若 $\\angle ABC=\\angle DEF=90^{\\circ}$，$\\overline{BC}>\\overline{AB}>\\overline{BE}$，則連接 $\\overline{AE}$ 後，下列敘述何者正確？",
    "passage": "",
    "options": {
      "A": "$\\angle ACB<\\angle FDE$，$\\angle AEB>\\angle ACB$",
      "B": "$\\angle ACB<\\angle FDE$，$\\angle AEB<\\angle ACB$",
      "C": "$\\angle ACB>\\angle FDE$，$\\angle AEB>\\angle ACB$",
      "D": "$\\angle ACB>\\angle FDE$，$\\angle AEB<\\angle ACB$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q13-1.png",
        "alt": "直角柱 ABCDEF，上底直角在 B，下底為 DEF，側稜連接對應頂點"
      }
    ],
    "steps": [
      {
        "t": "上下底 $\\triangle ABC\\cong\\triangle DEF$，對應為 $A\\leftrightarrow D$、$B\\leftrightarrow E$、$C\\leftrightarrow F$，所以 $\\angle FDE=\\angle BAC$。"
      },
      {
        "t": "在直角 $\\triangle ABC$ 中，$\\overline{BC}>\\overline{AB}$，大邊對大角，故 $\\angle BAC>\\angle ACB$，也就是 $\\angle FDE>\\angle ACB$。"
      },
      {
        "t": "側稜垂直底面，所以 $\\angle ABE=90^{\\circ}$。在直角 $\\triangle ABE$ 中，$\\overline{AB}>\\overline{BE}$，因此 $\\angle AEB>45^{\\circ}$。"
      },
      {
        "m": "\\tan\\angle ACB=\\dfrac{AB}{BC}<1\\implies\\angle ACB<45^{\\circ}<\\angle AEB"
      },
      {
        "t": "所以 $\\angle ACB<\\angle FDE$ 且 $\\angle AEB>\\angle ACB$，答案是 (A)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 14,
    "unit": "quadfn",
    "stem": "坐標平面上有兩個二次函數的圖形，其頂點 $P$、$Q$ 皆在 $x$ 軸上，且有一水平線與兩圖形相交於 $A$、$B$、$C$、$D$ 四點，各點位置如圖(七)所示。若 $\\overline{AB}=10$，$\\overline{BC}=5$，$\\overline{CD}=6$，則 $\\overline{PQ}$ 的長度為何？",
    "passage": "",
    "options": {
      "A": "$7$",
      "B": "$8$",
      "C": "$9$",
      "D": "$10$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q14-1.png",
        "alt": "兩條開口向上的拋物線，頂點 P、Q 在 x 軸上，水平線交於 A、B、C、D，兩曲線在 B 與 C 之間相交"
      }
    ],
    "steps": [
      {
        "t": "水平線與拋物線的兩交點關於對稱軸左右等距，對稱軸通過頂點。圖中兩拋物線在 $B$、$C$ 之間相交，所以 $A$、$C$ 在左拋物線上，$B$、$D$ 在右拋物線上。"
      },
      {
        "t": "設 $A$ 在位置 $0$，則 $B=10$、$C=15$、$D=21$。"
      },
      {
        "m": "P=\\dfrac{0+15}{2}=7.5,\\quad Q=\\dfrac{10+21}{2}=15.5"
      },
      {
        "m": "PQ=15.5-7.5=8"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 15,
    "unit": "seq",
    "stem": "若想在等差數列 $1,2,3,4,5$ 中插入一些數，使得新的數列也是等差數列，且新的數列的首項仍是 $1$，末項仍是 $5$，則新的數列的項數可能為下列何者？",
    "passage": "",
    "options": {
      "A": "$11$",
      "B": "$15$",
      "C": "$30$",
      "D": "$33$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "新數列首項 $1$、末項 $5$，設有 $n$ 項，公差 $d=\\dfrac{4}{n-1}$。原有的 $2$、$3$、$4$ 都必須出現。"
      },
      {
        "m": "2=1+k\\times\\dfrac{4}{n-1}\\implies n-1=4k\\implies n=4k+1"
      },
      {
        "t": "此時 $3$、$4$ 也會落在數列上。選項中只有 $33=4\\times 8+1$ 符合，答案是 (D)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 16,
    "unit": "system",
    "stem": "已知某速食店販售的套餐內容為一片雞排和一杯可樂，且一份套餐的價錢比單點一片雞排再單點一杯可樂的總價錢便宜 $40$ 元。阿俊打算到該速食店買兩份套餐，若他發現店內有單點一片雞排就再送一片雞排的促銷活動，且單點一片雞排再單點兩杯可樂的總價錢，比兩份套餐的總價錢便宜 $10$ 元，則根據題意可得到下列哪一個結論？",
    "passage": "",
    "options": {
      "A": "一份套餐的價錢必為 $140$ 元",
      "B": "一份套餐的價錢必為 $120$ 元",
      "C": "單點一片雞排的價錢必為 $90$ 元",
      "D": "單點一片雞排的價錢必為 $70$ 元"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "設雞排 $x$ 元、可樂 $y$ 元，則一份套餐為 $x+y-40$ 元，兩份套餐為 $2(x+y-40)$ 元。"
      },
      {
        "t": "單點一片雞排再送一片，再加兩杯可樂，價錢是 $x+2y$，比兩份套餐便宜 $10$ 元。"
      },
      {
        "m": "x+2y=2(x+y-40)-10"
      },
      {
        "m": "x+2y=2x+2y-90\\implies x=90"
      },
      {
        "t": "可樂價錢未定，套餐價錢不唯一，只有雞排必為 $90$ 元，答案是 (C)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 17,
    "unit": "center",
    "stem": "圖(八)的方格紙中，每個方格的邊長為 $1$，$A$、$O$ 兩點皆在格線的交點上。今在此方格紙格線的交點上另外找兩點 $B$、$C$，使得 $\\triangle ABC$ 的外心為 $O$，求 $\\overline{BC}$ 的長度為何？",
    "passage": "",
    "options": {
      "A": "$4$",
      "B": "$5$",
      "C": "$\\sqrt{10}$",
      "D": "$\\sqrt{20}$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q17-1.png",
        "alt": "方格紙，每格邊長 1。A 在上方一條橫格線上，O 在底邊，A 在 O 的右 1 格、上 3 格"
      }
    ],
    "steps": [
      {
        "t": "以方格邊長為 $1$。圖中 $O$ 在底邊格點，$A$ 在 $O$ 的右方 $1$ 格、上方 $3$ 格。"
      },
      {
        "m": "OA=\\sqrt{1^{2}+3^{2}}=\\sqrt{10}"
      },
      {
        "t": "外心到三頂點等距，所以 $B$、$C$ 是其他到 $O$ 距離為 $\\sqrt{10}$ 的格點。在圖上只有 $(O$ 左 $1$、上 $3)$ 與 $(O$ 右 $3$、上 $1)$ 兩點。"
      },
      {
        "m": "BC=\\sqrt{4^{2}+2^{2}}=\\sqrt{16+4}=\\sqrt{20}"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 18,
    "unit": "linear",
    "stem": "樂樂停車場為 $24$ 小時營業，其收費方式如表(三)所示。已知阿虹某日 $10:00$ 進場停車，停了 $x$ 小時後離場，$x$ 為整數。若阿虹離場的時間介於當日的 $20:00～24:00$ 間，則他此次停車的費用為多少元？表(三)：$08:00～20:00$ 每小時 $20$ 元，該時段最多收 $100$ 元；$20:00～08:00$ 每小時 $5$ 元，該時段最多收 $30$ 元。若進場與離場時間不在同一時段，則兩時段分別計費。",
    "passage": "",
    "options": {
      "A": "$5x+30$",
      "B": "$5x+50$",
      "C": "$5x+150$",
      "D": "$5x+200$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q18-1.png",
        "alt": "表(三)：08:00 到 20:00 每小時 20 元、最多 100 元；20:00 到 08:00 每小時 5 元、最多 30 元；跨時段分別計費"
      }
    ],
    "steps": [
      {
        "t": "$10:00$ 進場、$20:00$ 到 $24:00$ 之間離場，所以日間時段停了 $10$ 小時，夜間時段停了 $x-10$ 小時，且 $0\\leq x-10\\leq 4$。"
      },
      {
        "m": "日間費用=\\min(10\\times 20,100)=100"
      },
      {
        "m": "夜間費用=(x-10)\\times 5=5x-50\\leq 20<30"
      },
      {
        "m": "總費用=100+(5x-50)=5x+50"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 19,
    "unit": "circle",
    "stem": "圖(九)為一圓形紙片，$A$、$B$、$C$ 為圓周上三點，其中 $\\overline{AC}$ 為直徑。今以 $\\overline{AB}$ 為摺線將紙片向右摺後，紙片蓋住部分的 $\\overline{AC}$，而 $\\overline{AB}$ 上與 $\\overline{AC}$ 重疊的點為 $D$，如圖(十)所示。若 $\\overset{\\frown}{BC}=35^{\\circ}$，則 $\\overset{\\frown}{AD}$ 的度數為何？",
    "passage": "",
    "options": {
      "A": "$105$",
      "B": "$110$",
      "C": "$120$",
      "D": "$145$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q19-1.png",
        "alt": "圖(十)：沿 AB 向右摺後，左側原弧為虛線，直徑 AC 為灰線，D 標在摺痕附近"
      },
      {
        "src": "assets/cap-figures/112/fig-q19-2.png",
        "alt": "圖(九)：圓上 A、B、C 三點，弦 AB 與直徑 AC"
      }
    ],
    "steps": [
      {
        "t": "$\\overline{AC}$ 為直徑，含 $B$ 的那一段半圓是 $180^{\\circ}$。"
      },
      {
        "m": "\\overset{\\frown}{AB}=180^{\\circ}-35^{\\circ}=145^{\\circ}"
      },
      {
        "t": "$D$ 在弧 $AB$ 上，沿 $\\overline{AB}$ 摺過去後落到 $\\overline{AC}$ 上。摺線兩側的夾角相等，所以 $\\angle DAB=\\angle CAB$。"
      },
      {
        "m": "\\angle CAB=\\dfrac{1}{2}\\overset{\\frown}{BC}=\\dfrac{35^{\\circ}}{2},\\quad \\angle DAB=\\dfrac{1}{2}\\overset{\\frown}{DB}"
      },
      {
        "m": "\\overset{\\frown}{DB}=35^{\\circ},\\quad \\overset{\\frown}{AD}=145^{\\circ}-35^{\\circ}=110^{\\circ}"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 20,
    "unit": "angle",
    "stem": "如圖(十一)，$\\triangle ABC$ 中，$D$ 點在 $\\overline{BC}$ 上，且 $\\overline{BD}$ 的中垂線與 $\\overline{AB}$ 相交於 $E$ 點，$\\overline{CD}$ 的中垂線與 $\\overline{AC}$ 相交於 $F$ 點。已知 $\\triangle ABC$ 的三個內角皆不相等，根據圖(十一)中標示的角，判斷下列敘述何者正確？",
    "passage": "",
    "options": {
      "A": "$\\angle 1=\\angle 3$，$\\angle 2=\\angle 4$",
      "B": "$\\angle 1=\\angle 3$，$\\angle 2\\neq\\angle 4$",
      "C": "$\\angle 1\\neq\\angle 3$，$\\angle 2=\\angle 4$",
      "D": "$\\angle 1\\neq\\angle 3$，$\\angle 2\\neq\\angle 4$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q20-1.png",
        "alt": "三角形 ABC，D 在 BC 上。BD、CD 的中垂線分別交 AB、AC 於 E、F，並連接 ED、FD。角 4 在 A，角 1 在 E，角 2 在 D，角 3 在 F"
      }
    ],
    "steps": [
      {
        "t": "$E$ 在 $\\overline{BD}$ 的中垂線上，所以 $EB=ED$，故 $\\angle EDB=\\angle EBD=\\angle ABC$。同理 $FC=FD$，故 $\\angle FDC=\\angle ACB$。"
      },
      {
        "t": "$\\overline{BC}$ 是直線，$\\angle EDB$、$\\angle 2$、$\\angle FDC$ 排成平角。$\\angle 4$ 就是 $\\angle BAC$。"
      },
      {
        "m": "\\angle 2=180^{\\circ}-\\angle ABC-\\angle ACB=\\angle BAC=\\angle 4"
      },
      {
        "t": "$\\overline{AB}$ 是直線，所以 $\\angle 1=\\angle AED=180^{\\circ}-\\angle BED=2\\angle ABC$。同理 $\\angle 3=2\\angle ACB$。"
      },
      {
        "t": "三內角都不相等，所以 $\\angle ABC\\neq\\angle ACB$，因而 $\\angle 1\\neq\\angle 3$。答案是 (C)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 21,
    "unit": "proportion",
    "stem": "有一東西向的直線吊橋橫跨溪谷，小維、阿良分別從西橋頭、東橋頭同時開始往吊橋的另一頭筆直地走過去，如圖(十二)所示。已知小維從西橋頭走了 $84$ 步，阿良從東橋頭走了 $60$ 步時，兩人在吊橋上的某點交會，且交會之後阿良再走 $70$ 步恰好走到西橋頭。若小維每步的距離相等，阿良每步的距離相等，則交會之後小維再走多少步會恰好走到東橋頭？",
    "passage": "",
    "options": {
      "A": "$46$",
      "B": "$50$",
      "C": "$60$",
      "D": "$72$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q21-1.png",
        "alt": "東西向吊橋，左為西橋頭的小維，右為東橋頭的阿良"
      }
    ],
    "steps": [
      {
        "t": "設小維每步 $v$、阿良每步 $u$。交會後阿良走到西橋頭，這段距離就是小維交會前走的距離。"
      },
      {
        "m": "70u=84v\\implies \\dfrac{v}{u}=\\dfrac{70}{84}=\\dfrac{5}{6}"
      },
      {
        "t": "小維交會後要走的距離，就是阿良交會前走的 $60u$。"
      },
      {
        "m": "步數=\\dfrac{60u}{v}=60\\times\\dfrac{6}{5}=72"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 22,
    "unit": "similar",
    "stem": "如圖(十三)，正方形 $ABCD$ 與 $\\triangle EBC$ 中，$\\overline{AD}$ 分別與 $\\overline{EB}$、$\\overline{EC}$ 相交於 $F$ 點、$G$ 點。若 $\\triangle EBG$ 的面積為 $6$，正方形 $ABCD$ 的面積為 $16$，則 $\\overline{FG}$ 與 $\\overline{BC}$ 的長度比為何？",
    "passage": "",
    "options": {
      "A": "$3:5$",
      "B": "$3:6$",
      "C": "$3:7$",
      "D": "$3:8$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q22-1.png",
        "alt": "正方形 ABCD，E 在 AD 上方。EB 交 AD 於 F，EC 交 AD 於 G，並有 BG"
      }
    ],
    "steps": [
      {
        "t": "正方形面積 $16$，邊長 $BC=4$。設 $E$ 到 $\\overline{AD}$ 的距離為 $h$。"
      },
      {
        "t": "以 $B(0,0)$、$C(4,0)$、$A(0,4)$、$E(p,4+h)$ 計算。$G$ 在 $EC$ 與 $y=4$ 的交點，坐標為 $\\left(\\dfrac{4(p+h)}{4+h},4\\right)$。"
      },
      {
        "m": "\\triangle EBG\\text{ 面積}=\\dfrac{1}{2}\\lvert 4h\\rvert=2h=6\\implies h=3"
      },
      {
        "m": "F_{x}=\\dfrac{4p}{7},\\quad G_{x}=\\dfrac{4(p+3)}{7},\\quad FG=\\dfrac{12}{7}"
      },
      {
        "m": "FG:BC=\\dfrac{12}{7}:4=3:7"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 23,
    "unit": "pyth",
    "stem": "如圖(十四)，矩形 $ABCD$ 中，$\\overline{AB}=6$，$\\overline{AD}=8$，且有一點 $P$ 從 $B$ 點沿著 $\\overline{BD}$ 往 $D$ 點移動。若過 $P$ 點作 $\\overline{AB}$ 的垂線交 $\\overline{AB}$ 於 $E$ 點，過 $P$ 點作 $\\overline{AD}$ 的垂線交 $\\overline{AD}$ 於 $F$ 點，則 $\\overline{EF}$ 的長度最小為多少？",
    "passage": "",
    "options": {
      "A": "$\\dfrac{14}{5}$",
      "B": "$\\dfrac{24}{5}$",
      "C": "$5$",
      "D": "$7$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-q23-1.png",
        "alt": "矩形 ABCD，對角線 BD。P 在 BD 上往 D 移動，E 在 AB 上且 EP 水平，F 在 AD 上且 FP 鉛直，E、F 處有直角記號"
      }
    ],
    "steps": [
      {
        "t": "由圖，$\\overline{AB}$ 是鉛直邊、$\\overline{AD}$ 是水平邊。設 $B$ 為 $(0,0)$、$D$ 為 $(8,6)$，則 $P=(8t,6t)$，$0\\leq t\\leq 1$。"
      },
      {
        "m": "E=(0,6t),\\quad F=(8t,6)"
      },
      {
        "m": "EF=\\sqrt{(8t)^{2}+(6-6t)^{2}}=\\sqrt{100t^{2}-72t+36}"
      },
      {
        "t": "二次式在 $t=\\dfrac{72}{200}=\\dfrac{9}{25}$ 最小。"
      },
      {
        "m": "100t^{2}-72t+36=100\\left(t-\\dfrac{9}{25}\\right)^{2}+\\dfrac{576}{25}"
      },
      {
        "m": "EF_{\\min}=\\sqrt{\\dfrac{576}{25}}=\\dfrac{24}{5}"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 24,
    "unit": "stats",
    "stem": "圖(十五)為某機構於 $2020$ 年繪製的四個國家 $65$ 歲以上人口占總人口百分比之折線圖，其中 $2020$ 年之後的數值為推估值。根據圖(十五)推測，下列哪一個國家從進入「高齡社會」到進入「超高齡社會」所花的時間最短？",
    "passage": "請閱讀下列敘述後，回答 $24～25$ 題。人口老化是國家人口分布向高年齡偏移的現象，許多國家已開始面臨此問題。依國際常用定義，一個國家中的 $65$ 歲以上人口占總人口的百分比為 $7\\%$ 以上(含)且未達 $14\\%$ 時稱作「高齡化社會」，$14\\%$ 以上(含)且未達 $20\\%$ 時稱作「高齡社會」，$20\\%$ 以上(含)時稱作「超高齡社會」。百分比＝百分率。",
    "options": {
      "A": "法國",
      "B": "義大利",
      "C": "美國",
      "D": "韓國"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-p24-1.png",
        "alt": "選文：高齡化社會 7% 以上未達 14%，高齡社會 14% 以上未達 20%，超高齡社會 20% 以上，並註明百分比等於百分率"
      },
      {
        "src": "assets/cap-figures/112/fig-q24-1.png",
        "alt": "1970 到 2040 年四國 65 歲以上人口占比折線圖，虛線標 7、10、14、20、30。法國灰線、義大利黑線、美國斜線、韓國淺線；韓國於 2010 年後陡升"
      }
    ],
    "steps": [
      {
        "t": "由選文，進入高齡社會是占比達到 $14\\%$，進入超高齡社會是達到 $20\\%$。"
      },
      {
        "t": "比較圖中各線從穿過 $14\\%$ 虛線到穿過 $20\\%$ 虛線的水平距離。法國、義大利較早過 $14\\%$，但到 $20\\%$ 拉得很長；美國約在 $2010$ 年代中過 $14\\%$、$2030$ 年前後才過 $20\\%$。"
      },
      {
        "t": "韓國的線最陡，約在 $2010$ 年代後期過 $14\\%$，約在 $2020$ 年代中就過 $20\\%$，兩條虛線之間的水平跨距最短。"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 112,
    "number": 25,
    "unit": "proportion",
    "stem": "已知 $2019$ 年我國進入「高齡社會」，預測 $2025$ 年會進入「超高齡社會」。假設我國 $2019$ 年與 $2025$ 年總人口數皆為 $2300$ 萬人，且 $2019$ 年我國 $65$ 歲以上人口占總人口的百分比恰好達到「高齡社會」的最低標準，則根據上述預測，關於我國 $65$ 歲以上人口數，$2025$ 年與 $2019$ 年相比至少增加了多少萬人？",
    "passage": "請閱讀下列敘述後，回答 $24～25$ 題。人口老化是國家人口分布向高年齡偏移的現象，許多國家已開始面臨此問題。依國際常用定義，一個國家中的 $65$ 歲以上人口占總人口的百分比為 $7\\%$ 以上(含)且未達 $14\\%$ 時稱作「高齡化社會」，$14\\%$ 以上(含)且未達 $20\\%$ 時稱作「高齡社會」，$20\\%$ 以上(含)時稱作「超高齡社會」。百分比＝百分率。",
    "options": {
      "A": "$138$",
      "B": "$161$",
      "C": "$322$",
      "D": "$460$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/112/fig-p24-1.png",
        "alt": "選文：高齡化社會 7% 以上未達 14%，高齡社會 14% 以上未達 20%，超高齡社會 20% 以上，並註明百分比等於百分率"
      }
    ],
    "steps": [
      {
        "t": "高齡社會的最低標準是 $14\\%$，超高齡社會是 $20\\%$ 以上。$2019$ 年恰好 $14\\%$，$2025$ 年至少 $20\\%$。"
      },
      {
        "m": "2019:2300\\times 14\\%=322\\text{（萬人）}"
      },
      {
        "m": "2025:2300\\times 20\\%=460\\text{（萬人）}"
      },
      {
        "m": "460-322=138"
      },
      {
        "t": "至少增加 $138$ 萬人，答案是 (A)。"
      }
    ]
  }
];
