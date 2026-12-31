// membership-config.js — the ONLY file you must edit.

// 1) Firebase Console → Project settings → Your apps → Web app → copy the config here
export const firebaseConfig = {
  apiKey: "AIzaSyCcQo2MIEAoo6BiGvkxcH8jn6-Jz5M7zxk",
  authDomain: "templatewing-a3da8.firebaseapp.com",
  projectId: "templatewing-a3da8",
  storageBucket: "templatewing-a3da8.firebasestorage.app",
  messagingSenderId: "473345778929",
  appId: "1:473345778929:web:5f715a072f290260fc3550"
};

// Set this after deploying the Cloudflare Worker. Leave blank until deployment is complete.
export const AUTH_API_BASE = "https://templatewing-email-otp.templatewing.workers.dev";

// 2) Your plans. Order = lowest → highest. The first one must stay "free".
export const TIERS = {
  free:    { name: "Free",    price: "$0",    period: "",       perks: ["Free templates", "Create an account", "Email support"] },
  pro:     { name: "Pro",     price: "$9",    period: "/month", perks: ["Everything in Free", "All Pro templates", "Unlimited downloads", "Priority support"], featured: true },
  premium: { name: "Premium", price: "$99",   period: "/year",  perks: ["Everything in Pro", "Premium templates", "Source files", "Lifetime updates"] }
};

// 3) How members pay (international). Shown on the pricing page after they pick a plan.
//    Each method can have ONE `link`, or a separate checkout link per plan in `links`.
//    Flow: member pays -> pastes the order/transaction ID -> you approve it in admin.html.
//    Stripe is not available in Bangladesh, and Lemon Squeezy is shutting down on 31 Mar 2027,
//    so use hosted-checkout sellers like Gumroad/Payhip plus direct methods (Payoneer, Wise, USDT).
export const PAYMENT_METHODS = [
  { id: "card", label: "Card / PayPal (Gumroad)",
    links: { pro: "https://YOURNAME.gumroad.com/l/pro-monthly", premium: "https://YOURNAME.gumroad.com/l/premium-yearly" },
    instructions: "Pay on the secure checkout page, then paste your order ID (from the receipt email) below." },
  { id: "payhip", label: "Card / PayPal (Payhip)",
    links: { pro: "https://payhip.com/b/XXXXX", premium: "https://payhip.com/b/YYYYY" },
    instructions: "Pay on the checkout page, then paste your order ID from the receipt email below." },
  { id: "usdt", label: "USDT (TRC20)",
    instructions: "Send the exact amount in USDT to wallet: YOUR_TRC20_ADDRESS (TRC20 network only), then paste the transaction hash below." },
  { id: "payoneer", label: "Payoneer / Wise",
    instructions: "Request a payment to: YOUR_EMAIL. Pay it, then paste the transaction reference below." }
];

// 4) Page paths (change if your files live in a folder)
export const PATHS = { home: "/", login: "/login", account: "/account", pricing: "/pricing" };
