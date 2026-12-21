export const ITEMS = [
  {
    "year": 109,
    "number": 1,
    "unit": "intfrac",
    "stem": "已知 $a=(-12)\\times(-23)\\times(-34)\\times(-45)$，$b=(-123)\\times(-234)\\times(-345)$，判斷下列敘述何者正確？",
    "passage": "",
    "options": {
      "A": "$a$、$b$ 皆為正數",
      "B": "$a$、$b$ 皆為負數",
      "C": "$a$ 為正數，$b$ 為負數",
      "D": "$a$ 為負數，$b$ 為正數"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "負數相乘時，負號的個數為偶數則積為正，為奇數則積為負。"
      },
      {
        "m": "a=(-12)\\times(-23)\\times(-34)\\times(-45)"
      },
      {
        "t": "$a$ 有 4 個負因數，4 是偶數，所以 $a$ 為正數。"
      },
      {
        "m": "b=(-123)\\times(-234)\\times(-345)"
      },
      {
        "t": "$b$ 有 3 個負因數，3 是奇數，所以 $b$ 為負數。"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 2,
    "unit": "exp",
    "stem": "算式 $2^{3}\\times 5^{3}$ 之值為何？",
    "passage": "",
    "options": {
      "A": "$30$",
      "B": "$90$",
      "C": "$1000$",
      "D": "$1000000$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "同指數的乘積可合併成積的次方。"
      },
      {
        "m": "2^{3}\\times 5^{3}=(2\\times 5)^{3}=10^{3}=1000"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 3,
    "unit": "prob",
    "stem": "小真煮好了 $25$ 顆湯圓，其中 $15$ 顆為芝麻湯圓，$10$ 顆為花生湯圓。已知小真想從煮好的湯圓中撈一顆，若每顆湯圓被小真撈到的機會相等，則他撈到花生湯圓的機率為何？",
    "passage": "",
    "options": {
      "A": "$\\dfrac{1}{2}$",
      "B": "$\\dfrac{2}{3}$",
      "C": "$\\dfrac{2}{5}$",
      "D": "$\\dfrac{1}{10}$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "每顆湯圓被撈到的機會相等，撈到花生湯圓的機率是花生湯圓顆數除以總顆數。"
      },
      {
        "m": "\\dfrac{10}{25}=\\dfrac{2}{5}"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 4,
    "unit": "surdop",
    "stem": "算式 $\\sqrt{2}\\times(\\sqrt{48}-\\sqrt{12})$ 之值為何？",
    "passage": "",
    "options": {
      "A": "$6\\sqrt{2}$",
      "B": "$2\\sqrt{6}$",
      "C": "$2\\sqrt{21}$",
      "D": "$4\\sqrt{6}-2\\sqrt{3}$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "先把根號內的平方因數提出。"
      },
      {
        "m": "\\sqrt{48}=\\sqrt{16\\times 3}=4\\sqrt{3}"
      },
      {
        "m": "\\sqrt{12}=\\sqrt{4\\times 3}=2\\sqrt{3}"
      },
      {
        "m": "\\sqrt{48}-\\sqrt{12}=4\\sqrt{3}-2\\sqrt{3}=2\\sqrt{3}"
      },
      {
        "m": "\\sqrt{2}\\times 2\\sqrt{3}=2\\sqrt{6}"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 5,
    "unit": "angle",
    "stem": "如圖(一)，平行四邊形 $ABCD$ 中，$\\angle A=100^{\\circ}$。若 $\\angle ABD:\\angle DBC=3:2$，則 $\\angle DBC$ 的度數為何？",
    "passage": "",
    "options": {
      "A": "$32$",
      "B": "$40$",
      "C": "$48$",
      "D": "$60$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q05-1.png",
        "alt": "平行四邊形 ABCD，A、D 在上，B、C 在下，對角線為 BD。"
      }
    ],
    "steps": [
      {
        "t": "平行四邊形的鄰角互補，所以 $\\angle ABC=180^{\\circ}-100^{\\circ}=80^{\\circ}$。"
      },
      {
        "t": "$\\angle ABD$ 與 $\\angle DBC$ 的比是 $3:2$，兩者合成 $\\angle ABC$。"
      },
      {
        "m": "\\angle DBC=80^{\\circ}\\times\\dfrac{2}{3+2}=80^{\\circ}\\times\\dfrac{2}{5}=32^{\\circ}"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 6,
    "unit": "numline",
    "stem": "圖(二)數線上的 $A$、$B$、$C$ 三點所表示的數分別為 $a$、$b$、$c$，且原點為 $O$。根據圖中各點位置，判斷下列四個式子的值何者最大？",
    "passage": "",
    "options": {
      "A": "$\\lvert a\\rvert+\\lvert b\\rvert$",
      "B": "$\\lvert a\\rvert+\\lvert c\\rvert$",
      "C": "$\\lvert a-c\\rvert$",
      "D": "$\\lvert b-c\\rvert$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q06-1.png",
        "alt": "數線箭頭向右，由左至右為點 B（下方標 b）、C（下方標 c）、原點 O、A（下方標 a）。圖上方殘留題幹「大？」。"
      }
    ],
    "steps": [
      {
        "t": "數線由左到右是 $B$、$C$、$O$、$A$，所以 $b\\lt c\\lt 0\\lt a$。"
      },
      {
        "m": "\\lvert a\\rvert+\\lvert b\\rvert=a-b"
      },
      {
        "m": "\\lvert a\\rvert+\\lvert c\\rvert=a-c"
      },
      {
        "m": "\\lvert a-c\\rvert=a-c"
      },
      {
        "m": "\\lvert b-c\\rvert=c-b"
      },
      {
        "t": "因為 $b\\lt c$，所以 $-b\\gt -c$，故 $a-b\\gt a-c$。又 $a\\gt c$，所以 $a-b\\gt c-b$。四式中最大的是 $\\lvert a\\rvert+\\lvert b\\rvert$。"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 7,
    "unit": "poly",
    "stem": "計算 $2x^{2}-3$ 除以 $x+1$ 後，得商式和餘式分別為何？",
    "passage": "",
    "options": {
      "A": "商式為 $2$，餘式為 $-5$",
      "B": "商式為 $2x-5$，餘式為 $5$",
      "C": "商式為 $2x+2$，餘式為 $-1$",
      "D": "商式為 $2x-2$，餘式為 $-1$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "用直式除法：$2x^{2}+0x-3$ 除以 $x+1$。"
      },
      {
        "m": "2x^{2}+0x-3=(x+1)(2x-2)-1"
      },
      {
        "t": "展開檢查：$(x+1)(2x-2)-1=2x^{2}-2-1=2x^{2}-3$，商式為 $2x-2$，餘式為 $-1$。"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 8,
    "unit": "gcf",
    "stem": "下列何者可表示成兩個質數的乘積？",
    "passage": "",
    "options": {
      "A": "$81$",
      "B": "$82$",
      "C": "$83$",
      "D": "$84$"
    },
    "answer": "B",
    "figures": [],
    "steps": [
      {
        "t": "兩個質數的乘積是恰好兩個質因數（可相同）的數。逐一分解。"
      },
      {
        "m": "81=3^{4}=3\\times 27"
      },
      {
        "t": "$27$ 不是質數，$81$ 也不成兩個質數相乘。"
      },
      {
        "m": "82=2\\times 41"
      },
      {
        "t": "$2$ 與 $41$ 都是質數，所以 $82$ 可以。"
      },
      {
        "t": "$83$ 本身是質數，不是兩個質數的乘積。$84=2^{2}\\times 3\\times 7$，任一種兩數分解都至少有一個合數。"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 9,
    "unit": "coord",
    "stem": "已知小薇住家的西方 $100$ 公尺處為車站，住家的北方 $200$ 公尺處為學校，且從學校往東方走 $100$ 公尺，再往南方走 $400$ 公尺可到達公園。若小薇將住家、車站、學校分別標示在坐標平面上的 $(2,0)$、$(0,0)$、$(2,4)$ 三點，則公園應標示在此坐標平面上的哪一點？",
    "passage": "",
    "options": {
      "A": "$(4,-4)$",
      "B": "$(4,12)$",
      "C": "$(0,-4)$",
      "D": "$(0,12)$"
    },
    "answer": "A",
    "figures": [],
    "steps": [
      {
        "t": "住家 $(2,0)$、車站 $(0,0)$。車站在住家西方 $100$ 公尺，所以正 $x$ 方向是東方，每 $2$ 個單位是 $100$ 公尺，也就是 $1$ 單位為 $50$ 公尺。學校在住家北方 $200$ 公尺，是往上 $4$ 單位，對應 $(2,4)$，所以正 $y$ 方向是北方。"
      },
      {
        "t": "公園在學校東方 $100$ 公尺（$+2$）、再南方 $400$ 公尺（$-8$）。"
      },
      {
        "m": "(2,4)+(2,0)=(4,4)"
      },
      {
        "m": "(4,4)+(0,-8)=(4,-4)"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 10,
    "unit": "quad",
    "stem": "若一元二次方程式 $5(x-4)^{2}=125$ 的解為 $a$、$b$，且 $a\\gt b$，則 $2a+b$ 之值為何？",
    "passage": "",
    "options": {
      "A": "$-7$",
      "B": "$-1$",
      "C": "$11$",
      "D": "$17$"
    },
    "answer": "D",
    "figures": [],
    "steps": [
      {
        "t": "兩邊同除以 $5$。"
      },
      {
        "m": "(x-4)^{2}=25"
      },
      {
        "m": "x-4=5\\quad\\text{或}\\quad x-4=-5"
      },
      {
        "m": "x=9\\quad\\text{或}\\quad x=-1"
      },
      {
        "t": "因為 $a\\gt b$，所以 $a=9$、$b=-1$。"
      },
      {
        "m": "2a+b=2\\times 9+(-1)=17"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 11,
    "unit": "linefn",
    "stem": "圖(三)的坐標平面上有 $A$、$B$、$C$、$D$ 四點，其中恰有三點在函數 $y=px+q$ 的圖形上，且 $p$、$q$ 為兩數。根據圖中四點的位置，判斷下列哪一點不在函數 $y=px+q$ 的圖形上？",
    "passage": "",
    "options": {
      "A": "$A$",
      "B": "$B$",
      "C": "$C$",
      "D": "$D$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q11-1.png",
        "alt": "坐標平面：A 在第一象限靠近 y 軸且較高，C 在 A 的右下方，D 在正 x 軸上，B 在 C 右側、仍在 x 軸上方。"
      }
    ],
    "steps": [
      {
        "t": "直線 $y=px+q$ 由斜率與截距決定，恰有三點共線。圖上 $A$ 在第一象限、靠近 $y$ 軸且位置最高，$C$ 在 $A$ 的右下方，$D$ 在正 $x$ 軸上，三點連成同一條向右下降的直線。"
      },
      {
        "t": "$B$ 在 $C$ 的右側、高度仍在 $x$ 軸上方。直線 $ACD$ 延伸到 $B$ 的橫坐標時已落到 $x$ 軸下方，所以 $B$ 不在這條直線上。"
      },
      {
        "t": "因此不在函數圖形上的是 $B$，答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 12,
    "unit": "circle",
    "stem": "圖(四)表示平面上 $A$、$B$ 兩點與直線 $L$ 的位置關係，其中 $B$ 點在 $L$ 上。若有一動點 $P$ 從 $A$ 點開始移動，移動過程中與 $B$ 點的距離保持不變，則下列關於 $P$ 點移動路徑的敘述，何者正確？",
    "passage": "",
    "options": {
      "A": "在與直線 $L$ 平行且通過 $A$ 點的直線上",
      "B": "在與直線 $L$ 垂直且通過 $A$ 點的直線上",
      "C": "在以 $B$ 點為圓心且通過 $A$ 點的圓上",
      "D": "在以 $\\overline{AB}$ 為直徑的圓上"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q12-1.png",
        "alt": "水平直線 L，點 B 在直線上，點 A 在直線上方。"
      }
    ],
    "steps": [
      {
        "t": "動點 $P$ 從 $A$ 出發，且移動中 $PB$ 的長度始終等於開始時的 $AB$。"
      },
      {
        "t": "到定點 $B$ 的距離保持不變的點，軌跡是以 $B$ 為圓心、半徑為 $AB$ 的圓，此圓通過 $A$。"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 13,
    "unit": "stats",
    "stem": "圖(五)為甲班 $36$ 名學生參加投籃測驗的投進球數長條圖。判斷甲班學生中，有多少人的投進球數小於該班學生投進球數的中位數？",
    "passage": "",
    "options": {
      "A": "$10$",
      "B": "$14$",
      "C": "$17$",
      "D": "$18$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q13-1.png",
        "alt": "投進球數長條圖，橫軸 0 到 6 球，縱軸次數 0 到 8 人。各球數人數為 0 球 2 人、1 球 3 人、2 球 5 人、3 球 4 人、4 球 6 人、5 球 8 人、6 球 8 人。"
      }
    ],
    "steps": [
      {
        "t": "長條圖的人數為：投進 $0$ 球有 $2$ 人，$1$ 球 $3$ 人，$2$ 球 $5$ 人，$3$ 球 $4$ 人，$4$ 球 $6$ 人，$5$ 球 $8$ 人，$6$ 球 $8$ 人。合計 $2+3+5+4+6+8+8=36$。"
      },
      {
        "t": "$36$ 人的中位數是由小到大第 $18$ 與第 $19$ 個資料的平均。累積到 $3$ 球共 $14$ 人，第 $15$ 到第 $20$ 人都是 $4$ 球，所以第 $18$、第 $19$ 個都是 $4$，中位數是 $4$。"
      },
      {
        "t": "投進球數小於 $4$ 的是 $0$、$1$、$2$、$3$ 球。"
      },
      {
        "m": "2+3+5+4=14"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 14,
    "unit": "proportion",
    "stem": "圖(六)為朵朵披薩屋的公告。若一個夏威夷披薩調漲前的售價為 $x$ 元，則會員購買一個夏威夷披薩的花費，公告前後相差多少元？",
    "passage": "",
    "options": {
      "A": "$0.05x$",
      "B": "$0.09x$",
      "C": "$0.14x$",
      "D": "$0.15x$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q14-1.png",
        "alt": "朵朵披薩屋公告：因近期食材成本提高，故即日起，1. 披薩售價皆調漲 10%。2. 會員結帳優惠從打八五折調整為打九折。圖下方有麵粉袋、番茄等食材。"
      }
    ],
    "steps": [
      {
        "t": "公告寫著：披薩售價皆調漲 $10\\%$，會員結帳優惠從打八五折調整為打九折。"
      },
      {
        "t": "調漲前，會員付 $85\\%$。"
      },
      {
        "m": "0.85x"
      },
      {
        "t": "調漲後售價為 $1.1x$，會員再打九折。"
      },
      {
        "m": "1.1x\\times 0.9=0.99x"
      },
      {
        "m": "0.99x-0.85x=0.14x"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 15,
    "unit": "area",
    "stem": "平行四邊形 $ABCD$ 中，$E$ 點在 $\\overline{BC}$ 上，$P$、$Q$ 兩點在 $\\overline{AD}$ 上，其位置如圖(七)所示。若 $\\overline{PB}$ 與 $\\overline{AE}$ 相交於 $R$ 點，$\\overline{QB}$ 與 $\\overline{AE}$ 相交於 $S$ 點，則下列三角形面積的大小關係，何者正確？",
    "passage": "",
    "options": {
      "A": "$\\triangle PBE\\gt\\triangle QBE$，$\\triangle PRE\\gt\\triangle QSE$",
      "B": "$\\triangle PBE\\lt\\triangle QBE$，$\\triangle PRE\\lt\\triangle QSE$",
      "C": "$\\triangle PBE=\\triangle QBE$，$\\triangle PRE\\gt\\triangle QSE$",
      "D": "$\\triangle PBE=\\triangle QBE$，$\\triangle PRE\\lt\\triangle QSE$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q15-1.png",
        "alt": "平行四邊形 ABCD，上邊由左至右為 A、P、Q、D，下邊由左至右為 B、E、C。已畫出線段 AE，P 在 Q 左側，E 較靠近 B。"
      }
    ],
    "steps": [
      {
        "t": "平行四邊形中 $\\overline{AD}\\parallel\\overline{BC}$。$P$、$Q$ 都在 $\\overline{AD}$ 上，對底邊 $\\overline{BE}$ 的高相同，所以 $\\triangle PBE$ 與 $\\triangle QBE$ 等底等高，面積相等。"
      },
      {
        "t": "面積比在仿射變換下不變。把圖化成 $B=(0,0)$、$C=(1,0)$、$A=(0,1)$、$D=(1,1)$。圖中 $Q$ 在 $P$ 右側，設 $P=(p,1)$、$Q=(q,1)$，$0\\lt p\\lt q\\lt 1$，且 $E=(e,0)$，$0\\lt e\\lt 1$。"
      },
      {
        "m": "R=\\left(\\dfrac{ep}{p+e},\\dfrac{e}{p+e}\\right)"
      },
      {
        "m": "S=\\left(\\dfrac{eq}{q+e},\\dfrac{e}{q+e}\\right)"
      },
      {
        "m": "\\triangle PRE=\\dfrac{1}{2}\\cdot\\dfrac{ep}{p+e}"
      },
      {
        "m": "\\triangle QSE=\\dfrac{1}{2}\\cdot\\dfrac{eq}{q+e}"
      },
      {
        "t": "函數 $t/(t+e)$ 在 $t\\gt 0$ 時遞增，而 $q\\gt p$，所以 $\\triangle QSE\\gt\\triangle PRE$。"
      },
      {
        "t": "因此 $\\triangle PBE=\\triangle QBE$ 且 $\\triangle PRE\\lt\\triangle QSE$，答案是 (D)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 16,
    "unit": "proportion",
    "stem": "中秋節時阿柚製作的廣式月餅、蛋黃酥、鳳梨酥的數量比為 $2:1:3$，其中只有製作廣式月餅和蛋黃酥時使用鹹蛋黃。若阿柚製作每個廣式月餅時使用 $2$ 顆鹹蛋黃，製作每個蛋黃酥時使用 $1$ 顆鹹蛋黃，且總共使用 $120$ 顆鹹蛋黃，則他製作了幾個鳳梨酥？",
    "passage": "",
    "options": {
      "A": "$45$",
      "B": "$60$",
      "C": "$72$",
      "D": "$120$"
    },
    "answer": "C",
    "figures": [],
    "steps": [
      {
        "t": "設廣式月餅、蛋黃酥、鳳梨酥各有 $2k$、$k$、$3k$ 個。"
      },
      {
        "m": "2\\times(2k)+1\\times k=5k=120"
      },
      {
        "m": "k=24"
      },
      {
        "m": "3k=72"
      },
      {
        "t": "鳳梨酥有 $72$ 個。因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 17,
    "unit": "pyth",
    "stem": "如圖(八)，$P$ 點為矩形 $ABCD$ 兩對角線的交點，將 $P$ 點分別以 $\\overline{AD}$、$\\overline{BC}$ 為對稱軸畫出對稱點 $Q$、$R$，形成六邊形 $QABRCD$。若 $\\overline{AB}=2$，$\\overline{AD}=4$，則六邊形 $QABRCD$ 的周長為何？",
    "passage": "",
    "options": {
      "A": "$12$",
      "B": "$4+2\\sqrt{6}$",
      "C": "$4+4\\sqrt{3}$",
      "D": "$4+4\\sqrt{5}$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q17-1.png",
        "alt": "矩形 ABCD，A、D 在上，B、C 在下，中心為 P。Q 在 AD 上方，R 在 BC 下方，連成六邊形 QABRCD。"
      }
    ],
    "steps": [
      {
        "t": "圖中 $A$、$D$ 在上，$B$、$C$ 在下。令 $B=(0,0)$、$C=(4,0)$、$A=(0,2)$、$D=(4,2)$，則 $\\overline{AB}=2$、$\\overline{AD}=4$。對角線交點 $P=(2,1)$。"
      },
      {
        "t": "$Q$ 是 $P$ 對 $\\overline{AD}$（直線 $y=2$）的對稱點，$R$ 是 $P$ 對 $\\overline{BC}$（直線 $y=0$）的對稱點。"
      },
      {
        "m": "Q=(2,3),\\quad R=(2,-1)"
      },
      {
        "t": "六邊形依序是 $Q$-$A$-$B$-$R$-$C$-$D$。"
      },
      {
        "m": "QA=\\sqrt{(2-0)^{2}+(3-2)^{2}}=\\sqrt{5}"
      },
      {
        "m": "AB=2,\\quad BR=\\sqrt{5},\\quad RC=\\sqrt{5},\\quad CD=2,\\quad DQ=\\sqrt{5}"
      },
      {
        "m": "QA+AB+BR+RC+CD+DQ=4\\sqrt{5}+4"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 18,
    "unit": "ineq",
    "stem": "圖(九)為小麗和小歐依序進入電梯時，電梯因超重而警示音響起的過程，且過程中沒有其他人進出。已知當電梯乘載的重量超過 $300$ 公斤時警示音會響起，且小麗、小歐的重量分別為 $50$ 公斤、$70$ 公斤。若小麗進入電梯前，電梯內已乘載的重量為 $x$ 公斤，則所有滿足題意的 $x$ 可用下列哪一個不等式表示？",
    "passage": "",
    "options": {
      "A": "$180\\lt x\\leq 250$",
      "B": "$180\\lt x\\leq 300$",
      "C": "$230\\lt x\\leq 250$",
      "D": "$230\\lt x\\leq 300$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q18-1.png",
        "alt": "三格電梯漫畫。第一格小麗與小歐都在電梯外，梯內已有乘客，顯示樓層 2，無警示音。第二格小麗已進入，小歐正走入，無警示音。第三格兩人都在梯內，出現「嗶」。圖上方殘留題幹一行。"
      }
    ],
    "steps": [
      {
        "t": "圖(九)三格依序是：小麗、小歐都還在電梯外，沒有警示音；小麗已進入、小歐尚未進入，沒有警示音；兩人都進入後響起「嗶」。重量超過 $300$ 公斤才響。"
      },
      {
        "t": "小麗進入後仍未超重，小歐再進入才超重。"
      },
      {
        "m": "x+50\\leq 300"
      },
      {
        "m": "x+50+70\\gt 300"
      },
      {
        "m": "x\\leq 250"
      },
      {
        "m": "x\\gt 180"
      },
      {
        "m": "180\\lt x\\leq 250"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 19,
    "unit": "circle",
    "stem": "圓上有 $A$、$B$、$C$、$D$ 四點，其位置如圖(十)所示，其中 $\\overline{AC}$ 與 $\\overline{BD}$ 相交於 $E$ 點，且 $AB=BC$。根據圖中標示的角度，判斷下列四條線段何者的長度最長？",
    "passage": "",
    "options": {
      "A": "$\\overline{AE}$",
      "B": "$\\overline{BE}$",
      "C": "$\\overline{CE}$",
      "D": "$\\overline{DE}$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q19-1.png",
        "alt": "圓上 A 在頂、B 在左、C 在底、D 在右。鉛直弦 AC 與水平弦 BD 交於 E，並有弦 AB、BC、CD。∠ABD=44°，∠DBC=42°。"
      }
    ],
    "steps": [
      {
        "t": "圖中 $\\angle ABD=44^{\\circ}$、$\\angle DBC=42^{\\circ}$，所以 $\\angle ABC=86^{\\circ}$。又 $AB=BC$，故 $\\triangle ABC$ 的兩底角相等。"
      },
      {
        "m": "\\angle BAC=\\angle BCA=\\dfrac{180^{\\circ}-86^{\\circ}}{2}=47^{\\circ}"
      },
      {
        "t": "在 $\\triangle ABE$ 中，$\\angle BAE=47^{\\circ}$、$\\angle ABE=44^{\\circ}$，所以 $\\angle AEB=89^{\\circ}$。在 $\\triangle CBE$ 中，$\\angle BCE=47^{\\circ}$、$\\angle CBE=42^{\\circ}$，所以 $\\angle BEC=91^{\\circ}$。"
      },
      {
        "t": "設 $AB=BC$。圓周角 $\\angle ACB=47^{\\circ}$ 所對弧 $AB$ 為 $94^{\\circ}$，$\\angle DBC=42^{\\circ}$ 所對弧 $DC$ 為 $84^{\\circ}$。正弦定理中 $\\sin 89^{\\circ}=\\sin 91^{\\circ}$。"
      },
      {
        "m": "BE=AB\\cdot\\dfrac{\\sin 47^{\\circ}}{\\sin 89^{\\circ}}"
      },
      {
        "m": "AE=AB\\cdot\\dfrac{\\sin 44^{\\circ}}{\\sin 89^{\\circ}}"
      },
      {
        "m": "CE=AB\\cdot\\dfrac{\\sin 42^{\\circ}}{\\sin 89^{\\circ}}"
      },
      {
        "t": "因為 $\\sin 47^{\\circ}\\gt\\sin 44^{\\circ}\\gt\\sin 42^{\\circ}$，所以 $BE\\gt AE\\gt CE$。"
      },
      {
        "t": "$\\angle ADB$ 是圓周角，所對弧 $AB$ 為 $94^{\\circ}$，故 $\\angle ADE=47^{\\circ}$。$\\angle DAC$ 所對弧 $DC$ 為 $84^{\\circ}$，故 $\\angle DAE=42^{\\circ}$。在 $\\triangle ADE$ 中由正弦定理得 $DE$ 比 $AE$ 短。"
      },
      {
        "m": "DE=AE\\cdot\\dfrac{\\sin 42^{\\circ}}{\\sin 47^{\\circ}}\\lt AE\\lt BE"
      },
      {
        "t": "因此四條線段中 $\\overline{BE}$ 最長。答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 20,
    "unit": "pyth",
    "stem": "圖(十一)的正三角形 $ABC$ 與正方形 $CDEF$ 中，$B$、$C$、$D$ 三點共線，且 $\\overline{AC}=10$，$\\overline{CF}=8$。若有一動點 $P$ 沿著 $\\overline{CA}$ 由 $C$ 往 $A$ 移動，則 $\\overline{FP}$ 的長度最小為多少？",
    "passage": "",
    "options": {
      "A": "$4$",
      "B": "$5$",
      "C": "$4\\sqrt{3}$",
      "D": "$5\\sqrt{3}$"
    },
    "answer": "A",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q20-1.png",
        "alt": "底邊 B、C、D 共線。左側正三角形 ABC，右側正方形 CDEF（F 在 C 正上方）。P 在 CA 上，箭頭由 C 指向 A。"
      }
    ],
    "steps": [
      {
        "t": "令 $C=(0,0)$、$D=(8,0)$、$F=(0,8)$，正方形邊長為 $8$。正三角形邊長為 $10$，$B$、$C$、$D$ 共線且三角形在直線上方，所以 $B=(-10,0)$，$A$ 在由 $CB$ 逆時針 $60^{\\circ}$ 的方向。"
      },
      {
        "m": "A=\\left(10\\cos 120^{\\circ},10\\sin 120^{\\circ}\\right)=(-5,5\\sqrt{3})"
      },
      {
        "t": "直線 $CA$ 通過原點與 $A$，方程式為 $\\sqrt{3}\\,x+y=0$。$F$ 到這條直線的距離就是 $\\overline{FP}$ 的最小值，且垂足落在 $\\overline{CA}$ 上。"
      },
      {
        "m": "\\dfrac{\\lvert\\sqrt{3}\\cdot 0+8\\rvert}{\\sqrt{3+1}}=\\dfrac{8}{2}=4"
      },
      {
        "t": "因此答案是 (A)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 21,
    "unit": "quadfn",
    "stem": "坐標平面上有一水平線 $L$ 與二次函數 $y=a(x+7)^{2}-10$ 的圖形，其中 $a$ 為一正數，且 $L$ 與二次函數圖形相交於 $A$、$C$ 兩點，與 $y$ 軸相交於 $B$ 點，其位置如圖(十二)所示。若 $\\overline{AB}:\\overline{BC}=5:1$，則 $\\overline{AC}$ 的長度為何？",
    "passage": "",
    "options": {
      "A": "$17$",
      "B": "$19$",
      "C": "$21$",
      "D": "$24$"
    },
    "answer": "C",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q21-1.png",
        "alt": "開口向上的拋物線，頂點在第四象限。水平線 L 交拋物線於左側 A、右側 C，並交 y 軸於 B；x 軸在 L 下方。圖上方殘留題幹文字。"
      },
      {
        "src": "assets/cap-figures/109/fig-q21-2.png",
        "alt": "同一拋物線的上半部：水平線 L 上有 A、B、C，B 在 y 軸上，C 在 y 軸右側，x 軸穿過拋物線。拋物線底部被裁掉。"
      }
    ],
    "steps": [
      {
        "t": "拋物線 $y=a(x+7)^{2}-10$ 的對稱軸是 $x=-7$，開口向上。$A$、$C$ 等高，所以關於 $x=-7$ 對稱。圖中 $A$ 在 $y$ 軸左側、$C$ 在 $y$ 軸右側，$B$ 是 $L$ 與 $y$ 軸的交點。"
      },
      {
        "t": "設 $A$、$C$ 的橫坐標為 $-7-d$ 與 $-7+d$，且 $d\\gt 7$，則 $\\overline{AC}=2d$。"
      },
      {
        "m": "\\overline{AB}=7+d"
      },
      {
        "m": "\\overline{BC}=d-7"
      },
      {
        "m": "\\dfrac{7+d}{d-7}=\\dfrac{5}{1}"
      },
      {
        "m": "7+d=5(d-7)"
      },
      {
        "m": "42=4d"
      },
      {
        "m": "d=\\dfrac{21}{2}"
      },
      {
        "m": "\\overline{AC}=2d=21"
      },
      {
        "t": "因此答案是 (C)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 22,
    "unit": "angle",
    "stem": "如圖(十三)，直線 $L$ 將正九邊形 $ABCDEFGHI$ 分割成兩個區域，且分別與 $\\overline{AB}$、$\\overline{EF}$ 相交於 $P$ 點、$Q$ 點。若 $\\angle APQ$ 的外角為 $75^{\\circ}$，則 $\\angle PQE$ 的度數為何？",
    "passage": "",
    "options": {
      "A": "$75$",
      "B": "$85$",
      "C": "$95$",
      "D": "$105$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q22-1.png",
        "alt": "正九邊形 ABCDEFGHI。直線 L 由左上進入，交 AB 於 P、交 EF 於 Q，並向右下伸出。"
      }
    ],
    "steps": [
      {
        "t": "正九邊形的一個內角是 $\\dfrac{(9-2)\\times 180^{\\circ}}{9}=140^{\\circ}$。$\\angle APQ$ 的外角是它的鄰補角 $\\angle BPQ$，所以 $\\angle BPQ=75^{\\circ}$。"
      },
      {
        "t": "考慮六邊形 $PBCDEQ$。$B$、$C$、$D$、$E$ 的內角都是正九邊形的內角 $140^{\\circ}$，$P$ 處內角是 $75^{\\circ}$，$Q$ 處內角就是 $\\angle PQE$。"
      },
      {
        "m": "(6-2)\\times 180^{\\circ}=720^{\\circ}"
      },
      {
        "m": "\\angle PQE=720^{\\circ}-75^{\\circ}-4\\times 140^{\\circ}=85^{\\circ}"
      },
      {
        "t": "因此答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 23,
    "unit": "linear",
    "stem": "已知有若干片相同的拼圖，其形狀如圖(十四)所示，且拼圖依同方向排列時可緊密拼成一列，此時底部可與直線貼齊。當 $4$ 片拼圖緊密拼成一列時長度為 $23$ 公分，如圖(十五)所示。當 $10$ 片拼圖緊密拼成一列時長度為 $56$ 公分，如圖(十六)所示。求圖(十四)中的拼圖長度為多少公分？",
    "passage": "",
    "options": {
      "A": "$5.5$",
      "B": "$5.6$",
      "C": "$5.75$",
      "D": "$6.5$"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q23-1.png",
        "alt": "單片拼圖，左側內凹、右側外凸，上下也有凸起與凹陷。左右虛線之間標示「長度」。圖緣殘留題幹文字。"
      },
      {
        "src": "assets/cap-figures/109/fig-q23-2.png",
        "alt": "4 片相同拼圖同向緊密排成一列，底部貼齊水平線，整列長度標為 23 公分。"
      },
      {
        "src": "assets/cap-figures/109/fig-q23-3.png",
        "alt": "10 片拼圖同向緊密排成一列，中間以刪節號省略，底部貼齊水平線，整列長度標為 56 公分。"
      }
    ],
    "steps": [
      {
        "t": "圖(十四)的長度 $x$ 含右側凸出的接榫。拼合時，前一片的接榫嵌入下一片左側的凹槽，每多接一片就重疊一段長度 $d$。"
      },
      {
        "t": "$n$ 片緊密排列的長度是 $nx-(n-1)d$。"
      },
      {
        "m": "4x-3d=23"
      },
      {
        "m": "10x-9d=56"
      },
      {
        "t": "第一式乘以 $3$ 再減第二式。"
      },
      {
        "m": "12x-9d=69"
      },
      {
        "m": "(12x-9d)-(10x-9d)=69-56"
      },
      {
        "m": "2x=13"
      },
      {
        "m": "x=6.5"
      },
      {
        "t": "代回得 $d=1$，且 $10\\times 6.5-9\\times 1=56$，符合。因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 24,
    "unit": "similar",
    "stem": "圖(十七)為三角形紙片 $ABC$，其中 $D$ 點和 $E$ 點將 $\\overline{AB}$ 分成三等分，$F$ 點為 $\\overline{DE}$ 中點。若小慕從 $\\overline{AB}$ 上的一點 $P$，沿著與直線 $BC$ 平行的方向將紙片剪開後，剪下的小三角形紙片面積為 $\\triangle ABC$ 的 $\\dfrac{1}{3}$，則下列關於 $P$ 點位置的敘述，何者正確？",
    "passage": "",
    "options": {
      "A": "與 $D$ 點重合",
      "B": "與 $E$ 點重合",
      "C": "在 $\\overline{DF}$ 上，但不與 $D$ 點也不與 $F$ 點重合",
      "D": "在 $\\overline{FE}$ 上，但不與 $F$ 點也不與 $E$ 點重合"
    },
    "answer": "D",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q24-1.png",
        "alt": "三角形 ABC，A 在上、B 在左下、C 在右下。AB 上由 A 往 B 依序為 D、F、E。左側有一把剪刀。"
      }
    ],
    "steps": [
      {
        "t": "沿過 $P$ 且平行 $BC$ 的直線剪下的小三角形，是以 $A$ 為頂點、與 $\\triangle ABC$ 相似的三角形。面積比是對應邊長比的平方。"
      },
      {
        "m": "\\left(\\dfrac{AP}{AB}\\right)^{2}=\\dfrac{1}{3}"
      },
      {
        "m": "\\dfrac{AP}{AB}=\\sqrt{\\dfrac{1}{3}}"
      },
      {
        "t": "由 $A$ 到 $B$，$D$、$E$ 三等分 $\\overline{AB}$，所以 $AD:DE:EB=1:1:1$。$F$ 是 $\\overline{DE}$ 中點。以 $AB$ 為 $1$，則 $D$ 在 $\\dfrac{1}{3}$、$F$ 在 $\\dfrac{1}{2}$、$E$ 在 $\\dfrac{2}{3}$。"
      },
      {
        "t": "比較平方：$\\left(\\dfrac{1}{2}\\right)^{2}=\\dfrac{1}{4}\\lt\\dfrac{1}{3}$，且 $\\left(\\dfrac{2}{3}\\right)^{2}=\\dfrac{4}{9}\\gt\\dfrac{1}{3}$，所以 $\\dfrac{1}{2}\\lt\\sqrt{\\dfrac{1}{3}}\\lt\\dfrac{2}{3}$。$P$ 在 $\\overline{FE}$ 上，且不與 $F$、$E$ 重合。"
      },
      {
        "t": "因此答案是 (D)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 25,
    "unit": "linear",
    "stem": "圖(十八)為有春蛋糕店的價目表，阿凱原本拿了 $4$ 個蛋糕去結帳，結帳時發現該店正在舉辦優惠活動，優惠方式為每買 $5$ 個蛋糕，其中 $1$ 個價格最低的蛋糕免費，因此阿凱後來多買了 $1$ 個黑櫻桃蛋糕。若阿凱原本的結帳金額為 $x$ 元，後來的結帳金額為 $y$ 元，則 $x$ 與 $y$ 的關係式不可能為下列何者？",
    "passage": "",
    "options": {
      "A": "$y=x$",
      "B": "$y=x+5$",
      "C": "$y=x+10$",
      "D": "$y=x+15$"
    },
    "answer": "B",
    "figures": [
      {
        "src": "assets/cap-figures/109/fig-q25-1.png",
        "alt": "有春蛋糕店價目表。蛋糕種類與每個價格：伯爵茶蛋糕 40 元、鮮奶捲蛋糕 45 元、濃起司蛋糕 45 元、黑櫻桃蛋糕 55 元、水果派蛋糕 60 元、千層派蛋糕 70 元。右側有蛋糕插圖。圖上方殘留題幹一行。"
      }
    ],
    "steps": [
      {
        "t": "價目表每個價格是：伯爵茶蛋糕 $40$ 元、鮮奶捲蛋糕 $45$ 元、濃起司蛋糕 $45$ 元、黑櫻桃蛋糕 $55$ 元、水果派蛋糕 $60$ 元、千層派蛋糕 $70$ 元。"
      },
      {
        "t": "原本 $4$ 個蛋糕付 $x$ 元。多買 $1$ 個 $55$ 元的黑櫻桃蛋糕後共 $5$ 個，其中最便宜的 $1$ 個免費。"
      },
      {
        "m": "y=x+55-m"
      },
      {
        "t": "這 $5$ 個裡一定有黑櫻桃蛋糕，所以最低價 $m$ 不會超過 $55$，而且只能是價目上的 $40$、$45$ 或 $55$。"
      },
      {
        "m": "55-40=15"
      },
      {
        "m": "55-45=10"
      },
      {
        "m": "55-55=0"
      },
      {
        "t": "因此 $y$ 可以是 $x$、$x+10$ 或 $x+15$，不會是 $x+5$。答案是 (B)。"
      }
    ]
  },
  {
    "year": 109,
    "number": 26,
    "unit": "center",
    "stem": "如圖(十九)，銳角三角形 $ABC$ 中，$O$ 點為 $\\overline{AB}$ 中點。甲、乙兩人想在 $\\overline{AC}$ 上找一點 $P$，使得 $\\triangle ABP$ 的外心為 $O$，其作法分別如下：(甲) 作過 $B$ 且與 $\\overline{AC}$ 垂直的直線，交 $\\overline{AC}$ 於 $P$ 點，則 $P$ 即為所求。(乙) 以 $O$ 為圓心，$\\overline{OA}$ 長為半徑畫弧，交 $\\overline{AC}$ 於 $P$ 點，則 $P$ 即為所求。對於甲、乙兩人的作法，下列判斷何者正確？",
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
        "src": "assets/cap-figures/109/fig-q26-1.png",
        "alt": "銳角三角形 ABC，A 在左、B 在右、C 在上。O 是 AB 的中點。"
      }
    ],
    "steps": [
      {
        "t": "外心是到三角形三頂點距離相等的點。$O$ 是 $\\overline{AB}$ 中點，所以 $OA=OB$。只要再有 $OP=OA$，而且 $P$ 在 $\\overline{AC}$ 上，$O$ 就是 $\\triangle ABP$ 的外心。"
      },
      {
        "t": "甲作過 $B$ 且垂直 $\\overline{AC}$ 的直線，垂足 $P$ 在 $\\overline{AC}$ 上。銳角三角形的高足落在對邊內部，所以 $P$ 在 $A$、$C$ 之間，且 $\\angle APB=90^{\\circ}$。直角三角形的外心是斜邊中點，斜邊是 $\\overline{AB}$，中點就是 $O$。甲正確。"
      },
      {
        "t": "乙以 $O$ 為圓心、$OA$ 為半徑畫弧。這個圓以 $\\overline{AB}$ 為直徑，通過 $A$、$B$。甲求得的 $P$ 滿足 $OP=OA$，所以也在這個圓上，是圓與 $\\overline{AC}$ 的另一個交點，且 $OP=OA=OB$。乙正確。"
      },
      {
        "t": "兩人皆正確。因此答案是 (A)。"
      }
    ]
  }
];
