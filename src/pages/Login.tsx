import { IonCard, IonButton, IonItem, IonInput, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/react';
import type { ReactElement } from 'react';
import './Login.css';

const Login = (): ReactElement => {
  return (
    <div className="tela-login">
      <IonCard>
        <IonCardHeader>
          <IonCardTitle color="primary">Clubes de fãs da Aletita</IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          <IonItem>
            <IonInput type="email" label="E-mail" labelPlacement="floating" placeholder="Insira o e-mail" />
          </IonItem>
          <IonItem>
            <IonInput type="password" label="Senha" labelPlacement="floating" placeholder="Insira a senha" />
          </IonItem>
          <IonItem>
            <IonButton fill="clear">Esqueci a Senha ou E-mail</IonButton>
          </IonItem>
          <IonItem>
            <IonButton expand="block" color="primary">Login</IonButton>
            <IonButton routerLink="/register" expand="block" fill="clear">Crie uma conta</IonButton>
          </IonItem>
        </IonCardContent>
      </IonCard>
    </div>
  );
};

export default Login;