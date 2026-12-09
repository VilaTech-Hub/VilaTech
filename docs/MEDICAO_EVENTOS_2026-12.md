# Medição: eventos novos e padronizados (dezembro de 2026)

Ramo `feat/evolucao-site-dez2026`. Todos os eventos abaixo vão para o GA4 (`send_to: G-0EJEFT2244`)
pelo helper `app/src/lib/leadAnalytics.ts`. Eles podem ser marcados como eventos-chave no GA4 e,
depois, importados como conversões no Google Ads (conta Ad Grants).

## O que NÃO mudou

Os eventos que já geram conversão no Google Ads continuam exatamente como estavam:

| Evento | Arquivo | Observação |
|---|---|---|
| `generate_lead` (form_id `coworking_quote`) + `conversion` `AW-18486231681/uRSyCNn5gKUdEIGF9u5E` | `lib/quoteAnalytics.ts` | Cotação do coworking, só após confirmação do servidor. |
| `education_registration_click` / `education_contact_click` + `conversion` `AW-18486231681/ykuqCJHOi6YdEIGF9u5E` | `lib/agendaAnalytics.ts` | Inscrição na agenda (Sympla). |
| `whatsapp_click` | `lib/whatsappAnalytics.ts` | Cliques de WhatsApp; ganhou novos valores de `button_location` (ver abaixo). |

## Regras comuns dos eventos novos

- Enviados com `window.gtag` (criado no `index.html` como fila do `dataLayer` antes de a biblioteca carregar). Se `window.gtag` não existir, o comando entra direto na fila do `dataLayer`.
- Parâmetro `page_path` em todos.
- **Ambiente de teste:** em prévias da Vercel, `localhost` ou com `?vth_test=1`, o nome do evento recebe o sufixo `_test` (ex.: `generate_lead_test`). Assim as prévias não contam como conversão. É o mesmo padrão já usado em `whatsapp_click_test`.
- Formulários: o evento só dispara **depois** de o `/leads` responder com sucesso. Em erro, a pessoa vê a mensagem de erro e o link de WhatsApp, e nada é medido.
- Nenhum dado pessoal (nome, e-mail, telefone) é enviado ao GA4.

## Eventos

| Evento | Onde dispara | Parâmetros |
|---|---|---|
| `generate_lead` | Envio com sucesso dos formulários: contato da home (`contact_form_main`), contato do /instituto (`contact_form_institute`), Plano Sequência (`plano_sequencia`), empresas no /doar (`patrocinio_empresa`), turmas in company no /cursos (`cursos_in_company`), "Receba novidades" do rodapé (`newsletter`) | `form_id`, `lead_source: website`, `page_path`, `projeto` (quando houver: `instituto`, `fiti`, `plano-sequencia`), `interesse` (quando houver: interesse marcado na home/instituto; `Participar`/`Apoiar como empresa`/`Doar` no Plano Sequência; trilha no in company) |
| `sign_up` | Rodapé de todas as páginas, "Receba novidades": cadastro gravado com sucesso no /leads (`form_id: newsletter`, e-mail obrigatório, nome opcional). Dispara junto com o `generate_lead` de `form_id: newsletter`. Em erro, mensagem na tela e nenhum evento | `method: newsletter`, `form_id: newsletter`, `page_path` |
| `patrocinio_lead` | /doar#empresas, envio com sucesso do formulário de empresas (dispara junto com o `generate_lead`) | `form_id: patrocinio_empresa`, `projeto`, `page_path` |
| `doacao_pix_copiado` | /doar, clique em "Copiar Chave Pix" | `projeto`, `page_path` |
| `begin_checkout` | /doar, quando o Stripe devolve o link de pagamento (logo antes do redirecionamento) | `value` (R$), `currency: BRL`, `projeto`, `recorrente` (true/false), `items` (`item_id: doacao-<projeto>`), `page_path` |
| `doacao_concluida` | /doacao-sucesso (retorno do Stripe), **uma vez por sessão**. Só dispara se houver um `session_id` válido do Stripe (`cs_live_...`/`cs_test_...`) **e** uma doação iniciada no /doar no mesmo navegador; visita direta à página não conta | `projeto` (da URL de retorno), `currency: BRL`, `value`, `recorrente`, `transaction_id` (id da sessão do Stripe), `page_path` |
| `fiti_cta` | /fiti: "Construir o FITI" (menu), "Seja marca parceira do FITI" (seção de marcas e fechamento), "Faça sua contribuição", "Fale com a gente" | `cta_id` (`construir_o_fiti_menu`, `apoiar_doacao`, `apoiar_empresa` (seção "Como apoiar o FITI"), `marca_parceira_propostas`, `marca_parceira_fechamento`, `contribuicao`, `fale_com_a_gente`), `destino`, `page_path` |
| `plano_sequencia_cta` | /plano-sequencia: "Quero fazer parte" (menu), "Quero patrocinar", "Quero doar", botões depois do envio do formulário | `cta_id` (`quero_fazer_parte_menu`, `quero_patrocinar`, `quero_doar`, `doar_pos_formulario`, `empresa_pos_formulario`), `destino`, `page_path` |

Observação sobre a newsletter: o /leads exige nome; quando a pessoa deixa o nome em branco, o cadastro é gravado com o nome "Assinante da newsletter" e `extra_fields.nome_informado: false`.

### Novos valores de `button_location` em `whatsapp_click`

`plano_sequencia_form_error`, `plano_sequencia_apoiar`, `fiti_apoiar`, `doar_empresas`, `doar_empresas_erro`, `courses_in_company`, `courses_in_company_error`.

## Sugestão para importar no Google Ads (decisão do responsável)

1. No GA4, marcar como evento-chave: `generate_lead`, `patrocinio_lead`, `begin_checkout`, `doacao_concluida`. O `sign_up` (newsletter) pode ficar como evento-chave secundário.
2. No Google Ads, importar do GA4. Sugestão de uso:
   - Ação principal: `doacao_concluida` e `generate_lead` (filtrar por `form_id` em relatório, se preciso).
   - Ação secundária (observação): `begin_checkout`, `doacao_pix_copiado`, `fiti_cta`, `plano_sequencia_cta`.
3. `doacao_pix_copiado` não prova que o Pix foi feito; usar só como sinal secundário.

## Metadado de projeto no Stripe

`api/stripe/create-checkout-session.ts` passou a receber `projeto` (validado: `instituto`, `fiti` ou `plano-sequencia`;
qualquer outro valor vira `instituto`) e grava `metadata.projeto` na sessão do Checkout e no pagamento/assinatura.
A URL de sucesso passou a ser `/doacao-sucesso?projeto=<projeto>&session_id={CHECKOUT_SESSION_ID}`.
Chaves e variáveis de ambiente não mudaram.
