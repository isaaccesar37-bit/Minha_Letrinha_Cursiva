# Configurar login e registro de acessos

1. No Firebase Console, crie um projeto e adicione um aplicativo Web.
2. Copie a configuração do aplicativo para [firebase-config.js](./firebase-config.js).
3. Em **Authentication > Sign-in method**, habilite **E-mail/senha**.
4. Em **Firestore Database**, crie um banco de dados. Os acessos serão gravados na coleção **access_logs**, com e-mail, UID, horário e navegador.
5. Publique o site em HTTPS (por exemplo, Firebase Hosting). O login do Firebase não funciona abrindo o arquivo diretamente como file://.
6. Para ver os acessos, abra **Firestore Database > Data > access_logs** no Console.

## Regras iniciais do Firestore

As regras abaixo permitem que cada usuário autenticado crie somente registros associados ao próprio UID. A leitura dos registros fica disponível pelo Console Firebase para administradores do projeto, sem expor os registros aos usuários do app.

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /access_logs/{logId} {
      allow create: if request.auth != null
                    && request.resource.data.uid == request.auth.uid;
      allow read, update, delete: if false;
    }
  }
}
```

A configuração web do Firebase é usada no navegador; a proteção dos dados depende das regras acima e das permissões dos administradores do projeto.
