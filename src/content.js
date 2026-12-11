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
    dm: 'quick dm;',
    intro: [
      ['I build web apps from database to interface.', 'Mostly React, TypeScript, NestJS and Prisma.'],
      ['I care about fast pages and the small details.'],
      ["I'm open to new roles. Let's talk."],
    ],
    worked: "Where I've worked",
    intern: 'Intern',
    featured: 'The one I keep building',
    more: "More I've built",
    projects: {
      sensei: {
        desc: 'A math and physics exercise generator for students.',
        stack: 'React · NestJS · Prisma',
        points: ['Randomized values, so no two exercises are the same', 'From middle school all the way to college entrance exams'],
      },
      tk7: { desc: 'A workout tracker PWA: build routines, log sets and loads, and time your rest.' },
      viewer: { desc: 'A web JSON viewer to read and format data fast.' },
      downloader: { desc: 'A desktop app that downloads videos, without the ads.' },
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
    dm: 'me chama;',
    intro: [
      ['Construo apps web do banco até a interface.', 'Principalmente React, TypeScript, NestJS e Prisma.'],
      ['Ligo para páginas rápidas e para os pequenos detalhes.'],
      ['Estou aberto a novas vagas. Vamos conversar.'],
    ],
    worked: 'Onde trabalhei',
    intern: 'Estagiário',
    featured: 'O que eu sigo construindo',
    more: 'Outras coisas que construí',
    projects: {
      sensei: {
        desc: 'Um gerador de exercícios de matemática e física para estudantes.',
        stack: 'React · NestJS · Prisma',
        points: ['Valores aleatórios, nenhum exercício se repete', 'Do ensino fundamental ao vestibular'],
      },
      tk7: { desc: 'Um PWA de treino: monte rotinas, registre séries e cargas e controle o descanso.' },
      viewer: { desc: 'Um visualizador de JSON na web para ler e formatar dados rápido.' },
      downloader: { desc: 'Um app desktop que baixa vídeos, sem anúncios.' },
    },
    email: 'Enviar um e-mail',
    contact: 'Contato',
  },
}

export default content
