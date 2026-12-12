import { Public_Sans, Zilla_Slab } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
});

const zilla = Zilla_Slab({
  variable: "--font-zilla",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "Interview Mocker",
  description:
    "Rehearse job interviews out loud. Questions written for your role, feedback on every answer.",
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#1b2640",
    colorText: "#1b2640",
    colorTextSecondary: "#5a6378",
    colorBackground: "#ffffff",
    borderRadius: "0.375rem",
    fontFamily: "var(--font-public-sans), system-ui, sans-serif",
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      afterSignOutUrl="/sign-in"
      appearance={clerkAppearance}
    >
      <html lang="en">
        <body className={`${publicSans.variable} ${zilla.variable} antialiased`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
