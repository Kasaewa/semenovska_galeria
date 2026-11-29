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

## O mnie
Plik `o-mnie.html`. Wszystko w `<span class="todo">[...]</span>` to miejsca do uzupełnienia – zamieniasz cały span na swój tekst.

## Podgląd na komputerze
Otwarcie `index.html` dwuklikiem NIE zadziała (przeglądarka blokuje czytanie pliku). Sprawdzaj już na GitHubie.


## Koszyk i zamówienia
- Do koszyka da się dodać tylko sztukę z **ceną** i statusem `dostępne`. Bez ceny → tylko przycisk „Zapytaj o cenę na Instagramie”.
- Ceny dostawy, dane do przelewu, numer BLIK, termin płatności: plik **config.js**.
- Kolumnę `link_platnosci` w Excelu możesz usunąć – nie jest już używana.

### Żeby zamówienia przychodziły na maila (raz, 2 minuty)
1. Wejdź na **web3forms.com** → „Create Access Key” → wpisz `semenovska.handmade@gmail.com`.
2. Klucz przyjdzie mailem (ciąg typu `a1b2c3d4-....`).
3. Wklej go w `config.js` w linijce `web3formsKey: ""` (między cudzysłowy) → commit → push.
4. Złóż testowe zamówienie i sprawdź, czy przyszedł mail (zajrzyj też do spamu).
Bez klucza formularz otwiera klientce program pocztowy z gotowym mailem – działa, ale gorzej.

### Po każdym zamówieniu
1. Przychodzi mail „Zamówienie S…”. Odpowiedz klientce (Odpowiedz = jej adres) potwierdzeniem przyjęcia – **od tej chwili umowa jest zawarta** (regulamin pkt 5.3).
2. Zmień w Excelu status zamówionych sztuk na `sprzedane` → push. Strona sama tego nie wie.
3. Gdy wpłata dojdzie – wysyłka do 5 dni roboczych.
