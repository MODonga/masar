import type { Metadata } from 'next'
import NotFoundBody from '../not-found-body'
export const metadata: Metadata = { title: 'الصفحة مش موجودة — مسار التعلّم' }
// rendered per request: the CSP is built per request and stamps its nonce on the scripts, and a
// prerendered page carries no nonce, so its scripts are blocked and the theme toggle does nothing.
export const dynamic = 'force-dynamic'
export default function Missing() { return <NotFoundBody /> }
