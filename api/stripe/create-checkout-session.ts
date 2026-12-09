import { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

// Destinos aceitos para a doação. Qualquer outro valor vira "instituto" (onde for mais necessário).
const projetos: Record<string, string> = {
  instituto: 'Instituto (onde for mais necessário)',
  fiti: 'FITI',
  'plano-sequencia': 'Plano Sequência',
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { amount, isRecurring, donorName, donorEmail, projeto: projetoRecebido } = req.body;

    const valor = Number(amount);
    if (!Number.isFinite(valor) || valor < 5 || valor > 999999) {
      return res.status(400).json({ error: 'Valor de doação inválido.' });
    }
    const projeto = typeof projetoRecebido === 'string' && Object.prototype.hasOwnProperty.call(projetos, projetoRecebido) ? projetoRecebido : 'instituto';
    const metadata = { projeto, origem: 'site_doar' };

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    // Parâmetros da sessão do Stripe Checkout
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ['card'],
      success_url: `${frontendUrl}/doacao-sucesso?projeto=${projeto}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/doacao-cancelada`,
      customer_email: donorEmail,
      client_reference_id: donorName, // Armazena o nome do doador como referência
      metadata,
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: 'Doação - Instituto Vila Tech',
              description: `${isRecurring ? 'Doação Mensal Recorrente' : 'Doação Única'} · Destino: ${projetos[projeto]}`,
            },
            unit_amount: Math.round(valor * 100), // Stripe usa centavos
            ...(isRecurring && {
              recurring: {
                interval: 'month',
              },
            }),
          },
          quantity: 1,
        },
      ],
      mode: isRecurring ? 'subscription' : 'payment',
      ...(isRecurring
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata } }),
    };

    const session = await stripe.checkout.sessions.create(sessionParams);

    res.status(200).json({ url: session.url });
  } catch (error: any) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: error.message });
  }
}
