import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // ── Identity ────────────────────────────────────────
      name:             'EireAssist AI',
      status:           'Online · EireHome Assistant',
      fabLabel:         'EireAssist AI',

      // ── Welcome ─────────────────────────────────────────
      welcome:          "Hi, I'm **EireAssist AI** 👋 — your EireHome Assistant.\n\nWhat kind of property are you looking for?",

      // ── Header actions ───────────────────────────────────
      resetTitle:       'Reset chat',
      closeLabel:       'Close',
      dismissLabel:     'Dismiss',
      langEn:           'Eng',
      langGa:           'Gae',

      // ── Filter bar ───────────────────────────────────────
      listing:          'Listing:',
      all:              'All',
      premiumOnly:      'Premium Only',
      nonPremium:       'Non-Premium',

      // ── Search / input ───────────────────────────────────
      placeholder:      'e.g. 3BHK for sale in Dublin…',
      sendLabel:        'Send',

      // ── FAQ chips ────────────────────────────────────────
      tryOne:           'Try one of these:',

      // ── Recently viewed ──────────────────────────────────
      recentLabel:      'Recently viewed',

      // ── Property card ────────────────────────────────────
      premiumBadge:     '★ Premium',
      contactAgent:     'Contact Agent',

      // ── Login gate ───────────────────────────────────────
      loginTitle:           'Log in to continue',
      loginHint:            'Use your Gmail account to send enquiries',
      loginEmail:           'Gmail Address',
      loginPassword:        'Password',
      loginPasswordHint:    'Min 8 characters, at least 1 number',
      loginContinue:        'Continue',
      logout:               'Log out',

      // ── Contact / lead form ──────────────────────────────
      contactTitle:     'Contact Agent',
      fullNameLabel:    'Full Name',
      emailLabel:       'Email Address',
      phoneLabel:       'Phone Number',
      messageLabel:     'Message',
      fullName:         'Full Name',
      email:            'Email Address',
      phone:            'Phone Number',
      send:             'Send Enquiry',
      sending:          'Sending…',

      // ── Success state ────────────────────────────────────
      enquirySent:      'Enquiry sent!',
      enquirySub:       "We'll contact you about this property shortly.",

      // ── No-results messages ──────────────────────────────
      noExactMatches:   "I couldn't find exact matches, but here are some similar options:",
      noResults:        "I couldn't find any properties matching that search. Try adjusting your filters.",
      noPremium:        "I couldn't find any premium properties in that area.\nTry removing the Premium filter or searching a different location.",
      noStandard:       "I couldn't find any non-premium properties in that area.\nTry removing the Non-Premium filter or searching a different location.",
      noConnect:        "Sorry, I couldn't connect to the server. Please try again.",
      noReconnect:      "Sorry, couldn't reconnect. Please try again.",

      // ── Results summary ──────────────────────────────────
      bestMatches:      'Showing best matches',
      found:            'Found',
      showing:          'Showing',
      sale:             'sale',
      rental:           'rental',
      property:         'property',
      properties:       'properties',
      moreResults:      '— refine your search to narrow results.',

      // ── PropertyCard / modal ─────────────────────────────
      premium:              'Premium',
      forSale:              'For Sale',
      forRent:              'For Rent',
      price:                'Price',
      bed:                  'Bed',
      bath:                 'Bath',
      viewDetails:          'View Details',
      interestedSend:       'Interested? Send an enquiry',
      phoneNumber:          'Phone Number',
      optional:             '(optional)',
      message:              'Message',
      done:                 'Done',
      enquirySentTitle:     'Enquiry Sent!',
      enquirySentMsg:       "Thanks {{name}}! We'll be in touch about {{title}} shortly.",
      fullNamePlaceholder:  'John Murphy',
      emailPlaceholder:     'john@example.ie',
      phonePlaceholder:     '+353 87 000 0000',
      messagePlaceholder:   "I'm interested in {{title}} and would like to arrange a viewing…",
      nameRequired:         'Name is required',
      emailRequired:        'Email is required',
      gmailOnly:            'Please use a Gmail address (e.g. you@gmail.com)',
      invalidEmail:         'Invalid email address',
      phoneRequired:        'Phone number is required',
      invalidIrishPhone:    'Enter a valid Irish number (e.g. 085 123 4567)',
      passwordRequired:     'Password is required',
      passwordWeak:         'Min 8 characters including at least 1 number',
      messageRequired:      'Message is required',
    },
  },

  ga: {
    translation: {
      // ── Identity ────────────────────────────────────────
      name:             'Cúntóir Maoine AI',
      status:           'Ar Líne · Cúntóir EireHome',
      fabLabel:         'Cúntóir AI',

      // ── Welcome ─────────────────────────────────────────
      welcome:          "Dia duit! Is mise **Cúntóir Maoine AI** 👋 — do chúntóir EireHome.\n\nCén cineál maoine atá uait?",

      // ── Header actions ───────────────────────────────────
      resetTitle:       'Athshocraigh comhrá',
      closeLabel:       'Dún',
      dismissLabel:     'Scaoil',
      langEn:           'Eng',
      langGa:           'Gae',

      // ── Filter bar ───────────────────────────────────────
      listing:          'Liostú:',
      all:              'Gach',
      premiumOnly:      'Préimhe Amháin',
      nonPremium:       'Caighdeánach',

      // ── Search / input ───────────────────────────────────
      placeholder:      'm.sh. 3BHK le díol i mBÁC…',
      sendLabel:        'Seol',

      // ── FAQ chips ────────────────────────────────────────
      tryOne:           'Bain triail as ceann de seo:',

      // ── Recently viewed ──────────────────────────────────
      recentLabel:      'Maoin le déanaí feicthe',

      // ── Property card ────────────────────────────────────
      premiumBadge:     '★ Préimhe',
      contactAgent:     'Déan Teagmháil',

      // ── Login gate ───────────────────────────────────────
      loginTitle:           'Logáil isteach le leanúint',
      loginHint:            'Úsáid do chuntas Gmail chun fiosrúcháin a sheoladh',
      loginEmail:           'Seoladh Gmail',
      loginPassword:        'Pasfhocal',
      loginPasswordHint:    'Ar a laghad 8 carachtar, uimhir amháin ar a laghad',
      loginContinue:        'Lean ar aghaidh',
      logout:               'Logáil amach',

      // ── Contact / lead form ──────────────────────────────
      contactTitle:     'Déan Teagmháil',
      fullNameLabel:    'Ainm Iomlán',
      emailLabel:       'Seoladh Ríomhphoist',
      phoneLabel:       'Uimhir Fóin',
      messageLabel:     'Teachtaireacht',
      fullName:         'Ainm Iomlán',
      email:            'Seoladh Ríomhphoist',
      phone:            'Uimhir Fóin',
      send:             'Seol Fiosrúchán',
      sending:          'Ag seoladh…',

      // ── Success state ────────────────────────────────────
      enquirySent:      'Fiosrúchán seolta!',
      enquirySub:       'Rachaimid i dteagmháil leat faoin maoin seo go luath.',

      // ── No-results messages ──────────────────────────────
      noExactMatches:   'Níor aimsíodh torthaí beachta, ach seo roinnt roghanna cosúla:',
      noResults:        'Níor aimsíodh aon mhaoin don chuardach sin. Déan iarracht do scagairí a choigeartú.',
      noPremium:        'Níor aimsíodh maoin phréimhe sa cheantar sin.\nBain triail as an scagaire Préimhe a bhaint nó cuardaigh suíomh difriúil.',
      noStandard:       'Níor aimsíodh maoin chaighdeánach sa cheantar sin.\nBain triail as an scagaire Caighdeánach a bhaint nó cuardaigh suíomh difriúil.',
      noConnect:        'Tá brón orm, níorbh fhéidir nasc a dhéanamh leis an bhfreastalaí. Bain triail as arís.',
      noReconnect:      'Tá brón orm, níorbh fhéidir athnascadh. Bain triail as arís.',

      // ── Results summary ──────────────────────────────────
      bestMatches:      'Ag taispeáint na torthaí is fearr',
      found:            'Fuarthas',
      showing:          'Ag taispeáint',
      sale:             'díol',
      rental:           'cíos',
      property:         'maoin',
      properties:       'maoin',
      moreResults:      '— caol an cuardach chun torthaí a theorannú.',

      // ── PropertyCard / modal ─────────────────────────────
      premium:              'Préimhe',
      forSale:              'Le Díol',
      forRent:              'Le Cíos',
      price:                'Praghas',
      bed:                  'Leaba',
      bath:                 'Folcadh',
      viewDetails:          'Féach ar Shonraí',
      interestedSend:       'Suim agat? Seol fiosrúchán',
      phoneNumber:          'Uimhir Fóin',
      optional:             '(roghnach)',
      message:              'Teachtaireacht',
      done:                 'Déanta',
      enquirySentTitle:     'Fiosrúchán Seolta!',
      enquirySentMsg:       "Go raibh maith agat {{name}}! Rachaimid i dteagmháil leat faoi {{title}} go luath.",
      fullNamePlaceholder:  'Seán Ó Murchadha',
      emailPlaceholder:     'sean@sampla.ie',
      phonePlaceholder:     '+353 87 000 0000',
      messagePlaceholder:   "Tá suim agam in {{title}} agus ba mhaith liom féachaint a shocrú…",
      nameRequired:         'Tá ainm ag teastáil',
      emailRequired:        'Tá seoladh ríomhphoist ag teastáil',
      gmailOnly:            'Úsáid seoladh Gmail (m.sh. tú@gmail.com)',
      invalidEmail:         'Seoladh ríomhphoist neamhbhailí',
      phoneRequired:        'Tá uimhir fóin ag teastáil',
      invalidIrishPhone:    'Cuir isteach uimhir Éireannach bhailí (m.sh. 085 123 4567)',
      passwordRequired:     'Tá pasfhocal ag teastáil',
      passwordWeak:         'Ar a laghad 8 carachtar agus uimhir amháin ar a laghad',
      messageRequired:      'Tá teachtaireacht ag teastáil',
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  });

export default i18n;
