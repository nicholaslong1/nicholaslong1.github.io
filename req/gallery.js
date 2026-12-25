// Opens photos in a viewer and adds scroll arrows to album rows.
// Without JavaScript, each photo is a plain link to its large version and rows still scroll.
(function () {
	const viewer = document.querySelector('.viewer');

	document.querySelectorAll('.row').forEach(function (row) {
		const strip = row.querySelector('.strip');
		const name = row.querySelector('h2').textContent;
		const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

		function arrow(className, symbol, label, direction) {
			const button = document.createElement('button');
			button.type = 'button';
			button.className = 'row_arrow ' + className;
			button.textContent = symbol;
			button.setAttribute('aria-label', label + ' in ' + name);
			button.addEventListener('click', function () {
				strip.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: calm.matches ? 'auto' : 'smooth' });
			});
			row.append(button);
			return button;
		}

		const back = arrow('back', '\u2039', 'Earlier photos', -1);
		const forward = arrow('forward', '\u203a', 'More photos', 1);

		function update() {
			back.hidden = strip.scrollLeft < 10;
			forward.hidden = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 10;
		}
		strip.addEventListener('scroll', update, { passive: true });
		new ResizeObserver(update).observe(strip);
		update();
	});

	if (!viewer || !viewer.showModal) return;

	const photo = viewer.querySelector('img');
	const count = viewer.querySelector('.viewer_count');
	let links = [];
	let current = 0;

	function show(index) {
		current = (index + links.length) % links.length;
		const link = links[current];
		photo.src = link.href;
		photo.alt = link.querySelector('img').alt;
		photo.title = photo.alt;
		count.textContent = (current + 1) + ' of ' + links.length;
	}

	// Previous and Next stay within the album that was clicked.
	document.querySelectorAll('.gallery, .strip').forEach(function (album) {
		const albumLinks = Array.from(album.querySelectorAll('a'));
		albumLinks.forEach(function (link, index) {
			link.addEventListener('click', function (event) {
				// Leave "open in new tab" clicks alone.
				if (event.ctrlKey || event.metaKey || event.shiftKey) return;
				event.preventDefault();
				links = albumLinks;
				show(index);
				viewer.showModal();
			});
		});
	});

	viewer.addEventListener('click', function (event) {
		const step = event.target.dataset.step;
		if (step) show(current + Number(step));
		else if (event.target === viewer || 'close' in event.target.dataset) viewer.close();
	});

	viewer.addEventListener('keydown', function (event) {
		if (event.key === 'ArrowLeft') show(current - 1);
		if (event.key === 'ArrowRight') show(current + 1);
	});

	// Swipe left or right on a phone.
	let startX = null;
	viewer.addEventListener('touchstart', function (event) {
		startX = event.touches.length === 1 ? event.touches[0].clientX : null;
	}, { passive: true });
	viewer.addEventListener('touchend', function (event) {
		if (startX === null) return;
		const moved = event.changedTouches[0].clientX - startX;
		if (Math.abs(moved) > 50) show(current + (moved < 0 ? 1 : -1));
		startX = null;
	});

	viewer.addEventListener('close', function () {
		photo.removeAttribute('src');
		links[current].focus();
	});
})();
