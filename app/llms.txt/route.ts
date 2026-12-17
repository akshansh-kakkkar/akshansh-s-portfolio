import { live } from "@/lib/server";
export async function GET() {
  const s = await live();
  return new Response(
    [
      "# " + s.name,
      "> " + s.intro,
      s.bio,
      "## Projects",
      ...s.lists.Projects.map((p) =>
        p.detail === false
          ? "- " + p.title
          : "- [" + p.title + "](/work/" + p.slug + "): " + p.subtitle,
      ),
      ...(s.lists.Writing.length
        ? [
            "## Notes",
            ...s.lists.Writing.map(
              (p) => "- [" + p.title + "](/notes/" + p.slug + ")",
            ),
          ]
        : []),
      ...(s.lists.Services.length ? ["## Services"] : []),
      ...s.lists.Services.map((p) => "- " + p.title + ": " + p.text),
      "## Skills",
      s.lists.Expertise.map((p) => p.title).join(", "),
      "[Public data](/api/portfolio)",
    ].join("\n\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
