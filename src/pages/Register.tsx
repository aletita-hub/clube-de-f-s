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
import { callOutline, lockClosedOutline, mailOutline, personOutline } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { DuplicateEmailError, saveRegistration, WeakPasswordError } from '../data/registrationStorage';
import './Register.css';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [phone, setPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (password !== passwordConfirmation) {
      setFormError('As senhas não coincidem.');
      return;
    }

    setIsSaving(true);
    try {
      await saveRegistration({ name, email, phone }, password);
      navigate('/Login', { state: { registrationComplete: true } });
    } catch (error) {
      if (error instanceof DuplicateEmailError) {
        setFormError('Este e-mail já possui cadastro. Entre ou use outro e-mail.');
      } else if (error instanceof WeakPasswordError) {
        setFormError(error.message);
      } else {
        setFormError('Não foi possível salvar o cadastro neste dispositivo. Tente novamente.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Cadastro</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="register-content">
        <form className="register-form" onSubmit={handleSubmit}>
          <IonCard>
            <IonCardHeader>
              <IonCardTitle color="primary">Clube de fãs da Aletita</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <IonItem>
                <IonIcon slot="start" icon={personOutline} aria-hidden="true" />
                <IonInput
                  required
                  type="text"
                  label="Nome"
                  labelPlacement="floating"
                  autocomplete="name"
                  value={name}
                  onIonInput={(event) => setName(event.detail.value ?? '')}
                />
              </IonItem>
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
                  label="Senha (mínimo 8 caracteres)"
                  labelPlacement="floating"
                  autocomplete="new-password"
                  minlength={8}
                  value={password}
                  onIonInput={(event) => setPassword(event.detail.value ?? '')}
                />
              </IonItem>
              <IonItem>
                <IonIcon slot="start" icon={lockClosedOutline} aria-hidden="true" />
                <IonInput
                  required
                  type="password"
                  label="Confirme sua senha"
                  labelPlacement="floating"
                  autocomplete="new-password"
                  value={passwordConfirmation}
                  onIonInput={(event) => setPasswordConfirmation(event.detail.value ?? '')}
                />
              </IonItem>
              <IonItem>
                <IonIcon slot="start" icon={callOutline} aria-hidden="true" />
                <IonInput
                  required
                  type="tel"
                  label="Telefone"
                  labelPlacement="floating"
                  autocomplete="tel"
                  pattern="[0-9+(). -]{7,20}"
                  value={phone}
                  onIonInput={(event) => setPhone(event.detail.value ?? '')}
                />
              </IonItem>
              {formError && (
                <IonText color="danger">
                  <p role="alert">{formError}</p>
                </IonText>
              )}
              <IonButton type="submit" expand="block" color="primary" disabled={isSaving}>
                <IonIcon slot="start" icon={personOutline} />
                {isSaving ? 'Salvando...' : 'Criar cadastro'}
              </IonButton>
            </IonCardContent>
          </IonCard>
        </form>
      </IonContent>
    </IonPage>
  );
};

export default Register;
