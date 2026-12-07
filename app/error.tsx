'use client'
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (<>
    <h1>حصل خطأ</h1>
    <p className="err" role="alert">الصفحة دي مش قادرة تكمل. جرّب تاني، و لو استمر يبقى فيه مشكلة في السيرفر.</p>
    <button className="btn" onClick={reset}>جرّب تاني</button>
  </>)
}
