import { NovenaDefinition } from '../types/calender';

function buildNineDays(
  themes: Array<{ title: string; ref: string; verse: string; meditation: string; prayer: string }>,
) {
  return themes.map((t, index) => ({
    day: index + 1,
    title: t.title,
    scriptureRef: t.ref,
    scriptureText: t.verse,
    meditation: t.meditation,
    prayer: t.prayer,
  }));
}

export const BUILTIN_NOVENAS: NovenaDefinition[] = [
  {
    id: 'sacred-heart-jesus',
    title: 'Novena to the Most Sacred Heart of Jesus',
    patron: 'Sacred Heart of Jesus',
    category: 'Christological',
    introduction:
      'Prayed for nine consecutive days in deep trust in the infinite mercy, tenderness, and pierced Heart of Christ, fountain of charity for the Brothers of Charity and the whole Church.',
    openingPrayer:
      'O my Jesus, You have said: “Truly I say to you, ask and you will receive, seek and you will find, knock and it will be opened to you.” Behold I knock, I seek, and I ask for the grace of my heartfelt intention.',
    closingPrayer:
      'Sacred Heart of Jesus, I place all my trust in You. Make my heart meek, humble, and steadfast in charity. Amen.',
    daysCount: 9,
    days: buildNineDays([
      {
        title: 'Day 1 — Source of Infinite Love',
        ref: 'John 15:9',
        verse: 'As the Father hath loved me, I also have loved you. Abide in my love.',
        meditation: 'Contemplate the Heart of Jesus burning with patient, personal love for your soul.',
        prayer: 'Sacred Heart of Jesus, anchor my restless mind in Your abiding love today.',
      },
      {
        title: 'Day 2 — Meek and Humble of Heart',
        ref: 'Matthew 11:29',
        verse: 'Take up my yoke upon you, and learn of me, because I am meek, and humble of heart: and you shall find rest to your souls.',
        meditation: 'Bring every anxiety and burden before the meekness of Christ.',
        prayer: 'Jesus, gentle and humble of Heart, make my heart like unto Thine.',
      },
      {
        title: 'Day 3 — Pierced for Our Healing',
        ref: 'John 19:34',
        verse: 'But one of the soldiers with a spear opened his side, and immediately there came out blood and water.',
        meditation: 'From the wounded side of Christ flow the sacraments of healing and mercy.',
        prayer: 'Wash my spirit clean in the water and blood of Your redeeming love.',
      },
      {
        title: 'Day 4 — Compassion for the Suffering',
        ref: 'Matthew 9:36',
        verse: 'And seeing the multitudes, he had compassion on them: because they were distressed, and lying like sheep that have no shepherd.',
        meditation: 'Ask for the eyes of Christ to recognize and comfort those who feel forgotten.',
        prayer: 'Give me a compassionate heart quick to serve the lonely and the poor.',
      },
      {
        title: 'Day 5 — Peace in the Storm',
        ref: 'John 14:27',
        verse: 'Peace I leave with you, my peace I give unto you: not as the world giveth, do I give unto you.',
        meditation: 'Surrender every fear into the steady stillness of Christ’s Sacred Heart.',
        prayer: 'Prince of Peace, speak calm into every storm within my family and community.',
      },
      {
        title: 'Day 6 — Fidelity in Trial',
        ref: 'Romans 8:38-39',
        verse: 'For I am sure that neither death, nor life... shall be able to separate us from the love of God, which is in Christ Jesus our Lord.',
        meditation: 'Even in silent valleys, nothing can sever us from Christ’s faithful Heart.',
        prayer: 'Strengthen my perseverance when answers take time to unfold.',
      },
      {
        title: 'Day 7 — Eucharistic Self-Gift',
        ref: 'John 6:51',
        verse: 'I am the living bread which came down from heaven.',
        meditation: 'In the Eucharist, the Sacred Heart continues to nourish pilgrims on earth.',
        prayer: 'Increase my reverence and gratitude for the gift of the Holy Eucharist.',
      },
      {
        title: 'Day 8 — Forgiveness Without Measure',
        ref: 'Luke 23:34',
        verse: 'Father, forgive them, for they know not what they do.',
        meditation: 'Release lingering bitterness by uniting yourself to Christ’s forgiving Heart.',
        prayer: 'Teach me to pardon sincerely, just as You continually forgive me.',
      },
      {
        title: 'Day 9 — Consecration to Charity',
        ref: '1 John 4:16',
        verse: 'God is charity: and he that abideth in charity, abideth in God, and God in him.',
        meditation: 'Seal this novena by consecrating your daily work and relationships to Deus Caritas Est.',
        prayer: 'Sacred Heart of Jesus, reign over my home, my labor, and my eternity. Amen.',
      },
    ]),
  },
  {
    id: 'divine-mercy',
    title: 'Novena to the Divine Mercy',
    patron: 'Jesus, King of Mercy',
    category: 'Mercy',
    introduction:
      'Given by Our Lord to St. Faustina Kowalska, bringing a different group of souls each day into the ocean of God’s unfathomable mercy.',
    openingPrayer:
      'Most Merciful Jesus, whose very nature it is to have compassion on us and to forgive us, look not upon our sins, but upon the trust which we place in Your infinite goodness.',
    closingPrayer:
      'Eternal Father, turn Your merciful gaze upon all mankind, and through the sorrowful Passion of Jesus Christ, have mercy on us and on the whole world. Amen.',
    daysCount: 9,
    days: buildNineDays([
      {
        title: 'Day 1 — All Mankind, Especially Sinners',
        ref: 'Luke 15:7',
        verse: 'There shall be joy in heaven upon one sinner that doth penance.',
        meditation: 'Immerse all humanity in the ocean of Divine Mercy.',
        prayer: 'Jesus, I trust in You; draw every wandering soul back to the Father’s house.',
      },
      {
        title: 'Day 2 — Priests and Religious',
        ref: 'Jeremias 3:15',
        verse: 'And I will give you pastors according to my own heart.',
        meditation: 'Pray for priests, consecrated brothers and sisters, and all shepherds of the Church.',
        prayer: 'Sustain those who serve Your altar and care for Your flock in Rome and across the earth.',
      },
      {
        title: 'Day 3 — All Devout and Faithful Souls',
        ref: 'Psalms 30:24',
        verse: 'Love the Lord, all you his saints: for the Lord will require truth.',
        meditation: 'Give thanks for faithful witnesses who persevere in quiet prayer.',
        prayer: 'Keep faithful hearts radiant with joyful charity and humility.',
      },
      {
        title: 'Day 4 — Those Who Do Not Yet Believe',
        ref: 'John 10:16',
        verse: 'And other sheep I have, that are not of this fold: them also I must bring.',
        meditation: 'Lift up all who are searching for meaning, truth, and light.',
        prayer: 'Reveal the beauty of Your face to hearts that have not yet encountered Your Gospel.',
      },
      {
        title: 'Day 5 — Christian Unity',
        ref: 'John 17:21',
        verse: 'That they all may be one, as thou, Father, in me, and I in thee.',
        meditation: 'Pray for healing of divisions among Christians everywhere.',
        prayer: 'Pour the spirit of reconciliation and brotherhood across every divided community.',
      },
      {
        title: 'Day 6 — Meek and Humble Souls & Little Children',
        ref: 'Matthew 18:3',
        verse: 'Unless you be converted, and become as little children, you shall not enter into the kingdom of heaven.',
        meditation: 'Celebrate simplicity, innocence, and childlike trust in Providence.',
        prayer: 'Protect children everywhere and preserve childlike wonder in our hearts.',
      },
      {
        title: 'Day 7 — Those Who Venerate and Glorify Mercy',
        ref: 'Psalms 144:9',
        verse: 'The Lord is sweet to all: and his tender mercies are over all his works.',
        meditation: 'Become a living channel of God’s mercy in deeds, words, and prayer.',
        prayer: 'Let my life proclaim Your tenderness to all whom I meet today.',
      },
      {
        title: 'Day 8 — The Souls in Purgatory',
        ref: '2 Machabees 12:46',
        verse: 'It is therefore a holy and wholesome thought to pray for the dead, that they may be loosed from sins.',
        meditation: 'Remember loved ones who await the fullness of heaven’s light.',
        prayer: 'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them.',
      },
      {
        title: 'Day 9 — Lukewarm Souls',
        ref: 'Apocalypse 3:20',
        verse: 'Behold, I stand at the gate, and knock. If any man shall hear my voice, and open to me the door, I will come in to him.',
        meditation: 'Reignite cold and weary hearts with the fire of First Love.',
        prayer: 'Kindle anew the flame of faith, hope, and charity in every weary heart. Amen.',
      },
    ]),
  },
  {
    id: 'st-joseph',
    title: 'Novena to St. Joseph, Guardian of the Church',
    patron: 'St. Joseph',
    category: 'Saints',
    introduction:
      'Entrusting families, daily work, discernment, and charitable institutions to the silent, faithful protection of St. Joseph.',
    openingPrayer:
      'O Glorious St. Joseph, faithful foster-father of Jesus and chaste spouse of Mary, look with fatherly tenderness upon our needs and present our petition before the throne of grace.',
    closingPrayer:
      'St. Joseph, Guardian of the Redeemer and Patron of the Universal Church, pray for us. Amen.',
    daysCount: 9,
    days: buildNineDays([
      { title: 'Day 1 — Man of Quiet Faith', ref: 'Matthew 1:19', verse: 'Whereupon Joseph her husband, being a just man...', meditation: 'Learn from Joseph’s reverence when mysteries surpass human understanding.', prayer: 'St. Joseph, teach me to trust God even when the path is unclear.' },
      { title: 'Day 2 — Prompt Obedience', ref: 'Matthew 1:24', verse: 'And Joseph rising up from sleep, did as the angel of the Lord had commanded him.', meditation: 'Joseph acts without delay when God calls.', prayer: 'Grant me courage to respond generously to God’s inspirations.' },
      { title: 'Day 3 — Protector of the Holy Family', ref: 'Matthew 2:14', verse: 'Who arose, and took the child and his mother by night, and retired into Egypt.', meditation: 'Pray for families facing displacement, hardship, or uncertainty.', prayer: 'Watch over every household and shelter the vulnerable.' },
      { title: 'Day 4 — Dignity of Daily Work', ref: 'Colossians 3:23', verse: 'Whatsoever you do, do it from the heart, as to the Lord, and not to men.', meditation: 'In Nazareth, ordinary carpentry became sacred worship.', prayer: 'Sanctify our labor and bless all who seek honest livelihood.' },
      { title: 'Day 5 — Strength in Silence', ref: 'Isaias 30:15', verse: 'In silence and in hope shall your strength be.', meditation: 'Not a single spoken word of Joseph is recorded, yet his life speaks volumes.', prayer: 'Calm my impatience and teach me contemplative stillness.' },
      { title: 'Day 6 — Tender Husband & Father', ref: 'Psalms 102:13', verse: 'As a father hath compassion on his children, so hath the Lord compassion on them that fear him.', meditation: 'Honor the gentleness and strength of Christian fatherhood.', prayer: 'Pour patience, wisdom, and affection into every family bond.' },
      { title: 'Day 7 — Hope of the Sick', ref: 'Psalms 22:4', verse: 'For though I should walk in the midst of the shadow of death, I will fear no evils, for thou art with me.', meditation: 'Invoke St. Joseph for the sick, elderly, and those who care for them.', prayer: 'Comfort the suffering with peace and capable, loving care.' },
      { title: 'Day 8 — Patron of a Happy Death', ref: 'Luke 2:29', verse: 'Now thou dost dismiss thy servant, O Lord, according to thy word in peace.', meditation: 'Joseph passed peacefully into eternity in the arms of Jesus and Mary.', prayer: 'Keep us always ready to meet the Lord in grace and serenity.' },
      { title: 'Day 9 — Patron of the Universal Church', ref: 'Genesis 41:55', verse: 'Go to Joseph, and do all that he shall say to you.', meditation: 'Place the mission of the Church and the Brothers of Charity under his mantle.', prayer: 'St. Joseph, guide and guard us all the days of our life. Amen.' },
    ]),
  },
  {
    id: 'perpetual-help',
    title: 'Novena to Our Lady of Perpetual Help',
    patron: 'Blessed Virgin Mary',
    category: 'Marian',
    introduction:
      'Inspired by the beloved Roman icon in the Church of St. Alphonsus on Via Merulana, turning to Mary’s unfailing maternal intercession.',
    openingPrayer:
      'O Mother of Perpetual Help, behold at your feet a child seeking refuge, clarity, and strength. Look upon the Child Jesus clinging to your hand, and intercede for my intention.',
    closingPrayer:
      'Holy Mary, Mother of Perpetual Help, be our constant consolation, guide, and refuge now and at the hour of our death. Amen.',
    daysCount: 9,
    days: buildNineDays([
      { title: 'Day 1 — Mother of Consolation', ref: 'John 19:26-27', verse: 'He saith to his mother: Woman, behold thy son. After that, he saith to the disciple: Behold thy mother.', meditation: 'At Calvary, Jesus gave Mary to each of us as our own Mother.', prayer: 'Mary, clasp my hand as tightly as Jesus clasps yours in your sacred icon.' },
      { title: 'Day 2 — Refuge in Uncertainty', ref: 'Proverbs 3:5', verse: 'Have confidence in the Lord with all thy heart, and lean not upon thy own prudence.', meditation: 'Bring every crossroads and anxious question to Mary’s calm gaze.', prayer: 'Mother of Perpetual Help, obtain light for my decisions.' },
      { title: 'Day 3 — Comforter of the Sick', ref: 'Psalms 146:3', verse: 'Who healeth the broken of heart, and bindeth up their bruises.', meditation: 'Pray for physical, emotional, and spiritual healing.', prayer: 'Place your tender mantle over every suffering person today.' },
      { title: 'Day 4 — Queen of Peace', ref: 'Luke 1:79', verse: 'To enlighten them that sit in darkness, and in the shadow of death: to direct our feet into the way of peace.', meditation: 'Intercede for peace within homes, cities, and nations.', prayer: 'Disarm hatred with the gentle peace of your Son.' },
      { title: 'Day 5 — Star of the Sea', ref: 'Psalms 106:29', verse: 'And he turned the storm into a breeze: and its waves were still.', meditation: 'When life feels turbulent, keep your eyes fixed on Mary’s guiding star.', prayer: 'Keep us steady in faith through every storm.' },
      { title: 'Day 6 — Model of Humble Charity', ref: 'Luke 1:38', verse: 'Behold the handmaid of the Lord; be it done to me according to thy word.', meditation: 'Imitate Mary’s openness to serve God’s plan in simplicity.', prayer: 'Teach me to say a generous “yes” to today’s duties.' },
      { title: 'Day 7 — Advocate of the Poor', ref: 'Luke 1:52-53', verse: 'He hath exalted the humble. He hath filled the hungry with good things.', meditation: 'Hear the cry of the vulnerable through the Magnificat.', prayer: 'Make our hands generous toward those in material or spiritual poverty.' },
      { title: 'Day 8 — Guardian of Families', ref: 'John 2:5', verse: 'Whatsoever he shall say to you, do ye.', meditation: 'Invite Jesus and Mary into the ordinary joy and strain of family life.', prayer: 'Renew love, patience, and fidelity in every home.' },
      { title: 'Day 9 — Song of Gratitude', ref: 'Luke 1:46-47', verse: 'My soul doth magnify the Lord. And my spirit hath rejoiced in God my Saviour.', meditation: 'Conclude in joyful thanksgiving for God’s perpetual help.', prayer: 'Mary, Mother of Perpetual Help, stay ever close to us. Amen.' },
    ]),
  },
  {
    id: 'holy-spirit',
    title: 'Novena to the Holy Spirit (Pentecost)',
    patron: 'Holy Spirit',
    category: 'Pentecostal',
    introduction:
      'The oldest Catholic novena, first prayed by Mary and the Apostles for nine days between the Ascension and Pentecost.',
    openingPrayer:
      'Come, Holy Spirit, fill the hearts of Your faithful and kindle in them the fire of Your love. Send forth Your Spirit and they shall be created, and You shall renew the face of the earth.',
    closingPrayer:
      'O God, who taught the hearts of the faithful by the light of the Holy Spirit, grant that by the gift of the same Spirit we may be always truly wise and ever rejoice in His consolation. Amen.',
    daysCount: 9,
    days: buildNineDays([
      { title: 'Day 1 — Gift of Wisdom', ref: 'Wisdom 7:7', verse: 'Wherefore I wished, and understanding was given me: and I called upon God, and the spirit of wisdom came upon me.', meditation: 'See life and eternity through God’s loving perspective.', prayer: 'Come, Spirit of Wisdom, order my priorities according to heaven.' },
      { title: 'Day 2 — Gift of Understanding', ref: 'Luke 24:45', verse: 'Then he opened their understanding, that they might understand the scriptures.', meditation: 'Deepen your insight into Sacred Scripture and the mysteries of faith.', prayer: 'Illuminate my mind when I read Your Word.' },
      { title: 'Day 3 — Gift of Counsel', ref: 'Psalms 31:8', verse: 'I will give thee understanding, and I will instruct thee in this way, in which thou shalt go.', meditation: 'Seek right judgment in delicate moral and practical choices.', prayer: 'Guide my steps toward truth and charity.' },
      { title: 'Day 4 — Gift of Fortitude', ref: '2 Timothy 1:7', verse: 'For God hath not given us the spirit of fear: but of power, and of love, and of sobriety.', meditation: 'Receive quiet resilience against discouragement and fear.', prayer: 'Strengthen my resolve to do what is right even when costly.' },
      { title: 'Day 5 — Gift of Knowledge', ref: 'Romans 1:20', verse: 'For the invisible things of him, from the creation of the world, are clearly seen.', meditation: 'Recognize the Creator’s fingerprints in creation and daily grace.', prayer: 'Keep my soul grateful and awake to Your beauty.' },
      { title: 'Day 6 — Gift of Piety', ref: 'Romans 8:15', verse: 'You have received the spirit of adoption of sons, whereby we cry: Abba (Father).', meditation: 'Approach God not in servile dread, but with filial love.', prayer: 'Deepen my joy in prayer and reverence for all God’s children.' },
      { title: 'Day 7 — Gift of Fear of the Lord', ref: 'Proverbs 9:10', verse: 'The fear of the Lord is the beginning of wisdom.', meditation: 'Cultivate holy awe that treasures friendship with God above all.', prayer: 'Keep my conscience tender, honest, and pure.' },
      { title: 'Day 8 — Fruits of Peace and Joy', ref: 'Galatians 5:22-23', verse: 'But the fruit of the Spirit is, charity, joy, peace, patience, benignity, goodness, longanimity, mildness, faith, modesty, continency, chastity.', meditation: 'Examine which fruit of the Spirit needs nurturing in your life today.', prayer: 'Cultivate patience and gentleness within my daily speech.' },
      { title: 'Day 9 — Renewal of the Church', ref: 'Acts 2:4', verse: 'And they were all filled with the Holy Ghost.', meditation: 'Join Mary and the Apostles in mission to renew the world in charity.', prayer: 'Come, Holy Spirit, make us bold witnesses of hope. Amen.' },
    ]),
  },
  {
    id: 'charity-triest',
    title: 'Novena of Charity (Spirituality of the Brothers of Charity)',
    patron: 'Venerable Peter Joseph Triest',
    category: 'Brothers of Charity · Rome',
    introduction:
      'A 9-day spiritual journey inspired by the Congregation of the Brothers of Charity in Rome and their founder Venerable Peter Joseph Triest, meditating on “Deus Caritas Est” — God is Love.',
    openingPrayer:
      'Lord God, who inspired Venerable Peter Joseph Triest to found the Brothers of Charity for the care of the sick, the vulnerable, and youth, awaken in us a living, tender charity that sees Christ in every neighbor.',
    closingPrayer:
      'Deus Caritas Est — God is Charity. May our prayers blossom into humble service, healing presence, and enduring peace. Amen.',
    daysCount: 9,
    days: buildNineDays([
      { title: 'Day 1 — Deus Caritas Est', ref: '1 John 4:8', verse: 'He that loveth not, knoweth not God: for God is charity.', meditation: 'Everything in the Christian life begins with the certainty that God loves us first.', prayer: 'Root my identity in Your unconditional charity.' },
      { title: 'Day 2 — Eyes for the Forgotten', ref: 'Matthew 25:40', verse: 'As long as you did it to one of these my least brethren, you did it to me.', meditation: 'Recognize the dignity of Christ in the frail, elderly, and marginalized.', prayer: 'Never let me pass by someone in need with indifference.' },
      { title: 'Day 3 — Gentle Hands of Healing', ref: 'Luke 10:34', verse: 'And going up to him, bound up his wounds, pouring in oil and wine.', meditation: 'Offer comfort and patience to those suffering in body or mind.', prayer: 'Bless caregivers, nurses, physicians, and brothers serving across Rome and the world.' },
      { title: 'Day 4 — Joyful Simplicity', ref: 'Philippians 4:4-5', verse: 'Rejoice in the Lord always: again, I say, rejoice. Let your modesty be known to all men.', meditation: 'Simplicity frees the heart to love without vanity.', prayer: 'Strip away unnecessary pride and clutter from my heart.' },
      { title: 'Day 5 — Patience in Community', ref: 'Ephesians 4:2-3', verse: 'With all humility and mildness, with patience, supporting one another in charity.', meditation: 'Charity is tested and perfected in daily life alongside imperfect people.', prayer: 'Grant me forbearance and warmth toward my family and coworkers.' },
      { title: 'Day 6 — Providence and Trust', ref: 'Matthew 6:33', verse: 'Seek ye therefore first the kingdom of God, and his justice, and all these things shall be added unto you.', meditation: 'Venerable Triest trusted Providence in building hospitals and schools with empty pockets.', prayer: 'Quiet my fear of scarcity and teach me generous stewardship.' },
      { title: 'Day 7 — Wisdom in Education', ref: 'Proverbs 22:6', verse: 'It is a proverb: A young man according to his way, even when he is old he will not depart from it.', meditation: 'Pray for young people, teachers, and mentors forming hearts in truth.', prayer: 'Guide the young toward hope, discipline, and purpose.' },
      { title: 'Day 8 — Prayer Fueling Action', ref: 'Luke 10:42', verse: 'Mary hath chosen the best part, which shall not be taken away from her.', meditation: 'Action without contemplation grows weary; contemplation overflows into service.', prayer: 'Unite my quiet prayer with active compassion.' },
      { title: 'Day 9 — Persevering Love', ref: '1 Corinthians 13:7-8', verse: 'Beareth all things, believeth all things, hopeth all things, endureth all things. Charity never falleth away.', meditation: 'Complete the nine days with renewed commitment to mercy.', prayer: 'Lord, make me an instrument of Your enduring charity today and forever. Amen.' },
    ]),
  },
];
