import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'نسيت الباسورد', description: 'اكتب إيميل حسابك في مسار و هنبعتلك لينك تعمل بيه باسورد جديد. اللينك صالح لمدة ساعة.' }
export default function Layout({ children }: { children: React.ReactNode }) { return children }
