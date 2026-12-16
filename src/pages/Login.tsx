import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonMenuButton,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { logInOutline, lockClosedOutline, mailOutline, peopleOutline, personAddOutline } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { authenticateRegistration, startDemoSession } from '../data/registrationStorage';
import './Login.css';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const registrationComplete = Boolean(
    (location.state as { registrationComplete?: boolean } | null)?.registrationComplete,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const registration = await authenticateRegistration(email, password);
      if (!registration) {
        setError('E-mail ou senha incorretos. Confira os dados ou faça seu cadastro.');
        return;
      }

      startDemoSession(registration);
      navigate('/folder/contatos');
    } catch {
      setError('Não foi possível fazer login neste dispositivo. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Entrar</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="login-content">
        <form onSubmit={handleSubmit}>
          <IonCard className="login-card">
            <IonCardHeader>
              <IonCardTitle color="primary">Entre ou cadastre-se</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              {registrationComplete && (
                <IonText color="success">
                  <p>Cadastro concluído. Agora entre com seu e-mail e senha.</p>
                </IonText>
              )}
              <IonItem>
                <IonIcon slot="start" icon={mailOutline} aria-hidden="true" />
                <IonInput
                  required
                  type="email"
                  label="E-mail"
                  labelPlacement="floating"
                  autocomplete="email"
                  value={email}
                  onIonInput={(event) => setEmail(event.detail.value ?? '')}
                />
              </IonItem>
              <IonItem>
                <IonIcon slot="start" icon={lockClosedOutline} aria-hidden="true" />
                <IonInput
                  required
                  type="password"
                  label="Senha"
                  labelPlacement="floating"
                  autocomplete="current-password"
                  value={password}
                  onIonInput={(event) => setPassword(event.detail.value ?? '')}
                />
              </IonItem>
              {error && (
                <IonText color="danger">
                  <p role="alert">{error}</p>
                </IonText>
              )}
              <IonButton type="submit" expand="block" color="dark" disabled={isSubmitting}>
                <IonIcon slot="start" icon={logInOutline} />
                {isSubmitting ? 'Entrando...' : 'Entrar'}
              </IonButton>
              <IonButton type="button" routerLink="/Register" expand="block" fill="clear">
                <IonIcon slot="start" icon={personAddOutline} />
                Criar cadastro
              </IonButton>
              <IonButton type="button" routerLink="/cadastrados" expand="block" fill="clear">
                <IonIcon slot="start" icon={peopleOutline} />
                Ver cadastros
              </IonButton>
            </IonCardContent>
          </IonCard>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Login;
