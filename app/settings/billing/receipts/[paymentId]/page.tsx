"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button, ErrorText, brandLink } from "@/components/ui";
import { useReceipt } from "@/hooks/use-billing";
import { fmtDate, formatMoney } from "@/lib/billing";

/**
 * A payment receipt. It is never a GST tax invoice: RankFix does not issue tax invoices unless valid GST details
 * have been configured and invoicing has been built for them. Seller details come from the server's configuration.
 */
export default function ReceiptPage() {
  const { paymentId } = useParams<{ paymentId: string }>();
  const q = useReceipt(paymentId);
  const r = q.data;

  return (
    <div className="max-w-[720px] space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link className={brandLink} href="/settings/billing">
          ← Billing
        </Link>
        {r && <Button variant="secondary" onClick={() => window.print()}>Print or save as PDF</Button>}
      </div>
      <ErrorText error={q.error} />
      {r && (
        <article className="rounded-xl border border-card-br bg-card p-8 text-[13.5px]">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line2 pb-5">
            <div>
              <h1 className="text-[22px]">Payment receipt</h1>
              <p className="mt-1 text-ink3">This is a receipt for a payment, not a tax invoice.</p>
              {r.mode === "TEST" && <p className="mt-1 font-medium text-amber">Test payment: no real money was charged.</p>}
            </div>
            <dl className="text-right">
              <dt className="text-[11.5px] text-ink3">Receipt number</dt>
              <dd className="font-mono">{r.receiptNumber}</dd>
              <dt className="mt-2 text-[11.5px] text-ink3">Date</dt>
              <dd>{fmtDate(r.issuedAt)}</dd>
            </dl>
          </header>

          <div className="grid gap-6 border-b border-line2 py-5 sm:grid-cols-2">
            <div>
              <h2 className="text-[11.5px] font-medium text-ink3">From</h2>
              <p className="mt-1">{r.seller.name ?? "[Seller name not configured]"}</p>
              {r.seller.address && <p className="whitespace-pre-line text-ink2">{r.seller.address}</p>}
              {r.seller.email && <p className="text-ink2">{r.seller.email}</p>}
              {r.seller.gstin && <p className="text-ink2">GSTIN {r.seller.gstin}</p>}
            </div>
            <div>
              <h2 className="text-[11.5px] font-medium text-ink3">Billed to</h2>
              <p className="mt-1">{r.billedTo}</p>
            </div>
          </div>

          <table className="mt-5 w-full text-left">
            <thead className="text-[11.5px] text-ink3">
              <tr>
                <th className="pb-2 font-medium">Description</th>
                <th className="pb-2 font-medium">Period</th>
                <th className="pb-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line2">
                <td className="py-2">{r.description}</td>
                <td className="py-2">{r.periodStart ? `${fmtDate(r.periodStart)} – ${fmtDate(r.periodEnd)}` : "—"}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(r.amountMinor, r.currency)}</td>
              </tr>
              {r.amountRefundedMinor > 0 && (
                <tr className="border-t border-line2 text-ink2">
                  <td className="py-2" colSpan={2}>
                    Refunded
                  </td>
                  <td className="py-2 text-right tabular-nums">−{formatMoney(r.amountRefundedMinor, r.currency)}</td>
                </tr>
              )}
              <tr className="border-t border-line font-semibold">
                <td className="py-2" colSpan={2}>
                  Total paid
                </td>
                <td className="py-2 text-right tabular-nums">{formatMoney(r.amountMinor - r.amountRefundedMinor, r.currency)}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-6 text-[12px] text-ink3">
            Paid through Razorpay · payment reference <span className="font-mono">{r.paymentReference}</span>
          </p>
        </article>
      )}
    </div>
  );
}
