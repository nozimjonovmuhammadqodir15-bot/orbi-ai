import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  X,
  MapPin,
  Navigation,
  Search,
  Send,
  Loader2,
  ExternalLink,
  Star,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import type { MapsSource, UserAccount } from '../types';

interface MapsExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onRequireAuth?: () => void;
}

interface SelectedPlace {
  name: string;
  address: string;
  lat: number;
  lng: number;
  uri?: string;
  rating?: number;
}

const DEFAULT_CENTER = { lat: 41.2995, lng: 69.2401 }; // Toşkent

interface MapContentProps {
  selectedPlace: SelectedPlace | null;
  onSelectPlace: (place: SelectedPlace) => void;
  userCoords: { lat: number; lng: number } | null;
  searchQuery: string;
}

const PlacesAutocompleteControl: React.FC<{
  onSelectPlace: (place: SelectedPlace) => void;
}> = ({ onSelectPlace }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const placesLib = useMapsLibrary('places');
  const map = useMap();

  useEffect(() => {
    const host = hostRef.current;
    if (!placesLib || !host) return;

    host.innerHTML = '';
    let isCancelled = false;

    try {
      const AutocompleteCtor = (placesLib as any).PlaceAutocompleteElement;
      if (!AutocompleteCtor) return;

      const autocompleteEl = new AutocompleteCtor();
      autocompleteEl.style.width = '100%';
      autocompleteEl.style.display = 'block';

      const handleSelect = async (event: any) => {
        if (isCancelled) return;
        try {
          if (
            event?.error ||
            String(event?.message || '').includes('Quota') ||
            String(event?.message || '').includes('QUOTA')
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            return;
          }

          const placePrediction = event?.placePrediction;
          const place = placePrediction?.toPlace ? placePrediction.toPlace() : event?.place;
          if (!place || typeof place.fetchFields !== 'function') return;

          await place.fetchFields({
            fields: [
              'displayName',
              'formattedAddress',
              'location',
              'viewport',
              'googleMapsURI',
              'rating',
            ],
          });

          if (isCancelled) return;
          const loc = place.location;
          if (!loc) return;
          const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
          const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);

          if (map) {
            if (place.viewport) {
              map.fitBounds(place.viewport);
            } else {
              map.panTo({ lat, lng });
              map.setZoom(15);
            }
          }

          onSelectPlace({
            name: String(place.displayName || 'Tanlangan joy'),
            address: String(place.formattedAddress || ''),
            lat,
            lng,
            uri: place.googleMapsURI || undefined,
            rating: typeof place.rating === 'number' ? place.rating : undefined,
          });
        } catch (err: any) {
          const msg = String(err?.message || err || '');
          if (msg.includes('Quota') || msg.includes('QUOTA') || msg.includes('OverQuota')) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          console.warn('PlaceAutocomplete select error:', err);
        }
      };

      autocompleteEl.addEventListener('gmp-select', handleSelect);
      host.appendChild(autocompleteEl);

      return () => {
        isCancelled = true;
        autocompleteEl.removeEventListener('gmp-select', handleSelect);
        if (host.contains(autocompleteEl)) {
          host.removeChild(autocompleteEl);
        }
      };
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('Quota') || msg.includes('QUOTA')) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      console.warn('PlaceAutocomplete mount note:', e);
    }
  }, [placesLib, map, onSelectPlace]);

  return (
    <div className="w-full">
      <div
        ref={hostRef}
        className="w-full min-h-[42px] rounded-xl bg-white text-black overflow-hidden border border-white/15 shadow-sm"
      />
    </div>
  );
};

const MapInnerContent: React.FC<MapContentProps> = ({
  selectedPlace,
  onSelectPlace,
  userCoords,
}) => {
  const map = useMap();
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    if (selectedPlace && map) {
      map.panTo({ lat: selectedPlace.lat, lng: selectedPlace.lng });
      if ((map.getZoom() || 0) < 14) {
        map.setZoom(15);
      }
      setInfoOpen(true);
    }
  }, [selectedPlace, map]);

  useEffect(() => {
    if (userCoords && map && !selectedPlace) {
      map.panTo(userCoords);
      map.setZoom(14);
    }
  }, [userCoords, map, selectedPlace]);

  return (
    <>
      <GoogleMap
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12}
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        gestureHandling="greedy"
        disableDefaultUI={false}
        style={{ width: '100%', height: '100%' }}
        onClick={(ev) => {
          const latLng = ev.detail?.latLng;
          if (!latLng) return;
          onSelectPlace({
            name: 'Belgilangan nuqta',
            address: `${latLng.lat.toFixed(5)}, ${latLng.lng.toFixed(5)}`,
            lat: latLng.lat,
            lng: latLng.lng,
          });
        }}
      >
        {userCoords && (
          <AdvancedMarker position={userCoords} title="Sizning joylaşuvingiz">
            <Pin background="#0284c7" glyphColor="#ffffff" borderColor="#0369a1" />
          </AdvancedMarker>
        )}

        {selectedPlace && (
          <AdvancedMarker
            position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
            title={selectedPlace.name}
            onClick={() => setInfoOpen((v) => !v)}
          >
            <Pin background="#f43f5e" glyphColor="#ffffff" borderColor="#be123c" />
          </AdvancedMarker>
        )}

        {selectedPlace && infoOpen && (
          <InfoWindow
            position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="p-1 max-w-[230px] text-neutral-900">
              <div className="font-bold text-sm leading-tight">{selectedPlace.name}</div>
              {selectedPlace.address && (
                <div className="text-xs text-neutral-600 mt-1">{selectedPlace.address}</div>
              )}
              {typeof selectedPlace.rating === 'number' && (
                <div className="text-xs font-semibold text-amber-600 mt-1">
                  ★ {selectedPlace.rating.toFixed(1)}
                </div>
              )}
              {selectedPlace.uri && (
                <a
                  href={selectedPlace.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline mt-1.5"
                >
                  Google Mapsda oçiş
                </a>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </>
  );
};

export const MapsExplorerModal: React.FC<MapsExplorerModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onRequireAuth,
}) => {
  const [selectedPlace, setSelectedPlace] = useState<SelectedPlace | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnswer, setAiAnswer] = useState('');
  const [mapsSources, setMapsSources] = useState<MapsSource[]>([]);
  const [aiError, setAiError] = useState<string | null>(null);

  if (!isOpen) return null;

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setAiError('Brauzeringiz geolokatsiyani qöllab-quvvatlamaydi.');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setSelectedPlace({
          name: 'Mening joriy joylaşuvim',
          address: `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`,
          lat: coords.lat,
          lng: coords.lng,
        });
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        setAiError('Joylashuvga ruxsat berilmadi. Standart Toşkent markazi körsatilmoqda.');
      },
      { timeout: 8000 }
    );
  };

  const handleAskMapsAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim() || aiLoading) return;
    if (!currentUser || !currentUser.email) {
      if (onRequireAuth) onRequireAuth();
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiAnswer('');
    setMapsSources([]);

    const activeCoords = selectedPlace
      ? { latitude: selectedPlace.lat, longitude: selectedPlace.lng }
      : userCoords
      ? { latitude: userCoords.lat, longitude: userCoords.lng }
      : { latitude: DEFAULT_CENTER.lat, longitude: DEFAULT_CENTER.lng };

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: aiQuery.trim(),
          mode: 'maps_grounding',
          model: 'gemini-3.8-flash',
          stream: false,
          userId: currentUser.id,
          userEmail: currentUser.email,
          userDisplayName: currentUser.name,
          userLocation: activeCoords,
          language: 'uz',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Maps AI sorovi bajarilmadi.');
      }
      setAiAnswer(data.text || '');
      if (Array.isArray(data.mapsSources)) {
        setMapsSources(data.mapsSources);
      }
    } catch (err: any) {
      setAiError(err?.message || 'Xatolik yuz berdi.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5">
      <div className="relative w-full max-w-6xl bg-[#16181f] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#12141a]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <MapPin size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">
                Google Maps Xarita & Joylaşuv AI
              </h2>
              <p className="text-xs text-neutral-400">
                Joy qidiriş, koordinata va Google Maps Grounding manzillari
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={geoLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/30 text-sky-300 text-xs font-medium transition-colors"
            >
              {geoLoading ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
              <span>Mening joylaşuvim</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Yopiş"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto lg:overflow-hidden">
          {/* Left: Interactive Map */}
          <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-white/10">
            {!mapsApiKey ? (
              <div className="h-[420px] sm:h-[520px] flex flex-col items-center justify-center p-6 text-center bg-[#0f1116]">
                <AlertTriangle size={32} className="text-amber-400 mb-3" />
                <h3 className="text-sm font-semibold text-white mb-1">
                  VITE_GOOGLE_MAPS_API_KEY sozlanmagan
                </h3>
                <p className="text-xs text-neutral-400 max-w-md">
                  Google Maps xarita oynasini körsatish uçun muhit ögaruvçisida Maps kaliti faol bölişi kerak.
                </p>
              </div>
            ) : (
              <APIProvider apiKey={mapsApiKey} libraries={['places', 'marker']}>
                <div className="p-3 bg-[#14161d] border-b border-white/10 flex items-center gap-2">
                  <Search size={16} className="text-neutral-400 shrink-0" />
                  <PlacesAutocompleteControl onSelectPlace={setSelectedPlace} />
                </div>
                <div className="relative w-full h-[380px] sm:h-[500px] lg:h-[540px] bg-[#0e1015]">
                  <MapInnerContent
                    selectedPlace={selectedPlace}
                    onSelectPlace={setSelectedPlace}
                    userCoords={userCoords}
                    searchQuery={aiQuery}
                  />
                </div>
              </APIProvider>
            )}
          </div>

          {/* Right: Gemini Maps Grounding Assistant */}
          <div className="lg:col-span-5 flex flex-col bg-[#14161c] max-h-[580px]">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-emerald-400" />
                <span className="text-xs font-semibold text-neutral-200 uppercase tracking-wider">
                  Maps Grounding Yordamçisi
                </span>
              </div>
              {selectedPlace && (
                <span className="text-[11px] text-sky-400 truncate max-w-[180px]">
                  📍 {selectedPlace.name}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {!aiAnswer && !aiLoading && !aiError && (
                <div className="text-xs text-neutral-400 space-y-2">
                  <p>
                    Xaritada istalgan joyni qidiring yoki nuqtani bosing. Söngra AIga şunday savol bering:
                  </p>
                  <div className="space-y-1.5">
                    {[
                      'Yaqin atrofdagi eng yaxşi milliy taomlar restoranlari',
                      'Amir Temur xiyoboni atrofidagi qulay kafelar',
                      'Aeroportgaça bölağon eng tez yönaliş haqida malumot',
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAiQuery(preset)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 transition-colors"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {aiLoading && (
                <div className="flex items-center gap-2 text-xs text-sky-300 py-4">
                  <Loader2 size={15} className="animate-spin" />
                  <span>Google Maps malumotlari tekşirilmoqda...</span>
                </div>
              )}

              {aiError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  {aiError}
                </div>
              )}

              {aiAnswer && (
                <div className="p-3.5 rounded-xl bg-[#1b1e27] border border-white/10 text-xs text-neutral-100 whitespace-pre-wrap leading-relaxed">
                  {aiAnswer}
                </div>
              )}

              {mapsSources.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Tasdiqlangan Google Maps Manzillari
                  </div>
                  {mapsSources.map((src, idx) => (
                    <div
                      key={`${src.uri}_${idx}`}
                      className="p-3 rounded-xl bg-[#191d26] border border-emerald-500/25 space-y-1.5"
                    >
                      <a
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-400 hover:underline"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink size={13} className="shrink-0" />
                      </a>
                      {src.reviewSnippets && src.reviewSnippets.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-white/5">
                          {src.reviewSnippets.slice(0, 2).map((rev, rIdx) => (
                            <div key={rIdx} className="text-[11px] text-neutral-300">
                              {typeof rev.rating === 'number' && (
                                <span className="inline-flex items-center gap-0.5 text-amber-400 mr-1.5 font-semibold">
                                  <Star size={10} fill="currentColor" /> {rev.rating}
                                </span>
                              )}
                              <span>“{rev.text}”</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleAskMapsAI}
              className="p-3 border-t border-white/10 bg-[#12141a] flex items-center gap-2"
            >
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Joylar, kafe, masofa haqida sörang..."
                className="flex-1 bg-[#1e212b] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500/60"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Send size={13} />
                <span>Söraş</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
