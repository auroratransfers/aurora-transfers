import contact from "./auroraContact.json";
export const {email, owner, address, oib} = contact;
export const phone = (import.meta.env.PUBLIC_AURORA_PHONE || contact.phone).replace(/[^+0-9]/g,"");
export const contactText = {
  en:["Send message","Message received. We’ll be in touch.","Message not sent. Please try again."],
  hr:["Pošalji poruku","Poruka je zaprimljena. Javit ćemo vam se.","Poruka nije poslana. Pokušajte ponovno."],
  de:["Nachricht senden","Nachricht erhalten. Wir melden uns bei Ihnen.","Nachricht nicht gesendet. Bitte erneut versuchen."],
  fr:["Envoyer le message","Message reçu. Nous vous recontacterons.","Échec de l’envoi. Veuillez réessayer."]
};
