import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { addDoc, collection, getFirestore, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const gate = document.getElementById("auth-gate");
const form = document.getElementById("auth-form");
const message = document.getElementById("auth-message");
const submit = document.getElementById("auth-submit");
const toggle = document.getElementById("auth-mode-toggle");
const resetButton = document.getElementById("auth-reset");
const mainView = document.getElementById("auth-main-view");
const recoveryView = document.getElementById("auth-recovery-view");
const recoveryForm = document.getElementById("auth-recovery-form");
const recoveryEmail = document.getElementById("auth-recovery-email");
const recoveryMessage = document.getElementById("auth-recovery-message");
const recoverySubmit = document.getElementById("auth-recovery-submit");
const recoveryBack = document.getElementById("auth-recovery-back");
const title = document.getElementById("auth-title");
const subtitle = document.getElementById("auth-subtitle");
const passwordInput = document.getElementById("auth-password");
const accountBar = document.getElementById("account-bar");
const accountEmail = document.getElementById("account-email");
let createAccount = false;

const isConfigured = firebaseConfig.apiKey !== "SUA_API_KEY" && firebaseConfig.projectId !== "SEU_PROJECT_ID";
function showSetupMessage() {
  message.textContent = "Configure firebase-config.js com os dados do seu projeto Firebase para ativar o acesso.";
  submit.disabled = true;
  toggle.disabled = true;
  resetButton.disabled = true;
  recoverySubmit.disabled = true;
}
function friendlyError(error) {
  const messages = {
    "auth/invalid-email": "Confira o formato do e-mail.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/user-not-found": "Não encontramos uma conta com este e-mail.",
    "auth/wrong-password": "Senha incorreta. Tente novamente.",
    "auth/email-already-in-use": "Este e-mail já tem uma conta. Entre com sua senha.",
    "auth/weak-password": "Use uma senha com pelo menos 6 caracteres.",
    "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente novamente.",
    "auth/network-request-failed": "Sem conexão com a internet. Verifique sua rede.",
    "auth/operation-not-allowed": "O método E-mail/senha não está habilitado no Firebase.",
    "auth/unauthorized-domain": "Este domínio ainda não está autorizado no Firebase.",
    "auth/configuration-not-found": "A configuração do Firebase Authentication não foi encontrada.",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "A chave da API no firebase-config.js não é válida."
  };
  return messages[error.code] || `Erro do Firebase (${error.code || "sem código"}). Confira a configuração e tente novamente.`;
}
toggle.addEventListener("click", () => {
  createAccount = !createAccount;
  title.textContent = createAccount ? "Crie sua conta" : "Entre para praticar";
  subtitle.textContent = createAccount ? "Cadastre seu e-mail para começar a praticar." : "Acesse sua conta para começar a aventura cursiva.";
  submit.textContent = createAccount ? "Criar conta" : "Entrar";
  toggle.textContent = createAccount ? "Já tenho conta · Voltar para login" : "Ainda não tenho conta · Criar conta";
  resetButton.classList.toggle("hidden", createAccount);
  passwordInput.autocomplete = createAccount ? "new-password" : "current-password";
  message.textContent = "";
});
const app = isConfigured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!isConfigured) return showSetupMessage();
  message.textContent = "";
  submit.disabled = true;
  submit.textContent = createAccount ? "Criando conta…" : "Entrando…";
  try {
    const email = form.elements.email.value.trim();
    const password = passwordInput.value;
    if (createAccount) await createUserWithEmailAndPassword(auth, email, password);
    else await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error("Falha no Firebase Authentication:", error);
    message.textContent = friendlyError(error);
  } finally {
    submit.disabled = false;
    submit.textContent = createAccount ? "Criar conta" : "Entrar";
  }
});

resetButton.addEventListener("click", () => {
  recoveryEmail.value = form.elements.email.value.trim();
  recoveryMessage.textContent = "";
  mainView.hidden = true;
  recoveryView.hidden = false;
  gate.setAttribute("aria-labelledby", "auth-recovery-title");
  recoveryEmail.focus();
});
recoveryBack.addEventListener("click", () => {
  form.elements.email.value = recoveryEmail.value.trim();
  recoveryView.hidden = true;
  mainView.hidden = false;
  gate.setAttribute("aria-labelledby", "auth-title");
  form.elements.email.focus();
});
recoveryForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!auth) {
    recoveryMessage.textContent = "Configure o Firebase para ativar a recuperação de senha.";
    return;
  }
  const email = recoveryEmail.value.trim();
  recoveryMessage.textContent = "Enviando instruções…";
  recoverySubmit.disabled = true;
  try {
    await sendPasswordResetEmail(auth, email);
    recoveryMessage.classList.remove("text-rose-600");
    recoveryMessage.classList.add("text-emerald-700");
    recoveryMessage.textContent = "Se houver uma conta com esse e-mail, enviaremos as instruções para redefinir a senha.";
  } catch (error) {
    console.error("Falha ao solicitar recuperação de senha:", error);
    recoveryMessage.classList.remove("text-emerald-700");
    recoveryMessage.classList.add("text-rose-600");
    recoveryMessage.textContent = friendlyError(error);
  } finally {
    recoverySubmit.disabled = false;
  }
});

document.getElementById("sign-out").addEventListener("click", () => { if (auth) signOut(auth); });
if (!isConfigured) {
  showSetupMessage();
} else {
  const db = getFirestore(app);
  onAuthStateChanged(auth, async user => {
    if (!user) { gate.hidden = false; accountBar.classList.add("hidden"); return; }
    gate.hidden = true;
    accountBar.classList.remove("hidden");
    accountEmail.textContent = user.email || "Conta conectada";
    try {
      await addDoc(collection(db, "access_logs"), {
        uid: user.uid, email: user.email || null,
        accessedAt: serverTimestamp(), userAgent: navigator.userAgent
      });
    } catch (error) {
      console.error("Não foi possível registrar este acesso no Firestore:", error);
      message.textContent = "Você entrou, mas o registro de acesso falhou. Confira as regras do Firestore.";
    }
  });
}
