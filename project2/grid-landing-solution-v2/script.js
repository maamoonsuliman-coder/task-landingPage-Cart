const button = document.querySelector('#menu-btn');
const icon = document.querySelector('#menu-icon');
const menu = document.querySelector('#menu');
const overlay = document.querySelector('#overlay');
const content = document.querySelector('#content');

function setMenu(open) {
  button.setAttribute('aria-expanded', open);
  menu.hidden = !open;
  overlay.hidden = !open;
  content.inert = open; 
  icon.src = `./assets/images/icon-${open ? 'close' : 'menu'}.svg`;
}

button.addEventListener('click', () => setMenu(menu.hidden));
overlay.addEventListener('click', () => setMenu(false));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    button.focus();
  }
});
