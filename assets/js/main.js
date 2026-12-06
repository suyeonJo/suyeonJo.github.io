/* 두 가지만 합니다.
   1. 목차 하이라이트
      - 위쪽 메뉴: 지금 보고 있는 구역을 밝게
      - 프로젝트 빠른 이동: 지금 보고 있는 프로젝트를 밝게
   2. 화면 그림 크게 보기 (dialog)
   스크립트가 꺼져 있어도 모든 링크는 그대로 동작합니다.
   화면 그림 링크는 이미지 파일을 바로 엽니다. */
(function () {
  'use strict';

  function collect(selector) {
    var out = [];
    var links = document.querySelectorAll(selector);
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('data-spy');
      var target = document.getElementById(id);
      if (target) { out.push({ link: links[i], target: target }); }
    }
    return out;
  }

  var top = collect('.nav a[data-spy]');
  var projects = collect('.pnav a[data-spy]');
  var nav = document.querySelector('.nav');
  var pnav = document.querySelector('.pnav ul');
  var lastTop = null;
  var lastProject = null;

  /* 옆으로 넘치는 메뉴에서, 밝아진 항목이 가운데쯤 보이게 옮깁니다 */
  function reveal(box, link) {
    if (!box || !link || box.scrollWidth <= box.clientWidth) { return; }
    var a = link.getBoundingClientRect();
    var b = box.getBoundingClientRect();
    box.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2);
  }

  function pick(items, line) {
    var found = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].target.getBoundingClientRect().top <= line) { found = items[i]; }
    }
    return found;
  }

  function mark(items, current) {
    for (var i = 0; i < items.length; i++) {
      if (items[i] === current) { items[i].link.setAttribute('aria-current', 'true'); }
      else { items[i].link.removeAttribute('aria-current'); }
    }
  }

  function update() {
    var line = Math.min(window.innerHeight * 0.4, 260);
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    var current = atEnd && top.length ? top[top.length - 1] : (pick(top, line) || top[0]);
    mark(top, current);

    if (current && current !== lastTop) { reveal(nav, current.link); }
    lastTop = current;

    var project = pick(projects, line);
    mark(projects, project);
    if (project && project !== lastProject) { reveal(pnav, project.link); }
    lastProject = project;
  }

  var waiting = false;
  function onScroll() {
    if (waiting) { return; }
    waiting = true;
    window.requestAnimationFrame(function () { waiting = false; update(); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* 화면 그림 크게 보기 */
(function () {
  'use strict';

  var box = document.getElementById('lb');
  if (!box || typeof box.showModal !== 'function') { return; }
  var body = document.getElementById('lb-body');
  var cap = document.getElementById('lb-cap');
  var closeBtn = document.getElementById('lb-x');
  var sizeBtn = document.getElementById('lb-z');
  var opener = null;
  var big = null;

  function empty() {
    while (body.firstChild) { body.removeChild(body.firstChild); }
    big = null;
  }

  function setActual(on) {
    if (on) { body.classList.add('is-actual'); } else { body.classList.remove('is-actual'); }
    sizeBtn.textContent = on ? '화면에 맞춤' : '원래 크기';
  }

  /* 줄어든 채로 보일 때만 '원래 크기' 버튼을 보여 줍니다 */
  function checkSize() {
    if (!big || body.classList.contains('is-actual')) { return; }
    sizeBtn.hidden = !(big.naturalWidth > big.clientWidth + 1);
  }

  function toggle() {
    if (sizeBtn.hidden) { return; }
    setActual(!body.classList.contains('is-actual'));
  }

  function open(link) {
    var small = link.querySelector('img');
    var figure = link.closest('figure');
    var caption = figure ? figure.querySelector('figcaption') : null;

    empty();
    big = document.createElement('img');
    big.alt = small ? small.alt : '';
    if (small && small.getAttribute('width')) {
      big.setAttribute('width', small.getAttribute('width'));
      big.setAttribute('height', small.getAttribute('height'));
    }
    big.addEventListener('load', checkSize);
    big.addEventListener('click', toggle);
    big.src = link.getAttribute('href');
    body.appendChild(big);

    cap.textContent = caption ? caption.textContent : '';
    sizeBtn.hidden = true;
    setActual(false);
    opener = link;
    box.showModal();
    checkSize();
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) { return; }
    var target = event.target;
    var link = target && target.closest ? target.closest('a.zoom') : null;
    if (!link) { return; }
    event.preventDefault();
    open(link);
  });

  closeBtn.addEventListener('click', function () { box.close(); });
  sizeBtn.addEventListener('click', toggle);
  /* 창 바깥(어두운 곳)을 누르면 닫습니다 */
  box.addEventListener('click', function (event) { if (event.target === box) { box.close(); } });
  box.addEventListener('close', function () {
    empty();
    if (opener) { opener.focus(); }
    opener = null;
  });
  window.addEventListener('resize', checkSize);
})();
