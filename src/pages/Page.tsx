import { IonButton, IonButtons, IonContent, IonHeader, IonMenuButton, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { useParams } from 'react-router';

import './Page.css';

const Page: React.FC = () => {
  const { name } = useParams<{ name: string }>();

  return (
    <IonPage>
      <IonHeader>
          <IonToolbar>
      <IonButtons slot="start">
<IonMenuButton />
</IonButtons>
<IonTitle>{name}</IonTitle>

</IonToolbar>
</IonHeader>

<IonContent fullscreen>
  <IonHeader collapse="condense">
    <IonToolbar>
      <IonTitle size="large">{name}</IonTitle>
 

    </IonToolbar>
  </IonHeader>
  <div className='botao-login'>
  <IonButton routerLink="/login">Login</IonButton>

  </div>

</IonContent>
    </IonPage>


  );
};

export default Page;
