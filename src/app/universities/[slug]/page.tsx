import { redirect } from "next/navigation";

export default async function UniversitiesSlugRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/university/${slug}`);
}
