import Link from "next/link";
export default function Missing() {
  return (
    <main className="missing">
      <h1>404 ✳</h1>
      <Link href="/">Page missing · Back home ↗</Link>
    </main>
  );
}
