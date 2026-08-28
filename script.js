/* abhishek.routes — interactions */
(function () {
  'use strict';

  /* --- Year --- */
  document.querySelectorAll('#year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* --- Sticky nav shadow --- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Mobile nav toggle --- */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.classList.toggle('open', open);
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        toggle.classList.remove('open');
      }
    });
  }

  /* --- Scroll reveal --- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* --- Contact form: build a mailto so it works on static hosting --- */
  var form = document.getElementById('contactForm');
  if (form) {
    var note = document.getElementById('formNote');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.name.value || '').trim();
      var email = (form.email.value || '').trim();
      var engine = form.engine.value || '';
      var message = (form.message.value || '').trim();

      var subject = 'Routing consulting — ' + engine;
      var body =
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Need: ' + engine + '\n\n' +
        message + '\n';

      var href = 'mailto:8.7.1993abhishek@gmail.com' +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      window.location.href = href;

      if (note) {
        note.hidden = false;
        note.textContent = '↳ Opening your email client… if nothing happens, email 8.7.1993abhishek@gmail.com directly.';
      }
    });
  }

  /* ---------------------------------------------------------------
     Interactive background: mouse parallax + cursor spotlight +
     drifting route-node network. Disabled for reduced-motion.
     --------------------------------------------------------------- */
  (function interactiveBackground() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    var grid = document.querySelector('.bg-grid');
    var glow = document.querySelector('.bg-glow');

    // Cursor spotlight layer
    var spot = document.createElement('div');
    spot.className = 'bg-spot';
    document.body.appendChild(spot);

    // Route-node canvas
    var canvas = document.createElement('canvas');
    canvas.className = 'bg-net';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // node count scales with viewport, capped for performance
      var count = Math.max(24, Math.min(56, Math.round((W * H) / 30000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 0.8
        });
      }
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Pointer state, smoothed toward target
    var tx = 0, ty = 0;   // target, range ~[-0.5, 0.5]
    var cx = 0, cy = 0;   // current (lerped)
    var px = W / 2, py = H / 2; // pointer in px for network attraction

    window.addEventListener('mousemove', function (e) {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      px = e.clientX; py = e.clientY;
      spot.style.setProperty('--spot-x', e.clientX + 'px');
      spot.style.setProperty('--spot-y', e.clientY + 'px');
      if (!spot.classList.contains('on')) spot.classList.add('on');
    }, { passive: true });

    window.addEventListener('mouseleave', function () { spot.classList.remove('on'); });

    var LINK = 140;      // link distance
    var LINK2 = LINK * LINK;
    var running = true;

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(frame);
    });

    function frame() {
      if (!running) return;

      // Smooth the parallax
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;

      // Different depths for each layer
      if (grid) grid.style.transform = 'translate3d(' + (cx * -20) + 'px,' + (cy * -20) + 'px,0)';
      if (glow) glow.style.transform = 'translate3d(' + (cx * 42) + 'px,' + (cy * 42) + 'px,0)';
      canvas.style.transform = 'translate3d(' + (cx * 26) + 'px,' + (cy * 26) + 'px,0)';

      // Draw the network
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b;

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        // gentle drift
        a.x += a.vx; a.y += a.vy;

        // subtle attraction toward the cursor
        var dxp = px - a.x, dyp = py - a.y;
        var dp = Math.sqrt(dxp * dxp + dyp * dyp) || 1;
        if (dp < 220) {
          a.x += (dxp / dp) * 0.25;
          a.y += (dyp / dp) * 0.25;
        }

        // wrap around edges
        if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
      }

      // links
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < LINK2) {
            var alpha = (1 - d2 / LINK2) * 0.5;
            ctx.strokeStyle = 'rgba(74,222,128,' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // nodes
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.beginPath();
        ctx.fillStyle = 'rgba(134,255,158,.7)';
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
