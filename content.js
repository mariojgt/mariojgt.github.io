/**
 * Everything the site says, in the order you walk past it.
 *
 * To change or add something: run `npm start`, edit this file, save, refresh.
 * The game, the plain page, the menus and the search details all update.
 *
 * ADD A JOB OR PROJECT. Copy this into `places`, wherever it belongs:
 *
 *   {
 *     id: 'newjob',                 // short, lowercase, only used once
 *     nav: 'New Job',               // name in the menu
 *     title: 'New Job Ltd',
 *     when: '2027 to now',
 *     role: 'Head of something',
 *     text: 'What you did there, in a sentence or two.',
 *     skills: ['Go', 'Kubernetes'], // become tags to pick up
 *     links: [['newjob.com', 'https://newjob.com/']],
 *     look: { colors: 'day', building: 'office', year: '2027' },
 *   },
 *
 *   A scene is drawn for you from `look`. All of it is optional:
 *     colors     brazil, ocean, rain, day, after, savanna, sunset, dusk, evening, night, realm, dawn
 *     building   office, shop, house, tower
 *     paint      building colour, such as '#2f7f78'
 *     sign       words on the building (normally the title)
 *     year       giant numbers to climb on
 *     action     what the button says, such as 'Open the doors'
 *
 * ADD A SIDE PROJECT. Add a line to `stalls` in the arcade, and a cabinet appears.
 * ADD A GAME. Add a line to `stalls` in games, and a screen appears.
 *
 * `play` is an extra sentence that only shows in the game, not on the plain page.
 */

export const site = {
  url: 'https://mariojgt.github.io/',
  name: 'Mario Tarosso',
  title: 'Mario Tarosso | Lead Engineer, AI and Application Security',
  shareTitle: 'Mario Tarosso: walk through my career',
  // Search results cut this off at about 155 letters.
  description: 'Lead engineer in AI and application security, based in Bournemouth, UK. Walk through my career as a small pixel world, or read the plain version.',
  shareImageAlt: 'A pixel art sunrise over red earth. The name Mario Tarosso stands in the landscape as giant letters, with a small figure in a yellow top beside it.',
  source: 'https://github.com/mariojgt/mariojgt.github.io',
  x: '@mariojgt2',
  // Microsoft Clarity project. Leave empty to switch tracking off.
  clarity: 'zul6olxssz',
  // Paste the codes from Google Search Console and Bing Webmaster Tools here.
  verify: { google: '', bing: '' },
  person: {
    givenName: 'Mario',
    familyName: 'Tarosso',
    alternateName: 'mariojgt',
    jobTitle: 'Lead Software Engineer',
    worksFor: { '@type': 'Organization', name: 'Patchstack', url: 'https://patchstack.com/' },
    description: 'Lead engineer working on AI and application security, based in Bournemouth, UK.',
    email: 'mailto:mariojgt2@gmail.com',
    address: { '@type': 'PostalAddress', addressLocality: 'Bournemouth', addressCountry: 'GB' },
    sameAs: ['https://github.com/mariojgt', 'https://www.linkedin.com/in/mariojgt/', 'https://x.com/mariojgt2', 'https://www.youtube.com/@TheDevRealm'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidade Norte do Paraná (UNOPAR)' },
    knowsAbout: ['AI engineering', 'Large language models', 'Model Context Protocol', 'LLM evaluation', 'Application security', 'Software architecture', 'TypeScript', 'Node.js', 'Laravel', 'AWS', 'Game development'],
  },
};

export const places = [
  {
    id: 'start',
    nav: 'Start',
    title: 'Mario Tarosso',
    role: 'Lead engineer working on AI and application security',
    text: 'This is my career as a place you can walk through, from a support desk in Brazil to AI security in Bournemouth. One cable runs under all of it.',
    links: [['GitHub', 'https://github.com/mariojgt'], ['LinkedIn', 'https://www.linkedin.com/in/mariojgt/']],
  },
  {
    id: 'inss',
    nav: 'INSS',
    title: 'INSS',
    when: '2013 to 2016',
    role: 'Junior web developer, Brazil',
    text: 'My first development job. I looked after technical support and built internal systems for the office: a file manager that ran in the browser, and a chat between desks. I studied Computer Science at UNOPAR.',
    skills: ['Tech support', 'Web apps', 'Comp sci'],
  },
  {
    id: 'atlantic',
    nav: 'Flight',
    title: 'The move',
    when: '2017',
    role: 'Brazil to the UK',
    text: 'A new country and a fresh start.',
    play: 'The plane flies itself, so look down: the cable is still there on the sea bed.',
  },
  {
    id: 'wagamama',
    nav: 'Wagamama',
    title: 'Wagamama',
    when: '2017 to 2019',
    role: 'Assistant manager',
    text: 'Before I wrote software in the UK I helped run a restaurant. I trained staff, managed the inventory and kept supplier orders under control.',
    skills: ['Training', 'Inventory', 'Suppliers'],
  },
  {
    id: 'dsm',
    nav: 'DSM Design',
    title: 'DSM Design',
    when: '2019 to 2022',
    role: 'Web developer',
    text: 'Back to code. I designed and built websites for companies and individual clients, and started publishing open source Laravel packages.',
    play: 'The crates on the right are real ones.',
    skills: ['PHP', 'Laravel', 'Tailwind'],
    links: [['My packages on GitHub', 'https://github.com/mariojgt?tab=repositories']],
  },
  {
    id: 'justmovein',
    nav: 'Just Move In',
    title: 'Just Move In',
    when: '2022 to 2023',
    role: 'Software engineer',
    text: 'Just Move In gets people set up in a new home, from broadband to council tax. I built and maintained features on the internal system its teams work in.',
    skills: ['Vue', 'JavaScript', 'MySQL'],
  },
  {
    id: 'frontier',
    nav: 'Planet Zoo',
    title: 'Frontier',
    when: 'Sep 2023 to May 2024',
    role: 'Server game developer on Planet Zoo, Cambridge',
    text: 'I built and ran the AWS services behind a live game, with MySQL, DynamoDB and Redis. Better configuration and automation took 15% off the server bill.',
    play: 'Open the gates and watch the racks underground.',
    skills: ['AWS', 'DynamoDB', 'Redis', 'Python'],
  },
  {
    id: 'freelance',
    nav: 'Freelance',
    title: 'Freelance',
    when: 'May 2024 to Nov 2025',
    role: 'Software engineer, Bournemouth',
    text: 'CRM and automation for a call centre, built with Laravel and Vue. Connecting its new phone platform took more than 10 hours of manual work out of every week.',
    skills: ['Nuxt', 'Docker', 'CI/CD'],
  },
  {
    id: 'patchstack',
    nav: 'Patchstack',
    title: 'Patchstack',
    when: 'Nov 2024 to Aug 2025',
    role: 'Senior software engineer',
    text: 'Patchstack protects more than 12,000 websites from known vulnerabilities. I worked on the platform underneath: Node.js and TypeScript services on AWS, Kafka pipelines, and the automated tests that let us release with confidence.',
    skills: ['Node.js', 'TypeScript', 'Kafka', 'Testing'],
    links: [['Patchstack', 'https://patchstack.com/']],
  },
  {
    id: 'lead',
    nav: 'Lead',
    title: 'Leading at Patchstack',
    when: 'Aug 2025 to now',
    role: 'Lead software engineer',
    text: 'I own the technical roadmap for my area: LLM features with evals and guardrails, MCP servers that let agents run security work, and Pulse, a product I took from early design to live. Modernising our services cut delivery from six months to two.',
    skills: ['MCP', 'LangGraph', 'Evals', 'Grafana', 'Mentoring'],
  },
  {
    id: 'terminal',
    nav: 'Terminal',
    title: 'Feather Terminal',
    when: 'Workshop',
    role: 'A desktop home for parallel AI agents',
    text: 'Run several coding agents at once, each in its own Git worktree, with previews and code review in the same window.',
    play: 'The bridge is out, so send three.',
    skills: ['Tauri', 'Git worktrees'],
    links: [['featherterminal.com', 'https://www.featherterminal.com/']],
    schema: 'SoftwareApplication',
  },
  {
    id: 'engine',
    nav: 'Engine',
    title: 'Feather Engine',
    when: 'Workshop',
    role: 'An open source 3D game engine in the browser',
    text: 'Visual scripting, physics and play-in-editor, with exports to web, desktop and mobile. I ship my own games with it.',
    play: 'This yard is a tiny cousin: place blocks, climb up and get the feather.',
    skills: ['Three.js', 'React'],
    links: [['feather-engine.com', 'https://feather-engine.com/'], ['Source', 'https://github.com/mariojgt/featherEngine']],
    schema: 'SoftwareSourceCode',
  },
  {
    id: 'games',
    nav: 'Games',
    title: 'Games on Steam',
    when: 'Workshop',
    role: 'Built solo, with my own engine',
    text: 'Four games made with Feather Engine: three you can play today and one on the way.',
    play: 'Walk up to a screen to see each one.',
    skills: ['Game design', 'Shipping'],
    stalls: [
      { id: 'stickhero', color: '#f4f1e8', title: 'Stick Hero: The Beginning', note: 'Coming soon on Steam', text: 'A caped stick figure protects a white paper city. Fly, swing, run along walls and punch them into rubble.', link: ['See it on Steam', 'https://store.steampowered.com/app/4989680/Stick_Hero_The_Beginning/'] },
      { id: 'chaosfc', color: '#5cc7e8', title: 'Chaos Football Club', note: 'Early access on Steam', text: 'Colourful seven a side arcade football, built around bouncing the ball off the walls.', link: ['See it on Steam', 'https://store.steampowered.com/app/4945250/Chaos_Football_Club/'] },
      { id: 'loopvalley', color: '#86c96a', title: 'Loop Valley', note: 'Early access on Steam', text: 'A quiet alpine sandbox. Draw walls, paths and ponds, and the valley answers with bridges, mills and lit windows.', link: ['See it on Steam', 'https://store.steampowered.com/app/4707890/Loop_Valley/'] },
      { id: 'rpgrush', color: '#e0992f', title: 'RPG Rush', note: 'Free to play on Steam', text: 'A dark fantasy card game. Build a deck, roll enchanted dice for mana and fight fast one on one matches.', link: ['See it on Steam', 'https://store.steampowered.com/app/4579650/Rpg_Rush/'] },
    ],
  },
  {
    id: 'realm',
    nav: 'Dev Realm',
    title: 'The Dev Realm',
    when: 'Workshop',
    role: 'The studio behind the engine and the games',
    text: 'It began as video courses that taught people to make games in Unreal Engine. Now it is where I build the engine, games and tools, and I still share tutorials on YouTube.',
    skills: ['Unreal Engine', 'Teaching'],
    links: [['thedevrealm.com', 'https://thedevrealm.com/'], ['YouTube', 'https://www.youtube.com/@TheDevRealm']],
  },
  {
    id: 'arcade',
    nav: 'Arcade',
    title: 'The arcade',
    when: 'Workshop',
    role: 'Smaller things I have built',
    text: 'Side projects and open source tools.',
    play: 'Walk up to a cabinet to see what it is.',
    stalls: [
      { id: 'devtitan', color: '#ff6f59', title: 'DevTitan', text: 'A ready-made game backend for Unreal Engine and Feather Engine: leaderboards, cloud saves and player accounts, with no server code.', link: ['Open DevTitan', 'https://devtitan.thedevrealm.com/'] },
      { id: 'neo', color: '#ffcf3f', title: 'The Dev Realm Neo', text: 'An open source neo-brutalist design system: a CSS kit with React, Vue and Svelte components.', link: ['See the components', 'https://mariojgt.github.io/thedevrealm-neo/index.html'] },
      { id: 'devcv', color: '#5cc7e8', title: 'TheDevCV', text: 'A self-hosted CV builder for developers, with job description matching and an MCP server.', link: ['See the code', 'https://github.com/mariojgt/TheDevCV'] },
      { id: 'invoicio', color: '#86c98f', title: 'Invoicio', text: 'Invoice management with no backend. Everything stays in your browser.', link: ['See the code', 'https://github.com/mariojgt/invoicio'] },
      { id: 'qa-recipe', color: '#b48ae0', title: 'QA Recipe', text: 'An MCP server that turns JSON recipes into browser tests an AI agent can run.', link: ['See the code', 'https://github.com/mariojgt/qa-recipe'] },
      { id: 'godmode', color: '#ff8fa3', title: 'Laravel God Mode', text: 'A complete Docker toolkit for Laravel, with a management panel.', link: ['See the code', 'https://github.com/mariojgt/laravel-godmode'] },
      { id: 'witchcraft', color: '#7ff0c4', title: 'Witchcraft', text: 'Visual scripting for Laravel. Wire triggers to model events without writing the glue.', link: ['See the code', 'https://github.com/mariojgt/witchcraft'] },
    ],
  },
  {
    id: 'pier',
    nav: 'Say hello',
    title: 'Say hello',
    when: 'Today',
    role: 'Bournemouth pier, first light',
    text: 'That is the path so far. I am open to lead roles in AI and security engineering, remote or hybrid in the UK, Spain or the EU. If you are building something, tell me about it.',
    links: [['Email me', 'mailto:mariojgt2@gmail.com'], ['LinkedIn', 'https://www.linkedin.com/in/mariojgt/'], ['GitHub', 'https://github.com/mariojgt']],
  },
];
