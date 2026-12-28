import { MagazineIssue, TriestItem } from '../types/calender';

export interface StockmanWikiSection {
  heading: string;
  body: string[];
}

export const RENE_STOCKMAN_WIKI_BIO = {
  fullName: 'Rev. Bro. René P. E. Stockman, F.C.',
  religiousTitle: 'Former Superior General · Congregation of the Brothers of Charity',
  birthDate: 'May 13, 1954',
  birthPlace: 'Assenede, East Flanders, Belgium',
  congregation: 'Congregation of the Brothers of Charity (Fratres a Caritate)',
  education:
    'Psychiatric Nursing (Ghent) · Master in Medical-Social Sciences & Hospital Management · PhD, Catholic University of Louvain (KU Leuven)',
  motto: 'Deus Caritas Est (God is Love)',
  summary:
    'Brother Dr. René P. E. Stockman, F.C. (born May 13, 1954 in Assenede, Belgium) is a Belgian Catholic religious brother, nurse, healthcare administrator, author, and long-serving Superior General of the Congregation of the Brothers of Charity (2000–2024).',
  timeline: [
    { year: '1954', detail: 'Born on May 13 in Assenede, Belgium.' },
    { year: '1970s–1980s', detail: 'Entered the Brothers of Charity; trained in psychiatric nursing in Ghent.' },
    { year: 'KU Leuven', detail: 'Completed Master’s and Doctoral (PhD) studies at the Catholic University of Louvain on the role of religious in mental health care.' },
    { year: 'Ghent Leadership', detail: 'Served as Director and Managing Director of the Dr. Guislain Institute in Ghent, a historic center for psychiatric care.' },
    { year: '2000–2024', detail: 'Elected and served four consecutive mandates as Superior General of the Brothers of Charity in Rome.' },
    { year: 'Healthcare & Letters', detail: 'Advised international Catholic health care networks and authored books on charity, mental health ethics, and religious life.' },
  ],
  sections: [
    {
      heading: 'Early Life & Religious Formation',
      body: [
        'René P. E. Stockman was born on May 13, 1954, in Assenede in the Belgian province of East Flanders. Drawn to the Vincentian charism of compassionate service, he joined the Congregation of the Brothers of Charity, the religious institute founded in Ghent in 1807 by Venerable Peter Joseph Triest.',
        'Early in his vocation he pursued professional training as a psychiatric nurse in Ghent, grounding his religious commitment in direct clinical accompaniment of vulnerable patients.',
      ],
    },
    {
      heading: 'Academic Scholarship & Healthcare Direction',
      body: [
        'Continuing his higher studies at the Catholic University of Louvain (KU Leuven), Brother Stockman earned a Master’s degree in medical and social sciences and hospital management, followed by a Doctorate (PhD) examining the historical and spiritual vocation of religious in psychiatric care.',
        'In Belgium, he held senior institutional responsibilities in mental health administration, notably serving as Director and Managing Director of the renowned Dr. Guislain Psychiatric Institute in Ghent, championing dignity-centered treatment for persons living with mental illness.',
      ],
    },
    {
      heading: 'Superior General of the Brothers of Charity (2000–2024)',
      body: [
        'In 2000, the General Chapter elected Brother René Stockman as Superior General of the Congregation of the Brothers of Charity, headquartered at the Generalate on Via Giambattista Pagano in Rome. Re-elected in 2006, 2012, and 2018, he guided the worldwide congregation across nearly thirty countries until 2024.',
        'Alongside his congregational leadership, he served in international Catholic healthcare bodies—including leadership roles within the International Confederation of Catholic Health Care Institutions—and wrote extensively in Dutch, English, French, and Romanian on spiritual leadership, medical ethics, and seeing Christ in the poor.',
      ],
    },
  ] as StockmanWikiSection[],
  selectedWorks: [
    'Studies on the spirituality of charity and religious leadership in health care',
    'Reflections on mental health ethics and the dignity of the human person',
    'Writings on the Vincentian heritage of Venerable Peter Joseph Triest',
    'Pastoral circular letters to the Brothers of Charity and collaborators worldwide',
  ],
};

export interface StockmanBook {
  id: string;
  title: string;
  originalTitle?: string;
  category: 'charism' | 'spirituality' | 'leadership';
  year?: string;
  publisher?: string;
  isbn?: string;
  description: string;
  overviewParagraphs: string[];
  keyThemes: string[];
  reflectionPrompt: string;
  officialUrl: string;
  officialLabel: string;
}

export const RENE_STOCKMAN_BOOKS: StockmanBook[] = [
  {
    id: 'book_walk_triest',
    title: 'A Walk Through the Life of Peter Joseph Triest',
    originalTitle: 'Een wandeling doorheen het leven van Petrus Jozef Triest',
    category: 'charism',
    year: '2022',
    publisher: 'Halewijn',
    isbn: '978-9085286547',
    description:
      'A narrative biographical reflection drawing spiritual inspiration from the life, vocation, and charitable heritage of Canon Peter Joseph Triest, founder of the Brothers of Charity.',
    overviewParagraphs: [
      'Rather than presenting a dry historical chronology, Brother René Stockman invites readers to walk step by step beside Venerable Father Peter Joseph Triest through the key places and turning points of his life in Belgium.',
      'From his upbringing in Brussels and courageous hidden ministry during the French Revolution to the founding of religious congregations in Ghent, the book illuminates how faith became tangible compassion for the sick, elderly, orphans, and persons with mental illness.',
    ],
    keyThemes: [
      'Walking faithfully through historical upheaval and uncertainty',
      'St. Vincent de Paul as the spiritual model behind Triest’s apostolate',
      'Translating contemplation directly into humble works of mercy',
    ],
    reflectionPrompt:
      'Where in your daily walk today is God inviting you to stop, listen, and serve someone who feels overlooked?',
    officialUrl: 'https://causapjtriest.org',
    officialLabel: 'Causa P.J. Triest Official Site',
  },
  {
    id: 'book_15_days_triest',
    title: '15 Days of Prayer with Peter Joseph Triest',
    category: 'charism',
    year: '2020',
    publisher: 'Brothers of Charity Publications',
    description:
      'A devotional companion offering fifteen daily meditations drawn directly from the writings, conferences, and sermons of Father Peter Joseph Triest.',
    overviewParagraphs: [
      'Structured across fifteen prayerful days, this book gathers authentic spiritual passages from the sermons and letters of Canon Peter Joseph Triest, guiding readers into deeper intimacy with Christ.',
      'Each meditation connects Father Triest’s nineteenth-century insights with everyday Christian discipleship, charity in community, and steadfast trust in divine providence.',
    ],
    keyThemes: [
      'Daily lectio and guided meditation in the Vincentian tradition',
      'Humility, obedience, and interior peace in active ministry',
      'Encountering the hidden face of Christ in the poor and suffering',
    ],
    reflectionPrompt:
      'Which single phrase from Father Triest’s spirituality do you feel called to carry into your prayer today?',
    officialUrl: 'https://causapjtriest.org',
    officialLabel: 'Causa P.J. Triest Official Site',
  },
  {
    id: 'book_good_father_triest',
    title: 'Good Father Triest: A Biography on Canon Peter Joseph Triest',
    category: 'charism',
    publisher: 'Brothers of Charity Publications',
    description:
      'A dedicated biography chronicling the priestly ministry, courage during the French Revolution, and foundational works of mercy of Venerable Father Peter Joseph Triest.',
    overviewParagraphs: [
      'Known affectionately as the “St. Vincent de Paul of Belgium,” Father Peter Joseph Triest transformed social and psychiatric care across nineteenth-century Flanders through bold, faith-filled initiatives.',
      'This biography portrays the priest, founder, and spiritual father whose unwavering conviction in God’s love birthed schools, hospitals, and religious communities dedicated to the most vulnerable.',
    ],
    keyThemes: [
      'Priestly resilience and fidelity during persecution',
      'Pioneering humane care for psychiatric patients alongside Dr. Joseph Guislain',
      'The enduring legacy of Deus Caritas Est across generations',
    ],
    reflectionPrompt:
      'How does Father Triest’s gentle courage challenge you to respond more generously to those in need?',
    officialUrl: 'https://causapjtriest.org',
    officialLabel: 'Causa P.J. Triest Official Site',
  },
  {
    id: 'book_charity_in_action',
    title: 'Charity in Action: 200 Years of Brothers of Charity',
    category: 'charism',
    publisher: 'Brothers of Charity Publications',
    description:
      'A bicentennial portrait documenting two centuries of apostolic mission, education, and compassionate healthcare carried out by the Brothers of Charity worldwide.',
    overviewParagraphs: [
      'Spanning from the humble beginnings in Ghent in 1807 to a global congregation serving across nearly thirty nations, this volume chronicles the people, institutions, and missionary journeys that shaped two hundred years of service.',
      'It honors both religious brothers and lay collaborators who continually adapt the founding charism to address new forms of poverty, suffering, and social exclusion.',
    ],
    keyThemes: [
      'Historical continuity from Ghent (1807) to five continents',
      'Collaboration between religious brothers and lay partners',
      'Charity expressed simultaneously through heart and professional competence',
    ],
    reflectionPrompt:
      'What gift or talent has God placed in your hands to turn charity into concrete action this week?',
    officialUrl: 'https://brothersofcharity.org',
    officialLabel: 'Brothers of Charity Official Site',
  },
  {
    id: 'book_ethos_boc',
    title: 'Ethos of the Brothers of Charity',
    category: 'charism',
    year: '2002 / rev. 2006',
    publisher: 'Brothers of Charity Publications',
    description:
      'Outlines the foundational values, Vincentian spirituality, and core ethos guiding the apostolic mission of the Brothers of Charity and their collaborators worldwide.',
    overviewParagraphs: [
      'Written as a guiding reference for brothers, staff, and institutional leaders, this text articulates the spiritual identity behind every school, hospital, and social center linked with the congregation.',
      'It weaves Vincentian compassion together with Benedictine hospitality, showing how shared values shape organizational culture and daily encounters with vulnerable people.',
    ],
    keyThemes: [
      'A radical option for the poor as living icons of Christ',
      'Hospitality as an antidote to modern individualism',
      'Balancing institutional professionalism with authentic Gospel witness',
    ],
    reflectionPrompt:
      'How can hospitality and warmth shape the atmosphere of your home, community, or workplace?',
    officialUrl: 'https://brothersofcharity.org',
    officialLabel: 'Brothers of Charity Official Site',
  },
  {
    id: 'book_to_the_congo',
    title: 'To the Congo: 100 Years of the Brothers of Charity in the Congo',
    originalTitle: 'Naar den Congo: 100 jaar Broeders van Liefde in Congo',
    category: 'charism',
    year: '2011',
    publisher: 'Halewijn',
    description:
      'A historical account celebrating a century of missionary, educational, and humanitarian service by the Brothers of Charity in the Democratic Republic of the Congo.',
    overviewParagraphs: [
      'Drawing on archival records and living testimonies, this book traces the remarkable story of the first missionary brothers who departed for the Congo and the flourishing local vocations that grew from their witness.',
      'It highlights education, healthcare, and reconciliation carried forward through periods of immense social transformation.',
    ],
    keyThemes: [
      'A century of inculturated Catholic education and healthcare',
      'Growth of indigenous religious vocations and local leadership',
      'Perseverance in charity amid societal and political trials',
    ],
    reflectionPrompt:
      'How does hearing the witness of missionary solidarity broaden your prayer for the universal Church?',
    officialUrl: 'https://brothersofcharity.org',
    officialLabel: 'Brothers of Charity Official Site',
  },
  {
    id: 'book_365_prayer',
    title: '365 Days of Prayer as a Brother of Charity',
    originalTitle: '365 Bidden als Broeder van Liefde',
    category: 'charism',
    publisher: 'Brothers of Charity Publications',
    description:
      'A collection of daily prayer reflections rooted in the contemplative tradition and charitable spirituality of the congregation.',
    overviewParagraphs: [
      'Designed as a year-round companion, each brief entry offers a spiritual anchor for the morning or evening—linking Scripture, daily responsibilities, and the charism of Deus Caritas Est.',
      'Its concise daily rhythm encourages readers to cultivate continuity in prayer without losing touch with the practical demands of serving others.',
    ],
    keyThemes: [
      'Daily faithfulness to brief, heartfelt contemplative prayer',
      'Uniting ordinary tasks with love for God and neighbor',
      'Discovering hope and courage throughout every season of the year',
    ],
    reflectionPrompt:
      'What quiet moment in your daily routine can become a faithful sanctuary for prayer?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
  {
    id: 'book_inner_journey',
    title: 'An Inner Spiritual Journey',
    category: 'spirituality',
    year: '2022',
    publisher: 'Charity Publications',
    description:
      'Explores how an active life of mercy and charity must be nourished from within by a living, contemplative spiritual journey permeating all of human reality.',
    overviewParagraphs: [
      'Brother René Stockman cautions against treating spirituality as an isolated compartment separate from work, relationships, or suffering.',
      'Instead, he maps an inward journey rooted in listening to God’s Word, inner stillness, and humility—the hidden spring from which authentic outward charity naturally overflows.',
    ],
    keyThemes: [
      'Integration of contemplation and active apostolic charity',
      'Love of God and love of neighbor as a single inseparable movement',
      'Discerning God’s gentle presence within ordinary human weakness',
    ],
    reflectionPrompt:
      'Are your daily actions flowing from a place of inner peace and prayer, or from hurry and exhaustion?',
    officialUrl: 'https://brothersofcharity.org',
    officialLabel: 'Brothers of Charity Official Site',
  },
  {
    id: 'book_be_merciful',
    title: 'Be Merciful, As Your Father Is Merciful',
    category: 'spirituality',
    year: '2021',
    publisher: 'Brothers of Charity Publications',
    description:
      'A spiritual exploration centered on Christian mercy as the beating heart of the Gospel and daily religious commitment.',
    overviewParagraphs: [
      'Originally inspired by the Jubilee Year of Mercy, this work reflects deeply on the mystery of divine mercy and the fourteen corporal and spiritual works of mercy.',
      'Along the way, readers encounter vivid witnesses of mercy including Father Peter Joseph Triest, St. John Vianney, and St. Padre Pio.',
    ],
    keyThemes: [
      'Divine mercy as the defining attribute of the Father’s heart',
      'Living the 14 corporal and spiritual works of mercy practically',
      'Saints and founders as luminous icons of merciful love',
    ],
    reflectionPrompt:
      'Which single corporal or spiritual work of mercy can you practice concretely today?',
    officialUrl: 'https://brothersofcharity.org',
    officialLabel: 'Brothers of Charity Official Site',
  },
  {
    id: 'book_ubi_caritas',
    title: 'Ubi Cáritas: Facing the Crisis in Consecrated Life Today',
    category: 'spirituality',
    description:
      'A co-authored examination of contemporary challenges facing consecrated and religious life, calling communities back to authentic fidelity and charity.',
    overviewParagraphs: [
      'Facing declining vocations and cultural secularization with honesty and hope, this volume examines the spiritual roots of renewal in consecrated life.',
      'It points religious communities back to Christ-centered prayer, clear evangelical identity, and joyful fraternal communion.',
    ],
    keyThemes: [
      'Honest discernment of contemporary crises in religious life',
      'Renewal grounded in deep personal encounter with Christ',
      'Fraternal communion as a credible witness to the modern world',
    ],
    reflectionPrompt:
      'What sustains authentic joy and fidelity in a Christian vocation during times of cultural change?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
  {
    id: 'book_something_stirring',
    title: 'Something Is Stirring… Challenges for Our Times',
    originalTitle: 'Daar roert entwat… Uitdagingen voor deze tijd',
    category: 'spirituality',
    year: '2023',
    publisher: 'Gompel&Svacina / Fracarita',
    description:
      'A discerning look at modern societal shifts, cultural movements, and secular currents viewed through a grounded Christian philosophical lens.',
    overviewParagraphs: [
      'Written out of wide international pastoral experience, this book invites thoughtful reflection on rapid cultural, technological, and ethical changes shaping contemporary society.',
      'Rather than responding with fear or cynicism, it encourages believers to read the signs of the times with intellectual clarity, compassion, and steadfast Gospel hope.',
    ],
    keyThemes: [
      'Christian discernment amid secularization and rapid social change',
      'Defending human dignity in contemporary cultural debates',
      'Offering constructive, hope-filled witness without losing identity',
    ],
    reflectionPrompt:
      'How can you engage modern culture thoughtfully while keeping your heart firmly anchored in the Gospel?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
  {
    id: 'book_no_lonely_path',
    title: 'No Lonely Path: How to Stand Positively in the World as a Christian Today',
    originalTitle: 'Geen eenzame weg',
    category: 'spirituality',
    description:
      'Encouraging reflections on maintaining a joyful, hopeful, and constructive Christian witness in a pluralistic modern society.',
    overviewParagraphs: [
      'Even when believers feel like a minority, Christian faith is never walked alone. This book explores how fellowship, prayer, and quiet kindness sustain courageous living.',
      'It offers grounded encouragement for families, young adults, and pastoral workers navigating everyday questions of meaning and belonging.',
    ],
    keyThemes: [
      'Finding strength in ecclesial community rather than isolation',
      'Living faith positively through dialogue, mercy, and integrity',
      'Recognizing Christ’s enduring companionship on every road',
    ],
    reflectionPrompt:
      'Who walks beside you in faith, and to whom might you offer encouragement today?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
  {
    id: 'book_to_lead_is_to_serve',
    title: 'To Lead Is to Serve',
    originalTitle: 'Leiderschap in dienstbaarheid / Leiderschap met spirit',
    category: 'leadership',
    year: '2004 / 2013',
    publisher: 'Brothers of Charity Publications',
    description:
      'A reflection on servant leadership inspired by Christ washing the feet of His disciples, drawing on decades of congregational and healthcare governance.',
    overviewParagraphs: [
      'Drawing from twenty-four years of leadership as Superior General as well as hospital direction, Brother René Stockman frames true authority around the Gospel image of the washing of the feet.',
      'The book reflects on listening, humility, moral courage, and stewardship—illuminated by exemplary modern witnesses such as Mother Teresa, Nelson Mandela, and Martin Luther King Jr.',
    ],
    keyThemes: [
      'Servant leadership modeled on the Last Supper foot-washing',
      'Balancing firm responsibility with deep empathy and humility',
      'Cultivating shared mission and trust across diverse teams',
    ],
    reflectionPrompt:
      'In whatever role of responsibility you hold, how does genuine service reshape the way you lead?',
    officialUrl: 'https://brothersofcharity.org',
    officialLabel: 'Brothers of Charity Official Site',
  },
  {
    id: 'book_caring_with_a_heart',
    title: 'Caring with a Heart: Christian Guidelines for Good Care',
    originalTitle: 'Verzorgen met een hart: Christelijke grondlijnen bij goede zorg',
    category: 'leadership',
    year: '2023',
    isbn: '978-9493262225',
    description:
      'Blends practical caregiving excellence with Christian ethics and heartfelt human compassion in healthcare and institutional social work.',
    overviewParagraphs: [
      'In healthcare systems often dominated by efficiency metrics and technical procedures, this book reminds caregivers that clinical skill reaches its fullest meaning only when paired with warmth of heart.',
      'It offers clear Christian ethical foundations for nurses, doctors, pastoral carers, and administrators committed to honoring the dignity of every patient.',
    ],
    keyThemes: [
      'Uniting medical excellence with compassionate presence',
      'Unconditional respect for vulnerable, frail, and elderly patients',
      'Ethical discernment grounded in Christian personalism',
    ],
    reflectionPrompt:
      'How can a small gesture of patience and attentive presence transform technical care into healing?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
  {
    id: 'book_from_nar_to_patient',
    title: 'From Nar to Patient',
    originalTitle: 'Van nar tot patiënt',
    category: 'leadership',
    year: '2000',
    description:
      'A historical and contextual study of psychiatry and mental health care, honoring the dignity of persons living with mental illness.',
    overviewParagraphs: [
      'Combining his psychiatric nursing training with archival scholarship from Ghent’s historic Dr. Guislain Institute, Brother Stockman traces how society’s view of mental illness evolved over the centuries.',
      'The book highlights the breakthroughs that freed patients from stigma and chains toward respectful, therapeutic accompaniment.',
    ],
    keyThemes: [
      'Historical evolution of society’s treatment of mental illness',
      'The legacy of Joseph Guislain and Peter Joseph Triest in Ghent',
      'Overcoming stigma through dignity-centered mental health care',
    ],
    reflectionPrompt:
      'How can our communities become safer, more compassionate places for people living with mental suffering?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
  {
    id: 'book_sour_sweet_bitter',
    title: 'Sour, Sweet or Bitter',
    originalTitle: 'Zuur, Zoet of Bitter',
    category: 'leadership',
    year: '2004',
    description:
      'Reflections examining the ethical, human, and psychological dimensions encountered in daily compassionate caregiving.',
    overviewParagraphs: [
      'Caregiving brings moments of deep consolation alongside exhaustion, grief, and complex moral questions. Using the metaphor of contrasting flavors, this book explores the full emotional and ethical texture of caring work.',
      'It offers humane wisdom to help caregivers stay grounded, compassionate, and resilient over the long term.',
    ],
    keyThemes: [
      'Emotional honesty in facing suffering and burnout',
      'Ethical clarity in delicate healthcare dilemmas',
      'Finding meaning and resilience in faithful accompaniment',
    ],
    reflectionPrompt:
      'When caring for others feels heavy or bitter, what sources of grace and rest help renew your spirit?',
    officialUrl: 'https://broederstockman.be',
    officialLabel: 'Bro. René Stockman Website',
  },
];

export const DEFAULT_TRIEST_ITEMS: TriestItem[] = [
  {
    id: 'builtin_triest_bio_1',
    kind: 'biography',
    title: 'Life of Venerable Fr. Peter Joseph Triest (1760–1836)',
    subtitle: '“St. Vincent de Paul of Belgium” · Founder of the Brothers of Charity',
    periodOrSource: 'Brussels 1760 · Ghent 1836',
    content:
      'Born in Brussels on August 31, 1760, Peter Joseph Triest studied at the University of Louvain and was ordained a priest in 1786 at Mechelen. During the turbulent French Revolution, he ministered clandestinely to persecuted faithful and the sick.\n\nDeeply moved by the abandonment of the elderly, orphans, and persons suffering from mental illness, Fr. Triest founded the Sisters of Charity of Jesus and Mary in 1803 and the Congregation of the Brothers of Charity in Ghent on December 28, 1807. Inspired by St. Vincent de Paul, he taught his brothers to recognize the hidden face of Christ in every suffering neighbor.\n\nIn 1815, alongside physician Joseph Guislain, he courageously unshackled psychiatric patients at Gerard the Devil’s Castle in Ghent, pioneering humane, compassionate mental health care. He died peacefully in Ghent on June 24, 1836, and was declared Venerable by the Catholic Church.',
    published: true,
    source: 'builtin',
  },
  {
    id: 'builtin_triest_writing_1',
    kind: 'writing',
    title: '“God Is Love” — On Serving Christ in the Suffering',
    subtitle: 'Foundational Spiritual Counsel of Fr. Peter Joseph Triest',
    periodOrSource: 'Ghent Heritage Archives · c. 1807–1836',
    content:
      'In the school of St. Vincent de Paul, charity is never merely an outward duty; it is the living breath of the Gospel. When a brother approaches the bedside of the sick, welcomes a frightened child, or walks alongside a person troubled in mind, he does not merely perform a social service—he enters a sanctuary where Jesus Himself waits.\n\nLet your hands be gentle, your speech patient, and your heart anchored in prayer. What the world overlooks or casts aside becomes, through charity, the very cornerstone of God’s Kingdom.',
    published: true,
    source: 'builtin',
  },
  {
    id: 'builtin_triest_writing_2',
    kind: 'writing',
    title: 'On Humility, Interior Peace & Fraternal Community',
    subtitle: 'Reflections from the Early Rule of the Brothers of Charity',
    periodOrSource: 'Early Rule & Letters',
    content:
      'True apostolic fruitfulness flows from a peaceful, united community. Before we seek to console the afflicted outside our gates, let us practice patience, mutual forgiveness, and joyful simplicity among our own brothers.\n\nPrayer and work belong together: in contemplation we receive the love of God, and in humble service we give that love back to our neighbors without measure.',
    published: true,
    source: 'builtin',
  },
  {
    id: 'builtin_triest_prayer_1',
    kind: 'prayer',
    title: 'Prayer for the Beatification of Venerable Peter Joseph Triest',
    subtitle: 'Congregational Intercession · Brothers of Charity',
    periodOrSource: 'Rome Generalate Devotion',
    content:
      'Lord God, who inflamed the heart of Your servant, Father Peter Joseph Triest, with an ardent love for You and an inexhaustible compassion for the poor, the sick, the elderly, and those afflicted in mind, grant that we may follow his example of humble charity.\n\nIf it be Your holy will, glorify Your faithful priest before the Church, and through his intercession grant us the graces we humbly ask (mention your intention), through Christ our Lord. Amen.',
    published: true,
    source: 'builtin',
  },
  {
    id: 'builtin_triest_prayer_2',
    kind: 'prayer',
    title: 'Morning Offering in the Spirit of Fr. Triest',
    subtitle: 'Daily Consecration to Deus Caritas Est',
    periodOrSource: 'Daily Spiritual Companion',
    content:
      'Eternal Father, in the spirit of Father Peter Joseph Triest, I offer You my mind, my hands, and my compassion today. Give me eyes to recognize Christ in the lonely, patience to comfort the anxious, and gentleness to uplift every person I meet. Deus Caritas Est—God is Love. Amen.',
    published: true,
    source: 'builtin',
  },
];

export const BROTHERS_OF_CHARITY_PROFILE = {
  officialName: 'Congregation of the Brothers of Charity',
  latinName: 'Fratres a Caritate (F.C.)',
  motto: 'Deus Caritas Est · God is Love',
  founded: 'December 28, 1807 in Ghent, Belgium by Venerable Peter Joseph Triest',
  generalate: 'Via Giambattista Pagano, 35 · 00167 Rome, Italy',
  missionStatement:
    'Inspired by the Gospel and the spirituality of St. Vincent de Paul, the Brothers of Charity and their lay collaborators dedicate their lives to witnessing God’s unconditional love through care for persons living with mental illness, disabilities, poverty, and aging, alongside Catholic education across roughly 30 nations.',
  pillars: [
    {
      title: 'Mental Health & Psychiatric Dignity',
      detail: 'Continuing the 1815 Ghent reform with Dr. Joseph Guislain, advocating humane, holistic psychiatric care worldwide.',
    },
    {
      title: 'Education & Youth Formation',
      detail: 'Serving children and young people—including students with special educational needs—across Africa, Asia, Europe, and the Americas.',
    },
    {
      title: 'Care for the Elderly & Vulnerable',
      detail: 'Accompanying elderly residents, persons with disabilities, and marginalized communities with fraternal warmth.',
    },
    {
      title: 'Contemplation in Action',
      detail: 'Rooted in daily Eucharistic prayer, the Liturgy of the Hours, and Marian devotion under the protection of Our Lady of Charity.',
    },
  ],
};

export const DEFAULT_MAGAZINE_ISSUE: MagazineIssue = {
  id: 'builtin_mag_issue_1',
  issueNumber: 'Vol. I · Issue 1 · 2026',
  title: 'Deus Caritas Est — The Spiritual Calendar Review',
  subtitle: 'Contemplation, Liturgical Rhythm, and Active Charity from Rome to the World',
  themeQuote:
    'Divine Love flourishes in Charity; it implies going to the poor and meeting Jesus in them.',
  editorialNote:
    'Welcome to the inaugural edition of our spiritual magazine. Across these pages we gather daily liturgy, the Vincentian heritage of Venerable Fr. Peter Joseph Triest, reflections on mental health and human dignity, and pastoral essays authored for our global reading community.',
  leadTitle: 'Walking Together in Liturgical Time and Fraternal Charity',
  leadAuthor: 'Editorial Desk · Rome Heritage',
  leadContent:
    'Every dawn marked upon the Christian calendar is an invitation to step outside haste and enter quiet communion with God. In the monastic and apostolic rhythm handed down through the Church, the hours of the day, the seasons of the liturgical year, and the witness of the saints form a single tapestry.\n\nWhen Father Peter Joseph Triest founded the Brothers of Charity in Ghent in 1807, he understood that prayer and concrete mercy never compete with one another. The same Gospel proclaimed at the altar sends brothers, sisters, and families outward to welcome the stranger, unshackle the forgotten, and honor Christ present in every human person.\n\nThrough this Spiritual Calendar, our prayer is that each morning reading, Rosary decade, and spiritual reflection deepens your peace and strengthens your hands for everyday charity.',
  coverImageUrl: '/src/assets/images/rome_cloister_twilight_1796991448478.jpg',
  published: true,
  source: 'builtin',
};
