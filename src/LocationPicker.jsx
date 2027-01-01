
import React, { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

const selectedIcon = L.divIcon({
  className: "selected-location-marker",
  html: `
    <div style="
      width: 22px;
      height: 22px;
      background: #16a34a;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    "></div>
  `,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

function LocationPicker({
  selectedLocation,
  onLocationSelect,
  onAddressFound,
}) {
  const [detectedAddress, setDetectedAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedLocation) {
      setDetectedAddress("");
      setError("");
      setLoading(false);
      return;
    }

    if (!API_KEY) {
      setError("API key not found. Please check your .env file.");
      return;
    }

    const controller = new AbortController();

    async function getAddress() {
      setLoading(true);
      setError("");
      setDetectedAddress("");

      try {
        const url = new URL(
          "https://api.geoapify.com/v1/geocode/reverse"
        );

        url.searchParams.set("lat", selectedLocation.latitude);
        url.searchParams.set("lon", selectedLocation.longitude);
        url.searchParams.set("apiKey", API_KEY);
        url.searchParams.set("format", "json");
        url.searchParams.set("lang", "en");

        const response = await fetch(url.toString(), {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            `Geoapify error ${response.status}: ${
              data.message || data.error || "Request failed"
            }`
          );
        }

        const address = data.results?.[0]?.formatted;

        if (!address) {
          throw new Error(
            "No readable address found for this location. Try clicking another nearby place."
          );
        }

        setDetectedAddress(address);

        onAddressFound?.(address);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Address detection error:", err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    getAddress();

    return () => controller.abort();

  }, [selectedLocation]);

  return (
    <div className="location-picker">

      <MapContainer
        center={[22.5726, 88.3639]}
        zoom={11}
        scrollWheelZoom={true}
        className="location-picker-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onLocationSelect={onLocationSelect} />

        {selectedLocation && (
          <Marker
            position={[
              selectedLocation.latitude,
              selectedLocation.longitude,
            ]}
            icon={selectedIcon}
          />
        )}
      </MapContainer>

      <p className="location-picker-hint">
        Click on the map to select the issue location.
      </p>

      {loading && (
        <p className="address-loading">
          Detecting address...
        </p>
      )}

      {detectedAddress && (
        <div className="detected-address">
          <strong>Address detected successfully!</strong>
          <p>{detectedAddress}</p>
          <small>Address added to your complaint form.</small>
        </div>
      )}

      {error && (
        <p className="address-error">{error}</p>
      )}

      {selectedLocation ? (
        <div className="selected-coordinates">
          <strong>Location selected!</strong>

          <p>
            Latitude: {selectedLocation.latitude.toFixed(5)}
          </p>

          <p>
            Longitude: {selectedLocation.longitude.toFixed(5)}
          </p>

          <button
            type="button"
            onClick={() => onLocationSelect(null)}
          >
            Clear selected location
          </button>
        </div>
      ) : (
        <p className="no-location-selected">
          No map location selected yet.
        </p>
      )}

    </div>
  );
}

export default LocationPicker;
