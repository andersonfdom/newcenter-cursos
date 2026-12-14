import { useEffect, useMemo, useRef, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";
const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "";

// Fallback rotulado: subconjunto real do catálogo, usado só se a API estiver
// offline, para a página nunca quebrar. Os dados completos vêm do backend.
const FALLBACK_COURSES = [
  { slug: "power-bi", title: "Power BI", category: "Tecnologia", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Power BI. Detalhes: consulte a escola." },
  { slug: "nr-10", title: "NR-10", category: "Indústria e Segurança", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de NR-10. Detalhes: consulte a escola." },
  { slug: "solda-mig-mag", title: "Solda MIG/MAG", category: "Indústria e Segurança", modality: null, workload_hours: 32, price_brl: null, description: "Curso livre de Solda MIG/MAG. Detalhes: consulte a escola." },
  { slug: "barbeiro-profissional", title: "Barbeiro Profissional", category: "Beleza", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Barbeiro Profissional. Detalhes: consulte a escola." },
  { slug: "windows-11", title: "Windows 11", category: "Tecnologia", modality: null, workload_hours: 20, price_brl: null, description: "Curso livre de Windows 11. Detalhes: consulte a escola." },
  { slug: "espanhol", title: "Espanhol", category: "Idiomas e Comunicação", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Espanhol. Detalhes: consulte a escola." },
  { slug: "analises-clinicas", title: "Análises Clínicas", category: "Saúde", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Análises Clínicas. Detalhes: consulte a escola." },
  { slug: "matematica", title: "Matemática", category: "Preparatório", modality: null, workload_hours: null, price_brl: null, description: "Curso livre de Matemática. Detalhes: consulte a escola." },
];

const OBJECTIVES = [
  { value: "primeiro-emprego", label: "Conquistar o primeiro emprego" },
  { value: "promocao", label: "Crescer no trabalho atual" },
  { value: "negocio-proprio", label: "Abrir meu próprio negócio" },
  { value: "mudanca-area", label: "Mudar de área" },
  { value: "concurso-vestibular", label: "Preparar para prova/concurso" },
  { value: "criancas", label: "Curso para criança" },
];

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
    document.getElementById("interesse")?.scrollIntoView({ behavior: "smooth" });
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

  const whatsappLink = WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá! Quero informações sobre os cursos da NewCenter.")}`
    : null;

  return (
    <>
      <a className="skip-link" href="#cursos">Pular para os cursos</a>
      <header className="site-header">
        <a className="brand" href="#inicio">NewCenter <span>Cursos</span></a>
        <nav aria-label="Navegação principal">
          <a href="#cursos">Cursos</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#quiz">Quiz rápido</a>
          <a href="#faq">Dúvidas</a>
          <a className="nav-cta" href="#interesse">Tenho interesse</a>
        </nav>
      </header>

      <main id="inicio">
        <section className="hero">
          <div>
            <p className="eyebrow">Cursos livres, sem enrolação</p>
            <h1>Encontre o curso certo para o seu próximo passo.</h1>
            <p className="hero-text">
              Tecnologia, indústria e segurança, saúde, beleza, preparatório e mais.
              Busque, filtre por área, compare a carga horária e peça informações
              em menos de um minuto — sem compromisso.
            </p>
            <div className="hero-actions">
              <a className="button primary" href="#cursos">Ver cursos</a>
              <a className="button ghost" href="#quiz">Não sei por onde começar</a>
              {whatsappLink && (
                <a className="button whatsapp" href={whatsappLink} target="_blank" rel="noreferrer">
                  Falar no WhatsApp
                </a>
              )}
            </div>
          </div>
          <div className="hero-card" aria-label="Resumo do catálogo">
            <strong>{apiOnline ? courses.length : `${courses.length}+`}</strong>
            <span>cursos no catálogo</span>
            <strong>{categories.length}</strong>
            <span>áreas para escolher</span>
            <p>Valores, turmas e modalidade são confirmados pela escola no contato — nada de preço escondido atrás de cadastro.</p>
          </div>
        </section>

        {!apiOnline && (
          <p className="notice" role="status">
            Estamos com uma instabilidade no catálogo completo. Mostrando uma seleção de cursos —
            o formulário pode ficar indisponível por alguns instantes.
          </p>
        )}

        <section id="cursos" className="section">
          <h2>Cursos</h2>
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
          <p aria-live="polite">{visible.length} curso(s) encontrado(s).</p>
          <div className="grid">
            {visible.map((course) => (
              <article key={course.slug} className="card">
                <p className="card-category">{course.category}</p>
                <h3>{course.title}</h3>
                <ul className="card-meta">
                  <li>{workloadLabel(course)}</li>
                  <li>{modalityLabel(course)}</li>
                  <li>{priceLabel(course)}</li>
                </ul>
                <div className="card-actions">
                  <button type="button" className="button ghost" onClick={() => openCourse(course)}>
                    Detalhes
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

        <section id="como-funciona" className="section alt">
          <h2>Como funciona</h2>
          <ol className="steps">
            <li><strong>1. Escolha o curso</strong><span>Use a busca, os filtros ou o quiz rápido.</span></li>
            <li><strong>2. Peça informações</strong><span>Formulário curto ou WhatsApp, sem compromisso.</span></li>
            <li><strong>3. Confirme os detalhes</strong><span>Turma, modalidade, valor e formas de pagamento direto com a escola.</span></li>
            <li><strong>4. Comece a estudar</strong><span>Matrícula confirmada, é só acompanhar as aulas.</span></li>
          </ol>
        </section>

        <section className="section">
          <h2>Por que estudar aqui</h2>
          <div className="grid">
            <article className="card">
              <h3>Catálogo fácil de comparar</h3>
              <p>Área, carga horária e modalidade em cada card — você decide em segundos, sem caçar informação em página de blog.</p>
            </article>
            <article className="card">
              <h3>Transparência antes da matrícula</h3>
              <p>Quando um dado ainda não está publicado, ele aparece como “consultar”. Nada de promessa de emprego ou salário.</p>
            </article>
            <article className="card">
              <h3>Ajuda para escolher</h3>
              <p>O quiz rápido recomenda cursos pelo seu objetivo, e o formulário chega direto à escola com o curso já selecionado.</p>
            </article>
          </div>
        </section>

        <section id="quiz" className="section alt">
          <h2>Quiz rápido: qual curso combina com você?</h2>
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
                <p className="card-category">{course.category}</p>
                <h3>{course.title}</h3>
                <p>{course.reason}</p>
                <button type="button" className="button primary" onClick={() => interest(course)}>
                  Tenho interesse
                </button>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="section">
          <h2>Dúvidas frequentes</h2>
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

        <section id="interesse" className="section alt">
          <h2>Tenho interesse</h2>
          <p>Deixe seu contato e o curso desejado. Sem compromisso — é só para a escola te passar os detalhes.</p>
          <form className="lead-form" onSubmit={submitLead}>
            <label>
              Seu nome
              <input
                required
                minLength={2}
                value={lead.nome}
                onChange={(e) => setLead({ ...lead, nome: e.target.value })}
                autoComplete="name"
              />
            </label>
            <label>
              WhatsApp (com DDD) ou e-mail
              <input
                required
                value={lead.contato}
                onChange={(e) => setLead({ ...lead, contato: e.target.value })}
                placeholder="(43) 99999-0000 ou voce@email.com"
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
            <button type="submit" className="button primary" disabled={leadState.status === "sending"}>
              {leadState.status === "sending" ? "Enviando..." : "Pedir informações"}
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
        <p><strong>NewCenter Cursos</strong> — cursos livres para o seu próximo passo.</p>
        {whatsappLink && (
          <p><a href={whatsappLink} target="_blank" rel="noreferrer">Falar no WhatsApp</a></p>
        )}
        {CONTACT_EMAIL && (
          <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        )}
        {!whatsappLink && !CONTACT_EMAIL && (
          <p>Contato: use o formulário de interesse acima.</p>
        )}
      </footer>

      <dialog ref={dialogRef} className="course-dialog" aria-labelledby="dialog-title">
        {selected && (
          <>
            <p className="card-category">{selected.category}</p>
            <h2 id="dialog-title">{selected.title}</h2>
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
              <button type="button" className="button ghost" onClick={() => dialogRef.current?.close()}>
                Fechar
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
