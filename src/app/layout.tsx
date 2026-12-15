import type { Metadata } from "next";
import { Outfit, Poppins } from "next/font/google";
import { NavRail } from "@/components/nav-rail";
import { aReceber } from "@/lib/metrics";
import "./globals.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["500", "600"] });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: { default: "Clínica Aurora", template: "%s · Clínica Aurora" },
  description: "Dashboard do mês e central de cobrança da Clínica Aurora. Desafio Product Builder AJA, por Roberto Diniz.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${outfit.variable} ${poppins.variable}`}>
      <body className="min-h-dvh bg-surface text-on-surface">
        <a href="#conteudo" className="sr-only-focusable fixed left-2 top-2 z-50 rounded-full bg-primary px-4 py-2 text-label-lg text-on-primary">
          Pular para o conteúdo
        </a>
        <div className="flex min-h-dvh flex-col sm:flex-row">
          <NavRail aReceber={aReceber().length} />
          <main id="conteudo" className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-8 sm:pb-12 sm:pt-8 2xl:px-12">
            <div className="w-full">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
