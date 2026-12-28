import { AppLanguage, PrayerItem } from '../types/calender';
import { getRosaryPrayers } from './i18n';

export interface CommonPrayerEntry extends PrayerItem {
  isCommon: true;
  latinTitle?: string;
}

export function buildCommonCatholicPrayers(language: AppLanguage = 'en'): CommonPrayerEntry[] {
  const localized = getRosaryPrayers(language);

  return [
    {
      id: 'common_sign_of_cross',
      title: 'Sign of the Cross',
      latinTitle: 'Signum Crucis',
      category: 'Common Prayers',
      text: localized.signOfCross,
      isCommon: true,
    },
    {
      id: 'common_our_father',
      title: 'The Lord’s Prayer (Our Father)',
      latinTitle: 'Pater Noster',
      category: 'Common Prayers',
      text: localized.ourFather,
      isCommon: true,
    },
    {
      id: 'common_hail_mary',
      title: 'Hail Mary',
      latinTitle: 'Ave Maria',
      category: 'Common Prayers',
      text: localized.hailMary,
      isCommon: true,
    },
    {
      id: 'common_glory_be',
      title: 'Glory Be (Doxology)',
      latinTitle: 'Gloria Patri',
      category: 'Common Prayers',
      text: localized.gloryBe,
      isCommon: true,
    },
    {
      id: 'common_apostles_creed',
      title: 'The Apostles’ Creed',
      latinTitle: 'Symbolum Apostolorum',
      category: 'Common Prayers',
      text: localized.creed,
      isCommon: true,
    },
    {
      id: 'common_salve_regina',
      title: 'Hail, Holy Queen (Salve Regina)',
      latinTitle: 'Salve Regina',
      category: 'Marian Prayers',
      text: localized.hailHolyQueen,
      isCommon: true,
    },
    {
      id: 'common_fatima_prayer',
      title: 'Fatima Prayer',
      latinTitle: 'Oratio Fatimae',
      category: 'Common Prayers',
      text: localized.fatima,
      isCommon: true,
    },
    {
      id: 'common_angelus',
      title: 'The Angelus (Noon & Evening Devotion)',
      latinTitle: 'Angelus Domini',
      category: 'Marian Prayers',
      text:
        'V. The Angel of the Lord declared unto Mary.\nR. And she conceived of the Holy Spirit.\n\n(Hail Mary)\n\nV. Behold the handmaid of the Lord.\nR. Be it done unto me according to Thy word.\n\n(Hail Mary)\n\nV. And the Word was made flesh.\nR. And dwelt among us.\n\n(Hail Mary)\n\nV. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.\n\nLet us pray: Pour forth, we beseech Thee, O Lord, Thy grace into our hearts, that we, to whom the incarnation of Christ, Thy Son, was made known by the message of an angel, may by His passion and cross be brought to the glory of His resurrection, through the same Christ our Lord. Amen.',
      isCommon: true,
    },
    {
      id: 'common_come_holy_spirit',
      title: 'Prayer to the Holy Spirit',
      latinTitle: 'Veni Sancte Spiritus',
      category: 'Common Prayers',
      text:
        'Come, Holy Spirit, fill the hearts of Your faithful and kindle in them the fire of Your love. Send forth Your Spirit and they shall be created, and You shall renew the face of the earth. Let us pray: O God, who instructed the hearts of the faithful by the light of the Holy Spirit, grant that by the same Spirit we may be truly wise and ever rejoice in His consolation, through Christ our Lord. Amen.',
      isCommon: true,
    },
    {
      id: 'common_act_contrition',
      title: 'Act of Contrition',
      latinTitle: 'Actus Contritionis',
      category: 'Penitential',
      text:
        'O my God, I am heartily sorry for having offended Thee, and I detest all my sins because of Thy just punishments, but most of all because they offend Thee, my God, who art all-good and deserving of all my love. I firmly resolve, with the help of Thy grace, to sin no more and to avoid the near occasion of sin. Amen.',
      isCommon: true,
    },
    {
      id: 'common_grace_before_meals',
      title: 'Grace Before Meals',
      latinTitle: 'Benedictio Mensae',
      category: 'Daily Prayers',
      text:
        'Bless us, O Lord, and these Thy gifts, which we are about to receive from Thy bounty, through Christ our Lord. Amen.',
      isCommon: true,
    },
    {
      id: 'common_grace_after_meals',
      title: 'Grace After Meals',
      latinTitle: 'Gratiarum Actio',
      category: 'Daily Prayers',
      text:
        'We give Thee thanks, Almighty God, for all Thy benefits, who livest and reignest world without end. Amen. May the souls of the faithful departed, through the mercy of God, rest in peace. Amen.',
      isCommon: true,
    },
    {
      id: 'common_guardian_angel',
      title: 'Prayer to the Guardian Angel',
      latinTitle: 'Angele Dei',
      category: 'Daily Prayers',
      text:
        'Angel of God, my guardian dear, to whom God’s love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.',
      isCommon: true,
    },
    {
      id: 'common_eternal_rest',
      title: 'Prayer for the Faithful Departed',
      latinTitle: 'Requiem Aeternam',
      category: 'Daily Prayers',
      text:
        'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May their souls and the souls of all the faithful departed, through the mercy of God, rest in peace. Amen.',
      isCommon: true,
    },
    {
      id: 'common_morning_offering',
      title: 'Daily Morning Offering',
      latinTitle: 'Oblatio Matutina',
      category: 'Daily Prayers',
      text:
        'O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys, and sufferings of this day in union with the Holy Sacrifice of the Mass throughout the world, in charity for the poor, the suffering, and all in need of Your mercy. Amen.',
      isCommon: true,
    },
  ];
}
