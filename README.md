# Fragment Numbers Timeline — Datasette su Render

Interfaccia esplorativa per il dataset on-chain di tutti i **136.566 numeri collezionabili Fragment** sulla blockchain TON.

- **1.800.000 eventi**: mint, aste, offerte, vendite, trasferimenti
- **Cutoff dati**: 2026-08-14
- **Sorgente**: Fragment.com via TonCenter API v3
- **Costo**: $0 (Render free tier permanente)

---

## Struttura del repository

```
.
├── Dockerfile
├── render.yaml
├── data/
│   └── fragment_numbers_timeline.db   ← 632 MB, baked nell'immagine
└── datasette/
    ├── metadata.json
    └── static/
        ├── custom.css
        └── custom.js
```

---

## Deploy — passo per passo

### 1. Crea un account Render

Vai su [render.com](https://render.com) e registrati (niente carta di credito richiesta).

### 2. Crea un repository Git con il database

Render costruisce l'immagine dal tuo repo. Il DB da 632 MB va gestito con **Git LFS**.

```bash
# Crea un nuovo repo locale
mkdir fragment-timeline-render
cd fragment-timeline-render
git init
git lfs install
git lfs track "*.db"
git add .gitattributes
```

### 3. Copia i file di configurazione

Copia tutto il contenuto di questa cartella (`hf_space/`) nella root del repo:

```powershell
# Da PowerShell, nella root del workspace
Copy-Item -Recurse hf_space\* fragment-timeline-render\
```

### 4. Copia il database

```powershell
New-Item -ItemType Directory -Force fragment-timeline-render\data
Copy-Item tesi_fragment_dataset\data\fragment_numbers_timeline.db fragment-timeline-render\data\
```

### 5. Committa e pusha su GitHub/GitLab

```bash
git add .
git commit -m "initial: datasette + fragment_numbers_timeline.db"
git remote add origin https://github.com/TUO_USERNAME/fragment-timeline-render.git
git push -u origin main
```

> **Nota**: GitHub supporta Git LFS fino a 1 GB gratis. Per un file da 632 MB rientra nel limite.

### 6. Collega il repo a Render

1. Dashboard Render → **New** → **Web Service**
2. Connetti il tuo repository GitHub/GitLab
3. Render rileva automaticamente il `Dockerfile`
4. Piano: seleziona **Free**
5. Clicca **Create Web Service**

Il primo build richiede ~5–8 minuti (scarica il DB + costruisce l'immagine).

### 7. Verifica

Il tuo URL sarà tipo:
```
https://fragment-numbers-timeline.onrender.com
```

Query di test — incolla nell'editor SQL di Datasette:
```sql
SELECT timestamp_utc, event_type, amount_ton, from_address, to_address
FROM events
WHERE number = 88800001312
ORDER BY timestamp_utc;
```

---

## Comportamento del free tier

| Aspetto | Dettaglio |
|---|---|
| Costo | $0 permanente |
| RAM | 512 MB (sufficiente per Datasette read-only) |
| Sleep | Si spegne dopo 15 min di inattività |
| Cold start | ~30 secondi alla prima richiesta dopo sleep |
| Banda | Illimitata |
| Storage immagine | Nessun limite esplicito |
| Uptime | Nessun limite mensile |

---

## Struttura dei dati

| Colonna | Tipo | Descrizione |
|---|---|---|
| `number` | INTEGER | Numero TON (es. 88800001312) |
| `fragment_url` | TEXT | URL Fragment marketplace |
| `nft_address` | TEXT | Indirizzo NFT (base64url) |
| `timestamp_utc` | TEXT | Timestamp ISO-8601 UTC |
| `event_type` | TEXT | Tipo evento |
| `amount_ton` | REAL | Importo in TON (null se N/A) |
| `from_address` | TEXT | Indirizzo mittente |
| `to_address` | TEXT | Indirizzo destinatario |
| `tx_hash` | TEXT | Hash transazione (base64url) |

### Legenda colori event_type

| Colore | event_type | Significato |
|---|---|---|
| grigio | `mint/auction_started` | Prima asta di mint |
| giallo | `bid_accepted` | Offerta accettata |
| verde | `sale_completed` | Vendita completata |
| verde chiaro | `auction_completed` | Asta vinta |
| verde pastello | `auction_buy_now_completed` | Compra immediata |
| blu | `standard_nft_transfer` | Trasferimento wallet |
| viola | `auction_started` | Nuova asta secondaria |
| arancione | `listed_fixed_price` | In vendita a prezzo fisso |
| rosso | `listed_auction` | In vendita ad asta |

---

## Troubleshooting

**Build fallisce per timeout**: Render free tier ha un timeout di build di 15 min. Se il download LFS è lento, prova a pushare il DB direttamente nel repo senza LFS (GitHub accetta fino a 2 GB con LFS, ma il clone iniziale di Render potrebbe essere lento).

**Out of memory**: Se Datasette non parte, riduci `max_returned_rows` a 500 nel `CMD` del Dockerfile.

**Il database non si aggiorna**: Il DB è immutato nell'immagine. Per aggiornare, committa la nuova versione e Render ricostruisce automaticamente (autoDeploy: true).

---

## Citazione

```
Fragment Numbers Timeline Dataset, 2026.
Metodologia: tesi_fragment_dataset/docs/PIPELINE.md
Sorgente: fragment.com via TonCenter API v3
```
