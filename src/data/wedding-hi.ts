import type {
  CoupleSectionConfig,
  CoverSection,
  EventsSection,
  FooterSectionConfig,
  HeroSection,
  Person,
  RsvpSection,
  SaveTheDateSection,
  SiteConfig,
  WeddingMeta,
} from "@/types/wedding";

type HindiOverrides = {
  site: Partial<SiteConfig>;
  couple: { groom: Partial<Person>; bride: Partial<Person> };
  wedding: Partial<WeddingMeta>;
  musicLabels: { play: string; pause: string; volume: string };
  sections: {
    opening: Partial<CoverSection>;
    hero: Partial<HeroSection>;
    couple: Partial<CoupleSectionConfig>;
    saveTheDate: Partial<SaveTheDateSection>;
    events: Omit<Partial<EventsSection>, "events"> & {
      events: Record<string, { title: string; time: string; description: string; venue: string }>;
    };
    rsvp: Partial<RsvpSection>;
    footer: Partial<FooterSectionConfig>;
  };
};

const hindiOverrides: HindiOverrides = {
  site: {
    title: "{groom.name} एवं {bride.name} — विवाह निमंत्रण",
    description: "{groom.name} एवं {bride.name} के विवाह समारोह में सादर आमंत्रित हैं।",
    lang: "hi",
    locale: "hi_IN",
    share: {
      title: "{groom.firstName} एवं {bride.firstName} का शुभ विवाह",
      description: "{wedding.dateLabel} · {wedding.venue}। हमारा निमंत्रण देखने के लिए स्पर्श करें।",
    },
  },
  couple: {
    groom: {
      name: "कुलदीप कुमार कान्दू",
      father: "छोटेल कान्दू",
      mother: "आशा देवी",
      imageAlt: "कुलदीप कुमार कान्दू",
    },
    bride: {
      name: "बंदना मद्धेशिया",
      father: "बृजेश मद्धेशिया",
      mother: "सुमन देवी",
      imageAlt: "बंदना मद्धेशिया",
    },
  },
  wedding: {
    time: "सायं 7:00 बजे",
    venue: "मुजाहना लाला (भुजौली), रामपुर अवस्थी, देवरिया, उत्तर प्रदेश",
  },
  musicLabels: {
    play: "संगीत चलाएँ",
    pause: "संगीत रोकें",
    volume: "आवाज़",
  },
  sections: {
    opening: {
      eyebrow: "शुभ विवाह का निमंत्रण",
      title: "कुलदीप कुमार कान्दू एवं बंदना मद्धेशिया",
      tapLabel: "निमंत्रण देखने के लिए स्पर्श करें",
      scrollLabel: "नीचे जाएँ",
    },
    hero: {
      eyebrow: "शुभ विवाह का निमंत्रण",
      title: "कुलदीप कुमार कान्दू एवं बंदना मद्धेशिया",
      scrollLabel: "नीचे जाएँ",
    },
    couple: {
      eyebrow: "हमारा परिचय",
      title: "वर-वधू",
      subtitle: "दो दिल, एक सुंदर सफ़र।",
      quote: "दो दिलों का सुंदर सफ़र — पवित्र बंधन और मोगरे की माला से जुड़ा।",
      people: [
        { ref: "groom", label: "वर", relation: "सुपुत्र" },
        { ref: "bride", label: "वधू", relation: "सुपुत्री" },
      ],
    },
    saveTheDate: {
      eyebrow: "एक छोटी-सी खुशख़बरी",
      title: "तिथि सुरक्षित रखें",
      description: "इस मुहर के पीछे वह दिन है जो हमारे नए सफ़र की शुरुआत करेगा। हमारी शुभ तिथि जानने के लिए नीचे खींचें।",
      sealLabel: "नीचे खींचें",
      revealedLabel: "हम विवाह कर रहे हैं",
      pullLabel: "तिथि देखने के लिए नीचे खींचें",
      unitLabels: ["दिन", "घंटे", "मिनट", "सेकंड"],
    },
    events: {
      title: "शुभ विवाह के आयोजन",
      subtitle: "आपकी उपस्थिति हमारे लिए आनंद का विषय होगी।",
      tapLabel: "आयोजनों का निमंत्रण खोलें",
      labels: {
        close: "बंद करें",
        next: "अगला",
        previous: "पिछला",
        end: "समाप्त",
        directions: "रास्ता देखें",
        calendar: "कैलेंडर में जोड़ें",
        eventPrefix: "आयोजन",
        dressCode: "वेशभूषा",
        notes: "विशेष सूचना",
        open: "विवरण देखें",
        when: "समय",
        where: "स्थान",
        backCover: "पुस्तिका का पिछला आवरण। विवाह आयोजनों की पुस्तिका बंद करें।",
        bookRegion: "विवाह आयोजनों की संवादात्मक पुस्तिका। बटन या स्वाइप से पन्ने पलटें।",
        previousPage: "पिछला पन्ना",
        nextPage: "अगला पन्ना",
        openBook: "विवाह आयोजनों की पुस्तिका खोलें",
      },
      events: {
        "subh-tilak": {
          title: "शुभ तिलक",
          time: "रात्रि 9:00 बजे",
          description: "परिवार के आशीर्वाद के साथ हर्षोल्लास से तिलक समारोह।",
          venue: "मुजाहना लाला (भुजौली), रामपुर अवस्थी, देवरिया, उत्तर प्रदेश",
        },
        "subh-haldi": {
          title: "शुभ हल्दी",
          time: "सायं 6:00 बजे से",
          description: "हल्दी, गेंदे के फूल और हँसी-खुशी के साथ उत्सव।",
          venue: "मुजाहना लाला (भुजौली), रामपुर अवस्थी, देवरिया, उत्तर प्रदेश",
        },
        "subh-vivah": {
          title: "शुभ विवाह",
          time: "सायं 7:00 बजे",
          description: "संगीत और आशीर्वाद के बीच पुष्प मंडप में पवित्र विवाह संस्कार।",
          venue: "मुजाहना लाला (भुजौली), रामपुर अवस्थी, देवरिया, उत्तर प्रदेश",
        },
        "family-gathering-farewell": {
          title: "पारिवारिक मिलन एवं विदाई",
          time: "सायं 7:00 बजे",
          description: "साथ मिलकर उत्सव मनाने और विदाई के लिए स्नेहिल पारिवारिक मिलन।",
          venue: "मुजाहना लाला (भुजौली), रामपुर अवस्थी, देवरिया, उत्तर प्रदेश",
        },
      },
    },
    rsvp: {
      eyebrow: "हमारा उत्सव",
      title: "विवाह स्थल एवं रास्ता",
      description: "मुजाहना लाला (भुजौली), रामपुर अवस्थी, देवरिया, उत्तर प्रदेश पहुँचने का रास्ता देखें।",
      footerNote: "आपके साथ यह खुशी मनाने की हमें बेसब्री से प्रतीक्षा है।",
    },
    footer: {
      quote: "दो आत्माएँ, एक दिल, एक सुंदर सफ़र।",
      monogram: "क एवं ब",
      names: "कुलदीप एवं बंदना",
      thanks: "हमारे उत्सव का हिस्सा बनने के लिए धन्यवाद",
    },
  },
};

export default hindiOverrides;
