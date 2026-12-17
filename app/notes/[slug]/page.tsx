import { live } from "@/lib/server";
import { Case } from "@/components/Portfolio";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug: string }> };
async function read({ params }: Props) {
  const { slug } = await params,
    s = await live(),
    p = s.lists.Writing.find((p) => p.slug === slug);
  if (!p || p.detail === false) notFound();
  return { p, s };
}
export async function generateMetadata(props: Props) {
  const { p, s } = await read(props);
  return {
    title: p.title + " — " + s.name,
    description: p.seo || p.subtitle,
    keywords: p.tags?.split(","),
  };
}
export default async function Page(props: Props) {
  return <Case post {...await read(props)} />;
}
