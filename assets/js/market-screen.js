(() => {
  if (customElements.get("market-screen")) return;

  // Each sample is one completed five-minute bar, labelled by its end time.
  // Open, high, low, close, volume, mean volume for this interval over 20 days.
  const bars = [
    [52, 52.2, 51.8, 52.1, 5000, 5000],
    [52.1, 52.15, 51.75, 51.9, 4500, 5000],
    [51.9, 52, 49.6, 50, 18000, 6000],
    [50, 50.45, 49.7, 50.15, 9000, 6000],
    [50.15, 50.2, 49.75, 49.9, 6000, 5000],
    [49.9, 50.05, 49.65, 49.8, 3000, 4000]
  ];

  function drawing(svg) {
    return function draw(tag, cls, attrs, text = "") {
      const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      node.setAttribute("class", cls);
      for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
      node.textContent = text;
      svg.append(node);
      return node;
    };
  }

  function volume(root, buttons, output, t) {
    const svg = root.querySelector("svg");
    const data = JSON.parse(svg.dataset.bars);
    const draw = drawing(svg);
    const x = i => 28+44*i, y = v => 199-0.000094*v;
    const values = data.map(row => Number(row[5]));
    let length = 3, selected = false;
    function plot() {
      svg.replaceChildren();
      [0,500000,1000000,1500000].forEach(v => {
        draw("line","f-lnrule",{x1:6,x2:398,y1:y(v),y2:y(v)});
        draw("text","f-t",{x:405,y:y(v)+5,"font-size":15}, v ? (v/1000000).toFixed(1)+"M" : "0");
      });
      const points = [];
      data.forEach(([day,,,close,open],i) => {
        const top = y(values[i]);
        draw("rect",+close>=+open?"f-fillhl2":"f-alt",{x:x(i)-13,y:top,width:26,height:y(0)-top});
        draw("text","f-t",{x:x(i),y:223,"text-anchor":"middle","font-size":16},day);
        if (i+1>=length) {
          const avg = values.slice(i+1-length,i+1).reduce((a,b)=>a+b,0)/length;
          points.push([x(i),y(avg)]);
        }
      });
      draw("polyline","f-lnink",{points:points.join(" "),"stroke-width":2.5});
      if (selected) {
        points.forEach(([cx,cy])=>draw("circle","f-bg",{cx,cy,r:5,stroke:"var(--fig-hl)","stroke-width":2.5}));
      }
      buttons[0].setAttribute("aria-pressed",length===3);
      buttons[1].setAttribute("aria-pressed",length===5);
      buttons[2].setAttribute("aria-pressed",selected);
      const sample = values.slice(-length);
      const avg = sample.reduce((a,b)=>a+b,0)/length;
      output.textContent = t("Day 9 · MA ","第 9 天 · 均量线 ")+length+t(" · thousands of shares"," · 单位为千股")+"\n("+
        sample.map(v=>v/1000).join(" + ")+") ÷ "+length+(avg%100===0?" = ":" ≈ ")+(avg/1000).toFixed(1)+"K"+
        "\n"+t("Volume / MA","当日量 / 均量")+" = "+(values[values.length-1]/avg).toFixed(2)+"×";
    }
    buttons[0].addEventListener("click",()=>{length=3;plot()});
    buttons[1].addEventListener("click",()=>{length=5;plot()});
    buttons[2].addEventListener("click",()=>{selected=!selected;plot()});
    plot();
  }

  function replay(root, buttons, output, t) {
    const draw = drawing(root.querySelector("svg"));
    const x = i => 42 + 61*i, y = p => 32 + (52-p)*46;
    const cursor = draw("rect", "f-fillsoft", {width:50,height:237,y:6,rx:4});
    for (const p of [52, 51, 49.8]) {
      draw("line", "f-ln", {x1:6,x2:384,y1:y(p),y2:y(p),"stroke-dasharray":"3 4"});
      draw("text","f-t",{x:394,y:y(p)+5,"font-size":17},p.toFixed(2));
    }
    draw("line","f-lnrule",{x1:6,x2:384,y1:218,y2:218});
    draw("text","f-t",{x:394,y:192,"font-size":16},"Vol");
    bars.forEach(([o,h,l,c,v], i) => {
      const up = c >= o;
      draw("line",up ? "f-lnhl":"f-lnalt",{x1:x(i),x2:x(i),y1:y(h),y2:y(l),"stroke-width":2});
      draw("rect",up ? "f-fillhl":"f-alt",{x:x(i)-13,width:26,y:y(Math.max(o,c)),height:Math.abs(o-c)*46});
      draw("rect",up ? "f-fillhl":"f-alt",{x:x(i)-13,width:26,y:218-v/360,height:v/360});
      draw("text","f-t",{x:x(i),y:239,"text-anchor":"middle","font-size":15},buttons[i].textContent);
    });
    const vertical = draw("line","f-lnink",{y1:7,y2:218,"stroke-dasharray":"3 4"});
    const horizontal = draw("line","f-lnink",{x1:6,x2:384,"stroke-dasharray":"4 3"});
    function select(i) {
      const [o,h,l,c,v,avg] = bars[i];
      buttons.forEach((b,k) => b.setAttribute("aria-pressed", k===i));
      cursor.setAttribute("x",x(i)-25);
      for (const key of ["x1","x2"]) vertical.setAttribute(key,x(i));
      for (const key of ["y1","y2"]) horizontal.setAttribute(key,y(c));
      const labels = t(["O","H","L","C"],["开","高","低","收"]);
      output.textContent = buttons[i].textContent + "  ·  " +
        [o,h,l,c].map((p,k) => labels[k]+" "+p.toFixed(2)).join("   ") + "\n" +
        t("Vol / usual volume","量 / 同时段均量") + "   " + v.toLocaleString("en-US") + " ÷ " +
        avg.toLocaleString("en-US") + " = " + (v/avg).toFixed(2) + "×";
    }
    buttons.forEach((b,i) => b.addEventListener("click",()=>select(i)));
    select(2);
  }

  function portfolio(root, buttons, output, t) {
    const book = root.querySelector(".screen-books"), link = root.querySelector("a");
    const pct = r => (r*100).toFixed(2)+"%";
    const cash = n => (n<0?"−$":"$")+(Math.abs(n)/100).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
    const stocks = [
      ["A","T1",10,2000,3000,"08-04","0.60–0.65"],
      ["B","T1",20,5000,5500,"08-11","1.10–1.20"],
      ["C","T2",30,10000,9000,"08-18",t("none","未给出")]
    ];
    function add(parent, el, value="") {
      const node = document.createElement(el);
      node.textContent = value;
      parent.append(node);
      return node;
    }
    const rows = stocks.map(([symbol,tier,qty,buy,last,er,eps]) => {
      const row = add(book,"div");
      row.className = "screen-row";
      const info = add(row,"div");
      add(info,"b",tier+" · "+symbol);
      info.append(qty+" × "+cash(buy));
      const field = add(row,"label", t("Last","现价"));
      const input = add(field,"input");
      input.type = "number";
      input.min = 0;
      input.step = "0.01";
      input.max = 1000000;
      input.required = true;
      input.defaultValue = (last/100).toFixed(2);
      input.setAttribute("aria-label",symbol+t(" last price in dollars"," 现价（美元）"));
      const gains = add(row,"div");
      const rate = add(gains,"b");
      const pl = add(gains,"span");
      add(row,"small",t("Next ER ","下次财报 ")+er+"   ·   "+t("EPS guide ","EPS 指引 ")+eps);
      return {symbol,tier,qty,buy,er,eps,input,row,rate,pl};
    });
    function calculate(sort) {
      const valid = rows.every(a => a.input.validity.valid);
      let base=0, profit=0, mean=0, wins=0;
      for (const a of rows) {
        if (!a.input.validity.valid) {
          a.rate.textContent = a.pl.textContent = "—";
          continue;
        }
        a.last = Math.round(a.input.valueAsNumber*100);
        a.pnl = a.qty*(a.last-a.buy);
        a.gain = (a.last-a.buy)/a.buy;
        a.rate.textContent = pct(a.gain);
        a.pl.textContent = cash(a.pnl);
        base += a.qty*a.buy;
        profit += a.pnl;
        mean += a.gain/rows.length;
        if (a.pnl>0) wins++;
      }
      link.hidden = !valid;
      if (!valid) {
        link.removeAttribute("href");
        output.textContent = t("Use prices from 0 to 1,000,000 in whole cents.","请填写 0 至 1,000,000 之间的价格，最多两位小数。");
        return;
      }
      // Reorder only on request so a keystroke never moves the active field.
      if (sort) {
        rows.sort((a,b) => b[sort]-a[sort] || a.symbol.localeCompare(b.symbol));
        for (const a of rows) book.append(a.row);
      }
      const best = Math.max(...rows.map(a=>a.gain));
      output.textContent = t("Gainers ","上涨 ")+wins+"/3   ·   "+t("Best ","最高涨幅 ")+
        rows.filter(a=>a.gain===best).map(a=>a.symbol).join(", ")+"   ·   "+t("Mean ","简单平均 ")+pct(mean)+
        "\n"+t("Portfolio ","组合收益 ")+cash(profit)+" ÷ "+cash(base)+" = "+pct(profit/base);
      const csv = ["Symbol,Tier,Shares,Buy,Current,Gain,PnL_USD,Next_ER_MM_DD,EPS_Guidance",
        ...rows.map(a=>[a.symbol,a.tier,a.qty,a.buy/100,a.last/100,pct(a.gain),(a.pnl/100).toFixed(2),a.er,a.eps].join(","))];
      link.href = "data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+csv.join("\r\n"));
    }
    book.addEventListener("input",()=>calculate());
    buttons[0].addEventListener("click",()=>calculate("gain"));
    buttons[1].addEventListener("click",()=>calculate("pnl"));
    buttons[2].addEventListener("click",()=>{
      for (const a of rows) a.input.value = a.input.defaultValue;
      calculate("gain");
    });
    calculate("gain");
  }

  class MarketScreen extends HTMLElement {
    connectedCallback() {
      if (this.initialized) return;
      this.initialized = true;
      const zh = this.closest("[lang]").lang.startsWith("zh");
      const render = {tape: replay, volume, watchlist: portfolio}[this.dataset.view];
      render(this,[...this.querySelectorAll("button")],this.querySelector("output"),(en,cn)=>zh?cn:en);
    }
  }
  customElements.define("market-screen",MarketScreen);
})();
