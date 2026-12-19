/* =========================================================================
   PIXEL-ART CANVAS ENGINE v2:
   Rich 4-season world, detailed characters (Юра & Ксюша), cottages with
   animated chimney smoke, festive pines, benches, fences, campfire, ducks,
   cobblestone road, flowers, fallen leaves, and twinkling lights.
   ========================================================================= */

window.PixelWorld = (function () {
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Deterministic pseudo-random from seed
  function rand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // ==================== PIXEL GIFT BOX (Screen 2) ====================
  function drawGiftBox(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = 6;
    const ox = 26;
    const oy = 18;

    px(ctx, ox + 2 * s, oy + 26 * s, 24 * s, 2 * s, 'rgba(0,0,0,0.35)');
    // Bow loops
    px(ctx, ox + 7 * s, oy + 1 * s, 5 * s, 5 * s, '#111');
    px(ctx, ox + 8 * s, oy + 2 * s, 3 * s, 3 * s, '#ffd23f');
    px(ctx, ox + 16 * s, oy + 1 * s, 5 * s, 5 * s, '#111');
    px(ctx, ox + 17 * s, oy + 2 * s, 3 * s, 3 * s, '#ffd23f');
    px(ctx, ox + 12 * s, oy + 3 * s, 4 * s, 3 * s, '#111');
    px(ctx, ox + 13 * s, oy + 4 * s, 2 * s, 2 * s, '#ffb703');
    // Lid
    px(ctx, ox + 1 * s, oy + 6 * s, 26 * s, 6 * s, '#111');
    px(ctx, ox + 2 * s, oy + 7 * s, 24 * s, 4 * s, '#e63946');
    px(ctx, ox + 2 * s, oy + 7 * s, 24 * s, 1 * s, '#ff6b6b');
    px(ctx, ox + 12 * s, oy + 6 * s, 4 * s, 6 * s, '#ffd23f');
    px(ctx, ox + 12 * s, oy + 6 * s, 1 * s, 6 * s, '#111');
    px(ctx, ox + 15 * s, oy + 6 * s, 1 * s, 6 * s, '#111');
    // Box body
    px(ctx, ox + 3 * s, oy + 12 * s, 22 * s, 15 * s, '#111');
    px(ctx, ox + 4 * s, oy + 13 * s, 20 * s, 13 * s, '#d62828');
    px(ctx, ox + 4 * s, oy + 13 * s, 20 * s, 1 * s, '#a4161a');
    px(ctx, ox + 21 * s, oy + 13 * s, 3 * s, 13 * s, '#ba181b');
    px(ctx, ox + 12 * s, oy + 12 * s, 4 * s, 15 * s, '#ffd23f');
    px(ctx, ox + 12 * s, oy + 12 * s, 1 * s, 15 * s, '#111');
    px(ctx, ox + 15 * s, oy + 12 * s, 1 * s, 15 * s, '#111');
    px(ctx, ox + 13 * s, oy + 13 * s, 1 * s, 12 * s, '#fff3b0');
  }

  // ==================== STARFIELD BACKGROUND ====================
  function startStarfield(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    let stars = [];
    let raf = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 140 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        s: Math.random() > 0.78 ? 3 : 2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.03
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const st of stars) {
        st.phase += st.speed;
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(st.phase));
        ctx.fillStyle = `rgba(255, 250, 225, ${a.toFixed(2)})`;
        ctx.fillRect(Math.round(st.x), Math.round(st.y), st.s, st.s);
      }
      raf = requestAnimationFrame(loop);
    }
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }

  // ==================== DETAILED PIXEL CHARACTERS ====================
  function drawCharacter(ctx, x, y, type, walkPhase, name, time, isWinter) {
    const bob = Math.abs(Math.sin(walkPhase)) * 3;
    const legA = Math.round(Math.sin(walkPhase) * 3.5);
    const armSwing = Math.round(Math.sin(walkPhase) * 2.5);
    const blink = (Math.floor(time * 2) % 11 === 0) && (type === 'boy' ? Math.sin(time * 12) > 0.4 : Math.cos(time * 12) > 0.4);
    const s = 3; // crisp 3px unit
    const bx = Math.round(x - 7 * s);
    const by = Math.round(y - 23 * s - bob);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 16, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Name tag above head
    if (name) {
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(name).width + 12;
      px(ctx, x - tw / 2, by - 23, tw, 16, '#11131a');
      px(ctx, x - tw / 2 + 2, by - 21, tw - 4, 12, 'rgba(28, 34, 54, 0.95)');
      ctx.fillStyle = type === 'girl' ? '#ffd6e0' : '#dbeafe';
      ctx.fillText(name, Math.round(x), by - 11);
    }

    if (type === 'boy') {
      // === ЮРА (детальный спрайт: причёска с чёлкой, тёмная куртка + белая футболка, джинсы, кеды) ===
      // Hair silhouette & textured highlights
      px(ctx, bx + 3 * s, by + 0 * s, 8 * s, 1 * s, '#111');
      px(ctx, bx + 2 * s, by + 1 * s, 10 * s, 4 * s, '#111');
      px(ctx, bx + 3 * s, by + 1 * s, 8 * s, 3 * s, '#5c402b');
      px(ctx, bx + 4 * s, by + 1 * s, 5 * s, 1 * s, '#7f5b3f'); // top hair shine
      px(ctx, bx + 3 * s, by + 3 * s, 3 * s, 1 * s, '#5c402b'); // bangs

      // Head & face
      px(ctx, bx + 2 * s, by + 4 * s, 10 * s, 6 * s, '#111');
      px(ctx, bx + 3 * s, by + 4 * s, 8 * s, 5 * s, '#ffd7ba');
      px(ctx, bx + 3 * s, by + 4 * s, 2 * s, 1 * s, '#5c402b'); // side bangs
      px(ctx, bx + 9 * s, by + 4 * s, 2 * s, 1 * s, '#5c402b');
      // Eyes
      if (!blink) {
        px(ctx, bx + 4 * s, by + 6 * s, 1.4 * s, 1.5 * s, '#1b1d26');
        px(ctx, bx + 8.6 * s, by + 6 * s, 1.4 * s, 1.5 * s, '#1b1d26');
        px(ctx, bx + 4 * s, by + 6 * s, 0.6 * s, 0.6 * s, '#fff');
        px(ctx, bx + 8.6 * s, by + 6 * s, 0.6 * s, 0.6 * s, '#fff');
      } else {
        px(ctx, bx + 4 * s, by + 7 * s, 1.5 * s, 0.6 * s, '#1b1d26');
        px(ctx, bx + 8.5 * s, by + 7 * s, 1.5 * s, 0.6 * s, '#1b1d26');
      }
      // Subtle smile
      px(ctx, bx + 6 * s, by + 8 * s, 2 * s, 0.6 * s, '#c68b72');

      // Torso (dark open jacket over white tee)
      px(ctx, bx + 2 * s, by + 10 * s, 10 * s, 7 * s, '#111');
      px(ctx, bx + 3 * s, by + 10 * s, 2 * s, 6 * s, '#2b303a'); // left jacket
      px(ctx, bx + 9 * s, by + 10 * s, 2 * s, 6 * s, '#2b303a'); // right jacket
      px(ctx, bx + 5 * s, by + 10 * s, 4 * s, 6 * s, '#f4f6f9'); // white tee
      // Winter scarf
      if (isWinter) {
        px(ctx, bx + 3 * s, by + 9.5 * s, 8 * s, 2 * s, '#3a86ff');
        px(ctx, bx + 4 * s, by + 11 * s, 2 * s, 3 * s, '#2563eb');
      }
      // Arms
      px(ctx, bx + 1 * s, by + 10.5 * s + armSwing * 0.4, 2 * s, 5 * s, '#2b303a');
      px(ctx, bx + 11 * s, by + 10.5 * s - armSwing * 0.4, 2 * s, 5 * s, '#2b303a');
      px(ctx, bx + 1 * s, by + 15 * s + armSwing * 0.4, 2 * s, 1.5 * s, '#ffd7ba');
      px(ctx, bx + 11 * s, by + 15 * s - armSwing * 0.4, 2 * s, 1.5 * s, '#ffd7ba');

      // Jeans + sneakers
      px(ctx, bx + 3 * s, by + 17 * s, 3.5 * s, 5 * s + legA * 0.35, '#334155');
      px(ctx, bx + 7.5 * s, by + 17 * s, 3.5 * s, 5 * s - legA * 0.35, '#334155');
      px(ctx, bx + 3 * s, by + 21 * s + legA * 0.35, 3.5 * s, 2 * s, '#f8fafc');
      px(ctx, bx + 7.5 * s, by + 21 * s - legA * 0.35, 3.5 * s, 2 * s, '#f8fafc');
    } else {
      // === КСЮША (детальный спрайт: длинные каштановые волосы, румянец, розовый свитер с сердечком, ботиночки) ===
      // Flowing back hair
      px(ctx, bx + 1 * s, by + 1 * s, 12 * s, 15 * s, '#111');
      px(ctx, bx + 2 * s, by + 2 * s, 10 * s, 13 * s, '#7c3f2c');
      px(ctx, bx + 3 * s, by + 1 * s, 8 * s, 2 * s, '#9c523b'); // crown highlight
      px(ctx, bx + 2 * s, by + 11 * s, 2 * s, 4 * s, '#632e1e'); // hair shadow

      // Face
      px(ctx, bx + 3 * s, by + 4 * s, 8 * s, 5.5 * s, '#ffe2cc');
      // Bangs framing face
      px(ctx, bx + 3 * s, by + 4 * s, 1.5 * s, 2 * s, '#7c3f2c');
      px(ctx, bx + 9.5 * s, by + 4 * s, 1.5 * s, 2 * s, '#7c3f2c');
      // Eyes + lashes + rosy cheeks
      if (!blink) {
        px(ctx, bx + 4.3 * s, by + 6 * s, 1.4 * s, 1.5 * s, '#1b1d26');
        px(ctx, bx + 8.3 * s, by + 6 * s, 1.4 * s, 1.5 * s, '#1b1d26');
        px(ctx, bx + 4.3 * s, by + 6 * s, 0.6 * s, 0.6 * s, '#fff');
        px(ctx, bx + 8.3 * s, by + 6 * s, 0.6 * s, 0.6 * s, '#fff');
      } else {
        px(ctx, bx + 4.3 * s, by + 7 * s, 1.5 * s, 0.6 * s, '#1b1d26');
        px(ctx, bx + 8.3 * s, by + 7 * s, 1.5 * s, 0.6 * s, '#1b1d26');
      }
      px(ctx, bx + 3.2 * s, by + 7.5 * s, 1.2 * s, 0.9 * s, '#ff9ebb');
      px(ctx, bx + 9.6 * s, by + 7.5 * s, 1.2 * s, 0.9 * s, '#ff9ebb');
      px(ctx, bx + 6.2 * s, by + 8.1 * s, 1.6 * s, 0.6 * s, '#d97b84');

      // Cozy pink sweater
      px(ctx, bx + 2.5 * s, by + 10 * s, 9 * s, 7 * s, '#111');
      px(ctx, bx + 3.5 * s, by + 10 * s, 7 * s, 6 * s, '#ff8fab');
      px(ctx, bx + 3.5 * s, by + 15 * s, 7 * s, 1 * s, '#fb6f92'); // sweater hem
      // Tiny white heart on sweater
      px(ctx, bx + 6 * s, by + 12.2 * s, 2 * s, 1.5 * s, '#fff0f3');

      // Front hair strands over shoulders
      px(ctx, bx + 2.5 * s, by + 5 * s, 1.5 * s, 8.5 * s, '#8a4631');
      px(ctx, bx + 10 * s, by + 5 * s, 1.5 * s, 8.5 * s, '#8a4631');

      // Winter cozy scarf
      if (isWinter) {
        px(ctx, bx + 3.5 * s, by + 9.5 * s, 7 * s, 2 * s, '#e63946');
        px(ctx, bx + 8 * s, by + 11 * s, 2 * s, 3 * s, '#c1121f');
      }

      // Arms
      px(ctx, bx + 1.5 * s, by + 10.5 * s - armSwing * 0.4, 1.8 * s, 4.5 * s, '#ff8fab');
      px(ctx, bx + 10.7 * s, by + 10.5 * s + armSwing * 0.4, 1.8 * s, 4.5 * s, '#ff8fab');
      px(ctx, bx + 1.5 * s, by + 14.8 * s - armSwing * 0.4, 1.8 * s, 1.3 * s, '#ffe2cc');
      px(ctx, bx + 10.7 * s, by + 14.8 * s + armSwing * 0.4, 1.8 * s, 1.3 * s, '#ffe2cc');

      // Dark jeans + boots
      px(ctx, bx + 3.5 * s, by + 17 * s, 3 * s, 4.8 * s - legA * 0.35, '#1e2230');
      px(ctx, bx + 7.5 * s, by + 17 * s, 3 * s, 4.8 * s + legA * 0.35, '#1e2230');
      px(ctx, bx + 3.5 * s, by + 21.2 * s - legA * 0.35, 3 * s, 1.8 * s, '#5c3a21');
      px(ctx, bx + 7.5 * s, by + 21.2 * s + legA * 0.35, 3 * s, 1.8 * s, '#5c3a21');
    }
  }

  // ==================== RICH SCENERY PROPS ====================
  function drawTree(ctx, x, y, season, scale, variant, time) {
    const s = 3 * scale;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 17 * scale, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    px(ctx, x - 2.2 * s, y - 7 * s, 4.4 * s, 8 * s, variant === 2 && season === 'autumn' ? '#e5e7eb' : '#5c3a21');
    if (variant === 2 && season === 'autumn') {
      // Birch bark stripes
      px(ctx, x - 2 * s, y - 5 * s, 2.5 * s, 1 * s, '#1f2937');
      px(ctx, x - 0.5 * s, y - 2 * s, 2.5 * s, 1 * s, '#1f2937');
    }

    if (season === 'winter') {
      // Layered fluffy pine with crisp pixel outline & snow
      px(ctx, x - 9 * s, y - 10 * s, 18 * s, 5 * s, '#143627');
      px(ctx, x - 8 * s, y - 11 * s, 16 * s, 4 * s, '#1b4332');
      px(ctx, x - 7 * s, y - 16 * s, 14 * s, 5 * s, '#2d6a4f');
      px(ctx, x - 5 * s, y - 21 * s, 10 * s, 5 * s, '#1b4332');
      px(ctx, x - 3 * s, y - 25 * s, 6 * s, 4 * s, '#2d6a4f');
      px(ctx, x - 2 * s, y - 27 * s, 4 * s, 3 * s, '#f1f5f9');
      // Snow caps
      px(ctx, x - 7 * s, y - 16 * s, 5 * s, 1.5 * s, '#f8fafc');
      px(ctx, x + 2 * s, y - 11 * s, 6 * s, 1.5 * s, '#f8fafc');
      px(ctx, x - 5 * s, y - 21 * s, 4 * s, 1.5 * s, '#f8fafc');

      // Festive twinkling garland lights on variant 1!
      if (variant === 1) {
        const colors = ['#ffd23f', '#ff4d6d', '#4cc9f0', '#80ed99'];
        const pts = [[-4, -12], [2, -13], [-2, -18], [3, -17], [0, -22]];
        pts.forEach(([dx, dy], i) => {
          const on = Math.sin(time * 3 + i * 1.4) > -0.2;
          if (on) {
            px(ctx, x + dx * s, y + dy * s, 1.8 * s, 1.8 * s, colors[i % colors.length]);
          }
        });
      }
    } else if (season === 'spring') {
      // Blossoming sakura / apple tree
      const c1 = variant === 1 ? '#ff758f' : '#ff8fab';
      const c2 = variant === 1 ? '#ffb3c6' : '#ffc2d1';
      px(ctx, x - 9 * s, y - 18 * s, 18 * s, 11 * s, c1);
      px(ctx, x - 7 * s, y - 22 * s, 14 * s, 7 * s, c2);
      px(ctx, x - 5 * s, y - 16 * s, 4 * s, 3 * s, '#ffe5ec');
      px(ctx, x + 2 * s, y - 19 * s, 4 * s, 3 * s, '#fff0f3');
    } else if (season === 'summer') {
      const c1 = variant === 1 ? '#1b7a3d' : '#2b9348';
      const c2 = variant === 1 ? '#38b000' : '#55a630';
      px(ctx, x - 9 * s, y - 18 * s, 18 * s, 11 * s, c1);
      px(ctx, x - 7 * s, y - 22 * s, 14 * s, 7 * s, c2);
      px(ctx, x - 4 * s, y - 17 * s, 5 * s, 3 * s, '#80b918');
      if (variant === 1) {
        // Little red apples/berries
        px(ctx, x - 5 * s, y - 13 * s, 1.6 * s, 1.6 * s, '#e63946');
        px(ctx, x + 3 * s, y - 15 * s, 1.6 * s, 1.6 * s, '#e63946');
      }
    } else {
      // Autumn maple / birch
      const c1 = variant === 2 ? '#eab308' : variant === 1 ? '#dc2626' : '#ea580c';
      const c2 = variant === 2 ? '#fde047' : variant === 1 ? '#f97316' : '#fbbf24';
      px(ctx, x - 9 * s, y - 18 * s, 18 * s, 11 * s, c1);
      px(ctx, x - 7 * s, y - 22 * s, 14 * s, 7 * s, c2);
      px(ctx, x - 4 * s, y - 16 * s, 5 * s, 3 * s, '#fef08a');
    }
  }

  function drawBush(ctx, x, y, season) {
    const col = season === 'winter' ? '#2d6a4f' : season === 'spring' ? '#52b788' : season === 'summer' ? '#40916c' : '#d97706';
    const hi = season === 'winter' ? '#f1f5f9' : season === 'spring' ? '#ff8fab' : season === 'summer' ? '#74c69d' : '#fbbf24';
    px(ctx, x - 14, y - 10, 28, 12, col);
    px(ctx, x - 10, y - 14, 20, 6, col);
    px(ctx, x - 8, y - 13, 6, 3, hi);
    px(ctx, x + 3, y - 9, 5, 3, hi);
  }

  function drawHouse(ctx, x, y, snowRoof, time) {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.fillRect(x - 32, y + 2, 68, 9);

    // Chimney + animated rising smoke puffs!
    px(ctx, x + 14, y - 62, 10, 20, '#111');
    px(ctx, x + 16, y - 60, 6, 16, '#7f1d1d');
    for (let i = 0; i < 3; i++) {
      const p = ((time * 0.7 + i * 0.33) % 1);
      const sx = x + 19 + Math.sin(p * 6 + i) * 6;
      const sy = y - 66 - p * 26;
      const alpha = (1 - p) * 0.55;
      ctx.fillStyle = `rgba(240, 245, 255, ${alpha.toFixed(2)})`;
      const sz = 5 + p * 6;
      ctx.fillRect(Math.round(sx - sz / 2), Math.round(sy - sz / 2), Math.round(sz), Math.round(sz));
    }

    // Main log cabin walls
    px(ctx, x - 30, y - 40, 60, 42, '#111');
    px(ctx, x - 27, y - 37, 54, 36, '#e9d8a6');
    // Log texture lines
    for (let ly = y - 31; ly < y - 3; ly += 8) {
      px(ctx, x - 27, ly, 54, 2, '#d5be87');
    }

    // Roof
    px(ctx, x - 36, y - 54, 72, 16, '#111');
    px(ctx, x - 33, y - 51, 66, 11, snowRoof ? '#f1f5f9' : '#9b2226');
    if (snowRoof) {
      px(ctx, x - 33, y - 43, 66, 4, '#9b2226');
      // Festive eaves lights
      for (let lx = x - 28; lx <= x + 28; lx += 11) {
        const c = (Math.floor(lx + time * 4) % 2 === 0) ? '#ffd23f' : '#ff4d6d';
        px(ctx, lx, y - 40, 4, 4, c);
      }
    }

    // Glowing windows with window frames
    px(ctx, x - 22, y - 28, 14, 14, '#111');
    px(ctx, x - 20, y - 26, 10, 10, '#ffd23f');
    px(ctx, x - 16, y - 26, 2, 10, '#8d5524');
    px(ctx, x - 20, y - 22, 10, 2, '#8d5524');

    px(ctx, x + 8, y - 28, 14, 14, '#111');
    px(ctx, x + 10, y - 26, 10, 10, '#ffd23f');
    px(ctx, x + 14, y - 26, 2, 10, '#8d5524');
    px(ctx, x + 10, y - 22, 10, 2, '#8d5524');

    // Door
    px(ctx, x - 6, y - 19, 12, 18, '#111');
    px(ctx, x - 4, y - 17, 8, 16, '#6f4e37');
    px(ctx, x + 1, y - 10, 2, 2, '#ffd23f');

    // Little wooden fence beside house
    for (let fx = x - 52; fx <= x - 34; fx += 6) {
      px(ctx, fx, y - 12, 4, 13, '#8d5524');
    }
    px(ctx, x - 54, y - 8, 22, 3, '#6f3e17');
  }

  function drawLamp(ctx, x, y) {
    px(ctx, x - 2, y - 40, 4, 42, '#1f2430');
    px(ctx, x - 5, y - 2, 10, 4, '#1f2430');
    px(ctx, x - 7, y - 48, 14, 10, '#111');
    px(ctx, x - 5, y - 46, 10, 6, '#fff3b0');
    const grad = ctx.createRadialGradient(x, y - 42, 3, x, y - 42, 42);
    grad.addColorStop(0, 'rgba(255, 238, 150, 0.5)');
    grad.addColorStop(1, 'rgba(255, 238, 150, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y - 42, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBench(ctx, x, y, snow) {
    px(ctx, x - 18, y - 12, 36, 4, '#8d5524');
    px(ctx, x - 18, y - 6, 36, 4, '#a4632c');
    px(ctx, x - 15, y - 12, 3, 14, '#2b2d42');
    px(ctx, x + 12, y - 12, 3, 14, '#2b2d42');
    if (snow) px(ctx, x - 18, y - 14, 36, 3, '#f8fafc');
  }

  function drawSnowman(ctx, x, y) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, x - 11, y - 15, 22, 15, '#f8fafc');
    px(ctx, x - 8, y - 26, 16, 12, '#fff');
    px(ctx, x - 6, y - 31, 12, 4, '#111');
    px(ctx, x - 4, y - 37, 8, 6, '#111');
    px(ctx, x - 4, y - 33, 8, 2, '#e63946');
    px(ctx, x - 4, y - 23, 2, 2, '#111');
    px(ctx, x + 2, y - 23, 2, 2, '#111');
    px(ctx, x, y - 21, 5, 2, '#f77f00');
    px(ctx, x - 8, y - 15, 16, 3, '#e63946');
    // Stick arm + broom
    px(ctx, x + 10, y - 18, 8, 2, '#5c3a21');
    px(ctx, x + 16, y - 28, 2, 28, '#6f4e37');
  }

  function drawSignpost(ctx, x, y, text) {
    px(ctx, x - 2, y - 26, 4, 28, '#5c3a21');
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const w = Math.max(46, ctx.measureText(text).width + 14);
    px(ctx, x - w / 2, y - 34, w, 16, '#111');
    px(ctx, x - w / 2 + 2, y - 32, w - 4, 12, '#deb887');
    ctx.fillStyle = '#2b1d0e';
    ctx.fillText(text, x, y - 23);
  }

  function drawAvangardCamp(ctx, x, y, time) {
    // Army tent
    ctx.fillStyle = '#386641';
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x - 28, y);
    ctx.lineTo(x + 28, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1b4332';
    ctx.beginPath();
    ctx.moveTo(x, y - 18);
    ctx.lineTo(x - 8, y);
    ctx.lineTo(x + 8, y);
    ctx.closePath();
    ctx.fill();
    // Little star on tent
    ctx.fillStyle = '#ffd23f';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', x, y - 20);

    // Animated campfire beside tent!
    const fx = x + 42;
    const fy = y - 2;
    px(ctx, fx - 8, fy - 2, 16, 4, '#5c3a21');
    px(ctx, fx - 6, fy - 5, 12, 4, '#3d2514');
    const fl = Math.sin(time * 9) * 3;
    px(ctx, fx - 5, fy - 12 - fl * 0.4, 10, 8 + fl * 0.4, '#f97316');
    px(ctx, fx - 3, fy - 16 - fl * 0.7, 6, 8 + fl * 0.5, '#facc15');
    const glow = ctx.createRadialGradient(fx, fy - 8, 2, fx, fy - 8, 34);
    glow.addColorStop(0, 'rgba(255, 165, 0, 0.45)');
    glow.addColorStop(1, 'rgba(255, 165, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fx, fy - 8, 34, 0, Math.PI * 2);
    ctx.fill();

    drawSignpost(ctx, x - 44, y + 6, 'АВАНГАРД');
  }

  function drawChest(ctx, x, y, opened, label, pulse, isCurrent) {
    if (!opened || isCurrent) {
      const r = 30 + Math.sin(pulse * 4) * 5;
      const g = ctx.createRadialGradient(x, y - 14, 4, x, y - 14, r);
      g.addColorStop(0, opened ? 'rgba(100,255,140,0.38)' : 'rgba(255,210,63,0.6)');
      g.addColorStop(1, 'rgba(255,210,63,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 14, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 21, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    px(ctx, x - 19, y - 22, 38, 24, '#111');
    px(ctx, x - 16, y - 19, 32, 18, opened ? '#8d5524' : '#b5651d');
    px(ctx, x - 16, y - 13, 32, 3, '#ffd23f');
    px(ctx, x - 4, y - 15, 8, 7, '#111');
    px(ctx, x - 2, y - 13, 4, 3, '#ffd23f');

    if (opened) {
      px(ctx, x - 19, y - 34, 38, 12, '#111');
      px(ctx, x - 16, y - 31, 32, 8, '#6f3e17');
      px(ctx, x + 11, y - 36, 15, 15, '#2b9348');
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('✓', x + 18, y - 25);
    }

    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width + 14;
    px(ctx, x - tw / 2, y + 10, tw, 18, '#111');
    px(ctx, x - tw / 2 + 2, y + 12, tw - 4, 14, opened ? '#dcf5dc' : '#fff9ec');
    ctx.fillStyle = '#111';
    ctx.fillText(label, x, y + 23);
  }

  function drawFinalGiftOnMap(ctx, x, y, pulse, allOpened) {
    ctx.fillStyle = '#d8e2ef';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 62, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9aa8bd';
    ctx.lineWidth = 3;
    ctx.stroke();

    const r = 62 + Math.sin(pulse * 3) * 8;
    const g = ctx.createRadialGradient(x, y - 22, 6, x, y - 22, r);
    g.addColorStop(0, allOpened ? 'rgba(255,210,63,0.75)' : 'rgba(255,100,120,0.38)');
    g.addColorStop(1, 'rgba(255,210,63,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 22, r, 0, Math.PI * 2);
    ctx.fill();

    const bx = x - 26;
    const by = y - 48;
    px(ctx, bx, by + 10, 52, 38, '#111');
    px(ctx, bx + 3, by + 13, 46, 32, '#e63946');
    px(ctx, bx - 4, by + 4, 60, 12, '#111');
    px(ctx, bx - 1, by + 7, 54, 6, '#ff4d5a');
    px(ctx, x - 5, by + 4, 10, 44, '#ffd23f');
    px(ctx, x - 14, by - 4, 12, 10, '#ffd23f');
    px(ctx, x + 2, by - 4, 12, 10, '#ffd23f');

    ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#111';
    ctx.fillText('2027', x + 2, y + 22);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('2027', x, y + 20);
  }

  function drawSpeechBubble(ctx, x, y, text, camX, viewW) {
    if (!text) return;
    ctx.font = '700 20px "Caveat", cursive';
    const maxW = Math.min(248, (viewW || 400) - 28);
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW - 22 && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    const bw = Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 26);
    const bh = lines.length * 22 + 16;
    let bx = Math.round(x - bw / 2);
    // Clamp bubble inside visible viewport so it never gets clipped on iPhone!
    if (typeof camX === 'number' && typeof viewW === 'number') {
      const minBx = Math.round(camX + 12);
      const maxBx = Math.round(camX + viewW - bw - 12);
      bx = Math.max(minBx, Math.min(maxBx, bx));
    }
    const by = Math.round(y - bh - 14);
    const textCenterX = bx + Math.round(bw / 2);

    px(ctx, bx, by, bw, bh, '#111');
    px(ctx, bx + 3, by + 3, bw - 6, bh - 6, '#fffdf7');
    const ptrX = Math.max(bx + 12, Math.min(bx + bw - 12, Math.round(x)));
    px(ctx, ptrX - 5, by + bh - 2, 10, 6, '#fffdf7');
    px(ctx, ptrX - 7, by + bh, 3, 5, '#111');
    px(ctx, ptrX + 4, by + bh, 3, 5, '#111');

    ctx.fillStyle = '#1e2230';
    ctx.textAlign = 'center';
    lines.forEach((l, i) => {
      ctx.fillText(l, textCenterX, by + 23 + i * 22);
    });
  }

  // ==================== RICH TITLE SCREEN SCENE ====================
  function startTitleScene(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let t = 0;
    let flakes = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      flakes = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 2 + Math.random() * 2.8,
        vy: 0.65 + Math.random() * 1.15,
        vx: -0.35 + Math.random() * 0.7
      }));
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      t += 0.025;
      const w = canvas.width;
      const h = canvas.height;
      const horizon = Math.round(h * 0.45);

      // Deep starry winter night sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#070b1d');
      sky.addColorStop(0.65, '#142147');
      sky.addColorStop(1, '#233868');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizon);

      // Crescent moon
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(w * 0.84, horizon * 0.28, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111c3d';
      ctx.beginPath();
      ctx.arc(w * 0.84 + 9, horizon * 0.28 - 4, 21, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      for (let i = 0; i < 65; i++) {
        const sx = (i * 197 + 31) % w;
        const sy = (i * 89 + 17) % (horizon - 30);
        const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.1 + i));
        ctx.fillStyle = `rgba(255,250,220,${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
      }

      // Distant snowy mountain ridge
      ctx.fillStyle = '#1b2b52';
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      for (let mx = 0; mx <= w + 80; mx += 80) {
        const mh = 30 + Math.sin(mx * 0.015) * 26 + Math.cos(mx * 0.04) * 14;
        ctx.lineTo(mx, horizon - mh);
      }
      ctx.lineTo(w, horizon);
      ctx.closePath();
      ctx.fill();

      // Distant dark pine silhouette along horizon
      ctx.fillStyle = '#14243e';
      for (let tx = 0; tx < w; tx += 26) {
        const th = 14 + (tx * 17) % 18;
        ctx.beginPath();
        ctx.moveTo(tx, horizon);
        ctx.lineTo(tx + 13, horizon - th);
        ctx.lineTo(tx + 26, horizon);
        ctx.closePath();
        ctx.fill();
      }

      // Snowy ground + gentle snowdrifts
      ctx.fillStyle = '#dbe6f4';
      ctx.fillRect(0, horizon, w, h - horizon);
      ctx.fillStyle = '#eaf1fa';
      for (let sx = 0; sx < w; sx += 160) {
        ctx.beginPath();
        ctx.ellipse(sx + 80, horizon + 12, 95, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cobblestone snow path
      ctx.strokeStyle = '#8b99af';
      ctx.lineWidth = 54;
      ctx.beginPath();
      ctx.moveTo(-20, horizon + (h - horizon) * 0.46);
      ctx.quadraticCurveTo(w * 0.5, horizon + (h - horizon) * 0.3, w + 20, horizon + (h - horizon) * 0.54);
      ctx.stroke();
      ctx.strokeStyle = '#c4cfde';
      ctx.lineWidth = 44;
      ctx.stroke();

      // Village houses & rich scenery (adapted spacing on narrow mobile screens)
      const isNarrow = w < 560;
      if (isNarrow) {
        drawHouse(ctx, w * 0.17, horizon + 26, true, t);
        drawHouse(ctx, w * 0.84, horizon + 34, true, t + 1.2);
        const mobTrees = [
          [0.05, 90, 0.9, 1], [0.46, 26, 0.9, 1], [0.64, 30, 0.85, 0],
          [0.93, 95, 0.95, 1], [0.14, 225, 0.95, 0], [0.88, 225, 0.95, 1]
        ];
        mobTrees.forEach(([pxp, dy, sc, v]) => drawTree(ctx, w * pxp, horizon + dy, 'winter', sc, v, t));
        drawLamp(ctx, w * 0.34, horizon + 55);
        drawLamp(ctx, w * 0.68, horizon + 60);
        drawSnowman(ctx, w * 0.72, horizon + 148);
        drawSignpost(ctx, w * 0.22, horizon + 178, '2026 →');

        const cy = horizon + (h - horizon) * 0.43;
        drawCharacter(ctx, w * 0.38, cy, 'boy', t * 0.5, 'Юра', t, true);
        drawCharacter(ctx, w * 0.38 + 56, cy + 4, 'girl', t * 0.5 + 1.2, 'Ксюша', t, true);
      } else {
        drawHouse(ctx, w * 0.14, horizon + 26, true, t);
        drawHouse(ctx, w * 0.85, horizon + 34, true, t + 1.2);
        drawHouse(ctx, w * 0.34, h - 62, true, t + 2.4);

        const trees = [
          [0.05, 28, 1.1, 1], [0.23, 22, 0.95, 0], [0.39, 34, 1.0, 1],
          [0.54, 24, 0.85, 0], [0.68, 30, 1.15, 1], [0.76, 65, 0.9, 0],
          [0.94, 48, 1.1, 1], [0.11, 150, 1.05, 0], [0.58, 175, 1.0, 1],
          [0.88, 165, 1.15, 0]
        ];
        trees.forEach(([pxp, dy, sc, v]) => {
          drawTree(ctx, w * pxp, horizon + dy, 'winter', sc, v, t);
        });

        drawLamp(ctx, w * 0.45, horizon + 50);
        drawLamp(ctx, w * 0.72, horizon + 60);
        drawBench(ctx, w * 0.52, horizon + 108, true);
        drawSnowman(ctx, w * 0.64, horizon + 125);
        drawSignpost(ctx, w * 0.36, horizon + 108, '2026 →');

        const cy = horizon + (h - horizon) * 0.44;
        drawCharacter(ctx, w * 0.22, cy, 'boy', t * 0.5, 'Юра', t, true);
        drawCharacter(ctx, w * 0.22 + 52, cy + 4, 'girl', t * 0.5 + 1.2, 'Ксюша', t, true);
      }

      // Snowflakes
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.y * 0.02) * 0.35;
        if (f.y > h) { f.y = -4; f.x = Math.random() * w; }
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), Math.round(f.r), Math.round(f.r));
      }

      raf = requestAnimationFrame(draw);
    }
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }

  // ==================== MAIN 4-SEASON WORLD MAP ====================
  function createWorldMap(canvas, months, callbacks) {
    const ctx = canvas.getContext('2d');
    const SPACING = 390;
    const START_X = 240;
    const TOTAL_STOPS = months.length + 1;
    const WORLD_W = START_X + TOTAL_STOPS * SPACING + 300;

    const stops = [];
    for (let i = 0; i < TOTAL_STOPS; i++) {
      const x = START_X + i * SPACING;
      const yOffset = Math.sin(i * 0.9) * 56;
      stops.push({
        index: i,
        x,
        yOffset,
        isFinal: i === months.length,
        month: i < months.length ? months[i] : null
      });
    }

    // Generate dense, rich scenery props (3x denser than v1!)
    const props = [];
    for (let x = 50; x < WORLD_W - 40; x += 48) {
      const stopIdx = Math.max(0, Math.min(months.length - 1, Math.floor((x - START_X + 160) / SPACING)));
      const season = stopIdx >= 11 ? 'winter' : months[stopIdx].season;
      const r1 = rand(x * 1.13);
      const r2 = rand(x * 2.71);
      const r3 = rand(x * 4.19);

      // Avoid placing huge props right on top of the summer river
      const riverWorldX = stops[5].x + SPACING * 0.52;
      if (Math.abs(x - riverWorldX) < 62) continue;

      // Top side prop
      const topDy = -(92 + r1 * 150);
      let topKind = 'tree';
      if (r2 > 0.91) topKind = 'house';
      else if (r2 > 0.81) topKind = 'lamp';
      else if (r2 > 0.72) topKind = 'bush';
      else if (r2 > 0.66) topKind = 'bench';
      else if (season === 'winter' && r2 < 0.11) topKind = 'snowman';

      props.push({
        x: x + (r3 - 0.5) * 28,
        dy: topDy,
        season,
        kind: topKind,
        variant: Math.floor(r3 * 3),
        scale: 0.85 + r1 * 0.4
      });

      // Bottom side prop (slightly staggered)
      if (r3 > 0.25) {
        const botDy = 96 + r2 * 145;
        let botKind = 'tree';
        if (r1 > 0.92) botKind = 'house';
        else if (r1 > 0.78) botKind = 'bush';
        else if (r1 > 0.70) botKind = 'lamp';
        else if (season === 'winter' && r1 < 0.12) botKind = 'snowman';

        props.push({
          x: x + 22 + (r1 - 0.5) * 26,
          dy: botDy,
          season,
          kind: botKind,
          variant: Math.floor(r2 * 3),
          scale: 0.82 + r2 * 0.38
        });
      }
    }

    // Ground micro-details (flowers, grass tufts, snow mounds, autumn leaves)
    const groundDetails = [];
    for (let x = 40; x < WORLD_W - 40; x += 26) {
      const stopIdx = Math.max(0, Math.min(months.length - 1, Math.floor((x - START_X + 160) / SPACING)));
      const season = stopIdx >= 11 ? 'winter' : months[stopIdx].season;
      for (let k = 0; k < 2; k++) {
        const r = rand(x * 3.7 + k * 91);
        const side = k === 0 ? -1 : 1;
        const dy = side * (48 + r * 210);
        groundDetails.push({
          x: x + (rand(x + k) - 0.5) * 20,
          dy,
          season,
          colorIdx: Math.floor(r * 4)
        });
      }
    }

    // Special landmark: Авангард camp with tent & campfire near October (index 9)
    props.push({
      x: stops[9].x + 115,
      dy: -125,
      season: 'autumn',
      kind: 'avangard',
      variant: 0,
      scale: 1
    });

    // Seasonal wooden signposts
    props.push({ x: stops[2].x - 130, dy: -74, season: 'spring', kind: 'sign', text: 'ВЕСНА ✿' });
    props.push({ x: stops[5].x - 130, dy: -74, season: 'summer', kind: 'sign', text: 'ЛЕТО ☀' });
    props.push({ x: stops[8].x - 130, dy: -74, season: 'autumn', kind: 'sign', text: 'ОСЕНЬ 🍂' });
    props.push({ x: stops[11].x - 130, dy: -74, season: 'winter', kind: 'sign', text: 'ДЕКАБРЬ ❄' });

    const particles = Array.from({ length: 85 }, () => ({
      x: Math.random() * 1600,
      y: Math.random() * 900,
      vx: -0.45 + Math.random() * 0.9,
      vy: 0.7 + Math.random() * 1.15,
      size: 3 + Math.random() * 2
    }));

    const state = {
      charX: START_X - 105,
      targetX: START_X - 105,
      targetStop: 0,
      moving: false,
      walkPhase: 0,
      camX: 0,
      time: 0,
      openedSet: new Set(),
      bubbleText: 'Пойдём вспоминать наш 2026! Нажми кнопку внизу ♥',
      flyover: false,
      flyoverProgress: 0,
      raf: 0,
      lastStepSound: 0
    };

    function roadYAt(x, centerY) {
      const t = (x - START_X) / SPACING;
      return centerY + Math.sin(Math.max(0, t) * 0.9) * 56;
    }

    function seasonAtX(x) {
      const idx = Math.floor((x - START_X + SPACING * 0.5) / SPACING);
      if (idx <= 1) return 'winter';
      if (idx <= 4) return 'spring';
      if (idx <= 7) return 'summer';
      if (idx <= 10) return 'autumn';
      return 'winter';
    }

    function groundColorForSeason(season) {
      if (season === 'winter') return [220, 232, 246];
      if (season === 'spring') return [164, 222, 144];
      if (season === 'summer') return [120, 200, 102];
      return [222, 182, 112];
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('click', (e) => {
      if (state.flyover) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left + state.camX;
      const my = e.clientY - rect.top;
      const centerY = canvas.height * 0.52;

      for (const st of stops) {
        const sy = centerY + st.yOffset - 24;
        if (Math.hypot(mx - st.x, my - sy) < 66) {
          callbacks.onStopClicked(st.index);
          return;
        }
      }
    });

    function moveToStop(stopIdx, onArrive) {
      const clamped = Math.max(0, Math.min(TOTAL_STOPS - 1, stopIdx));
      state.targetStop = clamped;
      state.targetX = stops[clamped].x - 78;
      state.moving = true;
      state.onArrive = onArrive || null;
      if (clamped < months.length) {
        state.bubbleText = months[clamped].bubble;
      } else {
        state.bubbleText = 'Вот он — главный новогодний подарок 2027! ✨';
      }
    }

    function startFlyover(onPhotoChange, onComplete) {
      state.flyover = true;
      state.flyoverProgress = 0;
      state.flyoverOnPhoto = onPhotoChange;
      state.flyoverOnComplete = onComplete;
      state.lastFlyMonth = -1;
    }

    function drawProp(p, centerY) {
      const py = roadYAt(p.x, centerY) + p.dy;
      if (p.kind === 'tree') drawTree(ctx, p.x, py, p.season, p.scale, p.variant, state.time);
      else if (p.kind === 'house') drawHouse(ctx, p.x, py, p.season === 'winter', state.time);
      else if (p.kind === 'lamp') drawLamp(ctx, p.x, py);
      else if (p.kind === 'bush') drawBush(ctx, p.x, py, p.season);
      else if (p.kind === 'bench') drawBench(ctx, p.x, py, p.season === 'winter');
      else if (p.kind === 'snowman') drawSnowman(ctx, p.x, py);
      else if (p.kind === 'avangard') drawAvangardCamp(ctx, p.x, py, state.time);
      else if (p.kind === 'sign') drawSignpost(ctx, p.x, py, p.text);
    }

    function drawBackgroundBands(w, h, centerY) {
      const sliceW = 48;
      const seasons = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter', 'winter'];
      for (let sx = 0; sx < w; sx += sliceW) {
        const wx = sx + state.camX;
        const f = (wx - START_X) / SPACING;
        const i0 = Math.max(0, Math.min(seasons.length - 1, Math.floor(f)));
        const i1 = Math.max(0, Math.min(seasons.length - 1, i0 + 1));
        const frac = Math.max(0, Math.min(1, f - Math.floor(f)));
        const c0 = groundColorForSeason(seasons[i0]);
        const c1 = groundColorForSeason(seasons[i1]);
        const r = Math.round(c0[0] + (c1[0] - c0[0]) * frac);
        const g = Math.round(c0[1] + (c1[1] - c0[1]) * frac);
        const b = Math.round(c0[2] + (c1[2] - c0[2]) * frac);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(sx, 0, sliceW + 1, h);
      }

      // Summer river with ripples, lily pads & pixel duck!
      const riverWorldX = stops[5].x + SPACING * 0.52;
      const riverScreenX = riverWorldX - state.camX;
      if (riverScreenX > -140 && riverScreenX < w + 140) {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(riverScreenX - 44, 0, 88, h);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(riverScreenX - 38, 0, 76, h);
        ctx.fillStyle = '#93c5fd';
        for (let wy = 20; wy < h; wy += 40) {
          const shift = Math.sin(state.time * 2 + wy * 0.05) * 6;
          ctx.fillRect(riverScreenX - 18 + shift, wy, 28, 3);
        }
        // Lily pads
        px(ctx, riverScreenX - 24, centerY - 120, 14, 10, '#16a34a');
        px(ctx, riverScreenX + 12, centerY + 110, 16, 10, '#16a34a');
        px(ctx, riverScreenX + 17, centerY + 111, 5, 5, '#f472b6');
        // Little swimming yellow duck
        const duckY = centerY - 82 + Math.sin(state.time * 2) * 5;
        px(ctx, riverScreenX + 2, duckY, 12, 8, '#facc15');
        px(ctx, riverScreenX + 9, duckY - 5, 7, 6, '#facc15');
        px(ctx, riverScreenX + 15, duckY - 3, 4, 2, '#f97316');
      }
    }

    function render() {
      state.time += 0.025;
      const w = canvas.width;
      const h = canvas.height;
      const centerY = Math.round(h * 0.52);

      if (state.flyover) {
        state.flyoverProgress += 0.0022;
        const maxCam = Math.max(0, WORLD_W - w);
        state.camX = Math.min(maxCam, state.flyoverProgress * maxCam);
        const curMonthIdx = Math.max(0, Math.min(months.length - 1, Math.floor((state.camX + w * 0.5 - START_X) / SPACING)));
        if (curMonthIdx !== state.lastFlyMonth) {
          state.lastFlyMonth = curMonthIdx;
          if (state.flyoverOnPhoto) state.flyoverOnPhoto(curMonthIdx);
        }
        if (state.flyoverProgress >= 1) {
          state.flyover = false;
          if (state.flyoverOnComplete) state.flyoverOnComplete();
        }
      } else {
        if (state.moving) {
          const dx = state.targetX - state.charX;
          const speed = 5.6;
          if (Math.abs(dx) <= speed) {
            state.charX = state.targetX;
            state.moving = false;
            if (state.onArrive) {
              const cb = state.onArrive;
              state.onArrive = null;
              cb(state.targetStop);
            }
          } else {
            state.charX += Math.sign(dx) * speed;
            state.walkPhase += 0.28;
            if (state.time - state.lastStepSound > 0.22) {
              state.lastStepSound = state.time;
              window.SoundFX.step();
            }
          }
        } else {
          state.walkPhase = 0;
        }
        const camRatio = w < 540 ? 0.34 : 0.42;
        const desiredCam = Math.max(0, Math.min(WORLD_W - w, state.charX - w * camRatio));
        state.camX += (desiredCam - state.camX) * 0.1;
      }

      drawBackgroundBands(w, h, centerY);

      ctx.save();
      ctx.translate(-state.camX, 0);

      // Ground micro-details (flowers, grass tufts, snow sparkles, autumn leaves)
      const flowerColors = ['#ff595e', '#ffca3a', '#ffffff', '#ff8fab'];
      const leafColors = ['#dc2626', '#ea580c', '#eab308', '#9a3412'];
      for (const gd of groundDetails) {
        if (gd.x < state.camX - 30 || gd.x > state.camX + w + 30) continue;
        const gy = roadYAt(gd.x, centerY) + gd.dy;
        if (gd.season === 'winter') {
          px(ctx, gd.x, gy, 10, 4, '#eef5fc');
          px(ctx, gd.x + 2, gy - 2, 6, 2, '#ffffff');
        } else if (gd.season === 'spring' || gd.season === 'summer') {
          px(ctx, gd.x, gy, 3, 6, '#2d6a4f');
          px(ctx, gd.x + 4, gy + 1, 3, 5, '#40916c');
          if (gd.colorIdx < 3) {
            px(ctx, gd.x + 1, gy - 3, 4, 4, flowerColors[gd.colorIdx]);
          }
        } else {
          px(ctx, gd.x, gy, 6, 4, leafColors[gd.colorIdx]);
          px(ctx, gd.x + 5, gy + 3, 4, 3, leafColors[(gd.colorIdx + 1) % 4]);
        }
      }

      // Winding cobblestone road
      ctx.strokeStyle = '#6c7a8e';
      ctx.lineWidth = 60;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 40; x <= WORLD_W - 140; x += 24) {
        const y = roadYAt(x, centerY);
        if (x === 40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = '#c8d2df';
      ctx.lineWidth = 50;
      ctx.stroke();

      // Cobblestone tile accents along road
      for (let rx = Math.max(60, Math.floor(state.camX / 26) * 26); rx < Math.min(WORLD_W - 160, state.camX + w + 30); rx += 26) {
        const ry = roadYAt(rx, centerY);
        const shift = (rx % 52 === 0) ? -10 : 8;
        px(ctx, rx, ry + shift, 10, 5, '#b2bfcf');
        px(ctx, rx + 12, ry - shift, 8, 4, '#d8e0eb');
      }

      if (state.flyover) {
        ctx.strokeStyle = 'rgba(255, 210, 63, 0.8)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        const trailEnd = state.camX + w * 0.55;
        for (let x = START_X; x <= Math.min(WORLD_W - 220, trailEnd); x += 24) {
          const y = roadYAt(x, centerY);
          if (x === START_X) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Wooden bridge over summer river
      const riverWorldX = stops[5].x + SPACING * 0.52;
      const bridgeY = roadYAt(riverWorldX, centerY);
      px(ctx, riverWorldX - 52, bridgeY - 32, 104, 64, '#582f0e');
      px(ctx, riverWorldX - 48, bridgeY - 26, 96, 52, '#8d5524');
      for (let bx = riverWorldX - 42; bx < riverWorldX + 44; bx += 12) {
        px(ctx, bx, bridgeY - 26, 2, 52, '#582f0e');
      }
      // Bridge railings
      px(ctx, riverWorldX - 52, bridgeY - 34, 104, 5, '#b5651d');
      px(ctx, riverWorldX - 52, bridgeY + 29, 104, 5, '#b5651d');

      // Props behind road (sorted by Y for clean overlap)
      const backProps = props
        .filter((p) => p.dy < 0 && p.x > state.camX - 140 && p.x < state.camX + w + 140)
        .sort((a, b) => a.dy - b.dy);
      for (const p of backProps) drawProp(p, centerY);

      // Chests & Final Gift
      for (const st of stops) {
        if (st.x < state.camX - 140 || st.x > state.camX + w + 140) continue;
        const sy = centerY + st.yOffset - 16;
        if (st.isFinal) {
          drawFinalGiftOnMap(ctx, st.x, sy + 14, state.time, state.openedSet.size >= months.length);
        } else {
          drawChest(
            ctx,
            st.x,
            sy,
            state.openedSet.has(st.month.id),
            st.month.name,
            state.time,
            st.index === state.targetStop
          );
        }
      }

      // Characters (Юра и Ксюша)
      if (!state.flyover) {
        const cy = roadYAt(state.charX, centerY);
        const charSeason = seasonAtX(state.charX);
        const isWinter = charSeason === 'winter';
        drawCharacter(ctx, state.charX - 28, cy + 4, 'boy', state.walkPhase, 'Юра', state.time, isWinter);
        drawCharacter(ctx, state.charX + 26, cy + 8, 'girl', state.walkPhase + 1.4, 'Ксюша', state.time, isWinter);

        const hy = cy - 48 + Math.sin(state.time * 3.5) * 4;
        ctx.fillStyle = '#e63946';
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♥', state.charX - 1, hy);

        if (!state.moving && state.bubbleText) {
          drawSpeechBubble(ctx, state.charX, cy - 92, state.bubbleText, state.camX, w);
        }
      }

      // Foreground props (below road, sorted by Y)
      const frontProps = props
        .filter((p) => p.dy >= 0 && p.x > state.camX - 140 && p.x < state.camX + w + 140)
        .sort((a, b) => a.dy - b.dy);
      for (const p of frontProps) drawProp(p, centerY);

      ctx.restore();

      // Weather particles
      const currentSeason = seasonAtX(state.camX + w * 0.5);
      for (const pt of particles) {
        pt.x += pt.vx + Math.sin(state.time + pt.y * 0.02) * 0.4;
        pt.y += pt.vy;
        if (pt.y > h) { pt.y = -6; pt.x = Math.random() * w; }
        if (pt.x < 0) pt.x = w;
        if (pt.x > w) pt.x = 0;

        if (currentSeason === 'winter') ctx.fillStyle = 'rgba(255,255,255,0.88)';
        else if (currentSeason === 'spring') ctx.fillStyle = 'rgba(255,182,193,0.88)';
        else if (currentSeason === 'summer') ctx.fillStyle = 'rgba(255,245,157,0.6)';
        else ctx.fillStyle = 'rgba(232,93,4,0.82)';
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), Math.round(pt.size), Math.round(pt.size));
      }

      state.raf = requestAnimationFrame(render);
    }

    render();

    return {
      moveToStop,
      startFlyover,
      setOpened(set) {
        state.openedSet = new Set(set);
      },
      setBubble(text) {
        state.bubbleText = text;
      },
      destroy() {
        cancelAnimationFrame(state.raf);
        window.removeEventListener('resize', resize);
      }
    };
  }

  return {
    drawGiftBox,
    startStarfield,
    startTitleScene,
    createWorldMap
  };
})();
