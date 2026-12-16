// Real customer testimonials published by Universal Motors on
// https://www.universalmotorsltd.com/global/testimonial  (video IDs are YouTube IDs).
// Nothing here is invented. Written testimonials are the excerpts shown on the source page.
export type VideoTestimonial = { id: string; name: string; country: string };
export type WrittenTestimonial = { name: string; text: string };

export const SOURCE_URL = 'https://www.universalmotorsltd.com/global/testimonial';

const V = (id: string, name: string, country: string): VideoTestimonial => ({ id, name, country });
export const VIDEO_TESTIMONIALS: VideoTestimonial[] = [
  V('xKBIBKD8yJA', 'Arnold Rashid', 'Zimbabwe'),
  V('raFM4us2fN0', 'Nyasha', 'Zimbabwe'),
  V('8R_TUqtlfWk', 'Mrs. Truman', 'Zimbabwe'),
  V('yI4ISDQn5UI', 'Richard Jordon', 'Guyana'),
  V('X62DsYlClsM', 'Trymore Munorwa (E.C Logistics)', 'Zimbabwe'),
  V('QP5xK_KHKJc', 'Devon', 'Commonwealth of Dominica'),
  V('XZdeHyp5aRw', 'Desborne Robinson', 'St. Vincent & the Grenadines'),
  V('FIzXdPoVknA', 'Gama Green', 'Zimbabwe'),
  V('xJ7NVnTf-nI', 'Mark Wilson', 'Barbados'),
  V('n_eKxt1M3yM', 'Golden C Mwelwa', 'Tanzania'),
  V('KiJZ_bj9ELE', 'Rukudzo Zhou', 'Zimbabwe'),
  V('f89lrLhXZXE', 'Bishnauth Ramroop', 'Guyana'),
  V('vR1rnBDBnKM', 'George', 'South Africa'),
  V('9U7IRjevIhE', 'Matimbe Patrick', 'Zimbabwe'),
  V('1cnECo8f4Go', 'Ramroop', 'Guyana'),
  V('lKEbvyOND_I', 'Rekhi Auto', 'Guyana'),
  V('IlGzo5eASBU', 'Nigel Evans', 'St. Vincent & the Grenadines'),
  V('TXVKDrOh1A0', 'Rekhi Auto', 'Guyana'),
  V('aDQMCTsXpPw', 'Tatenda', 'Zimbabwe'),
  V('Wih1OFtg3xg', 'Rekhi', 'Guyana'),
  V('wX_TBbmQOTY', 'Nkosinomusa Mathe', 'Zimbabwe'),
  V('m1yjTk3YAo0', 'George', 'South Africa'),
  V('_WZAJI6XmfM', 'David', 'Tanzania'),
  V('uypVvZeMFc8', 'Lloyd Marauka', 'Zimbabwe'),
  V('M_kwmdm6Teo', 'Kayla Thompson', 'Bahamas'),
  V('jS6vmXt0S-8', 'George', 'South Africa'),
  V('nABAr3AKH0I', 'Pascal Kalola', 'Zambia'),
  V('UDzX3UfEsS0', 'Daniel', 'Guyana'),
  V('dDGecU7tn74', 'Melo Joy Herrera', 'Bahamas'),
  V('J4IqF0ET6mI', 'Rekhi', 'Guyana'),
  V('fXaQMqUpaMo', 'Trymore', 'Zimbabwe'),
  V('MdMVOTsTnAc', 'Basem', 'St. Vincent & the Grenadines'),
  V('PjY-Y0-zlqw', 'Mr. Brown', 'Guyana'),
  V('g1q_Kkw9m4Q', 'Nelson', 'Ghana'),
  V('6C6bTo7ydmI', 'Andrew', 'Guyana'),
  V('cepwaFv8T1s', 'Rekhi Ram', 'Guyana'),
  V('ZiXW61gByA8', 'Faith Mbewe', 'Zambia'),
  V('OcgmgIC9TlY', 'Decent', 'Zimbabwe'),
  V('XVTATUCWfzw', 'Kalpesh Challa', 'Kenya'),
  V('QSgBCBTAUa8', 'Ibrahim Khalil', 'Bahrain'),
  V('7r-GnlZihWs', 'Elder Leo', 'Zimbabwe'),
  V('7La_B6M_Vps', 'Decent', 'Zimbabwe'),
  V('nR4bEWBB6Mw', 'Kwembwe', 'Zambia')
];

// Excerpts as shown on the source page (some are cut off there; shown with an ellipsis).
export const WRITTEN_TESTIMONIALS: WrittenTestimonial[] = [
  { name: 'Hampton Charles', text: 'From compact cars to heavy-duty trucks and machinery, this website is a treasure trove of Japanese vehicles.' },
  { name: 'John Matayo', text: 'I have bought multiple vehicles from Universal Motors, and each time, I have been impressed by the condition…' },
  { name: 'Mr. Mosha', text: 'Finding the right Japanese car was a breeze with Universal Motors.' },
  { name: 'Mr. Reagan', text: 'The customer service here is exceptional.' },
  { name: 'Alfred Nyanda', text: 'Among the competitive market of car sellers, I still prefer Universal Motors…' },
  { name: 'Mr. Danny', text: 'I stumbled upon this website while searching for a specific Japanese model.' }
];

import type { Lang } from '@/lib/config';
type TL = { nav: string; viewAll: string; all: string; videos: string; written: string; play: string; source: string; shown: string };
export const TESTI_I18N: Record<Lang, TL> = {
  en: { nav: 'Testimonials', viewAll: 'View all testimonials', all: 'All countries', videos: 'Video testimonials', written: 'What customers write', play: 'Play video', source: 'Original testimonials on universalmotorsltd.com', shown: 'videos' },
  fr: { nav: 'Témoignages', viewAll: 'Voir tous les témoignages', all: 'Tous les pays', videos: 'Témoignages vidéo', written: 'Ce que disent nos clients', play: 'Lire la vidéo', source: 'Témoignages d’origine sur universalmotorsltd.com', shown: 'vidéos' },
  es: { nav: 'Testimonios', viewAll: 'Ver todos los testimonios', all: 'Todos los países', videos: 'Testimonios en vídeo', written: 'Lo que escriben los clientes', play: 'Reproducir vídeo', source: 'Testimonios originales en universalmotorsltd.com', shown: 'vídeos' },
  pt: { nav: 'Testemunhos', viewAll: 'Ver todos os testemunhos', all: 'Todos os países', videos: 'Testemunhos em vídeo', written: 'O que os clientes escrevem', play: 'Reproduzir vídeo', source: 'Testemunhos originais em universalmotorsltd.com', shown: 'vídeos' },
  sw: { nav: 'Maoni ya wateja', viewAll: 'Tazama maoni yote', all: 'Nchi zote', videos: 'Maoni ya video', written: 'Wateja wanachoandika', play: 'Cheza video', source: 'Maoni asili kwenye universalmotorsltd.com', shown: 'video' },
  de: { nav: 'Kundenstimmen', viewAll: 'Alle Kundenstimmen ansehen', all: 'Alle Länder', videos: 'Video-Kundenstimmen', written: 'Das schreiben Kunden', play: 'Video abspielen', source: 'Originale Kundenstimmen auf universalmotorsltd.com', shown: 'Videos' },
  nl: { nav: 'Klantervaringen', viewAll: 'Alle klantervaringen bekijken', all: 'Alle landen', videos: 'Video-ervaringen', written: 'Wat klanten schrijven', play: 'Video afspelen', source: 'Originele ervaringen op universalmotorsltd.com', shown: 'video’s' },
  pl: { nav: 'Opinie klientów', viewAll: 'Zobacz wszystkie opinie', all: 'Wszystkie kraje', videos: 'Opinie wideo', written: 'Co piszą klienci', play: 'Odtwórz wideo', source: 'Oryginalne opinie na universalmotorsltd.com', shown: 'filmów' }
};
