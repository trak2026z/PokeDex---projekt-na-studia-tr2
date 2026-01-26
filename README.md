# PokeDex

## 1. Wprowadzenie

**Cel aplikacji:**
Aplikacja do przeglądania pokemonów, tworzenia drużyny z listy wszystkich pokemonów, informowanie o ich miejscach w świecie pokemon, oraz możliwość zapisu do bazy danych naszych wybranych i utworzonych drużyn na zalogowane konto. Zalogowany użytkownik będzie mógł korzystać z funkcji “Ulubione” oraz posiadania paru zapisanych drużyn pokemon, natomiast niezalogowany nie będzie miał tych możliwości.

**Kluczowe możliwości:**

* Przeglądanie Pokemonów przy użyciu zewnętrzengo API
* Zapisywanie ulubionych Pokemonów.
* Zapisywanie Pokemonów do 6-częściowej drużyny.
* Przeglądanie informacji o Pokemonach.
* Wyszukiwanie Pokemonów po nazwie, ID, generacji, lub umiejętności, którą posiada.

## 2. Wykorzystane technologie

Projekt został zrealizowany w architekturze klient-serwer przy użyciu następującego stosu technologicznego:

**Frontend:**

* **Framework:** Nuxt 3 (Vue.js 3 + Composition API)
* **Język:** TypeScript
* **Framework CSS:** TailwindCSS 
* **Zarządzanie stanem:** Pinia
* **Komunikacja API:** `fetch`

**Backend:**

* **Środowisko:** Node.js
* **Framework:** Express.js
* **Język:** TypeScript
* **Autoryzacja:** JSON Web Token (JWT) + Cookies (HttpOnly) + Cookies

**Baza Danych i Integracje:**

* **Baza danych:** PostgreSQL
* **ORM:** Prisma (modelowanie danych i migracje)
* **Zewnętrzne API:** PokeApi

## 3. Instalacja i Konfiguracja (Wprowadzenie)

**Wymagania wstępne:**

* Node.js (wersja 18 lub nowsza)
* Baza danych PostgreSQL (lokalnie lub w chmurze)

**Instrukcja instalacji:**

1. **Klonowanie repozytorium:**
```bash
git clone https://github.com/DarkyRiddler/PokeDex---projekt-na-studia
cd PokeDex---projekt-na-studia

```


2. **Instalacja zależności:**
```bash
npm install

```


3. **Konfiguracja Bazy Danych:**
```bash
npx prisma migrate dev --name init

```


## 4. Instrukcje użytkowania

**Uruchamianie lokalne:**

Należy uruchomić proces dla całej aplikacji.

```bash
npm run dev

```

*Aplikacja uruchomi się pod adresem: http://localhost:3000*

* **Index z pokemonami:** Lista wszystkich pokemonów.

![index.jpg](images/index.jpg)

* **Index z pokemonami (filtracja):** Filtracja pokemonów po typie.

![filter.jpg](images/filter.jpg)

* **Logowanie i rejestracja:** Formularz logowania oraz formularz rejestracji.

![login.jpg](images/login.jpg)


![register.jpg](images/register.jpg)

* **Index z pokemonami po zalogowaniu:** Interfejs zalogowanych użytkowników.

![after-logged.jpg](images/after-logged.jpg)

* **Drużyna:** Podgląd drużyny zalogowanego użytkownika.

![team.jpg](images/team.jpg)

* **Lokalizacje:** Pogrupowanie pokemonów po lokalizacji.

![locations.jpg](images/locations.jpg)

* **Umiejętności:** Sprawdzanie umiejętności danych pokemonów.

![abs1.jpg](images/abs1.jpg)

* **Ulubione:** Ulubione wybrane pokemony.

![fav.jpg](images/fav.jpg)

## 5. Kod i konfiguracja

**Repozytorium:**
Link do repozytorium:  `https://github.com/DarkyRiddler/PokeDex---projekt-na-studia`

**Przykłady konfiguracji (`.env`):**

Plik `.env`:

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/musicmate?schema=public"
JWT_SECRET="bardzo_tajny_klucz_jwt"
```

## 6. Funkcje

1. **Wyświetlanie Listy Pokemonów:** Użytkownik może przeglądać listę pokemonów.
2. **Dodawanie do drużyny:** Użytkownik może dodać wybrane pokemony do drużyny.
3. **Przeglądanie szczegółowych danych o Pokemonach:** Użytkownik ma wszystkie informacje potrzebne o pokemonach (statystyki, umiejętności, występowanie).

## 7. Struktura kodu

### 7.1. Model Danych (Baza Danych)

Baza danych oparta jest o relacje. Główne modele zdefiniowane w `schema.prisma`:

* **User:** Przechowuje dane logowania. Relacja 1:N z drużyną oraz 1:N z ulubionymi.
* **Favourite:** Jest to połączenie ID użytkownika i pokemona przekazanego z API.
* **Team:** Jest to połączenie ID użytkownika i pokemona przekazanego z API (maksymalnie 6 takich pokemonów dla jednego użytkownika). 

### 7.2. Struktura Katalogów

* `/server/api` – Funkcje serwerowe do realizacji żądań.
* `/types` – Interfejsy TypeScript 
* `/middleware` – Middleware sprawdzające autoryzację użytkownika.
* `/pages` – Widoki aplikacji (Routing).
* `/components` – Reużywalne komponenty Vue.
* `/composables` - Odwołania do funkcji API w aplikacji

### 7.3. Opis implementacji (Backend: /auth/register.post.ts)

Ten plik realizuje rejestrację do bazy danych.

```typescript
// Fragment tego pliku
export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    
    // Walidacja
    const { login, email, password } = body
    
    if (!login || !email || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields'
      })
    }
    
    if (password.length < 6) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Password must be at least 6 characters'
      })
    }
    
    // Sprawdź czy użytkownik już istnieje
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { login },
          { email }
        ]
      }
    })
    
    if (existingUser) {
      throw createError({
        statusCode: 400,
        statusMessage: 'User with this login or email already exists'
      })
    }
    
    // Hash hasła
    const hashedPassword = await bcrypt.hash(password, 10)
    
    // Utwórz użytkownika
    const user = await prisma.user.create({
      data: {
        login,
        email,
        password: hashedPassword
      },
      select: {
        id: true,
        login: true,
        email: true,
        createdAt: true,
        updatedAt: true
      }
    })

```

### 7.4. Prezentacja funkcjonalności w kodzie (Frontend: Logowanie)

Poniższy kod przedstawia główny widok logowania.

**Plik:** `pages/Login.vue`

```vue
<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800">
    <div class="w-full max-w-md p-8">
      <div class="bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-8">
        <!-- Logo -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-primary-600 dark:text-yellow-400">Pokedex</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-2">Zaloguj się do swojego konta</p>
        </div>
        
        <!-- Formularz -->
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Login lub Email
            </label>
            <input
              v-model="form.login"
              type="text"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-yellow-500 focus:border-transparent dark:bg-dark-bg dark:text-white transition-all"
              placeholder="Wprowadź swój login lub email"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Hasło
            </label>
            <input
              v-model="form.password"
              type="password"
              required
              class="w-full px-4 py-3 border border-gray-300 dark:border-dark-border rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-yellow-500 focus:border-transparent dark:bg-dark-bg dark:text-white transition-all"
              placeholder="Wprowadź hasło"
            >
          </div>
          
          <!-- Błędy -->
          <div v-if="error" class="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
            <p class="text-red-600 dark:text-red-400 text-sm">{{ error }}</p>
          </div>
          
          <!-- Przycisk -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 dark:bg-yellow-500 dark:hover:bg-yellow-600 text-white dark:text-black rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!loading">Zaloguj się</span>
            <span v-else class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Logowanie...
            </span>
          </button>
          
          <!-- Link do rejestracji -->
          <div class="text-center">
            <p class="text-gray-600 dark:text-gray-400">
              Nie masz konta?
              <NuxtLink to="/register" class="text-primary-600 dark:text-yellow-400 hover:underline font-medium">
                Zarejestruj się
              </NuxtLink>
            </p>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const auth = useAuth()
const loading = ref(false)
const error = ref<string | null>(null)

const form = ref({
  login: '',
  password: ''
})

const handleLogin = async () => {
  loading.value = true
  error.value = null
  
  const result = await auth.login(form.value.login, form.value.password)
  
  if (result.success) {
    router.push('/')
  } else {
    error.value = result.message || 'Błąd logowania'
  }
  
  loading.value = false
}
</script>

```

## 8. Wdrożenie


**Kroki konfiguracji środowiska produkcyjnego:**

1. **Frontend:** Uruchomienie komendy `npm run install` generuje pliki na dysku komputera.
3. **Zmienne środowiskowe:** Należy ustawić odpowiedni `DATABASE_URL`, który odwołuje się do bazdy danych na dysku komputera.