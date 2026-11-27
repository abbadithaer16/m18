import Link from "next/link";

import { Header } from "@/components/Header";
import { btn, container } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className={`${container} py-24 text-center`}>
        <h1 className="text-3xl font-bold">الصفحة مش موجودة</h1>
        <p className="mt-4 text-stone-ink">يمكن الرابط تغيّر. ارجع للرئيسية أو صمّم مطبخك.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className={btn.secondary}>
            الرئيسية
          </Link>
          <Link href="/design/" className={btn.primary}>
            صمّم مطبخك
          </Link>
        </div>
      </main>
    </>
  );
}
