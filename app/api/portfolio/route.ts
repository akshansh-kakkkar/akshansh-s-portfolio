import { live } from "@/lib/server";
export async function GET() {
  const { name, bio, intro, location, available, lists } = await live();
  return Response.json({
    profile: { name, bio, intro, location, available },
    services: lists.Services,
    skills: lists.Expertise,
    projects: lists.Projects,
  });
}
