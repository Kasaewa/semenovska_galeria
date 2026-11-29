# Semenovska – galeria. Instrukcja

## Jak dodać / zmienić produkt
1. Otwórz `produkty.xlsx` (Excel, LibreOffice albo Google Sheets i potem pobierz jako .xlsx).
2. Jeden wiersz = jedna sztuka. Kolumny:
   - **nazwa** – wyświetla się pod zdjęciem
   - **kategoria** – naszyjnik / wisior / bransoletka / kolczyki / pierścionek (z niej robią się filtry u góry)
   - **opis** – tekst w okienku (Alt+Enter w komórce = nowa linia, też działa na stronie)
   - **cena** – sama liczba, np. `149`. Puste = „Cena w wiadomości”
   - **status** – `dostępne` / `sprzedane` (szare, na końcu listy) / `ukryte` (nie pokazuje się)
   - **zdjecie1–4** – nazwa pliku z folderu `img`, np. `labradoryt-1.webp`. Pierwsze = okładka.
3. Nie zmieniaj nazw kolumn w pierwszym wierszu.

## Zdjęcia
- Wrzucaj do folderu `img` prosto z telefonu: .jpg, .jpeg, .png albo .webp.
- W Excelu wpisuj nazwę pliku tak, jak jest (np. `zorza-2.jpg`). Przy publikacji GitHub sam zmniejsza zdjęcie do 1400 px i zamienia na WebP, a strona sama szuka wersji .webp.
- Nazwy plików: małe litery, bez polskich znaków i spacji (`zorza-2.jpg`, nie `Zorza 2.JPG`).

## Wrzucenie na GitHub (raz)
1. Załóż konto na github.com.
2. „New repository” → nazwa `semenovska` → Public → Create.
3. „uploading an existing file” → przeciągnij WSZYSTKO z tego folderu (z folderem `img`) → Commit.
4. Settings → Pages → **Source: GitHub Actions** (NIE „Deploy from a branch” – inaczej zdjęcia nie będą zamieniane na WebP).
5. Zakładka Actions → po 1–2 min zielony ptaszek → strona działa pod `twojlogin.github.io/semenovska`.
   Czerwony krzyżyk = coś poszło nie tak, kliknij w niego i wklej mi treść błędu.

## Podpięcie domeny semenovska.pl
U rejestratora domeny, w strefie DNS:
- usuń stare rekordy A dla `@`
- dodaj 4 rekordy **A** dla `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- dodaj rekord **CNAME** dla `www` → `twojlogin.github.io`
Potem w GitHub: Settings → Pages → Custom domain: `semenovska.pl` → Save. Gdy się zazieleni (do 24 h), zaznacz **Enforce HTTPS**.
Plik `CNAME` jest już w paczce.

## Aktualizacja (VS Code)
1. Zamknij Excela.
2. VS Code → ikona Source Control (rozgałęzienie po lewej) → wpisz opis, np. „nowy wisior” → Commit → Sync / Push.
3. Po 1–2 min zmiana jest na stronie (postęp widać w zakładce Actions na GitHubie).

## O mnie i Zasady zakupu
Pliki `o-mnie.html` i `zasady-zakupu.html`. Wszystko w `<span class="todo">[...]</span>` to miejsca do uzupełnienia – zamieniasz cały span na swój tekst. Zasady zakupu daj do przejrzenia komuś od prawa.

## Podgląd na komputerze
Otwarcie `index.html` dwuklikiem NIE zadziała (przeglądarka blokuje czytanie pliku). Sprawdzaj już na GitHubie.

## Płatność Stripe (przycisk „Kup teraz”)
1. Stripe → Payment Links → New → dodaj produkt (nazwa, cena, zdjęcie).
2. Zaznacz:
   - **Limit the number of payments = 1** (sztuka jest jedna – po zakupie link sam się wyłącza)
   - zmień komunikat wyłączonego linku, np. „Ta sztuka już znalazła właścicielkę”
   - **zbieranie adresu wysyłki** + **numer telefonu** + stawka wysyłki (Shipping rates)
   - metody płatności: karta, BLIK, Przelewy24
3. Skopiuj link (`https://buy.stripe.com/...`) do kolumny **link_platnosci** w Excelu.
4. Jest link → na stronie „Kup teraz” + „Mam pytanie”. Pusto → tylko Instagram.
5. Po sprzedaży zmień w Excelu status na `sprzedane` i zrób push – strona sama się nie dowie, że Stripe sprzedał.
