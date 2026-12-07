// Campus Life Super App - home page extras (today's date in the greeting)

/* ==========================================================================
   4. HOME PAGE: today's date
   ========================================================================== */
export function initTodayDate() {
  const target = document.getElementById('todayDate');
  if (!target) return;
  target.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric'
  });
}
