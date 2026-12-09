/** Dados estruturados (schema.org) em JSON-LD, lidos pelo Google. */
const JsonLd = ({ data }: { data: Record<string, unknown> }) => (
  <script
    type="application/ld+json"
    // O conteúdo vem só de dados do próprio site; "<" é escapado para não fechar a tag.
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
  />
);

export default JsonLd;
