// Type definitions for the application

type AppConfig = {
  _id?: string,
  name: string;
  email: string;
  contact: string;
  socials: {
    instagram: string,
    facebook: string,
    twitter: string,
    whatsapp: string,
  };
  address?: string;
  createdAt?: string,
  updatedAt?: string,
  sessionId?: string;
}

interface AuthContextType {
  user: Partial<UserInfo> | null;
  isAuthenticated: boolean;
  app: AppConfig;
  loading: boolean;
  setApp: React.Dispatch<React.SetStateAction<AppConfig>>;
  setUser: React.Dispatch<React.SetStateAction<Partial<UserInfo> | null>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
}

interface BookContextType {
  // isLoading: boolean;
  // isError: boolean;
  // errMsg: string;
  books: Book[];
  appState: AppState;
  reload: Reloads;
  setReload: React.Dispatch<React.SetStateAction<Reloads>>;
  setBooks: React.Dispatch<React.SetStateAction<Book[]>>;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (book: Book, quantity?: number) => void;
  updateQuantity: (cart: CartItem, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isLoading: boolean;
}

interface Book {
  id: string;
  title: string;
  subtitle: string;
  authors: string[];
  authorAvatar?: string;
  description: string;
  price: number;
  icon: string;
  coverImage: string;
  previewImages?: string[];
  keywords?: string[];
  isbn?: string;
  publisher?: string;
  publicationDate?: string;
  discount?: string;
  hardBack: boolean;
  pageCount: number;
  genre: string[];
  stockQuantity: number;
  rating?: number;
  ratingSource?: string;
  ratingsCount?: number;
  readingModes?: { image: boolean, text: boolean };
  createdAt: string;
  updatedAt: string;
  saved?: string[];
  source: 'google' | 'goodreads';
  status: 'public' | 'private';
}

interface UserInfo {
  id: string;
  deviceId: string;
  fullName: string | null;
  email: string;
  profilePicture: string | null;
  phoneNumber: string | null;
  role: string; // 1140 | 1155
  isAdmin: boolean;
  isLoggedIn: boolean;
  accessToken: string;
  refreshToken?: string;
  createdAt: string;
  updatedAt: string;
  provider: SignInMethodTypes;
  shippingAddress?: ShippingAddress;
}

type GoogleLoginDetails = {
  uid: string,
  displayName: string,
  email: string,
  photoURL: string,
  phoneNumber: string,
  accessToken: string,
  refreshToken: string
}

type CartStatus = 'pending' | 'completed';
type CartItem = {
  id?: string;
  book: Book;
  quantity: number;
  price: number;
  status: CartStatus;
  userId: string;
}

type Currency = "₦"

type FulfillmentMethod = 'ship' | 'stockpile';

interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  status: OrderStatus;
  totalAmount: number;
  currency: Currency;
  createdAt: string;
  updatedAt: string;
  shippingAddress: ShippingAddress;
  fulfillmentMethod?: FulfillmentMethod;
}

// interface OrderItem {
//   bookId: string;
//   title: string;
//   quantity: number;
//   priceAtPurchase: number;
// }

interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  state: string;
  phoneNumber: string;
  country: string;
  // zipCode: string;
}

interface SavedBooks {
  bookId: string;
  userId?: string;
  deviceId?: string;
}

type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
type ModalSelectionsType = 'books' | 'users' | 'orders' | 'overview' | 'homepage' | 'settings' | 'stockpiles';

type StockPileStatus = 'active' | 'fulfilled' | 'cancelled';

type StockPileItem = {
  id: string;
  book: Book;
  quantity: number;
  price: number;
  orderId: string;
  addedAt: string;
}

interface StockPile {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: StockPileItem[];
  status: StockPileStatus;
  createdAt: string;
  expiresAt: string;
  updatedAt: string;
  lastReminderSentAt?: string;
  remindersSentDays?: number[];
  closedAt?: string;
}

type HomepageSectionType = 'hero' | 'categoryCards' | 'bookGrid' | 'newsletter' | 'valueCards' | 'customText';

type HomepageCta = { label: string; link: string };

type HomepageHeroContent = {
  heading: string;
  subheading: string;
  backgroundImage: string;
  primaryCta: HomepageCta;
  secondaryCta: HomepageCta;
};

type HomepageCategoryCard = { icon: string; title: string; description: string; link: string; linkLabel: string };
type HomepageCategoryCardsContent = { heading: string; cards: HomepageCategoryCard[] };

type HomepageBookGridSource = 'featured' | 'bestsellers' | 'newArrivals';
type HomepageBookGridContent = { source: HomepageBookGridSource; heading: string; viewAllLink: string; viewAllLabel: string };

type HomepageNewsletterContent = { heading: string; subheading: string };

type HomepageValueCard = { icon: string; title: string; description: string };
type HomepageValueCardsContent = { heading: string; cards: HomepageValueCard[] };

type HomepageCustomTextContent = { heading: string; body: string };

type HomepageSectionContent =
  | HomepageHeroContent
  | HomepageCategoryCardsContent
  | HomepageBookGridContent
  | HomepageNewsletterContent
  | HomepageValueCardsContent
  | HomepageCustomTextContent;

type HomepageSection = {
  id: string;
  type: HomepageSectionType;
  visible: boolean;
  content: HomepageSectionContent;
};

type HomepageConfig = {
  sections: HomepageSection[];
  updatedAt: string;
};

interface UserPreferences {
  favoriteGenres: string[];
  wishlist: string[]; // Book IDs
}

type ResponseData<DATA> = {
  timestamp: string;
  message: string;
  statusCode: number;
  data: DATA
}

type ErrorResponse = {
  response: {
    data: {
      timestamp: string;
      error: {
        statusCode: number;
        success: boolean;
        message: string;
      }
    }
  }
}

type Rating = { bookId: string, rating: number }
type PriceRangePropTypes = { min: number, max: number, step?: number }

type GoogleAPIResponse = {
  items: GoogleResponse[]
}

type GoogleResponse = {
  volumeInfo: {
    title: string,
    authors: string[],
    publisher: string,
    publishedDate: string,
    description: string,
    industryIdentifiers: {
        type: string,
        identifier: string,
    }[],
    readingModes: { text: boolean, image: boolean },
    pageCount: number,
    printType: string,
    categories: string[],
    maturityRating: string, // not returned
    allowAnonLogging: false,
    contentVersion: string,
    imageLinks?: {
      smallThumbnail?: string,
      thumbnail?: string,
      small?: string,
      medium?: string,
      large?: string,
      extraLarge?: string,
    },
    language: string,
    previewLink: string,
    infoLink: string,
    canonicalVolumeLink: string
  }
}

type OpenLibrarySearchResponse = {
  docs: {
    title?: string,
    author_name?: string[],
    isbn?: string[],
    cover_i?: number,
  }[],
}

type GracieAudioAPIGoodReadResponse = {
  rating: string,
  ratingsCount: number,
  author: {
    id: number,
    name: string,
    isGoodreadsAuthor: boolean,
    profileUrl: string, // authors picture
    worksListUrl: string
  },
  title: string,
  description: {
    html: string,
    truncated: boolean,
    fullContentUrl: string,
  },
  bookTitleBare: string,
  rank: number,
  numPages: number,
  imageUrl: string,
  source: string,
}

type ReloadKeys = 'cart_reload' | 'platform_reload' | 'bookUpdate_reload' | 'order_reload';
type Reloads = Record<ReloadKeys, number>;

type Pagination<T> = {
  pageSize?: number;
  orderByField?: "createdAt" | "price" | "title" | "rating";
  orderDirection?: 'asc' | 'desc';
  lastDoc?: T;
}

type FilterQueries<T> = {
  pagination?: Pagination<T>;
  rating?: number;
  title?: string;
  price?: number;
  publisher?: string;
  author?: string;
  status?: Book["status"];
  createdAt?: string;
  genre?: string | null;
  genres?: string[];
}
