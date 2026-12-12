'use server'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { db } from '@/lib/db'
import { hashPassword, verifyPassword, validPassword } from '@/lib/auth'
import { setSession, clearSession, requireUser, currentSid } from '@/lib/session'
import { saveRepoUrl, gradePhaseTest, setTopicDone } from '@/lib/progress'
import { loginBuckets, checkLogin, noteFailure, noteSuccess, ACTION_LIMIT, REGISTER_LIMIT, FORGOT_LIMIT, RESEND_LIMIT, RESET_LIMIT, PROFILE_LIMIT } from '@/lib/ratelimit'
import { prismaAttemptStore } from '@/lib/ratelimit-db'
import { clientIp } from '@/lib/client-ip'
import { logSecurityEvent, ref } from '@/lib/security-log'
import { THEME_COOKIE } from '@/lib/theme'
import { issueToken, consumeToken, markEmailVerified, startPasswordReset, completePasswordReset, changePassword, changeEmail, deleteAccount } from '@/lib/account'
import { sendMail, verificationEmail, resetEmail } from '@/lib/mail'
import { verifyLink, resetLink } from '@/lib/links'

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
  await mailVerification(userId, email, p.data.name)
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

// ---------------------------------------------------------------------------------------------
// Mailed links: confirm an address, or set a new password. The token is always stored before the
// mail is attempted, so a machine with no mail provider still has a working link in the database,
// and a provider that fails never fails the request that asked for the mail.
// ---------------------------------------------------------------------------------------------

async function mailVerification(userId: string, email: string, name: string) {
  try {
    const token = await issueToken(db, userId, 'verify-email')
    const res = await sendMail({ to: email, ...verificationEmail(name, verifyLink(token)) })
    if (!res.sent) await logSecurityEvent(db, 'mail_skipped', 'verify-email:' + res.reason, '')
    return res
  } catch {
    await logSecurityEvent(db, 'mail_skipped', 'verify-email:error', '')
    return { sent: false as const, reason: 'unreachable' as const }
  }
}

// A budget per account as well as per address: the per-IP budget alone lets a rotating address send
// a mailbox as much mail as it likes.
async function overAccountLimit(key: string, limit: { max: number; windowMs: number }) {
  const store = attempts(); const now = new Date()
  await store.add(key, now)
  const n = await store.count(key, new Date(now.getTime() - limit.windowMs))
  await store.prune(new Date(now.getTime() - 24 * 60 * 60_000))
  return n > limit.max
}

// The same answer for an address with an account and one without, so the form cannot be used to
// learn who is registered here.
const RESET_ANSWER = 'لو الإيميل ده مسجل عندنا، بعتنا عليه لينك لإعادة تعيين الباسورد. اللينك صالح لمدة ساعة و بيشتغل مرة واحدة.'

export async function requestPasswordReset(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase()
  if (await hit('forgot', FORGOT_LIMIT)) return { error: TOO_MANY }
  if (!z.string().email().safeParse(email).success) return { ok: RESET_ANSWER }
  if (await overAccountLimit('forgot:' + ref(email), FORGOT_LIMIT)) return { ok: RESET_ANSWER }
  const ip = await clientIp()
  await logSecurityEvent(db, 'reset_requested', 'acct:' + ref(email), ip)
  const started = await startPasswordReset(db, email)
  if (started) {
    const res = await sendMail({ to: started.email, ...resetEmail(started.name, resetLink(started.token)) })
    if (!res.sent) await logSecurityEvent(db, 'mail_skipped', 'reset-password:' + res.reason, ip)
  }
  return { ok: RESET_ANSWER }
}

export async function resetPassword(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const p = z.object({ token: z.string().min(10), password: z.string(), confirm: z.string() }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'البيانات ناقصة' }
  if (!validPassword(p.data.password)) return { error: 'الباسورد لازم يكون 10 حروف على الأقل' }
  if (p.data.password !== p.data.confirm) return { error: 'الباسوردين مش زي بعض' }
  if (await hit('reset', RESET_LIMIT)) return { error: TOO_MANY }
  const ip = await clientIp()
  const userId = await completePasswordReset(db, p.data.token, await hashPassword(p.data.password))
  if (!userId) return { error: 'اللينك مش صالح أو انتهت صلاحيته. اطلب لينك جديد.' }
  await logSecurityEvent(db, 'password_reset', 'user:' + ref(userId), ip)
  // The reset ended every session, this browser included; a fresh one is opened for the person who
  // just proved they hold the address.
  await setSession(userId, ip)
  redirect('/')
}

export async function confirmEmail(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const token = String(fd.get('token') ?? '')
  if (await hit('verify', RESET_LIMIT)) return { error: TOO_MANY }
  const userId = await consumeToken(db, token, 'verify-email')
  if (!userId) return { error: 'اللينك مش صالح أو انتهت صلاحيته. اطلب لينك جديد من البروفايل.' }
  await markEmailVerified(db, userId)
  await logSecurityEvent(db, 'email_verified', 'user:' + ref(userId), await clientIp())
  // The success panel is public: a confirmation often happens on a phone that has no session here.
  redirect('/verify?done=1')
}

export async function resendVerification(): Promise<{ error?: string; ok?: string }> {
  const u = await requireUser()
  if (await hit('resend', RESEND_LIMIT)) return { error: TOO_MANY }
  if (u.emailVerifiedAt) return { ok: 'الإيميل متأكد أصلاً.' }
  if (await overAccountLimit('resend:' + u.id, RESEND_LIMIT)) return { error: 'بعتنا كتير على الإيميل ده. استنى ساعة و جرّب تاني.' }
  const res = await mailVerification(u.id, u.email, u.name)
  if (res.sent) return { ok: 'بعتنا لينك تأكيد جديد على ' + u.email }
  return { ok: 'اللينك اتولد و اتخزن، بس إرسال الإيميل مش متظبط على السيرفر ده. اتسجل في اللوج كـ mail: not configured.' }
}

// ---------------------------------------------------------------------------------------------
// Profile: name, address, password, and the account itself.
// ---------------------------------------------------------------------------------------------

export async function updateProfile(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const u = await requireUser()
  if (await hit('profile', PROFILE_LIMIT)) return { error: TOO_MANY }
  const p = z.object({ name: z.string().trim().min(1).max(80), email: z.string().email(), password: z.string() }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'الاسم أو الإيميل مش مظبوط' }
  const email = p.data.email.trim().toLowerCase()
  if (email !== u.email) {
    // Changing the address is how an account is taken over, so it asks for the current password.
    if (!(await verifyPassword(p.data.password, u.passwordHash))) return { error: 'عشان تغيّر الإيميل، اكتب الباسورد الحالي.' }
    try { await changeEmail(db, u.id, email) }
    catch { return { error: 'الإيميل ده مستخدم بالفعل' } }
    await db.user.update({ where: { id: u.id }, data: { name: p.data.name } })
    await logSecurityEvent(db, 'email_changed', 'user:' + ref(u.id), await clientIp())
    const res = await mailVerification(u.id, email, p.data.name)
    revalidatePath('/profile'); revalidatePath('/', 'layout')
    return { ok: res.sent ? 'الإيميل اتغير. بعتنا لينك تأكيد على العنوان الجديد.' : 'الإيميل اتغير. اللينك اتولد بس الإرسال مش متظبط على السيرفر ده.' }
  }
  await db.user.update({ where: { id: u.id }, data: { name: p.data.name } })
  revalidatePath('/profile'); revalidatePath('/', 'layout')
  return { ok: 'اتحفظ' }
}

export async function updatePassword(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const u = await requireUser()
  if (await hit('password', PROFILE_LIMIT)) return { error: TOO_MANY }
  const p = z.object({ current: z.string(), password: z.string(), confirm: z.string() }).safeParse(Object.fromEntries(fd))
  if (!p.success) return { error: 'البيانات ناقصة' }
  if (!(await verifyPassword(p.data.current, u.passwordHash))) return { error: 'الباسورد الحالي غلط' }
  if (!validPassword(p.data.password)) return { error: 'الباسورد الجديد لازم يكون 10 حروف على الأقل' }
  if (p.data.password !== p.data.confirm) return { error: 'الباسوردين مش زي بعض' }
  const sid = await currentSid()
  await changePassword(db, u.id, await hashPassword(p.data.password), sid ?? '')
  await logSecurityEvent(db, 'password_changed', 'user:' + ref(u.id), await clientIp())
  return { ok: sid ? 'الباسورد اتغير. أي جهاز تاني كان داخل بحسابك خرج.' : 'الباسورد اتغير. سجّل دخول تاني.' }
}

export async function deleteMyAccount(_: unknown, fd: FormData): Promise<{ error?: string; ok?: string }> {
  const u = await requireUser()
  if (await hit('delete', PROFILE_LIMIT)) return { error: TOO_MANY }
  if (!(await verifyPassword(String(fd.get('password') ?? ''), u.passwordHash))) return { error: 'الباسورد غلط' }
  await logSecurityEvent(db, 'account_deleted', 'user:' + ref(u.id), await clientIp())
  await deleteAccount(db, u.id)
  await clearSession()
  redirect('/login')
}

// The theme is a cookie, not a client-side guess: the server renders <html data-theme> on the first
// byte, so a dark-mode reader never sees a white flash before the stylesheet lands.
export async function setTheme(fd: FormData) {
  const theme = String(fd.get('theme')) === 'dark' ? 'dark' : 'light'
  const back = String(fd.get('next') || '/')
  ;(await cookies()).set(THEME_COOKIE, theme, {
    httpOnly: false, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === 'production',
  })
  redirect(back.startsWith('/') && !back.startsWith('//') ? back : '/')
}
