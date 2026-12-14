/// <reference types="google.maps" />
import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  MODE_META,
  MODE_ORDER,
  RouteDefinition,
  TransportModeId,
} from '../data/logisticsModel';
import { ComparatorSummary, formatEur, formatNum } from '../utils/calculations';

interface RouteMapSectionProps {
  route: RouteDefinition;
  summary: ComparatorSummary;
  isDark: boolean;
}

interface HubPoint {
  key: string;
  label: string;
  role: string;
  position: google.maps.LatLngLiteral;
  pinBg: string;
  pinBorder: string;
}

interface ResolvedRouteData {
  routeId: string;
  hubs: Record<string, google.maps.LatLngLiteral>;
  drivingPolylines: google.maps.Polyline[];
  drivingDistanceKm: number | null;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429') ||
    msg.includes('Quota')
  );
}

interface MapCanvasProps {
  route: RouteDefinition;
  summary: ComparatorSummary;
  selectedMode: 'all' | TransportModeId;
  isDark: boolean;
}

function MapCanvas({
  route,
  summary,
  selectedMode,
  isDark,
}: MapCanvasProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const mapsLib = useMapsLibrary('maps');
  const coreLib = useMapsLibrary('core');

  // Pamięć podręczna sesji dla współrzędnych pobranych z Places API (New)
  const placeCacheRef = useRef<Record<string, google.maps.LatLngLiteral>>({});
  const lastFetchedRouteRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: Promise<ResolvedRouteData>;
  } | null>(null);

  const activePolylinesRef = useRef<google.maps.Polyline[]>([]);

  const [resolved, setResolved] = useState<ResolvedRouteData | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeMarkerKey, setActiveMarkerKey] = useState<string | null>(null);

  const routeId = route.id;
  const hubsConfig = route.hubs;

  // 1. Pobieranie współrzędnych hubów przez Places API (New) oraz trasy drogowej przez Routes API
  useEffect(() => {
    if (!placesLib || !routesLib) return;

    if (lastFetchedRouteRef.current === routeId && resolved?.routeId === routeId) {
      return;
    }

    let cancelled = false;
    const queries: { key: string; query: string }[] = [
      { key: 'origin', query: hubsConfig.originQuery },
      { key: 'destination', query: hubsConfig.destinationQuery },
      { key: 'railHub', query: hubsConfig.railHubQuery },
      { key: 'seaOrigin', query: hubsConfig.seaPortOriginQuery },
      { key: 'seaDest', query: hubsConfig.seaPortDestQuery },
    ];

    const resolveAll = async (): Promise<ResolvedRouteData> => {
      const hubPositions: Record<string, google.maps.LatLngLiteral> = {};

      for (const item of queries) {
        const cached = placeCacheRef.current[item.query];
        if (cached) {
          hubPositions[item.key] = cached;
          continue;
        }
        const { places } = await placesLib.Place.searchByText({
          textQuery: item.query,
          fields: ['displayName', 'location'],
          maxResultCount: 1,
        });
        const loc = places?.[0]?.location;
        if (loc) {
          const coords = { lat: loc.lat(), lng: loc.lng() };
          placeCacheRef.current[item.query] = coords;
          hubPositions[item.key] = coords;
        }
      }

      let drivingPolylines: google.maps.Polyline[] = [];
      let drivingDistanceKm: number | null = null;

      if (
        hubsConfig.supportsDrivingRoute &&
        hubPositions.origin &&
        hubPositions.destination
      ) {
        try {
          const routeRes = await routesLib.Route.computeRoutes({
            origin: hubPositions.origin,
            destination: hubPositions.destination,
            travelMode: 'DRIVING',
            fields: ['path', 'distanceMeters', 'viewport'],
          });
          const primaryRoute = routeRes.routes?.[0];
          if (primaryRoute) {
            drivingPolylines = primaryRoute.createPolylines();
            if (primaryRoute.distanceMeters) {
              drivingDistanceKm = Math.round(primaryRoute.distanceMeters / 1000);
            }
          }
        } catch (routeErr) {
          if (isQuotaError(routeErr)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          // Jeśli trasa drogowa nie jest dostępna przez Routes API, zachowujemy linię geodezyjną
        }
      }

      return {
        routeId,
        hubs: hubPositions,
        drivingPolylines,
        drivingDistanceKm,
      };
    };

    let activePromise: Promise<ResolvedRouteData>;
    if (inFlightRef.current?.key === routeId) {
      activePromise = inFlightRef.current.promise;
    } else {
      activePromise = resolveAll();
      inFlightRef.current = { key: routeId, promise: activePromise };
    }

    setLoading(true);
    setErrorMsg(null);
    setActiveMarkerKey(null);

    activePromise
      .then((data) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === routeId) {
          inFlightRef.current = null;
        }
        lastFetchedRouteRef.current = routeId;
        setResolved(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === routeId) {
          inFlightRef.current = null;
        }
        lastFetchedRouteRef.current = routeId;
        setLoading(false);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setErrorMsg(
          'Nie udało się wczytać geometrii trasy z Google Maps Platform.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routeId, hubsConfig, placesLib, routesLib, resolved?.routeId]);

  // 2. Renderowanie polilinii dla 4 gałęzi transportu oraz dopasowanie widoku mapy
  useEffect(() => {
    activePolylinesRef.current.forEach((p) => p.setMap(null));
    activePolylinesRef.current = [];

    if (!map || !mapsLib || !coreLib || !resolved || resolved.routeId !== routeId) {
      return;
    }

    const { origin, destination, railHub, seaOrigin, seaDest } = resolved.hubs;
    if (!origin || !destination) return;

    const newPolylines: google.maps.Polyline[] = [];
    const showMode = (id: TransportModeId) =>
      selectedMode === 'all' || selectedMode === id;

    const getStroke = (id: TransportModeId) =>
      isDark ? MODE_META[id].darkColor : MODE_META[id].color;

    const dashSymbol: google.maps.Symbol = {
      path: 'M 0,-1 0,1',
      strokeOpacity: 1,
      scale: 3,
    };

    // Gałąź: Drogowy
    if (showMode('road')) {
      const roadColor = getStroke('road');
      if (resolved.drivingPolylines.length > 0) {
        resolved.drivingPolylines.forEach((pl) => {
          pl.setOptions({
            strokeColor: roadColor,
            strokeOpacity: selectedMode === 'road' ? 0.95 : 0.85,
            strokeWeight: selectedMode === 'road' ? 5 : 4,
            zIndex: 4,
          });
          pl.setMap(map);
          newPolylines.push(pl);
        });
      } else {
        const roadFallback = new mapsLib.Polyline({
          path: [origin, destination],
          geodesic: true,
          strokeColor: roadColor,
          strokeOpacity: 0.85,
          strokeWeight: 4,
          zIndex: 4,
          map,
        });
        newPolylines.push(roadFallback);
      }
    }

    // Gałąź: Kolejowy
    if (showMode('rail')) {
      const railPath = railHub
        ? [origin, railHub, destination]
        : [origin, destination];
      const railPl = new mapsLib.Polyline({
        path: railPath,
        geodesic: true,
        strokeColor: getStroke('rail'),
        strokeOpacity: 0,
        strokeWeight: selectedMode === 'rail' ? 4.5 : 3.5,
        icons: [{ icon: dashSymbol, offset: '0', repeat: '14px' }],
        zIndex: 3,
        map,
      });
      newPolylines.push(railPl);
    }

    // Gałąź: Morski
    if (showMode('sea')) {
      const seaPath = [origin];
      if (seaOrigin) seaPath.push(seaOrigin);
      if (seaDest) seaPath.push(seaDest);
      seaPath.push(destination);

      const seaPl = new mapsLib.Polyline({
        path: seaPath,
        geodesic: true,
        strokeColor: getStroke('sea'),
        strokeOpacity: 0,
        strokeWeight: selectedMode === 'sea' ? 4.5 : 3.5,
        icons: [
          {
            icon: { ...dashSymbol, scale: 2.5 },
            offset: '0',
            repeat: '10px',
          },
        ],
        zIndex: 2,
        map,
      });
      newPolylines.push(seaPl);
    }

    // Gałąź: Lotniczy (łuk geodezyjny)
    if (showMode('air')) {
      const airPl = new mapsLib.Polyline({
        path: [origin, destination],
        geodesic: true,
        strokeColor: getStroke('air'),
        strokeOpacity: selectedMode === 'air' ? 0.95 : 0.78,
        strokeWeight: selectedMode === 'air' ? 4 : 3,
        zIndex: 5,
        map,
      });
      newPolylines.push(airPl);
    }

    activePolylinesRef.current = newPolylines;

    // Dopasowanie granic widoku do aktywnych punktów
    const bounds = new coreLib.LatLngBounds();
    bounds.extend(origin);
    bounds.extend(destination);
    if (showMode('rail') && railHub) bounds.extend(railHub);
    if (showMode('sea')) {
      if (seaOrigin) bounds.extend(seaOrigin);
      if (seaDest) bounds.extend(seaDest);
    }
    map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });

    return () => {
      activePolylinesRef.current.forEach((p) => p.setMap(null));
      activePolylinesRef.current = [];
    };
  }, [map, mapsLib, coreLib, resolved, routeId, selectedMode, isDark]);

  // Zbuduj listę widocznych znaczników AdvancedMarker
  const markersList: HubPoint[] = [];
  if (resolved && resolved.routeId === routeId) {
    const h = resolved.hubs;
    if (h.origin) {
      markersList.push({
        key: 'origin',
        label: route.hubs.originName,
        role: 'Punkt nadania (Origin)',
        position: h.origin,
        pinBg: '#0F766E',
        pinBorder: '#134E4A',
      });
    }
    if (h.destination) {
      markersList.push({
        key: 'destination',
        label: route.hubs.destinationName,
        role: 'Punkt odbioru (Destination)',
        position: h.destination,
        pinBg: '#DC2626',
        pinBorder: '#991B1B',
      });
    }
    if ((selectedMode === 'all' || selectedMode === 'rail') && h.railHub) {
      markersList.push({
        key: 'railHub',
        label: route.hubs.railHubName,
        role: 'Węzeł kolejowy',
        position: h.railHub,
        pinBg: '#16A34A',
        pinBorder: '#166534',
      });
    }
    if ((selectedMode === 'all' || selectedMode === 'sea') && h.seaOrigin) {
      markersList.push({
        key: 'seaOrigin',
        label: route.hubs.seaPortOriginName,
        role: 'Port załadunku / przeładunku',
        position: h.seaOrigin,
        pinBg: '#4F46E5',
        pinBorder: '#3730A3',
      });
    }
    if ((selectedMode === 'all' || selectedMode === 'sea') && h.seaDest) {
      markersList.push({
        key: 'seaDest',
        label: route.hubs.seaPortDestName,
        role: 'Port docelowy / tranzytowy',
        position: h.seaDest,
        pinBg: '#4F46E5',
        pinBorder: '#3730A3',
      });
    }
  }

  const activeMarker =
    markersList.find((m) => m.key === activeMarkerKey) ?? null;

  const focusedResult =
    selectedMode === 'all'
      ? summary.recommended
      : summary.results.find((r) => r.id === selectedMode) ?? null;

  return (
    <div className="space-y-3">
      <div className="relative h-[380px] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 sm:h-[420px]">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: 48.0, lng: 14.0 }}
          defaultZoom={4}
          gestureHandling="cooperative"
          streetViewControl={false}
          mapTypeControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {markersList.map((pt) => (
            <AdvancedMarker
              key={pt.key}
              position={pt.position}
              title={pt.label}
              onClick={() => setActiveMarkerKey(pt.key)}
            >
              <Pin
                background={pt.pinBg}
                borderColor={pt.pinBorder}
                glyphColor="#FFFFFF"
                scale={pt.key === 'origin' || pt.key === 'destination' ? 1.05 : 0.85}
              />
            </AdvancedMarker>
          ))}

          {activeMarker && (
            <InfoWindow
              position={activeMarker.position}
              onCloseClick={() => setActiveMarkerKey(null)}
            >
              <div className="p-1 text-xs text-slate-900">
                <div className="font-bold">{activeMarker.label}</div>
                <div className="mt-0.5 text-slate-600">{activeMarker.role}</div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>

        {loading && (
          <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-slate-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200">
            Wyznaczanie tras na mapie...
          </div>
        )}
      </div>

      {errorMsg && (
        <p className="text-xs text-rose-700 dark:text-rose-400">{errorMsg}</p>
      )}

      {/* Pasek podsumowania wybranego korytarza */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <div>
          {resolved?.drivingDistanceKm ? (
            <span>
              Trasa drogowa Google Routes:{' '}
              <strong className="font-mono text-slate-900 tabular-nums dark:text-slate-100">
                {new Intl.NumberFormat('pl-PL').format(
                  resolved.drivingDistanceKm
                )}{' '}
                km
              </strong>
            </span>
          ) : (
            <span>{route.corridorDescription}</span>
          )}
        </div>

        {focusedResult && (
          <div className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
            {focusedResult.meta.name}: {formatEur(focusedResult.costEur)} ·{' '}
            {formatNum(focusedResult.timeDays, 2)} dni ·{' '}
            {focusedResult.weeklyDepartures} odj./tydz.
          </div>
        )}
      </div>
    </div>
  );
}

export function RouteMapSection({
  route,
  summary,
  isDark,
}: RouteMapSectionProps) {
  const [selectedMode, setSelectedMode] = useState<'all' | TransportModeId>(
    'all'
  );

  return (
    <section
      id="mapa-tras"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Mapa korytarzy transportowych (Google Maps)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Przebieg relacji {route.label} dla 4 gałęzi transportu. Kliknij znacznik, aby podejrzeć punkt przeładunkowy.
          </p>
        </div>

        {/* Przyciski filtrowania gałęzi na mapie */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedMode('all')}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedMode === 'all'
                ? 'border-slate-900 bg-slate-900 text-white dark:border-teal-500 dark:bg-teal-600'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Wszystkie
          </button>
          {MODE_ORDER.map((id) => {
            const meta = MODE_META[id];
            const active = selectedMode === id;
            const color = isDark ? meta.darkColor : meta.color;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-900 bg-slate-100 text-slate-900 dark:border-teal-400 dark:bg-slate-800 dark:text-slate-100'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span>{meta.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {MAPS_API_KEY ? (
        <APIProvider apiKey={MAPS_API_KEY} language="pl" region="PL">
          <MapCanvas
            route={route}
            summary={summary}
            selectedMode={selectedMode}
            isDark={isDark}
          />
        </APIProvider>
      ) : (
        <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
          Brak klucza API Google Maps (VITE_GOOGLE_MAPS_API_KEY). Skonfiguruj klucz w ustawieniach aplikacji, aby wyświetlić mapę tras.
        </div>
      )}
    </section>
  );
}
