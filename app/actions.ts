'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { db } from '@/lib/db'
import { hashPassword, verifyPassword, validPassword } from '@/lib/auth'
import { setSession, clearSession, requireUser } from '@/lib/session'
import { saveRepoUrl, gradePhaseTest, setTopicDone } from '@/lib/progress'
import { loginBuckets, checkLogin, noteFailure, noteSuccess, ACTION_LIMIT, REGISTER_LIMIT } from '@/lib/ratelimit'
import { prismaAttemptStore } from '@/lib/ratelimit-db'
import { clientIp } from '@/lib/client-ip'
import { logSecurityEvent, ref } from '@/lib/security-log'

const creds = z.object({ email: z.string().email(), password: z.string() })
const attempts = () => prismaAttemptStore(db)

// Every server action is an endpoint, so each one has a budget. The counter is a row in SQLite,
// not module memory: a restart does not hand out a fresh allowance.
const TOO_MANY = 'محاولات كتير على العملية دي. استنى شوية و جرّب تاني.'

async function hit(action: string, limit: { max: number; windowMs: number }) {
  const ip = await clientIp()
  // Without a trusted proxy there is no per-client address, only the string 'direct'. One bucket
  // for everyone then means the ceiling is really a site-wide one, so it is set ten times higher:
  // it still stops a script, and it cannot lock out a room of learners behind one address.
  const perClient = ip !== 'direct'
  const key = `act:${action}:${ip}`
  const max = perClient ? limit.max : limit.max * 10
  const store = attempts()
  const now = new Date()
  await store.add(key, now)
  const n = await store.count(key, new Date(now.getTime() - limit.windowMs))
  await store.prune(new Date(now.getTime() - 24 * 60 * 60_000))
  if (n > max) { await logSecurityEvent(db, 'rate_limited', action, ip); return true }
  return false
}

export async function register(_: unknown, fd: FormData) {
  if (await hit('register', REGISTER_LIMIT)) return { error: TOO_MANY }
  const p = creds.extend({ name: z.string().min(1).max(80) }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'البيانات ناقصة أو الإيميل غلط' }
  if (!validPassword(p.data.password)) return { error: 'الباسورد لازم يكون 10 حروف على الأقل' }
  const email = p.data.email.toLowerCase()
  const ip = await clientIp()
  let userId: string
  try {
    const u = await db.user.create({ data: { email, name: p.data.name, passwordHash: await hashPassword(p.data.password) } })
    userId = u.id
  } catch {
    // An address that is already taken and an account that failed to be created answer the same
    // way, so registration cannot be used to learn which addresses exist.
    await logSecurityEvent(db, 'register_refused', 'duplicate-or-failed:' + ref(email), ip)
    return { error: 'مش عرفنا نعمل الحساب. لو عندك حساب جرّب تدخل.' }
  }
  await setSession(userId, ip)
  redirect('/')
}

export async function login(_: unknown, fd: FormData) {
  const p = creds.safeParse(Object.fromEntries(fd))
  const email = p.success ? p.data.email.toLowerCase() : String(fd.get('email') ?? '')
  const ip = await clientIp()
  const store = attempts()
  const buckets = loginBuckets(ip, email)
  const gate = await checkLogin(store, buckets)
  if (!gate.allowed) {
    await logSecurityEvent(db, 'login_locked', 'acct:' + ref(email), ip)
    return { error: `محاولات دخول كتير. استنى ${Math.ceil(gate.retryAfterSec / 60)} دقيقة و جرّب تاني.` }
  }
  const u = p.success ? await db.user.findUnique({ where: { email } }) : null
  if (!p.success || !u || !(await verifyPassword(p.data.password, u.passwordHash))) {
    await noteFailure(store, buckets)
    await logSecurityEvent(db, 'login_failed', 'acct:' + ref(email), ip)
    return { error: 'الإيميل أو الباسورد غلط' }
  }
  await noteSuccess(store, buckets)
  await setSession(u.id, ip)
  redirect('/')
}

export async function logout() { await clearSession(); redirect('/login') }

export async function enroll(fd: FormData) {
  const u = await requireUser(); const slug = String(fd.get('slug'))
  if (await hit('enroll', ACTION_LIMIT)) redirect(`/tracks/${slug}?err=limit`)
  const t = await db.track.findUniqueOrThrow({ where: { slug } })
  await db.enrollment.upsert({ where: { userId_trackId: { userId: u.id, trackId: t.id } }, create: { userId: u.id, trackId: t.id }, update: {} })
  redirect(`/tracks/${slug}`)
}

// Returns its result; the client form re-fetches the route on success, because a revalidatePath in a
// void action was leaving the page showing the old ticks (the write landed, the render did not).
export async function toggleTopic(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const u = await requireUser(); const phaseId = String(fd.get('phaseId')), key = String(fd.get('key'))
  const done = String(fd.get('done')) === '1'
  if (await hit('toggleTopic', ACTION_LIMIT)) return { error: 'محاولات كتير، استنى شوية' }
  try { await setTopicDone(db, u.id, phaseId, key, done) }
  catch (e) {
    const m = (e as Error).message
    await logSecurityEvent(db, 'write_refused', 'toggleTopic:' + m, await clientIp())
    const code = m === 'PHASE_LOCKED' ? 'المحطة دي لسه مقفولة' : m === 'NOT_ENROLLED' ? 'سجّل في المجال الأول' : m === 'BAD_TOPIC' ? 'الموضوع ده مش موجود في المحطة' : 'حصل خطأ، جرّب تاني'
    return { error: code }
  }
  revalidatePath('/', 'layout')
  // The tick is written; the form asks the router to re-fetch this route so the new state renders.
  return { ok: 'تم' }
}

export async function saveRepo(_: unknown, fd: FormData) {
  const u = await requireUser()
  if (await hit('saveRepo', ACTION_LIMIT)) return { error: TOO_MANY }
  const p = z.object({ phaseId: z.string(), repoUrl: z.string().url().max(300).or(z.literal('')) }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'اللينك لازم يكون URL صحيح' }
  try { await saveRepoUrl(db, u.id, p.data.phaseId, p.data.repoUrl) }
  catch (e) {
    const m = (e as Error).message
    await logSecurityEvent(db, 'write_refused', 'saveRepo:' + m, await clientIp())
    return { error: m === 'PHASE_LOCKED' ? 'المحطة دي لسه مقفولة' : m === 'NOT_ENROLLED' ? 'سجّل في المجال الأول' : 'حصل خطأ' }
  }
  revalidatePath('/', 'layout'); return { ok: 'اللينك اتحفظ' }
}

// Grades the phase test on the server and returns the result. Correct answers never reach the browser.
export async function submitTest(_: unknown, fd: FormData) {
  const u = await requireUser()
  if (await hit('submitTest', ACTION_LIMIT)) return { error: TOO_MANY }
  const phaseId = String(fd.get('phaseId'))
  const ids = String(fd.get('questionIds')).split(',').filter(Boolean).slice(0, 200)
  const answers = ids.map((_, i) => { const v = fd.get(`a${i}`); return v == null || v === '' ? -1 : Number(v) })
  if (!ids.length) return { error: 'مفيش أسئلة في المحطة دي لسه' }
  try {
    // gradePhaseTest re-derives the question set on the server; ids that are not in it are refused.
    await gradePhaseTest(db, u.id, phaseId, ids, answers)
    revalidatePath('/', 'layout')
  } catch (e) {
    const m = (e as Error).message
    await logSecurityEvent(db, 'test_refused', m, await clientIp())
    if (m === 'PHASE_LOCKED') return { error: 'المحطة دي لسه مقفولة' }
    if (m === 'NOT_ENROLLED') return { error: 'سجّل في المجال الأول' }
    if (m === 'QUESTIONS_MISMATCH') return { error: 'الاختبار اللي اتبعت مش مطابق للأسئلة اللي اتعرضت. أعد تحميل الصفحة و جرّب تاني.' }
    return { error: 'حصل خطأ' }
  }
  // The phase page (where the stored best score is the source of truth) is reached by the client
  // navigating after it gets this result. A redirect from here was dropped by the client about one
  // run in six (a 303 with x-action-redirect and no navigation), so the form owns the navigation.
  return { ok: 'اتصحح' }
}
