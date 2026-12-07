/* =====================================================================
   LP 3D — o ÚNICO arquivo que você precisa mudar.
   Troque os textos, as cores e os links. Campo vazio ("") = some da página.
   Fotos: coloque na pasta fotos/ (a foto principal SEM FUNDO, em .png ou .webp).
   ===================================================================== */
window.LP = {
  // ---------- quem é ----------
  nome: "Marina Costa",                 // aparece gigante atrás da foto
  nomeCurto: "Marina",                  // usado no topo e no fim
  profissao: "Dentista estética",       // logo abaixo do nome
  cidade: "São Paulo",
  arroba: "@marinacosta",

  // ---------- fotos ----------
  foto: "fotos/principal.webp",          // SEM FUNDO (o Claude recorta com o scripts/recortar.py)
  fotoLente: "fotos/segunda.webp",       // foto com fundo, aparece na cena da lente ("" = pula a cena)
  galeria: [                            // trabalhos, bastidores, resultados ([] = pula a cena)
    { img: "fotos/g1.webp", legenda: "Lentes de porcelana" },
    { img: "fotos/g2.webp", legenda: "Escolha da cor" },
    { img: "fotos/g3.webp", legenda: "Consultório" },
    { img: "fotos/g4.webp", legenda: "Planejamento digital" }
  ],

  // ---------- cores (o scripts/paleta.py sugere a partir da foto) ----------
  cores: {
    fundo: "#f4efeb",      // fundo da página
    fundo2: "#e8e0d9",     // segundo tom (arcos, cartões)
    tinta: "#1d1916",      // texto principal
    tinta2: "#635b54",     // texto de apoio
    destaque: "#9b673b",   // botões e detalhes (UMA cor só)
    sobreDestaque: "#faf7f4"
  },
  fontes: { titulo: "Instrument Serif", texto: "Geist" },   // Google Fonts
  fundo3d: "vidro",   // fundo 3D da abertura: "vidro", "particulas", "rede" ou "" (sem 3D)

  // ---------- topo ----------
  chamada: "Sorriso que parece seu, só que no melhor dia.",
  selos: ["Planejamento digital", "Hora marcada", "Retorno incluso"],   // 3 selinhos que flutuam em volta da foto. Só dado VERDADEIRO.
  botoes: [
    { rotulo: "Agendar pelo WhatsApp", url: "https://wa.me/5511999999999", principal: true },
    { rotulo: "Ver o Instagram", url: "https://instagram.com/" }
  ],

  // ---------- cenas ----------
  manifesto: "Eu não acredito em sorriso de catálogo. Cada rosto pede uma medida, uma cor e um tempo. É isso que eu desenho com você, do primeiro dia ao último retorno.",
  pilares: [
    { titulo: "Planejamento digital", texto: "Você vê o sorriso pronto antes de começar." },
    { titulo: "Sem pressa", texto: "Consulta com hora marcada e tempo de verdade." },
    { titulo: "Acompanhamento", texto: "Retorno incluso e WhatsApp direto comigo." }
  ],
  numeros: [
    { valor: 12, sufixo: " anos", rotulo: "de clínica" },
    { valor: 3000, prefixo: "+", rotulo: "sorrisos feitos" },
    { valor: 98, sufixo: "%", rotulo: "voltam e indicam" }
  ],
  frase: "Marca sua avaliação. O resto a gente resolve junto.",   // texto gigante da última cena
  rodape: "Página de demonstração · pessoa, números e contatos fictícios"
};
