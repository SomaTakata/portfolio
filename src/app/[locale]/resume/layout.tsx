import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import { cn } from "@/utils/utils";

// 履歴書だけは作り替え前の書体のままにする（画面も印刷も変えない）
const fontSans = Manrope({ variable: "--font-sans", subsets: ["latin"] });
const fontMono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });
const fontHeading = Inter({ variable: "--font-inter", subsets: ["latin"] });

export default function ResumeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("font-sans", fontSans.variable, fontHeading.variable, fontMono.variable)}>
      {children}
    </div>
  );
}
