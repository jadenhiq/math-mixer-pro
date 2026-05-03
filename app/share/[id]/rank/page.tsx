import ShareRankClient from "@/components/ShareRankClient";

export default function ShareRankPage({
  params,
}: {
  params: { id: string };
}) {
  return <ShareRankClient shareId={params.id} />;
}
