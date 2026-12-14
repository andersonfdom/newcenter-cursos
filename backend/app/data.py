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


# Imagem destacada de cada curso no site atual (WordPress), casada pelo slug
# do post em 14/12/2026 via API pública de mídia. Aliases usados no casamento:
# robotica-robogenius -> robotica, logistica-4-0 -> logistica-4.0 e
# solda-mig-mag -> solda-mig/mag. As artes dos cursos não têm variantes de
# tamanho na biblioteca, então a URL é a original em wp-content/uploads.
# Ao migrar o domínio, copiar a pasta uploads junto ou atualizar estas URLs.
IMAGE_URLS = {
    "3d-studio-max-basico": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/68.jpg",
    "agente-de-portaria": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/81.jpg",
    "almoxarifado": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/92.jpg",
    "analises-clinicas": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/257.jpg",
    "artes": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/243.jpg",
    "atualizacao-em-radiologia": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/97.jpg",
    "autocad-2d-e-3d": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/75.jpg",
    "auxiliar-de-veterinario": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/207.jpg",
    "barbeiro-profissional": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/250.jpg",
    "biologia": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/87.jpg",
    "digitacao-interativa": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/217.jpg",
    "dropshipping": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/246.jpg",
    "educacao-fisica": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/242.jpg",
    "eletricista": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/209.jpg",
    "energia-solar": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/249.jpg",
    "espanhol": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/255.jpg",
    "fiscal-de-loja": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/218.jpg",
    "fisica": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/88.jpg",
    "frentista": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/101.jpg",
    "geografia": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/84.jpg",
    "historia": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/83.jpg",
    "hotelaria-e-turismo": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/229.jpg",
    "indesign": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/66.jpg",
    "jornalismo": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/262.jpg",
    "libras": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/91.jpg",
    "logistica-4-0": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/96.jpg",
    "manicure-e-pedicure": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/245.jpg",
    "maquiagem": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/95.jpg",
    "matematica": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/247.jpg",
    "matematica-financeira": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/234.jpg",
    "mediador-escolar": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/253.jpg",
    "nr-10": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/210.jpg",
    "nr-33": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/258.jpg",
    "nr-34": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/259.jpg",
    "nr-35": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/260.jpg",
    "operador-de-caixa": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/77.jpg",
    "operador-de-empilhadeira": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/205.jpg",
    "operador-de-podcast": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/227.jpg",
    "oratoria": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/261.jpg",
    "pa-carregadeira": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/223.jpg",
    "ponte-rolante": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/252.jpg",
    "portugues": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/89.jpg",
    "power-bi": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/212.jpg",
    "quimica": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/90.jpg",
    "retroescavadeira": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/224.jpg",
    "robotica-robogenius": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/264.jpg",
    "sociologia": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/244.jpg",
    "socorrista-aph": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/86.jpg",
    "solda-mig-mag": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/221.jpg",
    "solda-tig": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/235.jpg",
    "supervisao-pedagogica": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/98.jpg",
    "tecnicas-de-redacao": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/78.jpg",
    "whatsapp-business": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/265.jpg",
    "windows-11": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/222.jpg",
    "windows-11-kids": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/256.jpg",
    "word-kids": "https://www.newcentercursos.com/wp-content/uploads/metodo/imagemcursos/263.jpg",
}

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
        "image_url": IMAGE_URLS.get(slug),
        "objectives": objectives,
        "keywords": keywords,
    }


COURSES = [_course(row) for row in _RAW]
CATEGORIES = sorted({c["category"] for c in COURSES})
