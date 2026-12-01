import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AuthCheck from "./components/AuthCheck";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "SFF",
  description: "Simple Feature Flagging System",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className={`${geistSans.className} min-h-full flex flex-col`}>
        <AuthCheck>{children}</AuthCheck>
        <Toaster
           position="top-right"
           toastOptions={{
             classNames: {
               success: " !text-green-600 !border-green-600",
               error: " !text-red-600 !border-red-600",
             },
           }}
         />
      </body>
    </html>
  );
}
