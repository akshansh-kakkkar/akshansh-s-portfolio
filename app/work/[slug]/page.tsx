import { live } from "@/lib/server";
import { Case } from "@/components/Portfolio";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug: string }> };
async function read({ params }: Props) {
  const { slug } = await params,
    s = await live(),
    p = s.lists.Projects.find((p) => p.slug === slug);
  if (!p || p.detail === false) notFound();
  return { p, s };
}
export async function generateMetadata(props: Props) {
  const { p, s } = await read(props);
  return { title: p.title + " — " + s.name, description: p.subtitle };
}
export default async function Page(props: Props) {
  return <Case {...await read(props)} />;
}
