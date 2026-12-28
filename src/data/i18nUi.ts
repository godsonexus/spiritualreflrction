import { AppLanguage, DateDisplayStyle, WindowId } from '../types/calender';

export interface MenuEntryText {
  label: string;
  sub: string;
}

export interface UiTextBundle {
  headerExtras: {
    languageButton: string;
    moreOptions: string;
    sanctuaryMenu: string;
    edit: string;
    restore: string;
    developedBy: string;
    retryTranslation: string;
    translationFailed: string;
  };
  dateStyles: Record<DateDisplayStyle, string>;
  cycleLabel: string;
  yearLabel: string;
  common: {
    listen: string;
    stop: string;
    copy: string;
    copied: string;
    share: string;
    download: string;
    close: string;
    cancel: string;
    save: string;
    saving: string;
    search: string;
    all: string;
    translating: string;
    today: string;
    loading: string;
    delete: string;
    email: string;
    back: string;
  };
  windowTitles: Record<WindowId, string>;
  menu: {
    shares: MenuEntryText;
    download: MenuEntryText;
    gallery: MenuEntryText;
    theme: MenuEntryText;
    clockStyle: MenuEntryText;
    dateStyle: MenuEntryText;
    prayers: MenuEntryText;
    commonPrayers: MenuEntryText;
    changeFont: MenuEntryText;
    articleFont: MenuEntryText;
    articleLanguages: MenuEntryText;
    stockman: MenuEntryText;
    triest: MenuEntryText;
    brothers: MenuEntryText;
    soundMode: MenuEntryText;
    bibleVersion: MenuEntryText;
    magazine: MenuEntryText;
  };
  calendar: {
    addEvent: string;
    eventFor: string;
    titlePlaceholder: string;
    notesPlaceholder: string;
    saveEvent: string;
    scheduledOn: string;
    ordinaryTime: string;
    adventLent: string;
    solemnityFeast: string;
    martyrsPentecost: string;
    hint: string;
    personalDevotion: string;
    reminder: string;
    futureLocked: string;
  };
  bible: {
    readerTab: string;
    searchTab: string;
    savedTab: string;
    searchPlaceholder: string;
    all73: string;
    old46: string;
    new27: string;
    filterBooks: string;
    chapter: string;
    bookmark: string;
    bookmarks: string;
    favorites: string;
    history: string;
    noEntries: string;
    searchResultsFor: string;
    searching: string;
    verses: string;
    searchEmpty: string;
    translatingChapter: string;
  };
  prayers: {
    commonTitle: string;
    allTitle: string;
    subtitle: string;
    commonTab: string;
    allTab: string;
    addPrayer: string;
    searchPlaceholder: string;
    allCategories: string;
    empty: string;
    translate: string;
    translating: string;
  };
  gallery: {
    heading: string;
    subtitle: string;
    manage: string;
    allArtwork: string;
    setBackground: string;
    setAsAppBackground: string;
    activeBackdrop: string;
  };
  triest: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    adminAdd: string;
    adminCurate: string;
    biographyTab: string;
    writingsTab: string;
    prayersTab: string;
    empty: string;
    biographyBadge: string;
    writingBadge: string;
    prayerBadge: string;
    adminArchiveBadge: string;
  };
  stockman: {
    badge: string;
    subtitle: string;
    listenBio: string;
    stopReading: string;
    born: string;
    generalate: string;
    academic: string;
    healthcare: string;
    chronology: string;
    themes: string;
    readOnlyNote: string;
  };
  brothers: {
    eyebrow: string;
    founderBtn: string;
    stockmanBtn: string;
    foundationHeading: string;
    generalateHeading: string;
    pillarsHeading: string;
    feastsHeading: string;
    viewCalendar: string;
    emptyFeasts: string;
  };
  magazine: {
    fontAndLang: string;
    publishIssue: string;
    backToMagazine: string;
    leadCoverEssay: string;
    editorialForeword: string;
    featuredColumns: string;
    articlesHub: string;
    readFeature: string;
    emptyColumns: string;
  };
  share: {
    heading: string;
    subtitle: string;
    readingsTitle: string;
    readingsDesc: string;
    reflectionTitle: string;
    reflectionDesc: string;
    quoteTitle: string;
    quoteDesc: string;
    inviteTitle: string;
    inviteDesc: string;
  };
  download: {
    heading: string;
    subtitle: string;
    txtTitle: string;
    txtDesc: string;
    txtBtn: string;
    folioTitle: string;
    folioDesc: string;
    folioBtn: string;
    prayersTitle: string;
    prayersDesc: string;
    prayersBtn: string;
    printTitle: string;
    printDesc: string;
    printBtn: string;
  };
  settings: {
    articleLangLabel: string;
    primaryLangLabel: string;
    clockHeading: string;
    clockSubtitle: string;
  };
  auth: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    point1: string;
    point2: string;
    point3: string;
    quote: string;
    quoteSource: string;
    signInTab: string;
    signUpTab: string;
    resetTab: string;
    continueGoogle: string;
    orEmail: string;
    fullName: string;
    emailAddress: string;
    password: string;
    confirmPassword: string;
    forgotPassword: string;
    signInEmail: string;
    createAccountEmail: string;
    sendResetLink: string;
    continueToCalendar: string;
    signOut: string;
    verified: string;
    pendingVerification: string;
    refreshVerified: string;
    resendVerification: string;
  };
}

const EN: UiTextBundle = {
  headerExtras: {
    languageButton: 'Language',
    moreOptions: 'More Options',
    sanctuaryMenu: 'Sanctuary Menu',
    edit: 'Edit',
    restore: 'Restore',
    developedBy: 'developed by',
    retryTranslation: 'Retry Translation',
    translationFailed: 'Translation unavailable right now',
  },
  dateStyles: {
    editorial: 'Editorial',
    horology: 'Watch',
    roman: 'Roman',
    framed: 'Plaque',
    minimal: 'Minimal',
  },
  cycleLabel: 'Cycle',
  yearLabel: 'Year',
  common: {
    listen: 'Listen',
    stop: 'Stop',
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share',
    download: 'Download',
    close: 'Close',
    cancel: 'Cancel',
    save: 'Save',
    saving: 'Saving...',
    search: 'Search',
    all: 'All',
    translating: 'Translating...',
    today: 'Today',
    loading: 'Loading...',
    delete: 'Delete',
    email: 'Email',
    back: 'Back',
  },
  windowTitles: {
    home: 'Home Clock & Sanctuary',
    calendar: 'Monthly Liturgical Calendar',
    triest365: '365 · Fr Triest Daily Words',
    rosary: 'Holy Rosary Center',
    novena: 'Sacred Novena Center',
    articles: 'Pastoral Articles',
    bible: 'Catholic Bible Library (73 Books)',
    settings: 'Preferences & Appearance',
    admin: 'Administrator Dashboard',
    prayers: 'Catholic Prayers Treasury',
    gallery: 'Sacred Gallery',
    stockman: 'Bro. René Stockman',
    books: 'Books · Bro. René Stockman',
    triest: 'Venerable Fr. Peter Joseph Triest',
    brothers: 'Brothers of Charity',
    magazine: 'Deus Caritas Est Magazine',
    share: 'Share Spiritual Treasures',
    download: 'Download Offline Devotionals',
    auth: 'Sign In · Spiritual Calendar',
    media: 'Media Studio · Videos, Reels & Photos',
  },
  menu: {
    shares: { label: 'Shares', sub: 'Share readings, reflection & link' },
    download: { label: 'Download', sub: 'Export readings, prayers & folio' },
    gallery: { label: 'Gallery', sub: 'Sacred art & chapel photos' },
    theme: { label: 'Theme', sub: 'Color palettes & backdrops' },
    clockStyle: { label: 'Clock Style', sub: 'Dial finish, numerals & seconds' },
    dateStyle: { label: 'Date Style', sub: 'Editorial, Horology & Roman hero' },
    prayers: { label: 'Prayers', sub: 'Full prayer treasury & devotionals' },
    commonPrayers: { label: 'Common Prayers', sub: 'Essential traditional Catholic prayers' },
    changeFont: { label: 'Change Font', sub: 'App typography & reading scale' },
    articleFont: { label: 'Article Font', sub: 'Editorial typeface for articles' },
    articleLanguages: { label: 'Article Languages', sub: 'Reading & translation language' },
    stockman: { label: 'René Stockman', sub: 'Wikipedia biography & profile' },
    triest: { label: 'Fr Triest', sub: 'Writings, biography & prayers' },
    brothers: { label: 'Brothers of Charity', sub: 'Charism, history & Rome mission' },
    soundMode: { label: 'Sound Mode', sub: 'Chimes, voice prayers & silence' },
    bibleVersion: { label: 'Bible Version', sub: 'DRB, RSV-CE, NABRE, JB & Vulgate' },
    magazine: { label: 'Magazine', sub: 'Deus Caritas Est spiritual magazine' },
  },
  calendar: {
    addEvent: 'Add Spiritual Event',
    eventFor: 'Personal Spiritual Event for',
    titlePlaceholder: 'e.g., First Friday Adoration or Family Rosary',
    notesPlaceholder: 'Optional intention or reflection notes...',
    saveEvent: 'Save Event',
    scheduledOn: 'Scheduled on',
    ordinaryTime: 'Ordinary Time',
    adventLent: 'Advent / Lent',
    solemnityFeast: 'Solemnity / Feast',
    martyrsPentecost: 'Martyrs / Pentecost',
    hint: 'Select today or any previous date · Future dates locked',
    personalDevotion: 'Personal devotion',
    reminder: 'Reminder',
    futureLocked: 'Future months are locked',
  },
  bible: {
    readerTab: '73-Book Reader',
    searchTab: 'Keyword Search',
    savedTab: 'Bookmarks & History',
    searchPlaceholder: 'Search Scripture (e.g., charity, shepherd, mercy)...',
    all73: 'All 73',
    old46: 'Old (46)',
    new27: 'New (27)',
    filterBooks: 'Filter book name...',
    chapter: 'Chapter',
    bookmark: 'Bookmark',
    bookmarks: 'Bookmarks',
    favorites: 'Favorite Passages',
    history: 'Reading History',
    noEntries: 'No entries saved yet.',
    searchResultsFor: 'Search Results',
    searching: 'Searching...',
    verses: 'verses',
    searchEmpty: 'Enter a word or phrase above to search all 73 Catholic Bible books.',
    translatingChapter: 'Translating Scripture chapter...',
  },
  prayers: {
    commonTitle: 'Common Catholic Prayers',
    allTitle: 'Catholic Prayers Treasury',
    subtitle: 'Traditional devotions of the Church and prayers curated for daily sanctification',
    commonTab: 'Common Prayers',
    allTab: 'All Prayers',
    addPrayer: 'Add Prayer',
    searchPlaceholder: 'Search prayers (e.g., Our Father, Angelus, Grace, Peace)...',
    allCategories: 'All Categories',
    empty: 'No prayers matched your filter.',
    translate: 'Translate',
    translating: 'Translating...',
  },
  gallery: {
    heading: 'Sacred Art & Cloister Gallery',
    subtitle: 'Devotional icons, Roman sanctuaries, and congregation photography — view, download, or set as app backdrop',
    manage: 'Manage Gallery',
    allArtwork: 'All Artwork',
    setBackground: 'Set Background',
    setAsAppBackground: 'Set as App Background',
    activeBackdrop: 'Active Backdrop',
  },
  triest: {
    eyebrow: 'Venerable Founder · Brothers of Charity (1760–1836)',
    heading: 'Fr. Peter Joseph Triest',
    subtitle: 'Explore the biography, spiritual writings, and prayers of Father Triest—enriched directly by administrator archives.',
    adminAdd: 'Add Writings / Bio / Prayers',
    adminCurate: 'Admin Curate Fr. Triest',
    biographyTab: 'Biography',
    writingsTab: 'Writings',
    prayersTab: 'Prayers',
    empty: 'No entries available yet. Administrators can publish new entries from the Admin Panel.',
    biographyBadge: 'Biography',
    writingBadge: 'Spiritual Writing',
    prayerBadge: 'Prayer & Devotion',
    adminArchiveBadge: 'Admin Archive',
  },
  stockman: {
    badge: 'Wikipedia Biographical Reference',
    subtitle: 'Assenede · Ghent · KU Leuven · Rome',
    listenBio: 'Listen Biography',
    stopReading: 'Stop Reading',
    born: 'Born',
    generalate: 'Generalate Mandate',
    academic: 'Academic Formation',
    healthcare: 'Healthcare Service',
    chronology: 'Life Chronology',
    themes: 'Themes & Writings',
    readOnlyNote: 'Curated biographical summary based on public encyclopedic records (read-only).',
  },
  brothers: {
    eyebrow: 'Catholic Pontifical Congregation · Rome Generalate',
    founderBtn: 'Founder: Fr. Peter Joseph Triest',
    stockmanBtn: 'Bro. René Stockman',
    foundationHeading: 'Historical Foundation',
    generalateHeading: 'Rome Generalate',
    pillarsHeading: 'Apostolate & Charism Worldwide',
    feastsHeading: 'Brothers of Charity · Scheduled Feasts',
    viewCalendar: 'View Full Calendar',
    emptyFeasts: 'December 28 marks Foundation Day (1807), and June 24 commemorates Venerable Fr. Peter Joseph Triest.',
  },
  magazine: {
    fontAndLang: 'Font & Language',
    publishIssue: 'Publish Issue',
    backToMagazine: 'Back to Magazine',
    leadCoverEssay: 'Lead Cover Essay',
    editorialForeword: 'Editorial Foreword',
    featuredColumns: 'Featured Columns',
    articlesHub: 'Articles Hub',
    readFeature: 'Read Feature',
    emptyColumns: 'Admin-published articles automatically appear here as secondary magazine features.',
  },
  share: {
    heading: 'Share Spiritual Treasures',
    subtitle: 'Send today’s Mass readings, reflection, spiritual quote, or app link with family and parish groups',
    readingsTitle: 'Today’s Catholic Readings',
    readingsDesc: 'Daily Mass Scripture & Psalm',
    reflectionTitle: 'Today’s Spiritual Reflection & Prayer',
    reflectionDesc: 'Daily Catholic Meditation',
    quoteTitle: 'Congregation Spiritual Quote',
    quoteDesc: 'Share the Brothers of Charity daily spiritual motto',
    inviteTitle: 'Invite Friends to Spiritual Calendar',
    inviteDesc: 'Share direct link to the Daily Catholic Spiritual Companion',
  },
  download: {
    heading: 'Download Offline Devotionals',
    subtitle: 'Save today’s readings, printable liturgical booklets, or common prayers for offline prayer and chapel use',
    txtTitle: 'Today’s Readings & Reflection',
    txtDesc: 'Includes First Reading, Responsorial Psalm, Gospel, Reflection, and Closing Prayer.',
    txtBtn: 'Download .TXT',
    folioTitle: 'Printable Sacred Folio',
    folioDesc: 'Beautifully typeset offline reading sheet ready for printing or tablet reading.',
    folioBtn: 'Download Booklet',
    prayersTitle: 'Common Catholic Prayers',
    prayersDesc: 'Complete offline collection of 15 foundational daily prayers of the Church.',
    prayersBtn: 'Download Prayers',
    printTitle: 'Print Current Sanctuary Page',
    printDesc: 'Open your device’s print dialog to save as PDF or print directly.',
    printBtn: 'Print / Save PDF',
  },
  settings: {
    articleLangLabel: 'Article & Magazine Reading Language',
    primaryLangLabel: 'Primary App & Liturgy Language',
    clockHeading: 'Clock Style & Watch Preferences',
    clockSubtitle: 'Customize the Deus Caritas Est watch dial finish, numeral style, and digital format.',
  },
  auth: {
    eyebrow: 'Spiritual Calendar · Account',
    heading: 'Enter Your Sanctuary',
    subtitle: 'Sign in with your email and password or continue with Google to preserve your daily prayer life across every device.',
    point1: 'Synchronize personal calendar feasts, intentions, and daily reading notes',
    point2: 'Save Holy Rosary bead progress and nine-day Novena milestones',
    point3: 'Join reflections, bookmark Bible verses, and keep preferences',
    quote: '“Come to me, all you who labor and are burdened, and I will give you rest.”',
    quoteSource: 'Gospel of Matthew 11:28',
    signInTab: 'Sign In',
    signUpTab: 'Create Account',
    resetTab: 'Reset Password',
    continueGoogle: 'Continue with Google Account',
    orEmail: 'or use email & password',
    fullName: 'Full Name',
    emailAddress: 'Email Address',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    forgotPassword: 'Forgot password?',
    signInEmail: 'Sign In with Email',
    createAccountEmail: 'Create Account with Email',
    sendResetLink: 'Send Password Reset Link',
    continueToCalendar: 'Continue to Calendar',
    signOut: 'Sign Out',
    verified: 'Verified',
    pendingVerification: 'Verification pending',
    refreshVerified: "I've Verified — Refresh",
    resendVerification: 'Resend Verification Email',
  },
};

const FR: UiTextBundle = {
  headerExtras: {
    languageButton: 'Langue',
    moreOptions: 'Plus d’options',
    sanctuaryMenu: 'Menu du Sanctuaire',
    edit: 'Modifier',
    restore: 'Restaurer',
    developedBy: 'développé par',
    retryTranslation: 'Réessayer la traduction',
    translationFailed: 'Traduction temporairement indisponible',
  },
  dateStyles: { editorial: 'Éditorial', horology: 'Horloge', roman: 'Romain', framed: 'Plaque', minimal: 'Minimal' },
  cycleLabel: 'Cycle',
  yearLabel: 'Année',
  common: {
    listen: 'Écouter', stop: 'Arrêter', copy: 'Copier', copied: 'Copié', share: 'Partager',
    download: 'Télécharger', close: 'Fermer', cancel: 'Annuler', save: 'Enregistrer', saving: 'Enregistrement...',
    search: 'Rechercher', all: 'Tous', translating: 'Traduction...', today: 'Aujourd’hui', loading: 'Chargement...',
    delete: 'Supprimer', email: 'E-mail', back: 'Retour',
  },
  windowTitles: {
    home: 'Horloge & Sanctuaire', calendar: 'Calendrier Liturgique Mensuel', triest365: '365 · Paroles quotidiennes du P. Triest', rosary: 'Centre du Saint Rosaire',
    novena: 'Centre des Neuvaines', articles: 'Articles Pastoraux', bible: 'Bible Catholique (73 Livres)',
    settings: 'Préférences & Apparence', admin: 'Tableau d’Administration', prayers: 'Trésor des Prières Catholiques',
    gallery: 'Galerie Sacrée', stockman: 'Rév. Frère René Stockman', books: 'Livres · Fr. René Stockman', triest: 'Vén. P. Pierre-Joseph Triest',
    brothers: 'Frères de la Charité', magazine: 'Revue Deus Caritas Est', share: 'Partager les Trésors Spirituels',
    download: 'Télécharger les Dévotions', auth: 'Connexion · Calendrier Spirituel', media: 'Studio Médias · Vidéos, Reels & Photos',
  },
  menu: {
    shares: { label: 'Partager', sub: 'Partager lectures, réflexion & lien' },
    download: { label: 'Télécharger', sub: 'Exporter lectures, prières & livret' },
    gallery: { label: 'Galerie', sub: 'Art sacré & photos de chapelles' },
    theme: { label: 'Thème', sub: 'Palettes de couleurs & fonds' },
    clockStyle: { label: 'Style d’horloge', sub: 'Cadran, chiffres & trotteuse' },
    dateStyle: { label: 'Style de date', sub: 'Éditorial, Horlogerie & Romain' },
    prayers: { label: 'Prières', sub: 'Trésor complet des prières' },
    commonPrayers: { label: 'Prières courantes', sub: 'Prières catholiques traditionnelles' },
    changeFont: { label: 'Police de l’app', sub: 'Typographie & taille du texte' },
    articleFont: { label: 'Police d’article', sub: 'Typographie éditoriale des articles' },
    articleLanguages: { label: 'Langue des articles', sub: 'Langue de lecture & traduction' },
    stockman: { label: 'René Stockman', sub: 'Biographie Wikipédia & profil' },
    triest: { label: 'P. Triest', sub: 'Écrits, biographie & prières' },
    brothers: { label: 'Frères de la Charité', sub: 'Charisme, histoire & mission à Rome' },
    soundMode: { label: 'Mode sonore', sub: 'Cloches, voix & silence' },
    bibleVersion: { label: 'Version de la Bible', sub: 'DRB, RSV-CE, NABRE, JB & Vulgate' },
    magazine: { label: 'Magazine', sub: 'Revue spirituelle Deus Caritas Est' },
  },
  calendar: {
    addEvent: 'Ajouter un événement', eventFor: 'Événement spirituel personnel pour',
    titlePlaceholder: 'ex. Adoration du premier vendredi ou Rosaire familial',
    notesPlaceholder: 'Intention ou notes de réflexion...', saveEvent: 'Enregistrer',
    scheduledOn: 'Prévu le', ordinaryTime: 'Temps Ordinaire', adventLent: 'Avent / Carême',
    solemnityFeast: 'Solennité / Fête', martyrsPentecost: 'Martyrs / Pentecôte',
    hint: 'Sélectionnez aujourd’hui ou une date antérieure · Dates futures verrouillées',
    personalDevotion: 'Dévotion personnelle', reminder: 'Rappel', futureLocked: 'Les mois futurs sont verrouillés',
  },
  bible: {
    readerTab: 'Lecteur (73 livres)', searchTab: 'Recherche', savedTab: 'Signets & Historique',
    searchPlaceholder: 'Rechercher dans l’Écriture (ex. charité, berger, miséricorde)...',
    all73: 'Tous (73)', old46: 'Ancien (46)', new27: 'Nouveau (27)', filterBooks: 'Filtrer un livre...',
    chapter: 'Chapitre', bookmark: 'Marquer', bookmarks: 'Signets', favorites: 'Passages favoris',
    history: 'Historique de lecture', noEntries: 'Aucune entrée enregistrée.', searchResultsFor: 'Résultats pour',
    searching: 'Recherche...', verses: 'versets', searchEmpty: 'Saisissez un mot pour rechercher dans les 73 livres de la Bible catholique.',
    translatingChapter: 'Traduction du chapitre biblique...',
  },
  prayers: {
    commonTitle: 'Prières Catholiques Courantes', allTitle: 'Trésor des Prières Catholiques',
    subtitle: 'Dévotions traditionnelles de l’Église et prières pour la sanctification quotidienne',
    commonTab: 'Prières courantes', allTab: 'Toutes les prières', addPrayer: 'Ajouter une prière',
    searchPlaceholder: 'Rechercher une prière (ex. Notre Père, Angélus, Paix)...',
    allCategories: 'Toutes les catégories', empty: 'Aucune prière ne correspond à votre filtre.',
    translate: 'Traduire', translating: 'Traduction...',
  },
  gallery: {
    heading: 'Galerie d’Art Sacré & Cloître',
    subtitle: 'Icônes, sanctuaires romains et photographies — consulter, télécharger ou définir en fond',
    manage: 'Gérer la galerie', allArtwork: 'Toutes les œuvres', setBackground: 'Définir en fond',
    setAsAppBackground: 'Définir comme arrière-plan', activeBackdrop: 'Arrière-plan actif',
  },
  triest: {
    eyebrow: 'Vénérable Fondateur · Frères de la Charité (1760–1836)',
    heading: 'P. Pierre-Joseph Triest',
    subtitle: 'Découvrez la biographie, les écrits spirituels et les prières du Père Triest.',
    adminAdd: 'Ajouter écrits / bio / prières', adminCurate: 'Administration P. Triest',
    biographyTab: 'Biographie', writingsTab: 'Écrits', prayersTab: 'Prières',
    empty: 'Aucune entrée pour le moment. Les administrateurs peuvent publier du contenu.',
    biographyBadge: 'Biographie', writingBadge: 'Écrit Spirituel', prayerBadge: 'Prière & Dévotion', adminArchiveBadge: 'Archives Admin',
  },
  stockman: {
    badge: 'Référence biographique Wikipédia', subtitle: 'Assenede · Gand · KU Leuven · Rome',
    listenBio: 'Écouter la biographie', stopReading: 'Arrêter la lecture', born: 'Né le',
    generalate: 'Mandat général', academic: 'Formation académique', healthcare: 'Service de santé',
    chronology: 'Chronologie', themes: 'Thèmes & Écrits', readOnlyNote: 'Résumé biographique issu des archives encyclopédiques publiques.',
  },
  brothers: {
    eyebrow: 'Congrégation Pontificale · Maison Généralice de Rome',
    founderBtn: 'Fondateur : P. Pierre-Joseph Triest', stockmanBtn: 'Rév. Frère René Stockman',
    foundationHeading: 'Fondation Historique', generalateHeading: 'Maison Généralice à Rome',
    pillarsHeading: 'Apostolat & Charisme dans le Monde', feastsHeading: 'Frères de la Charité · Fêtes prévues',
    viewCalendar: 'Voir le calendrier complet',
    emptyFeasts: 'Le 28 décembre marque la fondation (1807) et le 24 juin commémore le Vénérable P. Triest.',
  },
  magazine: {
    fontAndLang: 'Police & Langue', publishIssue: 'Publier un numéro', backToMagazine: 'Retour à la revue',
    leadCoverEssay: 'Article de couverture', editorialForeword: 'Éditorial', featuredColumns: 'Chroniques',
    articlesHub: 'Espace Articles', readFeature: 'Lire la chronique',
    emptyColumns: 'Les articles publiés par l’administrateur apparaissent ici automatiquement.',
  },
  share: {
    heading: 'Partager les Trésors Spirituels',
    subtitle: 'Partagez les lectures du jour, la réflexion, la citation ou le lien de l’application',
    readingsTitle: 'Lectures catholiques du jour', readingsDesc: 'Écriture et Psaume de la messe du jour',
    reflectionTitle: 'Réflexion & Prière du jour', reflectionDesc: 'Méditation catholique quotidienne',
    quoteTitle: 'Citation spirituelle de la Congrégation', quoteDesc: 'Devise spirituelle des Frères de la Charité',
    inviteTitle: 'Inviter des proches', inviteDesc: 'Partager le lien vers Calendrier Spirituel',
  },
  download: {
    heading: 'Télécharger les Dévotions Hors-Ligne',
    subtitle: 'Enregistrez les lectures, le livret imprimable ou les prières courantes pour la prière hors-ligne',
    txtTitle: 'Lectures & Réflexion du jour', txtDesc: 'Première lecture, Psaume, Évangile, Réflexion et Prière finale.', txtBtn: 'Télécharger .TXT',
    folioTitle: 'Livret sacré imprimable', folioDesc: 'Feuille de lecture élégante prête pour impression ou tablette.', folioBtn: 'Télécharger le livret',
    prayersTitle: 'Prières catholiques courantes', prayersDesc: 'Collection hors-ligne des 15 prières essentielles de l’Église.', prayersBtn: 'Télécharger les prières',
    printTitle: 'Imprimer / Enregistrer PDF', printDesc: 'Ouvrir l’impression pour sauvegarder en PDF ou imprimer.', printBtn: 'Imprimer / PDF',
  },
  settings: {
    articleLangLabel: 'Langue des articles & du magazine',
    primaryLangLabel: 'Langue principale & liturgie',
    clockHeading: 'Style d’horloge & préférences',
    clockSubtitle: 'Personnalisez le cadran Deus Caritas Est, les chiffres et le format numérique.',
  },
  auth: {
    eyebrow: 'Calendrier Spirituel · Compte', heading: 'Entrez dans votre Sanctuaire',
    subtitle: 'Connectez-vous par e-mail ou avec Google pour synchroniser votre vie de prière.',
    point1: 'Synchroniser vos fêtes, intentions et notes de lecture',
    point2: 'Sauvegarder votre avancée du Rosaire et des Neuvaines',
    point3: 'Participer aux réflexions et enregistrer vos versets favoris',
    quote: '« Venez à moi, vous tous qui peinez sous le poids du fardeau, et moi, je vous procurerai le repos. »',
    quoteSource: 'Évangile selon saint Matthieu 11, 28',
    signInTab: 'Connexion', signUpTab: 'Créer un compte', resetTab: 'Mot de passe',
    continueGoogle: 'Continuer avec Google', orEmail: 'ou par e-mail et mot de passe',
    fullName: 'Nom complet', emailAddress: 'Adresse e-mail', password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe', forgotPassword: 'Mot de passe oublié ?',
    signInEmail: 'Se connecter par e-mail', createAccountEmail: 'Créer le compte',
    sendResetLink: 'Envoyer le lien', continueToCalendar: 'Continuer vers le calendrier',
    signOut: 'Déconnexion', verified: 'Vérifié', pendingVerification: 'Vérification en attente',
    refreshVerified: 'J’ai vérifié — Actualiser', resendVerification: 'Renvoyer l’e-mail',
  },
};

const IT: UiTextBundle = {
  ...EN,
  headerExtras: { languageButton: 'Lingua', moreOptions: 'Altre opzioni', sanctuaryMenu: 'Menu del Santuario', edit: 'Modifica', restore: 'Ripristina', developedBy: 'sviluppato da', retryTranslation: 'Riprova traduzione', translationFailed: 'Traduzione non disponibile ora' },
  dateStyles: { editorial: 'Editoriale', horology: 'Orologio', roman: 'Romano', framed: 'Targa', minimal: 'Minimale' },
  cycleLabel: 'Ciclo', yearLabel: 'Anno',
  common: { ...EN.common, listen: 'Ascolta', stop: 'Ferma', copy: 'Copia', copied: 'Copiato', share: 'Condividi', download: 'Scarica', close: 'Chiudi', cancel: 'Annulla', save: 'Salva', saving: 'Salvataggio...', search: 'Cerca', all: 'Tutti', translating: 'Traduzione...', today: 'Oggi', loading: 'Caricamento...', delete: 'Elimina', email: 'Email', back: 'Indietro' },
  windowTitles: { home: 'Orologio e Santuario', calendar: 'Calendario Liturgico Mensile', triest365: '365 · Parole quotidiane di P. Triest', rosary: 'Centro del Santo Rosario', novena: 'Centro delle Novene', articles: 'Articoli Pastorali', bible: 'Bibbia Cattolica (73 Libri)', settings: 'Preferenze e Aspetto', admin: 'Pannello Amministratore', prayers: 'Tesoro delle Preghiere', gallery: 'Galleria Sacra', stockman: 'Rev. Fr. René Stockman', books: 'Libri · Fr. René Stockman', triest: 'Ven. P. Pietro Giuseppe Triest', brothers: 'Fratelli della Carità', magazine: 'Rivista Deus Caritas Est', share: 'Condividi Tesori Spirituali', download: 'Scarica Devozionali', auth: 'Accedi · Calendario Spirituale', media: 'Media Studio · Video, Reel & Foto' },
  menu: {
    shares: { label: 'Condividi', sub: 'Letture, riflessione e link' },
    download: { label: 'Scarica', sub: 'Esporta letture, preghiere e libretto' },
    gallery: { label: 'Galleria', sub: 'Arte sacra e cappelle' },
    theme: { label: 'Tema', sub: 'Palette colori e sfondi' },
    clockStyle: { label: 'Stile orologio', sub: 'Quadrante, numeri e secondi' },
    dateStyle: { label: 'Stile data', sub: 'Editoriale, Orologio e Romano' },
    prayers: { label: 'Preghiere', sub: 'Raccolta completa di preghiere' },
    commonPrayers: { label: 'Preghiere comuni', sub: 'Preghiere cattoliche tradizionali' },
    changeFont: { label: 'Carattere app', sub: 'Tipografia e dimensione testo' },
    articleFont: { label: 'Carattere articoli', sub: 'Stile editoriale articoli' },
    articleLanguages: { label: 'Lingua articoli', sub: 'Lingua di lettura e traduzione' },
    stockman: { label: 'René Stockman', sub: 'Biografia Wikipedia e profilo' },
    triest: { label: 'P. Triest', sub: 'Scritti, biografia e preghiere' },
    brothers: { label: 'Fratelli della Carità', sub: 'Carisma, storia e missione a Roma' },
    soundMode: { label: 'Modalità audio', sub: 'Campane, voce e silenzio' },
    bibleVersion: { label: 'Versione Bibbia', sub: 'DRB, RSV-CE, NABRE, JB e Vulgata' },
    magazine: { label: 'Rivista', sub: 'Rivista spirituale Deus Caritas Est' },
  },
  calendar: { ...EN.calendar, addEvent: 'Aggiungi evento', eventFor: 'Evento spirituale personale per', saveEvent: 'Salva evento', scheduledOn: 'In programma il', ordinaryTime: 'Tempo Ordinario', adventLent: 'Avvento / Quaresima', solemnityFeast: 'Solennità / Festa', martyrsPentecost: 'Martiri / Pentecoste', hint: 'Seleziona oggi o una data precedente · Date future bloccate', personalDevotion: 'Devozione personale', reminder: 'Promemoria', futureLocked: 'I mesi futuri sono bloccati' },
  bible: { ...EN.bible, readerTab: 'Lettore (73 libri)', searchTab: 'Ricerca', savedTab: 'Segnalibri e Cronologia', all73: 'Tutti 73', old46: 'Antico (46)', new27: 'Nuovo (27)', chapter: 'Capitolo', bookmark: 'Segnalibro', bookmarks: 'Segnalibri', favorites: 'Brani preferiti', history: 'Cronologia', translatingChapter: 'Traduzione del capitolo biblico...' },
  prayers: { ...EN.prayers, commonTitle: 'Preghiere Cattoliche Comuni', allTitle: 'Tesoro delle Preghiere Cattoliche', commonTab: 'Preghiere comuni', allTab: 'Tutte le preghiere', addPrayer: 'Aggiungi preghiera', allCategories: 'Tutte le categorie', translate: 'Traduci', translating: 'Traduzione...' },
  gallery: { ...EN.gallery, heading: 'Galleria d’Arte Sacra', manage: 'Gestisci galleria', allArtwork: 'Tutte le opere', setBackground: 'Imposta sfondo', setAsAppBackground: 'Imposta come sfondo', activeBackdrop: 'Sfondo attivo' },
  triest: { ...EN.triest, heading: 'P. Pietro Giuseppe Triest', biographyTab: 'Biografia', writingsTab: 'Scritti', prayersTab: 'Preghiere', biographyBadge: 'Biografia', writingBadge: 'Scritto Spirituale', prayerBadge: 'Preghiera' },
  stockman: { ...EN.stockman, badge: 'Riferimento biografico Wikipedia', listenBio: 'Ascolta biografia', stopReading: 'Ferma lettura', born: 'Nato il', chronology: 'Cronologia', themes: 'Temi e Scritti' },
  brothers: { ...EN.brothers, foundationHeading: 'Fondazione storica', generalateHeading: 'Casa Generalizia a Roma', pillarsHeading: 'Apostolato e Carisma', feastsHeading: 'Fratelli della Carità · Feste', viewCalendar: 'Vedi calendario' },
  magazine: { ...EN.magazine, fontAndLang: 'Carattere e Lingua', publishIssue: 'Pubblica numero', backToMagazine: 'Torna alla rivista', leadCoverEssay: 'Articolo di copertina', editorialForeword: 'Editoriale', featuredColumns: 'Rubriche', articlesHub: 'Articoli', readFeature: 'Leggi' },
  share: { ...EN.share, heading: 'Condividi Tesori Spirituali', readingsTitle: 'Letture del giorno', reflectionTitle: 'Riflessione e Preghiera del giorno', quoteTitle: 'Citazione spirituale', inviteTitle: 'Invita amici' },
  download: { ...EN.download, heading: 'Scarica Devozionali Offline', txtTitle: 'Letture e Riflessione', folioTitle: 'Libretto stampabile', prayersTitle: 'Preghiere Cattoliche Comuni', printTitle: 'Stampa / Salva PDF' },
  settings: { articleLangLabel: 'Lingua articoli e rivista', primaryLangLabel: 'Lingua principale e liturgia', clockHeading: 'Stile orologio', clockSubtitle: 'Personalizza il quadrante Deus Caritas Est.' },
  auth: { ...EN.auth, heading: 'Entra nel tuo Santuario', signInTab: 'Accedi', signUpTab: 'Registrati', resetTab: 'Password', continueGoogle: 'Continua con Google', orEmail: 'oppure usa email e password', signInEmail: 'Accedi con email', createAccountEmail: 'Crea account', sendResetLink: 'Invia link', continueToCalendar: 'Vai al calendario', signOut: 'Esci', verified: 'Verificato', pendingVerification: 'In attesa di verifica' },
};

const ZH: UiTextBundle = {
  ...EN,
  headerExtras: { languageButton: '语言', moreOptions: '更多选项', sanctuaryMenu: '圣殿菜单', edit: '编辑', restore: '恢复', developedBy: '开发者', retryTranslation: '重试翻译', translationFailed: '暂时无法翻译' },
  dateStyles: { editorial: '典藏', horology: '钟表', roman: '罗马', framed: '铭牌', minimal: '极简' },
  cycleLabel: '甲乙丙年', yearLabel: '单双年',
  common: { ...EN.common, listen: '聆听', stop: '停止', copy: '复制', copied: '已复制', share: '分享', download: '下载', close: '关闭', cancel: '取消', save: '保存', saving: '保存中...', search: '搜索', all: '全部', translating: '正在翻译...', today: '今天', loading: '加载中...', delete: '删除', email: '电子邮件', back: '返回' },
  windowTitles: { home: '圣殿时钟与主页', calendar: '每月礼仪日历', triest365: '365 · 特里斯特神父每日箴言', rosary: '玫瑰经中心', novena: '九日敬礼中心', articles: '牧灵文章', bible: '天主教圣经 (73卷)', settings: '偏好与外观设置', admin: '管理员控制台', prayers: '天主教祈祷宝库', gallery: '神圣艺术画廊', stockman: '雷内·斯托克曼修士', books: '著作 · 雷内·斯托克曼修士', triest: '可敬者特里斯特神父', brothers: '仁爱兄弟会', magazine: '天主是爱杂志', share: '分享灵修宝藏', download: '下载离线祈祷本', auth: '登录 · 灵修日历', media: '媒体工作室 · 视频、短视频与照片' },
  menu: {
    shares: { label: '分享', sub: '分享读经、反省与链接' },
    download: { label: '下载', sub: '导出读经、祈祷文与小册子' },
    gallery: { label: '画廊', sub: '圣像艺术与圣堂照片' },
    theme: { label: '主题', sub: '配色方案与背景' },
    clockStyle: { label: '时钟样式', sub: '表盘、数字与秒针' },
    dateStyle: { label: '日期样式', sub: '典藏、钟表与罗马风格' },
    prayers: { label: '祈祷', sub: '完整祈祷文与敬礼' },
    commonPrayers: { label: '常用祈祷', sub: '天主教传统基本经文' },
    changeFont: { label: '应用字体', sub: '界面字体与阅读大小' },
    articleFont: { label: '文章字体', sub: '文章排版字体' },
    articleLanguages: { label: '文章语言', sub: '阅读与自动翻译语言' },
    stockman: { label: '斯托克曼修士', sub: '维基百科传记与简介' },
    triest: { label: '特里斯特神父', sub: '著作、生平与祈祷文' },
    brothers: { label: '仁爱兄弟会', sub: '神恩、历史与罗马总会' },
    soundMode: { label: '声音模式', sub: '钟声、语音祈祷与静音' },
    bibleVersion: { label: '圣经译本', sub: 'DRB, RSV-CE, NABRE, JB 与拉丁通行本' },
    magazine: { label: '杂志', sub: '《天主是爱》灵修杂志' },
  },
  calendar: { ...EN.calendar, addEvent: '添加灵修日程', eventFor: '个人灵修日程：', saveEvent: '保存日程', scheduledOn: '日程安排：', ordinaryTime: '常年期', adventLent: '将临期 / 四旬期', solemnityFeast: '大礼 / 庆日', martyrsPentecost: '殉道者 / 五旬节', hint: '可选择今天或以往日期 · 未来日期已锁定', personalDevotion: '个人敬礼', reminder: '提醒', futureLocked: '未来月份已锁定' },
  bible: { ...EN.bible, readerTab: '73卷圣经阅读', searchTab: '关键词搜索', savedTab: '书签与历史', all73: '全部73卷', old46: '旧约 (46)', new27: '新约 (27)', filterBooks: '筛选书卷...', chapter: '章', bookmark: '添加书签', bookmarks: '书签', favorites: '收藏经文', history: '阅读历史', noEntries: '暂无保存记录。', searchResultsFor: '搜索结果', searching: '搜索中...', verses: '节', translatingChapter: '正在翻译圣经章节...' },
  prayers: { ...EN.prayers, commonTitle: '天主教常用祈祷', allTitle: '天主教祈祷宝库', subtitle: '教会传统敬礼与每日圣化祈祷文', commonTab: '常用祈祷', allTab: '全部祈祷', addPrayer: '添加祈祷', searchPlaceholder: '搜索祈祷文...', allCategories: '全部分类', empty: '未找到匹配的祈祷文。', translate: '翻译', translating: '翻译中...' },
  gallery: { ...EN.gallery, heading: '神圣艺术与修院画廊', manage: '管理画廊', allArtwork: '全部作品', setBackground: '设为背景', setAsAppBackground: '设为应用背景', activeBackdrop: '当前背景' },
  triest: { ...EN.triest, eyebrow: '可敬会祖 · 仁爱兄弟会 (1760–1836)', heading: '彼得·约瑟夫·特里斯特神父', biographyTab: '生平传记', writingsTab: '灵修著作', prayersTab: '祈祷文', biographyBadge: '传记', writingBadge: '灵修著作', prayerBadge: '祈祷' },
  stockman: { ...EN.stockman, badge: '维基百科传记参考', listenBio: '聆听传记', stopReading: '停止朗读', born: '出生于', chronology: '生平年表', themes: '主题与著作' },
  brothers: { ...EN.brothers, founderBtn: '会祖：特里斯特神父', stockmanBtn: '雷内·斯托克曼修士', foundationHeading: '创立历史', generalateHeading: '罗马总会', pillarsHeading: '全球使徒工作与神恩', feastsHeading: '仁爱兄弟会 · 庆日安排', viewCalendar: '查看完整日历' },
  magazine: { ...EN.magazine, fontAndLang: '字体与语言', publishIssue: '发布期刊', backToMagazine: '返回杂志', leadCoverEssay: '封面主打文章', editorialForeword: '编者按', featuredColumns: '精选专栏', articlesHub: '文章中心', readFeature: '阅读全文' },
  share: { ...EN.share, heading: '分享灵修宝藏', readingsTitle: '今日弥撒读经', reflectionTitle: '今日灵修反省与祈祷', quoteTitle: '修会灵修格言', inviteTitle: '邀请亲友使用灵修日历' },
  download: { ...EN.download, heading: '下载离线灵修资料', txtTitle: '今日读经与反省', folioTitle: '可打印圣典小册子', prayersTitle: '天主教常用祈祷', printTitle: '打印 / 保存 PDF', txtBtn: '下载 .TXT', folioBtn: '下载小册子', prayersBtn: '下载祈祷文', printBtn: '打印 / PDF' },
  settings: { articleLangLabel: '文章与杂志阅读语言', primaryLangLabel: '应用与礼仪主语言', clockHeading: '时钟样式与偏好', clockSubtitle: '自定义 Deus Caritas Est 表盘外观、数字与时间格式。' },
  auth: { ...EN.auth, heading: '进入您的灵修圣殿', signInTab: '登录', signUpTab: '创建账号', resetTab: '重置密码', continueGoogle: '使用 Google 账号继续', orEmail: '或使用邮箱与密码', fullName: '姓名', emailAddress: '电子邮箱', password: '密码', confirmPassword: '确认密码', forgotPassword: '忘记密码？', signInEmail: '邮箱登录', createAccountEmail: '创建账号', sendResetLink: '发送重置链接', continueToCalendar: '继续使用日历', signOut: '退出登录', verified: '已验证', pendingVerification: '待验证' },
};

const SW: UiTextBundle = {
  ...EN,
  headerExtras: { languageButton: 'Lugha', moreOptions: 'Chaguo zaidi', sanctuaryMenu: 'Menyu ya Patakatifu', edit: 'Hariri', restore: 'Rejesha', developedBy: 'imetengenezwa na', retryTranslation: 'Jaribu kutafsiri tena', translationFailed: 'Tafsiri haipatikani sasa' },
  dateStyles: { editorial: 'Mhariri', horology: 'Saa', roman: 'Kirumi', framed: 'Bamba', minimal: 'Rahisi' },
  cycleLabel: 'Mzunguko', yearLabel: 'Mwaka',
  common: { ...EN.common, listen: 'Sikiliza', stop: 'Simamisha', copy: 'Nakili', copied: 'Imenakiliwa', share: 'Shiriki', download: 'Pakua', close: 'Funga', cancel: 'Ghairi', save: 'Hifadhi', saving: 'Inahifadhi...', search: 'Tafuta', all: 'Zote', translating: 'Inatafsiri...', today: 'Leo', loading: 'Inapakia...', delete: 'Futa', email: 'Barua pepe', back: 'Rudi' },
  windowTitles: { home: 'Saa na Patakatifu', calendar: 'Kalenda ya Liturujia ya Mwezi', triest365: '365 · Maneno ya Kila Siku ya Pd. Triest', rosary: 'Kituo cha Rozari Takatifu', novena: 'Kituo cha Novena', articles: 'Makala za Kichungaji', bible: 'Biblia Takatifu (Vitabu 73)', settings: 'Mipangilio na Mwonekano', admin: 'Dashibodi ya Msimamizi', prayers: 'Hazina ya Sala za Kikatoliki', gallery: 'Matunzio Matakatifu', stockman: 'Br. René Stockman', books: 'Vitabu · Br. René Stockman', triest: 'Pd. Peter Joseph Triest', brothers: 'Ndugu wa Upendo', magazine: 'Jarida la Deus Caritas Est', share: 'Shiriki Hazina za Kiroho', download: 'Pakua Ibada za Nje ya Mtandao', auth: 'Ingia · Kalenda ya Kiroho', media: 'Studio ya Media · Video, Reels & Picha' },
  menu: {
    shares: { label: 'Shiriki', sub: 'Masomo, tafakari na kiungo' },
    download: { label: 'Pakua', sub: 'Hamisha masomo, sala na kijitabu' },
    gallery: { label: 'Matunzio', sub: 'Sanaa takatifu na picha za kanisa' },
    theme: { label: 'Mandhari', sub: 'Rangi na picha za nyuma' },
    clockStyle: { label: 'Mtindo wa Saa', sub: 'Uso wa saa, namba na sekunde' },
    dateStyle: { label: 'Mtindo wa Tarehe', sub: 'Mhariri, Saa na Kirumi' },
    prayers: { label: 'Sala', sub: 'Hazina kamili ya sala' },
    commonPrayers: { label: 'Sala za Kawaida', sub: 'Sala za msingi za Kikatoliki' },
    changeFont: { label: 'Fonti ya Programu', sub: 'Muundo na ukubwa wa maandishi' },
    articleFont: { label: 'Fonti ya Makala', sub: 'Muundo wa uchapishaji wa makala' },
    articleLanguages: { label: 'Lugha ya Makala', sub: 'Lugha ya kusoma na tafsiri' },
    stockman: { label: 'René Stockman', sub: 'Wasifu wa Wikipedia na wasifu' },
    triest: { label: 'Pd. Triest', sub: 'Maandishi, wasifu na sala' },
    brothers: { label: 'Ndugu wa Upendo', sub: 'Karama, historia na Roma' },
    soundMode: { label: 'Hali ya Sauti', sub: 'Kengele, sauti ya sala na ukimya' },
    bibleVersion: { label: 'Toleo la Biblia', sub: 'DRB, RSV-CE, NABRE, JB na Vulgate' },
    magazine: { label: 'Jarida', sub: 'Jarida la kiroho Deus Caritas Est' },
  },
  calendar: { ...EN.calendar, addEvent: 'Ongeza Tukio la Kiroho', eventFor: 'Tukio la kiroho kwa', saveEvent: 'Hifadhi Tukio', scheduledOn: 'Imepangwa tarehe', ordinaryTime: 'Kipindi cha Kawaida', adventLent: 'Majilio / Kwaresima', solemnityFeast: 'Sherehe / Sikukuu', martyrsPentecost: 'Mashahidi / Pentekoste', hint: 'Chagua leo au tarehe iliyopita · Tarehe zijazo zimefungwa', personalDevotion: 'Ibada binafsi', reminder: 'Kikumbusho', futureLocked: 'Miezi ijayo imefungwa' },
  bible: { ...EN.bible, readerTab: 'Msomaji (Vitabu 73)', searchTab: 'Tafuta', savedTab: 'Alamisho na Historia', all73: 'Vyote 73', old46: 'Agano la Kale (46)', new27: 'Agano Jipya (27)', chapter: 'Sura', bookmark: 'Alamisho', bookmarks: 'Alamisho', favorites: 'Aya Pendwa', history: 'Historia', translatingChapter: 'Inatafsiri sura ya Biblia...' },
  prayers: { ...EN.prayers, commonTitle: 'Sala za Kawaida za Kikatoliki', allTitle: 'Hazina ya Sala za Kikatoliki', commonTab: 'Sala za Kawaida', allTab: 'Sala Zote', addPrayer: 'Ongeza Sala', allCategories: 'Makundi Yote', translate: 'Tafsiri', translating: 'Inatafsiri...' },
  gallery: { ...EN.gallery, heading: 'Matunzio ya Sanaa Takatifu', manage: 'Simamia Matunzio', allArtwork: 'Sanaa Zote', setBackground: 'Weka kama Mandharinyuma', setAsAppBackground: 'Weka kama Mandharinyuma', activeBackdrop: 'Mandharinyuma Inayotumika' },
  triest: { ...EN.triest, heading: 'Pd. Peter Joseph Triest', biographyTab: 'Wasifu', writingsTab: 'Maandishi', prayersTab: 'Sala', biographyBadge: 'Wasifu', writingBadge: 'Maandishi ya Kiroho', prayerBadge: 'Sala' },
  stockman: { ...EN.stockman, badge: 'Marejeleo ya Wasifu wa Wikipedia', listenBio: 'Sikiliza Wasifu', stopReading: 'Acha Kusoma', born: 'Alizaliwa', chronology: 'Mlolongo wa Maisha', themes: 'Mada na Maandishi' },
  brothers: { ...EN.brothers, founderBtn: 'Mwanzilishi: Pd. Triest', foundationHeading: 'Msingi wa Historia', generalateHeading: 'Makao Makuu Roma', pillarsHeading: 'Utume na Karama Duniani', feastsHeading: 'Ndugu wa Upendo · Sikukuu', viewCalendar: 'Tazama Kalenda' },
  magazine: { ...EN.magazine, fontAndLang: 'Fonti na Lugha', publishIssue: 'Chapisha Toleo', backToMagazine: 'Rudi kwenye Jarida', leadCoverEssay: 'Makala Kuu', editorialForeword: 'Dibaji ya Mhariri', featuredColumns: 'Safu Maalum', articlesHub: 'Kituo cha Makala', readFeature: 'Soma' },
  share: { ...EN.share, heading: 'Shiriki Hazina za Kiroho', readingsTitle: 'Masomo ya Leo', reflectionTitle: 'Tafakari na Sala ya Leo', quoteTitle: 'Nukuu ya Kiroho', inviteTitle: 'Alika Marafiki' },
  download: { ...EN.download, heading: 'Pakua Ibada za Nje ya Mtandao', txtTitle: 'Masomo na Tafakari ya Leo', folioTitle: 'Kijitabu cha Kuchapisha', prayersTitle: 'Sala za Kawaida za Kikatoliki', printTitle: 'Chapisha / Hifadhi PDF' },
  settings: { articleLangLabel: 'Lugha ya Makala na Jarida', primaryLangLabel: 'Lugha Kuu na Liturujia', clockHeading: 'Mtindo wa Saa', clockSubtitle: 'Binafsisha uso wa saa Deus Caritas Est.' },
  auth: { ...EN.auth, heading: 'Ingia Patakatifu Pako', signInTab: 'Ingia', signUpTab: 'Fungua Akaunti', resetTab: 'Nenosiri', continueGoogle: 'Endelea na Google', orEmail: 'au tumia barua pepe na nenosiri', signInEmail: 'Ingia kwa Barua pepe', createAccountEmail: 'Fungua Akaunti', sendResetLink: 'Tuma Kiungo', continueToCalendar: 'Endelea kwenye Kalenda', signOut: 'Ondoka', verified: 'Imethibitishwa', pendingVerification: 'Inasubiri uthibitisho' },
};

const NL: UiTextBundle = {
  ...EN,
  headerExtras: { languageButton: 'Taal', moreOptions: 'Meer opties', sanctuaryMenu: 'Heiligdommenu', edit: 'Bewerken', restore: 'Herstellen', developedBy: 'ontwikkeld door', retryTranslation: 'Opnieuw vertalen', translationFailed: 'Vertaling tijdelijk niet beschikbaar' },
  dateStyles: { editorial: 'Redactioneel', horology: 'Horloge', roman: 'Romeins', framed: 'Plaquette', minimal: 'Minimaal' },
  cycleLabel: 'Cyclus', yearLabel: 'Jaar',
  common: { ...EN.common, listen: 'Luister', stop: 'Stop', copy: 'Kopiëren', copied: 'Gekopieerd', share: 'Delen', download: 'Downloaden', close: 'Sluiten', cancel: 'Annuleren', save: 'Opslaan', saving: 'Opslaan...', search: 'Zoeken', all: 'Alle', translating: 'Vertalen...', today: 'Vandaag', loading: 'Laden...', delete: 'Verwijderen', email: 'E-mail', back: 'Terug' },
  windowTitles: { home: 'Klok & Heiligdom', calendar: 'Maandelijkse Liturgische Kalender', triest365: '365 · Dagelijkse woorden van P. Triest', rosary: 'Heilige Rozenkrans', novena: 'Novene Centrum', articles: 'Pastorale Artikelen', bible: 'Katholieke Bijbel (73 Boeken)', settings: 'Voorkeuren & Weergave', admin: 'Beheerdersdashboard', prayers: 'Katholieke Gebedenschat', gallery: 'Heilige Galerij', stockman: 'E.B. René Stockman', books: 'Boeken · E.B. René Stockman', triest: 'Eerb. P. Petrus Jozef Triest', brothers: 'Broeders van Liefde', magazine: 'Tijdschrift Deus Caritas Est', share: 'Spirituele Schatten Delen', download: 'Offline Gebedsboek Downloaden', auth: 'Inloggen · Spirituele Kalender', media: 'Media Studio · Video’s, Reels & Foto’s' },
  menu: {
    shares: { label: 'Delen', sub: 'Lezingen, overweging & link' },
    download: { label: 'Downloaden', sub: 'Exporteer lezingen, gebeden & boekje' },
    gallery: { label: 'Galerij', sub: 'Heilige kunst & kapelfoto’s' },
    theme: { label: 'Thema', sub: 'Kleurpaletten & achtergronden' },
    clockStyle: { label: 'Klokstijl', sub: 'Wijzerplaat, cijfers & seconden' },
    dateStyle: { label: 'Datumstijl', sub: 'Redactioneel, Horloge & Romeins' },
    prayers: { label: 'Gebeden', sub: 'Volledige gebedenbibliotheek' },
    commonPrayers: { label: 'Vaste gebeden', sub: 'Traditionele katholieke gebeden' },
    changeFont: { label: 'App-lettertype', sub: 'Typografie & leesgrootte' },
    articleFont: { label: 'Artikelfont', sub: 'Redactioneel lettertype' },
    articleLanguages: { label: 'Artikeltaal', sub: 'Lees- & vertaaltaal' },
    stockman: { label: 'René Stockman', sub: 'Wikipedia-biografie & profiel' },
    triest: { label: 'P. Triest', sub: 'Geschriften, biografie & gebeden' },
    brothers: { label: 'Broeders van Liefde', sub: 'Charisma, geschiedenis & Rome' },
    soundMode: { label: 'Geluidsmodus', sub: 'Klokken, stem & stilte' },
    bibleVersion: { label: 'Bijbelvertaling', sub: 'DRB, RSV-CE, NABRE, JB & Vulgaat' },
    magazine: { label: 'Tijdschrift', sub: 'Deus Caritas Est magazine' },
  },
  bible: { ...EN.bible, readerTab: '73-boekenlezer', searchTab: 'Zoeken', savedTab: 'Bladwijzers & Geschiedenis', all73: 'Alle 73', old46: 'Oud (46)', new27: 'Nieuw (27)', chapter: 'Hoofdstuk', bookmark: 'Bladwijzer', translatingChapter: 'Bijbelhoofdstuk vertalen...' },
  prayers: { ...EN.prayers, commonTitle: 'Vaste Katholieke Gebeden', allTitle: 'Katholieke Gebedenschat', commonTab: 'Vaste gebeden', allTab: 'Alle gebeden', addPrayer: 'Gebed toevoegen', allCategories: 'Alle categorieën', translate: 'Vertalen', translating: 'Vertalen...' },
  settings: { articleLangLabel: 'Taal voor artikelen & tijdschrift', primaryLangLabel: 'Hoofdtaal & liturgie', clockHeading: 'Klokstijl & voorkeuren', clockSubtitle: 'Pas de Deus Caritas Est wijzerplaat en indeling aan.' },
  auth: { ...EN.auth, heading: 'Betreed uw Heiligdom', signInTab: 'Inloggen', signUpTab: 'Account maken', resetTab: 'Wachtwoord', continueGoogle: 'Doorgaan met Google', orEmail: 'of gebruik e-mail en wachtwoord', signInEmail: 'Inloggen met e-mail', createAccountEmail: 'Account aanmaken', sendResetLink: 'Verstuur link', continueToCalendar: 'Naar de kalender', signOut: 'Uitloggen', verified: 'Geverifieerd', pendingVerification: 'Verificatie in afwachting' },
};

const DE: UiTextBundle = {
  ...EN,
  headerExtras: { languageButton: 'Sprache', moreOptions: 'Mehr Optionen', sanctuaryMenu: 'Heiligtumsmenü', edit: 'Bearbeiten', restore: 'Wiederherstellen', developedBy: 'entwickelt von', retryTranslation: 'Übersetzung wiederholen', translationFailed: 'Übersetzung derzeit nicht verfügbar' },
  dateStyles: { editorial: 'Editorial', horology: 'Uhrwerk', roman: 'Römisch', framed: 'Plakette', minimal: 'Minimal' },
  cycleLabel: 'Zyklus', yearLabel: 'Jahr',
  common: { ...EN.common, listen: 'Anhören', stop: 'Stopp', copy: 'Kopieren', copied: 'Kopiert', share: 'Teilen', download: 'Herunterladen', close: 'Schließen', cancel: 'Abbrechen', save: 'Speichern', saving: 'Speichern...', search: 'Suchen', all: 'Alle', translating: 'Übersetze...', today: 'Heute', loading: 'Laden...', delete: 'Löschen', email: 'E-Mail', back: 'Zurück' },
  windowTitles: { home: 'Uhr & Heiligtum', calendar: 'Monatlicher Liturgischer Kalender', triest365: '365 · Tägliche Worte von P. Triest', rosary: 'Heiliger Rosenkranz', novena: 'Novenen-Zentrum', articles: 'Pastorale Artikel', bible: 'Katholische Bibel (73 Bücher)', settings: 'Einstellungen & Erscheinungsbild', admin: 'Admin-Bereich', prayers: 'Katholischer Gebetsschatz', gallery: 'Sakrale Galerie', stockman: 'Br. René Stockman', books: 'Bücher · Br. René Stockman', triest: 'Ehrw. P. Peter Joseph Triest', brothers: 'Barmherzige Brüder von Gent', magazine: 'Zeitschrift Deus Caritas Est', share: 'Geistliche Schätze teilen', download: 'Offline-Gebete herunterladen', auth: 'Anmelden · Geistlicher Kalender', media: 'Media Studio · Videos, Reels & Fotos' },
  menu: {
    shares: { label: 'Teilen', sub: 'Lesungen, Impuls & Link teilen' },
    download: { label: 'Herunterladen', sub: 'Lesungen, Gebete & Heft exportieren' },
    gallery: { label: 'Galerie', sub: 'Sakrale Kunst & Kapellenfotos' },
    theme: { label: 'Design', sub: 'Farbpaletten & Hintergründe' },
    clockStyle: { label: 'Uhrenstil', sub: 'Zifferblatt, Ziffern & Sekunden' },
    dateStyle: { label: 'Datumsstil', sub: 'Editorial, Uhrwerk & Römisch' },
    prayers: { label: 'Gebete', sub: 'Vollständiger Gebetsschatz' },
    commonPrayers: { label: 'Grundgebete', sub: 'Traditionelle katholische Gebete' },
    changeFont: { label: 'App-Schriftart', sub: 'Typografie & Schriftgröße' },
    articleFont: { label: 'Artikelschrift', sub: 'Redaktionelle Artikelschrift' },
    articleLanguages: { label: 'Artikelsprache', sub: 'Lese- & Übersetzungssprache' },
    stockman: { label: 'René Stockman', sub: 'Wikipedia-Biografie & Profil' },
    triest: { label: 'P. Triest', sub: 'Schriften, Biografie & Gebete' },
    brothers: { label: 'Barmherzige Brüder', sub: 'Charisma, Geschichte & Rom' },
    soundMode: { label: 'Tonmodus', sub: 'Glocken, Sprache & Stille' },
    bibleVersion: { label: 'Bibelübersetzung', sub: 'DRB, RSV-CE, NABRE, JB & Vulgata' },
    magazine: { label: 'Magazin', sub: 'Zeitschrift Deus Caritas Est' },
  },
  bible: { ...EN.bible, readerTab: '73-Bücher-Leser', searchTab: 'Suche', savedTab: 'Lesezeichen & Verlauf', all73: 'Alle 73', old46: 'Altes T. (46)', new27: 'Neues T. (27)', chapter: 'Kapitel', bookmark: 'Lesezeichen', translatingChapter: 'Übersetze Bibelkapitel...' },
  prayers: { ...EN.prayers, commonTitle: 'Katholische Grundgebete', allTitle: 'Katholischer Gebetsschatz', commonTab: 'Grundgebete', allTab: 'Alle Gebete', addPrayer: 'Gebet hinzufügen', allCategories: 'Alle Kategorien', translate: 'Übersetzen', translating: 'Übersetze...' },
  settings: { articleLangLabel: 'Sprache für Artikel & Magazin', primaryLangLabel: 'Hauptsprache & Liturgie', clockHeading: 'Uhrenstil & Einstellungen', clockSubtitle: 'Passen Sie Zifferblatt und Anzeige von Deus Caritas Est an.' },
  auth: { ...EN.auth, heading: 'Betreten Sie Ihr Heiligtum', signInTab: 'Anmelden', signUpTab: 'Registrieren', resetTab: 'Passwort', continueGoogle: 'Mit Google fortfahren', orEmail: 'oder mit E-Mail & Passwort', signInEmail: 'Mit E-Mail anmelden', createAccountEmail: 'Konto erstellen', sendResetLink: 'Link senden', continueToCalendar: 'Zum Kalender', signOut: 'Abmelden', verified: 'Bestätigt', pendingVerification: 'Bestätigung ausstehend' },
};

const ES: UiTextBundle = {
  ...EN,
  headerExtras: { languageButton: 'Idioma', moreOptions: 'Más opciones', sanctuaryMenu: 'Menú del Santuario', edit: 'Editar', restore: 'Restaurar', developedBy: 'desarrollado por', retryTranslation: 'Reintentar traducción', translationFailed: 'Traducción no disponible ahora' },
  dateStyles: { editorial: 'Editorial', horology: 'Reloj', roman: 'Romano', framed: 'Placa', minimal: 'Mínimo' },
  cycleLabel: 'Ciclo', yearLabel: 'Año',
  common: { ...EN.common, listen: 'Escuchar', stop: 'Detener', copy: 'Copiar', copied: 'Copiado', share: 'Compartir', download: 'Descargar', close: 'Cerrar', cancel: 'Cancelar', save: 'Guardar', saving: 'Guardando...', search: 'Buscar', all: 'Todos', translating: 'Traduciendo...', today: 'Hoy', loading: 'Cargando...', delete: 'Eliminar', email: 'Correo', back: 'Volver' },
  windowTitles: { home: 'Reloj y Santuario', calendar: 'Calendario Litúrgico Mensual', triest365: '365 · Palabras diarias del P. Triest', rosary: 'Centro del Santo Rosario', novena: 'Centro de Novenas', articles: 'Artículos Pastorales', bible: 'Biblia Católica (73 Libros)', settings: 'Preferencias y Apariencia', admin: 'Panel de Administración', prayers: 'Tesoro de Oraciones Católicas', gallery: 'Galería Sagrada', stockman: 'Hno. René Stockman', books: 'Libros · Hno. René Stockman', triest: 'Ven. P. Pedro José Triest', brothers: 'Hermanos de la Caridad', magazine: 'Revista Deus Caritas Est', share: 'Compartir Tesoros Espirituales', download: 'Descargar Devocionales', auth: 'Iniciar Sesión · Calendario Espiritual', media: 'Media Studio · Videos, Reels y Fotos' },
  menu: {
    shares: { label: 'Compartir', sub: 'Lecturas, reflexión y enlace' },
    download: { label: 'Descargar', sub: 'Exportar lecturas, oraciones y folleto' },
    gallery: { label: 'Galería', sub: 'Arte sacro y fotos de capillas' },
    theme: { label: 'Tema', sub: 'Paletas de color y fondos' },
    clockStyle: { label: 'Estilo de reloj', sub: 'Esfera, números y segundos' },
    dateStyle: { label: 'Estilo de fecha', sub: 'Editorial, Reloj y Romano' },
    prayers: { label: 'Oraciones', sub: 'Tesoro completo de oraciones' },
    commonPrayers: { label: 'Oraciones comunes', sub: 'Oraciones católicas tradicionales' },
    changeFont: { label: 'Fuente de la app', sub: 'Tipografía y tamaño de lectura' },
    articleFont: { label: 'Fuente de artículos', sub: 'Tipografía editorial' },
    articleLanguages: { label: 'Idioma de artículos', sub: 'Idioma de lectura y traducción' },
    stockman: { label: 'René Stockman', sub: 'Biografía de Wikipedia y perfil' },
    triest: { label: 'P. Triest', sub: 'Escritos, biografía y oraciones' },
    brothers: { label: 'Hermanos de la Caridad', sub: 'Carisma, historia y Roma' },
    soundMode: { label: 'Modo de sonido', sub: 'Campanas, voz y silencio' },
    bibleVersion: { label: 'Versión bíblica', sub: 'DRB, RSV-CE, NABRE, JB y Vulgata' },
    magazine: { label: 'Revista', sub: 'Revista espiritual Deus Caritas Est' },
  },
  calendar: { ...EN.calendar, addEvent: 'Añadir evento espiritual', eventFor: 'Evento espiritual personal para', saveEvent: 'Guardar evento', scheduledOn: 'Programado el', ordinaryTime: 'Tiempo Ordinario', adventLent: 'Adviento / Cuaresma', solemnityFeast: 'Solemnidad / Fiesta', martyrsPentecost: 'Mártires / Pentecostés', hint: 'Seleccione hoy o una fecha anterior · Fechas futuras bloqueadas', personalDevotion: 'Devoción personal', reminder: 'Recordatorio', futureLocked: 'Los meses futuros están bloqueados' },
  bible: { ...EN.bible, readerTab: 'Lector (73 libros)', searchTab: 'Buscar', savedTab: 'Marcadores e Historial', all73: 'Todos (73)', old46: 'Antiguo (46)', new27: 'Nuevo (27)', chapter: 'Capítulo', bookmark: 'Marcador', bookmarks: 'Marcadores', favorites: 'Pasajes favoritos', history: 'Historial', translatingChapter: 'Traduciendo capítulo bíblico...' },
  prayers: { ...EN.prayers, commonTitle: 'Oraciones Católicas Comunes', allTitle: 'Tesoro de Oraciones Católicas', commonTab: 'Oraciones comunes', allTab: 'Todas las oraciones', addPrayer: 'Añadir oración', allCategories: 'Todas las categorías', translate: 'Traducir', translating: 'Traduciendo...' },
  gallery: { ...EN.gallery, heading: 'Galería de Arte Sacro', manage: 'Gestionar galería', allArtwork: 'Todas las obras', setBackground: 'Establecer fondo', setAsAppBackground: 'Establecer como fondo', activeBackdrop: 'Fondo activo' },
  triest: { ...EN.triest, heading: 'P. Pedro José Triest', biographyTab: 'Biografía', writingsTab: 'Escritos', prayersTab: 'Oraciones', biographyBadge: 'Biografía', writingBadge: 'Escrito Espiritual', prayerBadge: 'Oración' },
  stockman: { ...EN.stockman, badge: 'Referencia biográfica de Wikipedia', listenBio: 'Escuchar biografía', stopReading: 'Detener lectura', born: 'Nacido el', chronology: 'Cronología', themes: 'Temas y Escritos' },
  brothers: { ...EN.brothers, founderBtn: 'Fundador: P. Triest', foundationHeading: 'Fundación Histórica', generalateHeading: 'Casa Generalicia en Roma', pillarsHeading: 'Apostolado y Carisma', feastsHeading: 'Hermanos de la Caridad · Fiestas', viewCalendar: 'Ver calendario' },
  magazine: { ...EN.magazine, fontAndLang: 'Fuente e Idioma', publishIssue: 'Publicar número', backToMagazine: 'Volver a la revista', leadCoverEssay: 'Artículo de portada', editorialForeword: 'Editorial', featuredColumns: 'Columnas destacadas', articlesHub: 'Artículos', readFeature: 'Leer' },
  share: { ...EN.share, heading: 'Compartir Tesoros Espirituales', readingsTitle: 'Lecturas de hoy', reflectionTitle: 'Reflexión y Oración de hoy', quoteTitle: 'Cita espiritual', inviteTitle: 'Invitar amigos' },
  download: { ...EN.download, heading: 'Descargar Devocionales sin conexión', txtTitle: 'Lecturas y Reflexión de hoy', folioTitle: 'Folleto imprimible', prayersTitle: 'Oraciones Católicas Comunes', printTitle: 'Imprimir / Guardar PDF' },
  settings: { articleLangLabel: 'Idioma de artículos y revista', primaryLangLabel: 'Idioma principal y liturgia', clockHeading: 'Estilo de reloj y preferencias', clockSubtitle: 'Personalice la esfera Deus Caritas Est y el formato digital.' },
  auth: { ...EN.auth, heading: 'Entra en tu Santuario', signInTab: 'Iniciar sesión', signUpTab: 'Crear cuenta', resetTab: 'Contraseña', continueGoogle: 'Continuar con Google', orEmail: 'o usa correo y contraseña', signInEmail: 'Entrar con correo', createAccountEmail: 'Crear cuenta', sendResetLink: 'Enviar enlace', continueToCalendar: 'Continuar al calendario', signOut: 'Cerrar sesión', verified: 'Verificado', pendingVerification: 'Verificación pendiente' },
};

const UI_TEXT_MAP: Partial<Record<AppLanguage, UiTextBundle>> = {
  en: EN,
  fr: FR,
  it: IT,
  zh: ZH,
  sw: SW,
  nl: NL,
  de: DE,
  es: ES,
};

export function getUiText(language?: AppLanguage): UiTextBundle {
  if (!language) return EN;
  return UI_TEXT_MAP[language] || EN;
}
