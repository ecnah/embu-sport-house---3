document.addEventListener('DOMContentLoaded', () => {
    
    // Website Global Override
    if (typeof siteSettings !== 'undefined') {
        const topLogos = document.querySelectorAll('.nav-logo, title, .footer-col h4');
        topLogos.forEach(t => {
            if (t.tagName && t.tagName.toLowerCase() === 'title') {
                t.innerText = t.innerText.replace('Embu Sports House', siteSettings.storeName);
            } else if (t.classList && t.classList.contains('nav-logo')) {
                t.innerText = siteSettings.storeName;
            } else if (t.tagName && t.tagName.toLowerCase() === 'h4' && t.innerText.includes('Embu Sports')) {
                t.innerText = siteSettings.storeName;
            }
        });
        
        const copyRight = document.querySelector('.footer-bottom p');
        if (copyRight && copyRight.innerText.includes('Embu Sports')) {
            copyRight.innerText = `© 2026 \${siteSettings.storeName}. Kinetic Performance.`;
        }
    }

  // Shared Elements
  const cartIcon = document.getElementById('cart-icon');
  const cartCount = document.getElementById('cart-count');
  
  // Index Elements
  const productGrid = document.getElementById('product-grid');
  const filterContainer = document.getElementById('filter-container');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartOverlay = document.getElementById('cart-overlay');
  const closeCartBtn = document.getElementById('close-cart');
  const cartBody = document.getElementById('cart-body');
  const cartTotalAmount = document.getElementById('cart-total-amount');
  const checkoutBtn = document.getElementById('checkout-btn');

  // Shop Page Elements
  const catalogGrid = document.getElementById('catalog-products-grid');

  // Cart Page Elements
  const cartPageItems = document.getElementById('cart-page-items');
  const summarySubtotal = document.getElementById('summary-subtotal');
  const summaryTotal = document.getElementById('summary-total');
  const fullCheckoutBtn = document.getElementById('full-checkout-btn');

  // State
  let cart = [];
  
  // Initialize
  init();

  function init() {
    if (filterContainer) renderFilters();
    if (productGrid || catalogGrid) renderProducts('All');
    loadCart();
    
    // Event Listeners for Index
    if (cartIcon && cartSidebar) cartIcon.addEventListener('click', toggleCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', toggleCart);
    if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);
    if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);
    
    // Event Listeners for Cart Page
    if (fullCheckoutBtn) fullCheckoutBtn.addEventListener('click', handleCheckout);
  }

  function renderFilters() {
    categories.forEach(category => {
      const btn = document.createElement('button');
      btn.className = `filter-btn ${category === 'All' ? 'active' : ''}`;
      btn.textContent = category;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProducts(category);
      });
      filterContainer.appendChild(btn);
    });
  }

  function renderProducts(category) {
    let targetGrid = productGrid || catalogGrid;
    
    // Add support for the minimal layouts!
    if (!targetGrid) {
      targetGrid = document.querySelector('.min-grid');
    }
    
    if (!targetGrid) return;

    targetGrid.innerHTML = '';
    
    const filteredProducts = category === 'All' 
      ? products 
      : products.filter(p => p.category === category);

    filteredProducts.forEach(product => {
      const card = document.createElement('div');
      
      if (targetGrid === catalogGrid) {
        card.className = 'catalog-product-card';
        card.innerHTML = `
          <div class="catalog-img-box">
            <img src="${product.image}" alt="${product.name}">
            <button class="catalog-add-btn add-to-cart-btn" data-id="${product.id}">
              <i class="fas fa-shopping-cart"></i> ADD TO CART
            </button>
          </div>
          <div class="catalog-info-box">
            <span class="catalog-category">${product.category}</span>
            <h3 class="catalog-title">${product.name}</h3>
            <div class="catalog-price">KSH ${product.price.toLocaleString()}</div>
          </div>
        `;
      } else {
        // Assume minimal category layout (.min-grid)
        card.className = 'min-card league-item';
        card.setAttribute('data-id', product.id);
        card.setAttribute('data-league', product.tab || 'all');
        card.innerHTML = `
          <div class="min-card-img" style="background:#f1f5f9;"><img src="${product.image || product.img}" alt="${product.category}"></div>
          <div class="min-card-cat" style="color:${product.color || '#16a34a'}; font-weight:800;">${(product.tab || product.category).toUpperCase()}</div>
          <div class="min-card-title">${product.name}</div>
          <div class="min-card-price">KSH ${Number(String(product.price).replace(/[^0-9.-]+/g,"")).toLocaleString()}</div>
        `;
        // Wire up the click
        card.addEventListener('click', () => {
             const id = card.getAttribute('data-id');
             if(id) window.location.href = `product.html?id=\${id}`;
        });
      }
      targetGrid.appendChild(card);
    });

    // Add event listeners
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        addToCart(id);
      });
    });
  }

  window.addToCart = function addToCart(id) {
    const product = products.find(p => p.id === id);
    if(!product) return;
    
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    
    if (cartSidebar) toggleCart(true);
  }

  function updateQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (item) {
      item.quantity += change;
      if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== id);
      }
      saveCart();
      updateCartUI();
    }
  }

  function saveCart() {
    localStorage.setItem('embu_sports_cart', JSON.stringify(cart));
  }

  function loadCart() {
    const saved = localStorage.getItem('embu_sports_cart');
    if (saved) {
      cart = JSON.parse(saved);
      updateCartUI();
    }
  }

  function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    if (cartCount) cartCount.textContent = totalItems;

    let totalAmount = 0;
    cart.forEach(item => totalAmount += item.price * item.quantity);

    // Update modal sidebar if it exists
    if (cartBody) {
      if (cart.length === 0) {
        cartBody.innerHTML = '<p style="text-align: center; color: var(--text-secondary); margin-top: 2rem;">Your cart is empty.</p>';
        cartTotalAmount.textContent = '0';
      } else {
        cartBody.innerHTML = '';
        cart.forEach(item => {
          const el = document.createElement('div');
          el.className = 'cart-item';
          el.innerHTML = `
            <div class="cart-item-img">
              <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
              <div class="cart-item-title">${item.name}</div>
              <div class="cart-item-price">KSH ${item.price.toLocaleString()}</div>
              <div class="cart-item-qty">
                <button class="qty-btn minus" data-id="${item.id}">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn plus" data-id="${item.id}">+</button>
              </div>
            </div>
            <button class="item-remove" data-id="${item.id}"><i class="fas fa-trash"></i></button>
          `;
          cartBody.appendChild(el);
        });
        cartTotalAmount.textContent = totalAmount.toLocaleString();
      }
    }

    // Update full cart page if it exists
    if (cartPageItems) {
      if (cart.length === 0) {
        cartPageItems.innerHTML = '<p style="text-align: center; color: var(--text-gray); margin-top: 2rem;">Your shopping bag is empty.</p>';
        summarySubtotal.textContent = 'KSH 0';
        summaryTotal.textContent = 'KSH 0';
      } else {
        cartPageItems.innerHTML = '';
        cart.forEach(item => {
          const card = document.createElement('div');
          card.className = 'cart-item-card';
          card.innerHTML = `
            <div class="cart-item-image">
              <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
              <div class="item-top-row">
                <div class="item-title">${item.name}</div>
                <div class="item-price">KSH ${item.price.toLocaleString()}</div>
              </div>
              <div class="item-category">${item.category.toUpperCase()} / APPAREL</div>
              <div class="item-meta">Size: Default | Color: Default</div>
              <div class="item-actions">
                <div class="qty-control">
                  <button class="qty-btn minus" data-id="${item.id}">-</button>
                  <span class="qty-value">${item.quantity}</span>
                  <button class="qty-btn plus" data-id="${item.id}">+</button>
                </div>
                <button class="remove-btn" data-id="${item.id}">
                  <i class="fas fa-trash-alt"></i> REMOVE
                </button>
              </div>
            </div>
          `;
          cartPageItems.appendChild(card);
        });
        summarySubtotal.textContent = `KSH ${totalAmount.toLocaleString()}`;
        summaryTotal.textContent = `KSH ${totalAmount.toLocaleString()}`;
      }
    }

    // Reattach events
    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
      btn.addEventListener('click', (e) => updateQuantity(e.currentTarget.getAttribute('data-id'), -1));
    });
    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
      btn.addEventListener('click', (e) => updateQuantity(e.currentTarget.getAttribute('data-id'), 1));
    });
    document.querySelectorAll('.item-remove, .remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        cart = cart.filter(i => i.id !== e.currentTarget.getAttribute('data-id'));
        saveCart();
        updateCartUI();
      });
    });
  }

  function toggleCart(forceOpen = false) {
    if (cartSidebar && cartOverlay) {
      if (forceOpen === true) {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
      } else {
        cartSidebar.classList.toggle('active');
        cartOverlay.classList.toggle('active');
      }
    }
  }

  function handleCheckout() {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    
    // Admin Bridge - Store Order
    if(typeof window.orders !== 'undefined' && window.saveOrders) {
        let total = 0;
        cart.forEach(item => total += item.price * item.quantity);
        window.orders.push({
            id: Date.now().toString().slice(-6),
            items: cart.length,
            total: total,
            date: new Date().toLocaleDateString(),
            status: 'Processing',
            cartObj: cart // Optional full detail
        });
        window.saveOrders();
    }

    let message = "Hello Embu Sports House, I would like to place an order for the following items:%0A%0A";
    let total = 0;

    cart.forEach(item => {
      let imgLink = item.image;
      if (!imgLink.startsWith('http')) {
        const currentPath = window.location.href.substring(0, window.location.href.lastIndexOf('/'));
        imgLink = `${currentPath}/${item.image}`;
      }
      message += `- ${item.name} (x${item.quantity}) = KSH ${(item.price * item.quantity).toLocaleString()}%0A  Image: ${imgLink}%0A`;
      total += item.price * item.quantity;
    });

    message += `%0A*Total Amount: KSH ${total.toLocaleString()}*%0A%0A`;
    message += "Please let me know how to proceed with payment and delivery. Thank you!";

    const waNumber = '254700000000';
    const waUrl = `https://wa.me/${waNumber}?text=${message}`;

    window.open(waUrl, '_blank');
  }
});

/* ==========================================================
   KINETIC AI CHATBOT ENGINE
   ========================================================== */
(function() {
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Inject DOM
    const body = document.body;
    
    // Add floating button
    const chatBtn = document.createElement('div');
    chatBtn.className = 'ai-chat-btn';
    chatBtn.innerHTML = '<i class="fas fa-robot"></i>';
    body.appendChild(chatBtn);

    // Add chat window
    const chatWindow = document.createElement('div');
    chatWindow.className = 'ai-chat-window';
    chatWindow.innerHTML = `
      <div class="ai-chat-header">
        <div class="ai-chat-header-title"><i class="fas fa-bolt"></i> Kinetic AI</div>
        <button class="ai-chat-close"><i class="fas fa-times"></i></button>
      </div>
      <div class="ai-chat-body" id="ai-chat-body"></div>
      <div class="ai-chat-input-area">
        <input type="text" id="ai-chat-input" placeholder="Ask about gear, shipping...">
        <button id="ai-chat-send"><i class="fas fa-arrow-up"></i></button>
      </div>
    `;
    body.appendChild(chatWindow);

    // Elements
    const closeBtn = chatWindow.querySelector('.ai-chat-close');
    const inputArea = document.getElementById('ai-chat-input');
    const sendBtn = document.getElementById('ai-chat-send');
    const msgBody = document.getElementById('ai-chat-body');

    // Toggle logic
    let isOpen = false;
    chatBtn.addEventListener('click', () => {
      isOpen = !isOpen;
      chatWindow.classList.toggle('active', isOpen);
      if(isOpen && msgBody.children.length === 0) {
        addBotMessage("Hi! I'm Kinetic AI. I can help you find gear, show you new arrivals, or answer questions. What are you looking for today?");
      }
    });

    closeBtn.addEventListener('click', () => {
      isOpen = false;
      chatWindow.classList.remove('active');
    });

    // Send Logic
    sendBtn.addEventListener('click', handleUserSend);
    inputArea.addEventListener('keypress', (e) => {
      if(e.key === 'Enter') handleUserSend();
    });

    function handleUserSend() {
      const text = inputArea.value.trim();
      if(!text) return;
      inputArea.value = '';
      addUserMessage(text);
      
      // Artificial Delay + Typing Simulation
      const typingId = showTyping();
      setTimeout(() => {
        removeTyping(typingId);
        processAIResponse(text.toLowerCase());
      }, 1000 + Math.random() * 800); // 1-1.8s delay
    }

    function showTyping() {
      const id = Date.now().toString();
      const el = document.createElement('div');
      el.className = 'ai-msg bot typing-indicator';
      el.id = 'type-' + id;
      el.innerHTML = '<i class="fas fa-ellipsis-h" style="opacity:0.5;"></i>';
      msgBody.appendChild(el);
      scrollToBottom();
      return id;
    }

    function removeTyping(id) {
      const el = document.getElementById('type-' + id);
      if(el) el.remove();
    }

    function addUserMessage(text) {
      const el = document.createElement('div');
      el.className = 'ai-msg user';
      el.textContent = text;
      msgBody.appendChild(el);
      scrollToBottom();
    }

    function addBotMessage(html) {
      const el = document.createElement('div');
      el.className = 'ai-msg bot';
      el.innerHTML = html;
      msgBody.appendChild(el);
      scrollToBottom();
    }

    function addProductCard(product) {
      const el = document.createElement('div');
      el.className = 'ai-product-card';
      el.innerHTML = `
        <img src="${product.image}" alt="">
        <div class="ai-product-card-info">
          <div class="ai-product-card-title">${product.name}</div>
          <div class="ai-product-card-price">KSH ${product.price.toLocaleString()}</div>
        </div>
      `;
      el.addEventListener('click', () => {
        window.location.href = 'product.html?id=' + product.id;
      });
      msgBody.appendChild(el);
      scrollToBottom();
    }

    function scrollToBottom() {
      msgBody.scrollTop = msgBody.scrollHeight;
    }

    // Heuristics Engine
    function processAIResponse(query) {
      // 1. Greetings
      if(query.match(/^(hi|hello|hey|yo|greetings)/)) {
        return addBotMessage("Hello! Let me know if you need help finding specific gear, checking return policies, or arranging shipping.");
      }
      
      // 2. Shipping / Returns FAQ
      if(query.includes('ship') || query.includes('delivery')) {
        return addBotMessage("We deliver via local courier in Embu on the same day. Nationwide delivery to Nairobi, Mombasa, and other areas takes 1-2 business days.");
      }
      if(query.includes('return') || query.includes('refund')) {
        return addBotMessage("We have a 14-day return policy. Items must be unworn and in original packaging. Reach out on WhatsApp to initiate a return process.");
      }
      if(query.includes('pay') || query.includes('checkout') || query.includes('mpesa')) {
        return addBotMessage("Checkout is managed seamlessly via WhatsApp! Click 'Checkout' in your cart, and our bot will automatically transmit your order so you can pay via standard MPESA STK push.");
      }

      // 3. Inventory Search against window.products
      let matchedProducts = [];
      const keywords = query.split(' ').filter(w => w.length > 2);
      
      if(window.products && window.products.length > 0) {
        matchedProducts = window.products.filter(p => {
          return keywords.some(k => 
            p.name.toLowerCase().includes(k) || 
            p.category.toLowerCase().includes(k) || 
            p.sub.toLowerCase().includes(k)
          );
        });
      }

      if(matchedProducts.length > 0) {
        // Filter repeats
        const unique = Array.from(new Set(matchedProducts));
        addBotMessage(`I searched the inventory and found ${unique.length} matches for you! Here are some top picks:`);
        
        // Show max 3 cards
        unique.slice(0, 3).forEach((p, idx) => {
          setTimeout(() => addProductCard(p), (idx + 1) * 300);
        });
      }
    }
  });

  // --- Mobile Drawer Logic ---
  document.addEventListener("DOMContentLoaded", () => {
      const trigger = document.getElementById('mobile-menu-trigger');
      const close = document.getElementById('mobile-menu-close');
      const drawer = document.getElementById('mobile-menu-drawer');
      const overlay = document.getElementById('mobile-menu-overlay');

      if (!drawer) return;

      function slideMobileMenu() {
          if (drawer.style.right === '0px') {
              drawer.style.right = '-100%';
              if(overlay) overlay.style.display = 'none';
              document.body.style.overflow = 'auto'; // allow scrolling
          } else {
              drawer.style.right = '0px';
              if(overlay) overlay.style.display = 'block';
              document.body.style.overflow = 'hidden'; // block background scroll
          }
      }

      if (trigger) trigger.addEventListener('click', slideMobileMenu);
      if (close) close.addEventListener('click', slideMobileMenu);
      if (overlay) overlay.addEventListener('click', slideMobileMenu);
  });

});
