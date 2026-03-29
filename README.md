# MF Portfolio X-Ray 🚀

AI-powered Mutual Fund portfolio analyzer. Upload CAMS/KFintech statements to get true XIRR, hidden overlaps, expense drag & personalized rebalancing plan.

[![Portfolio X-Ray Demo](screenshots/demo.gif)](https://your-portfolio-xray.netlify.app)

## ✨ Features

- **True XIRR** - Accurate IRR across all cashflows (not just point-to-point)
- **Overlap Detection** - Find duplicate exposure across funds (cosine similarity)
- **Expense Drag** - Annual cost vs direct plan equivalents  
- **Style Box** - Morningstar 9-cell diversification analysis
- **Health Score** - 0-100 portfolio rating
- **AI Actions** - Prioritized rebalancing recommendations
- **Live Charts** - XIRR vs Nifty50 benchmark
- **Zero Data Leak** - Runs entirely in browser

## 📁 Project Structure

```
profileXray/
├── index.html          # Main app (open this to run)
├── css/
│   └── styles.css      # Dark theme, animations, responsive
└── js/
    ├── app.js          # Core logic (XIRR, charts, dashboard)
    └── demo-data.js    # Sample portfolio (6 funds, ₹8.4L AUM)
```

## 🚀 Quick Start

1. **Open** `index.html` in any browser
2. **Try Demo** → Click "Load sample portfolio" 
3. **Upload Real** → Drag CAMS/KFintech PDF/CSV
4. **Analyze** → Results in ~4 seconds

## 🎮 Demo Flow

```
Upload → Loading (5 steps) → Dashboard
   ↓
KPIs → Funds Table → Charts → Score → Actions
```

**Sample Insights:**
- True XIRR: 11.4% (vs Nifty: 13.1%)
- Overlap: 67% across top 3 funds  
- Expense Drag: ₹9,280/year
- Health Score: 51/100

## 🔧 Technical Stack

| Component | Tech |
|-----------|------|
| UI | Vanilla HTML/CSS/JS |
| Charts | Chart.js 4.4.1 |
| Fonts | Syne + DM Mono/Sans (Google Fonts) |
| XIRR | Brent's method (300 iterations) |
| Responsive | CSS Grid + Mobile-first |

## 🧮 Key Algorithms

```js
// XIRR (Internal Rate of Return)
function xirr(cashflows) {
  // Brent's method: solves NPV(rate) = 0
  // Handles irregular cashflows accurately
}
```

## 📱 Screenshots

| Dashboard | Mobile | Loading |
|-----------|--------|---------|
| ![Dashboard](screenshots/dashboard.png) | ![Mobile](screenshots/mobile.png) | ![Loading](screenshots/loading.png) |

## 🔮 Roadmap

- [ ] Real PDF parsing (pdf.js)
- [ ] MF Central API integration
- [ ] Portfolio export (CSV/PDF)
- [ ] PWA + offline mode
- [ ] Fund comparison tool

## 🤝 Contributing

1. Fork → Clone → Create branch
2. `npm install` (future)
3. Test in browser
4. PR with description

## 📄 License

MIT - Free to use/modify/deploy
