'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { db } from '@/lib/db'
import { hashPassword, verifyPassword, validPassword } from '@/lib/auth'
import { setSession, clearSession, requireUser } from '@/lib/session'
import { saveRepoUrl, gradePhaseTest } from '@/lib/progress'
import { loginBuckets, checkLogin, noteFailure, noteSuccess } from '@/lib/ratelimit'
import { prismaAttemptStore } from '@/lib/ratelimit-db'
import { clientIp } from '@/lib/client-ip'

const creds = z.object({ email: z.string().email(), password: z.string() })
export async function register(_: unknown, fd: FormData) {
  const p = creds.extend({ name: z.string().min(1) }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'البيانات ناقصة أو الإيميل غلط' }
  if (!validPassword(p.data.password)) return { error: 'الباسورد لازم يكون 10 حروف على الأقل' }
  if (await db.user.findUnique({ where: { email: p.data.email.toLowerCase() } })) return { error: 'الإيميل ده مسجل قبل كده' }
  const u = await db.user.create({ data: { email: p.data.email.toLowerCase(), name: p.data.name, passwordHash: await hashPassword(p.data.password) } })
  await setSession(u.id); redirect('/')
}
export async function login(_: unknown, fd: FormData) {
  const p = creds.safeParse(Object.fromEntries(fd))
  const email = p.success ? p.data.email.toLowerCase() : String(fd.get('email') ?? '')
  const store = prismaAttemptStore(db)
  const buckets = loginBuckets(await clientIp(), email)
  const gate = await checkLogin(store, buckets)
  if (!gate.allowed) {
    return { error: `محاولات دخول كتير. استنى ${Math.ceil(gate.retryAfterSec / 60)} دقيقة و جرّب تاني.` }
  }
  const u = p.success ? await db.user.findUnique({ where: { email } }) : null
  if (!p.success || !u || !(await verifyPassword(p.data.password, u.passwordHash))) {
    await noteFailure(store, buckets)
    return { error: 'الإيميل أو الباسورد غلط' }
  }
  await noteSuccess(store, buckets)
  await setSession(u.id); redirect('/')
}
export async function logout() { await clearSession(); redirect('/login') }
export async function enroll(fd: FormData) {
  const u = await requireUser(); const slug = String(fd.get('slug'))
  const t = await db.track.findUniqueOrThrow({ where: { slug } })
  await db.enrollment.upsert({ where: { userId_trackId: { userId: u.id, trackId: t.id } }, create: { userId: u.id, trackId: t.id }, update: {} })
  redirect(`/tracks/${slug}`)
}
export async function toggleTopic(fd: FormData) {
  const u = await requireUser(); const phaseId = String(fd.get('phaseId')), key = String(fd.get('key'))
  const row = await db.phaseProgress.findUnique({ where: { userId_phaseId: { userId: u.id, phaseId } } })
  const set = new Set<string>(JSON.parse(row?.topicsDone ?? '[]'))
  if (set.has(key)) set.delete(key)
  else set.add(key)
  const topicsDone = JSON.stringify([...set])
  await db.phaseProgress.upsert({ where: { userId_phaseId: { userId: u.id, phaseId } }, create: { userId: u.id, phaseId, topicsDone }, update: { topicsDone } })
  revalidatePath('/', 'layout')
}
export async function saveRepo(_: unknown, fd: FormData) {
  const u = await requireUser()
  const p = z.object({ phaseId: z.string(), repoUrl: z.string().url().or(z.literal('')) }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'اللينك لازم يكون URL صحيح' }
  try { await saveRepoUrl(db, u.id, p.data.phaseId, p.data.repoUrl) }
  catch (e) { return { error: (e as Error).message === 'PHASE_LOCKED' ? 'المحطة دي لسه مقفولة' : 'حصل خطأ' } }
  revalidatePath('/', 'layout'); return { ok: 'اللينك اتحفظ' }
}

// Grades the phase test on the server and returns the result. Correct answers never reach the browser.
export async function submitTest(_: unknown, fd: FormData) {
  const u = await requireUser()
  const phaseId = String(fd.get('phaseId'))
  const ids = String(fd.get('questionIds')).split(',').filter(Boolean)
  const answers = ids.map((_, i) => { const v = fd.get(`a${i}`); return v == null || v === '' ? -1 : Number(v) })
  if (!ids.length) return { error: 'مفيش أسئلة في المحطة دي لسه' }
  try {
    await gradePhaseTest(db, u.id, phaseId, ids, answers)
    revalidatePath('/', 'layout')
  } catch (e) { return { error: (e as Error).message === 'PHASE_LOCKED' ? 'المحطة دي لسه مقفولة' : 'حصل خطأ' } }
  // Land on the phase page, where the stored best score is the source of truth.
  redirect('/tracks/' + String(fd.get('slug')) + '/' + String(fd.get('order')))
}

