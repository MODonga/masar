import type { Metadata } from 'next'
import NotFoundBody from '../not-found-body'
export const metadata: Metadata = { title: 'الصفحة مش موجودة — مسار التعلّم' }
export const dynamic = 'force-static'
export default function Missing() { return <NotFoundBody /> }
