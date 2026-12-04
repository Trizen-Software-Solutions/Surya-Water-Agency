export function initOrderForm() {
  const form = document.getElementById('order-form') as HTMLFormElement;
  const qtyInput = document.getElementById('order-qty') as HTMLInputElement;
  const decBtn = document.getElementById('qty-dec')!;
  const incBtn = document.getElementById('qty-inc')!;
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  decBtn.addEventListener('click', () => {
    const v = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
    qtyInput.value = String(v);
  });

  incBtn.addEventListener('click', () => {
    const v = Math.min(500, (parseInt(qtyInput.value, 10) || 1) + 1);
    qtyInput.value = String(v);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const size = (document.getElementById('order-size') as HTMLSelectElement).value;
    const qty = qtyInput.value || '1';
    const type = (document.getElementById('order-type') as HTMLSelectElement).value;
    const area = (document.getElementById('order-area') as HTMLInputElement).value.trim() || 'Nagore';

    const msg =
      `Hello Surya Water Agency,%0A` +
      `I would like to order Aqua Meridian Water:%0A` +
      `• Format: ${encodeURIComponent(size)}%0A` +
      `• Quantity: ${encodeURIComponent(qty)}%0A` +
      `• Order Type: ${encodeURIComponent(type)}%0A` +
      `• Delivery Location: ${encodeURIComponent(area)}`;

    window.open(`https://wa.me/917448399376?text=${msg}`, '_blank', 'noopener');
  });
}
