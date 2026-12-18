/**
 * Perguntas frequentes da página /coworking.
 *
 * Fonte única: o acordeão da página e o FAQPage (schema.org) do HTML estático
 * leem daqui, para que a resposta mostrada ao visitante e a enviada ao Google
 * sejam sempre a mesma.
 *
 * Em JavaScript de propósito: o postbuild-seo roda com `node` puro, sem
 * type stripping, e não conseguiria importar um .ts. O arquivo .d.ts ao lado
 * dá o tipo ao TypeScript.
 *
 * Regra de conteúdo: só fatos já publicados no site. O único preço aqui é o das
 * estações, R$ 20,00/hora, que já está no ar e foi aprovado. Sala de reunião,
 * auditório e endereço fiscal não têm preço publicado: a resposta leva à cotação.
 */
/** @type {{ q: string, a: string }[]} */
export const COWORKING_FAQ = [
  {
    q: 'Quanto custa o coworking em Itu?',
    a: 'As estações de trabalho começam em R$ 20,00 por hora. Você escolhe por hora, período, diária (day pass), pacote de horas, mês, semestre ou ano. Salas de reunião, auditório e endereço fiscal têm valores próprios: peça uma cotação pelo WhatsApp e respondemos com o preço do que você precisa.',
  },
  {
    q: 'Onde fica o Vila Tech Hub?',
    a: 'Na Rua Francisco José Ferreira Sampaio, 90, no Itu Novo Centro, em Itu (SP). Fica a cerca de 11 minutos de Salto e 25 minutos de Sorocaba. Você estaciona, entra e começa a trabalhar.',
  },
  {
    q: 'Posso trabalhar um dia só, sem contrato?',
    a: 'Pode. O day pass dá acesso por um dia inteiro, sem fidelidade e sem burocracia. É a forma mais simples de conhecer o espaço antes de escolher um plano mensal, semestral ou anual.',
  },
  {
    q: 'O que está incluso na estação de trabalho?',
    a: 'Wi-Fi de alta velocidade, energia em todas as mesas, café especial à vontade, copa com micro-ondas, lounge e acesso às áreas comuns. Na mesa fixa, você ainda tem a posição só sua e um gaveteiro com chave.',
  },
  {
    q: 'Tenho uma equipe pequena. Cabe aqui?',
    a: 'Cabe. Temos salas privativas para equipes de até 8 pessoas e mesas fixas lado a lado para quem prefere ficar no ambiente aberto. A cotação é feita conforme o número de pessoas e o período.',
  },
  {
    q: 'Dá para receber um cliente numa sala de reunião?',
    a: 'Sim. As salas de reunião são climatizadas, com TV para apresentação e internet dedicada, para até 8 pessoas. Podem ser reservadas por hora ou por período, mesmo que você não tenha plano mensal.',
  },
  {
    q: 'Posso usar o endereço para registrar meu CNPJ?',
    a: 'Sim. O endereço fiscal e comercial serve para registro de CNPJ de prestadores de serviço, uso do endereço na divulgação da empresa e recebimento de correspondências, com aviso quando algo chega.',
  },
  {
    q: 'E para um evento maior, com público?',
    a: 'O auditório recebe até 70 pessoas, com projetor profissional, sistema de som e área para coffee break. É usado para palestras, workshops, treinamentos e eventos corporativos.',
  },
];
