import { SharingPanel } from "@/components/sharing/sharing-panel";
import { getPrimaryTree, listMemberships } from "@/lib/family/queries";

export default async function SharingPage() {
  const { tree } = await getPrimaryTree();
  const memberships = await listMemberships(tree.id);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <SharingPanel
      memberships={memberships}
      shareUrl={`${siteUrl}/share/${tree.share_token}`}
      visibility={tree.visibility}
    />
  );
}
