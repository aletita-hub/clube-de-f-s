import { IonButtons, IonContent, IonHeader, IonMenuButton, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { useParams } from 'react-router';

import './Page.css';

const Teste = () => {

    function mudaAoEscrever(event){
        console.log(event.target.value);
    }

  return (
    <div>
      <input onChange={mudaAoEscrever} type="text" placeholder="Digite algo..." />
    </div>
  );
};

export default Teste;
