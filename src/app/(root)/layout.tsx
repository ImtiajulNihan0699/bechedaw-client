
import ChatWidget from "@/components/chat/ChatWidget";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Sign-in and sign-up live in the (auth) group, which has no
          ChatWidget, so the assistant never appears there. */}
      <ChatWidget />
    </>
  );
}
