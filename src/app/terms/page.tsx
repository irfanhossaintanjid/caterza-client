import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service | Caterza",
  description: "Read the terms that govern using Caterza to discover catering packages and manage event bookings.",
};

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of These Terms",
    paragraphs: [
      "These Terms of Service govern your use of Caterza, an online catering service marketplace that helps customers discover catering packages and submit event booking requests. By creating an account or using the platform, you agree to these terms. If you do not agree, please do not use Caterza.",
    ],
  },
  {
    id: "eligibility",
    title: "Who Can Use Caterza",
    paragraphs: [
      "You must be at least 18 years old and able to enter into a binding agreement to use Caterza. You agree to provide accurate, current, and complete information and to keep it updated.",
      "You are responsible for maintaining the confidentiality of your sign-in credentials and for all activity under your account. Please tell us promptly if you believe your account has been used without permission.",
    ],
  },
  {
    id: "accounts-and-roles",
    title: "Accounts and Roles",
    paragraphs: [
      "Caterza uses role-based accounts so that each person can access the features that apply to them:",
    ],
    bullets: [
      "Customer accounts can browse packages, submit booking requests, manage bookings, and leave reviews for eligible completed events.",
      "Catering manager accounts can publish packages and respond to booking requests. Manager access is granted only when a Caterza admin authorizes a customer account or creates an official manager profile.",
      "Admin accounts oversee the marketplace, including categories, packages, bookings, and user roles. Admin access is never self-assigned.",
    ],
  },
  {
    id: "sign-up-and-role-safety",
    title: "Sign-Up and Role Safety",
    paragraphs: [
      "Creating an account with email or Google always creates a customer account by default. You may not attempt to select, change, or bypass roles through sign-up forms, API requests, or third-party profile data.",
      "Any change to a manager or admin role must be made through an authorized Caterza admin process.",
    ],
  },
  {
    id: "packages-and-pricing",
    title: "Catering Packages and Pricing",
    paragraphs: [
      "Catering packages, menus, per-person prices, minimum guest counts, and availability are provided by catering managers. While we ask managers to keep their listings accurate, Caterza does not prepare or deliver the food itself and does not guarantee that a package will remain available or unchanged.",
      "When you submit a booking request, the package details that applied at that time are stored with your booking as a historical snapshot.",
    ],
  },
  {
    id: "booking-requests",
    title: "Booking Requests and Confirmations",
    paragraphs: [
      "Submitting a booking request does not confirm your event. A catering manager must review the request and accept it. A booking is confirmed only after the manager accepts it. Managers may reject a request, and bookings can move through preparation, in-progress, completed, or cancelled states.",
      "You agree to provide accurate event details, including the event date, venue or location, guest count, and any special requirements.",
    ],
  },
  {
    id: "payments",
    title: "Payments",
    paragraphs: [
      "Caterza collects the full package amount online after the catering service has been completed and marked as delivered. Payments are processed by our third-party payment provider, Stripe. We do not store full card details on Caterza servers.",
      "You agree to pay all amounts associated with your confirmed booking and to use a valid payment method. Payment records and receipts are available in your dashboard.",
    ],
  },
  {
    id: "cancellations",
    title: "Cancellations and Refunds",
    paragraphs: [
      "Cancellation terms may depend on the catering manager, the event date, and work already performed. If you need to cancel or change a booking, contact the catering manager as early as possible. Any refund or adjustment is reviewed against the applicable booking details and payment status.",
      "Caterza may help coordinate communication, but the catering service itself is provided by the independent catering manager.",
    ],
  },
  {
    id: "reviews",
    title: "Reviews",
    paragraphs: [
      "Reviews may be submitted only for bookings that are completed and paid through Caterza. Ratings and comments are linked to the verified booking and may be displayed publicly alongside the catering package.",
      "Reviews must be honest, relevant, and respectful. We may remove content that is unlawful, abusive, misleading, or unrelated to the catering service.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use",
    paragraphs: [
      "You agree not to misuse Caterza or interfere with its normal operation. For example, you must not:",
    ],
    bullets: [
      "Submit false bookings, reviews, or account information.",
      "Access another user's account or attempt to bypass access controls, authentication, or role checks.",
      "Scrape, overload, reverse engineer, or disrupt the platform or its APIs.",
      "Upload unlawful, harmful, or infringing content, including profile photos.",
      "Use the platform to harass caterers, customers, or Caterza staff.",
    ],
  },
  {
    id: "third-party-services",
    title: "Google Sign-In and Third-Party Services",
    paragraphs: [
      "You may create an account or sign in using Google. In that case, Google shares basic profile information such as your name, email address, and profile image with Caterza, and Google's own terms and privacy policy apply to your Google account.",
      "Caterza also uses third-party providers for authentication, payment processing, image storage, and optional AI assistance. We are not responsible for the independent practices of third-party services.",
    ],
  },
  {
    id: "disclaimers",
    title: "Disclaimers and Limitation of Liability",
    paragraphs: [
      "Caterza provides the marketplace on an “as is” and “as available” basis. We do not warrant that listings will be error-free, uninterrupted, or suitable for a particular event.",
      "To the fullest extent permitted by law, Caterza is not liable for indirect, incidental, or consequential losses, or for the acts or omissions of independent catering managers, except where such liability cannot be limited by law.",
    ],
  },
  {
    id: "changes",
    title: "Changes to These Terms",
    paragraphs: [
      "We may update these terms from time to time to reflect changes to the platform or applicable law. We will post the updated terms on this page and revise the “Last updated” date. Your continued use of Caterza after changes take effect means you accept the updated terms.",
    ],
  },
  {
    id: "contact",
    title: "Contact Us",
    paragraphs: [
      "Questions about these Terms of Service? Reach us through the Contact page or email hello@caterza.com.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      description="These terms explain how Caterza works, what you can expect from the marketplace, and the responsibilities that come with using our platform."
      lastUpdated="December 27, 2026"
      sections={sections}
      relatedHref="/privacy"
      relatedLabel="Privacy Policy"
    />
  );
}
