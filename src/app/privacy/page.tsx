import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Caterza",
  description: "Learn what information Caterza collects, how it is used, and the choices you have over your data.",
};

const sections: LegalSection[] = [
  {
    id: "overview",
    title: "Overview",
    paragraphs: [
      "This Privacy Policy explains how Caterza collects, uses, and protects personal information when you use our website, create an account, browse catering packages, or submit a booking request. We aim to collect only the information needed to run the marketplace and serve you.",
    ],
  },
  {
    id: "information-you-provide",
    title: "Information You Provide",
    bullets: [
      "Account details such as your name, email address, password, phone number, area, short bio, and optional profile photo.",
      "Booking details such as the selected package, event date, venue or location, guest count, and any notes you share with the catering manager.",
      "Review content such as star ratings and written feedback for eligible bookings.",
      "Messages you send through the contact form or the Caterza AI Assistant.",
    ],
  },
  {
    id: "google-sign-in",
    title: "Information from Google",
    paragraphs: [
      "If you choose to sign up or sign in with Google, Google provides us with basic profile information such as your name, email address, email verification status, and profile image. We use this information to create or access your Caterza account.",
      "Google sign-up always creates a customer account by default; manager access can only be granted later by a Caterza admin. We do not receive your Google password.",
    ],
  },
  {
    id: "automatic-information",
    title: "Information Collected Automatically",
    paragraphs: [
      "Like most web applications, our servers and authentication provider process limited technical information needed to deliver the service securely, such as session cookies, IP address, browser type, device information, and timestamps.",
      "Session cookies keep you signed in and are required for account and dashboard features. We do not use advertising trackers.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How We Use Information",
    bullets: [
      "Create and secure your account, authenticate sign-ins, and enforce role-based permissions.",
      "Display catering packages, process booking requests, and let catering managers coordinate your event.",
      "Process payments through Stripe and maintain payment and booking records.",
      "Publish verified reviews for completed, paid bookings.",
      "Respond to support requests and improve the reliability and safety of the platform.",
      "Send in-app notifications about booking status changes and payments.",
    ],
  },
  {
    id: "how-we-share-information",
    title: "How We Share Information",
    paragraphs: [
      "We do not sell your personal information. We share information only as needed to operate Caterza:",
    ],
    bullets: [
      "With catering managers: when you submit a booking request, the relevant manager receives the details needed to review and deliver your event.",
      "With service providers: trusted providers help us host the platform, authenticate users, process payments, store images, and power the AI assistant. They may process information only to provide those services to Caterza.",
      "For legal reasons: we may disclose information if required by law or to protect the rights, safety, and security of Caterza, our users, or the public.",
    ],
  },
  {
    id: "retention-and-deletion",
    title: "Data Retention and Account Deletion",
    paragraphs: [
      "We keep account information while your account is active and as needed to provide the service. Booking, payment, and review records may be retained after a booking ends to preserve historical records, resolve disputes, and meet legal obligations.",
      "Package records that are referenced by a booking cannot be deleted; a snapshot of the package at booking time remains with the booking. You can update your profile in your dashboard or contact us to request deletion of your account, subject to these retention needs.",
    ],
  },
  {
    id: "security",
    title: "Security",
    paragraphs: [
      "We use session-based authentication with HTTP-only cookies, short-lived signed API tokens, role-based access checks, and server-side validation to protect your information. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
      "Please choose a strong password and do not share your sign-in details with anyone.",
    ],
  },
  {
    id: "your-choices",
    title: "Your Choices and Rights",
    paragraphs: [
      "You can review and update your profile information from your dashboard, including your name, phone, area, bio, and profile image. You can also contact us to request access to, correction of, or deletion of your personal information.",
      "Depending on your location, you may have additional rights under applicable privacy laws. We will respond to verified requests within a reasonable time.",
    ],
  },
  {
    id: "childrens-privacy",
    title: "Children's Privacy",
    paragraphs: [
      "Caterza is intended for adults and is not directed to children under 13 (or the minimum age required in your jurisdiction). We do not knowingly collect personal information from children. If you believe a child has provided us information, please contact us so we can remove it.",
    ],
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    paragraphs: [
      "We may update this Privacy Policy as the platform evolves. When we do, we will post the revised policy here and update the “Last updated” date. Significant changes may also be communicated through the platform.",
    ],
  },
  {
    id: "contact",
    title: "Contact Us",
    paragraphs: [
      "If you have questions or requests about privacy at Caterza, contact us through the Contact page or email hello@caterza.com.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="Your trust matters to us. This policy describes what information Caterza collects, why we need it, and how you can manage it."
      lastUpdated="December 27, 2026"
      sections={sections}
      relatedHref="/terms"
      relatedLabel="Terms of Service"
    />
  );
}
