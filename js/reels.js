window.RG_DUR = {"DekypJsuzXl": 38, "DdojPlpO--g": 45, "DdmubmHpDkD": 60, "DcBooToONex": 22, "DJ0M4A2uVxz": 34, "C9SdJL1Oe5c": 9, "C9SbNhGu5gS": 24, "CzPcbdiO0uz": 26, "CxMLwY-uYNr": 38, "CsxE0pRt7xa": 30, "CrzN4cUuWlg": 23, "CrzMuV9NqMe": 17, "CqwTzLmpVow": 12, "CmaRgaVDxyp": 8, "Cfh2GZdFdYB": 4, "CehbtU9FzwZ": 7, "CeRzAGRF3Bc": 26};
/* Vídeos de obra do Instagram @energcap (coletados em 2026-12-12). Reserva: o site lê primeiro data/reels.json.
   Para incluir um vídeo novo: uma linha aqui (e em data/reels.json) e a capa em assets/reels/<codigo>.jpg
   (capa pública: https://www.instagram.com/p/<codigo>/media/?size=l). */
window.RG_REELS = [
  ['DekypJsuzXl', 'Comercial', 'Instalação elétrica completa e iluminação'],
  ['DdojPlpO--g', 'Feiras', 'Estande da Anjos na Equipotel'],
  ['DdmubmHpDkD', 'Feiras', 'Showroom da Anjos na Conanjos'],
  ['DcBooToONex', 'Comercial', 'Loja entregue pronta para abrir'],
  ['DJ0M4A2uVxz', 'Reforma', 'Reforma elétrica entregue em 3 dias'],
  ['C9SdJL1Oe5c', 'Iluminação', 'Antes e depois da iluminação'],
  ['C9SbNhGu5gS', 'Clínica', 'Clínica de estética: luz, ar e tomadas'],
  ['CzPcbdiO0uz', 'Rede', 'Cabo quadruplex 25 mm para casa e poço'],
  ['CxMLwY-uYNr', 'Residencial', 'Iluminação externa em Realeza-PR'],
  ['CsxE0pRt7xa', 'Comercial', 'Loja em Dois Vizinhos: 3 ar 48K e som'],
  ['CrzN4cUuWlg', 'Comercial', 'Elétrica, som e ar no Mato Grosso'],
  ['CrzMuV9NqMe', 'Comercial', 'Instalação elétrica no Mato Grosso'],
  ['CqwTzLmpVow', 'Ar-condicionado', 'Um 24K na sala e três 12K nos quartos'],
  ['CmaRgaVDxyp', 'Iluminação', 'Trilhos de LED na parede de pedra'],
  ['Cfh2GZdFdYB', 'Manutenção', 'Imóvel readequado e entregue como locado'],
  ['CehbtU9FzwZ', 'Ar-condicionado', 'Três aparelhos de 36 mil BTUs e pendentes'],
  ['CeRzAGRF3Bc', 'Iluminação', 'Iluminação de trilho em loja']
].map(([code, cat, title]) => ({ code, cat, title, dur: (window.RG_DUR||{})[code] || 0, v: true }));

/* Obras em destaque (carrossel 3D). tipo 'r' = vídeo (Reel), 'p' = foto. Capa grande em assets/reels-l/ */
window.RG_DESTAQUES = [
  ['DdojPlpO--g', 'Estande na Equipotel', 'Feira · parceria Anjos', 'Iluminação cênica', 'r'],
  ['CeR5mfSOQMP', 'Energia solar', 'Placas em telhado', 'Fotovoltaica', 'p'],
  ['DdmubmHpDkD', 'Showroom Conanjos', 'Feira · lustres e LED', 'Showroom', 'r'],
  ['C8mtJvUOVZv', 'Jardim iluminado', 'Paisagismo noturno', 'Iluminação externa', 'p'],
  ['Cx9SpGtuCQp', 'Padrão Copel', 'Entrada de serviço', 'Poste e medição', 'p'],
  ['DekypJsuzXl', 'Sala entregue', 'Elétrica completa', 'Perfil de LED', 'r'],
  ['CxwK01KuFBO', 'Galpão aceso', 'Fachada com fita de LED', 'Indústria', 'p'],
  ['CqwTzLmpVow', 'Climatização', 'Condensadoras Elgin', '24K + 3×12K', 'r'],
  ['Cgd0ATNO1yL', 'Loja em shopping', 'JL Shopping · Cascavel', 'Comercial', 'p'],
  ['CzPcbdiO0uz', 'Rede e ramal', 'Cabo quadruplex 25 mm', 'Casa e poço', 'r'],
  ['CxMLwY-uYNr', 'Fachada noturna', 'Residência em Realeza-PR', 'Externa', 'r'],
  ['CeRzjAaOuH4', 'Lustre instalado', 'Pé-direito duplo', 'Decorativa', 'p']
].map(([code, title, app, spec, t]) => ({ code, title, app, spec, t }));
