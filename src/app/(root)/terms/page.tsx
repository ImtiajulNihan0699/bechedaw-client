import type { Metadata } from "next";

import LegalPage from "@/components/shared/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | Bechedaw",
  description: "The terms that apply when you use the Bechedaw marketplace.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="December 2026"
      intro="These terms describe what you can expect from Bechedaw and what we expect from you when buying or selling on the marketplace."
      sections={[
        {
          heading: "1. Your account",
          paragraphs: [
            "You need an account to buy or sell. Keep your sign-in details to yourself, and tell us if you think someone else has used your account.",
            "Every new account is registered as a buyer. Selling is only available after an administrator approves a seller application, and that approval can be withdrawn if the terms here are broken.",
          ],
        },
        {
          heading: "2. Listings",
          paragraphs: [
            "Sellers are responsible for the accuracy of their listings, including the condition, photographs and price of the item.",
            "Do not list anything you do not own, anything illegal, or anything you cannot deliver. Administrators may hide or remove a listing that breaks these rules.",
          ],
        },
        {
          heading: "3. Buying and payment",
          paragraphs: [
            "Payments are processed by Stripe. Bechedaw does not store your card details.",
            "The amount you are charged is calculated by Bechedaw from the current listing prices at the moment of checkout. An order is only treated as paid once Stripe confirms the payment to our server.",
          ],
        },
        {
          heading: "4. Orders and delivery",
          paragraphs: [
            "Sellers are responsible for getting the item to the buyer and for keeping the order status up to date.",
            "If an order goes wrong, contact the other party first. If that does not resolve it, contact us and we will look into it.",
          ],
        },
        {
          heading: "5. Reviews",
          paragraphs: [
            "Reviews should describe your genuine experience of an item you bought. Reviews that are abusive, misleading or unrelated to the item may be hidden or removed.",
          ],
        },
        {
          heading: "6. Ending access",
          paragraphs: [
            "We may suspend or close an account that repeatedly breaks these terms. You can stop using Bechedaw at any time.",
          ],
        },
        {
          heading: "7. Changes",
          paragraphs: [
            "We may update these terms as the marketplace develops. The date above shows when they last changed.",
          ],
        },
      ]}
    />
  );
}
