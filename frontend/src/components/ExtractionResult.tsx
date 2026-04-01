import { AlertTriangle } from 'lucide-react'

interface Props {
  docType: string
  result: Record<string, unknown>
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{title}</h3>
      {children}
    </div>
  )
}

function KV({ label, value }: { label: string; value: unknown }) {
  if (value === null || value === undefined || value === '') return null
  return (
    <div className="flex gap-2 py-1.5 border-b border-gray-800 last:border-0">
      <span className="text-xs text-gray-500 w-36 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-gray-200 flex-1">{String(value)}</span>
    </div>
  )
}

function InvoiceResult({ r }: { r: Record<string, unknown> }) {
  const vendor = r.vendor as Record<string, unknown> | null
  const billTo = r.bill_to as Record<string, unknown> | null
  const lineItems = r.line_items as Array<Record<string, unknown>> | null

  return (
    <div className="space-y-4">
      <Section title="Summary">
        <p className="text-sm text-gray-300">{r.summary as string}</p>
      </Section>

      <div className="grid grid-cols-2 gap-4">
        {vendor && (
          <Section title="Vendor">
            <KV label="Name" value={vendor.name} />
            <KV label="Address" value={vendor.address} />
            <KV label="Email" value={vendor.email} />
            <KV label="Tax ID" value={vendor.tax_id} />
          </Section>
        )}
        {billTo && (
          <Section title="Bill To">
            <KV label="Name" value={billTo.name} />
            <KV label="Address" value={billTo.address} />
          </Section>
        )}
      </div>

      <Section title="Invoice Details">
        <KV label="Invoice #" value={r.invoice_number} />
        <KV label="Date" value={r.invoice_date} />
        <KV label="Due Date" value={r.due_date} />
        <KV label="Currency" value={r.currency} />
        <KV label="Payment Terms" value={r.payment_terms} />
      </Section>

      {lineItems && lineItems.length > 0 && (
        <Section title="Line Items">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-gray-800">
                  <th className="text-left pb-2 font-medium">Description</th>
                  <th className="text-right pb-2 font-medium">Qty</th>
                  <th className="text-right pb-2 font-medium">Unit Price</th>
                  <th className="text-right pb-2 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {lineItems.map((item, i) => (
                  <tr key={i} className="border-b border-gray-800/50 last:border-0">
                    <td className="py-2 text-gray-200">{item.description as string}</td>
                    <td className="py-2 text-right text-gray-400">{item.quantity as string ?? '—'}</td>
                    <td className="py-2 text-right text-gray-400">{item.unit_price != null ? `${r.currency} ${item.unit_price}` : '—'}</td>
                    <td className="py-2 text-right text-gray-200">{item.amount != null ? `${r.currency} ${item.amount}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 space-y-1 border-t border-gray-800 pt-3">
            <KV label="Subtotal" value={r.subtotal != null ? `${r.currency} ${r.subtotal}` : null} />
            <KV label="Tax" value={r.tax_amount != null ? `${r.currency} ${r.tax_amount}` : null} />
            <KV label="Total" value={r.total != null ? `${r.currency} ${r.total}` : null} />
          </div>
        </Section>
      )}
    </div>
  )
}

function ContractResult({ r }: { r: Record<string, unknown> }) {
  const parties = r.parties as Array<Record<string, unknown>> | null
  const obligations = r.obligations as Array<Record<string, unknown>> | null
  const riskFlags = r.risk_flags as Array<Record<string, unknown>> | null
  const keyClauses = r.key_clauses as Array<Record<string, unknown>> | null

  return (
    <div className="space-y-4">
      <Section title="Summary">
        <p className="text-sm text-gray-300">{r.summary as string}</p>
      </Section>

      <div className="grid grid-cols-2 gap-4">
        <Section title="Contract Details">
          <KV label="Type" value={r.contract_type} />
          <KV label="Effective Date" value={r.effective_date} />
          <KV label="Expiry Date" value={r.expiry_date} />
          <KV label="Governing Law" value={r.governing_law} />
          <KV label="Jurisdiction" value={r.jurisdiction} />
        </Section>

        {parties && parties.length > 0 && (
          <Section title="Parties">
            {parties.map((p, i) => (
              <div key={i} className="py-1.5 border-b border-gray-800 last:border-0">
                <span className="text-xs text-gray-500">{p.role as string}</span>
                <p className="text-sm text-gray-200">{p.name as string}</p>
                {p.address && <p className="text-xs text-gray-500">{p.address as string}</p>}
              </div>
            ))}
          </Section>
        )}
      </div>

      {riskFlags && riskFlags.length > 0 && (
        <Section title="Risk Flags">
          <div className="space-y-2">
            {riskFlags.map((flag, i) => (
              <div
                key={i}
                className={`flex gap-3 p-3 rounded-lg ${
                  flag.severity === 'high'
                    ? 'bg-red-900/20 border border-red-900/40'
                    : flag.severity === 'medium'
                    ? 'bg-yellow-900/20 border border-yellow-900/40'
                    : 'bg-gray-800 border border-gray-700'
                }`}
              >
                <AlertTriangle
                  className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                    flag.severity === 'high' ? 'text-red-400' : flag.severity === 'medium' ? 'text-yellow-400' : 'text-gray-400'
                  }`}
                />
                <div>
                  <span className="text-xs font-medium uppercase text-gray-400">{flag.severity as string}</span>
                  <p className="text-sm text-gray-200 mt-0.5">{flag.description as string}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {obligations && obligations.length > 0 && (
        <Section title="Key Obligations">
          <div className="space-y-2">
            {obligations.map((o, i) => (
              <div key={i} className="py-1.5 border-b border-gray-800 last:border-0">
                <span className="text-xs text-gray-500">{o.party as string}</span>
                <p className="text-sm text-gray-200">{o.obligation as string}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {keyClauses && keyClauses.length > 0 && (
        <Section title="Key Clauses">
          <div className="space-y-2">
            {keyClauses.map((c, i) => (
              <div key={i} className="py-1.5 border-b border-gray-800 last:border-0">
                <p className="text-sm font-medium text-gray-200">{c.name as string}</p>
                <p className="text-xs text-gray-400 mt-0.5">{c.summary as string}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  )
}

function GeneralResult({ r }: { r: Record<string, unknown> }) {
  const entities = r.entities as Record<string, string[]> | null
  const actionItems = r.action_items as string[] | null
  const keyFacts = r.key_facts as string[] | null
  const keyTopics = r.key_topics as string[] | null

  return (
    <div className="space-y-4">
      <Section title="Summary">
        <p className="text-sm text-gray-300 leading-relaxed">{r.summary as string}</p>
        <div className="flex gap-4 mt-3 pt-3 border-t border-gray-800">
          {r.language && <KV label="Language" value={r.language} />}
          {r.sentiment && <KV label="Sentiment" value={r.sentiment} />}
          {r.reading_time_minutes && <KV label="Reading Time" value={`~${r.reading_time_minutes} min`} />}
          {r.word_count && <KV label="Word Count" value={r.word_count} />}
        </div>
      </Section>

      {keyTopics && keyTopics.length > 0 && (
        <Section title="Key Topics">
          <div className="flex flex-wrap gap-2">
            {keyTopics.map((t, i) => (
              <span key={i} className="px-2.5 py-1 bg-gray-800 rounded-full text-xs text-gray-300 border border-gray-700">
                {t}
              </span>
            ))}
          </div>
        </Section>
      )}

      <div className="grid grid-cols-2 gap-4">
        {actionItems && actionItems.length > 0 && (
          <Section title="Action Items">
            <ul className="space-y-1.5">
              {actionItems.map((a, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-300">
                  <span className="text-brand-400 font-mono text-xs mt-0.5">→</span>
                  {a}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {keyFacts && keyFacts.length > 0 && (
          <Section title="Key Facts">
            <ul className="space-y-1.5">
              {keyFacts.map((f, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-300">
                  <span className="text-gray-500 text-xs mt-0.5">•</span>
                  {f}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>

      {entities && (
        <Section title="Entities">
          <div className="grid grid-cols-2 gap-x-6">
            {Object.entries(entities).map(([type, values]) =>
              values && values.length > 0 ? (
                <div key={type} className="py-1.5">
                  <span className="text-xs text-gray-500 capitalize">{type}</span>
                  <p className="text-sm text-gray-300 mt-0.5">{values.join(', ')}</p>
                </div>
              ) : null,
            )}
          </div>
        </Section>
      )}
    </div>
  )
}

export default function ExtractionResult({ docType, result }: Props) {
  if (docType === 'invoice') return <InvoiceResult r={result} />
  if (docType === 'contract') return <ContractResult r={result} />
  return <GeneralResult r={result} />
}
