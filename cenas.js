/* LP 3D — monta a página a partir do config.js e anima no scroll (GSAP + ScrollTrigger + Lenis; fundo 3D em three.js).
   Sem internet ou com "reduzir movimento" ligado, a página aparece inteira e parada. Não precisa mexer aqui. */
(function () {
  "use strict";
  var C = window.LP || {}, $ = function (id) { return document.getElementById(id); };
  var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var celular = innerWidth < 760;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function some(id) { var e = $(id); if (e) e.remove(); }

  /* ---------------------------------------------------------------- cores, fontes, textos */
  var r = document.documentElement.style, K = C.cores || {};
  [["fundo", "--fundo"], ["fundo2", "--fundo2"], ["tinta", "--tinta"], ["tinta2", "--tinta2"], ["destaque", "--destaque"], ["sobreDestaque", "--sobre"]]
    .forEach(function (p) { if (K[p[0]]) r.setProperty(p[1], K[p[0]]); });
  var F = C.fontes || {};
  if (F.titulo || F.texto) {   // um pedido por variante: fonte sem itálico ou sem peso extra não derruba as outras
    var pedidos = [];
    if (F.titulo) pedidos.push(F.titulo, F.titulo + ":ital@1");
    if (F.texto) pedidos.push(F.texto, F.texto + ":wght@500;600");
    pedidos.forEach(function (q, i) {
      var l = i ? document.createElement("link") : $("fontes");
      l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=" + q.replace(/ /g, "+") + "&display=swap";
      if (i) document.head.appendChild(l);
    });
    if (F.titulo) r.setProperty("--f-titulo", '"' + F.titulo + '", Georgia, serif');
    if (F.texto) r.setProperty("--f-texto", '"' + F.texto + '", system-ui, sans-serif');
  }
  document.title = (C.nome || "") + (C.profissao ? " · " + C.profissao : "");
  var md = document.querySelector('meta[name="description"]'); if (md) md.content = C.chamada || "";
  var tc = document.querySelector('meta[name="theme-color"]'); if (tc && K.fundo) tc.content = K.fundo;

  $("topo-nome").textContent = C.nomeCurto || C.nome || "";
  var B = (C.botoes || []).filter(function (b) { return b && b.url; });
  var principal = B.filter(function (b) { return b.principal; })[0] || B[0];
  if (principal) { $("topo-cta").textContent = principal.rotulo; $("topo-cta").href = principal.url; } else some("topo-cta");
  function botoes(lista) {
    return lista.map(function (b) {
      var fora = /^https?:/.test(b.url);
      return '<a class="botao ' + (b.principal ? "principal" : "sec") + '" href="' + esc(b.url) + '"' + (fora ? ' target="_blank" rel="noopener"' : "") + ">" + esc(b.rotulo) + (b.principal ? SETA : "") + "</a>";
    }).join("");
  }
  $("botoes").innerHTML = botoes(B);
  $("botoes-fim").innerHTML = botoes(principal ? [principal] : []);

  $("nome-gigante").textContent = C.nome || "";
  $("profissao").textContent = [C.profissao, C.cidade].filter(Boolean).join(" · ");
  $("chamada").textContent = C.chamada || "";
  var foto = $("foto"); foto.src = C.foto || ""; foto.alt = C.nome || "";
  $("selos").innerHTML = (C.selos || []).slice(0, 3).map(function (s, i) {
    var t = esc(s).replace(/^([+\d.,%]+\s?\S*)/, "<b>$1</b>"); return '<li class="selo s' + i + '">' + t + "</li>";
  }).join("");

  if (C.manifesto) $("mf").innerHTML = String(C.manifesto).split(/\s+/).map(function (p) { return '<span class="p">' + esc(p) + "</span>"; }).join(" ");
  else some("manifesto");

  if (C.pilares && C.pilares.length) $("leque").innerHTML = C.pilares.map(function (p, i) {
    return '<div class="pilar-cx"><article class="pilar"><span class="n">0' + (i + 1) + "</span><h3>" + esc(p.titulo) + "</h3><p>" + esc(p.texto) + "</p></article></div>";
  }).join(""); else some("pilares");

  if (C.numeros && C.numeros.length) $("nums").innerHTML = C.numeros.map(function (n) {
    return '<div class="num"><b data-v="' + (+n.valor || 0) + '" data-pre="' + esc(n.prefixo || "") + '" data-suf="' + esc(n.sufixo || "") + '">' + esc((n.prefixo || "") + (+n.valor || 0).toLocaleString("pt-BR") + (n.sufixo || "")) + "</b><span>" + esc(n.rotulo) + "</span></div>";
  }).join(""); else some("numeros");

  if (C.fotoLente) { $("foto-lente").src = C.fotoLente; $("lente-t").textContent = C.nomeCurto || C.nome || ""; } else some("lente");

  if (C.galeria && C.galeria.length) $("trilho").innerHTML = C.galeria.map(function (g) {
    return '<figure class="quadro"><img src="' + esc(g.img) + '" alt="' + esc(g.legenda || "") + '" loading="lazy" decoding="async">' + (g.legenda ? "<figcaption>" + esc(g.legenda) + "</figcaption>" : "") + "</figure>";
  }).join(""); else some("galeria");

  var fr = String(C.frase || ""), ult = fr.lastIndexOf(" ");
  $("frase").innerHTML = ult > 0 ? esc(fr.slice(0, ult)) + " <em>" + esc(fr.slice(ult + 1)) + "</em>" : esc(fr);
  $("rodape").textContent = C.rodape || "";

  var topo = document.querySelector(".topo");
  addEventListener("scroll", function () { topo.classList.toggle("rolou", scrollY > 60); }, { passive: true });

  /* ---------------------------------------------------------------- fundo 3D (three.js, opcional) */
  var fundo = null;
  if (C.fundo3d && $("fundo3d") && window.WebGLRenderingContext) {
    document.documentElement.classList.add("tem-3d");
    import("./fundo3d.js").then(function (m) { fundo = m.iniciar($("fundo3d"), { look: C.fundo3d, parado: reduz }); })
      .catch(function () { some("fundo3d"); document.documentElement.classList.remove("tem-3d"); });
  }

  /* ---------------------------------------------------------------- movimento
     Moves do motion-director, números do transitions-dev, regras do claude-video:
     entrada expo.out 0,45–0,9 s · saída 40–50% mais curta · o próximo começa com o anterior 30–50% feito ·
     escalonar 40–80 ms · nada nasce do zero (escala 0,6–0,9 no mínimo) · nada de elástico · um soco só (a abertura). */
  function semMovimento() {   // tudo visível e parado
    document.querySelectorAll(".mf .p").forEach(function (p) { p.classList.add("on"); });
  }
  function palavras(el) {     // embrulha cada palavra numa máscara para o word-rise
    if (!el) return [];
    var nos = Array.prototype.slice.call(el.childNodes), out = [];
    el.innerHTML = "";
    nos.forEach(function (n) {
      var em = n.nodeType === 1 && n.tagName === "EM";
      String(n.textContent).split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(" ")); return; }
        var m = document.createElement("span"); m.className = "msk";
        var i = document.createElement(em ? "em" : "span"); i.textContent = w; m.appendChild(i); el.appendChild(m); out.push(i);
      });
    });
    return out;
  }
  function anima() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (reduz || !gsap || !ST) { semMovimento(); return; }
    gsap.registerPlugin(ST);
    if (window.Lenis) {
      var lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener("click", function (e) { var alvo = document.querySelector(a.getAttribute("href")); if (alvo) { e.preventDefault(); lenis.scrollTo(alvo, { offset: -10 }); } }); });
    }

    // 1 · ABERTURA (o soco da página): fly nos arcos, wipe no nome, scale na foto, word-rise na chamada, stamp nos selos, sweep no botão
    var ch = palavras($("chamada"));
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".arco", { z: -900, yPercent: 30, rotationX: 22, opacity: 0, filter: "blur(14px)", duration: 0.9, stagger: 0.08, clearProps: "filter" })
      .fromTo("#nome-gigante", { clipPath: "inset(-40% 100% -40% -10%)" }, { clipPath: "inset(-40% -10% -40% -10%)", duration: 0.9, ease: "power3.inOut" }, 0.1)
      .from(".ab-foto img", { scale: 1.18, yPercent: 6, opacity: 0, filter: "blur(10px)", duration: 0.9, clearProps: "filter" }, 0.3)
      .from(".ab-vidro", { yPercent: 18, opacity: 0, filter: "blur(8px)", duration: 0.6, clearProps: "filter" }, 0.6)
      .from(".ab-prof", { y: 12, opacity: 0, duration: 0.5 }, 0.75)
      .from(ch, { yPercent: 160, filter: "blur(6px)", duration: 0.6, stagger: 0.06, clearProps: "filter" }, 0.8)
      .from(".ab-botoes .botao", { y: 12, opacity: 0, duration: 0.45, stagger: 0.08 }, 1.05)
      .from(".selo", { scale: 1.12, opacity: 0, filter: "blur(6px)", duration: 0.35, stagger: 0.08, clearProps: "filter" }, 1.1)
      .add(function () { var b = document.querySelector(".ab-botoes .botao.principal"); if (b) b.classList.add("brilho"); }, 1.5);

    // selos: drift como um corpo só (sine.inOut), sem cada um pulsar no seu ritmo
    gsap.to(".selos", { y: -10, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.6 });
    // profundidade: camadas perto andam mais que as de longe
    if (!celular) addEventListener("pointermove", function (e) {
      var dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
      gsap.to(".ab-foto", { x: dx * 16, y: dy * 8, duration: 1.2, ease: "power3.out", overwrite: "auto" });
      gsap.to(".arcos", { rotationY: dx * 10, rotationX: -dy * 6, duration: 1.4, ease: "power3.out", overwrite: "auto" });
      gsap.to(".ab-nome", { x: dx * -10, duration: 1.6, ease: "power3.out", overwrite: "auto" });
      gsap.to(".selo", { x: dx * -28, duration: 1.4, ease: "power3.out", overwrite: "auto" });
      if (fundo) fundo.ponteiro(dx * 2, dy * 2);
    });

    // rolando a abertura: arcos deitam, nome atravessa, foto afasta, vidro sobe; o 3D abre junto
    gsap.timeline({ scrollTrigger: { trigger: ".abertura", start: "top top", end: "bottom top", scrub: true,
        onUpdate: function (s) { if (fundo) fundo.progresso(s.progress); } } })
      .to(".arcos", { rotationX: 52, scale: 0.86, ease: "none" }, 0)
      .to("#nome-gigante", { xPercent: -22, ease: "none" }, 0)
      .to(".ab-foto", { yPercent: 10, scale: 0.9, ease: "none" }, 0)
      .to(".selos", { yPercent: -30, opacity: 0, ease: "none" }, 0)
      .to(".ab-vidro", { yPercent: -18, opacity: 0.2, ease: "none" }, 0);

    // títulos de seção: rise (a linha sobe de trás da borda), uma vez
    gsap.utils.toArray(".tit").forEach(function (h) {
      var w = palavras(h);
      gsap.from(w, { yPercent: 150, duration: 0.55, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } });
    });

    // 2 · manifesto: palavra por palavra acende (scrub)
    var ps = gsap.utils.toArray(".mf .p");
    if (ps.length) ST.create({ trigger: ".manifesto", start: "top 70%", end: "bottom 60%", scrub: true,
      onUpdate: function (s) { var n = Math.round(s.progress * ps.length); ps.forEach(function (p, i) { p.classList.toggle("on", i < n); }); } });

    // 3 · pilares: fly (chegam de longe, girados e desfocados), em leque desencontrado
    gsap.from(".pilar-cx", { z: -900, y: 140, rotationX: 22, opacity: 0, filter: "blur(14px)", duration: 0.9, stagger: 0.08, ease: "expo.out", clearProps: "filter",
      scrollTrigger: { trigger: ".leque", start: "top 80%" } });

    // 4 · números: count 0,9 s e depois stamp
    gsap.utils.toArray(".num b").forEach(function (b) {
      var v = +b.getAttribute("data-v"), pre = b.getAttribute("data-pre"), suf = b.getAttribute("data-suf"), o = { n: 0 };
      b.textContent = pre + "0" + suf;
      gsap.timeline({ scrollTrigger: { trigger: b, start: "top 85%" } })
        .to(o, { n: v, duration: 0.9, ease: "power3.out", onUpdate: function () { b.textContent = pre + Math.round(o.n).toLocaleString("pt-BR") + suf; } })
        .fromTo(b, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: "expo.out", transformOrigin: "0% 100%" });
    });

    // 5 · lente: o círculo abre até a tela inteira; o nome entra com wipe
    if ($("lente")) gsap.timeline({ scrollTrigger: { trigger: ".lente", start: "top top", end: "bottom bottom", scrub: true } })
      .to(".lente-img", { clipPath: "circle(75% at 50% 50%)", ease: "none" }, 0)
      .to(".lente-img img", { scale: 1, ease: "none" }, 0)
      .fromTo(".lente-t", { opacity: 0, clipPath: "inset(-40% 100% -40% -10%)" }, { opacity: 1, clipPath: "inset(-40% -10% -40% -10%)", ease: "none", duration: 0.3 }, 0.55);

    // 6 · galeria: a trilha anda de lado com a tela presa; os quadros chegam escalonados; fotos com paralaxe
    var tr = $("trilho");
    if (tr) {
      var dist = function () { return Math.max(0, tr.scrollWidth - innerWidth + 40); };
      gsap.from(".quadro", { xPercent: 18, opacity: 0, filter: "blur(6px)", duration: 0.6, stagger: 0.06, ease: "expo.out", clearProps: "filter", scrollTrigger: { trigger: ".galeria", start: "top 75%" } });
      gsap.to(tr, { x: function () { return -dist(); }, ease: "none",
        scrollTrigger: { trigger: ".gal-pino", start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: true, invalidateOnRefresh: true } });
      gsap.utils.toArray(".quadro img").forEach(function (im) { gsap.to(im, { xPercent: -8, ease: "none", scrollTrigger: { trigger: ".gal-pino", start: "top top", end: function () { return "+=" + dist(); }, scrub: true } }); });
    }

    // 7 · fim (cartão final): word-rise na frase, stamp + sweep no botão
    var fw = palavras($("frase"));
    gsap.timeline({ scrollTrigger: { trigger: ".fim", start: "top 70%" } })
      .from(fw, { yPercent: 160, filter: "blur(6px)", duration: 0.6, stagger: 0.06, ease: "expo.out", clearProps: "filter" })
      .from(".fim-botoes .botao", { scale: 1.12, opacity: 0, duration: 0.35, ease: "expo.out" }, "-=0.25")
      .add(function () { var b = document.querySelector(".fim-botoes .botao"); if (b) { b.classList.remove("brilho"); void b.offsetWidth; b.classList.add("brilho"); } });

    // hover com inclinação (transitions-dev: segue em 400 ms, volta em 1 s, máx. 10°), só com mouse
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll(".pilar-cx, .quadro").forEach(function (cx) {
        var alvo = cx.classList.contains("quadro") ? cx : cx.querySelector(".pilar"); if (!alvo) return;
        alvo.classList.add("inclina"); var br = document.createElement("i"); br.className = "brilho-3d"; alvo.appendChild(br);
        cx.addEventListener("pointermove", function (e) {
          var r = cx.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          gsap.to(alvo, { rotationY: (x - 0.5) * 16, rotationX: (0.5 - y) * 12, transformPerspective: 1000, duration: 0.4, ease: "power3.out", overwrite: "auto" });
          br.style.setProperty("--gx", x * 100 + "%"); br.style.setProperty("--gy", y * 100 + "%");
        });
        cx.addEventListener("pointerleave", function () { gsap.to(alvo, { rotationY: 0, rotationX: 0, duration: 1, ease: "expo.out", overwrite: "auto" }); });
      });
    }

    addEventListener("load", function () { ST.refresh(); });
  }
  if (document.readyState === "complete" || window.gsap) anima();
  else addEventListener("DOMContentLoaded", function () { setTimeout(anima, 0); });
})();
