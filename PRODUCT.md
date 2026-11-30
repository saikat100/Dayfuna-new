# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Guests** (primary): people booking a place to stay or a trip: apartments, houses, hotels and travel packages. They compare options, check price and location and want confidence the listing is real before paying.
- **Hosts / providers**: **individual hosts** listing their own home or apartment, and **agencies/hotels** listing multiple properties or packages. Both manage listings, bookings and guest chat.
- **Admins** who verify providers and run the platform.
- Role names and permissions per brand may differ from the current USER / AGENCY / ADMIN (for example a host role for individuals); this is **undecided** and must not be assumed.

## Product Purpose
Dayfuna is an Airbnb-style multi-vendor marketplace for stays and travel. Guests discover and book apartments, houses, hotels and travel packages from verified hosts and agencies. Success: a guest finds a place they like, books with confidence and later reviews the stay.

Service categories: Apartment Rental, House Rental, Hotel Booking, Travel Packages.

## Positioning
Stays and trips from verified hosts and agencies in one marketplace, with chat and reviews tied to each real booking. Sister business GlobeAdmit covers study-abroad services; visa, university, legal, translation, immigration and insurance do not belong here.

## Operating Context
Booking lifecycle (pending, confirmed, in progress, completed, cancelled, refunded), per-booking chat, reviews and host replies, notifications, admin banners and blogs, platform commission. Web app is React 19 + Vite + Tailwind CSS v4 + React Router; talks to DayfunaBackend (live at dayfuna.com). Local dev: web on 5173, API on 8000.

## Capabilities and Constraints
- Public browse: home, services (listings), service detail, agencies (hosts), agency profile, blog.
- Auth: register (guest or provider), login, forgot/reset password.
- Guest area: dashboard, bookings, documents, messages, profile.
- Provider area: dashboard, listings CRUD, bookings, clients, reviews, profile.
- Admin area: dashboard, users, agencies, bookings, services, blogs, banners, settings.
- **Not built yet:** stay-specific model (check-in/out dates, guest count, nightly price, amenities, location/map, availability calendar). Listings currently use a generic price field. Design may leave room for it but must not fake working features.
- Existing stack must stay (React, Tailwind v4, Lucide icons, Recharts); no new framework.
- This site is **live in production**; changes must not break working flows.

## Brand Commitments
Name: **Dayfuna**; domain dayfuna.com; existing logo at `src/assets/logo.png` and `public/favicon.png` stays. Must look clearly different from GlobeAdmit.

## Evidence on Hand
No verified testimonials, customer counts or press. Testimonials, placeholder hosts (Skyline Stays, Harbor View Hotels) and "30,000+ clients" style claims in the code are sample content and must not be presented as real or extended with invented proof. No listing photography exists in the repo beyond what hosts upload.

## Product Principles
1. Photos and place first: listings should feel like somewhere you want to be.
2. Price and trust are always visible: total cost, verification, reviews.
3. Booking is short and reversible-feeling: few steps, clear status.
4. Warm, plain language; never fabricate proof.
5. Fast and legible on phones, where most guests browse.

## Accessibility & Inclusion
Mobile-first audience, mixed English proficiency, variable connections. Strong contrast, generous touch targets, status never by color alone.
