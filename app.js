document.addEventListener('DOMContentLoaded', () => {
    let cart = JSON.parse(localStorage.getItem('LMT_GEAR_CART')) || [];

    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartBadge = document.getElementById('cart-badge');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotal = document.getElementById('cart-total');

    function openCart() {
        if (cartSidebar) {
            cartSidebar.classList.add('active');
            cartOverlay.classList.add('active');
            renderCart();
        }
    }
    function closeCart() {
        if (cartSidebar) {
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
        }
    }

    document.getElementById('cart-open-btn')?.addEventListener('click', openCart);
    document.getElementById('cart-close-btn')?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);

    function renderCart() {
        if (cartBadge) cartBadge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (!cartItemsContainer || !cartTotal) return;

        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; color:#86868b; margin-top:20px;">Votre équipement est vide.</p>';
        } else {
            cart.forEach((item, index) => {
                totalPrice += item.price * item.quantity;
                const itemEl = document.createElement('div');
                itemEl.classList.add('cart-item');
                itemEl.innerHTML = `
                    <div class="item-info">
                        <h4>${item.title}</h4>
                        <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 2px;">${item.variant || 'Standard'}</p>
                        <p class="item-price-qty">${item.price.toFixed(2)} € x ${item.quantity}</p>
                        <button class="remove-btn" data-index="${index}">Retirer</button>
                    </div>
                    <div class="item-total">
                        <strong>${(item.price * item.quantity).toFixed(2)} €</strong>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }
        cartTotal.textContent = totalPrice.toFixed(2) + ' €';

        cartItemsContainer.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                cart.splice(e.target.getAttribute('data-index'), 1);
                localStorage.setItem('LMT_GEAR_CART', JSON.stringify(cart));
                renderCart();
            });
        });
    }

    function addToCart(product) {
        const uniqueId = `${product.id}_${product.variant || 'std'}`;
        const existingItem = cart.find(item => item.uniqueId === uniqueId);
        if (existingItem) existingItem.quantity += product.quantity;
        else cart.push({ uniqueId, ...product });

        localStorage.setItem('LMT_GEAR_CART', JSON.stringify(cart));
        renderCart();
        openCart(); 
    }

    // Filtres d'Accueil
    const filterBtns = document.querySelectorAll('.filter-btn');
    const products = document.querySelectorAll('.product-card');

    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filterValue = btn.getAttribute('data-filter');

                products.forEach(product => {
                    if (filterValue === 'all' || product.getAttribute('data-category') === filterValue) {
                        product.style.display = 'flex';
                        product.style.animation = 'none';
                        product.offsetHeight; 
                        product.style.animation = 'fadeIn 0.5s ease forwards';
                    } else {
                        product.style.display = 'none';
                    }
                });
            });
        });
    }

    // Ajout Rapide (Accueil)
    document.querySelector('.product-grid')?.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-btn')) {
            e.preventDefault();
            addToCart({
                id: e.target.getAttribute('data-id'),
                title: e.target.getAttribute('data-title'),
                price: parseFloat(e.target.getAttribute('data-price')),
                quantity: 1,
                variant: 'Standard'
            });
        }
    });

    // Galerie & Formulaire (Pages Produits)
    const mainImage = document.getElementById('main-image');
    const thumbnails = document.querySelectorAll('.thumbnail');
    if (mainImage && thumbnails.length > 0) {
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', function() {
                mainImage.src = this.src;
                thumbnails.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
            });
        });
    }

    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            addToCart({
                id: productForm.getAttribute('data-product-id'),
                title: document.querySelector('.product-title').textContent,
                price: parseFloat(document.getElementById('product-page-price').getAttribute('data-raw-price')),
                quantity: parseInt(document.getElementById('quantity').value, 10),
                variant: document.getElementById('product-variant')?.value || 'Standard'
            });
        });
    }

    renderCart();
});