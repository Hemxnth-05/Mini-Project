(function () {
	'use strict';

	var storageKey = 'shopMartCart';
	var products = {
		'sony-tv': {
			name: 'Sony Smart TV - 2015',
			price: 54999,
			image: 'images/product-tv.svg'
		},
		'iphone-xr': {
			name: 'Apple iPhone XR 64GB',
			price: 47999,
			image: 'img/product-5.jpg'
		},
		'samsung-mobile': {
			name: 'Samsung Smart Mobile',
			price: 21999,
			image: 'img/product-1.jpg'
		},
		'macbook': {
			name: 'Apple Macbook Pro MQ032',
			price: 85999,
			image: 'images/1_tb.jpg'
		},
		'jbl-speaker': {
			name: 'JBL Portable Speaker',
			price: 6499,
			image: 'images/product-speaker.svg'
		},
		'boat-headphones': {
			name: 'Boat Wireless Headphones',
			price: 2499,
			image: 'images/product-headphones.svg'
		},
		'mi-band': {
			name: 'Mi Smart Band 3',
			price: 1999,
			image: 'images/product-smart-band.svg'
		},
		'washing-machine': {
			name: 'Fully Automatic Washing Machine',
			price: 26999,
			image: 'images/product-washing-machine.svg'
		}
	};
	var homeProductIds = [
		'macbook',
		'iphone-xr',
		'samsung-mobile',
		'sony-tv',
		'jbl-speaker',
		'boat-headphones',
		'mi-band',
		'washing-machine'
	];

	function readCart() {
		var savedCart = localStorage.getItem(storageKey);
		if (savedCart === null) {
			var initialCart = [
				{ id: 'sony-tv', quantity: 1 },
				{ id: 'iphone-xr', quantity: 1 },
				{ id: 'samsung-mobile', quantity: 1 },
				{ id: 'macbook', quantity: 1 }
			];
			localStorage.setItem(storageKey, JSON.stringify(initialCart));
			return initialCart;
		}
		return JSON.parse(savedCart);
	}

	function saveCart(cart) {
		localStorage.setItem(storageKey, JSON.stringify(cart));
	}

	function getItems() {
		return readCart().map(function (item) {
			var product = products[item.id];
			return {
				id: item.id,
				name: product.name,
				unitPrice: product.price,
				quantity: item.quantity,
				image: product.image,
				total: product.price * item.quantity
			};
		});
	}

	function clearCart() {
		saveCart([]);
		renderCart();
	}

	function addItem(productId, quantity) {
		if (!products[productId]) {
			throw new Error('Unknown product: ' + productId);
		}
		var cart = readCart();
		var existingItem = cart.find(function (item) {
			return item.id === productId;
		});
		if (existingItem) {
			existingItem.quantity += quantity;
		} else {
			cart.push({ id: productId, quantity: quantity });
		}
		saveCart(cart);
		renderCart();
	}

	function formatPrice(value) {
		return '₹' + value.toLocaleString('en-IN');
	}

	function renderCart() {
		var cartItems = document.getElementById('cartItems');
		if (!cartItems) {
			return;
		}

		var cart = readCart();
		cartItems.replaceChildren();
		var subtotal = 0;
		cart.forEach(function (item) {
			var product = products[item.id];
			var row = document.createElement('tr');
			row.className = 'cart_item';
			var lineTotal = product.price * item.quantity;
			subtotal += lineTotal;
			row.innerHTML =
				'<td class="product-remove"><button type="button" class="remove" data-product-id="' + item.id + '" aria-label="Remove ' + product.name + '">×</button></td>' +
				'<td class="product-thumbnail"><img width="100" height="100" alt="' + product.name + '" class="shop_thumbnail" src="' + product.image + '"></td>' +
				'<td class="product-name">' + product.name + '</td>' +
				'<td class="product-price"><span class="amount">' + formatPrice(product.price) + '</span></td>' +
				'<td class="product-quantity"><div class="quantity buttons_added">' +
				'<button type="button" class="minus" data-product-id="' + item.id + '" aria-label="Decrease quantity">−</button>' +
				'<input type="number" class="input-text qty text" title="Qty" value="' + item.quantity + '" min="1" step="1" data-product-id="' + item.id + '">' +
				'<button type="button" class="plus" data-product-id="' + item.id + '" aria-label="Increase quantity">+</button>' +
				'</div></td>' +
				'<td class="product-subtotal"><span class="amount">' + formatPrice(lineTotal) + '</span></td>';
			cartItems.appendChild(row);
		});

		if (cart.length === 0) {
			var emptyRow = document.createElement('tr');
			emptyRow.innerHTML = '<td colspan="6">Your cart is empty. Add a product to get started.</td>';
			cartItems.appendChild(emptyRow);
		}

		document.getElementById('cartSubtotal').textContent = formatPrice(subtotal);
		document.getElementById('cartTotal').textContent = formatPrice(subtotal);
	}

	function updateQuantity(productId, quantity) {
		var cart = readCart();
		var item = cart.find(function (entry) {
			return entry.id === productId;
		});
		if (!item) {
			return;
		}
		item.quantity = Math.max(1, quantity);
		saveCart(cart);
		renderCart();
	}

	function setupHomeProductButtons() {
		var cards = document.querySelectorAll('.product-area .col-3');
		var isUsdStorefront = /index_usd\.html$/i.test(window.location.pathname);
		Array.prototype.forEach.call(cards, function (card, index) {
			var productId = homeProductIds[index % homeProductIds.length];
			var product = products[productId];
			var title = card.querySelector('.caption h4');
			var price = card.querySelector('.caption .price');
			var image = card.querySelector('a > img');
			if (image) {
				image.src = product.image;
				image.alt = product.name;
			}
			if (title) {
				title.textContent = product.name;
			}
			if (!isUsdStorefront) {
				if (price) {
					price.innerHTML = '<i class="fas fa-rupee-sign"></i> ' + product.price.toLocaleString('en-IN');
				}
			}
			var addButton = document.createElement('button');
			addButton.type = 'button';
			addButton.className = 'cart-add-button';
			addButton.dataset.productId = productId;
			addButton.textContent = 'Add to Cart';
			card.appendChild(addButton);
		});
	}

	document.addEventListener('click', function (event) {
		var target = event.target;
		if (!(target instanceof Element)) {
			return;
		}
		var addButton = target.closest('.cart-add-button, .addtocart[data-product-id], .add_to_cart_button[data-product-id]');
		if (addButton) {
			event.preventDefault();
			addItem(addButton.dataset.productId, 1);
			addButton.textContent = 'Added to Cart';
			return;
		}

		var cartButton = target.closest('#cartItems button[data-product-id]');
		if (!cartButton) {
			return;
		}
		event.preventDefault();
		var cart = readCart();
		var productId = cartButton.dataset.productId;
		if (cartButton.classList.contains('remove')) {
			saveCart(cart.filter(function (item) {
				return item.id !== productId;
			}));
			renderCart();
		} else {
			var item = cart.find(function (entry) {
				return entry.id === productId;
			});
			if (item) {
				updateQuantity(productId, item.quantity + (cartButton.classList.contains('plus') ? 1 : -1));
			}
		}
	});

	document.addEventListener('change', function (event) {
		var target = event.target;
		if (target instanceof HTMLInputElement && target.matches('#cartItems input.qty')) {
			var quantity = parseInt(target.value, 10);
			updateQuantity(target.dataset.productId, Number.isFinite(quantity) ? quantity : 1);
		}
	});

	window.ShopMartCart = {
		getItems: getItems,
		clear: clearCart
	};

	setupHomeProductButtons();
	renderCart();
}());
