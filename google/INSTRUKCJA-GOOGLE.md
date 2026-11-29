# Sklep na Arkuszu Google – uruchomienie krok po kroku

## A. Arkusz (5 min)
1. Wejdź na sheets.google.com → **Pusty arkusz**.
2. **Plik → Importuj → Prześlij** → wybierz `sklep-semenovska.xlsx` → **Zastąp arkusz kalkulacyjny** → Importuj dane.
3. Nazwij arkusz np. „Semenovska – sklep”. Muszą być 2 zakładki: `produkty` i `zamowienia` (nie zmieniaj ich nazw ani nagłówków w 1. wierszu).

## B. Skrypt (10 min)
4. W arkuszu: **Rozszerzenia → Apps Script**.
5. W pliku `Kod.gs` usuń wszystko i wklej całą zawartość pliku `google/Kod.gs`.
6. Na górze w `CONFIG` wpisz numer konta (`konto: ''`). Zapisz (Ctrl+S).
7. Na pasku u góry wybierz funkcję **setup** → **Uruchom**.
   - „Wymagana autoryzacja” → Sprawdź uprawnienia → wybierz swoje konto
   - „Google nie zweryfikował tej aplikacji” → **Zaawansowane** → **Przejdź do… (niebezpieczne)** → **Zezwól**. To Twój własny skrypt, nikt inny go nie widzi.
   - Na dole w dzienniku ma się pojawić „Gotowe. Produktów: …”.
8. **Wdróż → Nowe wdrożenie** → kółko zębate → **Aplikacja internetowa**:
   - Wykonaj jako: **Ja**
   - Kto ma dostęp: **Każdy**
   - **Wdróż** → skopiuj **URL aplikacji internetowej** (kończy się na `/exec`).
9. Wklej ten URL w przeglądarkę – ma się pokazać tekst zaczynający się od `{"ok":true,"produkty":[`.

## C. Strona (2 min)
10. W `config.js` wklej URL między cudzysłowy: `sklepApi: "https://script.google.com/macros/s/…/exec",` → commit → push.
11. Zrób testowe zamówienie (na inny swój mail). Sprawdź:
    - klientka (Ty) dostała potwierdzenie z danymi do płatności,
    - Ty dostałaś powiadomienie,
    - w zakładce `zamowienia` jest nowy wiersz, a produkt ma status `zarezerwowane`.
12. Zmień status testowego zamówienia na `anulowane` → produkt wraca na `dostępne`. Usuń testowy wiersz.

## Codzienna obsługa – tylko kolumna „status” w zakładce zamowienia
| ustawiasz | co się dzieje z produktami |
|---|---|
| `nowe` (ustawia się samo) | zarezerwowane |
| `opłacone` lub `wysłane` | sprzedane |
| `anulowane` | wracają na dostępne |

Codziennie ok. 8:00 skrypt anuluje zamówienia `nowe` starsze niż 5 dni i wysyła Ci maila. Wyłączysz to w `CONFIG`: `autoZwalnianie: false`.

Produkty dodajesz/edytujesz w zakładce `produkty` – zmiana jest na stronie po max 1 minucie, bez pusha.
**Zdjęcia nadal wrzucasz do folderu `img` w repo i robisz push.**

## Ważne
- **Ceny dostawy są w 2 miejscach**: `CONFIG.dostawa` w skrypcie (liczy kwotę) i `config.js` na stronie (pokazuje). Zmieniaj w obu.
- Po każdej zmianie w kodzie skryptu: **Wdróż → Zarządzaj wdrożeniami → ołówek → Wersja: Nowa wersja → Wdróż**. URL się nie zmienia.
- Maile wychodzą z `kontakt@semenovska.pl`, jeśli masz go dodanego w Gmailu w „Wyślij pocztę jako” (setup pokazuje to w dzienniku). Jeśli nie – wychodzą z Twojego Gmaila, ale odpowiedzi trafiają na kontakt@.
- Limit Gmaila: ok. 100 maili dziennie (każde zamówienie = 2 maile).
- Plik `produkty.xlsx` w repo przestaje być używany. Usuń go, jak sprawdzisz, że wszystko działa.
