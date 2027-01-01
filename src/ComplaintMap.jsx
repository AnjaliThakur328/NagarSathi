
import React from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

const createMarkerIcon = (color) =>
  L.divIcon({
    className: "custom-map-marker",
    html: `<div style="
      width: 20px;
      height: 20px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

const statusColors = {
  Submitted: "#f59e0b",
  "In Progress": "#2563eb",
  Resolved: "#16a34a",
};

// Approximate locations for the three original demo complaints.
const demoLocations = {
  "NS-1024": [22.5867, 88.4172],
  "NS-1023": [22.5755, 88.4790],
  "NS-1022": [22.5535, 88.3520],
};

function ComplaintMap({ complaints = [] }) {
  const mappedComplaints = complaints
    .map((complaint) => {
      let position = null;

      if (
        typeof complaint.latitude === "number" &&
        typeof complaint.longitude === "number"
      ) {
        position = [
          complaint.latitude,
          complaint.longitude,
        ];
      } else if (demoLocations[complaint.id]) {
        position = demoLocations[complaint.id];
      }

      return position
        ? { ...complaint, position }
        : null;
    })
    .filter(Boolean);

  return (
    <section className="section map-section" id="complaint-map">
      <div className="section-heading">
        <span className="section-tag">CITY ISSUE MAP</span>
        <h2>Explore Community Reports</h2>
        <p>
          View the selected locations of community reports.
        </p>
      </div>

      <div className="map-legend">
        <span>
          <i className="legend-dot submitted-dot"></i>
          Submitted
        </span>

        <span>
          <i className="legend-dot progress-dot"></i>
          In Progress
        </span>

        <span>
          <i className="legend-dot resolved-dot"></i>
          Resolved
        </span>
      </div>

      <div className="complaint-map-wrapper">
        <MapContainer
          center={[22.5726, 88.3639]}
          zoom={11}
          scrollWheelZoom={true}
          className="complaint-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {mappedComplaints.map((complaint) => (
            <Marker
              key={complaint.id}
              position={complaint.position}
              icon={createMarkerIcon(
                statusColors[complaint.status] || "#64748b"
              )}
            >
              <Popup>
                <div className="map-popup">
                  <strong>{complaint.title}</strong>
                  <p>{complaint.id}</p>
                  <p>{complaint.category}</p>
                  <p>{complaint.location}</p>
                  <strong>
                    Status: {complaint.status}
                  </strong>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <p className="map-demo-note">
        The original sample reports use approximate demo locations.
        New reports appear here when a map location is selected.
      </p>
    </section>
  );
}

export default ComplaintMap;
