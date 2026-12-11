(function () {
  var root = document.getElementById('method-figure');
  if (!root) return;

  var stages = [
    { n: '1', name: 'Initial State', caption: 'Gaze ray in the scene, nothing selected', tag: 'MOSTLY SHARED', slug: 'initial-state', varies: false },
    { n: '2', name: 'Mode Activation', caption: 'Gaze on target + NDH gesture starts scaling', tag: 'VARIES', slug: 'mode-activation', varies: true },
    { n: '3', name: 'Scale Manipulation', caption: 'Hand motion sets the scale factor', tag: 'VARIES', slug: 'scale-manipulation', varies: true },
    { n: '4', name: 'Confirmation', caption: 'Gesture ends, scale is confirmed', tag: 'MOSTLY SHARED', slug: 'confirmation', varies: false }
  ];

  var groups = [
    { id: 'pinch', name: 'Pinch Based', why: 'Hold the pinch and move the hand', color: '#15803D', tint: '#E4F5EA',
      rows: [{ id: 'uniDepth', hands: 'NDH only' }, { id: 'uniAngle', hands: 'NDH only' }] },
    { id: 'micro', name: 'Micro gesture', why: 'Scale with a small tap and swipe', color: '#B45309', tint: '#FEF1D6',
      rows: [{ id: 'uniMicro', hands: 'NDH only' }] },
    { id: 'semi', name: 'Semi-pinch Based', why: 'Scale by spreading the fingers', color: '#2563EB', tint: '#E3ECFE',
      rows: [{ id: 'uniSemi', hands: 'NDH only' }, { id: 'biSemi', hands: 'Both hands' }] },
    { id: 'both', name: 'Both-hand Based', why: 'Both hands pinch; the distance between hands sets the scale', color: '#6B7280', tint: '#F1F2F4',
      rows: [{ id: 'biDistance', hands: 'Both hands', baseline: true }] }
  ];

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var openRow = null;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function playIcon(size) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 52 52');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('aria-hidden', 'true');
    var circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '26');
    circle.setAttribute('cy', '26');
    circle.setAttribute('r', '24');
    var triangle = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    triangle.setAttribute('points', '21,16 37,26 21,36');
    svg.appendChild(circle);
    svg.appendChild(triangle);
    return svg;
  }

  function cellSrc(technique, slug) {
    return './assets/method/cells/' + technique.toLowerCase() + '-' + slug + '.png';
  }

  var videos = {
    uniDepth: './src/uniDepth_Clutching-9381.mp4',
    uniAngle: './src/uniAngle_Clutching-9387.mp4',
    uniMicro: './src/uniMicro_Clutcihng-9410.mp4',
    uniSemi: './src/uniSemi_Clutching-9419.mp4',
    biSemi: './src/biSemi_Clutching-9422.mp4',
    biDistance: './src/biDistance_Clutching-9445.mp4'
  };

  function videoSrc(technique) {
    return videos[technique] || '';
  }

  var board = el('div', 'method-board');

  var legend = el('div', 'method-legend');
  legend.appendChild(el('p', null, 'NDH = non-dominant hand  ·  DH = dominant hand'));
  legend.appendChild(el('p', null, 'uni… = NDH only, DH stays free  ·  bi… = both hands'));
  board.appendChild(legend);

  var hint = el('div', 'method-hint');
  hint.appendChild(playIcon(26));
  hint.appendChild(el('span', null, 'Hover a row to play its demo video'));
  board.appendChild(hint);

  var head = el('div', 'method-head');
  head.appendChild(el('p', 'method-head-label', 'Grouped by the gesture that sets the scale'));
  head.appendChild(el('p', 'method-head-tech', 'Technique'));
  var stageWrap = el('div', 'method-stages');
  stages.forEach(function (stage) {
    var block = el('div', 'method-stage ' + (stage.varies ? 'is-varies' : 'is-shared'));
    var kicker = el('div', 'method-kicker');
    var badge = el('span', 'method-badge');
    badge.appendChild(el('span', null, stage.n));
    kicker.appendChild(badge);
    kicker.appendChild(el('span', 'method-tag', stage.tag));
    block.appendChild(kicker);
    block.appendChild(el('p', 'method-stage-name', stage.name));
    block.appendChild(el('p', 'method-stage-caption', stage.caption));
    stageWrap.appendChild(block);
  });
  head.appendChild(stageWrap);
  board.appendChild(head);

  var groupWrap = el('div', 'method-groups');

  function closeRow(row) {
    if (!row) return;
    row.dataset.want = '0';
    row.classList.remove('is-open');
    var button = row.querySelector('.method-play');
    var pop = row.querySelector('.method-popover');
    var video = row.querySelector('video');
    if (button) button.setAttribute('aria-expanded', 'false');
    if (pop) pop.hidden = true;
    if (video) {
      video.pause();
      try { video.currentTime = 0; } catch (err) { /* not seekable yet */ }
    }
    if (openRow === row) openRow = null;
  }

  function markMissing(row) {
    row.classList.add('is-novideo');
    var pop = row.querySelector('.method-popover');
    var video = row.querySelector('video');
    if (pop) pop.hidden = true;
    if (video) {
      video.pause();
      try { video.currentTime = 0; } catch (err) { /* not seekable yet */ }
    }
  }

  function reveal(row) {
    if (row.dataset.want !== '1') return;
    if (openRow && openRow !== row) closeRow(openRow);
    var pop = row.querySelector('.method-popover');
    var video = row.querySelector('video');
    var button = row.querySelector('.method-play');
    pop.hidden = false;
    row.classList.add('is-open');
    openRow = row;
    if (button) button.setAttribute('aria-expanded', 'true');
    if (reduceMotion) {
      video.controls = true;
      video.pause();
      return;
    }
    var pending = video.play();
    if (pending && pending.catch) pending.catch(function () {});
  }

  function showHighlight(row) {
    if (openRow && openRow !== row) closeRow(openRow);
    row.classList.add('is-open');
    openRow = row;
  }

  function openRowNow(row) {
    row.dataset.want = '1';
    if (row.classList.contains('is-novideo')) {
      showHighlight(row);
      return;
    }
    var video = row.querySelector('video');
    if (!video.getAttribute('src')) {
      video.preload = 'metadata';
      video.src = row.getAttribute('data-video');
    }
    if (video.error) {
      markMissing(row);
      showHighlight(row);
      return;
    }
    if (video.readyState >= 1) reveal(row);
    else video.addEventListener('loadedmetadata', function () { reveal(row); }, { once: true });
  }

  groups.forEach(function (group) {
    var section = el('section', 'method-group');
    section.style.setProperty('--group', group.color);
    section.style.setProperty('--tint', group.tint);

    var label = el('div', 'method-group-label');
    label.style.gridRow = '1 / span ' + group.rows.length;
    label.appendChild(el('h3', 'method-group-name', group.name));
    label.appendChild(el('p', 'method-group-why', group.why));
    section.appendChild(label);

    group.rows.forEach(function (technique, index) {
      var row = el('div', 'method-row');
      row.style.gridRow = String(index + 1);
      row.setAttribute('data-video', videoSrc(technique.id));
      row.dataset.want = '0';

      var tech = el('div', 'method-tech');
      tech.appendChild(el('p', 'method-tech-name', technique.id));
      if (technique.baseline) tech.appendChild(el('p', 'method-baseline', '(baseline)'));
      var pill = el('span', 'method-pill ' + (technique.hands === 'NDH only' ? 'is-dark' : 'is-light'), technique.hands);
      tech.appendChild(pill);

      var button = el('button', 'method-play');
      button.type = 'button';
      button.setAttribute('aria-label', 'Play demo: ' + technique.id);
      button.setAttribute('aria-expanded', 'false');
      button.appendChild(playIcon(48));
      tech.appendChild(button);
      row.appendChild(tech);

      var strip = el('div', 'method-strip');
      stages.forEach(function (stage) {
        var img = el('img');
        img.src = cellSrc(technique.id, stage.slug);
        img.alt = technique.id + ', ' + stage.name;
        if (!stage.varies) img.classList.add('is-dim');
        strip.appendChild(img);
      });
      row.appendChild(strip);

      var pop = el('div', 'method-popover');
      pop.hidden = true;
      var video = el('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.preload = 'none';
      video.addEventListener('error', function () {
        if (!video.getAttribute('src')) return;
        markMissing(row);
        if (row.dataset.want === '1') showHighlight(row);
      });
      pop.appendChild(video);
      row.appendChild(pop);

      if (canHover) {
        row.addEventListener('mouseenter', function () { openRowNow(row); });
        row.addEventListener('mouseleave', function () { closeRow(row); });
      }

      button.addEventListener('focus', function () { openRowNow(row); });
      button.addEventListener('blur', function () {
        window.setTimeout(function () {
          if (!row.contains(document.activeElement)) closeRow(row);
        }, 0);
      });
      button.addEventListener('click', function () {
        if (canHover) return;
        if (row.classList.contains('is-open')) closeRow(row);
        else openRowNow(row);
      });

      section.appendChild(row);
    });

    groupWrap.appendChild(section);
  });

  board.appendChild(groupWrap);
  root.appendChild(board);

  root.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.stopPropagation();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !openRow) return;
    var button = openRow.querySelector('.method-play');
    closeRow(openRow);
    if (button) button.blur();
  });

  document.addEventListener('pointerdown', function (event) {
    if (canHover || !openRow) return;
    if (!openRow.contains(event.target)) closeRow(openRow);
  });

  function fit() {
    var width = root.clientWidth;
    if (!width) return;
    var scale = width / 1920;
    board.style.transform = 'scale(' + scale + ')';
    root.style.height = (board.offsetHeight * scale) + 'px';
  }

  if (window.ResizeObserver) {
    var observer = new ResizeObserver(fit);
    observer.observe(root);
  } else {
    window.addEventListener('resize', fit);
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('load', fit);
  fit();
})();
