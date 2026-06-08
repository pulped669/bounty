// Copy CA
const btn = document.getElementById('copy-ca');
const ca = document.getElementById('ca');

btn.addEventListener('click', async () => {
  const text = ca.textContent.trim();
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'COPIED!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'COPY';
      btn.classList.remove('copied');
    }, 1600);
  } catch {
    btn.textContent = 'COPY FAILED';
  }
});

// Bounty issued date & days active — set issue date here once you launch.
const ISSUE_DATE = new Date(); // change to a fixed date like new Date('2026-06-07') on launch

document.getElementById('issued-date').textContent =
  ISSUE_DATE.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();

function updateDays() {
  const days = Math.max(0, Math.floor((Date.now() - ISSUE_DATE.getTime()) / 86400000));
  document.getElementById('days-active').textContent = days === 0 ? 'DAY 1' : `${days}`;
}
updateDays();
setInterval(updateDays, 60_000);

// Animated count-up for bounty amount on first scroll into view (0 → 100M)
const bountyEl = document.getElementById('bounty-amount');
let counted = false;

const obs = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting && !counted) {
      counted = true;
      const duration = 1600;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.floor(100 * eased);
        bountyEl.textContent = val + 'M';
        if (t < 1) requestAnimationFrame(tick);
        else bountyEl.textContent = '100M';
      };
      requestAnimationFrame(tick);
    }
  }
}, { threshold: 0.5 });

obs.observe(bountyEl);

// Reward calculator — log scale slider from $10K to $10B market cap.
// Reward = 10% of MC (bounty wallet holds 10% of supply).
const slider = document.getElementById('mc-slider');
const mcEl = document.getElementById('calc-mc');
const rewardEl = document.getElementById('calc-reward');
const calcMarks = document.querySelectorAll('.calc-marks span');

function fmtUSD(n) {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(n >= 1e10 ? 1 : 2) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K';
  return '$' + Math.round(n).toLocaleString();
}

function updateCalc() {
  const v = +slider.value;
  // log scale: 10^4 ($10K) to 10^6 ($1M)
  const mc = Math.pow(10, 4 + (v / 100) * 2);
  const reward = mc * 0.10;
  mcEl.textContent = fmtUSD(mc);
  rewardEl.textContent = fmtUSD(reward);

  // fill progress for slider track styling
  slider.style.setProperty('--fill', `${v}%`);

  // highlight nearest mark
  calcMarks.forEach((m) => {
    const target = +m.dataset.val;
    m.classList.toggle('active', Math.abs(target - v) < 8);
  });
}

slider.addEventListener('input', updateCalc);

// click on a mark to jump
calcMarks.forEach((m) => {
  m.addEventListener('click', () => {
    slider.value = m.dataset.val;
    updateCalc();
  });
});

updateCalc();

// Subtle parallax on hero coins
const coins = document.querySelectorAll('.coin');
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      const y = window.scrollY;
      coins.forEach((c, i) => {
        const speed = (i % 3 + 1) * 0.15;
        c.style.transform = `translateY(${y * speed}px)`;
      });
      ticking = false;
    });
    ticking = true;
  }
});
