// Opens gallery photos in a viewer. Without JavaScript, each photo is a plain link to its large version.
(function () {
	const links = Array.from(document.querySelectorAll('.gallery a'));
	const viewer = document.querySelector('.viewer');
	if (!links.length || !viewer || !viewer.showModal) return;

	const photo = viewer.querySelector('img');
	const caption = viewer.querySelector('.viewer_caption');
	let current = 0;

	function show(index) {
		current = (index + links.length) % links.length;
		const link = links[current];
		const text = link.parentElement.querySelector('figcaption');
		photo.src = link.href;
		photo.alt = link.querySelector('img').alt;
		caption.textContent = text ? text.textContent : '';
	}

	links.forEach(function (link, index) {
		link.addEventListener('click', function (event) {
			// Leave "open in new tab" clicks alone.
			if (event.ctrlKey || event.metaKey || event.shiftKey) return;
			event.preventDefault();
			show(index);
			viewer.showModal();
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

	viewer.addEventListener('close', function () {
		photo.removeAttribute('src');
		links[current].focus();
	});
})();
