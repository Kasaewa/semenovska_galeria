// ============================================================
//  USTAWIENIA SKLEPU – tu zmieniasz dane, ceny dostawy, płatności
// ============================================================
window.SEMENOVSKA = {
  instagram: "semenovska_pl",
  email: "kontakt@semenovska.pl",
  telefon: "537 786 400",

  // Adres skryptu Google (Wdróż → Aplikacja internetowa → URL kończący się na /exec).
  // Ustawiony = produkty z Arkusza Google + automatyczne rezerwacje i maile.
  // Pusty = stary tryb: produkty z produkty.xlsx, zamówienia przez Web3Forms/mail.
  sklepApi: "https://script.google.com/macros/s/AKfycbxA_NyS-A19QRjpuYfu2FWNzB-ph46GEWOsrmfaHGbNy3I94b_D4Y1wZIUCKihiVUYlrg/exec",

  // (tylko stary tryb) Klucz z web3forms.com – dzięki niemu zamówienia przychodzą Ci na maila.
  // Puste = formularz otworzy klientce program pocztowy z gotowym zamówieniem.
  web3formsKey: "",

  // Dane do przelewu i BLIK-a (stary tryb; w nowym ustawiasz je w skrypcie Google)
  odbiorca: "Yuliia Semenovska",
  konto: "",                 // np. "12 3456 7890 1234 5678 9012 3456"
  blikTelefon: "537 786 400",
  terminPlatnosciDni: 5,

  // Ceny dostawy – przy skrypcie Google ustaw TE SAME w CONFIG skryptu (tam liczy się kwota)
  dostawa: [
    { id: "paczkomat", nazwa: "InPost Paczkomat", cena: 15 },
    { id: "kurier",    nazwa: "InPost Kurier",    cena: 20 }
  ],

  platnosci: [
    { id: "przelew", nazwa: "Przelew tradycyjny" },
    { id: "blik",    nazwa: "BLIK na telefon" }
    // później: { id: "stripe", nazwa: "Karta / BLIK online (Stripe)" }
  ]
};
