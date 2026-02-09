# Moji Recepti – Web Client

Web client za projekt **Moji Recepti**, zgrajen z **React + Vite**.  
Aplikacija deluje kot frontend za ločen **Node.js REST API backend** in uporablja **JWT avtentikacijo**.

Projekt je namenjen preprostemu, preglednemu upravljanju:
- receptov,
- inventarja,
- nakupovalnih list.

Frontend je namenoma preprost (Bootstrap), fokus je na funkcionalnosti in čistem API flowu.

---

## Povezani repozitoriji

Backend API (Node.js + Express + MySQL):  
https://github.com/puhi0210/moji-recepti_backend

---

## Tehnološki stack

- React 18
- Vite
- React Router
- Axios (z interceptorji)
- Bootstrap 5
- Docker
- Nginx (production)

---

## Funkcionalnosti

### Avtentikacija
- prijava uporabnika
- JWT access in refresh token
- zaščitene rute
- avtomatski refresh access tokena

### Recipes
- seznam receptov (paginacija, iskanje)
- podrobnosti recepta
- sestavine recepta
- dodajanje, urejanje in brisanje sestavin

### Inventory
- seznam inventarja
- iskanje po imenu
- filtriranje po lokaciji
- low-stock filter
- filtriranje po datumu poteka
- CRUD operacije

### Shopping Lists
- več nakupovalnih list
- statusi (active, done, archived)
- checklist pogled
- označevanje postavk (check / uncheck)
- brisanje označenih postavk

---


## Okoljske spremenljivke

V development okolju se API URL nastavi prek Vite:

```
VITE_API_URL=http://localhost:3000
```

V production okolju frontend dostopa do backenda prek Nginx proxyja na `/api`.

---

## Zagon v development okolju

1. Namestitev odvisnosti

```
npm install
```

2. Zagon Vite development strežnika

```
npm run dev
```

Aplikacija je dostopna na:

http://localhost:5173

---

## Zagon v production okolju (Docker)

1. Build slik

```
docker compose build
```

2. Zagon containerjev

```
docker compose up
```

Aplikacija je dostopna na:

http://localhost:8081

---

## Avtentikacija – tehnične podrobnosti

- access token se shrani v localStorage pod ključem:
  `mr_accessToken`
- refresh token se shrani pod ključem:
  `mr_refreshToken`

Axios interceptor:
- doda Authorization header v vsak request
- ob 401 kliče /auth/refresh
- ponovi prvotni request

---

## Backend pričakovanja

Frontend predpostavlja, da backend:
- vrača podatke v camelCase
- vrača ingredientName za sestavine recepta
- vrača recipe title v recipe detail endpointu
- uporablja response obliko:

data: { ... }
