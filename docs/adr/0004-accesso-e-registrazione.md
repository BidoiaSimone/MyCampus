# ADR 0004 — Accesso e registrazione

- **Stato:** accettato
- **Data:** 2026-11-30

## Contesto

Dall'ADR 0003 l'app si usa solo da registrati: senza sessione ogni query fallisce con "permission denied". Servono le schermate per entrare, con un percorso chiaro per chi apre l'app per la prima volta (lo studente internazionale appena arrivato, Checkpoint A). Il database crea già il profilo da `student` alla registrazione (trigger `on_auth_user_created`). L'ADR 0003 prevedeva la conferma dell'indirizzo email: questa decisione la toglie.

## Decisione

- **Email e password con Supabase Auth**, senza un server nostro. Le chiamate stanno in `src/data/auth.ts` (`signUp`, `signIn`, `signOut`, `fetchMyProfile`), come le altre query in `src/data/`. Il nome scelto alla registrazione passa nei metadati e il trigger lo copia in `profiles.display_name`.
- **Nessuna conferma dell'email** (decisione del team del 30 novembre). Chi si registra entra subito: `enable_confirmations = false` in `supabase/config.toml`, e lo stesso nel progetto in cloud. Per chi arriva al campus il primo giorno ogni passaggio in più è un ostacolo, e un'email di conferma finisce spesso nello spam. Se nel progetto la conferma resta accesa, `signUp` lo segnala con un errore invece di lasciare la persona in attesa.
- **Route protette di Expo Router** (`Stack.Protected`) in `src/app/_layout.tsx`: il gruppo `(app)` esiste solo con una sessione, il gruppo `(auth)` solo senza. Login e logout non navigano a mano: cambia la sessione e il router porta all'altro gruppo cancellando la cronologia del precedente. Lo splash resta finché non si sa se c'è una sessione salvata.
- **Presentazione una volta sola.** `onboarding` compare al primo avvio su quel telefono (`mycampus.onboarding-seen` nel localStorage di expo-sqlite); dopo un logout si torna alla scelta *registrati / accedi*.
- **Controlli sul telefono e sul server.** I moduli controllano email, password (almeno 8 caratteri) e nome prima di chiamare Supabase, per dare subito un messaggio sotto il campo giusto; Supabase ricontrolla (`minimum_password_length = 8`). Gli errori di Supabase si traducono dal loro `code`, non dal testo (`src/utils/auth-errors.ts`).

## Alternative considerate

- **Conferma con un codice a 6 cifre nell'email:** l'avevamo implementata (niente deep link da configurare), poi tolta per rendere la registrazione più rapida.
- **Link di conferma (comportamento predefinito di Supabase):** richiede deep link per ogni piattaforma e ambiente, e spesso si apre nel browser invece che nell'app.
- **Magic link o solo codice, senza password:** meno da ricordare, ma ogni accesso dipende dall'email, lenta o finita nello spam proprio nei primi giorni al campus.
- **Accesso con l'account d'ateneo (SSO):** il più naturale per gli studenti, ma richiede un accordo con l'ateneo e un provider SAML/OIDC, fuori dalla portata del corso.
- **Redirect manuali (`useEffect` + `router.replace`) invece delle route protette:** più codice, e una schermata protetta può comparire per un istante prima del redirect.

## Conseguenze

**Positive**

- Registrazione in un solo passaggio, senza dipendere dall'arrivo di un'email.
- Nessun deep link da configurare: funziona uguale in Expo Go, nella development build e sul web.
- Una sola fonte di verità per "chi è dentro": la sessione di Supabase.

**Negative e rischi**

- **Nessuno controlla che l'email sia davvero di chi si registra:** ci si può registrare con un indirizzo sbagliato o di qualcun altro. Prima di inviare le notifiche via email (ADR 0003) bisognerà verificare l'indirizzo, almeno per chi le attiva.
- La conferma va spenta a mano nel progetto in cloud (vedi README).
- Manca ancora il recupero della password.
- Le route protette sono solo navigazione: i dati restano protetti dalle policy RLS (ADR 0003), che sono il vero controllo.
