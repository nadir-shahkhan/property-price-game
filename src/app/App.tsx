import React, { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import ModeSelectScreen from './components/ModeSelectScreen';
import LoadingScreen from './components/LoadingScreen';
import PlayingScreen from './components/PlayingScreen';
import AppreciationPlayingScreen from './components/AppreciationPlayingScreen';
import RevealedScreen from './components/RevealedScreen';
import SummaryScreen from './components/SummaryScreen';

export interface Property {
  id: number;
  emoji: string;
  cityFlag: string;
  city: string;
  type: string;
  location: string;
  currency: 'USD' | 'GBP' | 'AED' | 'SGD' | 'HKD' | 'JPY' | 'EUR' | 'TRY' | 'AUD';
  sqft: number;
  beds: number;
  baths: number;
  built: number;
  features: string[];
  hint: string;
  source: string;
  actualPrice: number;
  minPrice: number;
  maxPrice: number;
  avgPricePerSqft: number;
  yoyChange: number;
  rentalYield: number;
  comparablesChecked: number;
  price2020?: number;
  appreciationPct?: number;
}

export interface RoundResult {
  property: Property;
  guess: number;
  actual: number;
  percentOff: number;
  points: number;
  tier: string;
  color: string;
  appreciationGuess?: number;
  appreciationActual?: number;
}

type Screen = 'intro' | 'mode-select' | 'loading' | 'playing' | 'revealed' | 'summary';

// ── Fallback Data ──────────────────────────────────────────────────

const FALLBACK_CLASSIC: Property[] = [
  {
    id: 1, emoji: '🗽', cityFlag: '🇺🇸', city: 'New York', type: '2-Bed Loft',
    location: 'Tribeca, Manhattan', currency: 'USD', sqft: 2200, beds: 2, baths: 2, built: 1885,
    features: ['Cast iron building', '12ft ceilings', "Chef's kitchen", 'Keyed elevator'],
    hint: "One of Manhattan's most desirable neighborhoods",
    source: 'StreetEasy, Zillow, UrbanDigs',
    actualPrice: 3800000, minPrice: 1000000, maxPrice: 8000000,
    avgPricePerSqft: 1650, yoyChange: 3.2, rentalYield: 2.8, comparablesChecked: 5,
  },
  {
    id: 2, emoji: '🏛️', cityFlag: '🇬🇧', city: 'London', type: '2-Bed Flat',
    location: 'Canary Wharf', currency: 'GBP', sqft: 850, beds: 2, baths: 2, built: 2020,
    features: ['River view', 'Concierge', 'Gym', 'Balcony'],
    hint: 'Zone 2, strong rental demand from finance professionals',
    source: 'Zoopla, Rightmove, Savills',
    actualPrice: 750000, minPrice: 300000, maxPrice: 1500000,
    avgPricePerSqft: 850, yoyChange: 1.8, rentalYield: 4.1, comparablesChecked: 4,
  },
  {
    id: 3, emoji: '🌴', cityFlag: '🇦🇪', city: 'Dubai', type: '2-Bed Apartment',
    location: 'Dubai Marina', currency: 'AED', sqft: 1200, beds: 2, baths: 2, built: 2018,
    features: ['Marina view', 'Pool', 'Gym', 'Metro nearby'],
    hint: 'Median price from multiple Marina listings',
    source: 'Bayut, PropertyFinder, ValuStrat',
    actualPrice: 2400000, minPrice: 1000000, maxPrice: 5000000,
    avgPricePerSqft: 1850, yoyChange: 12.5, rentalYield: 6.2, comparablesChecked: 6,
  },
  {
    id: 4, emoji: '🦁', cityFlag: '🇸🇬', city: 'Singapore', type: '2-Bed Condo',
    location: 'Orchard Road', currency: 'SGD', sqft: 900, beds: 2, baths: 2, built: 2019,
    features: ['Pool', 'Tennis court', '24h security', 'Near MRT'],
    hint: 'Prime District 9, strong expat demand',
    source: 'PropertyGuru, EdgeProp, URA data',
    actualPrice: 2800000, minPrice: 1000000, maxPrice: 6000000,
    avgPricePerSqft: 2800, yoyChange: 4.1, rentalYield: 3.2, comparablesChecked: 5,
  },
  {
    id: 5, emoji: '🏮', cityFlag: '🇭🇰', city: 'Hong Kong', type: '1-Bed Apartment',
    location: 'Mid-Levels', currency: 'HKD', sqft: 500, beds: 1, baths: 1, built: 2015,
    features: ['City view', 'Clubhouse', 'Shuttle bus', 'Managed'],
    hint: "One of the world's most expensive residential markets",
    source: 'Centaline, Midland Realty, R&VD data',
    actualPrice: 12000000, minPrice: 5000000, maxPrice: 25000000,
    avgPricePerSqft: 22000, yoyChange: -2.5, rentalYield: 2.5, comparablesChecked: 4,
  },
  {
    id: 6, emoji: '⛩️', cityFlag: '🇯🇵', city: 'Tokyo', type: '1-Bed Apartment',
    location: 'Minato, Roppongi', currency: 'JPY', sqft: 550, beds: 1, baths: 1, built: 2021,
    features: ['Auto-bath', 'Floor heating', 'Concierge', 'Near station'],
    hint: 'Yen weakness attracting foreign investors',
    source: 'Real Estate Japan, REINS, Suumo',
    actualPrice: 85000000, minPrice: 30000000, maxPrice: 200000000,
    avgPricePerSqft: 145000, yoyChange: 8.3, rentalYield: 3.8, comparablesChecked: 5,
  },
  {
    id: 7, emoji: '🗼', cityFlag: '🇫🇷', city: 'Paris', type: '2-Bed Apartment',
    location: 'Le Marais, 3rd Arr.', currency: 'EUR', sqft: 750, beds: 2, baths: 1, built: 1890,
    features: ['Haussmann building', 'Parquet floors', 'Fireplace', 'Balcony'],
    hint: 'Historic district with consistently high demand',
    source: 'Meilleurs Agents, SeLoger, Notaires data',
    actualPrice: 850000, minPrice: 350000, maxPrice: 1800000,
    avgPricePerSqft: 1200, yoyChange: 0.5, rentalYield: 3.0, comparablesChecked: 4,
  },
  {
    id: 8, emoji: '🐻', cityFlag: '🇩🇪', city: 'Berlin', type: '2-Bed Apartment',
    location: 'Mitte', currency: 'EUR', sqft: 850, beds: 2, baths: 1, built: 2022,
    features: ['New build', 'Balcony', 'Underfloor heating', 'EV charging'],
    hint: 'Berlin prices recovered after 2023 correction',
    source: 'Immobilienscout24, Guthmann, Engel & Volkers',
    actualPrice: 520000, minPrice: 200000, maxPrice: 1100000,
    avgPricePerSqft: 580, yoyChange: 2.1, rentalYield: 3.5, comparablesChecked: 5,
  },
  {
    id: 9, emoji: '🕌', cityFlag: '🇹🇷', city: 'Istanbul', type: '3-Bed Apartment',
    location: 'Besiktas', currency: 'TRY', sqft: 1400, beds: 3, baths: 2, built: 2020,
    features: ['Bosphorus view', 'Smart home', 'Parking', 'Security'],
    hint: "Besiktas is one of Istanbul's most sought-after districts",
    source: 'Sahibinden, Endeksa, TUIK index',
    actualPrice: 18000000, minPrice: 5000000, maxPrice: 40000000,
    avgPricePerSqft: 12000, yoyChange: 35.0, rentalYield: 4.5, comparablesChecked: 4,
  },
  {
    id: 10, emoji: '🦘', cityFlag: '🇦🇺', city: 'Sydney', type: '2-Bed Apartment',
    location: 'Bondi Beach', currency: 'AUD', sqft: 800, beds: 2, baths: 1, built: 2017,
    features: ['Ocean view', 'Rooftop terrace', 'Parking', 'Near beach'],
    hint: 'Eastern suburbs command premium prices',
    source: 'CoreLogic, Domain, SQM Research',
    actualPrice: 1650000, minPrice: 600000, maxPrice: 3500000,
    avgPricePerSqft: 1900, yoyChange: 5.8, rentalYield: 3.1, comparablesChecked: 5,
  },
];

const FALLBACK_LUXURY: Property[] = [
  {
    id: 1, emoji: '🏙️', cityFlag: '🇺🇸', city: 'New York', type: 'Penthouse',
    location: 'Central Park South', currency: 'USD', sqft: 4500, beds: 4, baths: 5, built: 2019,
    features: ['360° views', 'Private terrace', 'Wine cellar', 'Smart home'],
    hint: 'Billionaires\' Row — among the priciest addresses on Earth',
    source: 'StreetEasy, Zillow, Miller Samuel',
    actualPrice: 28000000, minPrice: 8000000, maxPrice: 60000000,
    avgPricePerSqft: 6200, yoyChange: 2.1, rentalYield: 1.8, comparablesChecked: 4,
  },
  {
    id: 2, emoji: '🏠', cityFlag: '🇬🇧', city: 'London', type: '5-Bed Townhouse',
    location: 'Mayfair', currency: 'GBP', sqft: 5200, beds: 5, baths: 6, built: 1820,
    features: ['Georgian facade', 'Staff quarters', 'Garden', 'Mews'],
    hint: 'Mayfair remains London\'s most prestigious address',
    source: 'Savills, Knight Frank, Rightmove',
    actualPrice: 18500000, minPrice: 5000000, maxPrice: 40000000,
    avgPricePerSqft: 3500, yoyChange: 1.2, rentalYield: 2.0, comparablesChecked: 3,
  },
  {
    id: 3, emoji: '🏖️', cityFlag: '🇦🇪', city: 'Dubai', type: '5-Bed Villa',
    location: 'Palm Jumeirah', currency: 'AED', sqft: 8500, beds: 5, baths: 7, built: 2008,
    features: ['Private beach', 'Infinity pool', 'Home cinema', 'Staff quarters'],
    hint: 'Palm Jumeirah villas doubled in value since 2020',
    source: 'Bayut, PropertyFinder, ValuStrat',
    actualPrice: 45000000, minPrice: 15000000, maxPrice: 90000000,
    avgPricePerSqft: 5000, yoyChange: 18.0, rentalYield: 3.5, comparablesChecked: 5,
  },
  {
    id: 4, emoji: '🏙️', cityFlag: '🇸🇬', city: 'Singapore', type: 'Penthouse',
    location: 'Marina Bay', currency: 'SGD', sqft: 3800, beds: 4, baths: 4, built: 2018,
    features: ['Marina view', 'Private pool', 'Butler service', 'Wine room'],
    hint: 'Ultra-prime segment driven by family offices',
    source: 'PropertyGuru, EdgeProp, URA data',
    actualPrice: 22000000, minPrice: 8000000, maxPrice: 50000000,
    avgPricePerSqft: 5800, yoyChange: 3.5, rentalYield: 1.9, comparablesChecked: 3,
  },
  {
    id: 5, emoji: '🏮', cityFlag: '🇭🇰', city: 'Hong Kong', type: '3-Bed Apartment',
    location: 'The Peak', currency: 'HKD', sqft: 2800, beds: 3, baths: 3, built: 2016,
    features: ['Harbour view', 'Private lift', 'Wine cellar', 'Terrace'],
    hint: 'The Peak is consistently the most expensive address in Asia',
    source: 'Centaline, Midland Realty, R&VD data',
    actualPrice: 120000000, minPrice: 40000000, maxPrice: 250000000,
    avgPricePerSqft: 42000, yoyChange: -3.0, rentalYield: 1.5, comparablesChecked: 3,
  },
];

const FALLBACK_BUDGET: Property[] = [
  {
    id: 1, emoji: '🗽', cityFlag: '🇺🇸', city: 'New York', type: 'Studio Co-op',
    location: 'Washington Heights', currency: 'USD', sqft: 450, beds: 0, baths: 1, built: 1940,
    features: ['Doorman', 'Laundry room', 'Near A train', 'Hardwood floors'],
    hint: 'One of the last affordable Manhattan neighborhoods',
    source: 'StreetEasy, Zillow, UrbanDigs',
    actualPrice: 265000, minPrice: 80000, maxPrice: 550000,
    avgPricePerSqft: 580, yoyChange: 1.5, rentalYield: 4.8, comparablesChecked: 5,
  },
  {
    id: 2, emoji: '🏛️', cityFlag: '🇬🇧', city: 'London', type: '1-Bed Flat',
    location: 'Brixton', currency: 'GBP', sqft: 500, beds: 1, baths: 1, built: 1975,
    features: ['Near tube', 'Communal garden', 'New kitchen', 'Double glazing'],
    hint: 'Brixton is popular with young professionals on a budget',
    source: 'Zoopla, Rightmove, Foxtons',
    actualPrice: 350000, minPrice: 120000, maxPrice: 700000,
    avgPricePerSqft: 680, yoyChange: 2.0, rentalYield: 4.5, comparablesChecked: 4,
  },
  {
    id: 3, emoji: '🌴', cityFlag: '🇦🇪', city: 'Dubai', type: 'Studio Apartment',
    location: 'JVC (Jumeirah Village Circle)', currency: 'AED', sqft: 400, beds: 0, baths: 1, built: 2021,
    features: ['Pool', 'Gym', 'Covered parking', 'Balcony'],
    hint: 'JVC is Dubai\'s top affordable community for investors',
    source: 'Bayut, PropertyFinder, DLD data',
    actualPrice: 550000, minPrice: 200000, maxPrice: 1100000,
    avgPricePerSqft: 1300, yoyChange: 15.0, rentalYield: 7.8, comparablesChecked: 6,
  },
  {
    id: 4, emoji: '🐻', cityFlag: '🇩🇪', city: 'Berlin', type: '1-Bed Apartment',
    location: 'Spandau', currency: 'EUR', sqft: 550, beds: 1, baths: 1, built: 1985,
    features: ['Balcony', 'Renovated', 'Near S-Bahn', 'Cellar'],
    hint: 'Spandau offers some of Berlin\'s lowest entry prices',
    source: 'Immobilienscout24, Guthmann, Engel & Volkers',
    actualPrice: 195000, minPrice: 60000, maxPrice: 400000,
    avgPricePerSqft: 340, yoyChange: 1.0, rentalYield: 4.2, comparablesChecked: 5,
  },
  {
    id: 5, emoji: '🕌', cityFlag: '🇹🇷', city: 'Istanbul', type: '2-Bed Apartment',
    location: 'Esenyurt', currency: 'TRY', sqft: 900, beds: 2, baths: 1, built: 2019,
    features: ['Gated complex', 'Pool', 'Playground', 'Security'],
    hint: 'Esenyurt is Istanbul\'s largest affordable housing district',
    source: 'Sahibinden, Endeksa, TUIK index',
    actualPrice: 3500000, minPrice: 1000000, maxPrice: 7000000,
    avgPricePerSqft: 3800, yoyChange: 40.0, rentalYield: 5.5, comparablesChecked: 5,
  },
];

const FALLBACK_NEW_BUILDS: Property[] = [
  {
    id: 1, emoji: '🗽', cityFlag: '🇺🇸', city: 'New York', type: '1-Bed Apartment',
    location: 'Hudson Yards', currency: 'USD', sqft: 750, beds: 1, baths: 1, built: 2023,
    features: ['Smart home', 'Floor-to-ceiling glass', 'Rooftop pool', 'Concierge'],
    hint: 'Hudson Yards is NYC\'s newest luxury neighborhood',
    source: 'StreetEasy, Zillow, UrbanDigs',
    actualPrice: 1450000, minPrice: 500000, maxPrice: 3000000,
    avgPricePerSqft: 1900, yoyChange: 1.5, rentalYield: 2.9, comparablesChecked: 4,
  },
  {
    id: 2, emoji: '🏛️', cityFlag: '🇬🇧', city: 'London', type: '2-Bed Flat',
    location: 'Battersea Power Station', currency: 'GBP', sqft: 900, beds: 2, baths: 2, built: 2022,
    features: ['River view', 'Gym', 'Rooftop garden', 'Concierge'],
    hint: 'Battersea Power Station redevelopment is London\'s biggest',
    source: 'Zoopla, Rightmove, Savills',
    actualPrice: 1200000, minPrice: 400000, maxPrice: 2500000,
    avgPricePerSqft: 1300, yoyChange: 3.5, rentalYield: 3.5, comparablesChecked: 4,
  },
  {
    id: 3, emoji: '🌴', cityFlag: '🇦🇪', city: 'Dubai', type: '2-Bed Apartment',
    location: 'Dubai Creek Harbour', currency: 'AED', sqft: 1100, beds: 2, baths: 2, built: 2024,
    features: ['Creek view', 'Smart home', 'Infinity pool', 'Co-working space'],
    hint: 'Dubai Creek Harbour is Emaar\'s flagship new community',
    source: 'Bayut, PropertyFinder, ValuStrat',
    actualPrice: 2200000, minPrice: 800000, maxPrice: 4500000,
    avgPricePerSqft: 1950, yoyChange: 20.0, rentalYield: 6.0, comparablesChecked: 5,
  },
  {
    id: 4, emoji: '⛩️', cityFlag: '🇯🇵', city: 'Tokyo', type: '1-Bed Apartment',
    location: 'Shibuya', currency: 'JPY', sqft: 500, beds: 1, baths: 1, built: 2024,
    features: ['Smart lock', 'Underfloor heating', 'Near station', 'Double glazing'],
    hint: 'Shibuya new builds attract young professionals and investors',
    source: 'Real Estate Japan, REINS, Suumo',
    actualPrice: 75000000, minPrice: 25000000, maxPrice: 150000000,
    avgPricePerSqft: 140000, yoyChange: 10.0, rentalYield: 3.5, comparablesChecked: 4,
  },
  {
    id: 5, emoji: '🦘', cityFlag: '🇦🇺', city: 'Sydney', type: '2-Bed Apartment',
    location: 'Barangaroo', currency: 'AUD', sqft: 850, beds: 2, baths: 2, built: 2023,
    features: ['Harbour view', 'Pool', 'Gym', 'Concierge'],
    hint: 'Barangaroo is Sydney\'s newest waterfront precinct',
    source: 'CoreLogic, Domain, SQM Research',
    actualPrice: 1850000, minPrice: 700000, maxPrice: 3800000,
    avgPricePerSqft: 2100, yoyChange: 6.0, rentalYield: 3.0, comparablesChecked: 4,
  },
];

const FALLBACK_HISTORIC: Property[] = [
  {
    id: 1, emoji: '🗽', cityFlag: '🇺🇸', city: 'New York', type: 'Pre-War 2-Bed Co-op',
    location: 'Upper West Side', currency: 'USD', sqft: 1200, beds: 2, baths: 1, built: 1928,
    features: ['Art Deco lobby', 'Original moldings', 'Doorman', 'High ceilings'],
    hint: 'Pre-war co-ops on the UWS are beloved for their charm',
    source: 'StreetEasy, Zillow, UrbanDigs',
    actualPrice: 1650000, minPrice: 500000, maxPrice: 3500000,
    avgPricePerSqft: 1350, yoyChange: 1.0, rentalYield: 3.0, comparablesChecked: 5,
  },
  {
    id: 2, emoji: '🗼', cityFlag: '🇫🇷', city: 'Paris', type: 'Haussmann 3-Bed Apartment',
    location: '7th Arrondissement', currency: 'EUR', sqft: 1100, beds: 3, baths: 2, built: 1875,
    features: ['Marble fireplace', 'Herringbone parquet', 'Balcony', 'Eiffel view'],
    hint: 'Haussmann apartments in the 7th are trophy properties',
    source: 'Meilleurs Agents, SeLoger, Notaires data',
    actualPrice: 1800000, minPrice: 600000, maxPrice: 3600000,
    avgPricePerSqft: 1650, yoyChange: 0.8, rentalYield: 2.5, comparablesChecked: 4,
  },
  {
    id: 3, emoji: '🐻', cityFlag: '🇩🇪', city: 'Berlin', type: 'Altbau 2-Bed Apartment',
    location: 'Prenzlauer Berg', currency: 'EUR', sqft: 950, beds: 2, baths: 1, built: 1905,
    features: ['Stucco ceilings', 'Bay window', 'Original floorboards', 'Balcony'],
    hint: 'Altbau apartments are the most coveted in Berlin',
    source: 'Immobilienscout24, Guthmann, Engel & Volkers',
    actualPrice: 480000, minPrice: 180000, maxPrice: 1000000,
    avgPricePerSqft: 500, yoyChange: 1.5, rentalYield: 3.8, comparablesChecked: 5,
  },
  {
    id: 4, emoji: '🏛️', cityFlag: '🇬🇧', city: 'London', type: 'Victorian 3-Bed Terrace',
    location: 'Islington', currency: 'GBP', sqft: 1300, beds: 3, baths: 2, built: 1880,
    features: ['Original fireplace', 'Bay windows', 'Garden', 'Period features'],
    hint: 'Islington Victorians are some of London\'s most desirable homes',
    source: 'Zoopla, Rightmove, Savills',
    actualPrice: 1450000, minPrice: 500000, maxPrice: 3000000,
    avgPricePerSqft: 1100, yoyChange: 2.0, rentalYield: 3.2, comparablesChecked: 4,
  },
  {
    id: 5, emoji: '🕌', cityFlag: '🇹🇷', city: 'Istanbul', type: 'Ottoman 4-Bed House',
    location: 'Kuzguncuk, Uskudar', currency: 'TRY', sqft: 2200, beds: 4, baths: 2, built: 1890,
    features: ['Wooden facade', 'Bosphorus proximity', 'Garden', 'Restored'],
    hint: 'Ottoman-era wooden houses are rare and highly sought after',
    source: 'Sahibinden, Endeksa, TUIK index',
    actualPrice: 35000000, minPrice: 10000000, maxPrice: 70000000,
    avgPricePerSqft: 15000, yoyChange: 45.0, rentalYield: 2.5, comparablesChecked: 3,
  },
];

const FALLBACK_RENT: Property[] = [
  {
    id: 1, emoji: '🗽', cityFlag: '🇺🇸', city: 'New York', type: '1-Bed Apartment',
    location: 'East Village', currency: 'USD', sqft: 600, beds: 1, baths: 1, built: 1965,
    features: ['Renovated', 'Dishwasher', 'Near subway', 'Walk-up'],
    hint: 'East Village rents have surged past pre-pandemic levels',
    source: 'StreetEasy, Zillow, UrbanDigs',
    actualPrice: 3800, minPrice: 1200, maxPrice: 8000,
    avgPricePerSqft: 6, yoyChange: 5.0, rentalYield: 0, comparablesChecked: 6,
  },
  {
    id: 2, emoji: '🏛️', cityFlag: '🇬🇧', city: 'London', type: '2-Bed Flat',
    location: 'Shoreditch', currency: 'GBP', sqft: 700, beds: 2, baths: 1, built: 2015,
    features: ['Furnished', 'Balcony', 'Near tube', 'Cycle storage'],
    hint: 'Shoreditch rental market driven by tech workers',
    source: 'Zoopla, Rightmove, SpareRoom',
    actualPrice: 2800, minPrice: 900, maxPrice: 5500,
    avgPricePerSqft: 4, yoyChange: 8.0, rentalYield: 0, comparablesChecked: 5,
  },
  {
    id: 3, emoji: '🌴', cityFlag: '🇦🇪', city: 'Dubai', type: '1-Bed Apartment',
    location: 'Downtown Dubai', currency: 'AED', sqft: 750, beds: 1, baths: 1, built: 2017,
    features: ['Burj view', 'Pool', 'Gym', 'Furnished'],
    hint: 'Downtown rents have nearly doubled since 2021',
    source: 'Bayut, PropertyFinder, DLD data',
    actualPrice: 12000, minPrice: 4000, maxPrice: 25000,
    avgPricePerSqft: 15, yoyChange: 18.0, rentalYield: 0, comparablesChecked: 6,
  },
  {
    id: 4, emoji: '⛩️', cityFlag: '🇯🇵', city: 'Tokyo', type: '1-Bed Apartment',
    location: 'Shibuya', currency: 'JPY', sqft: 400, beds: 1, baths: 1, built: 2020,
    features: ['Near station', 'Auto-lock', 'Air conditioning', 'Flooring'],
    hint: 'Tokyo rents are rising for the first time in decades',
    source: 'Real Estate Japan, Suumo, Homes.co.jp',
    actualPrice: 180000, minPrice: 60000, maxPrice: 380000,
    avgPricePerSqft: 420, yoyChange: 5.0, rentalYield: 0, comparablesChecked: 5,
  },
  {
    id: 5, emoji: '🦘', cityFlag: '🇦🇺', city: 'Sydney', type: '2-Bed Apartment',
    location: 'Surry Hills', currency: 'AUD', sqft: 750, beds: 2, baths: 1, built: 2010,
    features: ['Rooftop access', 'Near CBD', 'Renovated', 'Parking'],
    hint: 'Sydney rental vacancy rate is at historic lows',
    source: 'CoreLogic, Domain, SQM Research',
    actualPrice: 3200, minPrice: 1000, maxPrice: 6500,
    avgPricePerSqft: 4, yoyChange: 10.0, rentalYield: 0, comparablesChecked: 5,
  },
];

const FALLBACK_COMMERCIAL: Property[] = [
  {
    id: 1, emoji: '🏢', cityFlag: '🇺🇸', city: 'New York', type: 'Office Space',
    location: 'Midtown Manhattan', currency: 'USD', sqft: 3500, beds: 0, baths: 0, built: 1985,
    features: ['Class A', '24/7 access', 'Renovated lobby', 'Near Grand Central'],
    hint: 'Midtown office vacancy remains elevated post-pandemic',
    source: 'LoopNet, CoStar, Cushman & Wakefield',
    actualPrice: 2800000, minPrice: 800000, maxPrice: 6000000,
    avgPricePerSqft: 800, yoyChange: -2.0, rentalYield: 5.5, comparablesChecked: 4,
  },
  {
    id: 2, emoji: '🏪', cityFlag: '🇬🇧', city: 'London', type: 'Retail Unit',
    location: 'Covent Garden', currency: 'GBP', sqft: 1200, beds: 0, baths: 0, built: 1910,
    features: ['Street frontage', 'High footfall', 'Basement storage', 'Listed building'],
    hint: 'Covent Garden retail rents are among the highest in London',
    source: 'Savills, Knight Frank, EGi',
    actualPrice: 1800000, minPrice: 600000, maxPrice: 3600000,
    avgPricePerSqft: 1500, yoyChange: 3.0, rentalYield: 4.8, comparablesChecked: 3,
  },
  {
    id: 3, emoji: '🏭', cityFlag: '🇦🇪', city: 'Dubai', type: 'Warehouse',
    location: 'Al Quoz Industrial', currency: 'AED', sqft: 8000, beds: 0, baths: 0, built: 2015,
    features: ['Loading dock', 'High ceiling', '3-phase power', 'Office area'],
    hint: 'Al Quoz is a major logistics hub near downtown',
    source: 'Bayut, PropertyFinder, ValuStrat',
    actualPrice: 6500000, minPrice: 2000000, maxPrice: 13000000,
    avgPricePerSqft: 800, yoyChange: 10.0, rentalYield: 7.5, comparablesChecked: 4,
  },
  {
    id: 4, emoji: '🏢', cityFlag: '🇸🇬', city: 'Singapore', type: 'Office Space',
    location: 'CBD Raffles Place', currency: 'SGD', sqft: 2500, beds: 0, baths: 0, built: 2018,
    features: ['Grade A', 'Harbor view', 'Near MRT', 'Raised flooring'],
    hint: 'Singapore CBD rents are among Asia\'s highest',
    source: 'PropertyGuru, EdgeProp, URA data',
    actualPrice: 8500000, minPrice: 3000000, maxPrice: 18000000,
    avgPricePerSqft: 3400, yoyChange: 5.0, rentalYield: 3.2, comparablesChecked: 3,
  },
  {
    id: 5, emoji: '🏪', cityFlag: '🇫🇷', city: 'Paris', type: 'Restaurant Unit',
    location: 'Saint-Germain-des-Pres', currency: 'EUR', sqft: 800, beds: 0, baths: 0, built: 1920,
    features: ['Terrace space', 'Extraction system', 'Street level', 'Cellar'],
    hint: 'Restaurant units in Saint-Germain are extremely rare',
    source: 'Meilleurs Agents, SeLoger Commerce, BNP Paribas RE',
    actualPrice: 950000, minPrice: 300000, maxPrice: 2000000,
    avgPricePerSqft: 1200, yoyChange: 2.0, rentalYield: 5.0, comparablesChecked: 3,
  },
];

const FALLBACK_APPRECIATION: Property[] = [
  {
    id: 1, emoji: '🌴', cityFlag: '🇦🇪', city: 'Dubai', type: '2-Bed Apartment',
    location: 'Dubai Marina', currency: 'AED', sqft: 1200, beds: 2, baths: 2, built: 2010,
    features: ['Marina view', 'Pool', 'Gym', 'Metro nearby'],
    hint: 'Dubai Marina saw massive post-pandemic price recovery',
    source: 'Bayut, PropertyFinder, ValuStrat, RERA DXB',
    actualPrice: 2400000, minPrice: 1000000, maxPrice: 5000000,
    avgPricePerSqft: 1850, yoyChange: 12.5, rentalYield: 6.2, comparablesChecked: 6,
    price2020: 1300000, appreciationPct: 84.6,
  },
  {
    id: 2, emoji: '🗽', cityFlag: '🇺🇸', city: 'New York', type: '1-Bed Condo',
    location: 'Williamsburg, Brooklyn', currency: 'USD', sqft: 700, beds: 1, baths: 1, built: 2018,
    features: ['Roof deck', 'Doorman', 'Washer/dryer', 'Near L train'],
    hint: 'Brooklyn prices have outpaced Manhattan since 2020',
    source: 'StreetEasy, Zillow, UrbanDigs',
    actualPrice: 850000, minPrice: 300000, maxPrice: 1800000,
    avgPricePerSqft: 1200, yoyChange: 4.5, rentalYield: 3.5, comparablesChecked: 5,
    price2020: 650000, appreciationPct: 30.8,
  },
  {
    id: 3, emoji: '🕌', cityFlag: '🇹🇷', city: 'Istanbul', type: '3-Bed Apartment',
    location: 'Kadikoy', currency: 'TRY', sqft: 1300, beds: 3, baths: 2, built: 2015,
    features: ['Sea view', 'Parking', 'Security', 'Near ferry'],
    hint: 'Turkish lira depreciation drove massive nominal gains',
    source: 'Sahibinden, Endeksa, TUIK index',
    actualPrice: 14000000, minPrice: 4000000, maxPrice: 30000000,
    avgPricePerSqft: 10500, yoyChange: 35.0, rentalYield: 4.0, comparablesChecked: 4,
    price2020: 1800000, appreciationPct: 677.8,
  },
  {
    id: 4, emoji: '🦘', cityFlag: '🇦🇺', city: 'Sydney', type: '3-Bed House',
    location: 'Marrickville', currency: 'AUD', sqft: 1100, beds: 3, baths: 1, built: 1920,
    features: ['Renovated', 'Garden', 'Near station', 'Period charm'],
    hint: 'Sydney inner west saw 40%+ gains through 2021-22',
    source: 'CoreLogic, Domain, SQM Research',
    actualPrice: 1800000, minPrice: 600000, maxPrice: 3600000,
    avgPricePerSqft: 1600, yoyChange: 5.8, rentalYield: 2.8, comparablesChecked: 5,
    price2020: 1200000, appreciationPct: 50.0,
  },
  {
    id: 5, emoji: '⛩️', cityFlag: '🇯🇵', city: 'Tokyo', type: '2-Bed Apartment',
    location: 'Shibuya', currency: 'JPY', sqft: 700, beds: 2, baths: 1, built: 2019,
    features: ['Near station', 'Auto-bath', 'Floor heating', 'Storage'],
    hint: 'Tokyo condo prices hit record highs as yen weakened',
    source: 'Real Estate Japan, REINS, Suumo',
    actualPrice: 120000000, minPrice: 40000000, maxPrice: 250000000,
    avgPricePerSqft: 160000, yoyChange: 10.0, rentalYield: 3.2, comparablesChecked: 5,
    price2020: 78000000, appreciationPct: 53.8,
  },
];

const FALLBACKS: Record<string, Property[]> = {
  classic: FALLBACK_CLASSIC,
  luxury: FALLBACK_LUXURY,
  budget: FALLBACK_BUDGET,
  'new-builds': FALLBACK_NEW_BUILDS,
  historic: FALLBACK_HISTORIC,
  rent: FALLBACK_RENT,
  commercial: FALLBACK_COMMERCIAL,
  appreciation: FALLBACK_APPRECIATION,
};

// ── Helpers ────────────────────────────────────────────────────────

const CITY_FLAGS: Record<string, string> = {
  'New York': '🇺🇸',
  London: '🇬🇧',
  Dubai: '🇦🇪',
  Singapore: '🇸🇬',
  'Hong Kong': '🇭🇰',
  Tokyo: '🇯🇵',
  Paris: '🇫🇷',
  Berlin: '🇩🇪',
  Istanbul: '🇹🇷',
  Sydney: '🇦🇺',
};

function getEmoji(city: string, type: string): string {
  const t = type.toLowerCase();
  if (t.includes('villa')) return '🏖️';
  if (t.includes('house') || t.includes('brownstone') || t.includes('townhouse')) return '🏠';
  if (t.includes('penthouse')) return '🏙️';
  if (t.includes('studio')) return '🏢';
  if (t.includes('loft')) return '🏗️';
  if (t.includes('office')) return '🏢';
  if (t.includes('retail') || t.includes('shop')) return '🏪';
  if (t.includes('warehouse')) return '🏭';
  if (city === 'New York') return '🗽';
  if (city === 'London') return '🏛️';
  if (city === 'Dubai') return '🌴';
  if (city === 'Singapore') return '🦁';
  if (city === 'Hong Kong') return '🏮';
  if (city === 'Tokyo') return '⛩️';
  if (city === 'Paris') return '🗼';
  if (city === 'Berlin') return '🐻';
  if (city === 'Istanbul') return '🕌';
  if (city === 'Sydney') return '🦘';
  return '🏢';
}

function getPriceRange(price: number, mode: string): { min: number; max: number } {
  if (mode === 'rent') {
    return { min: Math.round(price * 0.3), max: Math.round(price * 3) };
  }
  return { min: Math.round(price * 0.15), max: Math.round(price * 4) };
}

function calculateScore(guess: number, actual: number): { percentOff: number; points: number; tier: string; color: string } {
  const percentOff = Math.abs((guess - actual) / actual) * 100;

  if (percentOff <= 5) return { percentOff, points: 100, tier: 'Spot On!', color: '#22c55e' };
  if (percentOff <= 10) return { percentOff, points: 80, tier: 'Very Close', color: '#84cc16' };
  if (percentOff <= 20) return { percentOff, points: 60, tier: 'Close', color: '#eab308' };
  if (percentOff <= 35) return { percentOff, points: 40, tier: 'Not Bad', color: '#f97316' };
  if (percentOff <= 50) return { percentOff, points: 20, tier: 'Way Off', color: '#ef4444' };
  return { percentOff, points: 5, tier: 'Wildly Off', color: '#dc2626' };
}

function calculateAppreciationScore(guessedPct: number, actualPct: number): { percentOff: number; points: number; tier: string; color: string } {
  const diff = Math.abs(guessedPct - actualPct);
  if (diff <= 3) return { percentOff: diff, points: 100, tier: 'Spot On!', color: '#22c55e' };
  if (diff <= 8) return { percentOff: diff, points: 80, tier: 'Very Close', color: '#84cc16' };
  if (diff <= 15) return { percentOff: diff, points: 60, tier: 'Close', color: '#eab308' };
  if (diff <= 30) return { percentOff: diff, points: 40, tier: 'Not Bad', color: '#f97316' };
  if (diff <= 50) return { percentOff: diff, points: 20, tier: 'Way Off', color: '#ef4444' };
  return { percentOff: diff, points: 5, tier: 'Wildly Off', color: '#dc2626' };
}

function getRating(totalScore: number, totalRounds: number): { emoji: string; name: string; description: string } {
  const maxScore = totalRounds * 100;
  const percentage = (totalScore / maxScore) * 100;

  if (percentage >= 90) return { emoji: '🏆', name: 'Market Guru', description: 'You have an exceptional eye for property values' };
  if (percentage >= 70) return { emoji: '🎯', name: 'Sharp Investor', description: 'Impressive property market knowledge' };
  if (percentage >= 50) return { emoji: '📈', name: 'Decent Eye', description: 'You understand the market reasonably well' };
  if (percentage >= 30) return { emoji: '📊', name: 'Learning Buyer', description: 'Keep studying the market trends' };
  return { emoji: '🔑', name: 'Fresh Agent', description: 'Everyone starts somewhere!' };
}

// ── Main App ───────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro');
  const [gameMode, setGameMode] = useState<string>('classic');
  const [properties, setProperties] = useState<Property[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [currentGuess, setCurrentGuess] = useState<number>(0);
  const [streak, setStreak] = useState(0);
  const [dataSource, setDataSource] = useState<'live' | 'fallback'>('live');

  const currentProperty = properties[currentRound];
  const totalScore = results.reduce((sum, r) => sum + r.points, 0);
  const totalRounds = properties.length;

  const fetchProperties = async (mode: string): Promise<Property[]> => {
    try {
      const response = await fetch('/.netlify/functions/get-properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 5, city: 'random', mode }),
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const data = await response.json();

      if (data.properties && data.properties.length >= 5) {
        setDataSource('live');
        return data.properties.slice(0, 5).map((p: any, index: number) => {
          const range = getPriceRange(p.price, mode);
          return {
            id: index + 1,
            emoji: p.emoji || getEmoji(p.city, p.type),
            cityFlag: CITY_FLAGS[p.city] || '🏠',
            city: p.city,
            type: p.type,
            location: p.area,
            currency: p.currency,
            sqft: p.sqft || 0,
            beds: p.bedrooms || 0,
            baths: p.bathrooms || 0,
            built: p.yearBuilt || 0,
            features: p.features || [],
            hint: p.hint || '',
            source: p.source || 'Live',
            actualPrice: p.price,
            minPrice: range.min,
            maxPrice: range.max,
            avgPricePerSqft: p.avg_price_per_sqft || 0,
            yoyChange: p.yoy_change || 0,
            rentalYield: p.rental_yield || 0,
            comparablesChecked: p.comparables_checked || 0,
            price2020: p.price_2020 || undefined,
            appreciationPct: p.appreciation_pct || undefined,
          };
        });
      }
      throw new Error('Not enough properties returned');
    } catch (err) {
      console.warn('Live data failed, using fallback:', err);
      setDataSource('fallback');
      const fallbackSet = FALLBACKS[mode] || FALLBACK_CLASSIC;
      return [...fallbackSet].sort(() => Math.random() - 0.5).slice(0, 5);
    }
  };

  const handleIntroStart = () => {
    setScreen('mode-select');
  };

  const handleModeSelect = async (mode: string) => {
    setGameMode(mode);
    setScreen('loading');
    setCurrentRound(0);
    setResults([]);
    setStreak(0);

    const fetchedProperties = await fetchProperties(mode);
    setProperties(fetchedProperties);

    if (fetchedProperties.length > 0) {
      const firstProperty = fetchedProperties[0];
      setCurrentGuess((firstProperty.minPrice + firstProperty.maxPrice) / 2);
    }

    setScreen('playing');
  };

  const submitGuess = () => {
    if (!currentProperty) return;

    const score = calculateScore(currentGuess, currentProperty.actualPrice);
    const result: RoundResult = {
      property: currentProperty,
      guess: currentGuess,
      actual: currentProperty.actualPrice,
      percentOff: score.percentOff,
      points: score.points,
      tier: score.tier,
      color: score.color,
    };

    setResults([...results, result]);

    if (score.points >= 60) {
      setStreak(streak + 1);
    } else {
      setStreak(0);
    }

    setScreen('revealed');
  };

  const submitAppreciationGuess = (appreciationGuess: number) => {
    if (!currentProperty) return;

    const actualPct = currentProperty.appreciationPct || 0;
    const score = calculateAppreciationScore(appreciationGuess, actualPct);
    const result: RoundResult = {
      property: currentProperty,
      guess: appreciationGuess,
      actual: currentProperty.actualPrice,
      percentOff: score.percentOff,
      points: score.points,
      tier: score.tier,
      color: score.color,
      appreciationGuess,
      appreciationActual: actualPct,
    };

    setResults([...results, result]);

    if (score.points >= 60) {
      setStreak(streak + 1);
    } else {
      setStreak(0);
    }

    setScreen('revealed');
  };

  const nextRound = () => {
    if (currentRound < properties.length - 1) {
      setCurrentRound(currentRound + 1);
      setScreen('playing');
      const nextProperty = properties[currentRound + 1];
      setCurrentGuess((nextProperty.minPrice + nextProperty.maxPrice) / 2);
    } else {
      setScreen('summary');
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 relative overflow-hidden">
      {/* Background texture */}
      <div className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}
      />

      <div className="relative z-10">
        {screen === 'intro' && <IntroScreen onStart={handleIntroStart} />}
        {screen === 'mode-select' && <ModeSelectScreen onSelectMode={handleModeSelect} />}
        {screen === 'loading' && <LoadingScreen gameMode={gameMode} />}
        {screen === 'playing' && currentProperty && gameMode === 'appreciation' && (
          <AppreciationPlayingScreen
            property={currentProperty}
            round={currentRound + 1}
            totalRounds={totalRounds}
            totalScore={totalScore}
            onSubmit={submitAppreciationGuess}
            results={results}
            streak={streak}
            isLive={dataSource === 'live'}
          />
        )}
        {screen === 'playing' && currentProperty && gameMode !== 'appreciation' && (
          <PlayingScreen
            property={currentProperty}
            round={currentRound + 1}
            totalRounds={totalRounds}
            totalScore={totalScore}
            guess={currentGuess}
            onGuessChange={setCurrentGuess}
            onSubmit={submitGuess}
            results={results}
            streak={streak}
            isLive={dataSource === 'live'}
            gameMode={gameMode}
          />
        )}
        {screen === 'revealed' && results.length > 0 && (
          <RevealedScreen
            result={results[results.length - 1]}
            round={currentRound + 1}
            totalRounds={totalRounds}
            onNext={nextRound}
            gameMode={gameMode}
          />
        )}
        {screen === 'summary' && (
          <SummaryScreen
            results={results}
            totalScore={totalScore}
            rating={getRating(totalScore, totalRounds)}
            onPlayAgain={handleIntroStart}
            isLive={dataSource === 'live'}
            gameMode={gameMode}
          />
        )}
      </div>
    </div>
  );
}
