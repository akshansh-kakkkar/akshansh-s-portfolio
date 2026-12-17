import Portfolio from "@/components/Portfolio";
import { live } from "@/lib/server";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const s = await live();
  return {
    title: s.seoTitle,
    description: s.description,
    openGraph: { images: s.shareImage ? [s.shareImage] : [] },
  };
}
export default async function Page() {
  return <Portfolio s={await live()} />;
}
