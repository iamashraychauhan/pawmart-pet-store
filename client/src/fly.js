const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function bumpCart() {
  const cart = document.getElementById('cart-icon');
  if (!cart || reduced()) return;
  cart.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-12deg)' }, { transform: 'scale(.92) rotate(6deg)' }, { transform: 'scale(1)' }],
    { duration: 480, easing: 'ease-out' }
  );
}

// Sends a copy of the product photo arcing into the cart icon
export function flyToCart(fromEl) {
  const cart = document.getElementById('cart-icon');
  if (!fromEl || !cart || reduced()) return bumpCart();
  const a = fromEl.getBoundingClientRect();
  const b = cart.getBoundingClientRect();
  const ghost = fromEl.cloneNode(true);
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: 0, zIndex: 1000, pointerEvents: 'none', overflow: 'hidden', borderRadius: '20px',
  });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate(
    [
      { transform: 'translate(0,0) scale(1) rotate(0)', borderRadius: '20px' },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 140}px) scale(.45) rotate(-14deg)`, borderRadius: '50%', offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(20deg)`, borderRadius: '50%', opacity: 0.6 },
    ],
    { duration: 780, easing: 'cubic-bezier(.45,0,.55,1)' }
  ).onfinish = () => {
    ghost.remove();
    bumpCart();
  };
}
