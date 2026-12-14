import { useEffect, useMemo, useRef, useState } from "react";
import { LOGO_DATA_URI } from "./logo.js";

const API_URL = import.meta.env.VITE_API_URL || "";
const WHATSAPP =
  (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "") || "5598988536868";
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "";

// Fotos reais de sala de aula do site atual (biblioteca de mídia do
// WordPress, wp-content/uploads/2024/01). Variantes "large" (1024px nas
// paisagem, 683px nas retrato) para não pesar. Ao migrar o domínio, copiar
// a pasta uploads junto ou atualizar estas URLs.
const UPLOADS = "https://www.newcentercursos.com/wp-content/uploads/2024/01";
const HERO_PHOTOS = [
  { src: `${UPLOADS}/100_50-1024x683.jpg`, alt: "Sala de aula da NewCenter Cursos com alunos em atividade" },
  { src: `${UPLOADS}/100_22-1024x683.jpg`, alt: "Alunos da NewCenter Cursos durante a aula" },
  { src: `${UPLOADS}/100_1-683x1024.jpg`, alt: "Aluno da NewCenter Cursos em sala de aula" },
];
const ABOUT_PHOTO = {
  src: `${UPLOADS}/100_41-683x1024.jpg`,
  alt: "Foto vertical de sala de aula da NewCenter Cursos",
};

// Fallback rotulado: subconjunto real do catálogo, usado só se a API estiver
// offline, para a página nunca quebrar. Os dados completos vêm do backend.
const FALLBACK_COURSES = [
  { slug: "power-bi", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/212.jpg", title: "Power BI", category: "Tecnologia", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Power BI. Detalhes: consulte a escola." },
  { slug: "nr-10", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/210.jpg", title: "NR-10", category: "Indústria e Segurança", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de NR-10. Detalhes: consulte a escola." },
  { slug: "solda-mig-mag", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/221.jpg", title: "Solda MIG/MAG", category: "Indústria e Segurança", modality: null, workload_hours: 32, price_brl: null, description: "Curso livre de Solda MIG/MAG. Detalhes: consulte a escola." },
  { slug: "barbeiro-profissional", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/250.jpg", title: "Barbeiro Profissional", category: "Beleza", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Barbeiro Profissional. Detalhes: consulte a escola." },
  { slug: "windows-11", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/222.jpg", title: "Windows 11", category: "Tecnologia", modality: null, workload_hours: 20, price_brl: null, description: "Curso livre de Windows 11. Detalhes: consulte a escola." },
  { slug: "espanhol", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/255.jpg", title: "Espanhol", category: "Idiomas e Comunicação", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Espanhol. Detalhes: consulte a escola." },
  { slug: "analises-clinicas", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/257.jpg", title: "Análises Clínicas", category: "Saúde", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Análises Clínicas. Detalhes: consulte a escola." },
  { slug: "matematica", image_url: "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/247.jpg", title: "Matemática", category: "Preparatório", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Matemática. Detalhes: consulte a escola." },
];

const OBJECTIVES = [
  { value: "primeiro-emprego", label: "Conquistar o primeiro emprego" },
  { value: "promocao", label: "Crescer no trabalho atual" },
  { value: "negocio-proprio", label: "Abrir meu próprio negócio" },
  { value: "mudanca-area", label: "Mudar de área" },
  { value: "concurso-vestibular", label: "Preparar para prova/concurso" },
  { value: "criancas", label: "Curso para criança" },
];

// Arte do card no padrão do site atual: bloco colorido com o nome do curso.
// Só vermelho/preto/cinza, variando por categoria — nada de azul/laranja.
const CATEGORY_ART = {
  "Tecnologia": "art-red",
  "Administrativo e Negócios": "art-black",
  "Indústria e Segurança": "art-dark-red",
  "Saúde": "art-gray",
  "Beleza": "art-red",
  "Preparatório": "art-black",
  "Kids": "art-dark-red",
  "Idiomas e Comunicação": "art-gray",
  "Educação": "art-red",
};
function artClass(course) {
  return CATEGORY_ART[course.category] || "art-black";
}


// Topo do card: imagem real do curso no site atual; sem imagem (ou se ela
// falhar ao carregar), volta para a arte tipográfica vermelho/preto/cinza.
function CourseArt({ course }) {
  const [failed, setFailed] = useState(false);
  if (course.image_url && !failed) {
    return (
      <img
        className="card-photo"
        src={course.image_url}
        alt={`Imagem do curso ${course.title}`}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div className={`card-art ${artClass(course)}`} aria-hidden="true">
      <span>{course.title}</span>
    </div>
  );
}

function modalityLabel(course) {
  return course.modality ? course.modality : "Modalidade: consultar";
}
function workloadLabel(course) {
  return course.workload_hours ? `${course.workload_hours}h` : "Carga: consultar";
}
function priceLabel(course) {
  return course.price_brl
    ? course.price_brl.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : "Valor: consultar";
}

export default function App() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [apiOnline, setApiOnline] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [modality, setModality] = useState("");
  const [selected, setSelected] = useState(null);
  const [lead, setLead] = useState({ nome: "", contato: "", curso_slug: "", mensagem: "" });
  const [leadState, setLeadState] = useState({ status: "idle", message: "" });
  const [quiz, setQuiz] = useState({ objetivo: "primeiro-emprego", area: "", formato: "" });
  const [recommendations, setRecommendations] = useState([]);
  const [quizMessage, setQuizMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        const [coursesRes, categoriesRes] = await Promise.all([
          fetch(`${API_URL}/api/courses`),
          fetch(`${API_URL}/api/categories`),
        ]);
        if (!coursesRes.ok || !categoriesRes.ok) throw new Error("API indisponível");
        const coursesData = await coursesRes.json();
        const categoriesData = await categoriesRes.json();
        setCourses(coursesData.courses);
        setCategories(categoriesData.categories);
        setApiOnline(true);
      } catch {
        setCourses(FALLBACK_COURSES);
        setCategories([...new Set(FALLBACK_COURSES.map((c) => c.category))]);
        setApiOnline(false);
      }
    }
    load();
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (needle && !`${course.title} ${course.category}`.toLowerCase().includes(needle)) return false;
      if (category && course.category !== category) return false;
      if (modality === "confirmar" && course.modality) return false;
      if (modality && modality !== "confirmar" && course.modality !== modality) return false;
      return true;
    });
  }, [courses, query, category, modality]);

  function openCourse(course) {
    setSelected(course);
    requestAnimationFrame(() => dialogRef.current?.showModal());
  }

  function interest(course) {
    setLead((prev) => ({ ...prev, curso_slug: course.slug }));
    dialogRef.current?.close();
    document.getElementById("matricule-se")?.scrollIntoView({ behavior: "smooth" });
  }

  async function submitLead(event) {
    event.preventDefault();
    setLeadState({ status: "sending", message: "Enviando..." });
    try {
      const response = await fetch(`${API_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, curso_slug: lead.curso_slug || null }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Confira os dados e tente de novo.");
      }
      setLeadState({ status: "success", message: "Recebido! A NewCenter entrará em contato pelo canal que você informou." });
      setLead({ nome: "", contato: "", curso_slug: "", mensagem: "" });
    } catch (error) {
      setLeadState({
        status: "error",
        message: apiOnline
          ? `Não foi possível enviar: ${error.message}`
          : "O envio está temporariamente indisponível. Tente novamente em instantes.",
      });
    }
  }

  async function submitQuiz(event) {
    event.preventDefault();
    setQuizMessage("");
    try {
      const response = await fetch(`${API_URL}/api/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quiz),
      });
      if (!response.ok) throw new Error("quiz indisponível");
      const data = await response.json();
      setRecommendations(data.recommendations);
      if (!data.recommendations.length) setQuizMessage("Nenhum curso combinou com essas respostas. Fale com a escola pelo formulário abaixo.");
    } catch {
      setRecommendations([]);
      setQuizMessage("O quiz está temporariamente indisponível. Use a busca de cursos acima.");
    }
  }

  const whatsappLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Quero informações sobre os cursos da NewCenter.")}`;
  const year = new Date().getFullYear();

  const menuItems = [
    { label: "Home", href: "#inicio" },
    { label: "Quem Somos", href: "#quem-somos" },
    { label: "Nossas Unidades", href: "#unidades" },
    { label: "Nossos Cursos", href: "#cursos" },
    { label: "Matricule-se", href: "#matricule-se" },
    { label: "Fale Conosco", href: "#fale-conosco" },
    { label: "Portal do Aluno", href: "https://www.newcentercursos.com/", external: true },
    { label: "Portal do Professor", href: "https://www.newcentercursos.com/", external: true },
  ];

  return (
    <>
      <a className="skip-link" href="#cursos">Pular para os cursos</a>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="NewCenter Cursos — início">
          <img src={LOGO_DATA_URI} alt="New Center Cursos" width="227" height="80" />
        </a>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="menu-principal"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
        <nav id="menu-principal" className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Navegação principal">
          {menuItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="inicio">
        <section className="hero">
          <div className="hero-inner">
            <img className="hero-logo" src={LOGO_DATA_URI} alt="" aria-hidden="true" width="340" height="121" />
            <h1>Transformando Conhecimento em Oportunidades</h1>
            <p className="hero-text">
              Cursos livres em tecnologia, indústria e segurança, saúde, beleza,
              preparatório e mais — nas unidades de Pinheiro/MA e São Bento/MA.
              Escolha o seu curso e peça informações sem compromisso.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#cursos">Nossos Cursos</a>
              <a className="button outline" href="#matricule-se">Matricule-se</a>
            </div>
            <p className="hero-meta" aria-live="polite">
              {courses.length} cursos no catálogo · {categories.length} áreas
            </p>
          </div>
          <div className="hero-photos">
            {HERO_PHOTOS.map((photo) => (
              <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />
            ))}
          </div>
        </section>

        {!apiOnline && (
          <p className="notice" role="status">
            Estamos com uma instabilidade no catálogo completo. Mostrando uma seleção de cursos —
            o formulário pode ficar indisponível por alguns instantes.
          </p>
        )}

        <section id="quem-somos" className="section">
          <h2>Sobre a NewCenter Cursos</h2>
          <div className="about-layout">
          <div className="about-grid">
            <article>
              <h3>Nosso Compromisso</h3>
              <p>
                Acreditamos que a educação é a chave para o crescimento pessoal e
                profissional. Nosso compromisso é proporcionar experiências de
                aprendizado inovadoras, relevantes e acessíveis, capacitando nossos
                alunos a se destacarem em um mundo dinâmico e competitivo.
              </p>
            </article>
            <article>
              <h3>Oferta de Cursos</h3>
              <p>
                Oferecemos uma ampla variedade de cursos em diversas áreas, desde
                tecnologia da informação e negócios até habilidades criativas e
                desenvolvimento pessoal, com instrutores especialistas e ensino
                prático, alinhado com as demandas do mercado.
              </p>
            </article>
            <article>
              <h3>Metodologia de Ensino</h3>
              <p>
                Adotamos uma abordagem prática e interativa: cursos projetados para
                envolver os alunos, estimular a colaboração e garantir a aplicação
                prática do conhecimento adquirido.
              </p>
            </article>
            <article>
              <h3>Suporte ao Aluno</h3>
              <p>
                Cada aluno é único. Oferecemos suporte personalizado, orientação
                profissional e recursos adicionais para que nossos alunos atinjam
                seus objetivos educacionais e profissionais.
              </p>
            </article>
            <article>
              <h3>Venha Crescer Conosco</h3>
              <p>
                Se você está buscando aprimorar suas habilidades, avançar na carreira
                ou explorar novas oportunidades, a NewCenter Cursos está aqui para
                guiá-lo na sua jornada de aprendizado.
              </p>
            </article>
          </div>
          <img className="about-photo" src={ABOUT_PHOTO.src} alt={ABOUT_PHOTO.alt} loading="lazy" />
          </div>
        </section>

        <section id="cursos" className="section">
          <h2>Nossos Cursos</h2>
          <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
            <label>
              Buscar curso
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex.: solda, Power BI, espanhol..."
              />
            </label>
            <label>
              Área
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Todas as áreas</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Modalidade
              <select value={modality} onChange={(e) => setModality(e.target.value)}>
                <option value="">Todas</option>
                <option value="PRESENCIAL">Presencial</option>
                <option value="EAD">EAD</option>
                <option value="HÍBRIDO">Híbrido</option>
                <option value="confirmar">A confirmar com a escola</option>
              </select>
            </label>
          </form>
          <p className="result-count" aria-live="polite">{visible.length} curso(s) encontrado(s).</p>
          <div className="grid">
            {visible.map((course) => (
              <article key={course.slug} className="card">
                <CourseArt course={course} />
                <h3>{course.title}</h3>
                <p className="card-category">{course.category}</p>
                <ul className="card-meta">
                  <li>{workloadLabel(course)}</li>
                  <li>{modalityLabel(course)}</li>
                  <li>{priceLabel(course)}</li>
                </ul>
                {course.description && <p className="card-description">{course.description}</p>}
                <div className="card-actions">
                  <button type="button" className="saiba-mais" onClick={() => openCourse(course)}>
                    Saiba Mais »
                  </button>
                  <button type="button" className="button primary" onClick={() => interest(course)}>
                    Tenho interesse
                  </button>
                </div>
              </article>
            ))}
          </div>
          {visible.length === 0 && (
            <p>Nenhum curso com esses filtros. Limpe a busca ou fale com a escola pelo formulário abaixo.</p>
          )}
        </section>

        <section id="como-funciona" className="section">
          <h2>Como Funciona</h2>
          <ol className="steps">
            <li><strong>1. Escolha o curso</strong><span>Use a busca, os filtros ou o quiz rápido.</span></li>
            <li><strong>2. Peça informações</strong><span>Formulário curto ou WhatsApp, sem compromisso.</span></li>
            <li><strong>3. Confirme os detalhes</strong><span>Turma, modalidade, valor e formas de pagamento direto com a escola.</span></li>
            <li><strong>4. Comece a estudar</strong><span>Matrícula confirmada, é só acompanhar as aulas.</span></li>
          </ol>
        </section>

        <section id="quiz" className="section">
          <h2>Quiz Rápido: Qual Curso Combina Com Você?</h2>
          <form className="quiz" onSubmit={submitQuiz}>
            <label>
              Seu objetivo
              <select value={quiz.objetivo} onChange={(e) => setQuiz({ ...quiz, objetivo: e.target.value })}>
                {OBJECTIVES.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
            <label>
              Área de interesse
              <select value={quiz.area} onChange={(e) => setQuiz({ ...quiz, area: e.target.value })}>
                <option value="">Tanto faz</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Formato preferido
              <select value={quiz.formato} onChange={(e) => setQuiz({ ...quiz, formato: e.target.value })}>
                <option value="">Tanto faz</option>
                <option value="PRESENCIAL">Presencial</option>
                <option value="EAD">EAD</option>
                <option value="HÍBRIDO">Híbrido</option>
              </select>
            </label>
            <button type="submit" className="button primary">Ver recomendações</button>
          </form>
          {quizMessage && <p role="status">{quizMessage}</p>}
          <div className="grid">
            {recommendations.map((course) => (
              <article key={course.slug} className="card">
                <CourseArt course={course} />
                <h3>{course.title}</h3>
                <p className="card-category">{course.category}</p>
                <p className="card-description">{course.reason}</p>
                <div className="card-actions">
                  <button type="button" className="saiba-mais" onClick={() => openCourse(course)}>
                    Saiba Mais »
                  </button>
                  <button type="button" className="button primary" onClick={() => interest(course)}>
                    Tenho interesse
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="unidades" className="section">
          <h2>Nossas Unidades</h2>
          <div className="units">
            <article className="unit">
              <h3>Unidade Pinheiro/MA</h3>
              <p>Fone/WhatsApp: <a href="tel:+559833811066">(98) 3381-1066</a></p>
              <div className="card-actions">
                <a className="button outline" href="tel:+559833811066">Ligar</a>
                <a
                  className="button primary"
                  href="https://wa.me/559833811066?text=Ol%C3%A1!%20Quero%20informa%C3%A7%C3%B5es%20sobre%20os%20cursos%20da%20NewCenter."
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </article>
            <article className="unit">
              <h3>Unidade São Bento/MA</h3>
              <p>Fone/WhatsApp: <a href="tel:+5598988536868">(98) 98853-6868</a></p>
              <div className="card-actions">
                <a className="button outline" href="tel:+5598988536868">Ligar</a>
                <a
                  className="button primary"
                  href="https://wa.me/5598988536868?text=Ol%C3%A1!%20Quero%20informa%C3%A7%C3%B5es%20sobre%20os%20cursos%20da%20NewCenter."
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </article>
          </div>
        </section>

        <section id="faq" className="section">
          <h2>Dúvidas Frequentes</h2>
          <details>
            <summary>O certificado é válido?</summary>
            <p>
              São cursos livres, amparados pela Lei nº 9.394/96 e pelo Decreto nº 5.154/04.
              Confirme com a escola a carga horária e as condições de emissão do certificado
              do curso que você escolher.
            </p>
          </details>
          <details>
            <summary>Os cursos são presenciais ou EAD?</summary>
            <p>
              Depende do curso e da turma. Quando a modalidade ainda não está publicada no
              card, ela aparece como “consultar” — confirme no formulário ou no WhatsApp.
            </p>
          </details>
          <details>
            <summary>Como faço a matrícula?</summary>
            <p>
              Envie o formulário de interesse ou chame no WhatsApp. A escola confirma turma,
              modalidade, valor e próximos passos antes de qualquer pagamento.
            </p>
          </details>
          <details>
            <summary>Quais são as formas de pagamento?</summary>
            <p>
              Valores e formas de pagamento são confirmados pela escola no contato, pois
              podem variar por curso e turma. Não pague nada sem essa confirmação.
            </p>
          </details>
        </section>

        <section id="fale-conosco" className="section">
          <span id="matricule-se" className="anchor-offset" aria-hidden="true" />
          <h2>Fale Conosco</h2>
          <p>
            Matricule-se ou peça informações: deixe seu contato e o curso desejado.
            Sem compromisso — é só para a escola te passar os detalhes.
            {CONTACT_EMAIL && (
              <> Se preferir, escreva para <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</>
            )}
          </p>
          <form className="lead-form" onSubmit={submitLead}>
            <label>
              <span>Seu nome <span className="required" aria-hidden="true">*</span></span>
              <input
                required
                minLength={2}
                value={lead.nome}
                onChange={(e) => setLead({ ...lead, nome: e.target.value })}
                autoComplete="name"
              />
            </label>
            <label>
              <span>WhatsApp (com DDD) ou e-mail <span className="required" aria-hidden="true">*</span></span>
              <input
                required
                value={lead.contato}
                onChange={(e) => setLead({ ...lead, contato: e.target.value })}
                placeholder="(98) 99999-0000 ou voce@email.com"
                autoComplete="email"
              />
            </label>
            <label>
              Curso de interesse
              <select value={lead.curso_slug} onChange={(e) => setLead({ ...lead, curso_slug: e.target.value })}>
                <option value="">Ainda não decidi</option>
                {courses.map((course) => (
                  <option key={course.slug} value={course.slug}>{course.title}</option>
                ))}
              </select>
            </label>
            <label>
              Mensagem (opcional)
              <textarea
                rows={3}
                maxLength={1000}
                value={lead.mensagem}
                onChange={(e) => setLead({ ...lead, mensagem: e.target.value })}
                placeholder="Ex.: quero saber turmas, modalidade e valor."
              />
            </label>
            <button type="submit" className="button primary submit" disabled={leadState.status === "sending"}>
              {leadState.status === "sending" ? "Enviando..." : "Enviar"}
            </button>
            {leadState.message && (
              <p role={leadState.status === "error" ? "alert" : "status"} className={`form-message ${leadState.status}`}>
                {leadState.message}
              </p>
            )}
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <p>© Copyright -{year} New Center Cursos / Todos os direitos reservados</p>
      </footer>

      <a
        className="whatsapp-float"
        href={whatsappLink}
        target="_blank"
        rel="noreferrer"
        aria-label="Falar com a NewCenter Cursos no WhatsApp (unidade São Bento/MA)"
      >
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
          <path
            fill="currentColor"
            d="M16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.5 1.7 6.5L3 29l6.7-1.7c1.9 1 4 1.6 6.3 1.6 7.2 0 13-5.8 13-13S23.2 3 16 3Zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-4 1 1.1-3.9-.3-.4C5.7 20 5.2 18.1 5.2 16 5.2 10 10 5.2 16 5.2S26.8 10 26.8 16 22 26.7 16 26.7Zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.3-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.9-.8 2.1-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z"
          />
        </svg>
      </a>

      <dialog ref={dialogRef} className="course-dialog" aria-labelledby="dialog-title">
        {selected && (
          <>
            <CourseArt course={selected} />
            <h2 id="dialog-title">{selected.title}</h2>
            <p className="card-category">{selected.category}</p>
            <ul className="card-meta">
              <li>{workloadLabel(selected)}</li>
              <li>{modalityLabel(selected)}</li>
              <li>{priceLabel(selected)}</li>
            </ul>
            <p>{selected.description}</p>
            <div className="card-actions">
              <button type="button" className="button primary" onClick={() => interest(selected)}>
                Tenho interesse
              </button>
              <button type="button" className="button outline" onClick={() => dialogRef.current?.close()}>
                Fechar
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
