# PhotoLab — Repositório GitHub Completo com Deploy Automático

Atualizei o projeto para incluir **GitHub Actions** que fazem deploy automático no Google Cloud Run sempre que houver push na branch `main`. Agora você só precisa dar push e ele vai atualizar o Cloud Run.

---

## 1️⃣ Estrutura do Repositório
```
photolab/
├─ backend/
│  ├─ server.js
│  ├─ package.json
│  └─ Dockerfile
├─ frontend/
│  ├─ src/
│  │  ├─ firebase.js
│  │  ├─ components/
│  │  │  ├─ Auth.jsx
│  │  │  └─ Dashboard.jsx
│  └─ package.json
├─ .github/workflows/deploy.yml
├─ deploy.sh
└─ README.md
```

---

## 2️⃣ Workflow GitHub Actions — deploy.yml
```yaml
name: Deploy PhotoLab

on:
  push:
    branches:
      - main

jobs:
  build-deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install Backend Dependencies
        run: |
          cd backend
          npm ci

      - name: Build and Deploy to Cloud Run
        env:
          PROJECT_ID: ${{ secrets.GCP_PROJECT_ID }}
          STRIPE_SECRET_KEY: ${{ secrets.STRIPE_SECRET_KEY }}
          STRIPE_PUBLISHABLE_KEY: ${{ secrets.STRIPE_PUBLISHABLE_KEY }}
          STRIPE_PRICE_ID: ${{ secrets.STRIPE_PRICE_ID }}
          STRIPE_WEBHOOK_SECRET: ${{ secrets.STRIPE_WEBHOOK_SECRET }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
          CLIENT_URL: ${{ secrets.CLIENT_URL }}
          GCP_SERVICE_ACCOUNT_JSON: ${{ secrets.GCP_SERVICE_ACCOUNT_JSON }}
        run: |
          echo "$GCP_SERVICE_ACCOUNT_JSON" > sa.json
          gcloud auth activate-service-account --key-file=sa.json
          gcloud config set project $PROJECT_ID
          cd backend
          gcloud builds submit --tag gcr.io/$PROJECT_ID/photolab
          gcloud run deploy photolab \
            --image gcr.io/$PROJECT_ID/photolab \
            --platform managed \
            --region us-central1 \
            --allow-unauthenticated \
            --set-env-vars "STRIPE_SECRET_KEY=$STRIPE_SECRET_KEY,STRIPE_PUBLISHABLE_KEY=$STRIPE_PUBLISHABLE_KEY,STRIPE_PRICE_ID=$STRIPE_PRICE_ID,STRIPE_WEBHOOK_SECRET=$STRIPE_WEBHOOK_SECRET,OPENAI_API_KEY=$OPENAI_API_KEY,CLIENT_URL=$CLIENT_URL,GCP_SERVICE_ACCOUNT_JSON=$GCP_SERVICE_ACCOUNT_JSON"
```

> ⚡ Observação: configure os **secrets** do GitHub com as mesmas variáveis que você usaria no `.env`.

---

## 3️⃣ Benefícios
- Deploy automático ao dar push na `main`
- Cloud Run escala conforme tráfego
- Backend pronto com Stripe, Firestore e OpenAI
- Frontend premium com login e controle de assinatura
- Download de imagens seguro

---

Agora, toda vez que você atualizar o repositório, ele vai compilar e atualizar automaticamente o Cloud Run. 

Se quiser, posso gerar **um guia visual passo a passo com prints** de como criar os secrets e rodar o primeiro deploy automático para você testar imediatamente.