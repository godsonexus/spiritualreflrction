import { AppLanguage } from '../types/calender';

export interface LanguageOption {
  code: AppLanguage;
  flag: string;
  englishName: string;
  nativeName: string;
  intlLocale: string;
  speechLang: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', flag: '🇬🇧', englishName: 'English', nativeName: 'English', intlLocale: 'en-US', speechLang: 'en-US' },
  { code: 'fr', flag: '🇫🇷', englishName: 'French', nativeName: 'Français', intlLocale: 'fr-FR', speechLang: 'fr-FR' },
  { code: 'it', flag: '🇮🇹', englishName: 'Italian', nativeName: 'Italiano', intlLocale: 'it-IT', speechLang: 'it-IT' },
  { code: 'zh', flag: '🇨🇳', englishName: 'Chinese', nativeName: '中文', intlLocale: 'zh-CN', speechLang: 'zh-CN' },
  { code: 'sw', flag: '🇹🇿', englishName: 'Swahili', nativeName: 'Kiswahili', intlLocale: 'sw-KE', speechLang: 'sw-KE' },
  { code: 'nl', flag: '🇳🇱', englishName: 'Dutch', nativeName: 'Nederlands', intlLocale: 'nl-NL', speechLang: 'nl-NL' },
  { code: 'de', flag: '🇩🇪', englishName: 'German', nativeName: 'Deutsch', intlLocale: 'de-DE', speechLang: 'de-DE' },
  { code: 'es', flag: '🇪🇸', englishName: 'Spanish', nativeName: 'Español', intlLocale: 'es-ES', speechLang: 'es-ES' },
];

export function getLanguageMeta(lang?: AppLanguage): LanguageOption {
  const found = LANGUAGE_OPTIONS.find((l) => l.code === lang);
  if (found) return found;
  if (lang === 'la') {
    return { code: 'la', flag: '🇻🇦', englishName: 'Latin', nativeName: 'Lingua Latina', intlLocale: 'la', speechLang: 'it-IT' };
  }
  return LANGUAGE_OPTIONS[0];
}

export interface TraditionalRosaryPrayers {
  signOfCross: string;
  creed: string;
  ourFather: string;
  hailMary: string;
  gloryBe: string;
  fatima: string;
  hailHolyQueen: string;
  closingPrayer: string;
  signOfCrossCreedTitle: string;
  ourFatherPopeTitle: string;
  ourFatherTitle: string;
  hailMaryVirtueTitle: string;
  hailMaryDecadeTitle: string;
  gloryBeFirstTitle: string;
  gloryBeFatimaTitle: string;
  closingTitle: string;
  virtues: [string, string, string];
  crucifixLabel: string;
  openingBeadLabel: string;
  virtueBeadLabel: string;
  centerpieceLabel: string;
  decadeLabel: string;
  ourFatherShort: string;
  beadLabel: string;
  doxologyLabel: string;
  closingMeditationLabel: string;
  mysteryWord: string;
  fruitLabel: string;
  mysteries: {
    joyful: { name: string; short: string; days: string };
    luminous: { name: string; short: string; days: string };
    sorrowful: { name: string; short: string; days: string };
    glorious: { name: string; short: string; days: string };
  };
}

export const TRADITIONAL_ROSARY_PRAYERS: Record<string, TraditionalRosaryPrayers> = {
  en: {
    signOfCross: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    creed:
      'I believe in God, the Father Almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father Almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the Holy Catholic Church, the communion of Saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
    ourFather:
      'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
    hailMary:
      'Hail Mary, full of grace, the Lord is with thee. Blessed art thou amongst women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
    gloryBe:
      'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
    fatima:
      'O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to Heaven, especially those in most need of Thy mercy. Amen.',
    hailHolyQueen:
      'Hail, Holy Queen, Mother of Mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary. Pray for us, O Holy Mother of God, that we may be made worthy of the promises of Christ. Amen.',
    closingPrayer:
      'O God, whose only begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.',
    signOfCrossCreedTitle: 'Sign of the Cross & Apostles’ Creed',
    ourFatherPopeTitle: 'Our Father (For the Intentions of the Pope)',
    ourFatherTitle: 'Our Father',
    hailMaryVirtueTitle: 'Hail Mary',
    hailMaryDecadeTitle: 'Hail Mary',
    gloryBeFirstTitle: 'Glory Be & First Mystery Announcement',
    gloryBeFatimaTitle: 'Glory Be & Fatima Prayer',
    closingTitle: 'Hail, Holy Queen & Closing Rosary Prayer',
    virtues: ['Faith', 'Hope', 'Charity'],
    crucifixLabel: 'Crucifix',
    openingBeadLabel: 'Opening Bead',
    virtueBeadLabel: 'Virtue Bead',
    centerpieceLabel: 'Centerpiece',
    decadeLabel: 'Decade',
    ourFatherShort: 'Our Father',
    beadLabel: 'Bead',
    doxologyLabel: 'Doxology',
    closingMeditationLabel: 'Closing Meditation',
    mysteryWord: 'Mystery',
    fruitLabel: 'Fruit',
    mysteries: {
      joyful: { name: 'Joyful Mysteries', short: 'Joyful', days: 'Mondays & Saturdays' },
      luminous: { name: 'Luminous Mysteries', short: 'Luminous', days: 'Thursdays' },
      sorrowful: { name: 'Sorrowful Mysteries', short: 'Sorrowful', days: 'Tuesdays & Fridays' },
      glorious: { name: 'Glorious Mysteries', short: 'Glorious', days: 'Wednesdays & Sundays' },
    },
  },
  fr: {
    signOfCross: 'Au nom du Père, et du Fils, et du Saint-Esprit. Amen.',
    creed:
      'Je crois en Dieu, le Père tout-puissant, créateur du ciel et de la terre ; et en Jésus-Christ, son Fils unique, notre Seigneur, qui a été conçu du Saint-Esprit, est né de la Vierge Marie, a souffert sous Ponce Pilate, a été crucifié, est mort et a été enseveli, est descendu aux enfers ; le troisième jour est ressuscité des morts, est monté aux cieux, est assis à la droite de Dieu le Père tout-puissant, d’où il viendra juger les vivants et les morts. Je crois en l’Esprit Saint, à la sainte Église catholique, à la communion des saints, à la rémission des péchés, à la résurrection de la chair, à la vie éternelle. Amen.',
    ourFather:
      'Notre Père, qui es aux cieux, que ton nom soit sanctifié, que ton règne vienne, que ta volonté soit faite sur la terre comme au ciel. Donne-nous aujourd’hui notre pain de ce jour. Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés. Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. Amen.',
    hailMary:
      'Je vous salue Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes et Jésus, le fruit de vos entrailles, est béni. Sainte Marie, Mère de Dieu, priez pour nous pauvres pécheurs, maintenant et à l’heure de notre mort. Amen.',
    gloryBe:
      'Gloire au Père, et au Fils, et au Saint-Esprit, comme il était au commencement, maintenant et toujours, dans les siècles des siècles. Amen.',
    fatima:
      'Ô mon Jésus, pardonnez-nous nos péchés, préservez-nous du feu de l’enfer et conduisez au ciel toutes les âmes, surtout celles qui ont le plus besoin de votre miséricorde. Amen.',
    hailHolyQueen:
      'Salut, ô Reine, Mère de miséricorde, notre vie, notre douceur et notre espérance, salut ! Enfants d’Ève, exilés, nous crions vers vous. Vers vous nous soupirons, gémissant et pleurant dans cette vallée de larmes. Ô vous, notre avocate, tournez vers nous vos regards miséricordieux. Et, après cet exil, montrez-nous Jésus, le fruit béni de vos entrailles. Ô clémente, ô pieuse, ô douce Vierge Marie. Priez pour nous, sainte Mère de Dieu, afin que nous devenions dignes des promesses de Jésus-Christ. Amen.',
    closingPrayer:
      'Dieu, dont le Fils unique nous a acquis par sa vie, sa mort et sa résurrection les récompenses de la vie éternelle, accorde-nous, en méditant ces mystères du très saint Rosaire de la bienheureuse Vierge Marie, d’imiter ce qu’ils contiennent et d’obtenir ce qu’ils promettent. Par le même Christ notre Seigneur. Amen.',
    signOfCrossCreedTitle: 'Signe de la Croix & Symbole des Apôtres',
    ourFatherPopeTitle: 'Notre Père (Aux intentions du Pape)',
    ourFatherTitle: 'Notre Père',
    hailMaryVirtueTitle: 'Je vous salue Marie',
    hailMaryDecadeTitle: 'Je vous salue Marie',
    gloryBeFirstTitle: 'Gloire au Père & 1er Mystère',
    gloryBeFatimaTitle: 'Gloire au Père & Prière de Fatima',
    closingTitle: 'Salve Regina & Prière finale',
    virtues: ['Foi', 'Espérance', 'Charité'],
    crucifixLabel: 'Crucifix',
    openingBeadLabel: 'Grain d’ouverture',
    virtueBeadLabel: 'Vertu',
    centerpieceLabel: 'Médaille centrale',
    decadeLabel: 'Dizaine',
    ourFatherShort: 'Notre Père',
    beadLabel: 'Grain',
    doxologyLabel: 'Doxologie',
    closingMeditationLabel: 'Prière finale',
    mysteryWord: 'Mystère',
    fruitLabel: 'Fruit',
    mysteries: {
      joyful: { name: 'Mystères Joyeux', short: 'Joyeux', days: 'Lundi & Samedi' },
      luminous: { name: 'Mystères Lumineux', short: 'Lumineux', days: 'Jeudi' },
      sorrowful: { name: 'Mystères Douloureux', short: 'Douloureux', days: 'Mardi & Vendredi' },
      glorious: { name: 'Mystères Glorieux', short: 'Glorieux', days: 'Mercredi & Dimanche' },
    },
  },
  it: {
    signOfCross: 'Nel nome del Padre e del Figlio e dello Spirito Santo. Amen.',
    creed:
      'Io credo in Dio, Padre onnipotente, Creatore del cielo e della terra; e in Gesù Cristo, suo unico Figlio, nostro Signore, il quale fu concepito di Spirito Santo, nacque da Maria Vergine, patì sotto Ponzio Pilato, fu crocifisso, morì e fu sepolto; discese agli inferi; il terzo giorno risuscitò da morte; salì al cielo, siede alla destra di Dio Padre onnipotente; di là verrà a giudicare i vivi e i morti. Credo nello Spirito Santo, la santa Chiesa cattolica, la comunione dei santi, la remissione dei peccati, la risurrezione della carne, la vita eterna. Amen.',
    ourFather:
      'Padre nostro, che sei nei cieli, sia santificato il tuo nome, venga il tuo regno, sia fatta la tua volontà, come in cielo così in terra. Dacci oggi il nostro pane quotidiano, e rimetti a noi i nostri debiti come anche noi li rimettiamo ai nostri debitori, e non abbandonarci alla tentazione, ma liberaci dal male. Amen.',
    hailMary:
      'Ave, o Maria, piena di grazia, il Signore è con te. Tu sei benedetta fra le donne e benedetto è il frutto del tuo seno, Gesù. Santa Maria, Madre di Dio, prega per noi peccatori, adesso e nell’ora della nostra morte. Amen.',
    gloryBe:
      'Gloria al Padre e al Figlio e allo Spirito Santo. Come era nel principio, e ora e sempre nei secoli dei secoli. Amen.',
    fatima:
      'O Gesù mio, perdona le nostre colpe, preservaci dal fuoco dell’inferno, porta in cielo tutte le anime, specialmente le più bisognose della tua misericordia. Amen.',
    hailHolyQueen:
      'Salve, Regina, Madre di misericordia; vita, dolcezza e speranza nostra, salve. A te ricorriamo, esuli figli di Eva; a te sospiriamo, gementi e piangenti in questa valle di lacrime. Orsù dunque, avvocata nostra, rivolgi a noi gli occhi tuoi misericordiosi. E mostraci, dopo questo esilio, Gesù, il frutto benedetto del tuo seno. O clemente, o pia, o dolce Vergine Maria! Prega per noi, Santa Madre di Dio, affinché siamo resi degni delle promesse di Cristo. Amen.',
    closingPrayer:
      'O Dio, il tuo unico Figlio ci ha acquistato con la sua vita, morte e risurrezione i beni della salvezza eterna: concedi a noi che meditiamo questi misteri del Santo Rosario della Beata Vergine Maria, di imitare ciò che essi contengono e di raggiungere ciò che promettono. Per Cristo nostro Signore. Amen.',
    signOfCrossCreedTitle: 'Segno della Croce & Credo Apostolico',
    ourFatherPopeTitle: 'Padre Nostro (Secondo le intenzioni del Papa)',
    ourFatherTitle: 'Padre Nostro',
    hailMaryVirtueTitle: 'Ave Maria',
    hailMaryDecadeTitle: 'Ave Maria',
    gloryBeFirstTitle: 'Gloria al Padre & Primo Mistero',
    gloryBeFatimaTitle: 'Gloria al Padre & Preghiera di Fatima',
    closingTitle: 'Salve Regina & Orazione finale',
    virtues: ['Fede', 'Speranza', 'Carità'],
    crucifixLabel: 'Crocifisso',
    openingBeadLabel: 'Grano iniziale',
    virtueBeadLabel: 'Virtù',
    centerpieceLabel: 'Crociera centrale',
    decadeLabel: 'Decina',
    ourFatherShort: 'Padre Nostro',
    beadLabel: 'Grano',
    doxologyLabel: 'Dossologia',
    closingMeditationLabel: 'Preghiera finale',
    mysteryWord: 'Mistero',
    fruitLabel: 'Frutto',
    mysteries: {
      joyful: { name: 'Misteri Gaudiosi', short: 'Gaudiosi', days: 'Lunedì & Sabato' },
      luminous: { name: 'Misteri Luminosi', short: 'Luminosi', days: 'Giovedì' },
      sorrowful: { name: 'Misteri Dolorosi', short: 'Dolorosi', days: 'Martedì & Venerdì' },
      glorious: { name: 'Misteri Gloriosi', short: 'Gloriosi', days: 'Mercoledì & Domenica' },
    },
  },
  zh: {
    signOfCross: '因父、及子、及圣神之名。阿们。',
    creed:
      '我信全能的天主父，天地万物的创造者。我信父的唯一子，我们的主耶稣基督；他因圣神降孕，由童贞玛利亚诞生；他在比拉多执政时蒙难，被钉在十字架上，死而安葬；他下降阴府，第三日从死者中复活；他升了天，坐在全能天主父的右边；他要从天降来，审判生者死者。我信圣神，圣而公教会，诸圣的相通，罪过的赦免，肉身的复活，永恒的生命。阿们。',
    ourFather:
      '我们的天父，愿你的名受显扬；愿你的国来临；愿你的旨意奉行在人间，如同在天上。求你今天赏给我们日用的食粮；求你宽恕我们的罪过，如同我们宽恕别人一样；不要让我们陷于诱惑；但救我们免于凶恶。阿们。',
    hailMary:
      '万福玛利亚，你充满圣宠，主与你同在。你在妇女中受赞颂，你的亲子耶稣同受赞颂。天主圣母玛利亚，求你现在和我们临终时，为我们罪人祈求天主。阿们。',
    gloryBe: '愿光荣归于父、及子、及圣神。起初如何，今日亦然，直到永远。阿们。',
    fatima:
      '吾主耶稣，请宽恕我们的罪过，助我们免地狱永火，求你把众人的灵魂，特别是那些最需要你怜悯的灵魂，领到天国里去。阿们。',
    hailHolyQueen:
      '万福母后！仁慈的母亲，我们的生命，我们的甘饴，我们的希望。厄娃子孙，在此尘世，向你哀呼。在这涕泣之谷，向你叹息哭求。我们的主保，求你回顾，怜视我们。一旦流亡期满，使我们得见你的圣子、万民称颂的耶稣。童贞玛利亚，你是宽仁的、慈悲的、甘饴的。天主圣母，请为我们祈求，使我们堪受基督的恩许。阿们。',
    closingPrayer:
      '天主！因你唯一圣子的降生、死亡和复活，为我们获得了永生的赏报；我们既默想圣母玫瑰经的奥迹，求你恩赐我们效法其中的榜样，并获得其中的恩许。因我们的主基督。阿们。',
    signOfCrossCreedTitle: '十字圣号与宗徒信经',
    ourFatherPopeTitle: '天主经（为教宗意向）',
    ourFatherTitle: '天主经',
    hailMaryVirtueTitle: '圣母经',
    hailMaryDecadeTitle: '圣母经',
    gloryBeFirstTitle: '圣三光荣经与第一端奥迹',
    gloryBeFatimaTitle: '圣三光荣经与法蒂玛祈祷',
    closingTitle: '又圣母经与结束祷词',
    virtues: ['信德', '望德', '爱德'],
    crucifixLabel: '苦像',
    openingBeadLabel: '首珠',
    virtueBeadLabel: '三德珠',
    centerpieceLabel: '圣牌',
    decadeLabel: '端',
    ourFatherShort: '天主经',
    beadLabel: '珠',
    doxologyLabel: '光荣经',
    closingMeditationLabel: '结束祷词',
    mysteryWord: '奥迹',
    fruitLabel: '神花',
    mysteries: {
      joyful: { name: '欢喜五端', short: '欢喜', days: '周一与周六' },
      luminous: { name: '光明五端', short: '光明', days: '周四' },
      sorrowful: { name: '痛苦五端', short: '痛苦', days: '周二与周五' },
      glorious: { name: '荣福五端', short: '荣福', days: '周三与周日' },
    },
  },
  sw: {
    signOfCross: 'Kwa jina la Baba, na la Mwana, na la Roho Mtakatifu. Amina.',
    creed:
      'Nasadiki kwa Mungu, Baba Mwenyezi, Muumba wa mbingu na dunia. Na kwa Yesu Kristo, Mwanae wa pekee, Bwana wetu, aliyetungwa kwa uwezo wa Roho Mtakatifu, akazaliwa na Bikira Maria, akateswa zamani za Ponsio Pilato, akasulubiwa, akafa, akazikwa; akashukia kuzimu; siku ya tatu akafufuka katika wafu; akapaa mbinguni; amekaa kuume kwa Mungu Baba Mwenyezi; toka huko atakuja kuwahukumu wazima na wafu. Nasadiki kwa Roho Mtakatifu, Kanisa Takatifu Katoliki, Ushirika wa Watakatifu, Ondoleo la dhambi, Ufufuko wa miili, na uzima wa milele. Amina.',
    ourFather:
      'Baba yetu uliye mbinguni, jina lako litukuzwe; ufalme wako ufike; utakalo lifanyike duniani kama mbinguni. Utupe leo mkate wetu wa kila siku; utusamehe makosa yetu, kama tunavyowasamehe nasi waliotukosea; usitutie katika kishawishi, lakini utuopoe maovuni. Amina.',
    hailMary:
      'Salamu Maria, umejaa neema, Bwana yu nawe. Umebarikiwa kuliko wanawake wote, na Yesu mzao wa tumbo lako amebarikiwa. Maria Mtakatifu, Mama wa Mungu, utuombee sisi wakosefu, sasa na saa ya kufa kwetu. Amina.',
    gloryBe:
      'Atukuzwe Baba, na Mwana, na Roho Mtakatifu. Kama mwanzo, na sasa, na siku zote, na milele. Amina.',
    fatima:
      'Ee Yesu wangu, utusamehe dhambi zetu, utukinge na moto wa milele, ongoza roho zote mbinguni, hasa wale wanaohitaji zaidi huruma yako. Amina.',
    hailHolyQueen:
      'Salamu Malkia, Mama mwenye huruma, uzima, tulizo na matumaini yetu, salamu! Tunakulilia sisi wana wa Eva ugenini; tunakuombolezea tukilia na kusikitika katika bonde hili la machozi. Basi, mwombezi wetu, utuangalie kwa macho yako ya huruma. Na mwisho wa ugeni huu, utuonyeshe Yesu, mzao mbarikiwa wa tumbo lako. Ee mpole, ee mwenye huruma, ee Bikira Maria mtamu. Utuombee, Ee Mzazi Mtakatifu wa Mungu, tujaliwe ahadi za Kristo. Amina.',
    closingPrayer:
      'Ee Mungu, ambaye Mwana wako wa pekee, kwa maisha, kifo na ufufuko wake, ametupatia tuzo ya uzima wa milele, utujalie sisi tunaotafakari mafumbo haya ya Rozari Takatifu ya Bikira Maria, tuige yale yaliyomo na tupate yale yanayoahidiwa. Kwa njia ya Kristo Bwana wetu. Amina.',
    signOfCrossCreedTitle: 'Ishara ya Msalaba & Kanuni ya Imani',
    ourFatherPopeTitle: 'Baba Yetu (Kwa Nia za Baba Mtakatifu)',
    ourFatherTitle: 'Baba Yetu',
    hailMaryVirtueTitle: 'Salamu Maria',
    hailMaryDecadeTitle: 'Salamu Maria',
    gloryBeFirstTitle: 'Atukuzwe Baba & Fumbo la Kwanza',
    gloryBeFatimaTitle: 'Atukuzwe Baba & Sala ya Fatima',
    closingTitle: 'Salamu Malkia & Sala ya Mwisho',
    virtues: ['Imani', 'Matumaini', 'Mapendo'],
    crucifixLabel: 'Msalaba',
    openingBeadLabel: 'Punje ya Mwanzo',
    virtueBeadLabel: 'Punje ya Fadhila',
    centerpieceLabel: 'Medali ya Kati',
    decadeLabel: 'Tendo',
    ourFatherShort: 'Baba Yetu',
    beadLabel: 'Punje',
    doxologyLabel: 'Atukuzwe',
    closingMeditationLabel: 'Sala ya Mwisho',
    mysteryWord: 'Fumbo',
    fruitLabel: 'Tunda',
    mysteries: {
      joyful: { name: 'Matendo ya Furaha', short: 'Furaha', days: 'Jumatatu & Jumamosi' },
      luminous: { name: 'Matendo ya Mwanga', short: 'Mwanga', days: 'Alhamisi' },
      sorrowful: { name: 'Matendo ya Uchungu', short: 'Uchungu', days: 'Jumanne & Ijumaa' },
      glorious: { name: 'Matendo ya Utukufu', short: 'Utukufu', days: 'Jumatano & Jumapili' },
    },
  },
  nl: {
    signOfCross: 'In de naam van de Vader en de Zoon en de Heilige Geest. Amen.',
    creed:
      'Ik geloof in God, de almachtige Vader, Schepper van hemel en aarde. En in Jezus Christus, zijn enige Zoon, onze Heer, die ontvangen is van de Heilige Geest, geboren uit de Maagd Maria, die geleden heeft onder Pontius Pilatus, is gekruisigd, gestorven en begraven, die nedergedaald is ter helle, de derde dag verrezen uit de doden, die opgestegen is ten hemel, zit aan de rechterhand van God, de almachtige Vader; vandaar zal Hij komen oordelen de levenden en de doden. Ik geloof in de Heilige Geest, de heilige katholieke Kerk, de gemeenschap van de heiligen, de vergeving van de zonden, de verrijzenis van het lichaam en het eeuwig leven. Amen.',
    ourFather:
      'Onze Vader, die in de hemel zijt, uw naam worde geheiligd, uw rijk kome, uw wil geschiede op aarde zoals in de hemel. Geef ons heden ons dagelijks brood en vergeef ons onze schulden, zoals ook wij vergeven aan onze schuldenaren, en breng ons niet in beproeving, maar verlos ons van het kwade. Amen.',
    hailMary:
      'Wees gegroet, Maria, vol van genade, de Heer is met u. Gij zijt de gezegende onder de vrouwen en gezegend is Jezus, de vrucht van uw schoot. Heilige Maria, Moeder van God, bid voor ons, zondaars, nu en in het uur van onze dood. Amen.',
    gloryBe:
      'Eer aan de Vader en de Zoon en de Heilige Geest, zoals het was in het begin, en nu en altijd, en in de eeuwen der eeuwen. Amen.',
    fatima:
      'O mijn Jezus, vergeef ons onze zonden, bewaar ons voor het vuur van de hel, breng alle zielen naar de hemel, vooral degenen die uw barmhartigheid het meest nodig hebben. Amen.',
    hailHolyQueen:
      'Wees gegroet, Koningin, Moeder van barmhartigheid, ons leven, onze vreugde en onze hoop, wees gegroet. Tot u roepen wij, ballingen, kinderen van Eva; tot u smeken wij, zuchtend en wenend in dit dal van tranen. Daarom dan, onze voorspreekster, sla uw barmhartige ogen op ons. En toon ons na deze ballingschap Jezus, de gezegende vrucht van uw schoot. O goedertieren, o liefdevolle, o zoete Maagd Maria! Bid voor ons, heilige Moeder van God, opdat wij de beloften van Christus waardig worden. Amen.',
    closingPrayer:
      'God, uw eniggeboren Zoon heeft voor ons door zijn leven, dood en verrijzenis de gaven van het eeuwig leven verworven; wij bidden U: mogen wij door het overwegen van de geheimen van de allerheiligste Rozenkrans van de zalige Maagd Maria navolgen wat zij bevatten en verkrijgen wat zij beloven. Door Christus, onze Heer. Amen.',
    signOfCrossCreedTitle: 'Kruisteken & Apostolische Geloofsbelijdenis',
    ourFatherPopeTitle: 'Onze Vader (Voor de intenties van de Paus)',
    ourFatherTitle: 'Onze Vader',
    hailMaryVirtueTitle: 'Weesgegroet',
    hailMaryDecadeTitle: 'Weesgegroet',
    gloryBeFirstTitle: 'Eer aan de Vader & Eerste Geheim',
    gloryBeFatimaTitle: 'Eer aan de Vader & Gebed van Fatima',
    closingTitle: 'Salve Regina & Slotgebed',
    virtues: ['Geloof', 'Hoop', 'Liefde'],
    crucifixLabel: 'Kruisbeeld',
    openingBeadLabel: 'Beginkraal',
    virtueBeadLabel: 'Deugdkraal',
    centerpieceLabel: 'Middenstuk',
    decadeLabel: 'Tientje',
    ourFatherShort: 'Onze Vader',
    beadLabel: 'Kraal',
    doxologyLabel: 'Lofprijzing',
    closingMeditationLabel: 'Slotgebed',
    mysteryWord: 'Geheim',
    fruitLabel: 'Vrucht',
    mysteries: {
      joyful: { name: 'Blijde Geheimen', short: 'Blijde', days: 'Maandag & Zaterdag' },
      luminous: { name: 'Geheimen van het Licht', short: 'Licht', days: 'Donderdag' },
      sorrowful: { name: 'Droevige Geheimen', short: 'Droevige', days: 'Dinsdag & Vrijdag' },
      glorious: { name: 'Glorievolle Geheimen', short: 'Glorievolle', days: 'Woensdag & Zondag' },
    },
  },
  de: {
    signOfCross: 'Im Namen des Vaters und des Sohnes und des Heiligen Geistes. Amen.',
    creed:
      'Ich glaube an Gott, den Vater, den Allmächtigen, den Schöpfer des Himmels und der Erde, und an Jesus Christus, seinen eingeborenen Sohn, unsern Herrn, empfangen durch den Heiligen Geist, geboren von der Jungfrau Maria, gelitten unter Pontius Pilatus, gekreuzigt, gestorben und begraben, hinabgestiegen in das Reich des Todes, am dritten Tage auferstanden von den Toten, aufgefahren in den Himmel; er sitzt zur Rechten Gottes, des allmächtigen Vaters; von dort wird er kommen, zu richten die Lebenden und die Toten. Ich glaube an den Heiligen Geist, die heilige katholische Kirche, Gemeinschaft der Heiligen, Vergebung der Sünden, Auferstehung der Toten und das ewige Leben. Amen.',
    ourFather:
      'Vater unser im Himmel, geheiligt werde dein Name. Dein Reich komme. Dein Wille geschehe, wie im Himmel so auf Erden. Unser tägliches Brot gib uns heute. Und vergib uns unsere Schuld, wie auch wir vergeben unsern Schuldigern. Und führe uns nicht in Versuchung, sondern erlöse uns von dem Bösen. Amen.',
    hailMary:
      'Gegrüßet seist du, Maria, voll der Gnade, der Herr ist mit dir. Du bist gebenedeit unter den Frauen, und gebenedeit ist die Frucht deines Leibes, Jesus. Heilige Maria, Mutter Gottes, bitte für uns Sünder jetzt und in der Stunde unseres Todes. Amen.',
    gloryBe:
      'Ehre sei dem Vater und dem Sohn und dem Heiligen Geist, wie im Anfang, so auch jetzt und alle Zeit und in Ewigkeit. Amen.',
    fatima:
      'O mein Jesus, verzeih uns unsere Sünden, bewahre uns vor dem Feuer der Hölle, führe alle Seelen in den Himmel, besonders jene, die deiner Barmherzigkeit am meisten bedürfen. Amen.',
    hailHolyQueen:
      'Sei gegrüßt, o Königin, Mutter der Barmherzigkeit, unser Leben, unsere Wonne und unsere Hoffnung, sei gegrüßt! Zu dir rufen wir verbannte Kinder Evas; zu dir seufzen wir trauernd und weinend in diesem Tal der Tränen. Wohlan denn, unsere Fürsprecherin, wende deine barmherzigen Augen uns zu. Und nach diesem Elend zeige uns Jesus, die gebenedeite Frucht deines Leibes! O gütige, o milde, o süße Jungfrau Maria! Bitte für uns, o heilige Gottesmutter, auf dass wir würdig werden der Verheißungen Christi. Amen.',
    closingPrayer:
      'Allmächtiger Gott, dein eingeborener Sohn hat uns durch sein Leben, sein Sterben und seine Auferstehung das ewige Heil erworben. Gib, dass wir durch die Betrachtung der Geheimnisse des heiligen Rosenkranzes nachahmen, was sie enthalten, und erlangen, was sie verheißen. Darum bitten wir durch ihn, Christus unseren Herrn. Amen.',
    signOfCrossCreedTitle: 'Kreuzzeichen & Apostolisches Glaubensbekenntnis',
    ourFatherPopeTitle: 'Vaterunser (In den Anliegen des Papstes)',
    ourFatherTitle: 'Vaterunser',
    hailMaryVirtueTitle: 'Gegrüßet seist du, Maria',
    hailMaryDecadeTitle: 'Gegrüßet seist du, Maria',
    gloryBeFirstTitle: 'Ehre sei dem Vater & Erstes Geheimnis',
    gloryBeFatimaTitle: 'Ehre sei dem Vater & Fatimagebet',
    closingTitle: 'Salve Regina & Schlussgebet',
    virtues: ['Glaube', 'Hoffnung', 'Liebe'],
    crucifixLabel: 'Kruzifix',
    openingBeadLabel: 'Eröffnungsperle',
    virtueBeadLabel: 'Tugendperle',
    centerpieceLabel: 'Herzstück',
    decadeLabel: 'Gesätz',
    ourFatherShort: 'Vaterunser',
    beadLabel: 'Perle',
    doxologyLabel: 'Doxologie',
    closingMeditationLabel: 'Schlussgebet',
    mysteryWord: 'Geheimnis',
    fruitLabel: 'Frucht',
    mysteries: {
      joyful: { name: 'Freudenreiche Geheimnisse', short: 'Freudenreich', days: 'Montag & Samstag' },
      luminous: { name: 'Lichtreiche Geheimnisse', short: 'Lichtreich', days: 'Donnerstag' },
      sorrowful: { name: 'Schmerzhafte Geheimnisse', short: 'Schmerzhaft', days: 'Dienstag & Freitag' },
      glorious: { name: 'Glorreiche Geheimnisse', short: 'Glorreich', days: 'Mittwoch & Sonntag' },
    },
  },
  es: {
    signOfCross: 'En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.',
    creed:
      'Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.',
    ourFather:
      'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.',
    hailMary:
      'Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.',
    gloryBe:
      'Gloria al Padre y al Hijo y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.',
    fatima:
      'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia. Amén.',
    hailHolyQueen:
      'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro, muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce siempre Virgen María! Ruega por nosotros, santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.',
    closingPrayer:
      'Oh Dios, cuyo Hijo unigénito, con su vida, muerte y resurrección, nos alcanzó los premios de la vida eterna; concédenos que, meditando estos misterios del santísimo Rosario de la bienaventurada Virgen María, imitemos lo que contienen y alcancemos lo que prometen. Por el mismo Jesucristo nuestro Señor. Amén.',
    signOfCrossCreedTitle: 'Señal de la Cruz y Credo de los Apóstoles',
    ourFatherPopeTitle: 'Padre Nuestro (Por las intenciones del Papa)',
    ourFatherTitle: 'Padre Nuestro',
    hailMaryVirtueTitle: 'Ave María',
    hailMaryDecadeTitle: 'Ave María',
    gloryBeFirstTitle: 'Gloria y Primer Misterio',
    gloryBeFatimaTitle: 'Gloria y Oración de Fátima',
    closingTitle: 'Salve y Oración final',
    virtues: ['Fe', 'Esperanza', 'Caridad'],
    crucifixLabel: 'Crucifijo',
    openingBeadLabel: 'Cuenta inicial',
    virtueBeadLabel: 'Virtud',
    centerpieceLabel: 'Medalla central',
    decadeLabel: 'Misterio',
    ourFatherShort: 'Padre Nuestro',
    beadLabel: 'Cuenta',
    doxologyLabel: 'Gloria',
    closingMeditationLabel: 'Oración final',
    mysteryWord: 'Misterio',
    fruitLabel: 'Fruto',
    mysteries: {
      joyful: { name: 'Misterios Gozosos', short: 'Gozosos', days: 'Lunes y Sábado' },
      luminous: { name: 'Misterios Luminosos', short: 'Luminosos', days: 'Jueves' },
      sorrowful: { name: 'Misterios Dolorosos', short: 'Dolorosos', days: 'Martes y Viernes' },
      glorious: { name: 'Misterios Gloriosos', short: 'Gloriosos', days: 'Miércoles y Domingo' },
    },
  },
};

export interface AppTranslationBundle {
  header: {
    bible: string;
    admin: string;
    signIn: string;
    profile: string;
    languageMenuTitle: string;
  };
  dock: {
    home: string;
    calendar: string;
    rosary: string;
    novena: string;
    articles: string;
    books: string;
    triest: string;
    media: string;
    settings: string;
  };
  hero: {
    returnToToday: string;
    homeClockWindow: string;
    themesColors: string;
    loadingCelebration: string;
    translating: string;
  };
  sections: {
    dailyReading: string;
    dailyReflection: string;
    calendarTitle: string;
    calendarSubtitle: string;
    openFloatingCalendar: string;
    bibleSubtitle: string;
    spiritualitySubtitle: string;
    firstReading: string;
    psalm: string;
    secondReading: string;
    gospel: string;
    readChapter: string;
    bibleLibrary: string;
    lesson: string;
    prayer: string;
    intentionsTitle: string;
    intentionPlaceholder: string;
    save: string;
  };
  rosary: {
    completed: string;
    stepOf: string;
    prev: string;
    autoPray: string;
    pause: string;
    next: string;
    audio: string;
    save: string;
    restart: string;
    pacePerBead: string;
    savedNotice: string;
    tapBeadHint: string;
    translating: string;
  };
  novena: {
    nineDays: string;
    sanctuaryTitle: string;
    daysSuffix: string;
    startNovena: string;
    restart: string;
    personalIntention: string;
    intentionPlaceholder: string;
    saveIntention: string;
    scripture: string;
    openingPrayer: string;
    dailyMeditation: string;
    dayPrayerClosing: string;
    dayLabel: string;
    completeDayAdvance: string;
    dayCompleted: string;
    previousDay: string;
    nextDay: string;
    daysCompleted: string;
    translating: string;
  };
  homeClock: {
    todaysReadings: string;
    prayRosary: string;
    calendar: string;
    themesColors: string;
    viewDashboard: string;
  };
}

export const APP_TRANSLATIONS: Record<string, AppTranslationBundle> = {
  en: {
    header: { bible: 'Bible', admin: 'Admin', signIn: 'Sign In', profile: 'Profile', languageMenuTitle: 'Choose Language' },
    dock: { home: 'HOME', calendar: 'CALENDAR', rosary: 'ROSARY', novena: 'NOVENA', articles: 'ARTICLES', books: 'BOOKS', triest: 'FR.TRIEST', media: 'MEDIA', settings: 'SETTINGS' },
    hero: {
      returnToToday: 'Return to Today',
      homeClockWindow: 'Home Clock Window',
      themesColors: 'Themes & Colors',
      loadingCelebration: 'Loading liturgical celebration...',
      translating: 'Translating readings & reflection...',
    },
    sections: {
      dailyReading: 'DAILY READING',
      dailyReflection: 'DAILY REFLECTION',
      calendarTitle: 'LITURGICAL CALENDAR',
      calendarSubtitle: 'Gregorian & Catholic Liturgical Calendar · Select today or any previous date to inspect its readings and reflection',
      openFloatingCalendar: 'Open Floating Calendar',
      bibleSubtitle: 'Douay-Rheims Catholic Bible',
      spiritualitySubtitle: 'Spirituality of the Brothers of Charity · Rome',
      firstReading: 'First Reading',
      psalm: 'Responsorial Psalm',
      secondReading: 'Second Reading',
      gospel: 'Holy Gospel',
      readChapter: 'Read chapter',
      bibleLibrary: 'Bible Library',
      lesson: 'Practical Lesson for Everyday Life',
      prayer: 'Daily Prayer',
      intentionsTitle: 'Personal Prayer Intentions',
      intentionPlaceholder: 'Offer a personal intention today...',
      save: 'Save',
    },
    rosary: {
      completed: 'Completed',
      stepOf: 'Step',
      prev: 'Prev',
      autoPray: 'Auto-Pray',
      pause: 'Pause',
      next: 'Next',
      audio: 'Audio',
      save: 'Save',
      restart: 'Restart Rosary',
      pacePerBead: 'Pace per bead:',
      savedNotice: 'Rosary progress saved.',
      tapBeadHint: 'Tap any bead or cross to jump directly.',
      translating: 'Translating decade meditation...',
    },
    novena: {
      nineDays: 'Nine Days of Prayer',
      sanctuaryTitle: 'Novena Sanctuary',
      daysSuffix: 'Days',
      startNovena: 'Start Novena',
      restart: 'Restart',
      personalIntention: 'Personal Prayer Intention',
      intentionPlaceholder: 'Write your personal intention for these nine days of prayer...',
      saveIntention: 'Save Intention',
      scripture: 'Scripture',
      openingPrayer: 'Opening Prayer',
      dailyMeditation: 'Daily Meditation',
      dayPrayerClosing: 'Day Prayer & Closing',
      dayLabel: 'Day',
      completeDayAdvance: 'Complete & Advance',
      dayCompleted: 'Completed',
      previousDay: 'Previous Day',
      nextDay: 'Next Day',
      daysCompleted: 'Days Completed',
      translating: 'Translating novena devotion...',
    },
    homeClock: {
      todaysReadings: "Today's Readings",
      prayRosary: 'Pray Rosary',
      calendar: 'Calendar',
      themesColors: 'Themes & Colors',
      viewDashboard: 'View Dashboard',
    },
  },
  fr: {
    header: { bible: 'Bible', admin: 'Admin', signIn: 'Connexion', profile: 'Profil', languageMenuTitle: 'Choisir la langue' },
    dock: { home: 'ACCUEIL', calendar: 'CALENDRIER', rosary: 'CHAPELET', novena: 'NEUVAINE', articles: 'ARTICLES', books: 'LIVRES', triest: 'P.TRIEST', media: 'MÉDIAS', settings: 'RÉGLAGES' },
    hero: {
      returnToToday: "Revenir à aujourd'hui",
      homeClockWindow: 'Horloge Sacrée',
      themesColors: 'Thèmes & Couleurs',
      loadingCelebration: 'Chargement de la liturgie du jour...',
      translating: 'Traduction des lectures et de la réflexion en français...',
    },
    sections: {
      dailyReading: 'LECTURE DU JOUR',
      dailyReflection: 'RÉFLEXION QUOTIDIENNE',
      calendarTitle: 'CALENDRIER LITURGIQUE',
      calendarSubtitle: 'Calendrier grégorien et liturgique catholique · Sélectionnez aujourd’hui ou un jour passé',
      openFloatingCalendar: 'Ouvrir le calendrier',
      bibleSubtitle: 'Bible catholique traditionnelle',
      spiritualitySubtitle: 'Spiritualité des Frères de la Charité · Rome',
      firstReading: 'Première Lecture',
      psalm: 'Psaume Responsorial',
      secondReading: 'Deuxième Lecture',
      gospel: 'Saint Évangile',
      readChapter: 'Lire le chapitre',
      bibleLibrary: 'Bibliothèque biblique',
      lesson: 'Leçon pratique pour la vie quotidienne',
      prayer: 'Prière du jour',
      intentionsTitle: 'Intentions de prière personnelles',
      intentionPlaceholder: 'Confier une intention de prière...',
      save: 'Enregistrer',
    },
    rosary: {
      completed: 'Terminés',
      stepOf: 'Étape',
      prev: 'Préc.',
      autoPray: 'Prière auto',
      pause: 'Pause',
      next: 'Suiv.',
      audio: 'Audio',
      save: 'Sauver',
      restart: 'Recommencer le chapelet',
      pacePerBead: 'Rythme par grain :',
      savedNotice: 'Progression du chapelet enregistrée.',
      tapBeadHint: 'Touchez un grain ou le crucifix pour y accéder.',
      translating: 'Traduction des méditations...',
    },
    novena: {
      nineDays: 'Neuf jours de prière',
      sanctuaryTitle: 'Sanctuaire des Neuvaines',
      daysSuffix: 'Jours',
      startNovena: 'Commencer la neuvaine',
      restart: 'Recommencer',
      personalIntention: 'Intention personnelle de prière',
      intentionPlaceholder: 'Écrivez votre intention personnelle pour ces neuf jours...',
      saveIntention: 'Enregistrer',
      scripture: 'Écriture sainte',
      openingPrayer: 'Prière d’ouverture',
      dailyMeditation: 'Méditation du jour',
      dayPrayerClosing: 'Prière du jour & Conclusion',
      dayLabel: 'Jour',
      completeDayAdvance: 'Valider & Continuer',
      dayCompleted: 'Terminé',
      previousDay: 'Jour précédent',
      nextDay: 'Jour suivant',
      daysCompleted: 'Jours accomplis',
      translating: 'Traduction de la neuvaine en français...',
    },
    homeClock: {
      todaysReadings: 'Lectures du jour',
      prayRosary: 'Prier le Chapelet',
      calendar: 'Calendrier',
      themesColors: 'Thèmes & Couleurs',
      viewDashboard: 'Tableau de bord',
    },
  },
  it: {
    header: { bible: 'Bibbia', admin: 'Admin', signIn: 'Accedi', profile: 'Profilo', languageMenuTitle: 'Scegli la lingua' },
    dock: { home: 'HOME', calendar: 'CALENDARIO', rosary: 'ROSARIO', novena: 'NOVENA', articles: 'ARTICOLI', books: 'LIBRI', triest: 'P.TRIEST', media: 'MEDIA', settings: 'IMPOSTAZIONI' },
    hero: {
      returnToToday: 'Torna a oggi',
      homeClockWindow: 'Orologio Sacro',
      themesColors: 'Temi e Colori',
      loadingCelebration: 'Caricamento della celebrazione liturgica...',
      translating: 'Traduzione delle letture e della riflessione in italiano...',
    },
    sections: {
      dailyReading: 'LETTURA DEL GIORNO',
      dailyReflection: 'RIFLESSIONE QUOTIDIANA',
      calendarTitle: 'CALENDARIO LITURGICO',
      calendarSubtitle: 'Calendario gregoriano e liturgico cattolico · Seleziona oggi o una data passata',
      openFloatingCalendar: 'Apri Calendario',
      bibleSubtitle: 'Sacra Bibbia Cattolica',
      spiritualitySubtitle: 'Spiritualità dei Fratelli della Carità · Roma',
      firstReading: 'Prima Lettura',
      psalm: 'Salmo Responsoriale',
      secondReading: 'Seconda Lettura',
      gospel: 'Santo Vangelo',
      readChapter: 'Leggi capitolo',
      bibleLibrary: 'Biblioteca Biblica',
      lesson: 'Insegnamento pratico per la vita quotidiana',
      prayer: 'Preghiera del giorno',
      intentionsTitle: 'Intenzioni personali di preghiera',
      intentionPlaceholder: 'Offri un’intenzione personale oggi...',
      save: 'Salva',
    },
    rosary: {
      completed: 'Completati',
      stepOf: 'Passo',
      prev: 'Prec.',
      autoPray: 'Preghiera auto',
      pause: 'Pausa',
      next: 'Succ.',
      audio: 'Audio',
      save: 'Salva',
      restart: 'Ricomincia il Rosario',
      pacePerBead: 'Ritmo per grano:',
      savedNotice: 'Progresso del Rosario salvato.',
      tapBeadHint: 'Tocca un grano o il crocifisso per saltare.',
      translating: 'Traduzione della meditazione...',
    },
    novena: {
      nineDays: 'Nove giorni di preghiera',
      sanctuaryTitle: 'Santuario delle Novene',
      daysSuffix: 'Giorni',
      startNovena: 'Inizia Novena',
      restart: 'Ricomincia',
      personalIntention: 'Intenzione personale di preghiera',
      intentionPlaceholder: 'Scrivi la tua intenzione per questi nove giorni...',
      saveIntention: 'Salva intenzione',
      scripture: 'Sacra Scrittura',
      openingPrayer: 'Preghiera iniziale',
      dailyMeditation: 'Meditazione quotidiana',
      dayPrayerClosing: 'Preghiera del giorno e conclusione',
      dayLabel: 'Giorno',
      completeDayAdvance: 'Completa e avanza',
      dayCompleted: 'Completato',
      previousDay: 'Giorno precedente',
      nextDay: 'Giorno successivo',
      daysCompleted: 'Giorni completati',
      translating: 'Traduzione della novena in italiano...',
    },
    homeClock: {
      todaysReadings: 'Letture di oggi',
      prayRosary: 'Prega il Rosario',
      calendar: 'Calendario',
      themesColors: 'Temi e Colori',
      viewDashboard: 'Mostra Pannello',
    },
  },
  zh: {
    header: { bible: '圣经', admin: '管理', signIn: '登录', profile: '个人', languageMenuTitle: '选择语言' },
    dock: { home: '主页', calendar: '日历', rosary: '玫瑰经', novena: '九日敬礼', articles: '文章', books: '书籍', triest: '特里斯特神父', media: '媒体', settings: '设置' },
    hero: {
      returnToToday: '返回今天',
      homeClockWindow: '圣时时钟',
      themesColors: '主题与色彩',
      loadingCelebration: '正在加载今日礼仪庆典...',
      translating: '正在将今日读经与默想翻译为中文...',
    },
    sections: {
      dailyReading: '每日读经',
      dailyReflection: '每日默想',
      calendarTitle: '礼仪日历',
      calendarSubtitle: '公历与天主教礼仪年历 · 选择今天或以往日期查看读经与默想',
      openFloatingCalendar: '打开浮动日历',
      bibleSubtitle: '天主教圣经全书',
      spiritualitySubtitle: '罗马仁爱兄弟会灵修传统',
      firstReading: '读经一',
      psalm: '答唱咏',
      secondReading: '读经二',
      gospel: '圣福音',
      readChapter: '阅读整章',
      bibleLibrary: '圣经图书馆',
      lesson: '日常生活实践指引',
      prayer: '每日祷词',
      intentionsTitle: '个人祈祷意向',
      intentionPlaceholder: '献上今日的个人祈祷意向...',
      save: '保存',
    },
    rosary: {
      completed: '已完成',
      stepOf: '步骤',
      prev: '上一珠',
      autoPray: '自动诵念',
      pause: '暂停',
      next: '下一珠',
      audio: '朗读',
      save: '保存',
      restart: '重新开始玫瑰经',
      pacePerBead: '每珠间隔：',
      savedNotice: '玫瑰经进度已保存。',
      tapBeadHint: '点击任意念珠或苦像即可直接跳转。',
      translating: '正在翻译各端默想...',
    },
    novena: {
      nineDays: '九日祈祷敬礼',
      sanctuaryTitle: '九日敬礼圣所',
      daysSuffix: '天',
      startNovena: '开始九日敬礼',
      restart: '重新开始',
      personalIntention: '个人祈祷意向',
      intentionPlaceholder: '写下您在这九天祈祷中的个人意向...',
      saveIntention: '保存意向',
      scripture: '圣经章节',
      openingPrayer: '开始祷词',
      dailyMeditation: '每日默想',
      dayPrayerClosing: '当日祷词与结束祷文',
      dayLabel: '第',
      completeDayAdvance: '完成并进入下一天',
      dayCompleted: '已完成',
      previousDay: '前一天',
      nextDay: '后一天',
      daysCompleted: '已完成天数',
      translating: '正在翻译九日敬礼内容...',
    },
    homeClock: {
      todaysReadings: '今日读经',
      prayRosary: '诵念玫瑰经',
      calendar: '礼仪日历',
      themesColors: '主题色彩',
      viewDashboard: '查看主页',
    },
  },
  sw: {
    header: { bible: 'Biblia', admin: 'Msimamizi', signIn: 'Ingia', profile: 'Wasifu', languageMenuTitle: 'Chagua Lugha' },
    dock: { home: 'NYUMBANI', calendar: 'KALENDA', rosary: 'ROZARI', novena: 'NOVENA', articles: 'MAKALA', books: 'VITABU', triest: 'PD.TRIEST', media: 'MEDIA', settings: 'MIPANGILIO' },
    hero: {
      returnToToday: 'Rudi Leo',
      homeClockWindow: 'Saa Takatifu',
      themesColors: 'Mandhari na Rangi',
      loadingCelebration: 'Inapakia adhimisho la kiliturujia...',
      translating: 'Inatafsiri masomo na tafakari kwa Kiswahili...',
    },
    sections: {
      dailyReading: 'MASOMO YA SIKU',
      dailyReflection: 'TAFAKARI YA SIKU',
      calendarTitle: 'KALENDA YA LITURUJIA',
      calendarSubtitle: 'Kalenda ya Gregori na Liturujia Katoliki · Chagua leo au tarehe iliyopita',
      openFloatingCalendar: 'Fungua Kalenda',
      bibleSubtitle: 'Biblia Takatifu ya Kikatoliki',
      spiritualitySubtitle: 'Kiroho cha Ndugu wa Upendo · Roma',
      firstReading: 'Somo la Kwanza',
      psalm: 'Zaburi ya Wito',
      secondReading: 'Somo la Pili',
      gospel: 'Injili Takatifu',
      readChapter: 'Soma sura',
      bibleLibrary: 'Maktaba ya Biblia',
      lesson: 'Funzo la Vitendo kwa Maisha ya Kila Siku',
      prayer: 'Sala ya Siku',
      intentionsTitle: 'Nia Binafsi za Sala',
      intentionPlaceholder: 'Toa nia yako binafsi ya sala leo...',
      save: 'Hifadhi',
    },
    rosary: {
      completed: 'Zilizokamilika',
      stepOf: 'Hatua',
      prev: 'Nyuma',
      autoPray: 'Sali Moja',
      pause: 'Simama',
      next: 'Mbele',
      audio: 'Sauti',
      save: 'Hifadhi',
      restart: 'Anza Rozari Upya',
      pacePerBead: 'Kasi kwa punje:',
      savedNotice: 'Maendeleo ya Rozari yamehifadhiwa.',
      tapBeadHint: 'Gusa punje yoyote au msalaba kuruka moja kwa moja.',
      translating: 'Inatafsiri tafakari ya fumbo...',
    },
    novena: {
      nineDays: 'Siku Tisa za Sala',
      sanctuaryTitle: 'Patakatifu pa Novena',
      daysSuffix: 'Siku',
      startNovena: 'Anza Novena',
      restart: 'Anza Upya',
      personalIntention: 'Nia Binafsi ya Sala',
      intentionPlaceholder: 'Andika nia yako binafsi kwa siku hizi tisa za sala...',
      saveIntention: 'Hifadhi Nia',
      scripture: 'Maandiko Matakatifu',
      openingPrayer: 'Sala ya Ufunguzi',
      dailyMeditation: 'Tafakari ya Siku',
      dayPrayerClosing: 'Sala ya Siku na Hitimisho',
      dayLabel: 'Siku',
      completeDayAdvance: 'Kamilisha na Endelea',
      dayCompleted: 'Imekamilika',
      previousDay: 'Siku Iliyopita',
      nextDay: 'Siku Ijayo',
      daysCompleted: 'Siku Zilizokamilika',
      translating: 'Inatafsiri novena kwa Kiswahili...',
    },
    homeClock: {
      todaysReadings: 'Masomo ya Leo',
      prayRosary: 'Sali Rozari',
      calendar: 'Kalenda',
      themesColors: 'Mandhari na Rangi',
      viewDashboard: 'Onyesha Dashibodi',
    },
  },
  nl: {
    header: { bible: 'Bijbel', admin: 'Beheer', signIn: 'Inloggen', profile: 'Profiel', languageMenuTitle: 'Kies taal' },
    dock: { home: 'HOME', calendar: 'KALENDER', rosary: 'ROZENKRANS', novena: 'NOVENE', articles: 'ARTIKELEN', books: 'BOEKEN', triest: 'P.TRIEST', media: 'MEDIA', settings: 'INSTELLINGEN' },
    hero: {
      returnToToday: 'Terug naar vandaag',
      homeClockWindow: 'Gewijde Klok',
      themesColors: 'Thema’s & Kleuren',
      loadingCelebration: 'Liturgische viering laden...',
      translating: 'Lezingen en overweging vertalen naar het Nederlands...',
    },
    sections: {
      dailyReading: 'DAGELIJKSE LEZING',
      dailyReflection: 'DAGELIJKSE OVERWEGING',
      calendarTitle: 'LITURGISCHE KALENDER',
      calendarSubtitle: 'Gregoriaanse & katholieke liturgische kalender · Kies vandaag of een eerdere datum',
      openFloatingCalendar: 'Open Kalendervenster',
      bibleSubtitle: 'Katholieke Bijbel',
      spiritualitySubtitle: 'Spiritualiteit van de Broeders van Liefde · Rome',
      firstReading: 'Eerste Lezing',
      psalm: 'Antwoordpsalm',
      secondReading: 'Tweede Lezing',
      gospel: 'Heilig Evangelie',
      readChapter: 'Lees hoofdstuk',
      bibleLibrary: 'Bijbelbibliotheek',
      lesson: 'Praktische les voor elke dag',
      prayer: 'Dagelijks Gebed',
      intentionsTitle: 'Persoonlijke Gebedsintenties',
      intentionPlaceholder: 'Bied vandaag een persoonlijke intentie aan...',
      save: 'Opslaan',
    },
    rosary: {
      completed: 'Voltooid',
      stepOf: 'Stap',
      prev: 'Vorige',
      autoPray: 'Auto-bid',
      pause: 'Pauze',
      next: 'Volgende',
      audio: 'Audio',
      save: 'Opslaan',
      restart: 'Rozenkrans herstarten',
      pacePerBead: 'Tempo per kraal:',
      savedNotice: 'Voortgang opgeslagen.',
      tapBeadHint: 'Tik op een kraal of kruis om direct te springen.',
      translating: 'Geheimen vertalen...',
    },
    novena: {
      nineDays: 'Negen dagen van gebed',
      sanctuaryTitle: 'Novenenheiligdom',
      daysSuffix: 'Dagen',
      startNovena: 'Start Novene',
      restart: 'Opnieuw',
      personalIntention: 'Persoonlijke Gebedsintentie',
      intentionPlaceholder: 'Schrijf uw persoonlijke intentie voor deze negen dagen...',
      saveIntention: 'Intentie opslaan',
      scripture: 'Schriftlezing',
      openingPrayer: 'Openingsgebed',
      dailyMeditation: 'Dagelijkse Overweging',
      dayPrayerClosing: 'Daggebed & Slotgebed',
      dayLabel: 'Dag',
      completeDayAdvance: 'Voltooien & Volgende',
      dayCompleted: 'Voltooid',
      previousDay: 'Vorige dag',
      nextDay: 'Volgende dag',
      daysCompleted: 'Dagen voltooid',
      translating: 'Novene vertalen naar het Nederlands...',
    },
    homeClock: {
      todaysReadings: 'Lezingen van vandaag',
      prayRosary: 'Rozenkrans bidden',
      calendar: 'Kalender',
      themesColors: 'Thema’s & Kleuren',
      viewDashboard: 'Dashboard tonen',
    },
  },
  de: {
    header: { bible: 'Bibel', admin: 'Admin', signIn: 'Anmelden', profile: 'Profil', languageMenuTitle: 'Sprache wählen' },
    dock: { home: 'START', calendar: 'KALENDER', rosary: 'ROSENKRANZ', novena: 'NOVENE', articles: 'ARTIKEL', books: 'BÜCHER', triest: 'P.TRIEST', media: 'MEDIEN', settings: 'EINSTELLUNGEN' },
    hero: {
      returnToToday: 'Zurück zu heute',
      homeClockWindow: 'Heilige Uhr',
      themesColors: 'Themen & Farben',
      loadingCelebration: 'Liturgische Feier wird geladen...',
      translating: 'Lesungen und Betrachtung werden ins Deutsche übersetzt...',
    },
    sections: {
      dailyReading: 'TAGESLESUNG',
      dailyReflection: 'TAGESBETRACHTUNG',
      calendarTitle: 'LITURGISCHER KALENDER',
      calendarSubtitle: 'Gregorianischer & katholischer liturgischer Kalender · Heute oder früheres Datum wählen',
      openFloatingCalendar: 'Kalenderfenster öffnen',
      bibleSubtitle: 'Katholische Heilige Schrift',
      spiritualitySubtitle: 'Spiritualität der Brüder der Nächstenliebe · Rom',
      firstReading: 'Erste Lesung',
      psalm: 'Antwortpsalm',
      secondReading: 'Zweite Lesung',
      gospel: 'Heiliges Evangelium',
      readChapter: 'Kapitel lesen',
      bibleLibrary: 'Bibelbibliothek',
      lesson: 'Praktischer Impuls für den Alltag',
      prayer: 'Tagesgebet',
      intentionsTitle: 'Persönliche Gebetsanliegen',
      intentionPlaceholder: 'Ein persönliches Anliegen aufschreiben...',
      save: 'Speichern',
    },
    rosary: {
      completed: 'Abgeschlossen',
      stepOf: 'Schritt',
      prev: 'Zurück',
      autoPray: 'Auto-Gebet',
      pause: 'Pause',
      next: 'Weiter',
      audio: 'Audio',
      save: 'Speichern',
      restart: 'Rosenkranz neu starten',
      pacePerBead: 'Tempo pro Perle:',
      savedNotice: 'Fortschritt gespeichert.',
      tapBeadHint: 'Tippen Sie auf eine Perle oder das Kreuz.',
      translating: 'Betrachtungen werden übersetzt...',
    },
    novena: {
      nineDays: 'Neun Tage des Gebets',
      sanctuaryTitle: 'Novenen-Heiligtum',
      daysSuffix: 'Tage',
      startNovena: 'Novene beginnen',
      restart: 'Neustart',
      personalIntention: 'Persönliches Gebetsanliegen',
      intentionPlaceholder: 'Schreiben Sie Ihr persönliches Anliegen für diese neun Tage...',
      saveIntention: 'Anliegen speichern',
      scripture: 'Heilige Schrift',
      openingPrayer: 'Eröffnungsgebet',
      dailyMeditation: 'Tagesbetrachtung',
      dayPrayerClosing: 'Tagesgebet & Schlussgebet',
      dayLabel: 'Tag',
      completeDayAdvance: 'Abschließen & Weiter',
      dayCompleted: 'Abgeschlossen',
      previousDay: 'Vorheriger Tag',
      nextDay: 'Nächster Tag',
      daysCompleted: 'Tage abgeschlossen',
      translating: 'Novene wird ins Deutsche übersetzt...',
    },
    homeClock: {
      todaysReadings: 'Heutige Lesungen',
      prayRosary: 'Rosenkranz beten',
      calendar: 'Kalender',
      themesColors: 'Themen & Farben',
      viewDashboard: 'Übersicht zeigen',
    },
  },
  es: {
    header: { bible: 'Biblia', admin: 'Admin', signIn: 'Acceder', profile: 'Perfil', languageMenuTitle: 'Elegir idioma' },
    dock: { home: 'INICIO', calendar: 'CALENDARIO', rosary: 'ROSARIO', novena: 'NOVENA', articles: 'ARTÍCULOS', books: 'LIBROS', triest: 'P.TRIEST', media: 'MEDIOS', settings: 'AJUSTES' },
    hero: {
      returnToToday: 'Volver a hoy',
      homeClockWindow: 'Reloj Sagrado',
      themesColors: 'Temas y Colores',
      loadingCelebration: 'Cargando celebración litúrgica...',
      translating: 'Traduciendo lecturas y reflexión al español...',
    },
    sections: {
      dailyReading: 'LECTURA DIARIA',
      dailyReflection: 'REFLEXIÓN DIARIA',
      calendarTitle: 'CALENDARIO LITÚRGICO',
      calendarSubtitle: 'Calendario gregoriano y litúrgico católico · Elige hoy o cualquier fecha anterior',
      openFloatingCalendar: 'Abrir calendario',
      bibleSubtitle: 'Sagrada Biblia Católica',
      spiritualitySubtitle: 'Espiritualidad de los Hermanos de la Caridad · Roma',
      firstReading: 'Primera Lectura',
      psalm: 'Salmo Responsorial',
      secondReading: 'Segunda Lectura',
      gospel: 'Santo Evangelio',
      readChapter: 'Leer capítulo',
      bibleLibrary: 'Biblioteca Bíblica',
      lesson: 'Lección práctica para la vida diaria',
      prayer: 'Oración del día',
      intentionsTitle: 'Intenciones personales de oración',
      intentionPlaceholder: 'Ofrece una intención personal hoy...',
      save: 'Guardar',
    },
    rosary: {
      completed: 'Completados',
      stepOf: 'Paso',
      prev: 'Ant.',
      autoPray: 'Auto-orar',
      pause: 'Pausa',
      next: 'Sig.',
      audio: 'Audio',
      save: 'Guardar',
      restart: 'Reiniciar Rosario',
      pacePerBead: 'Ritmo por cuenta:',
      savedNotice: 'Progreso del Rosario guardado.',
      tapBeadHint: 'Toca cualquier cuenta o la cruz para saltar.',
      translating: 'Traduciendo misterios...',
    },
    novena: {
      nineDays: 'Nueve días de oración',
      sanctuaryTitle: 'Santuario de Novenas',
      daysSuffix: 'Días',
      startNovena: 'Iniciar Novena',
      restart: 'Reiniciar',
      personalIntention: 'Intención personal de oración',
      intentionPlaceholder: 'Escribe tu intención personal para estos nueve días...',
      saveIntention: 'Guardar intención',
      scripture: 'Sagrada Escritura',
      openingPrayer: 'Oración inicial',
      dailyMeditation: 'Meditación diaria',
      dayPrayerClosing: 'Oración del día y conclusión',
      dayLabel: 'Día',
      completeDayAdvance: 'Completar y avanzar',
      dayCompleted: 'Completado',
      previousDay: 'Día anterior',
      nextDay: 'Día siguiente',
      daysCompleted: 'Días completados',
      translating: 'Traduciendo la novena al español...',
    },
    homeClock: {
      todaysReadings: 'Lecturas de hoy',
      prayRosary: 'Rezar Rosario',
      calendar: 'Calendario',
      themesColors: 'Temas y Colores',
      viewDashboard: 'Ver panel',
    },
  },
};

export function getTranslations(lang?: AppLanguage): AppTranslationBundle {
  if (lang && APP_TRANSLATIONS[lang]) {
    return APP_TRANSLATIONS[lang];
  }
  return APP_TRANSLATIONS.en;
}

export function getRosaryPrayers(lang?: AppLanguage): TraditionalRosaryPrayers {
  if (lang && TRADITIONAL_ROSARY_PRAYERS[lang]) {
    return TRADITIONAL_ROSARY_PRAYERS[lang];
  }
  return TRADITIONAL_ROSARY_PRAYERS.en;
}
