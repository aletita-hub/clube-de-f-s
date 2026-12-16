import {
  IonAlert,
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
  IonLabel,
  IonMenuButton,
  IonModal,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { createOutline, trashOutline } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';

import {
  clearRegistrations,
  deleteRegistration,
  DuplicateEmailError,
  getRegistrations,
  type Registration,
  updateRegistration,
} from '../data/registrationStorage';
import './Cadastrados.css';

const Cadastrados: React.FC = () => {
  const [loadResult] = useState(() => {
    try {
      return { registrations: getRegistrations(), error: '' };
    } catch {
      return {
        registrations: [] as Registration[],
        error: 'Não foi possível carregar os cadastros salvos neste dispositivo.',
      };
    }
  });
  const [registrations, setRegistrations] = useState(loadResult.registrations);
  const [storageError, setStorageError] = useState(loadResult.error);
  const [deleteTarget, setDeleteTarget] = useState<Registration | null | undefined>();
  const [editingRegistration, setEditingRegistration] = useState<Registration | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editError, setEditError] = useState('');

  const openEditor = (registration: Registration) => {
    setEditingRegistration(registration);
    setEditName(registration.name);
    setEditEmail(registration.email);
    setEditPhone(registration.phone);
    setEditError('');
  };

  const handleSaveEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingRegistration) {
      return;
    }

    try {
      const updatedRegistrations = updateRegistration(editingRegistration.id, {
        name: editName,
        email: editEmail,
        phone: editPhone,
      });
      setRegistrations(updatedRegistrations);
      setEditingRegistration(null);
      setStorageError('');
    } catch (error) {
      setEditError(
        error instanceof DuplicateEmailError
          ? error.message
          : 'Não foi possível atualizar o cadastro. Confira os dados e tente novamente.',
      );
    }
  };

  const handleConfirmDelete = () => {
    try {
      let updatedRegistrations: Registration[];
      if (deleteTarget) {
        updatedRegistrations = deleteRegistration(deleteTarget.id);
      } else {
        clearRegistrations();
        updatedRegistrations = [];
      }
      setRegistrations(updatedRegistrations);
      setStorageError('');
    } catch {
      setStorageError('Não foi possível apagar os cadastros salvos neste dispositivo.');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Cadastros</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="cadastrados-content">
        <div className="cadastrados-list">
          {storageError ? (
            <IonText color="danger">
              <p role="alert">{storageError}</p>
            </IonText>
          ) : registrations.length === 0 ? (
            <IonCard>
              <IonCardContent>Nenhum cadastro encontrado.</IonCardContent>
              <IonItem lines="none">
                <IonButton routerLink="/Register" color="primary">
                  Fazer cadastro
                </IonButton>
              </IonItem>
            </IonCard>
          ) : (
            registrations.map((registration) => (
              <IonCard key={registration.id}>
                <IonCardHeader>
                  <IonCardTitle color="primary">{registration.name}</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <IonItem>
                    <IonLabel>
                      <h2>E-mail</h2>
                      <p>{registration.email}</p>
                    </IonLabel>
                  </IonItem>
                  <IonItem>
                    <IonLabel>
                      <h2>Telefone</h2>
                      <p>{registration.phone}</p>
                    </IonLabel>
                  </IonItem>
                  <div className="registration-actions">
                    <IonButton fill="clear" onClick={() => openEditor(registration)}>
                      <IonIcon slot="start" icon={createOutline} />
                      Editar
                    </IonButton>
                    <IonButton fill="clear" color="danger" onClick={() => setDeleteTarget(registration)}>
                      <IonIcon slot="start" icon={trashOutline} />
                      Excluir
                    </IonButton>
                  </div>
                </IonCardContent>
              </IonCard>
            ))
          )}
          {!storageError && registrations.length > 0 && (
            <>
              <IonButton routerLink="/Register" color="primary">
                Novo cadastro
              </IonButton>
              <IonButton color="danger" fill="outline" onClick={() => setDeleteTarget(null)}>
                Apagar todos os cadastros
              </IonButton>
            </>
          )}
        </div>
      </IonContent>
      <IonAlert
        isOpen={deleteTarget !== undefined}
        header={deleteTarget ? `Excluir o cadastro de ${deleteTarget.name}?` : 'Apagar todos os cadastros?'}
        message={
          deleteTarget
            ? 'Este cadastro será removido permanentemente deste dispositivo.'
            : 'Todos os cadastros serão removidos permanentemente deste dispositivo.'
        }
        onDidDismiss={() => setDeleteTarget(undefined)}
        buttons={[
          { text: 'Cancelar', role: 'cancel' },
          {
            text: 'Apagar',
            role: 'destructive',
            handler: handleConfirmDelete,
          },
        ]}
      />
      <IonModal isOpen={editingRegistration !== null} onDidDismiss={() => setEditingRegistration(null)}>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonButton onClick={() => setEditingRegistration(null)}>Cancelar</IonButton>
            </IonButtons>
            <IonTitle>Editar cadastro</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <form onSubmit={handleSaveEdit}>
            <IonItem>
              <IonInput
                required
                label="Nome"
                labelPlacement="floating"
                value={editName}
                onIonInput={(event) => setEditName(event.detail.value ?? '')}
              />
            </IonItem>
            <IonItem>
              <IonInput
                required
                type="email"
                label="E-mail"
                labelPlacement="floating"
                value={editEmail}
                onIonInput={(event) => setEditEmail(event.detail.value ?? '')}
              />
            </IonItem>
            <IonItem>
              <IonInput
                required
                type="tel"
                label="Telefone"
                labelPlacement="floating"
                pattern="[0-9+(). -]{7,20}"
                value={editPhone}
                onIonInput={(event) => setEditPhone(event.detail.value ?? '')}
              />
            </IonItem>
            {editError && (
              <IonText color="danger">
                <p role="alert">{editError}</p>
              </IonText>
            )}
            <IonButton type="submit" expand="block">
              Salvar alterações
            </IonButton>
          </form>
        </IonContent>
      </IonModal>
    </IonPage>
  );
};

export default Cadastrados;
