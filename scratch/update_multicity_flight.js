import fs from 'fs';
import path from 'path';

const MULTI_CITY_UI_EN = {
  roundTrip: "Round Trip",
  oneWay: "One Way",
  multiDestination: "Multi-Destination",
  flightLeg: (n) => `Flight Leg ${n}`,
  addLeg: "+ Add Another Flight Leg",
  removeLeg: "Remove Leg",
  fromLabel: (n) => `From (Leg ${n})`,
  toLabel: (n) => `To (Leg ${n})`,
  departureDate: "Departure date",
  searchBtn: "Search Multi-Destination Flights",
  multiCityItinerary: (n) => `Multi-Destination Flight Itinerary (${n} Legs)`,
  maxLegs: "Max 6 legs",
  viewDetails: "View flight details",
  hideDetails: "Hide flight details",
  comprehensiveTitle: "Comprehensive Flight Itinerary & Technical Details",
};

const MULTI_CITY_UI_FR = {
  roundTrip: "Aller-Retour",
  oneWay: "Aller Simple",
  multiDestination: "Multi-Destinations",
  flightLeg: (n) => `Vol ${n}`,
  addLeg: "+ Ajouter un autre vol",
  removeLeg: "Supprimer",
  fromLabel: (n) => `Départ (Vol ${n})`,
  toLabel: (n) => `Arrivée (Vol ${n})`,
  departureDate: "Date de départ",
  searchBtn: "Rechercher des vols multi-destinations",
  multiCityItinerary: (n) => `Itinéraire de vol multi-destinations (${n} vols)`,
  maxLegs: "Max 6 vols",
  viewDetails: "Voir les détails du vol",
  hideDetails: "Masquer les détails du vol",
  comprehensiveTitle: "Itinéraire complet & détails techniques du vol",
};

const MULTI_CITY_UI_ES = {
  roundTrip: "Ida y Vuelta",
  oneWay: "Solo Ida",
  multiDestination: "Multidestino",
  flightLeg: (n) => `Trayecto ${n}`,
  addLeg: "+ Añadir otro trayecto",
  removeLeg: "Eliminar",
  fromLabel: (n) => `Origen (Trayecto ${n})`,
  toLabel: (n) => `Destino (Trayecto ${n})`,
  departureDate: "Fecha de salida",
  searchBtn: "Buscar vuelos multidestino",
  multiCityItinerary: (n) => `Itinerario de vuelo multidestino (${n} trayectos)`,
  maxLegs: "Máx 6 trayectos",
  viewDetails: "Ver detalles del vuelo",
  hideDetails: "Ocultar detalles del vuelo",
  comprehensiveTitle: "Itinerario completo y detalles técnicos del vuelo",
};

console.log("Ready to apply Multi-Destination Flight search & enhanced details.");
