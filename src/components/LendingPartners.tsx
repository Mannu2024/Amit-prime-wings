import { useMemo, useState } from 'react';
import { ArrowRight, Building2, Landmark } from 'lucide-react';
import { LENDING_PARTNERS, LendingPartner, PartnerType } from '../types/finance';

interface LendingPartnersProps {
  onSelectPartner: (partnerName: string) => void;
  onOpenPartner?: (partnerId: string) => void;
  standalonePage?: boolean;
}

export function LendingPartners({
  onSelectPartner,
  onOpenPartner,
  standalonePage = false,
}: LendingPartnersProps) {
  const [filter, setFilter] = useState<'all' | PartnerType>('all');

  const bankCount = useMemo(
    () => LENDING_PARTNERS.filter((p) => p.type === 'bank').length,
    []
  );
  const nbfcCount = useMemo(
    () => LENDING_PARTNERS.filter((p) => p.type === 'nbfc').length,
    []
  );

  const visiblePartners: LendingPartner[] = useMemo(() => {
    if (filter === 'all') return LENDING_PARTNERS;
    return LENDING_PARTNERS.filter((p) => p.type === filter);
  }, [filter]);

  return (
    <section
      id="partners"
      className={`${standalonePage ? 'py-14' : 'py-20 border-t border-[#C5D6EE]'} bg-[#DCE7F6]`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#1A56DB]">
              Trusted Indian banking &amp; NBFC network
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
              Our loan partners — leading banks &amp; top NBFCs
            </h2>
            <p className="text-base text-slate-700 mt-2">
              Open any bank or NBFC page to view eligible loan products and check offers through a
              single simple application.
            </p>
          </div>

          {/* Interactive Partner Type Filter */}
          <div className="inline-flex items-center p-1 bg-[#F6F9FE] border border-[#C5D6EE] rounded-xl self-start">
            {(
              [
                { value: 'all', label: `All (${LENDING_PARTNERS.length})` },
                { value: 'bank', label: `Leading Banks (${bankCount})` },
                { value: 'nbfc', label: `Top NBFCs (${nbfcCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  filter === tab.value
                    ? 'bg-[#0F2957] text-white'
                    : 'text-slate-700 hover:text-[#0B1F44]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Institutional Partner Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visiblePartners.map((partner) => (
            <div
              key={partner.id}
              className="group bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB] rounded-2xl p-5 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1F44]/8"
            >
              <button
                type="button"
                onClick={() =>
                  onOpenPartner ? onOpenPartner(partner.id) : onSelectPartner(partner.name)
                }
                className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-xl font-display text-xs font-extrabold tracking-tight flex items-center justify-center shrink-0 ${partner.accentBg} ${partner.accentText}`}
                  >
                    {partner.code}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#0B1F44] truncate group-hover:text-[#1A56DB] transition-colors">
                      {partner.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      {partner.type === 'bank' ? (
                        <Landmark className="w-3 h-3 text-[#1A56DB] shrink-0" />
                      ) : (
                        <Building2 className="w-3 h-3 text-[#B45309] shrink-0" />
                      )}
                      <span className="truncate">{partner.categoryLabel}</span>
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 mt-4 leading-relaxed">
                  {partner.products}
                </p>
              </button>

              <div className="mt-4 pt-3 border-t border-[#DCE7F6] flex items-center justify-between gap-2">
                {onOpenPartner ? (
                  <button
                    type="button"
                    onClick={() => onOpenPartner(partner.id)}
                    className="text-xs font-semibold text-slate-700 hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                  >
                    View details
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">Offers</span>
                )}
                <button
                  type="button"
                  onClick={() => onSelectPartner(partner.name)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A56DB] hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                >
                  <span>Apply</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs text-slate-600 leading-relaxed">
          PrimeWings Finance Limited helps borrowers compare and process loan applications across
          partner banks and NBFCs. All lender names belong to their respective institutions; final
          interest rates and sanction terms are subject to individual lender policy.
        </p>
      </div>
    </section>
  );
}
