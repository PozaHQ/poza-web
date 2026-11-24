import { merchant, money } from '../data/hero-lab';
// No network calls: all transitions belong to this page's fictional fixture.
document.querySelectorAll<HTMLElement>('[data-approval]').forEach(root => {
 const approve = root.querySelector<HTMLButtonElement>('[data-approve]');
 const decline = root.querySelector<HTMLButtonElement>('[data-decline]');
 const reset = root.querySelector<HTMLButtonElement>('[data-reset]');
 const status = root.querySelector<HTMLElement>('[data-approval-status]');
 let pending = true;
 const update = (state: 'approved' | 'declined' | 'pending') => {
  pending = state === 'pending';
  if (status) status.textContent = state === 'approved' ? 'Simulation complete. No real payment was made.' : state === 'declined' ? 'Demo order declined. Balance unchanged.' : `${merchant.status} · ${merchant.orderId}`;
  document.querySelectorAll('[data-demo-balance]').forEach(el => el.textContent = money(merchant.balance - (state === 'approved' ? merchant.total : 0)));
  document.querySelectorAll('[data-order-status]').forEach(el => el.textContent = state === 'approved' ? 'Executed in simulation only' : state === 'declined' ? 'Declined in demo' : merchant.status);
  if (approve) approve.disabled = !pending;
  if (decline) decline.disabled = !pending;
  if (reset) reset.hidden = pending;
 };
 approve?.addEventListener('click', () => { if (pending) update('approved'); });
 decline?.addEventListener('click', () => { if (pending) update('declined'); });
 reset?.addEventListener('click', () => update('pending'));
});
// Roving tabindex follows ProductTour.astro, without its autoplay or image panels.
document.querySelectorAll<HTMLElement>('[data-lab-tour]').forEach(tour => {
 const tabs = Array.from(tour.querySelectorAll<HTMLButtonElement>('[data-lab-tab]'));
 const panels = Array.from(tour.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
 const select = (index: number) => {
  tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(index === i)); tab.tabIndex = index === i ? 0 : -1; });
  panels.forEach((panel, i) => panel.hidden = index !== i);
 };
 tabs.forEach((tab,index) => {
  tab.addEventListener('click', () => select(index));
  tab.addEventListener('keydown', event => {
   const next = event.key === 'ArrowRight' ? (index+1)%tabs.length : event.key === 'ArrowLeft' ? (index+tabs.length-1)%tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 : -1;
   if(next < 0) return;
   event.preventDefault(); select(next); tabs[next].focus();
  });
 });
});
