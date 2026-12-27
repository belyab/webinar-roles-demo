// Original desktop and font assets reused from the previous webinar prototype.
const stage = document.querySelector('.stage');
const image = document.createElement('img');
image.src = 'assets/a19c0.png'; image.alt = ''; image.className = 'desktop-background';
stage.prepend(image);
document.querySelector('.appnav').remove(); document.querySelector('.calendar').remove();
function glyph(selector, code) { document.querySelectorAll(selector).forEach(el => { el.textContent = String.fromCodePoint(code); el.classList.add('kit-icon'); }); }
glyph('.check',0xe616); glyph('.round',0xeadd); glyph('.section-title .icon:not(.search)',0xe654); glyph('.search',0xe662); glyph('.chips .plus',0xe95d);
document.querySelector('.me').innerHTML = 'Я <span class="kit-icon">&#xea90;</span>';
document.querySelector('.rail').innerHTML = `<button class="panel-close" aria-label="Закрыть"><img src="assets/a9caf.svg" alt=""></button><span class="toolbar-icon">&#xea2f;</span><span class="toolbar-icon">&#xebbb;</span><span class="toolbar-icon">&#xe6a7;</span><span class="toolbar-icon">&#xebb3;</span><span class="toolbar-icon">&#xe9d9;</span><div class="toolbar-end"><span class="toolbar-date">16<small>чт</small></span><span class="toolbar-icon">&#xe636;</span><span class="toolbar-icon">&#xe65d;</span><button class="help" aria-label="Справка"><img src="assets/d9537.svg" alt=""></button></div>`;
const system = document.createElement('aside');
system.className = 'system'; system.setAttribute('aria-label','Системная область');
system.innerHTML = `<div class="device-info"><div class="device"><img src="assets/78a2d.svg" alt=""></div><div class="device-label">1024х768&nbsp; ноутбук (4:3)</div></div><section class="options"><div class="option-title">Место</div><div class="option"><label><input type="radio" name="place" checked>Карточка вебинара</label><label><input type="radio" name="place" disabled>Окно трансляции</label></div></section><section class="options"><div class="option-title">Представление</div><div class="option"><label><input type="radio" name="representation" checked>Пустое</label><label><input type="radio" name="representation" disabled>Типовое</label></div></section><footer><div class="status"><span class="kit-icon">&#xe657;</span> Итерации с директором</div><div>Окно трансляции</div><div class="credit"><span>Design:</span> Байгулова Эльмира</div><div class="developer"><span>Develop:</span></div></footer>`;
stage.after(system);
