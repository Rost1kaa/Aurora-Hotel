import type { Locale } from "@/lib/i18n/shared";

export type AdminMessages = {
  layout: {
    brand: string;
    nav: {
      dashboard: string;
      rooms: string;
      bookings: string;
    };
  };
  common: {
    yes: string;
    no: string;
    logout: string;
  };
  loginPage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  loginForm: {
    username: string;
    password: string;
    signIn: string;
    signingIn: string;
    configuredUsername: string;
    authFailed: string;
    unexpected: string;
  };
  dashboard: {
    title: string;
    description: string;
    cards: {
      totalRooms: string;
      bookings: string;
      pending: string;
      confirmed: string;
    };
    recentBookings: string;
    noBookings: string;
  };
  roomsPage: {
    title: string;
    description: string;
  };
  roomsCrud: {
    createRoom: string;
    editRoom: string;
    name: string;
    slug: string;
    shortDescription: string;
    fullDescription: string;
    pricePerNight: string;
    capacity: string;
    sizeSqm: string;
    bedType: string;
    viewType: string;
    seaView: string;
    cityView: string;
    gardenView: string;
    featuredOnHome: string;
    badges: string;
    highlights: string;
    amenities: string;
    roomImages: string;
    image: string;
    addUrl: string;
    pasteImageUrl: string;
    cloudinaryUpload: string;
    saveChanges: string;
    addRoom: string;
    saving: string;
    uploading: string;
    cancel: string;
    tableRoom: string;
    tableSlug: string;
    tableView: string;
    tableCapacity: string;
    tablePrice: string;
    tableFeatured: string;
    tableActions: string;
    imageUrlProtocolError: string;
    imageUrlInvalidError: string;
    oneImageRequiredError: string;
    requiredFieldsError: string;
    invalidPriceError: string;
    invalidCapacityError: string;
    invalidSizeError: string;
    saveFailedError: string;
    uploadFailedError: string;
    deleteFailedError: string;
    unexpectedError: string;
    deleteConfirm: string;
    editAria: string;
    deleteAria: string;
    removeImageAria: string;
  };
  bookingsPage: {
    title: string;
    description: string;
    reference: string;
    guest: string;
    room: string;
    dates: string;
    guests: string;
    status: string;
    statusPending: string;
    statusConfirmed: string;
    statusCancelled: string;
    to: string;
  };
};

const adminMessagesByLocale: Record<Locale, AdminMessages> = {
  ka: {
    layout: {
      brand: "AURORA ადმინი",
      nav: {
        dashboard: "დაფა",
        rooms: "ნომრები",
        bookings: "ჯავშნები",
      },
    },
    common: {
      yes: "კი",
      no: "არა",
      logout: "გასვლა",
    },
    loginPage: {
      eyebrow: "ადმინი",
      title: "პანელში შესვლა",
      description: "მართეთ ნომრები და დაჯავშნები ერთი ადგილიდან.",
    },
    loginForm: {
      username: "მომხმარებელი",
      password: "პაროლი",
      signIn: "შესვლა",
      signingIn: "მიმდინარეობს...",
      configuredUsername: "კონფიგურირებული მომხმარებელი",
      authFailed: "ავტორიზაცია ვერ შესრულდა.",
      unexpected: "მოულოდნელი შეცდომა. სცადეთ თავიდან.",
    },
    dashboard: {
      title: "ადმინის დაფა",
      description: "ნომრების ინვენტარის და ჯავშნების მოკლე მიმოხილვა.",
      cards: {
        totalRooms: "სულ ნომრები",
        bookings: "ჯავშნები",
        pending: "მოლოდინში",
        confirmed: "დადასტურებული",
      },
      recentBookings: "ბოლო ჯავშნები",
      noBookings: "ჯავშნები ჯერ არ არის.",
    },
    roomsPage: {
      title: "ნომრების მართვა",
      description: "დაამატეთ, განაახლეთ და წაშალეთ ნომრები.",
    },
    roomsCrud: {
      createRoom: "ნომრის დამატება",
      editRoom: "ნომრის რედაქტირება",
      name: "სახელი",
      slug: "სლაგი",
      shortDescription: "მოკლე აღწერა",
      fullDescription: "სრული აღწერა",
      pricePerNight: "ფასი (₾) / ღამე",
      capacity: "ტევადობა",
      sizeSqm: "ზომა (მ2)",
      bedType: "საწოლის ტიპი",
      viewType: "ხედის ტიპი",
      seaView: "ზღვის ხედი",
      cityView: "ქალაქის ხედი",
      gardenView: "ბაღის ხედი",
      featuredOnHome: "მთავარ გვერდზე გამოტანა",
      badges: "ბეიჯები",
      highlights: "გამორჩეული დეტალები (მძიმით/ახალი ხაზით)",
      amenities: "სერვისები (მძიმით/ახალი ხაზით)",
      roomImages: "ნომრის ფოტოები",
      image: "ფოტო",
      addUrl: "URL დამატება",
      pasteImageUrl: "ჩასვით ფოტო URL და დააჭირეთ დამატებას",
      cloudinaryUpload: "Cloudinary ატვირთვა",
      saveChanges: "ცვლილებების შენახვა",
      addRoom: "ნომრის დამატება",
      saving: "ინახება...",
      uploading: "იტვირთება...",
      cancel: "გაუქმება",
      tableRoom: "ნომერი",
      tableSlug: "სლაგი",
      tableView: "ხედი",
      tableCapacity: "ტევადობა",
      tablePrice: "ფასი",
      tableFeatured: "მთავარზე",
      tableActions: "ქმედებები",
      imageUrlProtocolError: "ფოტოს URL უნდა იწყებოდეს http:// ან https://",
      imageUrlInvalidError: "ფოტოს URL არასწორია.",
      oneImageRequiredError: "აუცილებელია მინიმუმ ერთი ფოტო.",
      requiredFieldsError: "სახელი, სლაგი და ფასი სავალდებულოა.",
      invalidPriceError: "ფასი უნდა იყოს ვალიდური დადებითი რიცხვი.",
      invalidCapacityError: "ტევადობა უნდა იყოს ვალიდური დადებითი რიცხვი.",
      invalidSizeError: "ნომრის ზომა მინიმუმ 10 მ2 უნდა იყოს.",
      saveFailedError: "ნომრის შენახვა ვერ მოხერხდა.",
      uploadFailedError: "ფოტოს ატვირთვა ვერ მოხერხდა.",
      deleteFailedError: "ნომრის წაშლა ვერ მოხერხდა.",
      unexpectedError: "მოულოდნელი შეცდომა. სცადეთ თავიდან.",
      deleteConfirm: "ნამდვილად წავშალოთ ეს ნომერი?",
      editAria: "რედაქტირება",
      deleteAria: "წაშლა",
      removeImageAria: "ფოტოს წაშლა",
    },
    bookingsPage: {
      title: "ჯავშნების სია",
      description: "დაჯავშნების ცოცხალი ჩანაწერები.",
      reference: "კოდი",
      guest: "სტუმარი",
      room: "ნომერი",
      dates: "თარიღები",
      guests: "სტუმრები",
      status: "სტატუსი",
      statusPending: "მოლოდინში",
      statusConfirmed: "დადასტურებული",
      statusCancelled: "გაუქმებული",
      to: "-დან",
    },
  },
  en: {
    layout: {
      brand: "AURORA ADMIN",
      nav: {
        dashboard: "Dashboard",
        rooms: "Rooms",
        bookings: "Bookings",
      },
    },
    common: {
      yes: "Yes",
      no: "No",
      logout: "Logout",
    },
    loginPage: {
      eyebrow: "Admin",
      title: "Sign in to Dashboard",
      description: "Manage room inventory and bookings in one place.",
    },
    loginForm: {
      username: "Username",
      password: "Password",
      signIn: "Sign in",
      signingIn: "Signing in...",
      configuredUsername: "Configured username",
      authFailed: "Authentication failed.",
      unexpected: "Unexpected error. Please retry.",
    },
    dashboard: {
      title: "Dashboard",
      description: "Overview of room inventory and booking activity.",
      cards: {
        totalRooms: "Total Rooms",
        bookings: "Bookings",
        pending: "Pending",
        confirmed: "Confirmed",
      },
      recentBookings: "Recent bookings",
      noBookings: "No bookings yet.",
    },
    roomsPage: {
      title: "Rooms",
      description: "Create, update, and delete room inventory.",
    },
    roomsCrud: {
      createRoom: "Create Room",
      editRoom: "Edit Room",
      name: "Name",
      slug: "Slug",
      shortDescription: "Short Description",
      fullDescription: "Full Description",
      pricePerNight: "Price (₾) / night",
      capacity: "Capacity",
      sizeSqm: "Size (m2)",
      bedType: "Bed Type",
      viewType: "View Type",
      seaView: "Sea View",
      cityView: "City View",
      gardenView: "Garden View",
      featuredOnHome: "Featured on Home",
      badges: "Badges",
      highlights: "Highlights (comma/new line)",
      amenities: "Amenities (comma/new line)",
      roomImages: "Room Images",
      image: "Image",
      addUrl: "Add URL",
      pasteImageUrl: "Paste image URL and click Add",
      cloudinaryUpload: "Cloudinary upload",
      saveChanges: "Save Changes",
      addRoom: "Add Room",
      saving: "Saving...",
      uploading: "Uploading...",
      cancel: "Cancel",
      tableRoom: "Room",
      tableSlug: "Slug",
      tableView: "View",
      tableCapacity: "Capacity",
      tablePrice: "Price",
      tableFeatured: "Featured",
      tableActions: "Actions",
      imageUrlProtocolError: "Image URL must start with http:// or https://",
      imageUrlInvalidError: "Image URL is invalid.",
      oneImageRequiredError: "At least one image is required.",
      requiredFieldsError: "Name, slug, and price are required.",
      invalidPriceError: "Price must be a valid positive number.",
      invalidCapacityError: "Capacity must be a valid positive number.",
      invalidSizeError: "Room size must be at least 10 m2.",
      saveFailedError: "Failed to save room.",
      uploadFailedError: "Image upload failed.",
      deleteFailedError: "Failed to delete room.",
      unexpectedError: "Unexpected error. Please retry.",
      deleteConfirm: "Delete this room?",
      editAria: "Edit",
      deleteAria: "Delete",
      removeImageAria: "Remove image",
    },
    bookingsPage: {
      title: "Bookings",
      description: "Live booking records.",
      reference: "Reference",
      guest: "Guest",
      room: "Room",
      dates: "Dates",
      guests: "Guests",
      status: "Status",
      statusPending: "Pending",
      statusConfirmed: "Confirmed",
      statusCancelled: "Cancelled",
      to: "to",
    },
  },
};

export function getAdminMessages(locale: Locale): AdminMessages {
  return adminMessagesByLocale[locale] ?? adminMessagesByLocale.ka;
}
