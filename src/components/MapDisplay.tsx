import React, { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  'AIzaSyBpN8K5poVAYRJwHc16Ydd9SsCXXjDOXy8' ||
  '';

function PlaceSearch({ searchQuery }: { searchQuery: string }) {
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const [places, setPlaces] = useState<google.maps.places.Place[]>([]);

  useEffect(() => {
    if (!placesLib || !searchQuery || !map) return;
    placesLib.Place.searchByText({
      textQuery: searchQuery,
      fields: ['displayName', 'location', 'formattedAddress'],
      maxResultCount: 5,
    }).then(({ places }) => {
      setPlaces(places);
      if (places.length > 0 && places[0].location) {
        map.panTo(places[0].location);
        map.setZoom(13);
      }
    });
  }, [placesLib, searchQuery, map]);

  return (
    <>
      {places.map(p => (
        <AdvancedMarker key={p.id} position={p.location as google.maps.LatLng} title={p.displayName || ''}>
          <Pin background="#10b981" glyphColor="#fff" borderColor="#047857" />
        </AdvancedMarker>
      ))}
    </>
  );
}

export default function MapDisplay({ searchQuery }: { searchQuery: string }) {
  const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

  if (!hasValidKey) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-center p-6 bg-slate-50 border border-slate-100 h-full w-full">
        <h4 className="font-semibold text-slate-700 mb-2 text-sm">Google Maps API Key Required</h4>
        <p className="text-xs text-slate-500 mb-4 max-w-[250px]">
          Add your key to the project Secrets using name <code>GOOGLE_MAPS_PLATFORM_KEY</code> to enable map features.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full absolute inset-0">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: 37.42, lng: -122.08 }}
          defaultZoom={4}
          mapId="AI_TRAVEL_PLANNER_MAP"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          gestureHandling="greedy"
          disableDefaultUI={true}
          style={{ width: '100%', height: '100%' }}
        >
          <PlaceSearch searchQuery={searchQuery} />
        </Map>
      </APIProvider>
    </div>
  );
}
