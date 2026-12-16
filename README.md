# Clube de fãs da Aletita

Aplicativo demonstrativo desenvolvido com Ionic, React e TypeScript.

## Funcionalidades

- Tela de contatos com link para o Instagram.
- Cadastro e login demonstrativos.
- Validação de campos, confirmação de senha e verificação de e-mail duplicado.
- Senhas derivadas com PBKDF2 antes de serem armazenadas; a senha original não é salva.
- Listagem, edição e exclusão individual ou total dos cadastros.
- Sessão demonstrativa limitada à aba atual do navegador.

## Limitações do protótipo

O projeto não possui servidor nem banco de dados remoto. Os cadastros ficam no `localStorage` do navegador/dispositivo; não sincronizam entre aparelhos e podem ser apagados pelos dados do navegador. O login é apenas uma demonstração: como o código e os dados ficam no cliente, não deve ser usado para proteger informações reais. Use somente dados e senhas fictícios.

## Executar

Instale as dependências e inicie o servidor local:

```sh
npm ci
npm run dev
```

## Verificações

```sh
npm run build
npm run test:unit
npm run lint
```

## Gerar e instalar o APK Android (Windows)

O projeto usa o identificador `com.alexiasouza.clubealetita` e Capacitor 8.6.0. Com Android Studio, Android SDK e JDK 21 instalados, execute na raiz do projeto:

```powershell
npm run build
npx cap sync android

$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"

.\android\gradlew.bat -p android assembleDebug
```

O APK de depuração fica em `android\app\build\outputs\apk\debug\app-debug.apk`. Para instalá-lo em um dispositivo/emulador conectado por ADB:

```powershell
adb install -r .\android\app\build\outputs\apk\debug\app-debug.apk
```

Esse APK é apropriado para demonstração e entrega acadêmica; para publicação na Play Store, gere uma versão de lançamento com assinatura própria.
