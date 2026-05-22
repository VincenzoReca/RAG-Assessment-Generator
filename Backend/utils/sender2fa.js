import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOTPEmail(sendto, otp) {
  try {
    await resend.emails.send({
      from: 'Acme <onboarding@resend.dev>', 
      to: sendto,
      subject: 'Verifica il tuo account',
      html: `<strong>Il tuo codice di verifica è:\t ${otp}</strong>`,
    });
  } catch (error) {
    console.error("Errore invio mail con Resend:", error);
    throw new Error("Invio email fallito");
  }
}