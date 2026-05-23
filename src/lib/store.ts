import { auth, db, isFirebaseConfigured } from "./firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail as fbSendReset,
  onAuthStateChanged as fbOnAuthChange,
  updateProfile as fbUpdateProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";

// TYPES DEFINITIONS
export interface UserProfile {
  uid: string;
  business_name: string;
  email: string;
  created_at: string;
  plan: "starter" | "pro" | "agency";
  google_place_id?: string;
  google_review_link?: string;
}

export interface Customer {
  id: string;
  customer_name: string;
  phone: string;
  email: string;
  review_sent: boolean;
  created_at: string;
  user_id: string;
}

export interface Review {
  id: string;
  customer_name: string;
  review_text: string;
  rating: number; // 1-5
  ai_reply?: {
    professional: string;
    friendly: string;
    seo: string;
  };
  created_at: string;
  user_id: string;
}

export interface DashboardStats {
  totalRequestsSent: number;
  totalReviewsReceived: number;
  averageRating: number;
  pendingRequests: number;
  growthData: { month: string; reviews: number; rating: number }[];
  conversionRate: number; // requests vs reviews percentage
  responseRate: number; // replied reviews vs total reviews percentage
}

// MOCK DATA SEED
const DEFAULT_BUSINESS_PROFILE: UserProfile = {
  uid: "mock-user-123",
  business_name: "Sprout Cafe & Bakery",
  email: "owner@sproutcafe.com",
  created_at: new Date().toISOString(),
  plan: "pro",
  google_place_id: "ChIJuQG3ZxlYwokR42K5sQnI8-8",
  google_review_link: "https://search.google.com/local/writereview?placeid=ChIJuQG3ZxlYwokR42K5sQnI8-8",
};

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    customer_name: "John Doe",
    phone: "+1 (555) 123-4567",
    email: "john.doe@gmail.com",
    review_sent: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    user_id: "mock-user-123",
  },
  {
    id: "cust-2",
    customer_name: "Sarah Jenkins",
    phone: "+1 (555) 234-5678",
    email: "sarah.j@yahoo.com",
    review_sent: true,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    user_id: "mock-user-123",
  },
  {
    id: "cust-3",
    customer_name: "Michael Chen",
    phone: "+1 (555) 345-6789",
    email: "mchen@gmail.com",
    review_sent: false,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    user_id: "mock-user-123",
  },
  {
    id: "cust-4",
    customer_name: "David Rodriguez",
    phone: "+1 (555) 456-7890",
    email: "david.rodriguez@outlook.com",
    review_sent: true,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    user_id: "mock-user-123",
  },
  {
    id: "cust-5",
    customer_name: "Amanda Miller",
    phone: "+1 (555) 567-8901",
    email: "amanda.m@gmail.com",
    review_sent: false,
    created_at: new Date().toISOString(), // today
    user_id: "mock-user-123",
  },
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: "rev-1",
    customer_name: "John Doe",
    review_text: "I absolutely love Sprout Cafe! The sourdough bread is out of this world and the matcha latte is perfectly whisked. The atmosphere is very cozy, making it a great place to work.",
    rating: 5,
    ai_reply: {
      professional: "Thank you for the wonderful feedback, John! We take pride in our sourdough bread and matcha lattes. We're glad you enjoyed our cozy workspace environment and look forward to welcoming you back soon.",
      friendly: "Thanks so much, John! So glad you love the sourdough and matcha! Can't wait to see you back in your cozy workspace corner soon!",
      seo: "Thank you for reviewing Sprout Cafe & Bakery in Seattle. We are thrilled to be called the best place for fresh sourdough bread and matcha lattes. See you soon!"
    },
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    user_id: "mock-user-123",
  },
  {
    id: "rev-2",
    customer_name: "Sarah Jenkins",
    review_text: "Excellent customer service! Sarah was super helpful when planning our corporate lunch event. The pastries were fresh and delicious.",
    rating: 5,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    user_id: "mock-user-123",
  },
  {
    id: "rev-3",
    customer_name: "David Rodriguez",
    review_text: "The food was decent, but we waited 45 minutes for our breakfast wraps on a Sunday morning. It was very noisy and nobody came to check on our order. Hopefully they can improve service speed.",
    rating: 2,
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    user_id: "mock-user-123",
  },
  {
    id: "rev-4",
    customer_name: "Unknown Customer",
    review_text: "Nice little spot in the downtown area. Coffee is strong and pastries are good. A bit pricey but worth it for the quality.",
    rating: 4,
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    user_id: "mock-user-123",
  }
];

const DEFAULT_GROWTH_DATA = [
  { month: "Jan", reviews: 5, rating: 4.2 },
  { month: "Feb", reviews: 8, rating: 4.3 },
  { month: "Mar", reviews: 12, rating: 4.5 },
  { month: "Apr", reviews: 16, rating: 4.4 },
  { month: "May", reviews: 22, rating: 4.6 },
];

// Helper to interact with LocalStorage safely
const getLocalStorage = (key: string, fallback: any) => {
  if (typeof window === "undefined") return fallback;
  try {
    const val = localStorage.getItem(key);
    if (!val || val === "undefined") return fallback;
    return JSON.parse(val);
  } catch (e) {
    console.error("Error reading localStorage key", key, e);
    return fallback;
  }
};

const setLocalStorage = (key: string, value: any) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Error writing localStorage key", key, e);
    }
  }
};

// Deterministic mock user ID generator
const getMockUid = (email: string): string => {
  const safeEmail = email.toLowerCase().trim();
  if (safeEmail === "owner@sproutcafe.com") {
    return "mock-user-123";
  }
  let hash = 0;
  for (let i = 0; i < safeEmail.length; i++) {
    hash = (hash << 5) - hash + safeEmail.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return `mock-user-${Math.abs(hash).toString(36)}`;
};

// Partition helpers for user-scoped data
const getUserData = <T>(userId: string, type: "profile" | "customers" | "reviews", fallback: T): T => {
  const key = `rb_${type}_${userId}`;
  return getLocalStorage(key, fallback);
};

const setUserData = (userId: string, type: "profile" | "customers" | "reviews", value: any) => {
  const key = `rb_${type}_${userId}`;
  setLocalStorage(key, value);
};

// Initial setup for mock store
const initMockData = () => {
  if (typeof window === "undefined") return;
  
  // Seed Sprout Cafe demo account
  const sproutUid = "mock-user-123";
  if (!localStorage.getItem(`rb_profile_${sproutUid}`)) {
    setLocalStorage(`rb_profile_${sproutUid}`, DEFAULT_BUSINESS_PROFILE);
  }
  if (!localStorage.getItem(`rb_customers_${sproutUid}`)) {
    setLocalStorage(`rb_customers_${sproutUid}`, DEFAULT_CUSTOMERS);
  }
  if (!localStorage.getItem(`rb_reviews_${sproutUid}`)) {
    setLocalStorage(`rb_reviews_${sproutUid}`, DEFAULT_REVIEWS);
  }
  
  // Set default logged in user if not present
  if (!localStorage.getItem("rb_logged_in_user")) {
    setLocalStorage("rb_logged_in_user", DEFAULT_BUSINESS_PROFILE);
  }
};

// Unified Data Store Interface
class DataStore {
  mode: "live" | "mock";
  private authListeners: ((user: UserProfile | null) => void)[] = [];

  constructor() {
    this.mode = isFirebaseConfigured ? "live" : "mock";
    if (this.mode === "mock") {
      initMockData();
    }
  }

  isLive() {
    return this.mode === "live";
  }

  private notifyAuthChange(user: UserProfile | null) {
    this.authListeners.forEach((listener) => {
      try {
        listener(user);
      } catch (e) {
        console.error("Error in auth listener callback", e);
      }
    });
  }

  // --- AUTH SERVICES ---

  async signUp(email: string, password: string, businessName: string): Promise<UserProfile> {
    if (this.mode === "mock") {
      const uid = getMockUid(email);
      const mockProfile: UserProfile = {
        uid,
        business_name: businessName,
        email: email.toLowerCase().trim(),
        created_at: new Date().toISOString(),
        plan: "starter",
        google_review_link: "https://search.google.com/local/writereview?placeid=mock-place-id",
      };
      
      setUserData(uid, "profile", mockProfile);
      setUserData(uid, "customers", []);
      setUserData(uid, "reviews", []);
      
      setLocalStorage("rb_logged_in_user", mockProfile);
      this.notifyAuthChange(mockProfile);
      return mockProfile;
    } else {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await fbUpdateProfile(user, { displayName: businessName });
      
      const userProfile: UserProfile = {
        uid: user.uid,
        business_name: businessName,
        email: email,
        created_at: new Date().toISOString(),
        plan: "starter",
        google_review_link: "",
      };

      await setDoc(doc(db, "users", user.uid), userProfile);
      return userProfile;
    }
  }

  async signIn(email: string, password: string): Promise<UserProfile> {
    if (this.mode === "mock") {
      const uid = getMockUid(email);
      
      const isDemo = uid === "mock-user-123";
      const fallbackProfile: UserProfile = isDemo 
        ? DEFAULT_BUSINESS_PROFILE
        : {
            uid,
            business_name: email.split("@")[0].toUpperCase() + " Shop",
            email: email.toLowerCase().trim(),
            created_at: new Date().toISOString(),
            plan: "starter",
            google_review_link: "https://search.google.com/local/writereview?placeid=mock-" + uid,
          };

      const profile = getUserData(uid, "profile", fallbackProfile);
      setUserData(uid, "profile", profile);

      setLocalStorage("rb_logged_in_user", profile);
      this.notifyAuthChange(profile);
      return profile;
    } else {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
      if (userDoc.exists()) {
        return userDoc.data() as UserProfile;
      } else {
        // Fallback profile if user document doesn't exist
        const profile: UserProfile = {
          uid: userCredential.user.uid,
          business_name: userCredential.user.displayName || "My Business",
          email: userCredential.user.email || email,
          created_at: new Date().toISOString(),
          plan: "starter",
        };
        await setDoc(doc(db, "users", userCredential.user.uid), profile);
        return profile;
      }
    }
  }

  async signOut(): Promise<void> {
    if (this.mode === "mock") {
      if (typeof window !== "undefined") {
        localStorage.removeItem("rb_logged_in_user");
      }
      this.notifyAuthChange(null);
    } else {
      await fbSignOut(auth);
    }
  }

  async forgotPassword(email: string): Promise<void> {
    if (this.mode === "mock") {
      // Mock alert success
      return Promise.resolve();
    } else {
      await fbSendReset(auth, email);
    }
  }

  onAuthStateChanged(callback: (user: UserProfile | null) => void): () => void {
    if (this.mode === "mock") {
      this.authListeners.push(callback);
      
      // Call immediately
      const currentUser = this.getCurrentUser();
      callback(currentUser);

      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === "rb_logged_in_user") {
          const user = e.newValue ? JSON.parse(e.newValue) : null;
          callback(user);
        }
      };

      if (typeof window !== "undefined") {
        window.addEventListener("storage", handleStorageChange);
      }

      return () => {
        this.authListeners = this.authListeners.filter((l) => l !== callback);
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", handleStorageChange);
        }
      };
    } else {
      return fbOnAuthChange(auth, async (fbUser) => {
        if (fbUser) {
          const userDoc = await getDoc(doc(db, "users", fbUser.uid));
          if (userDoc.exists()) {
            callback(userDoc.data() as UserProfile);
          } else {
            callback({
              uid: fbUser.uid,
              business_name: fbUser.displayName || "My Business",
              email: fbUser.email || "",
              created_at: new Date().toISOString(),
              plan: "starter",
            });
          }
        } else {
          callback(null);
        }
      });
    }
  }

  getCurrentUser(): UserProfile | null {
    if (this.mode === "mock") {
      return getLocalStorage("rb_logged_in_user", null);
    } else {
      const fbUser = auth?.currentUser;
      if (!fbUser) return null;
      return {
        uid: fbUser.uid,
        business_name: fbUser.displayName || "My Business",
        email: fbUser.email || "",
        created_at: new Date().toISOString(),
        plan: "starter",
      };
    }
  }

  // --- SETTINGS MANAGEMENT ---

  async getBusinessSettings(userId: string): Promise<UserProfile> {
    if (this.mode === "mock") {
      const isDemo = userId === "mock-user-123";
      const fallback = isDemo ? DEFAULT_BUSINESS_PROFILE : {
        uid: userId,
        business_name: "My Business",
        email: "",
        created_at: new Date().toISOString(),
        plan: "starter" as const,
      };
      return getUserData(userId, "profile", fallback);
    } else {
      const userDoc = await getDoc(doc(db, "users", userId));
      return userDoc.data() as UserProfile;
    }
  }

  async updateBusinessSettings(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    if (this.mode === "mock") {
      const isDemo = userId === "mock-user-123";
      const fallback = isDemo ? DEFAULT_BUSINESS_PROFILE : {
        uid: userId,
        business_name: "My Business",
        email: "",
        created_at: new Date().toISOString(),
        plan: "starter" as const,
      };
      const current = getUserData(userId, "profile", fallback);
      const updated = { ...current, ...updates };
      setUserData(userId, "profile", updated);
      
      // Update active session if it's the current user
      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.uid === userId) {
        setLocalStorage("rb_logged_in_user", updated);
        this.notifyAuthChange(updated);
      }
      return updated;
    } else {
      const userDocRef = doc(db, "users", userId);
      await updateDoc(userDocRef, updates as any);
      const userDoc = await getDoc(userDocRef);
      return userDoc.data() as UserProfile;
    }
  }

  // --- CUSTOMER MANAGEMENT ---

  async getCustomers(userId: string): Promise<Customer[]> {
    if (this.mode === "mock") {
      const fallback = userId === "mock-user-123" ? DEFAULT_CUSTOMERS : [];
      return getUserData(userId, "customers", fallback);
    } else {
      const q = query(collection(db, "customers"), where("user_id", "==", userId), orderBy("created_at", "desc"));
      const querySnapshot = await getDocs(q);
      const customers: Customer[] = [];
      querySnapshot.forEach((docSnap) => {
        customers.push({ id: docSnap.id, ...docSnap.data() } as Customer);
      });
      return customers;
    }
  }

  async addCustomer(customer: Omit<Customer, "id">): Promise<Customer> {
    if (this.mode === "mock") {
      const userId = customer.user_id;
      const fallback = userId === "mock-user-123" ? DEFAULT_CUSTOMERS : [];
      const customers = getUserData(userId, "customers", fallback);
      const newCustomer: Customer = {
        ...customer,
        id: "cust-" + Math.random().toString(36).substring(2, 9),
      };
      customers.unshift(newCustomer);
      setUserData(userId, "customers", customers);
      return newCustomer;
    } else {
      const docRef = await addDoc(collection(db, "customers"), customer);
      return { id: docRef.id, ...customer };
    }
  }

  async updateCustomer(id: string, updates: Partial<Customer>): Promise<void> {
    if (this.mode === "mock") {
      const currentUser = this.getCurrentUser();
      const userId = currentUser ? currentUser.uid : "mock-user-123";
      const fallback = userId === "mock-user-123" ? DEFAULT_CUSTOMERS : [];
      const customers = getUserData(userId, "customers", fallback);
      const updated = customers.map((c: Customer) => (c.id === id ? { ...c, ...updates } : c));
      setUserData(userId, "customers", updated);
    } else {
      const docRef = doc(db, "customers", id);
      await updateDoc(docRef, updates as any);
    }
  }

  async deleteCustomer(id: string): Promise<void> {
    if (this.mode === "mock") {
      const currentUser = this.getCurrentUser();
      const userId = currentUser ? currentUser.uid : "mock-user-123";
      const fallback = userId === "mock-user-123" ? DEFAULT_CUSTOMERS : [];
      const customers = getUserData(userId, "customers", fallback);
      const filtered = customers.filter((c: Customer) => c.id !== id);
      setUserData(userId, "customers", filtered);
    } else {
      await deleteDoc(doc(db, "customers", id));
    }
  }

  // --- REVIEW MANAGEMENT ---

  async getReviews(userId: string): Promise<Review[]> {
    if (this.mode === "mock") {
      const fallback = userId === "mock-user-123" ? DEFAULT_REVIEWS : [];
      return getUserData(userId, "reviews", fallback);
    } else {
      const q = query(collection(db, "reviews"), where("user_id", "==", userId), orderBy("created_at", "desc"));
      const querySnapshot = await getDocs(q);
      const reviews: Review[] = [];
      querySnapshot.forEach((docSnap) => {
        reviews.push({ id: docSnap.id, ...docSnap.data() } as Review);
      });
      return reviews;
    }
  }

  async addReview(review: Omit<Review, "id">): Promise<Review> {
    if (this.mode === "mock") {
      const userId = review.user_id;
      const fallback = userId === "mock-user-123" ? DEFAULT_REVIEWS : [];
      const reviews = getUserData(userId, "reviews", fallback);
      const newReview: Review = {
        ...review,
        id: "rev-" + Math.random().toString(36).substring(2, 9),
      };
      reviews.unshift(newReview);
      setUserData(userId, "reviews", reviews);
      return newReview;
    } else {
      const docRef = await addDoc(collection(db, "reviews"), review);
      return { id: docRef.id, ...review };
    }
  }

  async updateReviewReply(id: string, ai_reply: Review["ai_reply"]): Promise<void> {
    if (this.mode === "mock") {
      const currentUser = this.getCurrentUser();
      const userId = currentUser ? currentUser.uid : "mock-user-123";
      const fallback = userId === "mock-user-123" ? DEFAULT_REVIEWS : [];
      const reviews = getUserData(userId, "reviews", fallback);
      const updated = reviews.map((r: Review) => (r.id === id ? { ...r, ai_reply } : r));
      setUserData(userId, "reviews", updated);
    } else {
      const docRef = doc(db, "reviews", id);
      await updateDoc(docRef, { ai_reply });
    }
  }

  // --- DASHBOARD STATS MANAGEMENT ---

  async getStats(userId: string): Promise<DashboardStats> {
    const customers = await this.getCustomers(userId);
    const reviews = await this.getReviews(userId);

    const totalRequestsSent = customers.filter((c) => c.review_sent).length;
    const totalReviewsReceived = reviews.length;
    
    // Average rating
    const totalStars = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalReviewsReceived > 0 ? parseFloat((totalStars / totalReviewsReceived).toFixed(1)) : 0;
    
    const pendingRequests = customers.filter((c) => !c.review_sent).length;

    // Conversion rate
    const conversionRate = totalRequestsSent > 0 ? Math.round((totalReviewsReceived / totalRequestsSent) * 100) : 0;

    // Response rate (reviews with replies)
    const repliedCount = reviews.filter((r) => r.ai_reply && (r.ai_reply.professional || r.ai_reply.friendly)).length;
    const responseRate = totalReviewsReceived > 0 ? Math.round((repliedCount / totalReviewsReceived) * 100) : 0;

    // Dynamic growth data from real/mock databases combined with historic trend
    let growthData = [...DEFAULT_GROWTH_DATA];
    if (reviews.length > 0) {
      // Group reviews by month for the last few entries
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthlyCounts: { [key: string]: { count: number; stars: number } } = {};
      
      reviews.forEach((r) => {
        const date = new Date(r.created_at);
        const monthLabel = monthNames[date.getMonth()];
        if (!monthlyCounts[monthLabel]) {
          monthlyCounts[monthLabel] = { count: 0, stars: 0 };
        }
        monthlyCounts[monthLabel].count += 1;
        monthlyCounts[monthLabel].stars += r.rating;
      });

      // Overlay reviews onto growth data
      growthData = growthData.map((d) => {
        if (monthlyCounts[d.month]) {
          const monthReviews = monthlyCounts[d.month].count;
          const monthAvg = monthlyCounts[d.month].stars / monthReviews;
          return {
            month: d.month,
            reviews: d.reviews + monthReviews,
            rating: parseFloat(((d.rating + monthAvg) / 2).toFixed(1)),
          };
        }
        return d;
      });

      // Add current month if not exists
      const currentMonthLabel = monthNames[new Date().getMonth()];
      if (!growthData.some((g) => g.month === currentMonthLabel) && monthlyCounts[currentMonthLabel]) {
        growthData.push({
          month: currentMonthLabel,
          reviews: monthlyCounts[currentMonthLabel].count,
          rating: parseFloat((monthlyCounts[currentMonthLabel].stars / monthlyCounts[currentMonthLabel].count).toFixed(1)),
        });
      }
    }

    return {
      totalRequestsSent,
      totalReviewsReceived,
      averageRating,
      pendingRequests,
      growthData,
      conversionRate: Math.min(conversionRate, 100), // Cap at 100
      responseRate: Math.min(responseRate, 100),
    };
  }
}

export const store = new DataStore();
