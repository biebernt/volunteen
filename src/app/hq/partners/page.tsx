import Link from "next/link";
import type { Metadata } from "next";
import { getPartners } from "@/lib/data";
import { PartnerForm } from "@/components/PartnerForm";
import { deletePartnerAction } from "@/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, StatusBadge } from "@/components/ui";
import { Flash } from "@/components/Flash";

export const metadata: Metadata = { title: "Partners · HQ" };

export default async function PartnersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const partners = getPartners();

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Partnerships</span>
          <h1 className="page-title">Partner organisations</h1>
          <p className="page-sub">
            The organisations that deliver Quests with us. Each record keeps contacts, status and its
            associated Quests.
          </p>
        </div>
        <Badge tone="badge-teal">{partners.filter((partner) => partner.status === "active").length} active</Badge>
      </div>

      <Flash ok={params.ok as string | undefined} err={params.err as string | undefined} />

      <details className="card card-pad mb-3">
        <summary style={{ cursor: "pointer", fontFamily: "var(--display)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
          + Add a partner organisation
        </summary>
        <div className="mt-2">
          <PartnerForm />
        </div>
      </details>

      <div className="grid grid-2">
        {partners.map((partner) => (
          <section className="card card-pad" key={partner.id}>
            <div className="row-between" style={{ alignItems: "flex-start" }}>
              <div className="row" style={{ gap: "0.7rem", flexWrap: "nowrap" }}>
                <span
                  className="avatar"
                  style={{ width: 46, height: 46, borderRadius: 13, fontSize: "1.1rem" }}
                >
                  {partner.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={partner.logo_url} alt="" />
                  ) : (
                    partner.name.slice(0, 2).toUpperCase()
                  )}
                </span>
                <div>
                  <div style={{ fontFamily: "var(--display)", fontSize: "1.15rem", textTransform: "uppercase" }}>
                    {partner.name}
                  </div>
                  <div className="tiny muted-2">{partner.location ?? "No location"}</div>
                </div>
              </div>
              <div className="stack-sm" style={{ alignItems: "flex-end" }}>
                <StatusBadge status={partner.status} />
                <Badge>{partner.quest_count ?? 0} Quests</Badge>
              </div>
            </div>

            <p className="tiny muted mt-1">{partner.description}</p>

            <div className="row mt-1 tiny muted-2" style={{ gap: "0.8rem" }}>
              {partner.contact_name ? <span>👤 {partner.contact_name}</span> : null}
              {partner.contact_email ? (
                <a href={`mailto:${partner.contact_email}`} className="teal">
                  ✉ {partner.contact_email}
                </a>
              ) : null}
              {partner.contact_phone ? <span>☎ {partner.contact_phone}</span> : null}
            </div>

            <div className="row mt-2" style={{ gap: "0.4rem" }}>
              <Link className="btn btn-outline btn-sm" href={`/hq/quests?q=${encodeURIComponent(partner.name)}`}>
                View Quests
              </Link>
              <form action={deletePartnerAction}>
                <input type="hidden" name="partner_id" value={partner.id} />
                <SubmitButton
                  className="btn btn-ghost btn-sm"
                  pendingLabel="…"
                  confirm={`Remove ${partner.name}? Partners with Quests cannot be deleted.`}
                >
                  Remove
                </SubmitButton>
              </form>
            </div>

            <details className="mt-2">
              <summary className="tiny teal" style={{ cursor: "pointer" }}>
                Edit records
              </summary>
              <div className="mt-2">
                <PartnerForm partner={partner} />
              </div>
            </details>
          </section>
        ))}
      </div>
    </>
  );
}
