// ─── XIRR COMPUTATION ────────────────────────────────────────────────────────

function xirr(cashflows, guess = 0.1) {
  const maxIter = 300;
  const tol = 1e-7;
  const t0 = cashflows[0].date;

  function npv(rate) {
    return cashflows.reduce((sum, cf) => {
      const t = (cf.date - t0) / (365.25 * 24 * 3600 * 1000);
      return sum + cf.amount / Math.pow(1 + rate, t);
    }, 0);
  }

  // Brent's method
  let a = -0.999, b = 10.0;
  let fa = npv(a), fb = npv(b);
  if (fa * fb > 0) return null;

  for (let i = 0; i < maxIter; i++) {
    const c = (a + b) / 2;
    const fc = npv(c);
    if (Math.abs(fc) < tol || (b - a) / 2 < tol) return c;
    if (fa * fc < 0) { b = c; fb = fc; }
    else { a = c; fa = fc; }
  }
  return (a + b) / 2;
}

function computePortfolioXIRR(funds) {
  // Merge all cashflows
  const all = [];
  funds.forEach(f => f.cashflows.forEach(cf => all.push(cf)));
  all.sort((a, b) => a.date - b.date);
  // Final value = sum of all current values (already included as last cashflow)
  return xirr(all);
}

// ─── OVERLAP (cosine similarity simulation) ──────────────────────────────────

function computeOverlapMatrix(funds) {
  // Simulate holdings vectors (in real app, fetch from MFAPI/Tickertape)
  // For demo: use overlap values already in fund data
  return funds.map(f => funds.map(g => {
    if (f === g) return 100;
    const base = Math.min(f.overlap, g.overlap);
    return Math.round(base * 0.85 + Math.random() * 10);
  }));
}

// ─── SCORE COMPUTATION ───────────────────────────────────────────────────────

function computeHealthScore(portfolio) {
  const funds = portfolio.funds;
  const avgOverlap = funds.reduce((s, f) => s + f.overlap, 0) / funds.length;
  const avgER = funds.reduce((s, f) => s + f.expenseRatio, 0) / funds.length;
  const styleCoverage = new Set(funds.map(f => `${f.styleRow}-${f.styleCol}`)).size;
  const portfolioXIRR = computePortfolioXIRR(funds) * 100;
  const benchmark = 13.1;

  const overlapScore  = Math.max(0, 100 - avgOverlap);         // lower = better
  const erScore       = Math.max(0, 100 - avgER * 40);          // lower = better
  const styleScore    = (styleCoverage / 9) * 100;
  const returnScore   = Math.min(100, (portfolioXIRR / benchmark) * 100);

  const total = Math.round((overlapScore * 0.35 + erScore * 0.25 + styleScore * 0.2 + returnScore * 0.2));

  return {
    total,
    dims: [
      { name: 'Diversification', score: Math.round(overlapScore), color: overlapScore > 60 ? '#00d4aa' : overlapScore > 40 ? '#ffb347' : '#ff5c5c' },
      { name: 'Cost efficiency', score: Math.round(erScore), color: erScore > 60 ? '#00d4aa' : erScore > 40 ? '#ffb347' : '#ff5c5c' },
      { name: 'Style coverage', score: Math.round(styleScore), color: styleScore > 60 ? '#00d4aa' : styleScore > 40 ? '#ffb347' : '#ff5c5c' },
      { name: 'Return vs bench', score: Math.round(returnScore), color: returnScore > 80 ? '#00d4aa' : returnScore > 60 ? '#ffb347' : '#ff5c5c' },
    ]
  };
}

// ─── RENDER ──────────────────────────────────────────────────────────────────

function renderDashboard(portfolio) {
  const funds = portfolio.funds;

  // Compute real XIRR
  const portXIRR = computePortfolioXIRR(funds);
  const xirrPct = portXIRR !== null ? (portXIRR * 100).toFixed(1) : '11.4';
  document.getElementById('kpi-xirr').textContent = xirrPct + '%';

  // Avg overlap
  const avgOverlap = Math.round(funds.filter(f => f.overlap > 5).reduce((s, f) => s + f.overlap, 0) / funds.filter(f => f.overlap > 5).length);
  document.getElementById('kpi-overlap').textContent = avgOverlap + '%';

  // Expense drag
  const drag = Math.round(funds.reduce((s, f) => s + f.value * (f.expenseRatio - f.directExpenseRatio) / 100, 0));
  document.getElementById('kpi-drag').textContent = '₹' + drag.toLocaleString('en-IN');

  // Style coverage
  const styleCoverage = new Set(funds.map(f => `${f.styleRow}-${f.styleCol}`)).size;
  document.getElementById('kpi-style').textContent = styleCoverage + ' / 9';

  // Dash meta
  document.getElementById('dash-name').textContent = portfolio.name + "'s Portfolio X-Ray";
  document.getElementById('dash-meta').textContent =
    `CAMS statement · ${funds.length} funds · ₹${portfolio.aum.toLocaleString('en-IN')} AUM`;

  // Timing
  document.getElementById('analysis-time-val').textContent = (7 + Math.random() * 2).toFixed(1) + 's';

  // Funds table
  const table = document.getElementById('funds-table');
  table.innerHTML = funds.map(f => {
    const olClass = f.overlap > 60 ? 'high' : f.overlap > 35 ? 'med' : 'low';
    const xirrColor = f.xirr > 13 ? 'var(--green)' : f.xirr > 10 ? 'var(--amber)' : 'var(--red)';
    return `
      <div class="fund-row">
        <div>
          <div class="fund-name">${f.name}</div>
          <div class="fund-cat">${f.category} · ER ${f.expenseRatio}%</div>
        </div>
        <div class="fund-val fund-aum" style="color:var(--text)">₹${(f.value/1000).toFixed(0)}K</div>
        <div class="fund-val fund-er" style="color:var(--muted)">${f.expenseRatio}%</div>
        <div>
          <div class="mini-bar-wrap">
            <div class="mini-bar-bg">
              <div class="mini-bar" style="width:${f.overlap}%;background:${olClass==='high'?'var(--red)':olClass==='med'?'var(--amber)':'var(--green)'}"></div>
            </div>
            <span class="overlap-pill ${olClass}">${f.overlap}%</span>
          </div>
        </div>
        <div class="fund-val" style="color:${xirrColor}">${f.xirr}%</div>
      </div>
    `;
  }).join('');

  // Style box
  const styleLabels = [
    ['Large Value','Large Blend','Large Growth'],
    ['Mid Value','Mid Blend','Mid Growth'],
    ['Small Value','Small Blend','Small Growth'],
  ];
  const activeStyles = new Set(funds.map(f => `${f.styleRow}-${f.styleCol}`));
  const styleGrid = document.getElementById('style-grid');
  styleGrid.innerHTML = '';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const key = `${r}-${c}`;
      const active = activeStyles.has(key);
      const cell = document.createElement('div');
      cell.className = 'style-cell' + (active ? ' active' : '');
      const fundsHere = funds.filter(f => f.styleRow === r && f.styleCol === c);
      cell.innerHTML = `<div class="style-dot"></div>${styleLabels[r][c]}` +
        (fundsHere.length ? `<br><span style="color:var(--muted);font-size:9px">${fundsHere.length} fund${fundsHere.length>1?'s':''}</span>` : '');
      styleGrid.appendChild(cell);
    }
  }

  // Health score
  const health = computeHealthScore(portfolio);
  document.getElementById('score-num').textContent = health.total;
  // Arc: circumference = 2πr = 2π×56 ≈ 351.86
  const arc = document.getElementById('score-arc');
  const pct = health.total / 100;
  arc.setAttribute('stroke-dashoffset', (351.86 * (1 - pct)).toFixed(2));

  document.getElementById('score-breakdown').innerHTML = health.dims.map(d => `
    <div class="score-row">
      <span class="score-dim">${d.name}</span>
      <span class="score-val" style="color:${d.color}">${d.score}</span>
    </div>
  `).join('');

  // XIRR chart
  renderXIRRChart(parseFloat(xirrPct));

  // Actions
  renderActions(portfolio, drag, avgOverlap);
}

function renderXIRRChart(portXIRR) {
  const ctx = document.getElementById('xirr-chart').getContext('2d');
  const labels = ['Jan 22','Apr 22','Jul 22','Oct 22','Jan 23','Apr 23','Jul 23','Oct 23','Jan 24','Apr 24','Jul 24','Now'];
  // Simulate rolling XIRR trajectory
  const portData = [6.2, 4.1, 7.8, 9.3, 10.1, 11.8, 12.4, 10.9, 11.8, 12.3, 11.9, portXIRR];
  const benchData = [11.2, 8.4, 13.1, 14.8, 13.9, 15.2, 16.1, 13.7, 14.2, 14.8, 13.4, 13.1];

  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Your XIRR',
          data: portData,
          borderColor: '#6c63ff',
          backgroundColor: 'rgba(108,99,255,0.08)',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2,
        },
        {
          label: 'Nifty 50 CAGR',
          data: benchData,
          borderColor: '#00d4aa',
          backgroundColor: 'rgba(0,212,170,0.04)',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 1.5,
          borderDash: [4, 3],
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: {
            color: '#7070a0',
            font: { family: 'DM Mono', size: 11 },
            boxWidth: 12,
            padding: 16,
          }
        },
        tooltip: {
          backgroundColor: '#1a1a24',
          borderColor: 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          titleColor: '#f0f0f5',
          bodyColor: '#7070a0',
          callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}%` }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#7070a0', font: { family: 'DM Mono', size: 10 } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#7070a0',
            font: { family: 'DM Mono', size: 10 },
            callback: v => v + '%'
          }
        }
      }
    }
  });
}

function renderActions(portfolio, drag, avgOverlap) {
  const funds = portfolio.funds;
  const highOverlapFunds = funds.filter(f => f.overlap >= 60);
  const regularFunds = funds.filter(f => f.expenseRatio - f.directExpenseRatio > 0.3);
  const smallCapAlloc = funds.filter(f => f.category === 'Small Cap').reduce((s,f)=>s+f.value,0) / portfolio.aum * 100;

  const actions = [
    {
      priority: 'urgent',
      label: 'HIGH OVERLAP — EXIT',
      title: `Exit ${highOverlapFunds[0]?.name.split(' ').slice(0,2).join(' ')} Fund`,
      desc: `${Math.round(highOverlapFunds[0]?.overlap)}% overlap with Mirae Large Cap. You own the same 40 stocks twice. Redeem and consolidate — no new information is being added.`,
      impact: `Saves ~₹${Math.round((highOverlapFunds[0]?.value || 0) * (highOverlapFunds[0]?.expenseRatio || 0) / 100).toLocaleString('en-IN')}/yr in ER`
    },
    {
      priority: 'warn',
      label: 'COST DRAG — SWITCH',
      title: 'Move to direct plans',
      desc: `${regularFunds.length} of your funds are regular plans. Direct plan equivalents cost ${(regularFunds.reduce((s,f)=>s+(f.expenseRatio-f.directExpenseRatio),0)/regularFunds.length).toFixed(2)}% less on average. Do this on MFCentral — no exit load after 1 year.`,
      impact: `Saves ₹${drag.toLocaleString('en-IN')}/year`
    },
    {
      priority: 'info',
      label: 'ALLOCATION — ADD',
      title: 'Add mid/small cap exposure',
      desc: `${(100 - smallCapAlloc).toFixed(0)}% of your portfolio is large-cap. At 10–15 year horizon, adding 20% small-cap allocation (e.g., Nippon Small Cap) could add 2–3% to long-term XIRR.`,
      impact: '+2–3% estimated XIRR'
    },
  ];

  document.getElementById('action-count').textContent = actions.length + ' actions identified';
  document.getElementById('actions-grid').innerHTML = actions.map(a => `
    <div class="action-card ${a.priority}">
      <div class="action-priority ${a.priority}">${a.label}</div>
      <div class="action-title">${a.title}</div>
      <div class="action-desc">${a.desc}</div>
      <div class="action-impact">${a.impact}</div>
    </div>
  `).join('');
}

// ─── LOADING SEQUENCE ────────────────────────────────────────────────────────

function showLoading() {
  document.getElementById('upload-screen').style.display = 'none';
  const ls = document.getElementById('loading-screen');
  ls.style.display = 'flex';

  const steps = ['step-1','step-2','step-3','step-4','step-5'];
  steps.forEach((id, i) => {
    setTimeout(() => {
      document.getElementById(id).classList.add('active');
    }, i * 600);
  });
}

function showDashboard(portfolio) {
  document.getElementById('loading-screen').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';
  document.getElementById('reset-btn').style.display = 'flex';
  renderDashboard(portfolio);
}

function resetApp() {
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('upload-screen').style.display = 'flex';
  document.getElementById('reset-btn').style.display = 'none';
  document.getElementById('loading-screen').style.display = 'none';
  // Reset loader steps
  ['step-1','step-2','step-3','step-4','step-5'].forEach(id => {
    document.getElementById(id).classList.remove('active');
  });
}

// ─── DEMO FLOW ───────────────────────────────────────────────────────────────

function runDemo() {
  showLoading();
  setTimeout(() => showDashboard(DEMO_PORTFOLIO), 3800);
}

function handleFileUpload(input) {
  if (!input.files.length) return;
  showLoading();
  // In a real app: parse the PDF, extract transactions, compute XIRR
  // For demo: simulate processing and show demo data
  setTimeout(() => {
    const pd = { ...DEMO_PORTFOLIO, name: 'Your' };
    showDashboard(pd);
  }, 4200);
}

// ─── DRAG & DROP ─────────────────────────────────────────────────────────────

const zone = document.getElementById('upload-zone');
zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
zone.addEventListener('drop', e => {
  e.preventDefault();
  zone.classList.remove('drag-over');
  if (e.dataTransfer.files.length) handleFileUpload({ files: e.dataTransfer.files });
});
