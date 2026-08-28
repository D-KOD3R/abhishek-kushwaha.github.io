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

  /* ===============================================================
     Interactive routing background.
     - drifting node graph  + mouse parallax + cursor spotlight
     - when the cursor RESTS, that point becomes a "destination":
       a search expands from the last point and a route is drawn
       across the graph toward it, like a routing engine solving.
     Disabled for reduced-motion.
     =============================================================== */
  (function routingBackground() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    var grid = document.querySelector('.bg-grid');
    var glow = document.querySelector('.bg-glow');

    var spot = document.createElement('div');
    spot.className = 'bg-spot';
    document.body.appendChild(spot);

    var canvas = document.createElement('canvas');
    canvas.className = 'bg-net';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');

    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];
    var depot = { x: 70, y: 0 };

    function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      depot = { x: 70, y: H - 80 };

      var count = Math.max(28, Math.min(64, Math.round((W * H) / 26000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r: Math.random() * 1.5 + 0.8,
          hl: 0            // highlight energy (0..1), decays each frame
        });
      }
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    /* pointer + parallax state */
    var tx = 0, ty = 0, cx = 0, cy = 0;      // parallax target/current
    var px = -1, py = -1;                     // pointer px
    var lastMoveTs = 0;
    var route = null;                        // active route object
    var lastDest = null;                     // where we last routed to

    window.addEventListener('mousemove', function (e) {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      px = e.clientX; py = e.clientY;
      spot.style.setProperty('--spot-x', e.clientX + 'px');
      spot.style.setProperty('--spot-y', e.clientY + 'px');
      spot.classList.add('on');
      lastMoveTs = performance.now();
    }, { passive: true });

    window.addEventListener('mouseleave', function () { spot.classList.remove('on'); });

    /* greedy pathfinding across the node graph toward a destination */
    function buildRoute(origin, dest, ts) {
      var pts = [{ x: origin.x, y: origin.y }];
      var current = { x: origin.x, y: origin.y };
      var used = {};
      var guard = 0;
      while (dist(current, dest) > 110 && guard < 14) {
        guard++;
        var best = -1, bestScore = Infinity;
        for (var k = 0; k < nodes.length; k++) {
          if (used[k]) continue;
          var n = nodes[k];
          var dc = dist(current, n);
          if (dc > 300 || dc < 12) continue;          // reachable hop
          var dd = dist(n, dest);
          if (dd >= dist(current, dest)) continue;      // must make progress
          var score = dd + dc * 0.18;                   // prefer closing distance
          if (score < bestScore) { bestScore = score; best = k; }
        }
        if (best < 0) break;
        used[best] = true;
        nodes[best].hl = 1;                             // light up chosen node
        current = { x: nodes[best].x, y: nodes[best].y };
        pts.push(current);
      }
      pts.push({ x: dest.x, y: dest.y });

      // precompute cumulative lengths for the draw animation
      var seg = [], total = 0;
      for (var i = 1; i < pts.length; i++) {
        var L = dist(pts[i - 1], pts[i]);
        seg.push(L); total += L;
      }
      return {
        pts: pts, seg: seg, total: total,
        origin: { x: origin.x, y: origin.y },
        dest: { x: dest.x, y: dest.y },
        start: ts,
        dur: Math.min(3200, Math.max(1500, total * 2.4))   // slower, calmer solve
      };
    }

    function pointAt(r, len) {
      // position along the polyline at arc-length `len`
      if (len <= 0) return r.pts[0];
      var acc = 0;
      for (var i = 0; i < r.seg.length; i++) {
        if (acc + r.seg[i] >= len) {
          var t = (len - acc) / r.seg[i];
          var a = r.pts[i], b = r.pts[i + 1];
          return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        }
        acc += r.seg[i];
      }
      return r.pts[r.pts.length - 1];
    }

    var LINK2 = 140 * 140;
    var IDLE_MS = 120;
    var running = true;

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(frame);
    });

    function frame(ts) {
      if (!running) return;

      /* --- parallax --- */
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      if (grid) grid.style.transform = 'translate3d(' + (cx * -20) + 'px,' + (cy * -20) + 'px,0)';
      if (glow) glow.style.transform = 'translate3d(' + (cx * 42) + 'px,' + (cy * 42) + 'px,0)';
      canvas.style.transform = 'translate3d(' + (cx * 26) + 'px,' + (cy * 26) + 'px,0)';

      /* --- has the cursor come to rest? set a new destination --- */
      if (px >= 0 && (ts - lastMoveTs) > IDLE_MS) {
        var dest = { x: px, y: py };
        if (!lastDest || dist(lastDest, dest) > 40) {
          var origin = lastDest || depot;
          route = buildRoute(origin, dest, ts);
          lastDest = dest;
        }
      }

      ctx.clearRect(0, 0, W, H);
      var i, j, a, b;

      /* --- move + decay highlight --- */
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.hl > 0) a.hl -= 0.012;
        if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
      }

      /* --- ambient links --- */
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < LINK2) {
            var alpha = (1 - d2 / LINK2) * 0.4;
            ctx.strokeStyle = 'rgba(74,222,128,' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }

      /* --- the active route --- */
      if (route) {
        var p = Math.min(1, (ts - route.start) / route.dur);
        var eased = 1 - Math.pow(1 - p, 3);          // easeOutCubic
        var revealLen = route.total * eased;

        // expanding search ring from the origin (Dijkstra-ish frontier)
        if (p < 1) {
          var er = eased * (dist(route.origin, route.dest) + 90);
          ctx.strokeStyle = 'rgba(45,212,191,' + (0.12 * (1 - p)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(route.origin.x, route.origin.y, er, 0, Math.PI * 2); ctx.stroke();
        }

        // revealed portion of the path
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(134,255,158,.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(route.pts[0].x, route.pts[0].y);
        var acc = 0, done = false;
        for (i = 0; i < route.seg.length && !done; i++) {
          if (acc + route.seg[i] <= revealLen) {
            ctx.lineTo(route.pts[i + 1].x, route.pts[i + 1].y);
            acc += route.seg[i];
          } else {
            var head = pointAt(route, revealLen);
            ctx.lineTo(head.x, head.y);
            done = true;
          }
        }
        ctx.stroke();

        // soft "vehicle" head while solving
        if (p < 1) {
          var hd = pointAt(route, revealLen);
          ctx.fillStyle = 'rgba(134,255,158,.75)';
          ctx.shadowColor = 'rgba(134,255,158,.5)'; ctx.shadowBlur = 5;
          ctx.beginPath(); ctx.arc(hd.x, hd.y, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }

        // waypoint dots along the route
        ctx.fillStyle = 'rgba(74,222,128,.5)';
        for (i = 1; i < route.pts.length - 1; i++) {
          ctx.beginPath(); ctx.arc(route.pts[i].x, route.pts[i].y, 1.6, 0, Math.PI * 2); ctx.fill();
        }

        // origin (depot) marker
        ctx.strokeStyle = 'rgba(74,222,128,.5)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(route.origin.x, route.origin.y, 4.5, 0, Math.PI * 2); ctx.stroke();

        // destination marker: gentle pulsing ring + core
        var pulse = (ts % 1800) / 1800;
        ctx.strokeStyle = 'rgba(134,255,158,' + (0.26 * (1 - pulse)).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(route.dest.x, route.dest.y, 5 + pulse * 18, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(134,255,158,.75)';
        ctx.beginPath(); ctx.arc(route.dest.x, route.dest.y, 2.6, 0, Math.PI * 2); ctx.fill();
      }

      /* --- nodes on top --- */
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (a.hl > 0) {
          ctx.fillStyle = 'rgba(134,255,158,' + (0.5 * a.hl + 0.3).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r + a.hl * 2.5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(134,255,158,.6)';
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
        }
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();
})();
