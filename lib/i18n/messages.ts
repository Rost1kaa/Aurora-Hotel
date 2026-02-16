import type { Locale } from "@/lib/i18n/shared";

type Messages = {
  navbar: {
    navItems: Array<{ href: string; label: string }>;
    cta: string;
    openMenu: string;
    closeMenu: string;
    menuTitle: string;
  };
  footer: {
    links: Array<{ href: string; label: string }>;
    tagline: string;
  };
  home: {
    brand: string;
    heroTitle: string;
    heroText: string;
    reserve: string;
    exploreRooms: string;
    trustItems: string[];
    featuredEyebrow: string;
    featuredTitle: string;
    featuredDesc: string;
    viewAllRooms: string;
    amenitiesEyebrow: string;
    amenitiesTitle: string;
    amenitiesDesc: string;
    testimonialsEyebrow: string;
    testimonialsTitle: string;
    testimonialsDesc: string;
    locationEyebrow: string;
    locationTitle: string;
    locationDesc: string;
    locationCta: string;
    offerEyebrow: string;
    offerTitle: string;
    offerCta: string;
  };
  about: {
    eyebrow: string;
    title: string;
    description: string;
    paragraph1: string;
    paragraph2: string;
    founded: string;
    rooms: string;
    rating: string;
  };
  amenitiesPage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  amenitiesItems: Record<
    string,
    {
      title: string;
      description: string;
    }
  >;
  roomsPage: {
    eyebrow: string;
    title: string;
    description: string;
    noResults: string;
    loadMore: string;
    helpText: string;
  };
  roomsFilters: {
    views: Array<{ value: string; label: string }>;
    priceRange: string;
    allPrices: string;
    upTo250: string;
    between251to400: string;
    over401: string;
    guests: string;
    any: string;
    guest1: string;
    guest2: string;
    guest3: string;
    guest4: string;
    reset: string;
    badges: string;
    badgesAny: string;
    viewType: string;
  };
  roomCard: {
    from: string;
    perNight: string;
    viewRoom: string;
  };
  roomDetail: {
    upToGuests: (count: number) => string;
    highlights: string;
    amenities: string;
    rate: string;
    perNight: string;
    bookRoom: string;
    askQuestion: string;
    cancellation: string;
    roomNotFound: string;
  };
  roomGallery: {
    close: string;
    previous: string;
    next: string;
  };
  bookingPage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  bookingForm: {
    steps: string[];
    bookingFailed: string;
    roomRequired: string;
    checkInRequired: string;
    checkOutRequired: string;
    guestsRequired: string;
    fullNameRequired: string;
    emailRequired: string;
    phoneRequired: string;
    unexpected: string;
    noRooms: string;
    room: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    fullName: string;
    fullNamePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    notes: string;
    notesPlaceholder: string;
    reviewTitle: string;
    guest: string;
    notesLabel: string;
    back: string;
    next: string;
    submitting: string;
    confirm: string;
    fallback: string;
  };
  bookingSuccess: {
    title: string;
    text: string;
    browse: string;
    home: string;
    supportPrefix: string;
    support: string;
  };
  contactPage: {
    title: string;
    heading: string;
    subheading: string;
    phone: string;
    email: string;
    address: string;
    hours: string;
    hoursValue: string;
    addressValue: string;
  };
  contactForm: {
    fullName: string;
    email: string;
    subject: string;
    message: string;
    fullNamePlaceholder: string;
    emailPlaceholder: string;
    subjectPlaceholder: string;
    messagePlaceholder: string;
    fullNameRequired: string;
    emailRequired: string;
    messageRequired: string;
    messageMin: string;
    reviewFields: string;
    success: string;
    unexpected: string;
    submit: string;
    sending: string;
    failed: string;
  };
  map: {
    title: string;
    hint: string;
  };
};

const messagesByLocale: Record<Locale, Messages> = {
  ka: {
    navbar: {
      navItems: [
        { href: "/", label: "მთავარი" },
        { href: "/rooms", label: "ნომრები" },
        { href: "/amenities", label: "სერვისები" },
        { href: "/about", label: "ჩვენ შესახებ" },
        { href: "/contact", label: "კონტაქტი" },
      ],
      cta: "დაჯავშნე ახლავე",
      openMenu: "მენიუს გახსნა",
      closeMenu: "მენიუს დახურვა",
      menuTitle: "მენიუ",
    },
    footer: {
      links: [
        { href: "/rooms", label: "ნომრები" },
        { href: "/booking", label: "დაჯავშნა" },
        { href: "/about", label: "ჩვენ შესახებ" },
        { href: "/contact", label: "კონტაქტი" },
      ],
      tagline: "თანამედროვე მინიმალისტური ჰოსპიტალობა ზღვისპირეთში.",
    },
    home: {
      brand: "Hotel AURORA",
      heroTitle: "თანამედროვე მინიმალისტური კომფორტი ზღვისპირას",
      heroText:
        "გააზრებული სივრცეები, პრემიუმ დეტალები და მშვიდი სერვისი დასვენებისა და საქმიანი ვიზიტებისთვის.",
      reserve: "დაჯავშნა",
      exploreRooms: "ნომრების ნახვა",
      trustItems: [
        "5,000+ კმაყოფილი სტუმარი",
        "ჯილდოს მფლობელი დიზაინ-კონცეფცია",
        "მშვიდი და თანამედროვე ატმოსფერო",
        "24/7 კონსიერჟ მომსახურება",
      ],
      featuredEyebrow: "რჩეული ნომრები",
      featuredTitle: "სივრცეები დასვენებისა და კონცენტრაციისთვის",
      featuredDesc:
        "თითოეული ნომერი შექმნილია კომფორტის, ბუნებრივი განათებისა და ფუნქციური დიზაინის პრინციპით.",
      viewAllRooms: "ყველა ნომრის ნახვა",
      amenitiesEyebrow: "სერვისები",
      amenitiesTitle: "პრემიუმ აუცილებელი სერვისები",
      amenitiesDesc: "ყველა სერვისი შერჩეულია სიმშვიდისა და კომფორტისთვის.",
      testimonialsEyebrow: "სტუმრების შეფასებები",
      testimonialsTitle: "რას ამბობენ ჩვენი სტუმრები",
      testimonialsDesc: "რეალური უკუკავშირი დიზაინსა და მომსახურებაზე ორიენტირებული მოგზაურებისგან.",
      locationEyebrow: "ლოკაცია",
      locationTitle: "ქალაქის ცენტრსა და ზღვისპირა პრომენადს შორის",
      locationDesc: "Hotel AURORA მდებარეობს პრესტიჟულ სანაპირო რაიონში, რესტორნებთან და ტრანსპორტთან ახლოს.",
      locationCta: "ლოკაციის დეტალები",
      offerEyebrow: "შეზღუდული შეთავაზება",
      offerTitle: "დაჯავშნე 3 ღამე და მე-4 მიიღე 50%-იანი ფასდაკლებით",
      offerCta: "შეთავაზების გააქტიურება",
    },
    about: {
      eyebrow: "ჩვენ შესახებ",
      title: "მშვიდი სასტუმროს გამოცდილება გააზრებული დიზაინით",
      description: "Hotel AURORA აერთიანებს პრემიუმ ჰოსპიტალობასა და თანამედროვე მინიმალისტურ არქიტექტურას.",
      paragraph1:
        "ჩვენი მიდგომა მარტივია: ვტოვებთ მხოლოდ მნიშვნელოვანს. ყოველი სივრცე შექმნილია სიმშვიდისა და კომფორტისთვის.",
      paragraph2:
        "ვთანამშრომლობთ ადგილობრივ შემქმნელებთან და მდგრად მომწოდებლებთან, რათა სტუმრობა იყოს მარტივი და შეუფერხებელი.",
      founded: "დაარსდა",
      rooms: "ნომერი",
      rating: "სტუმრის შეფასება",
    },
    amenitiesPage: {
      eyebrow: "სერვისები",
      title: "ყველაფერი, რაც გჭირდებათ ზედმეტის გარეშე",
      description: "ველნესიდან კონსიერჟ მომსახურებამდე, ყველაფერი შექმნილია მაქსიმალური კომფორტისთვის.",
    },
    amenitiesItems: {
      "a-spa": {
        title: "ველნეს სპა",
        description: "სიგნატურული თერაპიები, ორთქლის ოთახები და პირადი აღდგენითი ზონები.",
      },
      "a-pool": {
        title: "ინფინიტი აუზი",
        description: "გაცხელებული სახურავის აუზი ქალაქისა და ზღვის პანორამული ხედით.",
      },
      "a-gym": {
        title: "ფიტნეს დარბაზი",
        description: "24/7 სავარჯიშო სივრცე პრემიუმ ინვენტარით და აღდგენის ზონით.",
      },
      "a-dining": {
        title: "შეფის მაგიდა",
        description: "თანამედროვე ტესტინგ-მენიუ რეგიონული ინგრედიენტებით.",
      },
      "a-concierge": {
        title: "კონსიერჟი",
        description: "ინდივიდუალური დაგეგმვა ტრანსფერის, დაჯავშნების და გამოცდილებებისთვის.",
      },
      "a-wifi": {
        title: "მაღალსიჩქარიანი Wi-Fi",
        description: "სტაბილური, მაღალი სიჩქარის ქსელი ყველა ნომერსა და საერთო სივრცეში.",
      },
    },
    roomsPage: {
      eyebrow: "ნომრები",
      title: "იპოვეთ თქვენთვის იდეალური ნომერი",
      description: "გაფილტრეთ ბიუჯეტის, სტუმრების რაოდენობის და ხედის მიხედვით.",
      noResults: "თქვენს ფილტრებს შესაბამისი ნომრები ვერ მოიძებნა.",
      loadMore: "მეტის ნახვა",
      helpText: "არჩევაში დახმარება გჭირდებათ? დაიწყეთ დაჯავშნა და დაგეხმარებით.",
    },
    roomsFilters: {
      views: [
        { value: "All", label: "ყველა" },
        { value: "Sea View", label: "ზღვის ხედი" },
        { value: "City View", label: "ქალაქის ხედი" },
        { value: "Garden View", label: "ბაღის ხედი" },
      ],
      priceRange: "ფასის დიაპაზონი",
      allPrices: "ყველა ფასი",
      upTo250: "₾250-მდე",
      between251to400: "₾251 - ₾400",
      over401: "₾401+",
      guests: "სტუმრები",
      any: "ნებისმიერი",
      guest1: "1+ სტუმარი",
      guest2: "2+ სტუმარი",
      guest3: "3+ სტუმარი",
      guest4: "4+ სტუმარი",
      reset: "ფილტრების გასუფთავება",
      badges: "ბეიჯები",
      badgesAny: "ყველა ბეიჯი",
      viewType: "ხედის ტიპი",
    },
    roomCard: {
      from: "ფასი",
      perNight: "/ ღამე",
      viewRoom: "ნახვა",
    },
    roomDetail: {
      upToGuests: (count: number) => `მაქს. ${count} სტუმარი`,
      highlights: "გამორჩეული დეტალები",
      amenities: "სერვისები",
      rate: "ტარიფი",
      perNight: "ღამეში",
      bookRoom: "ამ ნომრის დაჯავშნა",
      askQuestion: "დაგვიკავშირდით",
      cancellation: "უფასო გაუქმება ჩექ-ინამდე 48 საათით ადრე.",
      roomNotFound: "ნომერი ვერ მოიძებნა",
    },
    roomGallery: {
      close: "გალერეის დახურვა",
      previous: "წინა ფოტო",
      next: "შემდეგი ფოტო",
    },
    bookingPage: {
      eyebrow: "დაჯავშნა",
      title: "დაჯავშნეთ თქვენი ვიზიტი",
      description: "ფორმა შედგება სამი მარტივი ნაბიჯისგან და დაჯავშნა მყისიერად დადასტურდება.",
    },
    bookingForm: {
      steps: ["სტუმრობა", "კონტაქტი", "დადასტურება"],
      bookingFailed: "დაჯავშნა ვერ შესრულდა. გადაამოწმეთ შეყვანილი მონაცემები.",
      roomRequired: "ნომრის არჩევა სავალდებულოა",
      checkInRequired: "ჩამოსვლის თარიღი სავალდებულოა",
      checkOutRequired: "გასვლის თარიღი სავალდებულოა",
      guestsRequired: "სტუმრების რაოდენობა სავალდებულოა",
      fullNameRequired: "სრული სახელი სავალდებულოა",
      emailRequired: "ელ-ფოსტა სავალდებულოა",
      phoneRequired: "ტელეფონის ნომერი სავალდებულოა",
      unexpected: "მოულოდნელი შეცდომა. სცადეთ ხელახლა.",
      noRooms: "ამ ეტაპზე ნომრები ხელმისაწვდომი არ არის. მოგვიანებით სცადეთ.",
      room: "ნომერი",
      checkIn: "ჩამოსვლა",
      checkOut: "გასვლა",
      guests: "სტუმრები",
      fullName: "სრული სახელი",
      fullNamePlaceholder: "მაგ.: ნინო კაპანაძე",
      email: "ელ-ფოსტა",
      emailPlaceholder: "name@email.com",
      phone: "ტელეფონი",
      phonePlaceholder: "+995 5XX XX XX XX",
      notes: "შენიშვნა (არასავალდებულო)",
      notesPlaceholder: "ჩამოსვლის დრო, დამატებითი მოთხოვნები...",
      reviewTitle: "გადაამოწმეთ დაჯავშნა",
      guest: "სტუმარი",
      notesLabel: "შენიშვნა",
      back: "უკან",
      next: "შემდეგი",
      submitting: "იგზავნება...",
      confirm: "დაჯავშნის დადასტურება",
      fallback: "-",
    },
    bookingSuccess: {
      title: "დაჯავშნა დადასტურდა",
      text: "გმადლობთ, რომ აირჩიეთ Hotel AURORA. თქვენი კოდის ნომერია:",
      browse: "ნომრების ნახვა",
      home: "მთავარზე დაბრუნება",
      supportPrefix: "დადასტურების წერილი რიგშია. ცვლილებები გინდათ?",
      support: "დაგვიკავშირდით",
    },
    contactPage: {
      title: "კონტაქტი",
      heading: "დავგეგმოთ თქვენი სტუმრობა",
      subheading: "მოგვწერეთ ნომრების არჩევის, ღონისძიებების და ინდივიდუალური მოთხოვნების შესახებ.",
      phone: "ტელეფონი",
      email: "ელ-ფოსტა",
      address: "მისამართი",
      hours: "სამუშაო საათები",
      hoursValue: "სტუმართა მომსახურება ხელმისაწვდომია 24/7",
      addressValue: "88 Aurora Coastline Ave, Red Bay District",
    },
    contactForm: {
      fullName: "სრული სახელი",
      email: "ელ-ფოსტა",
      subject: "თემა (არასავალდებულო)",
      message: "შეტყობინება",
      fullNamePlaceholder: "თქვენი სახელი და გვარი",
      emailPlaceholder: "name@email.com",
      subjectPlaceholder: "რით შეგვიძლია დაგეხმაროთ?",
      messagePlaceholder: "მოგვწერეთ თქვენი მოთხოვნა...",
      fullNameRequired: "სრული სახელი სავალდებულოა",
      emailRequired: "ელ-ფოსტა სავალდებულოა",
      messageRequired: "შეტყობინება სავალდებულოა",
      messageMin: "შეტყობინება მინიმუმ 5 სიმბოლო უნდა იყოს",
      reviewFields: "გთხოვთ, მონიშნული ველები შეავსოთ სწორად.",
      success: "შეტყობინება წარმატებით გაიგზავნა. მალე დაგიკავშირდებით.",
      unexpected: "მოულოდნელი შეცდომა. სცადეთ ხელახლა.",
      submit: "გაგზავნა",
      sending: "იგზავნება...",
      failed: "გაგზავნა ვერ მოხერხდა.",
    },
    map: {
      title: "ინტერაქტიული რუკის ჩანაცვლება",
      hint: "პროდუქციაში ჩაანაცვლეთ Google Maps, Mapbox ან OpenStreetMap embed-ით.",
    },
  },
  en: {
    navbar: {
      navItems: [
        { href: "/", label: "Home" },
        { href: "/rooms", label: "Rooms" },
        { href: "/amenities", label: "Amenities" },
        { href: "/about", label: "About" },
        { href: "/contact", label: "Contact" },
      ],
      cta: "Book Now",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      menuTitle: "Menu",
    },
    footer: {
      links: [
        { href: "/rooms", label: "Rooms" },
        { href: "/booking", label: "Booking" },
        { href: "/about", label: "About" },
        { href: "/contact", label: "Contact" },
      ],
      tagline: "Modern minimal hospitality on the coast.",
    },
    home: {
      brand: "Hotel AURORA",
      heroTitle: "Modern Minimal Comfort by the Coast",
      heroText:
        "Purposeful spaces, premium details, and calm hospitality designed for restful stays and sharp business travel.",
      reserve: "Reserve Your Stay",
      exploreRooms: "Explore Rooms",
      trustItems: [
        "Trusted by 5,000+ guests",
        "Awarded luxury design stay",
        "Calm, modern minimal ambiance",
        "24/7 concierge support",
      ],
      featuredEyebrow: "Featured Rooms",
      featuredTitle: "Spaces Designed for Focus and Rest",
      featuredDesc: "Each room is crafted with clean material contrast, generous daylight, and subtle luxury details.",
      viewAllRooms: "View all rooms",
      amenitiesEyebrow: "Amenities",
      amenitiesTitle: "Premium Essentials Without Clutter",
      amenitiesDesc: "Every amenity is selected to support calm, comfort, and frictionless routines.",
      testimonialsEyebrow: "Testimonials",
      testimonialsTitle: "What Guests Say",
      testimonialsDesc: "Consistent feedback from travelers who value design-forward hospitality and thoughtful service.",
      locationEyebrow: "Location",
      locationTitle: "Between the City Core and the Sea Promenade",
      locationDesc: "Hotel AURORA is placed in the premium waterfront district, minutes from dining, galleries, and transport links.",
      locationCta: "View Location Details",
      offerEyebrow: "Limited Offer",
      offerTitle: "Stay 3 Nights, Get the 4th at 50% Off",
      offerCta: "Claim Offer",
    },
    about: {
      eyebrow: "About",
      title: "A Calm Hotel Experience Built Around Intentional Design",
      description: "Hotel AURORA blends premium hospitality with modern minimal architecture to deliver quiet, high-comfort stays.",
      paragraph1:
        "Our approach is simple: remove excess, keep what matters. Every room, corridor, and shared space is designed for clarity, comfort, and calm.",
      paragraph2:
        "We work with local creators, sustainable suppliers, and a service team trained to be precise, warm, and efficient. The result is a stay experience that feels effortless.",
      founded: "Founded",
      rooms: "Rooms",
      rating: "Guest Rating",
    },
    amenitiesPage: {
      eyebrow: "Amenities",
      title: "Everything You Need, Curated with Restraint",
      description: "From wellness and fitness to dining and concierge support, every service is designed to feel effortless.",
    },
    amenitiesItems: {
      "a-spa": {
        title: "Wellness Spa",
        description: "Signature treatments, steam rooms, and private recovery suites.",
      },
      "a-pool": {
        title: "Infinity Pool",
        description: "Heated rooftop pool with uninterrupted skyline and sea blend.",
      },
      "a-gym": {
        title: "Performance Gym",
        description: "24/7 training floor with premium equipment and recovery zone.",
      },
      "a-dining": {
        title: "Chef's Table",
        description: "Contemporary tasting menu built around regional ingredients.",
      },
      "a-concierge": {
        title: "Concierge",
        description: "Private planning for transfers, reservations, and experiences.",
      },
      "a-wifi": {
        title: "High-Speed Wi-Fi",
        description: "Enterprise-grade network access in all rooms and shared zones.",
      },
    },
    roomsPage: {
      eyebrow: "Rooms",
      title: "Find the Right Room for Your Stay",
      description: "Filter by budget, guest count, and view preferences to match your travel style.",
      noResults: "No rooms match your filters.",
      loadMore: "Load More",
      helpText: "Need help choosing? Start booking and we will assist.",
    },
    roomsFilters: {
      views: [
        { value: "All", label: "All" },
        { value: "Sea View", label: "Sea View" },
        { value: "City View", label: "City View" },
        { value: "Garden View", label: "Garden View" },
      ],
      priceRange: "Price Range",
      allPrices: "All prices",
      upTo250: "Up to ₾250",
      between251to400: "₾251 - ₾400",
      over401: "₾401+",
      guests: "Guests",
      any: "Any",
      guest1: "1+ guest",
      guest2: "2+ guests",
      guest3: "3+ guests",
      guest4: "4+ guests",
      reset: "Reset Filters",
      badges: "Badges",
      badgesAny: "All badges",
      viewType: "View Type",
    },
    roomCard: {
      from: "From",
      perNight: "/ night",
      viewRoom: "View Room",
    },
    roomDetail: {
      upToGuests: (count: number) => `Up to ${count} guests`,
      highlights: "Highlights",
      amenities: "Amenities",
      rate: "Rate",
      perNight: "per night",
      bookRoom: "Book This Room",
      askQuestion: "Ask a Question",
      cancellation: "Free cancellation up to 48 hours before check-in.",
      roomNotFound: "Room Not Found",
    },
    roomGallery: {
      close: "Close lightbox",
      previous: "Previous image",
      next: "Next image",
    },
    bookingPage: {
      eyebrow: "Booking",
      title: "Reserve Your Stay",
      description: "Complete your booking in three clear steps. Confirmation is instant once details are validated.",
    },
    bookingForm: {
      steps: ["Stay", "Guest", "Review"],
      bookingFailed: "Booking failed. Please review your details.",
      roomRequired: "Room selection is required",
      checkInRequired: "Check-in date is required",
      checkOutRequired: "Check-out date is required",
      guestsRequired: "Guest count is required",
      fullNameRequired: "Full name is required",
      emailRequired: "Email is required",
      phoneRequired: "Phone number is required",
      unexpected: "Unexpected error. Please try again.",
      noRooms: "No rooms are available right now. Please try again later.",
      room: "Room",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Guests",
      fullName: "Full name",
      fullNamePlaceholder: "Jane Smith",
      email: "Email",
      emailPlaceholder: "name@email.com",
      phone: "Phone",
      phonePlaceholder: "+1 (212) 555-0198",
      notes: "Notes (optional)",
      notesPlaceholder: "Arrival time, special requests...",
      reviewTitle: "Review your booking",
      guest: "Guest",
      notesLabel: "Notes",
      back: "Back",
      next: "Next",
      submitting: "Submitting...",
      confirm: "Confirm Booking",
      fallback: "-",
    },
    bookingSuccess: {
      title: "Booking Confirmed",
      text: "Thank you for choosing Hotel AURORA. Your reference ID is:",
      browse: "Browse Rooms",
      home: "Back to Home",
      supportPrefix: "A confirmation email has been queued for delivery. Need changes?",
      support: "Contact support",
    },
    contactPage: {
      title: "Contact",
      heading: "Let's Plan Your Stay",
      subheading: "Reach out for room guidance, event bookings, and tailored requests.",
      phone: "Phone",
      email: "Email",
      address: "Address",
      hours: "Hours",
      hoursValue: "Guest services available 24/7",
      addressValue: "88 Aurora Coastline Ave, Red Bay District",
    },
    contactForm: {
      fullName: "Full name",
      email: "Email",
      subject: "Subject (optional)",
      message: "Message",
      fullNamePlaceholder: "Your full name",
      emailPlaceholder: "name@email.com",
      subjectPlaceholder: "How can we help?",
      messagePlaceholder: "Share your request...",
      fullNameRequired: "Full name is required",
      emailRequired: "Email is required",
      messageRequired: "Message is required",
      messageMin: "Message must be at least 5 characters",
      reviewFields: "Please review the highlighted fields.",
      success: "Message sent successfully. Our team will reply shortly.",
      unexpected: "Unexpected error. Please try again.",
      submit: "Send Message",
      sending: "Sending...",
      failed: "Submission failed.",
    },
    map: {
      title: "Interactive map placeholder",
      hint: "Replace with Google Maps, Mapbox, or OpenStreetMap embed in production.",
    },
  },
};

export function getMessages(locale: Locale) {
  return messagesByLocale[locale] ?? messagesByLocale.ka;
}
