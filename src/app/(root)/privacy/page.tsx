import type { Metadata } from "next";

import LegalPage from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Bechedaw",
  description: "What Bechedaw collects, why, and what you can ask us to do with it.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 2026"
      intro="This page explains what Bechedaw collects about you, why we need it, and the choices you have."
      sections={[
        {
          heading: "What we collect",
          paragraphs: [
            "Account details: your name, email address and, if you upload one, a profile photo. If you sign in with Google we receive your name, email address and profile picture from Google.",
            "Marketplace activity: the listings you create, the orders you place or receive, and the reviews you write.",
            "Seller applications: the shop name, phone number and address you give us when applying to sell.",
          ],
        },
        {
          heading: "Why we need it",
          paragraphs: [
            "To run your account, show your listings to buyers, process orders and payments, and let administrators review seller applications and moderate the marketplace.",
          ],
        },
        {
          heading: "Payments",
          paragraphs: [
            "Card payments are handled by Stripe. We never see or store your card number. Stripe tells our server whether a payment succeeded, and we store the result against your order.",
          ],
        },
        {
          heading: "Images",
          paragraphs: [
            "Photos you upload are passed through our server to ImgBB, which hosts them. Only the resulting image address is stored with your listing or profile.",
          ],
        },
        {
          heading: "Who can see what",
          paragraphs: [
            "Your name and profile photo appear on listings and reviews you post. Order details are visible to you, to the seller of the items in that order, and to administrators.",
            "We do not sell your personal information.",
          ],
        },
        {
          heading: "Your choices",
          paragraphs: [
            "You can change your name and profile photo from your dashboard at any time. If you want a copy of your data or want your account removed, contact us and we will deal with the request.",
          ],
        },
      ]}
    />
  );
}
