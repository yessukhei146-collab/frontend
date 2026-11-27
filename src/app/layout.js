import { Cormorant_Garamond, Jost } from "next/font/google";
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  SignIn,
} from "@clerk/nextjs";
import "./globals.css";
import { Suspense } from "react";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Swing – a quiet TV tracker",
  description: "Keep track of what you’re watching.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body className="min-h-screen overflow-x-hidden font-[family-name:var(--font-sans)] leading-normal text-[var(--ink)]">
        <ClerkProvider>
          <Suspense>
            <Show when="signed-out">
              <SignInButton />
              <div className="items-center justify-center flex w-full h-screen">
                <SignIn />
              </div>
              <SignUpButton>
                <button className="bg-purple-700 text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">
                  Sign Up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <header className="flex justify-end items-center p-4 gap-4 h-16">
                <UserButton />
              </header>
              {children}
            </Show>
          </Suspense>
        </ClerkProvider>
      </body>
    </html>
  );
}
