// ========== NAVIGATION ==========
const nav = document.getElementById('nav');
const navLinks = document.getElementById('navLinks');

// Scroll effect for nav
window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    nav.classList.add('scrolled');
  } else {
    if (!document.querySelector('.page-header')) {
      nav.classList.remove('scrolled');
    }
  }
});

// Mobile menu toggle
function toggleMenu() {
  navLinks.classList.toggle('open');
}

// ========== REVEAL ANIMATIONS ==========
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ========== CART ==========
let cart = JSON.parse(localStorage.getItem('luxwood_cart') || '[]');

function updateCartCount() {
  const countEl = document.getElementById('cartCount');
  if (countEl) {
    countEl.textContent = cart.length;
  }
}

function addToCart(productId) {
  const products = {
    nordic: { id: 'nordic', name: 'Кресло Nordic Velvet', price: 89900 },
    milano: { id: 'milano', name: 'Диван Milano Leather', price: 245000 },
    oak: { id: 'oak', name: 'Обеденный стол Oak Line', price: 156000 },
    dream: { id: 'dream', name: 'Кровать Dream Cloud', price: 198000 },
    shelf: { id: 'shelf', name: 'Стеллаж Loft Industrial', price: 78500 },
    comfort: { id: 'comfort', name: 'Угловой диван Comfort Plus', price: 312000 },
    egg: { id: 'egg', name: 'Кресло Egg Classic', price: 124000 },
    coffee: { id: 'coffee', name: 'Журнальный стол Marble', price: 67000 },
    lamp: { id: 'lamp', name: 'Торшер Arch Brass', price: 34500 },
  };

  const product = products[productId];
  if (product && !cart.find(item => item.id === productId)) {
    cart.push(product);
    localStorage.setItem('luxwood_cart', JSON.stringify(cart));
    updateCartCount();
  }
}

// Init cart count on page load
updateCartCount();

// ========== PRODUCT PAGE ==========
// Image gallery
function changeImage(thumbEl, src) {
  const mainImg = document.getElementById('mainImage');
  if (mainImg) {
    mainImg.src = src;
    document.querySelectorAll('.product-gallery__thumb').forEach(t => t.classList.remove('active'));
    thumbEl.classList.add('active');
  }
}

// Quantity control
let quantity = 1;

function changeQty(delta) {
  quantity = Math.max(1, quantity + delta);
  const qtyEl = document.getElementById('qty');
  if (qtyEl) qtyEl.textContent = quantity;
}

// ========== CART PAGE - REMOVE ITEMS ==========
document.querySelectorAll('.cart-item__remove').forEach(btn => {
  btn.addEventListener('click', function () {
    const item = this.closest('.cart-item');
    item.style.opacity = '0';
    item.style.transform = 'translateX(40px)';
    item.style.transition = '0.4s ease';
    setTimeout(() => item.remove(), 400);
  });
});

// ========== SMOOTH SCROLL FOR ANCHORS ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
