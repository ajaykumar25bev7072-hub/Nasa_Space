import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents
} from "react-leaflet";
import L from "leaflet";
import { Crosshair, RotateCcw } from "lucide-react";
import { scoreColor, formatPercent } from "../utils/scoring";
import "leaflet/dist/leaflet.css";

// One DivIcon per site id. The HTML is updated in place, so markers never remount.
const iconCache = new Map();

function getSiteIcon(site) {
  const cached = iconCache.get(site.id);
  if (cached) return cached;
  const icon = L.divIcon({
    className: "site-marker",
    html: `<div class="marker-pin" style="--pin:${scoreColor(site.score)}"><span class="marker-score">${formatPercent(site.score)}</span></div>`,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
    popupAnchor: [0, -26]
  });
  iconCache.set(site.id, icon);
  return icon;
}

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 250);
    const onResize = () => map.invalidateSize();
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, [map]);
  return null;
}

function FlyTo({ site, resetNonce }) {
  const map = useMap();
  const firstRender = useRef(true);
  const siteRef = useRef(site);
  const targetId = site ? site.id : null;

  useEffect(() => {
    siteRef.current = site;
  });

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const current = siteRef.current;
    if (current) map.flyTo(current.coords, 4, { duration: 1.1 });
  }, [map, targetId]);

  useEffect(() => {
    if (resetNonce > 0) map.setView([15, 0], 2);
  }, [map, resetNonce]);

  return null;
}

function MapHud({ selected }) {
  const [cursor, setCursor] = useState(null);
  useMapEvents({
    mousemove(e) {
      setCursor({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
    mouseout() {
      setCursor(null);
    }
  });

  const lat = cursor ? cursor.lat : selected?.coords?.[0];
  const lng = cursor ? cursor.lng : selected?.coords?.[1];
  const elevation = selected?.elevation;

  return (
    <div className="map-hud" aria-hidden="true">
      <div className="hud-cell">
        <span className="hud-key">
          <Crosshair size={9} aria-hidden="true" /> LAT
        </span>
        <span className="hud-val">{lat != null ? `${lat.toFixed(3)}°` : "——"}</span>
      </div>
      <div className="hud-cell">
        <span className="hud-key">LON</span>
        <span className="hud-val">{lng != null ? `${lng.toFixed(3)}°` : "——"}</span>
      </div>
      <div className="hud-cell">
        <span className="hud-key">ELEV</span>
        <span className="hud-val">
          {elevation != null ? `${elevation.toLocaleString()} m` : "——"}
        </span>
      </div>
    </div>
  );
}

const SiteMarker = memo(function SiteMarker({
  site,
  target,
  isSelected,
  onSelect,
  registerMarker
}) {
  const markerRef = useRef(null);
  const icon = getSiteIcon(site);
  const color = scoreColor(site.score);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return undefined;
    registerMarker(site.id, marker);

    const sync = () => {
      const el = marker.getElement?.();
      if (!el) return;
      const pin = el.querySelector(".marker-pin");
      const scoreEl = el.querySelector(".marker-score");
      if (scoreEl) scoreEl.textContent = formatPercent(site.score);
      if (pin) pin.style.setProperty("--pin", scoreColor(site.score));
      el.classList.toggle("is-selected", isSelected);
    };

    sync();
    marker.on("add", sync);
    return () => {
      marker.off("add", sync);
      registerMarker(site.id, null);
    };
  }, [site.id, site.score, isSelected, registerMarker]);

  const handleClick = useCallback(() => {
    onSelect(site.id);
  }, [onSelect, site.id]);

  return (
    <Marker
      ref={markerRef}
      position={site.coords}
      icon={icon}
      zIndexOffset={isSelected ? 1000 : 0}
      eventHandlers={{ click: handleClick }}
    >
      <Popup className="custom-dark-popup">
        <strong className="popup-title">{site.name}</strong>
        <div className="popup-row">
          <span>Analog score</span>
          <span style={{ color }}>{formatPercent(site.score)}</span>
        </div>
        <div className="popup-row">
          <span>Target</span>
          <span>{target === "moon" ? "Moon" : "Mars"}</span>
        </div>
        <div className="popup-row">
          <span>Confidence</span>
          <span>{site.confidence}%</span>
        </div>
        <p className="popup-desc">{site.description}</p>
      </Popup>
    </Marker>
  );
});

export default function MapView({
  sites,
  selected,
  onSelect,
  target,
  onReset,
  resetNonce
}) {
  const markersRef = useRef(new Map());
  const selectedId = selected ? selected.id : null;

  const registerMarker = useCallback((id, marker) => {
    if (marker) markersRef.current.set(id, marker);
    else markersRef.current.delete(id);
  }, []);

  // Close stale popups when selection changes from the sidebar or keyboard.
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      if (id !== selectedId && marker.isPopupOpen?.()) marker.closePopup();
    });
  }, [selectedId]);

  const flyTarget = useMemo(
    () => (selected ? { id: selected.id, coords: selected.coords } : null),
    [selected]
  );

  return (
    <div className="map-container">
      <button
        type="button"
        className="map-reset-btn"
        onClick={onReset}
        title="Reset target, weights, selection, comparison, and map view"
      >
        <RotateCcw size={13} aria-hidden="true" /> Global Reset
      </button>

      <MapContainer
        center={[15, 0]}
        zoom={2}
        minZoom={2}
        worldCopyJump
        scrollWheelZoom
        className="leaflet-map"
        style={{ height: "100%", width: "100%", minHeight: "400px" }}
      >
        <MapResizer />
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
          maxZoom={16}
        />
        <FlyTo site={flyTarget} resetNonce={resetNonce} />
        <MapHud selected={selected} />
        {sites.map((site) => (
          <SiteMarker
            key={site.id}
            site={site}
            target={target}
            isSelected={selectedId === site.id}
            onSelect={onSelect}
            registerMarker={registerMarker}
          />
        ))}
      </MapContainer>
    </div>
  );
}
