
const $ = (selector) => document.querySelector(selector);
const productList = $('#products');
const cartItems = $('#cart-items');
const modal = $('#modal');

let products = [];
const cart = new Map(); 

const money = (value) => `$${value.toFixed(2)}`;
const getTotal = () => [...cart].reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);
const getCount = () => [...cart.values()].reduce((sum, qty) => sum + qty, 0);

function productTemplate(product, id) {
  const { image, name, category, price } = product;
  return `
    <li class="product" data-id="${id}">
      <div class="product__media">
        <picture>
          <source media="(min-width: 64rem)" srcset="${image.desktop}">
          <source media="(min-width: 40rem)" srcset="${image.tablet}">
          <img class="product__image" src="${image.mobile}" alt="${name}">
        </picture>

        <button class="add" type="button" data-action="add" aria-label="Add ${name} to cart">
          <span class="icon icon--cart"></span> Add to Cart
        </button>

        <div class="stepper" role="group" aria-label="${name} quantity" hidden>
          <button class="step" type="button" data-action="decrease" aria-label="Decrease ${name}">
            <span class="icon icon--minus"></span>
          </button>
          <span class="quantity">0</span>
          <button class="step" type="button" data-action="increase" aria-label="Increase ${name}">
            <span class="icon icon--plus"></span>
          </button>
        </div>
      </div>
      <p class="product__category">${category}</p>
      <h2 class="product__name">${name}</h2>
      <p class="product__price">${money(price)}</p>
    </li>`;
}

function updateProducts() {
  productList.querySelectorAll('.product').forEach((card) => {
    const qty = cart.get(Number(card.dataset.id)) || 0;
    card.classList.toggle('is-selected', qty > 0);
    card.querySelector('.add').hidden = qty > 0;
    card.querySelector('.stepper').hidden = qty === 0;
    card.querySelector('.quantity').textContent = qty;
  });
}

function updateCart() {
  $('#cart-count').textContent = getCount();
  $('#cart-empty').hidden = cart.size > 0;
  $('#cart-full').hidden = cart.size === 0;
  $('#cart-total').textContent = money(getTotal());

  cartItems.innerHTML = [...cart].map(([id, qty]) => {
    const { name, price } = products[id];
    return `
      <li class="item">
        <div>
          <h3 class="item__name">${name}</h3>
          <p class="item__info">
            <b>${qty}x</b>
            <span>@ ${money(price)}</span>
            <strong>${money(price * qty)}</strong>
          </p>
        </div>
        <button class="remove" type="button" data-id="${id}" aria-label="Remove ${name}">
          <span class="icon icon--remove"></span>
        </button>
      </li>`;
  }).join('');
}

function setQuantity(id, qty) {
  if (qty > 0) cart.set(id, qty);
  else cart.delete(id);
  updateProducts();
  updateCart();
  $('#status').textContent = `${products[id].name}: ${qty}. Order total ${money(getTotal())}`;
}

productList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const card = button.closest('.product');
  const id = Number(card.dataset.id);
  const action = button.dataset.action;
  const current = cart.get(id) || 0;

  setQuantity(id, action === 'decrease' ? current - 1 : current + 1);


  if (action === 'add') card.querySelector('[data-action="increase"]').focus();
  if (!cart.has(id)) card.querySelector('.add').focus();
});

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('.remove');
  if (!button) return;

  const position = [...cartItems.querySelectorAll('.remove')].indexOf(button);
  setQuantity(Number(button.dataset.id), 0);

  const remaining = cartItems.querySelectorAll('.remove');
  const next = remaining[Math.min(position, remaining.length - 1)];
  (next || $('#cart-title')).focus();
});

$('#confirm').addEventListener('click', () => {
  $('#summary-items').innerHTML = [...cart].map(([id, qty]) => {
    const { name, price, image } = products[id];
    return `
      <li class="item">
        <img src="${image.thumbnail}" alt="" width="48" height="48">
        <div class="item__details">
          <h3 class="item__name">${name}</h3>
          <p class="item__info"><b>${qty}x</b> <span>@ ${money(price)}</span></p>
        </div>
        <strong>${money(price * qty)}</strong>
      </li>`;
  }).join('');
  $('#summary-total').textContent = money(getTotal());
  modal.showModal();
});

$('#new-order').addEventListener('click', () => {
  cart.clear();
  updateProducts();
  updateCart();
  modal.close();
  productList.querySelector('.add').focus();
});

async function init() {
  try {
    const response = await fetch('./data.json');
    if (!response.ok) throw new Error(response.status);
    products = await response.json();
    productList.innerHTML = products.map(productTemplate).join('');
    updateCart();
  } catch (error) {
    console.error(error);
    productList.innerHTML = '<li>Could not load products. Open the project with Live Server.</li>';
  }
}

init();
