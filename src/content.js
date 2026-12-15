// The intro is sung: 30 words for the 30 notes of the theme, in phrases of
// 8 / 6 / 9 / 7 words that end on the melody's long notes. Keep the counts
// when editing either language.
const content = {
  en: {
    name: 'English',
    short: 'EN',
    greeting: "Hey, I'm Mateus",
    role: 'Fullstack Developer',
    location: 'Salvador, BR',
    inbox: 'My inbox is always open',
    oath: 'I solemnly swear that I am up to no good',
    managed: 'Mischief managed.',
    dm: 'quick dm;',
    intro: [
      ['I build web apps from database to interface.', 'Mostly React, TypeScript, NestJS and Prisma.'],
      ['I care about fast pages and the small details.'],
      ["I'm open to new roles. Let's talk."],
    ],
    worked: "Where I've worked",
    intern: 'Intern',
    partner: 'Development Partner',
    freelance: 'Freelance',
    fullstack: 'Fullstack Developer',
    present: 'Present',
    built: "What I've built",
    projects: {
      sensei: 'math & physics exercises',
      tk7: 'workout tracker',
      clips: 'AI clips from livestreams',
      mercado: 'point of sale & stock',
    },
    email: 'Send me an email',
    contact: 'Contact',
  },
  pt: {
    name: 'Português',
    short: 'PT',
    greeting: 'Oi, eu sou o Mateus',
    role: 'Desenvolvedor Fullstack',
    location: 'Salvador, BR',
    inbox: 'Minha caixa de entrada está sempre aberta',
    oath: 'Juro solenemente não fazer nada de bom',
    managed: 'Malfeito feito.',
    dm: 'me chama;',
    intro: [
      ['Construo apps web do banco até a interface.', 'Principalmente React, TypeScript, NestJS e Prisma.'],
      ['Ligo para páginas rápidas e para os pequenos detalhes.'],
      ['Estou aberto a novas vagas. Vamos conversar.'],
    ],
    worked: 'Onde trabalhei',
    intern: 'Estagiário',
    partner: 'Parceiro de Desenvolvimento',
    freelance: 'Freelancer',
    fullstack: 'Desenvolvedor Fullstack',
    present: 'Atual',
    built: 'O que construí',
    projects: {
      sensei: 'exercícios de matemática e física',
      tk7: 'diário de treino',
      clips: 'cortes de lives com IA',
      mercado: 'PDV e estoque',
    },
    email: 'Enviar um e-mail',
    contact: 'Contato',
  },
}

export default content
