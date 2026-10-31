import { IonCard, IonItem, IonInput, IonCardContent, IonCardHeader, IonCardTitle, IonToolbar, IonHeader, IonButtons, IonMenuButton, IonTitle } from '@ionic/react';
import type { JSX } from 'react';
import './Register.css';

const Register = (): JSX.Element => {
  return (
    <div className="tela-register">
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Register</IonTitle>
        </IonToolbar>
      </IonHeader>

    <IonCard>
        <IonCardHeader>
          <IonCardTitle color="primary">Cadastre-se no Clube da Aletita</IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          <IonItem>
            <IonInput type="text" label="Nome" labelPlacement="floating" placeholder="Insira o seu nome" />
          </IonItem>

          <IonItem>
            <IonInput type="email" label="E-mail" labelPlacement="floating" placeholder="Insira o e-mail" />
          </IonItem>

          <IonItem>
            <IonInput type="password" label="Senha" labelPlacement="floating" placeholder="Insira a sua senha" />
          </IonItem>

          <IonItem>
            <IonInput type="password" label="Confirmar Senha" labelPlacement="floating" placeholder="Confirme a sua senha" />
          </IonItem>
 <IonItem>
            <IonInput type="tel" label="Telefone" labelPlacement="floating" placeholder="Insira o seu telefone" />
          </IonItem>
          <IonItem>
          </IonItem>
        </IonCardContent>
      </IonCard>

      
    <IonCard>
        <IonCardHeader>
          <IonCardTitle color="primary">Preciso de mais informações, more</IonCardTitle>
        </IonCardHeader>

        <IonCardContent>
          <IonItem>
            <IonInput type="text" label="Endereço" labelPlacement="floating" placeholder="Insira o seu endereço" />
          </IonItem>

          <IonItem>
            <IonInput type="text" label="Gênero" labelPlacement="floating" placeholder="Insira o seu gênero" />
          </IonItem>

          <IonItem>
            <IonInput type="text" label="Cor Preferida" labelPlacement="floating" placeholder="Insira a sua cor preferida" />
          </IonItem>

          <IonItem>
            <IonInput type="text" label="Gato ou Cachorro" labelPlacement="floating" placeholder="Insira o seu animal de estimação preferido" />
          </IonItem>
        </IonCardContent>
      </IonCard>
    </div>
  );
};

export default Register;