import SharedProblemClient from "@/components/SharedProblemClient";

export default function SharedProblemPage({
  params,
}: {
  params: { id: string };
}) {
  return <SharedProblemClient shareId={params.id} />;
}
