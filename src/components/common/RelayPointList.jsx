import { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRelayPoints } from '../../services/relayPoints.service';

// Above this many offices a commune filter is shown on top of the list.
const SEARCH_THRESHOLD = 8;

const CARRIER_ICON = {
  YALIDINE: { src: '/assets/carriers/yalidine-icon.png', bg: 'bg-[#e30613]', img: 'w-[26px]' },
  ZR: { src: '/assets/carriers/zr-icon.png', bg: 'bg-[#111111]', img: 'w-[28px]' },
};

const normalize = (s) =>
  (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Office names as customers read them: no partner tags ("[Guepex]"),
// no Arabic duplicate, no wilaya number, "Hub" said as "Bureau".
export const cleanOfficeName = (name) =>
  (name || '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/[؀-ۿ]+/g, '')
    .replace(/\b\d{1,2}\b/g, '')
    .replace(/^Hub\b/i, 'Bureau')
    .replace(/\s+/g, ' ')
    .trim();

// Address without the trailing wilaya name, which the customer already chose.
const shortAddress = (address, wilaya) => {
  const a = (address || '').trim();
  if (!wilaya) return a;
  const tail = new RegExp(`,\\s*${normalize(wilaya)}\\s*$`, 'i');
  return normalize(a).match(tail) ? a.slice(0, a.lastIndexOf(',')).trim() : a;
};

/**
 * Relay offices of one carrier in one wilaya, listed open (no dropdown):
 * the customer taps the line of the office nearest to them.
 */
const RelayPointList = ({ value, onChange, provider, wilaya, error = false }) => {
  const { t } = useTranslation();
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    if (!provider || !wilaya) {
      setPoints([]);
      return;
    }
    setLoading(true);
    setFetchError(false);
    try {
      const data = await getRelayPoints(provider, wilaya);
      const sorted = (data || [])
        .slice()
        .sort((a, b) => (a.communeName || '').localeCompare(b.communeName || '', 'fr'));
      setPoints(sorted);
    } catch {
      setPoints([]);
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, [provider, wilaya]);

  useEffect(() => {
    setQuery('');
    load();
  }, [load]);

  // Keep the selection consistent with the list: drop an office that is not
  // in this wilaya/carrier, and pick the only office when there is just one.
  useEffect(() => {
    if (loading || fetchError) return;
    if (value && points.length > 0 && !points.some((p) => p.id === value)) {
      onChange(null, null);
    } else if (!value && points.length === 1) {
      onChange(points[0].id, points[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, loading, fetchError]);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return points;
    return points.filter(
      (p) => normalize(p.communeName).includes(q) || normalize(p.address).includes(q) || normalize(p.name).includes(q)
    );
  }, [points, query]);

  if (!wilaya) {
    return (
      <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-400 text-fluid-small">
        {t('cart.selectWilayaFirst')}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-3 border-b border-neutral-100 last:border-b-0 animate-pulse">
            <div className="w-[34px] h-[34px] rounded-lg bg-gray-200" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-1/3 rounded bg-gray-200" />
              <div className="h-2.5 w-2/3 rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="px-4 py-3 border-2 border-red-200 rounded-lg bg-red-50 text-fluid-small text-red-600">
        {t('cart.relayPointsLoadError')}{' '}
        <button type="button" onClick={load} className="font-medium text-emerald-700 underline">
          {t('common.retry')}
        </button>
      </div>
    );
  }

  if (points.length === 0) {
    return (
      <div className="px-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50 text-fluid-small text-gray-500">
        {t('cart.noRelayPointsInWilaya')}
      </div>
    );
  }

  const icon = CARRIER_ICON[provider] || CARRIER_ICON.YALIDINE;

  return (
    <div>
      {points.length > SEARCH_THRESHOLD && (
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('cart.typeYourCommune')}
            className="w-full pl-9 pr-3 py-2.5 border border-neutral-200 rounded-lg bg-white text-fluid-small focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-gray-400"
          />
        </div>
      )}
      <div
        role="radiogroup"
        className={`bg-white border rounded-xl max-h-[320px] overflow-y-auto overscroll-contain ${
          error ? 'border-red-400 ring-2 ring-red-100' : 'border-neutral-200'
        }`}
      >
        {visible.length === 0 ? (
          <p className="px-4 py-4 text-center text-fluid-small text-gray-500">{t('cart.noOfficeForCommune')}</p>
        ) : (
          visible.map((point) => {
            const selected = point.id === value;
            const name = cleanOfficeName(point.name);
            const address = shortAddress(point.address, wilaya);
            return (
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                key={point.id}
                onClick={() => onChange(point.id, point)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left border-b border-neutral-100 last:border-b-0 transition-colors focus:outline-none focus-visible:bg-emerald-50 ${
                  selected ? 'bg-emerald-50' : 'hover:bg-gray-50'
                }`}
              >
                <span className={`flex-none w-[34px] h-[34px] rounded-lg flex items-center justify-center ${icon.bg}`} aria-hidden="true">
                  <img src={icon.src} alt="" className={icon.img} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[13.5px] font-semibold leading-snug text-[#353535]">
                    {point.communeName || name}
                  </span>
                  <span className="block text-xs leading-snug text-gray-500 mt-0.5">
                    {[name, address].filter(Boolean).join(' — ')}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex-none w-5 h-5 rounded-full flex items-center justify-center ${
                    selected ? 'bg-emerald-500' : 'border-2 border-gray-300'
                  }`}
                >
                  {selected && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default RelayPointList;
