# App Quiosque

App de cardápio e pedidos (Expo / React Native) para quiosque de alimentação, com Firebase (Firestore) para armazenar cardápio e pedidos.

## Rodando o projeto

```
npm install
npm run web      # navegador
npm run android  # emulador/dispositivo Android
npm run ios      # simulador iOS (só em macOS)
```

Sem configurar o Firebase, o app já funciona com um cardápio de exemplo local (`src/data/sampleMenu.ts`) e os pedidos ficam apenas no console (não são salvos na nuvem).

## Configurando o Firebase

1. Crie um projeto em https://console.firebase.google.com
2. Ative o **Firestore Database** (modo produção ou teste)
3. Em "Configurações do projeto" > "Seus apps", crie um app Web e copie as credenciais
4. Copie `.env.example` para `.env` e preencha os valores:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

5. Reinicie o `expo start` para carregar as novas variáveis

### Populando o cardápio no Firestore

Com o `.env` configurado, rode:

```
node --env-file=.env scripts/seedFirestore.mjs
```

Isso grava o cardápio de exemplo na coleção `menuItems`. Depois disso, edite os itens diretamente pelo console do Firestore.

### Regras de segurança

Regras publicadas (arquivo `firestore.rules`, aplicado manualmente pelo console — CLI local não está autenticado):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /menuItems/{itemId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /orders/{orderId} {
      allow create: if true;
      allow read, update, delete: if request.auth != null;
    }
  }
}
```

Ou seja: qualquer um lê o cardápio e cria pedidos (fluxo do cliente no quiosque); só usuários autenticados (o painel admin) podem editar o cardápio e ler/atualizar/remover pedidos.

Para reverificar que as regras estão em vigor:

```
node --env-file=.env scripts/verifyRules.mjs <email-admin> <senha-admin>
```

## Painel administrativo

Acessível pelo ícone de engrenagem no canto da tela de Cardápio → login (Firebase Auth, e-mail/senha) → duas abas:

- **Pedidos** — lista em tempo real (`onSnapshot`), com botão para avançar o status (`pendente → preparando → pronto → entregue`)
- **Cardápio** — criar, editar e remover itens, com campo "Disponível"

Criar um novo usuário admin (a conta precisa já existir em Authentication > Sign-in method > E-mail/senha, ativado no console):

```
node --env-file=.env scripts/createAdminUser.mjs <email> <senha>
```

Não há papéis/permissões diferenciadas — qualquer conta autenticada tem acesso total ao painel. Se no futuro for preciso ter vários níveis de acesso, isso exigiria checar um campo de "role" nas regras do Firestore, não apenas `request.auth != null`.

## Estrutura

```
src/
  config/firebase.ts        # inicialização do Firebase (app, Firestore, Auth)
  types/                     # tipos compartilhados
  data/sampleMenu.ts         # cardápio de exemplo (fallback offline)
  services/                  # leitura/escrita no Firestore (cardápio e pedidos)
  context/CartContext.tsx    # estado do carrinho
  context/AuthContext.tsx    # sessão do admin (login/logout)
  navigation/                # navegação (cliente + admin)
  screens/                   # telas do app (cliente e admin)
  components/AdminHeader.tsx # abas + logout do painel admin
  utils/alerts.ts            # showAlert/showConfirm (Alert.alert do RN é no-op no react-native-web — não use Alert diretamente)
```

## Modelo de dados (Firestore)

- `menuItems`: `{ name, description?, price, category, available }`
- `orders`: `{ items: [{menuItemId, name, price, quantity}], total, customerName, status, createdAt }`
  - `status`: `pendente` | `preparando` | `pronto` | `entregue`
