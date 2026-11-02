const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#main-menu');

function setMenu(open) {
    menu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open);
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuToggle.textContent = open ? '\u2715' : '\u2630';
}

menuToggle.addEventListener('click', () => {
    setMenu(!menu.classList.contains('open'));
});

menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
});