"""Catálogo real observado em newcentercursos.com/nossos-cursos/ em 14/12/2026.

Regras de honestidade dos dados:
- ``modality``, ``workload_hours`` e ``price_brl`` são ``None`` quando o dado
  não foi observado no site atual. A interface exibe "consultar" nesses casos.
- A carga horária só é preenchida onde foi observada na página atual.
- Nenhum preço foi observado no site atual, portanto todos são ``None``.
- As descrições não inventam conteúdo programático: orientam a consultar.
"""

# (slug, título, categoria, carga_horas_observada_ou_None, objetivos, palavras-chave)
_RAW = [
    # Tecnologia
    ("whatsapp-business", "WhatsApp Business", "Tecnologia", None, ["negocio-proprio", "promocao"], "whatsapp vendas atendimento negocios"),
    ("robotica-robogenius", "Robótica (RoboGenius)", "Tecnologia", None, ["criancas", "primeiro-emprego"], "robotica programacao tecnologia"),
    ("windows-11", "Windows 11", "Tecnologia", 20, ["primeiro-emprego", "promocao"], "informatica windows computador"),
    ("digitacao-interativa", "Digitação Interativa", "Tecnologia", 15, ["primeiro-emprego"], "informatica digitacao teclado"),
    ("power-bi", "Power BI", "Tecnologia", None, ["promocao", "mudanca-area"], "dados dashboards bi analise"),
    ("autocad-2d-e-3d", "AutoCAD 2D e 3D", "Tecnologia", None, ["promocao", "mudanca-area"], "desenho tecnico cad projetos"),
    ("3d-studio-max-basico", "3D Studio Max Básico", "Tecnologia", None, ["mudanca-area", "negocio-proprio"], "3d modelagem design"),
    ("indesign", "InDesign", "Tecnologia", None, ["mudanca-area", "negocio-proprio"], "design editorial diagramacao"),
    # Administrativo e Negócios
    ("matematica-financeira", "Matemática Financeira", "Administrativo e Negócios", 20, ["promocao", "primeiro-emprego"], "financeiro administrativo juros"),
    ("dropshipping", "Dropshipping", "Administrativo e Negócios", None, ["negocio-proprio"], "ecommerce vendas online loja"),
    ("fiscal-de-loja", "Fiscal de Loja", "Administrativo e Negócios", None, ["primeiro-emprego"], "varejo loja prevencao perdas"),
    ("almoxarifado", "Almoxarifado", "Administrativo e Negócios", None, ["primeiro-emprego", "promocao"], "estoque logistica armazenagem"),
    ("operador-de-caixa", "Operador de Caixa", "Administrativo e Negócios", None, ["primeiro-emprego"], "caixa varejo atendimento"),
    ("logistica-4-0", "Logística 4.0", "Administrativo e Negócios", None, ["promocao", "mudanca-area"], "logistica tecnologia cadeia suprimentos"),
    ("hotelaria-e-turismo", "Hotelaria e Turismo", "Administrativo e Negócios", None, ["primeiro-emprego", "mudanca-area"], "hotel turismo atendimento"),
    ("agente-de-portaria", "Agente de Portaria", "Administrativo e Negócios", None, ["primeiro-emprego"], "portaria seguranca patrimonial"),
    ("frentista", "Frentista", "Administrativo e Negócios", None, ["primeiro-emprego"], "posto combustivel atendimento"),
    # Indústria e Segurança
    ("nr-35", "NR-35", "Indústria e Segurança", None, ["promocao", "primeiro-emprego"], "trabalho altura seguranca norma"),
    ("nr-34", "NR-34", "Indústria e Segurança", None, ["promocao"], "naval seguranca norma"),
    ("nr-33", "NR-33", "Indústria e Segurança", None, ["promocao"], "espaco confinado seguranca norma"),
    ("nr-10", "NR-10", "Indústria e Segurança", None, ["promocao", "primeiro-emprego"], "eletricidade seguranca norma"),
    ("ponte-rolante", "Ponte Rolante", "Indústria e Segurança", None, ["primeiro-emprego", "promocao"], "operador maquina industria"),
    ("energia-solar", "Energia Solar", "Indústria e Segurança", None, ["mudanca-area", "negocio-proprio"], "solar fotovoltaica instalacao"),
    ("solda-tig", "Solda TIG", "Indústria e Segurança", None, ["primeiro-emprego", "promocao"], "soldagem industria metal"),
    ("solda-mig-mag", "Solda MIG/MAG", "Indústria e Segurança", 32, ["primeiro-emprego", "promocao"], "soldagem industria metal"),
    ("retroescavadeira", "Retroescavadeira", "Indústria e Segurança", 25, ["primeiro-emprego"], "operador maquina pesada"),
    ("pa-carregadeira", "Pá Carregadeira", "Indústria e Segurança", 25, ["primeiro-emprego"], "operador maquina pesada"),
    ("eletricista", "Eletricista", "Indústria e Segurança", None, ["primeiro-emprego", "negocio-proprio"], "eletrica instalacao manutencao"),
    ("operador-de-empilhadeira", "Operador de Empilhadeira", "Indústria e Segurança", None, ["primeiro-emprego"], "empilhadeira logistica operador"),
    # Saúde
    ("analises-clinicas", "Análises Clínicas", "Saúde", None, ["primeiro-emprego", "mudanca-area"], "laboratorio exames saude"),
    ("auxiliar-de-veterinario", "Auxiliar de Veterinário", "Saúde", None, ["primeiro-emprego", "mudanca-area"], "veterinaria animais pet"),
    ("atualizacao-em-radiologia", "Atualização em Radiologia", "Saúde", None, ["promocao"], "radiologia imagem saude"),
    ("socorrista-aph", "Socorrista APH", "Saúde", None, ["primeiro-emprego", "promocao"], "primeiros socorros emergencia aph"),
    # Beleza
    ("barbeiro-profissional", "Barbeiro Profissional", "Beleza", None, ["negocio-proprio", "primeiro-emprego"], "barbearia cabelo corte"),
    ("manicure-e-pedicure", "Manicure e Pedicure", "Beleza", None, ["negocio-proprio", "primeiro-emprego"], "unhas beleza estetica"),
    ("maquiagem", "Maquiagem", "Beleza", None, ["negocio-proprio", "primeiro-emprego"], "maquiagem beleza estetica"),
    # Preparatório
    ("sociologia", "Sociologia", "Preparatório", 20, ["concurso-vestibular"], "preparatorio sociologia prova"),
    ("artes", "Artes", "Preparatório", 30, ["concurso-vestibular"], "preparatorio artes prova"),
    ("educacao-fisica", "Educação Física", "Preparatório", 25, ["concurso-vestibular"], "preparatorio educacao fisica prova"),
    ("matematica", "Matemática", "Preparatório", None, ["concurso-vestibular"], "preparatorio matematica prova reforco"),
    ("quimica", "Química", "Preparatório", None, ["concurso-vestibular"], "preparatorio quimica prova"),
    ("portugues", "Português", "Preparatório", None, ["concurso-vestibular"], "preparatorio portugues gramatica prova"),
    ("fisica", "Física", "Preparatório", None, ["concurso-vestibular"], "preparatorio fisica prova"),
    ("biologia", "Biologia", "Preparatório", None, ["concurso-vestibular"], "preparatorio biologia prova"),
    ("geografia", "Geografia", "Preparatório", None, ["concurso-vestibular"], "preparatorio geografia prova"),
    ("historia", "História", "Preparatório", None, ["concurso-vestibular"], "preparatorio historia prova"),
    ("tecnicas-de-redacao", "Técnicas de Redação", "Preparatório", None, ["concurso-vestibular", "promocao"], "redacao texto escrita prova"),
    # Kids
    ("word-kids", "Word Kids", "Kids", None, ["criancas"], "criancas informatica word"),
    ("windows-11-kids", "Windows 11 Kids", "Kids", None, ["criancas"], "criancas informatica windows"),
    # Idiomas e Comunicação
    ("espanhol", "Espanhol", "Idiomas e Comunicação", None, ["promocao", "mudanca-area"], "idioma espanhol lingua"),
    ("oratoria", "Oratória", "Idiomas e Comunicação", None, ["promocao", "negocio-proprio"], "falar publico apresentacao comunicacao"),
    ("jornalismo", "Jornalismo", "Idiomas e Comunicação", None, ["mudanca-area"], "jornalismo midia comunicacao"),
    ("operador-de-podcast", "Operador de Podcast", "Idiomas e Comunicação", None, ["negocio-proprio", "mudanca-area"], "podcast audio midia"),
    ("libras", "Libras", "Idiomas e Comunicação", None, ["promocao", "mudanca-area"], "libras inclusao lingua sinais"),
    # Educação
    ("mediador-escolar", "Mediador Escolar", "Educação", None, ["primeiro-emprego", "mudanca-area"], "escola educacao inclusao"),
    ("supervisao-pedagogica", "Supervisão Pedagógica", "Educação", None, ["promocao"], "pedagogia escola gestao"),
]


def _course(row):
    slug, title, category, workload, objectives, keywords = row
    return {
        "slug": slug,
        "title": title,
        "category": category,
        # Não observado de forma consistente no site atual -> consultar.
        "modality": None,
        "workload_hours": workload,
        # Nenhum preço publicado no site atual -> consultar.
        "price_brl": None,
        "description": (
            f"Curso livre de {title}, da área de {category}. "
            "Conteúdo programático, modalidade, turmas, certificado e valores: "
            "consulte a NewCenter pelo formulário de interesse ou pelo WhatsApp."
        ),
        "objectives": objectives,
        "keywords": keywords,
    }


COURSES = [_course(row) for row in _RAW]
CATEGORIES = sorted({c["category"] for c in COURSES})
