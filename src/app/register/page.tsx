import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNextUrl } from "@/lib/auth";
import { RegisterForm } from "@/components/AuthForms";

export const metadata: Metadata = {
  title: "Регистрация",
  description: "Создание учётной записи на сайте «Горизонт Трэвел».",
};

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const nextUrl = safeNextUrl(sp.next, "/");
  const user = await getCurrentUser();
  if (user) {
    redirect(nextUrl);
  }

  return (
    <section className="mx-auto flex max-w-7xl items-center justify-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <RegisterForm nextUrl={nextUrl} />
    </section>
  );
}
