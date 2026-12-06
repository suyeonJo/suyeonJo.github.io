/* 목차 하이라이트만 합니다.
   - 위쪽 메뉴: 지금 보고 있는 구역을 밝게
   - 프로젝트 빠른 이동(넓은 화면): 지금 보고 있는 프로젝트를 밝게
   스크립트가 꺼져 있어도 모든 링크는 그대로 동작합니다. */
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
  var lastTop = null;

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

    /* 좁은 화면에서 메뉴가 옆으로 넘칠 때, 밝아진 메뉴가 보이게 옮깁니다 */
    if (nav && current && current !== lastTop && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = current.link.offsetLeft - (nav.clientWidth - current.link.offsetWidth) / 2;
    }
    lastTop = current;

    mark(projects, pick(projects, line));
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
