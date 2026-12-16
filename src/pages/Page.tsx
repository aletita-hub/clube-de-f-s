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
  IonMenuButton,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
  useIonViewWillEnter,
} from '@ionic/react';
import { logoInstagram, logOutOutline, personCircleOutline } from 'ionicons/icons';
import { useState } from 'react';

import { endDemoSession, getDemoSession, type Registration } from '../data/registrationStorage';
import './Page.css';

const Page: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Registration | null>(null);
  const [sessionError, setSessionError] = useState('');

  useIonViewWillEnter(() => {
    try {
      setCurrentUser(getDemoSession());
      setSessionError('');
    } catch {
      setCurrentUser(null);
      setSessionError('Não foi possível carregar a sessão local.');
    }
  });

  const handleLogout = () => {
    try {
      endDemoSession();
      setCurrentUser(null);
      setSessionError('');
    } catch {
      setSessionError('Não foi possível encerrar a sessão neste dispositivo.');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Contatos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {currentUser && (
          <IonCard className="session-card">
            <IonCardContent>
              <IonIcon icon={personCircleOutline} aria-hidden="true" />
              <span> Bem-vinda, {currentUser.name}.</span>
              <IonButton fill="clear" size="small" onClick={handleLogout}>
                <IonIcon slot="start" icon={logOutOutline} />
                Sair
              </IonButton>
            </IonCardContent>
          </IonCard>
        )}
        {sessionError && (
          <IonText color="danger">
            <p className="session-error" role="alert">
              {sessionError}
            </p>
          </IonText>
        )}
        <IonCard className="contact-card">
          <IonCardHeader>
            <IonCardTitle>Aléxia Souza</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonIcon icon={logoInstagram} aria-hidden="true" />
            <span> Instagram: </span>
            <a href="https://www.instagram.com/aletita.jpg/" target="_blank" rel="noreferrer">
              @aletita.jpg
            </a>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Page;
